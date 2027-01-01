'use strict';
let ctx=null,cur=null,pending=null,playing=false,offset=0,starting=false;
const sec=s=>60*pulses(s)/s.bpm;
// Same stereo positions, short reflections and level trim for both engines.
// Mono Web Audio panning is equal power. Compensate its -3 dB centre.
function stagePosition(s,k){
 const space=s.space??1;
 const pan=[0,0,-.19,.21][k]*(space===2?1.25:1);
 const angle=(pan+1)*Math.PI/4;
 return {pan,left:Math.SQRT2*Math.cos(angle),right:Math.SQRT2*Math.sin(angle),
  send:k===1?0:[0,.066,.1][space],delays:space===2?[.043,.064]:[.023,.037]}
}
function buildBus(st){
 const master=ctx.createGain(),dist=ctx.createWaveShaper(),curve=new Float32Array(8193);
 for(let i=0;i<curve.length;i++)curve[i]=.91*Math.tanh((i/4096-1)*1.44);
 dist.curve=curve;dist.connect(master);const probe=ctx.createAnalyser();probe.fftSize=2048;
 master.connect(probe);probe.connect(ctx.destination);
 const buses=instruments.map((_,i)=>{
  let bus=ctx.createGain();bus.gain.value=activeLevel(st,i);
  const spot=stagePosition(st,i);
  if(spot.pan&&ctx.createStereoPanner){
   const pan=ctx.createStereoPanner(),trim=ctx.createGain();
   pan.pan.value=spot.pan;trim.gain.value=Math.SQRT2;
   bus.connect(pan).connect(trim).connect(dist)
  }else bus.connect(dist);
  if(spot.send){
   spot.delays.forEach((v,j)=>{
    let delay=ctx.createDelay(),level=ctx.createGain();
    delay.delayTime.value=v;level.gain.value=spot.send;
    bus.connect(delay).connect(level);
    if(ctx.createStereoPanner){let pan=ctx.createStereoPanner();pan.pan.value=j?1:-1;level.connect(pan).connect(dist)}else level.connect(dist)
   })
  }
  return bus;
 });
 return {master,buses,sources:new Set(),probe,levels:new Float32Array(probe.fftSize)};
}
function liveMix(){
 if(!cur)return;
 for(const run of [cur,pending])if(run&&run.settings.role===state.role)run.buses.forEach((bus,k)=>bus.gain.setTargetAtTime(activeLevel(state,k),ctx.currentTime,.008));
}
// All stems share one sample count, start time and hardware loop point.
// A click lead-in is a separate one-shot and never belongs to the loop.
function makeCycle(s,allocate){
 const bars=s.seq.length,frames=Math.round(bars*sec(s)*SR);
 const buffers=Array.from({length:instruments.length+Number(!!s.click)},()=>allocate(frames));
 const channels=buffers.map(b=>b.getChannelData(0));
 for(let i=0;i<bars;i++){
  const at=Math.round(i*sec(s)*SR),end=Math.round((i+1)*sec(s)*SR);
  renderBar(s,i).forEach((track,k)=>{
   const out=channels[k];
   // Fold the full decay around the loop, even for very short one-bar loops.
   let dst=at;
   for(let j=0;j<track.length;j++){
    if(dst===frames){if(!s.loop)break;dst=0}
    out[dst++]+=track[j]
   }
  });
  if(s.click)metronome(s,channels[instruments.length].subarray(at,end))
 }
 return {buffers,frames,duration:frames/SR}
}
function followClock(run,source,bus,time,offset=0){
 source.connect(bus);run.sources.add(source);
 source.onended=()=>{run.sources.delete(source);source.disconnect()};
 source.start(time,offset)
}
function place(run,arr,time,bus,skip=0){
 const b=ctx.createBuffer(1,arr.length,SR),source=ctx.createBufferSource();
 b.getChannelData(0).set(arr);source.buffer=b;
 followClock(run,source,bus,time,skip)
}
let cycleCache=null;
function prepareCycle(s){
 const key=JSON.stringify([s.seq,s.base,s.role,s.style,s.variant,s.meter,s.bpm,s.tones,s.power,s.fill,s.movement,s.complexity,s.swing,s.humanize,s.evolve,s.pocket,s.space,s.click,s.loop]);
 if(cycleCache?.key!==key){
  cycleCache=null;
  cycleCache={key,...makeCycle(s,n=>ctx.createBuffer(1,n,SR))}
 }
 return cycleCache
}
// For long arrangements limit iPad memory use and schedule across the seam
// ahead of time, on the same absolute audio clock as the first downbeat.
function schedule(run){
 if(cur!==run&&pending!==run)return;
 const s=run.settings, bars=s.seq.length;
 const stamp=k=>run.origin+Math.floor(k/bars)*run.duration+Math.round(k%bars*sec(s)*SR)/SR;
 while(stamp(run.index)<ctx.currentTime+1.65&&stamp(run.index)<(run.until??Infinity)-.0001){
  if(!s.loop&&run.index>=bars)break;
  const t=stamp(run.index),end=stamp(run.index+1);
  if(end>ctx.currentTime){
   const data=renderBar(passSettings(s,Math.floor(run.index/bars)),run.index%bars);
   const when=Math.max(t,run.start,ctx.currentTime);
   if(when<end){
    data.forEach((arr,k)=>place(run,arr,when,run.buses[k],when-t));
    if(s.click){
     const met=new Float32Array(Math.round((end-t)*SR));
     metronome(s,met);
     place(run,met,when,run.master,when-t)
    }
   }
  }
  run.index++
 }
}
function disconnectRun(old,fade=true){
 if(!old)return;
 clearInterval(old.timer);
 const now=ctx.currentTime;
 old.master.gain.cancelScheduledValues(now);
 if(fade){
  old.master.gain.setValueAtTime(1,now);
  old.master.gain.linearRampToValueAtTime(0,now+.013)
 }else old.master.gain.setValueAtTime(0,now);
 for(let src of old.sources)try{src.stop(now+(fade?.016:0))}catch{}
 setTimeout(()=>old.master.disconnect(),150)
}
function promote(){
 if(!pending||ctx.currentTime<pending.start)return;
 const old=cur;cur=pending;pending=null;
 disconnectRun(old,false)
}
function release(){
 promote();disconnectRun(pending,false);pending=null;disconnectRun(cur);cur=null
}
function livePos(){
 promote();
 if(!cur)return offset;
 const elapsed=ctx.currentTime-cur.origin;
 if(elapsed<0)return cur.count?Math.max(-1,elapsed/sec(cur.settings)):0;
 const fraction=elapsed/cur.duration;
 return (cur.settings.loop?fraction%1:Math.min(.9999999,fraction))*cur.settings.seq.length
}
function liveStart(bar,count=false,queue=false){
 const s=playSheet(JSON.parse(JSON.stringify(state))),len=sec(s);
 const duration=Math.round(len*s.seq.length*SR)/SR;
 // Cap a complete five-stem buffer at about 38 MB. Stream changing
 // passes on the audio clock instead of caching four copies on tablets.
 const buffered=duration<=60&&!(s.evolve&&s.loop);
 if(!buffered)cycleCache=null;
 const cycle=buffered?prepareCycle(s):null;
 const pre=count?Math.round(len*SR):0,when=ctx.currentTime+.055;
 let start=when+pre/SR;
 if(queue){
  promote();
  // Schedule a common downbeat on the audio clock. No JS timer is involved
  // in the actual handoff. The UI promotes the new clock after that boundary.
  if(pending&&pending.start<when)return false;
  const n=cur.settings.seq.length,period=cur.duration;
  const next=Math.max(0,Math.ceil((when-cur.origin)*n/period));
  bar=next%n;
  if(!cur.settings.loop&&next>=n)return false;
  start=cur.origin+Math.floor(next/n)*period+Math.round(bar*sec(cur.settings)*SR)/SR;
  if(pending){disconnectRun(pending,false);pending=null}
  cur.until=start;
  const gain=cur.master.gain;
  gain.cancelScheduledValues(ctx.currentTime);
  gain.setValueAtTime(1,start-.006);
  gain.linearRampToValueAtTime(0,start)
 }
 const run=buildBus(s);
 bar=count?0:Math.max(0,Math.min(s.seq.length-.0001,bar));
 const skip=Math.round(bar*len*SR)/SR;
 Object.assign(run,{settings:s,start,index:Math.floor(bar),origin:start-skip,duration,count});
 if(queue)pending=run;else cur=run;
 playing=true;
 if(pre){
  const clicks=new Float32Array(pre);
  metronome(s,clicks);place(run,clicks,when,run.master)
 }
 if(cycle){
  cycle.buffers.forEach((buffer,k)=>{
   const src=ctx.createBufferSource();
   src.buffer=buffer;src.loop=!!s.loop;src.loopStart=0;src.loopEnd=duration;
   followClock(run,src,k===instruments.length?run.master:run.buses[k],start,skip)
  })
 }else{
  run.timer=setInterval(()=>{try{schedule(run)}catch(e){if(cur===run)fallback(e)}},85);
  schedule(run)
 }
 run.hasPeak=false;showTransport();return true
}
// Limit distinct rendered takes independently of the number of times a
// native audio element repeats their PCM data. Round just as the clock does.
function compatibilityTakes(s){
 const frames=Math.round(sec(s)*s.seq.length*SR);
 return !s.evolve?1:frames<=60*SR?4:2
}
function* makeWav(st,withClick=false,leadIn=false,repeats=1){
 const bars=st.seq.length,pre=leadIn?Math.round(sec(st)*SR):0;
 const period=Math.round(sec(st)*bars*SR),passes=Math.min(repeats,compatibilityTakes(st));
 const data=new ArrayBuffer(44+(pre+period*passes)*4),v=new DataView(data);
 const total=pre+period*repeats;
 function textAt(i,s){for(let c of s)v.setUint8(i++,c.charCodeAt(0))}
 textAt(0,'RIFF');v.setUint32(4,total*4+36,true);textAt(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,SR,true);v.setUint32(28,4*SR,true);v.setUint16(32,4,true);v.setUint16(34,16,true);textAt(36,'data');v.setUint32(40,total*4,true);
 if(pre){
  const met=new Float32Array(pre);
  metronome(st,met);
  for(let i=0;i<pre;i++){v.setInt16(44+i*4,met[i]*30000,true);v.setInt16(46+i*4,met[i]*30000,true)}
 }
 // Mix a bar at a time, carrying the instrument releases into the next bar.
 const left=new Float32Array(SR*3),right=new Float32Array(SR*3);
 const stage=instruments.map((_,k)=>stagePosition(st,k));
 const warmup=Math.ceil(3/sec(st));
 for(let b=1-warmup;b<=bars*passes;b++){
  const i=((b-1)%bars+bars)%bars,pass=Math.floor((b-1)/bars);
  const take=pass<0?((pass%passes)+passes)%passes:pass;
  const tracks=renderBar(passSettings(st,take),i),start=Math.round(i*sec(st)*SR);
  const len=Math.round((i+1)*sec(st)*SR)-start;
  const l=new Float32Array(len+left.length),r=new Float32Array(len+left.length);
  l.set(left);r.set(right);
  for(let k=0;k<tracks.length;k++){
   const g=activeLevel(st,k),t=tracks[k];if(!g)continue;
   const spot=stage[k],[dL,dR]=spot.delays.map(v=>Math.round(v*SR));
   for(let j=0;j<t.length;j++){
    const f=t[j]*g;l[j]+=f*spot.left;r[j]+=f*spot.right;
    if(spot.send){l[j+dL]+=f*spot.send;r[j+dR]+=f*spot.send}
   }
  }
  left.set(l.subarray(len));right.set(r.subarray(len));
  if(b>0&&withClick){metronome(st,l,len);metronome(st,r,len)}
  if(b>0)for(let j=0;j<len;j++){
   let z=44+(pre+pass*period+start+j)*4;v.setInt16(z,29819*Math.tanh(l[j]*1.44),true);v.setInt16(z+2,29819*Math.tanh(r[j]*1.44),true)
  }
  if(b>=0)yield Math.round(100*b/(bars*passes));
 }
 const pcm=new Blob([data],{type:'audio/wav'});
 if(repeats===passes)return pcm;
 const blocks=[pcm];
 for(let pass=passes;pass<repeats;pass+=passes){
  blocks.push(pcm.slice(44+pre*4,44+(pre+period*Math.min(passes,repeats-pass))*4))
 }
 return new Blob(blocks,{type:'audio/wav'})
}
async function exportWav(st){
 await prepareBanks(st);
 const chunks=makeWav(st);
 for(let result;;){
  result=chunks.next();
  if(result.done)return addWavCredits(result.value);
  $('#progress').textContent=result.value+'%';
  await new Promise(ok=>setTimeout(ok,3));
 }
}
function rendered(st,count,repeats=1){
 const chunks=makeWav(st,st.click,count,repeats);
 let result;
 do{result=chunks.next()}while(!result.done)
 return result.value;
}
// Native WAV compatibility path for browsers that cannot run AudioContext.
let media=null,seqId=0,mixTimer,watchdog,mode='live',clip=null,cacheKey='',cacheURL='';
const mediaEl=document.getElementById('nativeTrack'), previewNote=document.getElementById('previewNote');
function hasSound(s){return instruments.some((_,k)=>activeLevel(s,k)>0)}
function pos(){
 if(!media)return livePos();
 if(media.seeking)return media.bar;
 const time=mediaEl.currentTime-media.pre;
 const v=(time<0?time/sec(media.s):((media.s.loop?time%media.duration:time)/media.duration)*media.s.seq.length);
 return Math.min(media.s.seq.length-.00001,Math.max(-1,v))
}
function clearEngine(){
 seqId++;clearTimeout(mixTimer);clearTimeout(watchdog);
 starting=false;playing=false;
 media=null;
 mediaEl.onended=mediaEl.onerror=mediaEl.onloadedmetadata=mediaEl.onpause=null;
 mediaEl.pause();
 release();
}
function stop(reset=true){
 offset=reset?0:Math.max(0,pos());clearEngine();showTransport();
}
function mediaError(e){
 console.warn('Native playback',e && e.name);
 stop(false);
 audioSettings(tr('audioError'));
}
function nativeStart(bar,count){
 const s=playSheet(JSON.parse(JSON.stringify(state))),m={s,bar,pre:count?Math.round(sec(s)*SR)/SR:0,duration:Math.round(sec(s)*s.seq.length*SR)/SR,seeking:true};
 const key=JSON.stringify([s,count]);
 const token=seqId;
 media=m;
 try{
  if(key!==cacheKey){
   // Bound compatibility-mode rendering to four distinct short passes.
   const passes=compatibilityTakes(s);
   const repeats=s.loop?passes*Math.ceil(300/(passes*m.duration)):1;
   const blob=rendered(s,count,repeats),old=cacheURL;
   cacheURL=URL.createObjectURL(blob);cacheKey=key;
   mediaEl.src=cacheURL;
   if(old)URL.revokeObjectURL(old);
  }
  mediaEl.loop=s.loop&&!count;
  mediaEl.muted=false;
  mediaEl.onerror=()=>{if(token===seqId)mediaError(mediaEl.error)};
  const setPosition=()=>{
   if(token!==seqId)return;
   mediaEl.currentTime=count?0:bar*sec(s);
   m.seeking=false
  };
  if(mediaEl.readyState>=1)setPosition();else mediaEl.onloadedmetadata=setPosition;
  mediaEl.onended=()=>{
   if(token!==seqId)return;
   if(s.loop){
    mediaEl.currentTime=m.pre;
    mediaEl.play().catch(e=>{if(token===seqId)mediaError(e)})
   }else stop(true)
  };
  mediaEl.onpause=()=>{
   if(token===seqId&&mediaEl.paused&&!mediaEl.ended&&!m.seeking&&mediaEl.currentTime>0)stop(false)
  };
  playing=true;showTransport();
  const promise=mediaEl.play();
  if(promise)promise.catch(e=>{if(token===seqId)mediaError(e)});
  watchdog=setTimeout(()=>{if(token===seqId&&(mediaEl.paused||mediaEl.readyState<2))mediaError(new Error('timeout'))},4500);
 }catch(e){mediaError(e)}
}
function fallback(e,lead=false){
 console.warn('Web Audio',e&&e.name);
 let p=Math.max(0,pos());
 mode='native';
 toast(tr('fallback'));
 startAt(p,lead&&p===0)
}
function bankFailure(token){
 if(token!==seqId)return;
 stop(false);toast(tr('bankError'))
}
function startAt(bar,count=false){
 clearEngine();bar=Math.min(spanCount(state)-.001,Math.max(0,bar));offset=bar;
 if(!hasSound(state)){showTransport();toast(tr('muted'));return}
 const token=seqId,loading=prepareBanks(state);
 starting=true;showTransport();
 if(loading)toast(tr('loadingBank'));
 if(mode!=='live'){
  const begin=()=>{if(token===seqId){starting=false;nativeStart(bar,count)}};
  if(loading)loading.then(begin,()=>bankFailure(token));else begin();
  return
 }
 // Resume inside the gesture, before waiting for network I/O. The watchdog
 // measures AudioContext startup only, so a slow fetch cannot force fallback.
 try{
  try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
  if(!ctx||ctx.state==='closed')ctx=new (window.AudioContext||window.webkitAudioContext)();
  const resume=ctx.resume();
  watchdog=setTimeout(()=>{if(token===seqId&&starting)fallback(new Error('resume'),count)},1800);
  const ready=Promise.resolve(resume).then(()=>{
   if(token!==seqId)return;
   clearTimeout(watchdog);
   if(ctx.state!=='running')throw new Error(ctx.state)
  });
  Promise.all([ready,loading?.catch(()=>bankFailure(token))]).then(()=>{
   if(token!==seqId)return;
   starting=false;liveStart(bar,count)
  }).catch(e=>{if(token===seqId)fallback(e,count)})
 }catch(e){
  loading?.catch(()=>{});
  fallback(e,count)
 }
}
function playPause(){
 if(playing||starting){stop(false);return}
 startAt(offset,state.count&&offset===0)
}
function seek(value){
 offset=Math.min(Math.max(value,0),spanCount(state)-.002);
 if(media){mediaEl.currentTime=media.pre+offset*media.duration/media.s.seq.length;media.bar=offset}
 else if(playing||starting)startAt(offset);
 paintPosition()
}
let changeId=0;
function changed(onBar=false){
 const ticket=++changeId,token=seqId;
 if(playing){
  const loading=prepareBanks(state);
  if(loading){
   toast(tr('loadingBank'));
   const relevant=()=>ticket===changeId&&token===seqId;
   loading.then(()=>{if(relevant())changed(onBar)},()=>{if(relevant())bankFailure(token)});
   return
  }
 }
 const p=pos();offset=p>=spanCount(state)?0:Math.max(0,p);
 if(onBar&&playing&&cur&&hasSound(state)){
  try{if(liveStart(0,false,true)){toast(tr('nextBar'));return}}
  catch(e){console.warn('Bar transition',e.name)}
 }
 if(playing||starting)startAt(offset,p<0&&state.count);
 paintPosition()
}
function updateMix(){
 if(cur){liveMix();return}
 if(media){
  clearTimeout(mixTimer);
  mixTimer=setTimeout(()=>{if(media)changed()},125)
 }
}
function frame(){
 if(playing&&media)paintPosition();
 if(playing&&cur){
  promote();
  if(!cur.settings.loop&&ctx.currentTime>=cur.origin+cur.duration)stop(true);
  else {
   paintPosition();
   if(!cur.hasPeak&&document.visibilityState==='visible'&&pos()>=0&&hasSound(state)&&ctx.state==='running'){
    cur.probe.getFloatTimeDomainData(cur.levels);
    if(cur.levels.some(x=>Math.abs(x)>.00005))cur.hasPeak=true;
    else if(ctx.currentTime>=cur.start+Math.max(4,sec(cur.settings)*2))fallback(new Error('no signal'))
   }
  }
 }
 requestAnimationFrame(frame)
}
function auditionNote(samples){
 const n=samples.length, buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
 function textAt(i,t){for(const c of t)v.setUint8(i++,c.charCodeAt(0))}
 textAt(0,'RIFF');v.setUint32(4,n*2+36,true);textAt(8,'WAVEfmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);
 v.setUint16(32,2,true);v.setUint16(34,16,true);textAt(36,'data');v.setUint32(40,n*2,true);
 for(let j=0;j<n;j++)v.setInt16(44+j*2,30000*Math.tanh(samples[j]*2.8),true);
 if(clip)URL.revokeObjectURL(clip);
 clip=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));previewNote.src=clip;
 previewNote.play().catch(()=>{if($('#feedback'))$('#feedback').textContent=tr('testFirst')})
}
// Keep a copy of the sample credits with downloaded audio, after the PCM data.
async function addWavCredits(wav){
 const notice='JamCorner | Groove MIDI Dataset, Google LLC (timing, velocity and arrangement adapted) https://magenta.tensorflow.org/datasets/groove https://creativecommons.org/licenses/by/4.0/ | tonejs-instruments samples, N. Brosowsky (bass, piano, Karoryfer electric guitar and Iowa acoustic guitar, trimmed, resampled, tuned and processed) https://github.com/nbrosowsky/tonejs-instruments https://creativecommons.org/licenses/by/3.0/ | JamCorner Studio, edited AVLDrumkits-BlackPearl-2023 by Glen MacArthur https://www.bandshed.net/avldrumkits/ CC BY-SA 3.0 with music exception | Versilian Studios LLC VCSL CC0 | FluidR3 GM Frank Wen and Toby Smithe MIT';
 const encoded=new TextEncoder().encode(notice+'\0'),len=encoded.length,extra=20+len+(len%2);
 const head=await wav.slice(0,8).arrayBuffer(),data=new Uint8Array(extra),view=new DataView(data.buffer);
 data.set([76,73,83,84]);view.setUint32(4,extra-8,true);
 data.set([73,78,70,79,73,67,77,84],8);view.setUint32(16,len,true);data.set(encoded,20);
 new DataView(head).setUint32(4,wav.size+extra-8,true);
 return new Blob([head,wav.slice(8),data],{type:'audio/wav'})
}
