'use strict';
// Cache five kit treatments with their own transient, colour and decay.
const kitCache=sampleCache(4*1024*1024);
function kitSample(key,mode){
 if(!mode)return wave(key);
 const id=mode+key,cached=kitCache.get(id);if(cached)return cached;
 const raw=wave(key),x=new Float32Array(raw.length),num=parseInt(key.slice(1));
 const kick=num===36,snare=[38,40].includes(num),hat=[42,44,46,26].includes(num);
 let low=0,peak=0,energy=0,low2=0,seed=3243+key.charCodeAt(2);
 for(let j=0;j<x.length;j++){
  let s=raw[j],t=j/SR,y=s;
  low+=.18*(s-low);low2+=.035*(s-low2);
  if(mode===1)y=Math.tanh((s*1.24-.24*low+.14*low2)*1.34)*Math.exp(-t*(hat?3:1.8));
  if(mode===2)y=Math.tanh(1.55*(.42*s+.55*low+.28*low2))*Math.exp(-t*.37);
  if(mode===3){
   const body=kick?.4*Math.sin(6.283*(49*t+1.09*(1-Math.exp(-t*105))))*Math.exp(-t*18):snare?.28*Math.sin(t*1194)*Math.exp(-t*20):0;
   y=Math.tanh(1.92*(1.23*s-.23*low+body))*Math.exp(-t*1.05)
  }
  if(mode===4){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   let noise=seed/2147483648-1;
   if(kick)y=(.72*Math.sin(6.283*(47*t+2.05*(1-Math.exp(-t*36))))+.12*s)*Math.exp(-t*8.6);
   else if(snare)y=.44*noise*Math.exp(-t*16)+.48*Math.sin(t*1257)*Math.exp(-t*26)+.1*s;
   else if(hat)y=(s-low+.18*noise)*Math.exp(-t*(num===46?13:46));
   else y=(s-.44*low)*Math.exp(-1.9*t)
  }
  x[j]=y;peak+=s*s;energy+=y*y
 }
 const norm=Math.min(2.1,Math.sqrt(peak/Math.max(1e-9,energy)));
 for(let j=0;j<x.length;j++)x[j]*=norm;
 kitCache.set(id,x);return x
}
function voiceSample(tr,key,step,tone){
 if(tr===3)return [wave(key),step*sounds[key][2]];
 if(!tr)return [kitSample(key,tone),(sounds[key][2]||1)*[1,1.025,.927,.967,1][tone]];
 if(!tone)return [wave(key),step];
 const midi=Number(key.slice(1))+Math.round(12*Math.log2(step)),low=tr===1;
 const prefix=(low?['','pick','slap','up','synth']:['','ep','org','pad','clav'])[tone];
 const origin=low?28:55,delta=low?4:3;
 const note=origin+delta*Math.max(0,Math.min(low?6:4,Math.round((midi-origin)/delta)));
 const file=prefix+note;
 return [wave(file),sounds[file][2]*2**((midi-note)/12)]
}
function renderBar(st,i){
 const levels=[...barLevels(st),1],beat=SR*60/st.bpm,n=Math.round(beat*pulses(st)),acc=instruments.map(()=>new Float32Array(n+SR*2.62));
 const tones=instruments.map((_,k)=>instrumentTone(st,k)),events=rotateHits(st,i,score(st,i));
 const loud=[1,[1,.99,1.06,1.1,1.31][tones[1]],[1,.85,1.24,1.29,.99][tones[2]],1];
 for(const [track,t,key,rate,d,g,art,bend] of events){
  const [sample,step]=voiceSample(track,key,rate,tones[track]);
  const start=Math.round(t*beat),y=acc[track],gain=g*levels[track]*loud[track];
  let len=Math.min(y.length-start,Math.floor((sample.length-1)/step));
  const hat=!track&&hatDrums.has(parseInt(key.slice(1)));
  if(track||hat)len=Math.min(len,Math.round(d*beat));
  const release=Math.max(1,Math.min(Math.floor(len/3),[hat?385:105,820,tones[2]===2?1120:3610,art==='open'?980:320][track]));
  if(track===1&&art){
   // Change playback speed smoothly into the target pitch. For a hammer,
   // skip the pluck transient and fade up the fretted note.
   let p=art==='hammer'?Math.min(sample.length/6,step*SR*.026):0,low=0;
   const ramp=Math.min(len*.52,SR*.048);
   for(let j=0;j<len&&p<sample.length-1;j++){
    const h=p|0,v=sample[h]+(sample[h+1]-sample[h])*(p-h);
    low+=.12*(v-low);
    const x=art==='ghost'?(v-low)*Math.exp(-86*j/SR):v;
    y[start+j]+=gain*x*Math.min(1,j/(art==='hammer'?126:28),(len-j)/Math.max(1,release));
    p+=art==='slide'&&j<ramp?step*2**(bend*(1-j/ramp)**2/12):step
   }
  }else if(track===3){
   const loss=art==='dead'?80:art==='mute'?23:0;
   const fade=Math.exp(-loss/SR);
   const edge=bend==='up'?.42:.16;
   let strength=gain,low=0;
   for(let j=0;j<len;j++){
    const p=j*step,h=p|0,v=sample[h]+(sample[h+1]-sample[h])*(p-h);
    low+=.24*(v-low);
    const x=art==='dead'?v-low:art==='mute'?low:v+edge*(v-low);
    y[start+j]+=strength*x*Math.min(1,j/32,(len-j)/release);
    strength*=fade
   }
  }else if(!track&&!hat&&step===1){
   for(let j=0;j<len;j++)y[start+j]+=gain*sample[j];
  }else for(let j=0;j<len;j++){
   const p=j*step,h=p|0,v=sample[h]+(sample[h+1]-sample[h])*(p-h);
   y[start+j]+=gain*v*(j>=len-release?(len-j)/release:1)
  }
 }
 finishGuitar(acc[3],tones[3],n);
 if(st.role==='Bass'){
  // Roll off residual low frequencies in sustained keys, including organ.
  let low=0;
  for(let j=0;j<n;j++){
   low+=.032*(acc[2][j]-low);
   acc[2][j]-=low
  }
 }
 acc.forEach((y,k)=>finishStem(y,k,st.space??1,n));
 return acc
}

// Three real hits per drum. Alternate neighbouring velocity recordings,
// preserving the player's accent through the separately stored gain.
// Rotation happens after scoring so the fixed subdivision remains exact.
function rotateHits(st,i,events){
 const last=new Map(),phase=i+(st.base||0)+(st.evolve?st.take||0:0);
 let hat=0;
 for(const e of events){
  if(e[0])continue;
  const n=kitNo(e);
  if(![36,38,40,42,44,46,51].includes(n))continue;
  const base=+e[2].slice(-1),previous=last.get(n);
  let layer=base;
  if(n===42||n===51){
   layer=[1,0,1,2,1,0,2,0][(hat++ + phase*3)%8];
   if(base===2&&previous!==2)layer=2
  }
  if(previous===layer)layer=layer===1?((phase+hat)%2?2:0):1;
  last.set(n,layer);
  e[2]='d'+n+'_'+layer;
  e[5]*=[1.08,1,.95][layer]/[1.08,1,.95][base]
 }
 return events
}
// Fixed per-instrument EQ and a short diffuse tail. A shared mono stem
// keeps Web Audio and WAV processing identical before stereo placement.
function finishStem(y,k,space,frames){
 const cut=[.006,.005,.021,.011][k],tilt=[.055,-.085,.045,.022][k];
 const send=space?[.062,0,.105,.082][k]*(space===2?1.55:1):0;
 const decay=space===2?.52:.34,tail=space===2?.58:.35;
 const stop=Math.min(y.length,frames+Math.floor(SR*(k===0?2.5:tail)));
 // A quick peak follower reins in the strongest kick and bass transients.
 const threshold=k===0?.64:.49;
 let dc=0,body=0,a=0,b=0,envelope=0;
 const left=send?new Float32Array(997):null,right=send?new Float32Array(1429):null;
 for(let j=0;j<stop;j++){
  const x=y[j];dc+=cut*(x-dc);body+=.22*(x-body);
  let dry=x-dc+tilt*(x-body);
  if(k<2){
   const level=Math.abs(dry);
   envelope=Math.max(level,envelope*.99946);
   if(envelope>threshold)dry*=.58+.42*threshold/envelope
  }
  if(send){
   const l=j%997,r=j%1429;
   a+=.62*(left[l]-a);b+=.49*(right[r]-b);
   left[l]=dry+decay*b;right[r]=dry-decay*a;
   dry+=send*(a+b*.74)
  }
  y[j]=dry
 }
}

// Core bass, piano and kit are ready at boot. Load the configured instruments
// together (even muted ones, for instant solo/unmute). Never use a chart URL.
const bankRequests=new Map();
function requiredBanks(s){
 const sources=[];
 if(instrumentTone(s,1)||instrumentTone(s,2))sources.push(['tones','ep55']);
 if(['C','L','T'].includes(charts[variationName(s)]?.[2]))sources.push(['percussion','d70_1']);
 sources.push(instrumentTone(s,3)===3?['guitar-acoustic','a57']:['guitar-electric','e57']);
 return sources.filter(([,key])=>!sounds[key])
}
function loadBank([name,key]){
 if(bankRequests.has(name))return bankRequests.get(name);
 const promise=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const timer=setTimeout(()=>done(false),25000);
  function done(ok){
   clearTimeout(timer);script.remove();
   script.onload=script.onerror=null;
   if(ok&&sounds[key])resolve();
   else reject(Error(name))
  }
  script.src=name+'.js?v=jc1.5';
  script.onload=()=>done(true);
  script.onerror=()=>done(false);
  document.head.append(script)
 }).finally(()=>bankRequests.delete(name));
 bankRequests.set(name,promise);
 return promise
}
function prepareBanks(s){
 const needed=requiredBanks(s);
 return needed.length?Promise.all(needed.map(loadBank)):null
}
