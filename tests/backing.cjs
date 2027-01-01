'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8');
const files=Array.from(read('index.html').matchAll(/<script src="([\w.-]+\.js)/g),m=>m[1]);
files.push('tones.js','percussion.js','guitar-electric.js','guitar-acoustic.js');
const source=files.filter(f=>!['ui.js','js-yaml.js'].includes(f)).map(read).join('\n')+'\n'+
 read('ui.js').split('\n').filter(l=>/^const (initial|clone)=/.test(l)).join('\n');
async function check(){
 const old=fromMarkdown('---\nvolume: [20, 90, 51]\nmute: [false, true, true]\nkeys: Organ\n---\n| A7 D7 | E7 |');
 assert.equal(old.role,'Guitar');
 assert.deepEqual(old.vol,[20,90,51,60]);
 assert.deepEqual(old.tones,[0,0,2,5]);
 assert.deepEqual(old.mute,[false,true,true,true]);
 const s=fromMarkdown('---\nstyle: Rock\ntranspose: -2\nbpm: 107\nrange: [2,3]\n---\n| A7 D7 | E7 | C/G |');
 const chart=x=>[x.seq,x.home,x.shift,x.style,x.variant,x.range,x.bpm,x.meter].map(v=>JSON.stringify(v));
 const before=chart(s);
 assert.equal(activeLevel(s,3),0);
 s.vol[1]=89;s.tones[0]=2;
 changeRole(s,'Bass');
 assert.deepEqual(chart(s),before);
 assert.equal(activeLevel(s,1),0);assert(activeLevel(s,3)>0);
 s.vol[3]=37;s.tones[3]=1;s.solo=3;
 changeRole(s,'Guitar');
 assert.equal(s.vol[1],89);assert.equal(s.tones[0],2);assert.equal(s.solo,-1);
 const loaded=ensureRhythm(clone(s));
 changeRole(loaded,'Bass');
 assert.equal(loaded.vol[3],37);assert.equal(loaded.solo,3);
 assert.deepEqual(chart(loaded),before);
 const text=toMarkdown(loaded,'Bass mix');
 assert.match(text,/play_as: "Bass"/);assert.match(text,/guitar: "Crunch Electric"/);
 const saved=fromMarkdown(text);
 assert.deepEqual(readMix(saved,saved.role),readMix(loaded,loaded.role));
 assert.deepEqual(chart(saved),before);
 for(const bad of ['play_as: Keys','guitar: Banjo','mute: [true,false]','volume: [5,6,8,101]'])
  assert.throws(()=>fromMarkdown('---\n'+bad+'\n---\n| Am |'));

 const bass=fromMarkdown('---\nplay_as: Bass\n---\n| A7 | Dm7 |');
 const midi=e=>Math.round(+e[2].slice(1)+12*Math.log2(e[3]));
 let count=0;
 for(const [style,variants] of Object.entries(variations)){
  assert.equal(strums[style].length,variants.length);
  for(const variant of variants.keys())for(const meter of Object.keys(meters)){
   const n=meters[meter].beats;
   const seq=['A7','C/E','F#m7b5','Ebmaj9','G13'].slice(0,n);
   const st={...bass,style,variant,meter,seq:[seq.join(':')],bpm:220,swing:75,humanize:2};
   const events=score(st,0),guitar=events.filter(e=>e[0]===3);
   for(const j of seq.keys()){
    const chord=parse(seq[j]),part=guitar.filter(e=>Math.floor(e[1])===j);
    assert(part.length,style+' '+variants[variant]+' '+meter+' '+j);
    for(const e of part){
     assert(e[1]+e[4]<=j+1&&e[4]>0&&sounds[e[2]]);
     assert(chord.steps.some(x=>(pc(chord.root)+x)%12===midi(e)%12),[style,variant,meter,seq[j],midi(e)]);
    }
   }
   assert(events.filter(e=>e[0]===2).every(e=>midi(e)>=60));
   const stems=renderBar(st,0);
   assert.equal(stems.length,4);
   assert(stems[3].every(Number.isFinite)&&stems[3].some(x=>Math.abs(x)>.01));
   count++
  }
 }
 const stems=renderBar(bass,0),original=renderBar({...bass,role:'Guitar'},0);
 assert(stems[0].some((x,j)=>Math.abs(x-original[0][j])>.002));
 assert.deepEqual(stems[1],original[1]);
 const reggae=score({...bass,style:'Reggae',humanize:0},0).filter(e=>e[0]===3);
 assert(reggae.every(e=>e[1]%1>=.5));
 assert(score({...bass,style:'Metal'},0).some(e=>e[6]==='mute'));
 assert(score({...bass,style:'Funk'},0).some(e=>e[6]==='dead'));
 const tonePrints=new Set();
 for(let t=0;t<5;t++){
  const s={...bass,tones:[0,0,0,t],solo:3};
  const track=renderBar(s,0)[3];
  tonePrints.add(track.subarray(0,8000).reduce((a,b)=>a+b*b,0));
  const wav=Buffer.from(await rendered(s,false).arrayBuffer());
  assert(wav.subarray(44).some(x=>x));
 }
 assert.equal(tonePrints.size,5);
 const silent={...bass,mute:[true,true,true,true],click:true};
 const wav=Buffer.from(await rendered(silent,false).arrayBuffer());
 assert(wav.subarray(44).some(x=>x));
 const quiet=Buffer.from(await rendered({...silent,click:false},false).arrayBuffer());
 assert(!quiet.subarray(44).some(x=>x));
 const buffers=makeCycle(silent,n=>{const ch=new Float32Array(n);return {getChannelData:()=>ch}}).buffers;
 assert.equal(buffers.length,5);
 const click=new Float32Array(Math.round(SR*sec(silent)));metronome(silent,click);
 assert.deepEqual(buffers[4].getChannelData().slice(0,click.length),click);
 console.log('PASS Bass mode, mixes, Markdown migration, 5 tones, WAV, independent click and',count,'guitar arrangements');
}
new Function('document','assert','jsyaml',source+'\nreturn ('+check.toString()+')()')(
 {getElementById:()=>({})},assert,require(process.cwd()+'/js-yaml.js')
).catch(e=>{console.error(e);process.exitCode=1});
