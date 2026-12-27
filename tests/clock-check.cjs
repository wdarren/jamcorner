const fs=require('fs'),assert=require('node:assert/strict');
const files=['i18n','bank','guitar-electric','guitar-acoustic','guitar','tones','studio-kit','percussion','feel','music','rhythms','arrange','score','palette','player'];
const run=()=>{
 const events=[];
 const connectable=()=>({connect(n){return n},disconnect(){},gain:{setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}},delayTime:{}});
 ctx={currentTime:1,createGain:connectable,createDelay:connectable,createWaveShaper:connectable,createAnalyser:connectable,createBuffer:(_,n)=>{const a=new Float32Array(n);return{duration:n/SR,getChannelData:()=>a}},createBufferSource:()=>({...connectable(),start(t,skip){events.push({t,skip,loop:this.loop,l:this.buffer.duration,end:this.loopEnd})},stop(){}})};
 for(const [bars,bpm,range,count,click] of [[1,80,null,true,true],[8,89,[2,3],true,false],[64,40,null,true,true],[64,126,null,false,false],[48,88,null,false,false]]){
  events.length=0;
  state=normaliseKey(ensureRhythm({style:'Rock',variant:0,meter:'4/4',seq:Array(bars).fill('Am:.:F'),bpm,range,loop:true,vol:[80,74,42],mute:[false,false,false],click,solo:-1}));
  ctx.currentTime=1;liveStart(0,count);
  const n=spanCount(state),len=sec(state),period=Math.round(len*n*SR)/SR;
  if(count)assert(Math.abs(events.shift().l-Math.round(len*SR)/SR)<1e-9);
  if(cur.timer){
   clearInterval(cur.timer);
   for(;ctx.currentTime<cur.start+period*1.01;ctx.currentTime+=.09)schedule(cur);
   assert(events.length>=(click?5:4)*(n+1));
   for(let i=0;i<=n;i++){
    const e=events[i*(click?5:4)];assert(Math.abs(e.t-(cur.start+Math.round(len*i*SR)/SR))<1e-9);assert.equal(e.skip,0)
   }
  }else{
   assert.equal(events.length,click?5:4);
   assert(events.every(e=>e.t===cur.start&&e.loop===true&&e.end===period&&e.l===period));
  }
  for(const cycle of [1,2,30,95]){
   ctx.currentTime=cur.start+period*cycle-.002;assert(livePos()>n-.01);
   ctx.currentTime+=.004;assert(livePos()<.01)
  }
  const cache=cycleCache;release();liveStart(.35,false);if(cache)assert.equal(cache,cycleCache);release();
  console.log('Pass:',bars,'bars, bpm',bpm,'range',range,'count',count,'metronome',click)
 }
};
new Function('document','assert','showTransport','state',files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')+'\n('+run.toString()+')()')({getElementById:()=>({})},assert,()=>{},null);
