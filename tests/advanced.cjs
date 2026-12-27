const fs=require("fs"),assert=require('node:assert/strict'),files=['i18n','bank','guitar-electric','guitar-acoustic','guitar','tones','studio-kit','percussion','music','rhythms','arrange','score','feel','palette','player'];
const body=files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n');
const run=()=>{
 let cases=0,variantGroups=0;
 for(const [style,all] of Object.entries(variations))for(const variant of all.keys())for(const meter of Object.keys(meters)){
  const n=meters[meter].beats;
  const c=['F#m7b5/B','E7','C/E','Am9','G7'].slice(0,n).join(':');
  const st=ensureRhythm({style,variant,meter,seq:['Am',c,'F','G'],bpm:220,loop:true,fill:4});
  let signatures=new Set();
  for(const complexity of [0,1,2])for(const humanize of [0,1,2])for(const swing of [50,64,75,null]){
   const s={...st,complexity,humanize,swing};
   let clock=null;
   for(let i=0;i<4;i++){
    const a=score(s,i),clk=a.filter(holdsTime);
    if(i===0&&humanize===1&&swing==null)signatures.add(JSON.stringify(a));
    if(clock)assert.deepEqual(clk,clock);clock=clk;
    assert(a.every(([tr,t,k,r,d,g])=>sounds[k]&&t>=0&&t<n&&d>0&&r>0&&Number.isFinite(g)),[style,variant,meter,i]);
    if(i===1)for(const [tr,t,k,r,d,g] of a)if(tr===2){
      const note=Math.round(+k.slice(1)+12*Math.log2(r))%12;
      assert(parse(c.split(':')[Math.floor(t)]).keys.some(x=>x%12===note),[style,variant,meter,i,t,note])
    }
    for(const [tr,t,k,r,d,g] of a)if(tr>0)assert(t+d<=n+.000001)
    cases++
   }
  }
  assert.equal(signatures.size,3,style+variant+meter);variantGroups++
 }
 console.log('Groove and grid tests passed',cases,variantGroups)
}
new Function('document','assert',body+'\n;('+run+')()')({getElementById:()=>({})},assert)
