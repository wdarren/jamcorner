'use strict';
// Cache five kit treatments with their own transient, colour and decay.
const kitCache=new Map();
function kitSample(key,mode){
 if(!mode)return wave(key);
 const id=mode+key;if(kitCache.has(id))return kitCache.get(id);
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
 const tones=instruments.map((_,k)=>instrumentTone(st,k)),events=score(st,i);
 const loud=[1,[1,.99,1.06,1.1,1.31][tones[1]],[1,.85,1.24,1.29,.99][tones[2]],1];
 for(const [track,t,key,rate,d,g,art] of events){
  const [sample,step]=voiceSample(track,key,rate,tones[track]);
  const start=Math.round(t*beat),y=acc[track],gain=g*levels[track]*loud[track];
  let len=Math.min(y.length-start,Math.floor((sample.length-1)/step));
  const hat=!track&&hatDrums.has(parseInt(key.slice(1)));
  if(track||hat)len=Math.min(len,Math.round(d*beat));
  const release=Math.min(Math.floor(len/3),[hat?385:105,820,tones[2]===2?1120:3610,art==='open'?980:320][track]);
  if(track===3){
   const loss=art==='dead'?80:art==='mute'?23:0;
   const fade=Math.exp(-loss/SR);
   let strength=gain,low=0;
   for(let j=0;j<len;j++){
    const p=j*step,h=p|0,v=sample[h]+(sample[h+1]-sample[h])*(p-h);
    low+=.24*(v-low);
    const x=art==='dead'?v-low:art==='mute'?low:v;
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
 return acc
}
