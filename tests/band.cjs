'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const files='i18n bank studio-kit tones percussion guitar-electric guitar-acoustic guitar music rhythms arrange score feel palette player markdown'.split(' ');
const src=files.map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\n'+
  fs.readFileSync('ui.js','utf8').split('\n').filter(l=>/^const (initial|clone)=/.test(l)).join('\n');
async function check(){
 const s=ensureRhythm({style:'Funk',variant:0,bpm:96,seq:['Am7','D9','Fmaj7:.:E7','Am7'],
  loop:true,tones:[0,0,1,0],mute:[false,false,false,false]});
 const bass=(st,i)=>score(st,i).filter(e=>e[0]===1);
 const notes=bass(s,1).map(eventPitch);
 assert.deepEqual(notes.slice(-2),[38,30]);
 assert.equal(eventPitch(bass(s,2)[0]),29);
 assert.deepEqual(guitarGrip(s,parse('D9'),parse('Am7')).map(x=>x.fret),[5,4,5,5]);
 let shapes=0;
 for(const name of Object.keys(chords))for(const root of 'C Db D Eb E F F# G Ab A Bb B'.split(' ')){
  const c=parse(root+name);
  for(const style of ['high','power','normal','acoustic']){
   const grip=guitarShapes(c,style)[0].strings;
   const frets=grip.map(x=>x.fret).filter(Boolean);
   assert(Math.max(...frets)-Math.min(...frets)<=3);
   assert.equal(new Set(grip.map(x=>x.string)).size,grip.length);
   assert(grip.every(x=>x.midi===tuning[x.string]+x.fret&&c.steps.some(y=>(y+pc(root))%12===x.midi%12)));
   assert(fingersNeeded(grip)<=4);
   shapes++;
  }
 }
 let arts=new Set();
 for(const style in variations)for(const variant of variations[style].keys()){
  for(let i=0;i<4;i++)for(const e of bass({...s,style,variant,complexity:2},i)){
   assert(eventPitch(e)>=28&&eventPitch(e)<=52);
   if(e[6])arts.add(e[6]);
  }
 }
 assert.deepEqual(arts,new Set(['hammer','slide','ghost']));
 for(const e of bass({...s,movement:1},0))assert.equal(eventPitch(e),33);
 const keys=score(s,1).filter(e=>e[0]===2);
 assert(keys.length&&keys.every(e=>eventPitch(e)%12!==2),'D9 leaves root to bass');
 const pop=score({...s,style:'Pop'},0).filter(e=>e[0]===2);
 assert(pop[2][1]-pop[0][1]>.25,'broken piano chord');
 console.log('PASS',shapes,'guitar grips, pocket bass register, articulations and keyboard spacing');
 const hats=i=>rotateHits(s,i,score(s,i)).filter(e=>e[0]===0&&kitNo(e)===42);
 const grid=hats(0).map(e=>e[1]);
 assert.equal(grid.length,16);
 const samples=[];
 for(let i=0;i<4;i++){
  const h=hats(i);assert.deepEqual(h.map(e=>e[1]),grid);
  samples.push(...h.map(e=>e[2]));
  assert(h.every((e,k)=>!k||e[2]!==h[k-1][2]))
 }
 assert.equal(new Set(samples).size,3);
 const alternate={...s,evolve:true,fill:4};
 const clocks=st=>score(st,0).filter(holdsTime).map(e=>e[1]);
 const a=score(alternate,0);
 for(const [pocket,direction] of [[1,-1],[2,1]]){
  const shifted={...alternate,pocket},b=score(shifted,0);
  assert.deepEqual(clocks(shifted),clocks(alternate));
  for(let k=1;k<4;k++){
   const times=x=>x.filter(e=>e[0]===k).map(e=>e[1]);
   assert(times(b).some((t,i)=>(t-times(a)[i])*direction>.001));
  }
 }
 const vv=Array.from({length:5},(_,k)=>JSON.stringify(score(passSettings(alternate,k),3)));
 assert.equal(new Set(vv).size,4);assert.equal(vv[0],vv[4]);
 const single={...alternate,seq:['D9'],bpm:160,click:false};
 assert.equal(compatibilityTakes({...single,seq:Array(40).fill('Am')}),4);
 assert.equal(compatibilityTakes({...single,seq:Array(41).fill('Am')}),2);
 assert.equal(compatibilityTakes({...single,evolve:false}),1);
 const readWav=async(st,reps)=>Buffer.from(await rendered(st,false,reps).arrayBuffer());
 const cycle=await readWav(single,5);
 const length=Math.round(sec(single)*SR)*4;
 const segment=(wav,j)=>wav.subarray(44+j*length,44+(j+1)*length);
 assert.equal(cycle.length,44+length*5);
 assert(segment(cycle,0).equals(segment(cycle,4)));
 assert(!segment(cycle,0).equals(segment(cycle,1)));
 const repeat=await readWav({...single,evolve:false},3);
 assert(segment(repeat,0).equals(segment(repeat,1)));
 assert(segment(repeat,1).equals(segment(repeat,2)));
 const mix=await Promise.all([0,1,2].map(space=>readWav({...single,space},1)));
 assert(!mix[0].equals(mix[1])&&!mix[1].equals(mix[2]));
 for(const pcm of mix){
  let stereo=0,peak=0;
  for(let j=44;j<pcm.length;j+=4){
   const l=pcm.readInt16LE(j),r=pcm.readInt16LE(j+2);
   stereo+=Math.abs(l-r);peak=Math.max(peak,Math.abs(l),Math.abs(r))
  }
  assert(stereo>0&&peak>2000&&peak<30000)
 }
 const dry=await readWav({...single,solo:1,space:0},1);
 assert(dry.equals(await readWav({...single,solo:1,space:2},1)),'bass stays centred and dry');
 const old=fromMarkdown('| Am7 |');
 assert.deepEqual([old.evolve,old.pocket,old.space],[false,0,1]);
 for(const raw of ['jam_pocket: early','jam_variation: 1','jam_room: Hall'])
  assert.throws(()=>fromMarkdown('---\n'+raw+'\n---\n| Am7 |'));
 const cache=sampleCache(12);cache.set('a',new Float32Array(2));cache.set('b',new Float32Array(2));
 assert(!cache.get('a')&&cache.get('b')&&cache.bytes===8);
 let cases=0;
 const extras=Object.fromEntries(Object.entries(sounds).filter(([k])=>/^(a|e|d(60|61|70|75|39|56)|ep|slap|pick|up|org|pad|clav|synth)\d/.test(k)||/^d(60|61|70|75|39|56)_/.test(k)));
 for(const k in extras)delete sounds[k];
 for(const style in variations)for(const variant of variations[style].keys())for(const meter in meters){
  const N=meters[meter].beats;
  const st={...alternate,style,variant,meter,bpm:220,swing:75,humanize:2,complexity:2,tones:[0,1,5,5],
   seq:['Am7',['F#m7b5','E7','C/E','Dm9','G7'].slice(0,N).join(':'),'F','G']};
  const loaded=requiredBanks(st).map(b=>b[0]);
  assert(loaded.includes('tones'));
  for(let pass=0;pass<4;pass++)for(const pocket of [1,2]){
   const take=passSettings({...st,pocket},pass);
   const events=rotateHits(take,pass,score(take,pass));
   for(const [k,t,key,r,d,g] of events){
    assert(t>=0&&t<N&&d>0&&r>0&&Number.isFinite(g));
    if(k)assert(t+d<=N+1e-8);
    if(k&&pass===1)assert(t+d<=Math.floor(t)+1+1e-8,'chord boundary');
    if(!sounds[key]){
     const bank=k===0?'percussion':key[0]==='a'?'guitar-acoustic':'guitar-electric';
     assert(extras[key]&&loaded.includes(bank),[style,variant,key])
    }
   }
   cases++
  }
 }
 Object.assign(sounds,extras);
 console.log('PASS',cases,'variation, timing and bank checks, rotation, stereo, PCM and loop boundaries');

}
new Function('document','assert','jsyaml','$',src+'\nreturn ('+check.toString()+')()')(
 {getElementById:()=>({})},assert,require(process.cwd()+'/js-yaml.js'),()=>({})
).catch(e=>{console.error(e);process.exitCode=1});
