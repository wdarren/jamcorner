'use strict';
const SR=32000, instruments=['Drums','Bass','Keys','Guitar'], defaults={Blues:80,Rock:120,Funk:100,Pop:96,Metal:155,Jazz:124,'R&B':82,Country:114,Reggae:76,Latin:105};
const chords={
 '':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus2:[0,2,7],sus4:[0,5,7], '5':[0,7],
 '6':[0,4,7,9],m6:[0,3,7,9],add9:[0,4,7,14],dim:[0,3,6],aug:[0,4,8],m7b5:[0,3,6,10],dim7:[0,3,6,9],
 '9':[0,4,7,10,14],m9:[0,3,7,10,14],maj9:[0,4,7,11,14],madd9:[0,3,7,14],'7sus4':[0,5,7,10],'7b9':[0,4,7,10,13],'7#9':[0,4,7,10,15],'11':[0,4,7,10,14,17],'13':[0,4,7,10,14,21]
};
const scale={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function letter(n){return n[0].toUpperCase()+n.slice(1)}
function pc(n){return (12+scale[n[0]]+(n[1]=='#'?1:n[1]=='b'?-1:0))%12}
function parse(raw){
 const m=String(raw).trim().replace(/♭/g,'b').replace(/♯/g,'#').match(/^([A-Ga-g][b#]?)([^/\s]*)(?:\/([A-Ga-g][b#]?))?$/);
 if(!m)return null;
 const root=letter(m[1]),slash=m[3]?letter(m[3]):'';
 let q=m[2].replace(/^M(?=\d|$)/,'maj').toLowerCase().replace(/^min/,'m').replace(/^-/,'m').replace('ø7','m7b5').replace('°','dim');
 if(q==='maj')q=''; if(q==='sus')q='sus4';
 if(!Object.prototype.hasOwnProperty.call(chords,q))return null;
 let r=28+(pc(root)+8)%12, low=slash?28+(pc(slash)+8)%12:r, steps=chords[q];
 let keys=steps.filter(k=>steps.length<=4||k!==7).map(k=>55+(pc(root)+k+5)%12).sort((a,b)=>a-b);
 return {root,q,slash,r,low,keys,steps,name:root+q+(slash?'/'+slash:'')};
}
// Bounded least-recently-used caches for decoded and processed mono PCM.
function sampleCache(limit){
 const map=new Map();
 let bytes=0;
 return {
  get bytes(){return bytes},
  get(key){
   const item=map.get(key);
   if(item){map.delete(key);map.set(key,item)}
   return item
  },
  set(key,value){
   if(map.has(key)){bytes-=map.get(key).byteLength;map.delete(key)}
   map.set(key,value);bytes+=value.byteLength;
   while(bytes>limit&&map.size){
    const oldest=map.keys().next().value;
    bytes-=map.get(oldest).byteLength;map.delete(oldest)
   }
  }
 }
}
const rawBank=sampleCache(12*1024*1024);
function wave(key){
 const saved=rawBank.get(key);if(saved)return saved;
 const [gain,encoded]=sounds[key],s=atob(encoded),f=new Float32Array(s.length>>1);
 for(let i=0;i<f.length;i++)f[i]=((s.charCodeAt(i*2)|s.charCodeAt(i*2+1)<<8)<<16>>16)*gain;
 rawBank.set(key,f);return f
}
const drumMix={60:.57,61:.6,70:.29,75:.38,56:.38,39:.53,57:.58,36:1.15,38:.9,40:.78,37:.53,51:.20,53:.20,44:.22,42:.26,46:.16,26:.19,48:.74,45:.8,43:.8,55:.24};
grooves.Metal=[];
for(let i=0;i<16;i++){
 const hit=(t,n,v)=>grooves.Metal.push([i*4+t,n,v]);
 for(let j=0;j<8;j++)hit(j*.5,j===0&&i%4===0?55:i%4===3?26:51,j%2?62:99);
 for(const t of (i%4===3?[0,.25,.5,1,1.5,2,2.25,2.5]:i%2?[0,.25,.5,.75,1.5,2,2.25,2.75,3.5,3.75]:[0,.25,.5,1.5,1.75,2,2.25,2.5,3.5]))hit(t,36,t%1?87:112);
 hit(1,40,116);hit(3,38,119);

}
function classicPattern(s,i,c,next){
 const a=i%16, notes=[],{low:r,steps,keys}=c;
 for(const [t,n,v] of grooves[s])if(t>=a*4-.12&&t<a*4+3.88){
  notes.push([0,Math.max(0,t-a*4),'d'+n+'_'+(v<45?0:v<85?1:2),1,3,drumMix[n]*(v/105)**1.2]);
 }
 let bass=[],piano=[];
 const fifth=c.r+(steps.find(u=>u>=6&&u<=8)??7),third=c.r+steps[1],oct=r+12,
 lead=next.low+(next.low>r?-1:1);
 if(s==='Blues'){
  bass=[ [0,r,1.51,1],[1.66,fifth,.26,.49],[2,i%3===0?oct:r,.93,.83],[3,fifth,.56,.62],[3.66,lead,.29,.56] ];
  if(i%4===3||[5,8,10].includes(a))bass=[[0,r,.93,1],[1,third,.91,.72],[2,fifth,.82,.86],[3,third,.62,.72],[3.66,lead,.3,.53]];
  piano=i%2?[[.66,.69,.7],[2,1.58,.8]]:[[.025,1.38,.83],[2.66,.88,.66]];
 }else if(s==='Rock'){
  let line=i%2?[r,r,r,fifth,r,r,fifth,lead]:[r,r,r,r,r,fifth,oct,fifth];
  if(i%4===3)line=[r,r,fifth,fifth,oct,fifth,third,lead];
  bass=line.map((v,h)=>[h*.5,v,h%2?.395:.44,[1,.69,.85,.72,.95,.78,.8,.68][h]]);
  piano=i%2?[[.01,1.86,1],[2.51,.77,.71]]:[[.015,1.32,.93],[1.51,.32,.5],[2.025,1.48,.74]];
 }else if(s==='Funk'){
  bass=[[0,r,.29,1],[.5,r,.37,.8],[1.26,oct,.17,.64],[1.75,fifth,.27,.70],[2.5,r,.43,1],[3.24,oct,.18,.58],[3.75,lead,.19,.55]];
  if(i%2)bass.splice(2,2,[1.49,fifth,.22,.74],[1.77,oct,.17,.51],[2,third,.24,.64]);
  if(i%4===3)bass.splice(-2,2,[3,fifth,.2,.72],[3.26,third,.17,.65],[3.5,r,.19,.55],[3.76,lead,.19,.52]);
  piano=i%2?[[.75,.18,.8],[1.53,.25,.65],[2.25,.2,.57],[3.02,.26,.83]]:[[.26,.18,.64],[1.03,.31,.81],[2.76,.19,.72],[3.51,.17,.64]];
 }else if(s==='Pop'){
  bass=[[0,r,1.35,1],[1.49,r,.45,.68],[2.01,fifth,.82,.74],[3,i%2?third:oct,.87,.63]];
  piano=[[.015,1.15,.87],[1.51,.48,.62],[2.03,1.01,.74],[3.5,.46,.51]];
 }else if(s==='Metal'){
  bass=notes.filter(m=>m[2].startsWith('d36')).map(m=>[m[1],m[1]===2.5?fifth:r,.21,m[1]%1?.72:1]);
  piano=[[0,.84,.68],[2,.67,.5]];
 }else{
  bass=[[0,r,.93,.92],[1,third,.96,.79],[2,fifth,.91,.84],[3,lead,.94,.72]];
  piano=i%2?[[.67,.28,.8],[2,1.3,.74]]:[[0,.8,.8],[1.66,.32,.68],[3.01,.64,.71]];
 }
 let voice=(track,t,k,d,g)=>{
  const bank=track===1?[28,31,34,37,40,43,46]:[55,57,59,60,62,64,65];
  let b=bank.reduce((p,n)=>Math.abs(k-n)<Math.abs(k-p)?n:p);
  notes.push([track,t,(track===1?'b':'p')+b,2**((k-b)/12),d,g])
 };
 for(let [t,k,d,g] of bass)voice(1,t+.006,k,d,g);
 for(let [t,d,g] of piano)keys.forEach((k,z)=>voice(2,t+.009*z,k,d,g*Math.sqrt(3/keys.length)));
 return notes
}
const gains={Blues:[.601,.136,.059],Rock:[.658,.128,.043],Funk:[.694,.166,.065],Pop:[1.14,.137,.045],Metal:[.36,.188,.044],Jazz:[.67,.125,.056]};
function metronome(st,x,length=x.length){
 const d=meterOf(st).div,n=units(st);
 for(let h=0;h<n;h++){
  const sub=h%d!==0, start=Math.round(h*length/n);
  const hz=!h?1510:sub?780:1030, level=sub?.085:.27;
  for(let k=0;k<1600&&start+k<length;k++)x[start+k]+=level*Math.sin(2*Math.PI*k*hz/SR)*Math.exp(-k/(sub?230:355))
 }
}
function activeLevel(st,i){return st.mute[i]||st.solo>=0&&st.solo!==i?0:st.vol[i]/[80,74,42,60][i]}

