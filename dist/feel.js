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
 const seed=(i+(s.base||0)+1)*13.287+s.variant*4.698+(s.evolve?s.take||0:0)*1.71;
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
 arrangeBass(s,kept,i);
 return bandFeel(s,i,arrangeKeys(s,kept,i))
}

// Preserve each chord boundary. The previous note, current octave and
// destination all matter when choosing a pickup on a four-string bass.
function eventPitch(e){return Math.round(kitNo(e)+12*Math.log2(e[3]))}
function arrangeBass(s,events,i){
 const line=events.filter(e=>e[0]===1),kicks=events.filter(e=>!e[0]&&kitNo(e)===36);
 const changes=spans(s.seq[i],pulses(s));
 const funk=['Funk','R&B','Reggae','Latin'].includes(s.style);
 const expressive=!s.movement&&s.complexity>0;
 let prev,legato=0;
 for(const [j,e] of line.entries()){
  const part=changes.find(p=>e[1]<p.end);
  const nextPart=changes.find(p=>p.t===part.end);
  const goal=(nextPart?.c||parse(s.seq[(i+1)%s.seq.length].split(':')[0])).low;
  const last=!line[j+1]||line[j+1][1]>=part.end;
  const root=e[1]-part.t<.08;
  const raw=eventPitch(e);
  const choices=[raw-24,raw-12,raw,raw+12,raw+24].filter(n=>n>=28&&n<=52);
  const before=prev?eventPitch(prev):part.c.low;
  // Keep semitone approaches adjacent to their target, including across bars.
  const pickup=last&&Math.abs(raw-goal)===1;
  const approaching=!last&&Math.abs(eventPitch(line[j+1])-goal)===1&&
    (!line[j+2]||line[j+2][1]>=part.end);
  const cost=n=>Math.abs(n-raw)*.23+Math.max(0,Math.abs(n-before)-12)*3+
    (pickup?Math.abs(n-goal)*4:last?Math.abs(n-goal)*.65:0)+
    (approaching?Math.max(0,Math.abs(n-eventPitch(line[j+1]))-12)*1.7:0)+(root?Math.abs(n-part.c.low)*2:0);
  const note=choices.reduce((a,b)=>cost(b)<cost(a)?b:a);
  const sample=28+3*Math.min(6,Math.round((note-28)/3));
  e[2]='b'+sample;e[3]=2**((note-sample)/12);
  const hit=kicks.find(k=>Math.abs(e[1]-k[1])<.055);
  if(hit)e[5]*=1.065;
  if(expressive){
   const interval=note-before,dist=Math.abs(interval);
   const gap=prev?e[1]-prev[1]-prev[4]:Infinity;
   const joined=prev&&!legato&&gap<.26&&prev[1]>=part.t&&dist>0;
   if(joined&&interval>0&&interval<=3&&e[4]>.1){
    e[6]='hammer';e[5]*=.85
   }else if(joined&&dist<=7&&e[4]>.16&&(last||dist>=3)){
    e[6]='slide';e[7]=-interval
   }
   if(joined&&e[6]){
    prev[4]=Math.max(.001,e[1]-prev[1]-.003);
    legato++
   }
   if(funk){
    e[4]*=hit?.98:.88;
    if(gap>.19&&!root&&hit&&s.complexity===2&&e[1]-part.t>.18){
     // A short, left-hand muted pickup in the gap before a kick.
     events.push([1,e[1]-.15,e[2],e[3],.105,e[5]*.36,'ghost'])
    }
   }
  }
  prev=e
 }
}
function arrangeKeys(s,notes,i){
 const groups=new Map(),beats=pulses(s);
 for(const e of notes)if(e[0]===2){
  const slot=Math.round(e[1]*12);
  if(!groups.has(slot))groups.set(slot,[]);
  groups.get(slot).push(e)
 }
 const guitar=notes.filter(e=>e[0]===3&&e[6]==='open');
 const breaks=spans(s.seq[i],beats);
 const removed=new Set();
 for(const group of groups.values()){
  group.sort((a,b)=>eventPitch(a)-eventPitch(b));
  const t=Math.min(...group.map(e=>e[1])),d=Math.min(...group.map(e=>e[4]));
  const chord=breaks.find(x=>t<x.end).c;
  const shared=guitar.some(g=>Math.abs(g[1]-t)<.065);
  const sparse=['Jazz','R&B','Funk'].includes(s.style);
  if(sparse&&group.length>=4&&chord.steps.length>=4){
   // Leave root to bass and retain thirds, sevenths and extensions.
   const root=group.find(e=>eventPitch(e)%12===pc(chord.root));
   if(root)removed.add(root)
  }
  const roll=['Pop','Country'].includes(s.style)||variationName(s)==='Rock Ballad';
  group.forEach((e,k)=>{
   if(shared)e[5]*=sparse?.76:.88;
   if(roll&&s.complexity>0&&group.length>=3&&d>.7){
    const end=e[1]+e[4];
    e[1]=Math.max(e[1],t+k*Math.min(.25,d/group.length));
    e[4]=end-e[1];
    e[5]*=1-.055*k
   }
  })
 }
 return notes.filter(e=>!removed.has(e))
}

// A pass is an arrangement choice, never a change to the transport clock.
// The same selection and pass give the same performance on every playback path.
function passSettings(s,pass){
 return s.evolve?{...s,take:((pass%4)+4)%4}:s
}
function bandFeel(s,i,notes){
 const take=s.evolve?s.take||0:0,bar=(s.base||0)+i;
 const N=pulses(s),beats=spans(s.seq[i],N);
 const phrase=(i+take*s.seq.length)%(s.fill||4);
 const end=phrase===(s.fill||4)-1;
 const amount=s.pocket===1?-1:s.pocket===2?1:0;
 if(s.evolve&&s.complexity!==0){
  // A soft answer to the backbeat, or space for the selected fill.
  const t=N-(meterOf(s).div===3?2/3:.75);
  if((bar+take)%2&&!(s.fill&&(i+1)%s.fill===0)&&
   !notes.some(e=>!e[0]&&[37,38,40].includes(kitNo(e))&&Math.abs(t-e[1])<.16)){
   notes.push([0,t,'d38_0',1,.16,.17+take*.015])
  }
 }
 for(const e of notes){
  const k=e[0],t=e[1],drum=k?-1:kitNo(e);
  if(s.evolve){
   const push=(Math.floor(t*4)+bar+take)%4===0;
   const build=end&&t>=N-1;
   e[5]*=(push?1.055:.975)*(build?1.075:1)*(1+.026*Math.sin(3*phrase+take*1.3+k));
   if(drum===42&&t>=N-.5&&t<N-.24&&s.complexity>0&&(end||take===2)){
    const open=(bar+take)%2?46:26;
    e[2]='d'+open+'_1';e[5]*=drumMix[open]/drumMix[42]
   }
   if((drum===38||drum===40)&&e[5]<.4)e[5]*=.84+.07*take;
   if(k===3&&e[6]==='open'&&build)e[4]*=.8;
   if(k===2&&take===3&&t%1>.2)e[4]*=.77
  }
  if(k&&amount){
   // Keep pickups inside their own chord. Don't shift the drummer or click.
   const part=beats.find(x=>t<x.end);
   // Never collapse the first strings of a downstroke into one onset.
   const protect=k===3&&amount<0&&t-part.t<.12;
   const delta=protect?0:amount*[0,7,11,9][k]*s.bpm/60000;
   const start=Math.max(part.t,Math.min(part.end-.001,t+delta));
   e[1]=start;e[4]=Math.min(e[4],part.end-start)
  }
 }
 return notes.sort((a,b)=>a[1]-b[1])
}
