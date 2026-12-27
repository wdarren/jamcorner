const fs=require('fs'),assert=require('node:assert/strict');
const files=['i18n','bank','guitar-electric','guitar-acoustic','guitar','tones','studio-kit','percussion','feel','music','rhythms','arrange','score','palette','player'];
const run=()=>{
 const events=[];
 const connectable=()=>({connect(n){return n},disconnect(){},gain:{setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}},delayTime:{}});
 ctx={currentTime:1,createGain:connectable,createDelay:connectable,createWaveShaper:connectable,createAnalyser:connectable,createBuffer:(_,n)=>{const a=new Float32Array(n);return{duration:n/SR,getChannelData:()=>a}},createBufferSource:()=>({...connectable(),start(t,skip){events.push({t,skip,loop:this.loop,l:this.buffer.duration,end:this.loopEnd})},stop(){}})};

 for(const [count,bpm,bars] of [[true,80,4],[false,137,8],[true,80,1],[false,40,64],[false,150,64]]){
 const seq=Array(bars).fill('Am:.:F');
 state=normaliseKey(ensureRhythm({style:'Blues',variant:0,meter:'4/4',seq,bpm,loop:true,count,vol:[80,74,42],mute:[false,false,false],click:false,solo:-1}));
 ctx.currentTime=1;liveStart(0,count);const start=cur.start;
 ctx.currentTime=start+.15;state.style='Rock';assert(liveStart(0,false,true));assert(pending);
 ctx.currentTime+=.04;state.style='Funk';assert(liveStart(0,false,true));assert(pending);
 const swAt=pending.start; assert.equal(swAt,start+Math.round(sec(state)*SR)/SR);
 ctx.currentTime=swAt-.008;assert(livePos()<1);assert.equal(cur.settings.style,'Blues');
 ctx.currentTime+=.012;const index=livePos();assert.equal(cur.settings.style,'Funk');
 assert(Math.abs(index-(1%bars))<.01);assert(!pending);
 state.style='Jazz';state.bpm=100;assert(liveStart(0,false,true));const at=pending.start;
 ctx.currentTime=at+.01;promote();assert.equal(cur.settings.bpm,100);assert(Math.abs(livePos()-(2%bars))<.01);
 const previous=cycleCache;
 changeRole(state,'Bass');assert(liveStart(0,false,true));
 assert.equal(cur.settings.role,'Guitar');assert.equal(pending.settings.role,'Bass');
 assert.equal(pending.buses[1].gain.value,0);assert(pending.buses[3].gain.value>0);
 if(previous)assert.notEqual(cycleCache,previous);
 ctx.currentTime=pending.start+.01;promote();
 assert.equal(cur.settings.role,'Bass');
 release();console.log('switch ok',count,bpm,bars)
 }

};
new Function('document','assert','showTransport','state',files.map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')+'\n('+run.toString()+')()')({getElementById:()=>({})},assert,()=>{},null);
