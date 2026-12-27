'use strict';
const complexities=['Simple','Standard','Rich'], humanModes=['Tight','Natural','Loose'];
function swingGrid(s){
 const name=variationName(s);
 return meterOf(s).div===3||['Shuffle','Slow Blues','Chicago','Texas','Boogie','Southern Rock','Honky Tonk','Soul Shuffle','Swing','Jazz Waltz','Bebop'].includes(name)
}
function kitNo(e){return parseInt(e[2].slice(1))}
function holdsTime(e){return !e[0]&&(clockDrums.has(kitNo(e))||[56,70].includes(kitNo(e)))}
// Retain common tones and select inversions that move by the smallest intervals.
// Use the preceding chord in the actual playback range, including the loop seam.
function closestKeys(chord,prev){
 const center=62;
 const steps=chord.keys, options=[];
 for(let r=0;r<steps.length;r++){
  const row=steps.slice(r).concat(steps.slice(0,r).map(n=>n+12));
  for(const d of [-12,0,12]){
   const v=row.map(p=>p+d);
   if(v[0]<51||v.at(-1)>75)continue;
   const cost=v.reduce((sum,p,i)=>{
    const q=prev.keys[Math.round(i*(prev.keys.length-1)/Math.max(1,v.length-1))];
    const common=prev.keys.some(k=>k%12===p%12);
    return sum+Math.abs(p-q)+.22*Math.abs(p-center)+(common&&!prev.keys.includes(p)?3:0)
   },0);
   options.push({v,cost})
  }
 }
 return options.sort((a,b)=>a.cost-b.cost)[0]?.v||steps
}
function previousChord(s,i){
 const a=s.seq[(i+s.seq.length-1)%s.seq.length].split(':').filter(x=>x!=='.');
 return parse(a.at(-1))
}
function arrangePart(s,layers,c,aim,a,b,bar){
 const preset=s.complexity, len=b-a, third=swingGrid(s), off=third?2/3:.5;
 const chord=(t,d,amp)=>c.keys.forEach((k,z)=>voiceNote(layers[2],2,t+z*.005,k,d,amp*Math.sqrt(3/c.keys.length)));
 if(preset===0){
  if(!s.movement){
   layers[1]=[];
   const step=['Rock','Metal','Pop'].includes(s.style)?1:2;
   for(let t=a;t<b;t+=step)voiceNote(layers[1],1,t,c.low,Math.min(b-t,step)*.89,t===a?.95:.77)
  }
  layers[2]=[];
  if(s.style==='Reggae')for(let t=a;t<b;t++)chord(t+off,.2,.6);
  else chord(a,Math.min(2.8,len-.05),.79);
  return
 }
 const goal=aim.low, stepPitch=goal+(goal===c.low?(bar%2?1:-1):Math.sign(c.low-goal));
 const approach=b-1+off, change=c.low!==goal;
 if(!s.movement&&(preset===2||change&&len>=2)){
  // Keep the original syncopation, but aim the final pickup at the next bass note.
  const candidates=layers[1].filter(x=>x[1]>b-.59).sort((x,y)=>y[1]-x[1]);
  if(candidates.length&&change){
   const last=candidates[0];
   layers[1].splice(layers[1].indexOf(last),1);
   voiceNote(layers[1],1,last[1],stepPitch,Math.min(last[4],b-last[1]-.012),last[5]*.91)
  }else if(preset===2&&!candidates.length){
   voiceNote(layers[1],1,approach,stepPitch,b-approach-.055,.62);
  }
  if(preset===2&&len>1){
   const pickup=a+off;
   if(!layers[1].some(x=>Math.abs(x[1]-pickup)<.2))
    voiceNote(layers[1],1,pickup,c.r+(c.steps.find(k=>k>=6&&k<=8)??7),.235,.62)
  }
 }
 if(preset===2){
  const accents=[b-1+off,a+off,Math.min(b-1,a+1)+(third?1/3:.75)];
  const t=accents.find(f=>!layers[2].some(e=>Math.abs(e[1]-f)<.22));
  if(t!==undefined)chord(t,Math.min(.24,b-t-.035),s.style==='Funk'?.74:.59)
 }
}
function score(s,i){
 const notes=phrase(s,i),N=pulses(s),trip=swingGrid(s),native=trip?2/3:.5;
 const ratio=s.swing==null?native:s.swing/100;
 const strength=[0,1,2.15][s.humanize??1],beatMs=60000/s.bpm;
 const seed=(i+(s.base||0)+1)*13.287+s.variant*4.698;
 // Every part uses the same off-beat. Only expressive instruments move around it.
 const hash=x=>Math.sin(seed+x*7.913)*.68+Math.sin(x*33.3+seed*.57)*.32;
 const warp=t=>{
  const beat=Math.floor(t),p=t-beat;
  return beat+(p<native?p*ratio/native:ratio+(p-native)*(1-ratio)/(1-native))
 };
 const result=[];
 for(const note of notes){
  const [tr,time,key,rate,d,g]=note;
  const clock=holdsTime(note), n=kitNo(note),step=trip?6:4;
  let tick=Math.round(time*step)/step;
  if(tick>=N)tick=N-1/step;
  const t=Math.max(0,Math.min(N-.008,time)),onset=tr?Math.floor(t):0;
  const delta=clock?0:(t-tick)*beatMs;
  const max=tr===2?11:tr===1?7:10;
  let vary=clock||tick===0&&tr!==2?0:
   strength*(Math.max(-max,Math.min(max,delta))*.55+hash(n+tick+tr)*max*.6+(tr===2?3:0))/beatMs;
  let at=warp(clock?t:tick)+vary;
  if(tr&&tick===Math.floor(t))at=Math.max(at,onset);
  at=Math.min(N-.005,Math.max(0,at));
  const gain=g*(clock?1:1+.042*strength*hash(n*1.7+tick));
  const tail=tr?Math.min(N,warp(Math.min(N,time+d))):0;
  let length=tr?Math.max(.009,tail-at):d;
  if(!tr&&hatDrums.has(n))length=Math.max(.001,warp(Math.min(N,t+d))-at);
  result.push([tr,at,key,rate,length,gain])
 }
 result.sort((a,b)=>a[1]-b[1]);
 // Prevent a sustained voicing crossing a chord change or re-attacking over itself.
 const bounds=spans(s.seq[i],N).map(x=>x.end);
 const kept=[],recent=new Map();
 for(const e of result){
  const id=e[0]===1?'bass':e[0]===2?'p'+Math.round(12*Math.log2(e[3])+kitNo(e)):'d'+kitNo(e);
  const older=recent.get(id);
  if(older&&e[1]-older[1]<.045&&Math.floor(e[1])===Math.floor(older[1])){
   if(e[5]>older[5]){older[2]=e[2];older[3]=e[3];older[5]=e[5];older[4]=e[4]}
   continue
  }
  if(e[0]){
   e[4]=Math.min(e[4],(bounds.find(x=>x>e[1])||N)-e[1]);
   if(older)older[4]=Math.min(older[4],Math.max(.001,e[1]-older[1]-.009))
  }
  recent.set(id,e);kept.push(e)
 }
 if(s.role==='Bass'){
  for(const e of kept)if(e[0]===0){
   const drum=kitNo(e);
   if(drum===36)e[5]*=1.12;
   if([37,38,40].includes(drum))e[5]*=1.09
  }
 }
 // Delay individual strings after quantization so even Tight preserves the pick sweep.
 guitarPart(s,i,kept,warp,hash);
 return kept.sort((a,b)=>a[1]-b[1])
}
