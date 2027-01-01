'use strict';
const toneNames=[
 ['Acoustic','Studio','Vintage','Heavy','Electronic'],
 ['Finger','Pick','Slap','Upright','Synth'],
 ['Piano','Rhodes','Organ','Pad','Clavinet','Auto'],
 ['Clean Electric','Crunch Electric','Distortion Electric','Acoustic Guitar','Muted Guitar','Auto']
];
function canonical(xs){
 let y=xs.map(x=>!x||x==='.'||x==='-'||x==='—'?'.':parse(x)?.name);
 if(y[0]==='.'||!y.length||y.includes(undefined))return null;
 while(y[y.length-1]==='.')y.pop();
 return y.join(':')
}
function barValid(b,N){
 if(typeof b!=='string')return false;
 const a=b.split(':');
 return a.length<=N&&canonical(a)===b
}
function spans(b,N){
 const a=b.split(':'),events=[];
 a.forEach((name,t)=>{
  if(name==='.')return;
  if(events.length)events[events.length-1].end=t;
  events.push({name,t,end:N,c:parse(name)})
 });
 return events
}
function fitBar(b,n,N){
 let ary=Array(N).fill('.');
 for(const {name,t} of spans(b,n)){
  const j=Math.min(N-1,Math.round(t*N/n));
  if(j||!t)ary[j]=name;
 }
 return canonical(ary)
}
function transposeBar(b,n){
 let notes=(n<0?'C Db D Eb E F Gb G Ab A Bb B':'C C# D D# E F F# G G# A A# B').split(' ');
 const shift=x=>notes[(pc(x)+n+24)%12];
 return b.split(':').map(x=>{
  if(x==='.'||n%12===0)return x;
  const c=parse(x);return shift(c.root)+c.q+(c.slash?'/'+shift(c.slash):'')
 }).join(':')
}
// The sounding chart remains in seq. Keep its unshifted spelling as well,
// so reopening the dialog or switching grooves cannot apply the shift twice.
function originalBars(seq,shift,previous=[],home=[]){
 return seq.map((bar,i)=>{
  if(!shift)return bar;
  const idx=previous[i]===bar?i:previous.indexOf(bar);
  return idx>=0&&home[idx]?home[idx]:transposeBar(bar,-shift)
 })
}
function normaliseKey(s){
 if(!Number.isInteger(s.shift)||Math.abs(s.shift)>11)s.shift=0;
 if(!s.shift||!Array.isArray(s.home)||s.home.length!==s.seq.length||!s.home.every(b=>barValid(b,pulses(s)))){
  s.home=originalBars(s.seq,s.shift)
 }
 return s
}
const keyLabel=n=>tr('transpose')+(n===0?'':' '+(n>0?'+':'')+n);
function barText(b){
 if(!b.includes(':'))return b;
 return '['+b.split(':').join(' ')+']'
}
function readBars(raw,N){
 const out=[];
 function take(bits){
  if(!bits.length)return;
  const bar=canonical(bits);
  if(!bar||bits.length>N)throw Error(tr('badBar',out.length+1,N));
  out.push(bar)
 }
 const clean=raw.trim().replace(/[｜]/g,'|').replace(/[，,、;；]/g,' ').replace(/[［]/g,'[').replace(/[］]/g,']');
 // A bracketed group spells out beats. In pipe notation, two plain names share one bar.
 if(clean.includes('|')&&!/[\[\]:]/.test(clean)){
  for(const chunk of clean.split(/[|\n]/).map(x=>x.trim()).filter(Boolean)){
   let a=chunk.split(/\s+/);
   if(a.length===2&&N>2&&!a.includes('.'))a.splice(1,0,...Array(Math.ceil(N/2)-1).fill('.'));
   take(a)
  }
 }else{
  for(const token of clean.match(/\[[^\[\]]*\]|[^\s|]+/g)||[]){
   if(token.startsWith('[')&&token.endsWith(']'))take(token.slice(1,-1).trim().split(/\s+/));
   else take(token.split(':'))
  }
 }
 if(out.length<1||out.length>64)throw Error(tr('length'));
 return out
}
const startBar=s=>s.range?s.range[0]-1:0;
const spanCount=s=>s.range?s.range[1]-s.range[0]+1:s.seq.length;
function playSheet(s){
 if(!s.range)return s;
 return {...s,seq:s.seq.slice(startBar(s),s.range[1]),range:null,base:startBar(s)}
}
// Every four slots are a beat. Digits are sixteenth offsets, letters a-f are 10..15.
// Bass: r root, 3 third, 5 fifth, o octave, a approach. Comping: x stab, l sustain.
const charts={
 'Chicago':      ['08a','4c','S','r...3.5.r...5.a.','..x.l.....x.x...'],
 'Texas':        ['0268e','4bc','S','r.5.o...r.3.5.a.','x...x.x...x...x.'],
 'Blues Rock':   ['038ae','4c','R','r.r...5.r.o.r.5.','l.....x.l.....x.'],
 'Hard Rock':    ['0238ab','4c','O','r.rrr.r.r.55r.5.','l.......l...x...'],
 'Rock Ballad':  ['078','4c','R','r......5r.....a.','l.......l.....x.'],
 'Alternative':  ['0368b','4c','H','r..5..r.r..o..r.','..x...x.l...x...'],
 'Southern Rock':     ['068ab','4c','S','r...5.r.3.5.o.5.','x...l.....x...x.'],
 'Arena':        ['048ac','4c','O','r...r.5.o...r.a.','l.......l.......'],
 'Slap':         ['036a','47c','F','r..o..5.o.r..o.a','...x..x..x.x..x.'],
 'Funk Fusion':  ['039be','46c','F','r..5..o..r.5..a.','..x..x...x...x..'],
 'Acoustic':     ['08b','4c','B','r.....5.r...3...','l...x...l...x.x.'],
 'Synth Pop':    ['048c','4c','D','r.oro.r.r.o.5.o.','..x...x...x...x.'],
 'Modern Pop':   ['03a','4c','P','r..r......5...o.','l.....x...l.....'],
 'Heavy':        ['02368a','4c','O','r.rr..r.r.5.r.r.','l.......x...x...'],
 'Groove':       ['01368abf','8','M','rr.r..r.r.55...r','x.....x.l......x'],
 'Smooth Jazz':  ['07a','4c','B','r......5..o...a.','l.....x...l...x.'],
 'Jazz Waltz':   ['08','46','J','r...3...5...a...','l.....x...x...x.'],
 'Bebop':        ['08','6b','J','r...5...3...a...','..x.....x.x.....'],
 'Neo Soul':     ['037a','4c','P','r..5...o..5...a.','l......x..l.....'],
 'Motown':       ['048ac','4c','T','r.3.5..rr.o.5.a.','x...x.x...x.x.x.'],
 'Slow Jam':     ['078e','8','B','r......5r.....o.','l........x....x.'],
 'Gospel':       ['0368b','4c','T','r.5.3..or..5..a.','x..x..x.l...x.x.'],
 'Soul Shuffle': ['0468c','4c','S','r..33.5.o...5.a.','..x.x...x.x.x...'],
 'Country Rock': ['028a','4c','H','r...5.r.o...5.a.','x...x.x.l...x...'],
 'Train Beat':   ['08','4c','N','r...5...r.3.5...','....x.......x.x.'],
 'Bluegrass':    ['08','4c','T','r...5...o...5.a.','..x...x...x...x.'],
 'Country Ballad':['08e','4c','B','r.......5.....a.','l.......l...x...'],
 'Honky Tonk':   ['048c','4c','S','r.3.5.3.r.5.o.5.','x.x.x.x.x.x.x.x.'],
 'One Drop':     ['8','8','G','r.....5.o..5..r.','..x...x...x...x.'],
 'Roots':        ['28e','8','G','r.r...5...o...5.','..x..xx...x...x.'],
 'Ska':          ['08','4c','G','r...3...5...a...','..x...x...x...x.'],
 'Rocksteady':   ['08b','48c','G','r..5..o.r...5.a.','..x...x...x...x.'],
 'Steppers':     ['048c','8','G','r...r.5...r.5.o.','..x..xx...x..xx.'],
 'Samba':        ['0368be','4a','L','r..r..5.r..o..5.','x..x..x..x..x.x.'],
 'Salsa':        ['06e','4a','C','r.....5...r...o.','..x.x..x..x.x..x'],
 'Rumba':        ['06b','4c','L','r.....5.r..o..5.','x..x..x.x..x..x.'],
 'Latin Rock':   ['0368a','4c','C','r..r..5.o...5.a.','l.....x.x..x..x.'],
 'Mambo':        ['078e','4c','C','r..3..5...r...5.','..x..x..x..x..x.']
};
function chartNotes(s,i,c,next){
 const [kick,snr,feel,low,high]=charts[variationName(s)],n=pulses(s),trip=meterOf(s).div===3;
 const slots=n===2?[0,1]:n===3?[0,1,2]:n===5?[0,1,2,0,3]:[0,1,2,3];
 const notes=[],bs=[],ks=[],sw='SJ'.includes(feel)||trip;
 const pitches={r:c.low,'3':c.r+c.steps[1],'5':c.r+(c.steps.find(k=>k>=6&&k<=8)??7),o:c.low+12,a:next.low+(next.low>c.low?-1:1)};
 function hit(t,k,v){notes.push([0,t,'d'+k+'_'+(v<45?0:v<86?1:2),1,3,drumMix[k]*(v/105)**1.2])}
 for(let j=0;j<n;j++){
  let base=slots[j]*4,back=j===1||j===n-1&&n>3,off=sw?2/3:.5;
  let hat=({R:51,O:26,J:51,T:70,C:56,L:70,M:51,S:51})[feel]||42;
  hit(j,hat,feel==='C'?59:j===0?90:back?74:80);
  if(feel!=='J'||back||trip)hit(j+off,feel==='D'||feel==='G'&&back?46:feel==='C'?70:hat,feel==='D'?82:56);
  if(trip||'FLN'.includes(feel))hit(j+(trip?1/3:.25),hat,40);
  if(!trip&&'FPL'.includes(feel))hit(j+.75,hat,back?63:48);
  if(feel==='N'){hit(j,38,54);hit(j+off,38,70);hit(j+.75,38,37)}
  if(feel==='P'&&back)hit(j+.02,57,84);
  if(feel==='T'&&back)hit(j+.013,39,81);
  if(feel==='J'&&back)hit(j,44,108);
  if('LC'.includes(feel)){
   hit(j+off,j%2?60:61,back?88:67);
   if(j===1||j===2)hit(j,61,56);
  }
  for(let h=0;h<4;h++){
   let idx=base+h,digit=idx.toString(16),t=j+(sw?[0,1/3,2/3,5/6][h]:h/4);
   let drop=n===2&&j===1&&h===0&&!kick.match(/[04]/);
   if(kick.includes(digit)||drop||n===2&&j===1&&h===0&&kick==='28e')hit(t,36,h?87:104);
   if(snr.includes(digit)||n===2&&j===1&&h===0&&!snr.includes('4'))hit(t,'BGLC'.includes(feel)?37:'OM'.includes(feel)?40:38,feel==='J'?69:h?56:104);
   if('LC'.includes(feel)&&(i%2?'4ae':'068').includes(digit))hit(t,75,69);
   if(pitches[low[idx]])bs.push([t,pitches[low[idx]],h?.74:j?.86:1]);
   if(high[idx]&&high[idx]!=='.')ks.push([t,high[idx]==='l']);
  }
 }
 if(!ks.length)ks.push([0,true]);
 bs.forEach(([t,k,g],a)=>voiceNote(notes,1,t+.004,k,Math.min((bs[a+1]?.[0]??n)-t-.018,feel==='F'?.26:feel==='G'?.82:1.66),g));
 ks.forEach(([t,long],a)=>c.keys.forEach((k,v)=>voiceNote(notes,2,t+v*.006,k,Math.min((ks[a+1]?.[0]??n)-t-.03,long?1.83:feel==='G'?.155:.285),(long?.91:.73)*Math.sqrt(3/c.keys.length))));
 return notes
}
function voiceNote(list,tr,t,k,d,g){
 const bank=tr===1?[28,31,34,37,40,43,46]:[55,57,59,60,62,64,65];
 const src=bank.reduce((p,q)=>Math.abs(q-k)<Math.abs(p-k)?q:p);
 list.push([tr,t,(tr===1?'b':'p')+src,2**((k-src)/12),d,g])
}
const grooveFn=st=>Object.hasOwn(charts,variationName(st))?chartNotes:baseGroove;
// Each groove gets one cymbal clock. Drum performances still provide kick,
// snare and tom timing. Pedal and stick notes must never double a hi-hat hit.
const hatDrums=new Set([26,42,44,46]);
const clockDrums=new Set([...hatDrums,51,53]);
function cymbalLine(st,notes,hit){
 const name=variationName(st),feel=charts[name]?.[2],N=pulses(st),power=st.complexity??1;
 const compound=meterOf(st).div===3;
 const swingRide=['Swing','Jazz Waltz','Bebop'].includes(name);
 const shuffle=['Chicago','Texas','Boogie','Southern Rock','Honky Tonk','Soul Shuffle'].includes(name);
 const triplet=compound||name==='Shuffle'||name==='Slow Blues';
 const busy=['Pocket','Slap','Funk Fusion','Dance Pop','Fusion'].includes(name);
 const lightQuarter=power===0&&!triplet&&(name==='Breakdown'||name==='Half Time');
 const clock=feel==='C'||feel==='L'||feel==='T'?'percussion':
    swingRide||feel==='R'||['Slow Blues','Classic','Thrash','Double Kick'].includes(name)?'ride':
    feel==='O'||name==='Punk Rock'||name==='Breakdown'?'wash':'hat';
 // Keep a single, repeating subdivision for every bar, including fills.
 const grid=triplet?[0,1/3,2/3]:shuffle?[0,2/3]:lightQuarter?[0]:
   ((busy&&power>0)||(power===2&&clock==='hat'&&feel!=='G'))?[0,.25,.5,.75]:[0,.5];
 for(let j=0;j<N;j++){
  const back=N===5?j===1||j===4:j%2===1;
  if(swingRide){
   hit(j,51,j===0?98:87);
   if(compound)hit(j+1/3,51,50);
   if(back||compound)hit(j+2/3,51,66);
   if(back)hit(j,44,84);
   continue
  }
  for(const f of grid){
   const off=f!==0;
   let n=clock==='ride'?51:clock==='wash'?26:42;
   let v=!off?(j===0?86:back?75:81):f===.5||f===2/3?64:50;
   if(clock==='percussion'){
    n=feel==='C'&&!off?56:70;v=n===56?57:off?57:80
   }else if(clock==='wash')v=off?51:68;
   else if(name==='Disco'||feel==='D'||feel==='G'&&back){
    if(f===(triplet?2/3:.5)){n=46;v=73}
   }
   if(name==='Soft Pop'||name==='Ballad'||feel==='B')v*=.86;
   hit(j+f,n,v)
  }
 }
 // Closing the cymbal damps the preceding hit, also across a bar line.
 let end=N;
 for(let i=notes.length-1;i>=0;i--){
  const e=notes[i];
  if(e[0]===0&&hatDrums.has(parseInt(e[2].slice(1)))){
   e[4]=end-e[1];end=e[1]
  }
 }
}

function phrase(st,i){
 const N=pulses(st),parts=spans(st.seq[i],N),next=parse(st.seq[(i+1)%st.seq.length].split(':')[0]);
 const num=i+(st.base||0),density=st.power??1,amp=[.8,1,1.13][density],notes=[];
 const fill=st.fill&&((i+1)%st.fill===0), fn=grooveFn(st);

 parts.forEach(({t:a,end:b,c},pi)=>{
  const prev=parts[pi-1]?.c||previousChord(st,i), aim=parts[pi+1]?.c||next;
  const keys=closestKeys(c,prev);
  // Move the bottom of the keyboard above the bass player's register.
  c={...c,keys:st.role==='Bass'?keys.map(p=>p<60?p+12:p).sort((a,b)=>a-b):keys};
  const events=fn(st,num,c,aim);
  if(!pi){
   for(const event of events){
    const [track,t,key,step,d,g]=event;if(track)continue;
    const drum=parseInt(key.slice(1)),off=Math.abs(t-Math.round(t))>.11;
    if(clockDrums.has(drum)||drum===70||drum===56)continue;
    if(fill&&t>=N-.94&&drum!==36)continue;
    if(st.complexity===0&&!fill&&((off&&![36,37,38,40,75].includes(drum))||(off&&g<.45)||[43,45,48].includes(drum)))continue;
    notes.push([0,Math.min(N-.006,Math.max(0,t)),key,step,d,g*amp])
   }
  }
  const layers=[[],[],[]];
  for(const e of events){
   const [tr,t]=e;
   if(!tr||t<a||t>=b)continue;
   if(st.complexity===0&&tr===1&&t>a+.12&&t%1>.11&&t%1<.92&&layers[tr].length&&!st.movement)continue;
   if(st.complexity===0&&tr===2&&t>a+.12&&layers[tr].length&&t>layers[tr][0][1]+.09)continue;
   layers[tr].push(e)
  }
  // Keep the drum phrase continuous, add a real attack at each change and damp the old harmony.
  if(parts.length>1||st.movement){
   const kind=st.movement;
   if(kind){
    layers[1]=[];
    for(let k=a;k<b;k++){
     const aim=parts[pi+1]?.c||next;
     const pitches=[c.low,c.r+c.steps[1],c.r+(c.steps.find(u=>u>=6&&u<=8)??7),c.low+12];
     const pitch=kind===1?c.low:k===a?c.low:k===b-1?aim.low+(aim.low>c.low?-1:1):pitches[(k-a)%4];
     voiceNote(layers[1],1,k,pitch,.92,k===a?.95:.76)
    }
   }else{
    layers[1]=layers[1].filter(e=>e[1]>a+.11);
    voiceNote(layers[1],1,a,c.low,Math.min(.92,b-a-.01,...layers[1].map(x=>x[1]-a-.02)),.96)
   }
   if(parts.length>1){
    layers[2]=layers[2].filter(e=>e[1]>a+.15);
    const len=Math.min(1.16,b-a-.018,...layers[2].map(e=>e[1]-a-.015));
    c.keys.forEach((k,z)=>voiceNote(layers[2],2,a+z*.005,k,len,.83*Math.sqrt(3/c.keys.length)))
   }
  }
  arrangePart(st,layers,c,aim,a,b,num);
  for(const layer of layers)for(const [tr,t,key,step,d,g] of layer){
   if(t<b&&d>0)notes.push([tr,t,key,step,Math.min(b-t,d),g*(tr===1?.93+.07*density:amp)])
  }
 });
 function strike(t,n,v){notes.push([0,t,'d'+n+'_'+(v<45?0:v<85?1:2),1,3,drumMix[n]*(v/105)**1.2*amp])}
 if(st.complexity===2){
  for(let j=0;j<N;j++){
   const time=j+(swingGrid(st)?1/3:(j+num)%2?.25:.75);
   if((j%2||j===0&&num%2)&&!(fill&&j===N-1)&&!notes.some(e=>!e[0]&&[38,40].includes(kitNo(e))&&Math.abs(e[1]-time)<.15))strike(time,38,37+(num%3)*3);
  }
  if(num%2===1)strike(N-(meterOf(st).div===3?1/3:.5),36,84);
  if(!num)strike(0,55,72);
 }
 if(fill){
  const steps=meterOf(st).div===3||st.style==='Blues'?3:st.complexity===0?2:4;
  const ending=(i+1)/st.fill-1+[4,8,12].indexOf(st.fill)+(st.evolve?st.take||0:0);
  const line=[[38,48,45,43],[40,38,48,45],[48,45,38,43]][ending%3];
  for(let j=0;j<steps;j++)strike(N-1+j/steps,line[j===steps-1?3:j],j===steps-1?102:74+6*j);
 }
 if(st.fill&&i>0&&i%st.fill===0)strike(0,55,79);
 cymbalLine(st,notes,strike);
 return notes.sort((a,b)=>a[1]-b[1])
}
