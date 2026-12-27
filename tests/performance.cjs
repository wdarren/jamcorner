const fs=require('fs'),assert=require('node:assert/strict');
const files=['i18n','bank','guitar-electric','guitar-acoustic','guitar','tones','studio-kit','percussion','feel','music','rhythms','arrange','score','palette','player'];
const app=files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n');
const test=async()=>{
 const standard=({style='Blues',variant=0,meter='4/4',seq=['Am','F','C','G'],bpm=80,...opts}={})=>normaliseKey(ensureRhythm({style,variant,meter,seq,bpm,loop:true,count:false,click:false,vol:[80,74,42],mute:[false,false,false],solo:-1,...opts}));
 const allocate=n=>{const x=new Float32Array(n);return{getChannelData:()=>x}};
 let tests=0,clocks=0,loud=[];
 for(const [style,variants] of Object.entries(variations)){
  for(const [variant,name] of variants.entries())for(const meter in meters){
   const N=meters[meter].beats;
   for(const power of [0,1,2]){
    const st=standard({style,variant,meter,bpm:127,power,fill:4,seq:Array(16).fill('Am:'.concat(Array(N-2).fill('.:').join('')+'F'))});
    let prev;
    for(let i=0;i<16;i++){
     const notes=score(st,i);
     assert(notes.every(([ch,t,k,r,d,v])=>t>=0&&t<N&&sounds[k]&&r>0&&Number.isFinite(v)&&d>0),style+name+meter+' '+i);
     const all=notes.filter(([tr,t,k])=>tr===0&&/^d(42|26|44|46|51|53|56|70)_/.test(k));
     assert(all.length>=N,style+name+' no timekeeper');
     const hats=all.filter(e=>hatDrums.has(parseInt(e[2].slice(1))));
     for(let j=0;j<hats.length;j++){
      const h=hats[j],next=hats[j+1]?.[1]??N;
      assert(next-h[1]>=.2499,'duplicate hat');assert(h[1]+h[4]<=next+.0001);
     }
     if(prev)assert.deepEqual(all,prev,style+name+meter+i+' changed clock');prev=all;
     clocks++;
    }
   }
   const s=standard({style,variant,meter,bpm:defaults[style],seq:['Am','F','C','G']});
   let energy=0;
   for(let i=0;i<4;i++){
    const [drums,bass,keys]=renderBar(s,i);
    for(let j=0;j<drums.length;j+=17)energy+=drums[j]**2*17;
    assert(bass.some(x=>Math.abs(x)>.001));assert(keys.some(x=>Math.abs(x)>.001))
   }
   const rms=Math.sqrt(energy/(4*SR*sec(s)));
   loud.push([rms,style,name,meter]);tests++;
  }
  console.log(style,tests,'tested')
 }
 loud.sort((a,b)=>a[0]-b[0]);console.log('Drum energy extremes',loud.slice(0,3),loud.slice(-3));
 console.log('clock consistency:',clocks,'bar comparisons,',tests,'rhythm x meter checks')
 for(const [bpm,meter,bars,click] of [[220,'2/4',1,true],[117,'4/4',3,false],[80,'4/4',8,true],[92,'12/8',2,false],[79,'5/4',5,true],[40,'3/4',1,false],[173,'6/8',1,false]]){
  const s=standard({bpm,meter,click,seq:Array.from({length:bars},(_,i)=>['Am','F','C','G'][i%4])});
  const {frames,buffers,duration}=makeCycle(s,allocate);
  assert.equal(frames,Math.round(SR*bars*sec(s)));
  const total=frames*3;
  assert(buffers.every(b=>b.getChannelData().length===frames));
  // Compare the wrap with an independent, unrolled performance, tails included.
  const ref=new Float32Array(frames*2);
  for(let p=-Math.ceil(SR*3/frames);p<2;p++){
   for(let i=0;i<bars;i++){
    let start=p*frames+Math.round(i*sec(s)*SR);
    const x=renderBar(s,i)[0];
    for(let j=Math.max(0,-start);j<Math.min(ref.length-start,x.length);j++)ref[j+start]+=x[j];
   }
  }
  let maxerr=0;for(let j=0;j<ref.length;j++)maxerr=Math.max(maxerr,Math.abs(ref[j]-buffers[0].getChannelData()[j%frames]));
  assert(maxerr<1e-6,'loop seam '+maxerr);
  const wav=Buffer.from(await rendered(s,true,3).arrayBuffer()),pre=Math.round(sec(s)*SR),start=44+4*pre,end=start+4*frames;
  assert.equal(wav.length,44+4*(total+pre));assert.equal(wav.readUInt32LE(40),wav.length-44);
  assert(wav.subarray(start,end).equals(wav.subarray(end,end+frames*4)));
  const plain=Buffer.from(await rendered(s,false).arrayBuffer());assert.equal(plain.length,44+frames*4);
  assert(plain.subarray(44).equals(wav.subarray(start,end)));
  console.log('seam verified',meter,bpm,bars,'bars, max error',maxerr);
 }
 const base=['Am:.:F','C/E','Bbmaj7','G7'];
 for(let by=-11;by<=11;by++){
  let seq=base.map(b=>transposeBar(b,by));
  for(const style in variations)for(const variant of variations[style].keys()){
   const s=standard({style,variant,seq,home:base,shift:by});
   const loaded=normaliseKey(ensureRhythm(JSON.parse(JSON.stringify(s))));
   assert.equal(loaded.shift,by);assert.deepEqual(loaded.home,base);assert.deepEqual(loaded.seq,seq);
   for(const [track,t,key,r] of score(loaded,0)){
    if(track===2){
     const k=Math.round(+key.slice(1)+12*Math.log2(r))%12;
     const c=parse(t<2?'Am':'F');assert(c.keys.some(x=>(x+by+12)%12===k),style+by+' bad chord '+k)
    }
   }
  }
 }
 console.log('Transpose 23 positions x 56 variations OK');
};
new Function('document','assert',app+'\nreturn ('+test.toString()+')()')({getElementById:()=>({})},assert).catch(e=>{console.error(e);process.exitCode=1})
