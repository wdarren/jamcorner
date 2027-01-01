'use strict';
// Auto selects a guitar and a keyboard. Explicit mixer choices always win.
const backingTones={
 Blues:[1,2],Rock:[1,0],Funk:[4,4],Pop:[3,0],Metal:[2,3],
 Jazz:[0,0],'R&B':[0,1],Country:[3,0],Reggae:[0,2],Latin:[3,0]
};
function instrumentTone(s,track){
 const tone=s.tones?.[track]??(track===3?autoTone:0);
 if(tone!==autoTone)return tone;
 return styleTone(s,track)
}
function styleTone(s,track){
 const name=variationName(s);
 if(track===3){
  if(['Rock Ballad','Bossa Nova'].includes(name))return 3;
  if(['Hard Rock','Punk Rock'].includes(name))return 2;
  if(['Disco','Synth Pop','Modern Pop','Salsa'].includes(name))return 0;
  if(['Funk Rock','Country Rock','Latin Rock'].includes(name))return 1
 }
 return backingTones[s.style][track===3?0:1]
}

// Four slots per beat, one group per beat. D/U are accented down/up strokes,
// d/u short strokes, x a dead stroke and m a palm-muted low-string hit.
// Long strokes ring only until the next attack or chord boundary.
const strums={
 Blues:['D.u. d... D.u. d.u.','D... ..u. d... ..U.','D.m. d.m. D.m. d.u.',
        'd... ..U. d.u. ..u.','D.u. ..U. d... d.u.','D.m. d.U. D.m. d.U.'],
 Rock:['D.m. d.U. D... d.u.','D... ..U. d... ..u.','D.d. D.d. D.d. D.d.',
       'D.mm d.m. D.mm ..U.','D... .... ..U. d...','D..u ..D. .u.. d.U.',
       'D.u. d... ..U. d.u.','D... D... D... D.u.'],
 Funk:['dx.u .xU. x.du .xU.','D..x d.U. .xdu d.xu','..U. x.U. ..U. x.U.',
       'd.xU .xd. ..xu d.x.','.xDu ..xU .d.u x.d.'],
 Pop:['D... d.u. ..U. d.u.','D... .... d... ..u.','..U. ..U. ..U. d.u.',
      'D.u. d.U. ..u. d.u.','d... ..u. d... ..U.','D..u ..D. ..u. d...'],
 Metal:['D.m. m.D. m.m. d.m.','D... m..m D... ..m.','Dmmm D.m. Dmmm D.m.',
        'D.mm ..D. D.m. ..m.','D..m ..m. D.m. .m..'],
 Jazz:['d... ..u. .... d...','D..u ..d. D..u ..d.','d..u .x.. ..U. .d..',
       'D... ..u. .... d.u.','d... ..u. d... ..u.','..u. d... ..u. ....'],
 'R&B':['...u ..D. .x.. ..u.','..u. d.u. ..u. d.u.','D... .... ..u. ....',
        'd..u ..U. d.x. ..u.','d... ..U. d.u. ..u.'],
 Country:['D... d.u. D.u. d.u.','m... d.u. m... d.u.','m.u. d... m.u. d...',
          'D... ..u. d... d.u.','m.u. d.u. m... d.u.'],
 Reggae:['..u. ..U. ..u. ..U.','..u. ..Ux ..u. ..U.','..U. ..U. ..U. ..U.',
         '..u. ..U. ..ux ..U.','..ux ..U. ..ux ..U.'],
 Latin:['d..u ..D. .u.. d.u.','..u. d..u ..d. .u..','D..u ..d. D... ..u.',
        'D..m ..U. D.u. ..u.','..u. .d.. ..U. d..u']
};

// Low E to high E. Each choice records the string as well as the fret.
// Keep real grips in a small cache, then choose the nearest useful position.
const tuning=[40,45,50,55,59,64],grips=new Map();
// A barre can span a higher fret, but not an open string or a lower fret.
function fingersNeeded(strings){
 let count=0;
 for(let i=0;i<strings.length;i++){
  const fret=strings[i].fret;
  if(!fret)continue;
  let j=i-1;
  while(j>=0&&strings[j].fret>fret)j--;
  if(j<0||strings[j].fret!==fret)count++
 }
 return count
}
function guitarShapes(c,style){
 const id=c.root+c.q+' '+style;
 if(grips.has(id))return grips.get(id);
 const root=pc(c.root),third=c.steps[1],fifth=c.steps.find(n=>n>=6&&n<=8);
 const power=style==='power',high=style==='high',acoustic=style==='acoustic';
 const steps=power?[0,fifth??third]:c.steps;
 const seventh=steps.find(x=>x===10||x===11);
 const required=power?steps:[third,seventh,steps.at(-1)].filter(Number.isFinite);
 if(steps.length<=4&&!power)required.push(0);
 const options=[];
 // Search adjacent strings within a hand span. All shapes are movable
 // except for open strings, which are permitted only in first position.
 for(let start=0;start<=3;start++){
  function search(strings,low,top){
   const len=strings.length;
   if(len>=3){
    const intervals=strings.map(v=>v.interval);
    const first=intervals[0],last=strings.at(-1);
    const missing=required.filter(x=>!intervals.includes(x%12)).length;
    const unique=new Set(intervals).size;
    const width=top-low;
    const position=strings.find(v=>v.fret)?.fret||0;
    if((len<=4||fingersNeeded(strings)<=4)&&(!power||first===0)){
     const target=high?63:acoustic?54:58;
     const middle=(strings[0].midi+last.midi)/2;
     const cost=missing*35+(Math.min(steps.length,4)-unique)*6+
      Math.abs(middle-target)*.58+Math.abs(len-(power?3:acoustic?5:4))*2+
      (first!==0&&!high?4:0)+(acoustic?position*.65:0)+width*.75+
      (len===4&&first===0&&steps.includes(14)?-4:0);
     options.push({strings,cost,position});
    }
   }
   const s=start+len;
   if(s>5||len>=(power?3:acoustic?5:4))return;
   for(const step of steps){
    const fret=(root+step-tuning[s]+72)%12;
    for(let f=fret;f<=15;f+=12){
     const bottom=f?Math.min(low,f):low,cap=Math.max(top,f);
     if(cap-bottom>3||cap>4&&(f===0||strings.some(v=>v.fret===0)))continue;
     const midi=tuning[s]+f;
     if(len&&midi<=strings.at(-1).midi)continue;
     search([...strings,{string:s,fret:f,midi,interval:step%12}],bottom,cap)
    }
   }
  }
  search([],16,0)
 }
 options.sort((a,b)=>a.cost-b.cost);
 const result=options.slice(0,12);
 grips.set(id,result);
 return result
}
function guitarGrip(s,c,prev){
 const style=s.style==='Metal'||s.style==='Rock'&&variationName(s)!=='Rock Ballad'?'power':
  ['Funk','Reggae','R&B'].includes(s.style)?'high':
  ['Pop','Country','Latin'].includes(s.style)?'acoustic':'normal';
 const choices=guitarShapes(c,style);
 const anchor=guitarShapes(prev,style)[0];
 const rank=g=>g.cost+Math.abs(g.position-anchor.position)*.65-
   g.strings.filter(x=>anchor.strings.some(y=>x.midi===y.midi&&x.string===y.string)).length*.65;
 return choices.reduce((best,g)=>rank(g)<rank(best)?g:best).strings
}

function guitarPart(s,i,notes,warp,hash){
 const n=pulses(s),bar=i+(s.base||0),parts=spans(s.seq[i],n);
 const tone=instrumentTone(s,3),trip=swingGrid(s),density=s.complexity??1;
 const grid=strums[s.style][s.variant||0].split(' ');
 const attacks=[],beatSeconds=60/s.bpm,feel=[0,1,1.65][s.humanize??1];
 const off=trip?2/3:.5,metal=s.style==='Metal',skank=s.style==='Reggae';
 const fill=s.fill&&(i+1)%s.fill===0;
 for(let beat=0;beat<n;beat++){
  const group=grid[n===5&&beat===3?0:beat===4?3:beat];
  if(density===0){
   if(skank||beat%2===0||parts.some(p=>p.t===beat))
    attacks.push([beat+(skank?off:0),skank?'u':'D']);
   continue
  }
  for(let j=0;j<4;j++){
   let hit=group[j];
   if(hit==='.'&&density===2&&j===2&&(beat+bar)%2&&!skank)hit=metal?'m':'u';
   if(hit==='.'||fill&&beat===n-1&&j>0)continue;
   const time=beat+(trip?[0,1/3,2/3,5/6][j]:j/4);
   attacks.push([time,hit])
  }
 }
 // Let double kicks drive the chugs without doubling adjacent sixteenths.
 if(metal&&density>0)for(const e of notes)if(e[0]===0&&kitNo(e)===36){
  const step=trip?6:4;
  const beat=Math.floor(e[1]);
  let t=beat;
  for(let slot=1;slot<=step;slot++){
   const candidate=beat+slot/step;
   if(Math.abs(warp(candidate)-e[1])<Math.abs(warp(t)-e[1]))t=candidate
  }
  if(t<n&&!attacks.some(([v])=>Math.abs(warp(v)-warp(t))<.1)&&!(fill&&t>=n-1))attacks.push([t,'m'])
 }
 const amp=[.8,1,1.13][s.power??1];
 parts.forEach(({t:a,end:b,c},idx)=>{
  const chord=guitarGrip(s,c,parts[idx-1]?.c||previousChord(s,i)).map(v=>v.midi);
  const hits=attacks.filter(([t])=>t>=a&&t<b).sort((x,y)=>x[0]-y[0]);
  if(!hits.some(([,h])=>h!=='x')){
   if(hits.length)hits[0][1]='d';
   else hits.push([a,skank?'u':'d'])
  }
  const times=hits.map(([t])=>Math.max(a,warp(t)+.004*feel*hash(t+31)/beatSeconds));
  hits.forEach(([t,h],j)=>{
   const up=h==='U'||h==='u',dead=h==='x',palm=h==='m',accent=h==='D'||h==='U';
   let strings=palm?chord.slice(0,2):up?chord.slice(-3).reverse():chord;
   const start=times[j],end=Math.min(b,times[j+1]??b);
   const gate=dead?.046:palm?.115:skank?.093:tone===4?.14:accent?1.68:.27;
   const stop=Math.min(end-.008,start+gate/beatSeconds);
   const sweep=(tone===3?.009:metal?.0024:.0045)*(up?.73:1)*(1+.16*feel*hash(t+37))/beatSeconds;
   const velocity=(dead?.38:palm?.85:accent?1:up?.72:.82)*amp*(1+.08*feel*hash(t+52));
   strings.forEach((pitch,k)=>{
    const at=start+k*sweep;
    if(at>=stop)return;
    const src=Math.min(72,Math.max(48,3*Math.round(pitch/3)));
    const key=(tone===3?'a':'e')+src;
    const detune=feel*hash(t+pitch+bar)*2.4;
    const gain=velocity*(1-.045*k)/Math.sqrt(strings.length);
    notes.push([3,at,key,2**((pitch-src+detune/100)/12),stop-at,gain,dead?'dead':palm||tone===4?'mute':'open',up?'up':'down'])
   })
  })
 })
}

// Original, short, sparse cabinet impulse responses at 32 kHz.
// The reflected taps vary with drive. Acoustic guitar bypasses this stage.
const cabinets=[
 [[0,.92],[3,.19],[9,-.075],[19,.045],[37,-.03]],
 [[0,.86],[2,.25],[6,.095],[11,-.15],[18,.08],[29,-.055],[48,.035]],
 [[0,.83],[2,.25],[5,.15],[9,-.14],[15,.085],[23,-.065],[39,.035]],
 null,[[0,.91],[3,.16],[11,-.085],[23,.05]]
];
function cabinet(samples,tone,frames){
 const taps=cabinets[tone];
 if(!taps)return;
 // Work backwards so earlier input samples are still unfiltered.
 const last=Math.min(samples.length-1,frames+512);
 for(let j=last;j>=0;j--){
  let y=0;
  for(let k=0;k<taps.length;k++){
   const tap=taps[k];
   if(j>=tap[0])y+=tap[1]*samples[j-tap[0]]
  }
  samples[j]=y
 }
}
// Drive the summed strings together so the amplifier reacts to the pick
// dynamics and the intervals of the chord. Two low-pass stages tame the fizz.
function finishGuitar(samples,tone,frames){
 const drive=[.32,1.35,3.9,.16,.55][tone];
 const level=[.127,.101,.088,.102,.235][tone];
 const cutoff=[.64,.51,.42,.81,.56][tone];
 let body=0,cone=0,air=0,dc=0;
 for(let j=0;j<Math.min(samples.length,frames+448);j++){
  const x=samples[j];
  body+=.033*(x-body);
  const pre=x-.92*body;
  const y=Math.tanh(drive*pre)*(tone===0?3.1:tone===3?6.25:tone===4?1.85:1);
  cone+=cutoff*(y-cone);air+=cutoff*(cone-air);
  dc+=.027*(air-dc);
  samples[j]=(air-dc)*level
 }
 cabinet(samples,tone,frames)
}
