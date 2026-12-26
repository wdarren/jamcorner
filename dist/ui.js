'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)],on=(s,f)=>$(s).onclick=f;
const shapes={
 file:'M6 3h8l5 5v13H5V3h1M14 3v6h5M8 13h8M8 17h5',
 lock:'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1ZM8 10V7a4 4 0 0 1 8 0v3m-4 4v2',
 unlock:'M6 10h12a1 1 0 0 1 1 1v9H5v-9a1 1 0 0 1 1-1ZM8 10V7a4 4 0 0 1 8 0m-4 7v2',
 speaker:'M11 4 5 9H2v6h3l6 5V4Zm4 4q4 4 0 8m3-11q7 7 0 14',
 folder:'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18',
 download:'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9.1 9a3 3 0 1 1 4.5 2.6c-1.2.7-1.6 1.1-1.6 2.2m0 3h.01',
 metro:'M4 21h16L15 3H9ZM12 16l8-11M9 16h6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',x:'M5 5l14 14M19 5 5 19',check:'M4 12l5 5L20 6',
 edit:'M14 5l5 5M4 20l5-1 12-12a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L5 15Z',
 undo:'M8 5 3 10l5 5M3 10h11a6 6 0 0 1 6 6v3',redo:'M16 5l5 5-5 5m5-5H10a6 6 0 0 0-6 6v3',
 reset:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .9 6',
 pointer:'M7 12V6a2 2 0 0 1 4 0v6-2a1.8 1.8 0 0 1 3.6 0v2-1a1.8 1.8 0 0 1 3.6 0v2a1.7 1.7 0 0 1 3.4 0v3q0 6-6 6h-3Q9 22 7 20l-4-5a1.8 1.8 0 0 1 2.5-2.5L7 14Z',
 drum:'M2 10v8c0 4.5 20 4.5 20 0v-8M2 10c0-4.3 20-4.3 20 0s-20 4.3-20 0ZM6 12.5v8M18 12.5v8M12 14v7M3 2l8 7m9-7-6 7',
 bass:'M6 11c-5 1-5 6-2 9s8 3 9-2c.4-2.2 3.3-2.4 2.8-5.3l-4 1.6-2.1-2 1.6-4C8.2 7.7 8 10.6 6 11ZM11 13 19 5M17 4l3-2 2 2-2 3-2-1ZM6 16l2 2',
 keys:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM7 4v16M12 4v16M17 4v16M6 4v9h2V4m3 0v9h2V4m3 0v9h2V4',
 repeat:'M16 2l4 4-4 4m4-4H8a5 5 0 0 0-5 5v2M8 22l-4-4 4-4m-4 4h12a5 5 0 0 0 5-5v-2',
 home:'M5 5v14M19 5 8 12l11 7Z',play:'M6 4a1 1 0 0 1 1.6-.8l13 8a1 1 0 0 1 0 1.7l-13 8A1 1 0 0 1 6 20Z',
 pause:'M6 4h4v16H6zM15 4h4v16h-4z',count:'M3 15 15 3l2 2L5 17ZM12 12l8 8m-5-8 5-5M8 8 4 4M13 19l-3 3M4 20l-1 1',
 trash:'M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 2 1h8q2 0 2-1l1-14M10 10v7M14 10v7'
};
function icon(k,size=18){
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" fill="'+(['play','pause','home'].includes(k)?'currentColor':'none')+'"><path d="'+shapes[k]+'"/></svg>'
}
$$('[data-icon]').forEach(i=>i.innerHTML=icon(i.dataset.icon));
const initial={style:'Blues',variant:0,meter:'4/4',bpm:80,seq:'Am F C G Am F C G'.split(' '),loop:true,count:false,click:false,vol:[80,74,42],mute:[false,false,false],solo:-1};
const clone=x=>JSON.parse(JSON.stringify(x));
// Keep the original storage namespace for sessions on the original site.
function readStore(key,def){try{return JSON.parse(localStorage.getItem('jamroom.1.'+key))??def}catch{return def}}
function write(key,data){try{localStorage.setItem('jamroom.1.'+key,JSON.stringify(data));return true}catch{return false}}
function valid(s){return s&&Object.prototype.hasOwnProperty.call(defaults,s.style)&&s.bpm>=40&&s.bpm<=220&&Array.isArray(s.seq)&&s.seq.length&&s.seq.length<=64&&s.seq.every(x=>barValid(x,pulses(s)))&&s.vol?.length===3&&s.mute?.length===3}
let state=readStore('last',null);if(!valid(state))state=clone(initial);normaliseKey(ensureRhythm(state));
if(!Number.isInteger(state.solo)||state.solo>2||state.solo< -1)state.solo=-1;
let historyBack=[],historyNext=[],toastTimer,shown=-1,beatShown=-1;
function toast(msg){clearTimeout(toastTimer);$('#notice').textContent=msg;$('#notice').classList.add('visible');toastTimer=setTimeout(()=>$('#notice').classList.remove('visible'),2300)}
const popup=$('#popup'),content=$('#content');
function dialog(title,html){$('#dlgtitle').textContent=title;content.innerHTML=html;if(!popup.open)popup.showModal();popup.scrollTop=0}
on('#close',()=>popup.close());popup.addEventListener('click',e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}});
function cache(){write('last',state)}
function pressed(el,yes){el.setAttribute('aria-pressed',String(yes))}
function slider(el,x){el.value=x;el.style.setProperty('--v',((x-Number(el.min))/(el.max-el.min)*100)+'%')}
function time(t){let n=Math.floor(t);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
function setTempo(n,onBar=false){
 state.bpm=Math.min(220,Math.max(40,Math.round(n)||state.bpm));$('#bpm').value=state.bpm;slider($('#speed'),state.bpm);$('#total').textContent=time(Math.round(sec(state)*spanCount(state)));cache();changed(onBar)
}
function stepper(id,lo,hi,set,get){
 const el=$(id);el.onfocus=()=>el.select();
 el.onchange=()=>{let n=el.value?Math.min(hi,Math.max(lo,Math.round(el.value))):get();el.value=n;if(n!==get())set(n)};
 el.onkeydown=e=>{if(e.key==='Enter')el.blur()}
}
stepper('#bpm',40,220,setTempo,()=>state.bpm);
let speedTimer;
$('#speed').oninput=e=>{
 let n=+e.target.value;$('#bpm').value=n;slider(e.target,n);clearTimeout(speedTimer);speedTimer=setTimeout(()=>setTempo(n),100)
};
$('#speed').onchange=e=>{clearTimeout(speedTimer);setTempo(+e.target.value)};
on('#slower',()=>setTempo(state.bpm-1));on('#faster',()=>setTempo(state.bpm+1));
let taps=[];
on('#tap',()=>{
 let t=performance.now();if(t-taps[taps.length-1]>1800)taps=[];taps.push(t);taps=taps.slice(-6);
 if(taps.length>=2)setTempo(60000*(taps.length-1)/(t-taps[0]));else toast('再拍一下測速')
});
function snap(){return {seq:state.seq.slice(),shift:state.shift,home:state.home.slice(),meter:state.meter,range:state.range?.slice()||null}}
function restore(sheet){
 const resume=playing||starting;
 stop();Object.assign(state,sheet);normaliseKey(ensureRhythm(state));
 showVariants();renderGrid();cache();if(resume)startAt(0,false)
}
function commit(newSeq,extra={}){
 const before=snap(),after={...before,seq:newSeq,...extra};
 if(!extra.home)after.home=originalBars(after.seq,after.shift,before.seq,before.home);
 if(after.range&&after.range[1]>after.seq.length)after.range=null;
 if(JSON.stringify(before)===JSON.stringify(after))return;
 historyBack.push(before);if(historyBack.length>60)historyBack.shift();historyNext=[];
 restore(after)
}
function resize(n){let old=state.seq;commit(Array.from({length:n},(_,i)=>old[i%old.length]))}
stepper('#bars',1,64,resize,()=>state.seq.length);
on('#less',()=>resize(Math.max(1,state.seq.length-1)));on('#more',()=>resize(Math.min(64,state.seq.length+1)));
function travel(from,to){if(!from.length)return;to.push(snap());restore(from.pop())}
on('#undo',()=>travel(historyBack,historyNext));on('#redo',()=>travel(historyNext,historyBack));
let points=[];
function computePeaks(){
 const sheet=playSheet(state);
 points=sheet.seq.map((q,i)=>{
  let x=Array(32).fill(.06);
  for(let [channel,t,k,r,d,g] of score(sheet,i)){
   for(let h=0;h<6;h++){let slot=Math.floor(t*32/pulses(state))+h;if(slot<32)x[slot]+=g*(channel===0?1:.52)*Math.exp(-h*.62)}
  }
  return x
 }).flat();drawWave(Math.max(0,pos())/spanCount(state))
}
function drawWave(f){
 let c=$('#wave'),w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;
 let scale=window.devicePixelRatio||1;
 if(c.width!==Math.round(w*scale)||c.height!==Math.round(h*scale)){c.width=w*scale;c.height=h*scale}
 const g=c.getContext('2d');g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
 let count=Math.max(1,Math.floor(w/4));g.lineWidth=2.3;g.lineCap='round';
 for(let i=0;i<count;i++){
  let k=i/count*points.length,amp=points[Math.floor(k)]||.1;
  if(points.length>count)for(let p=Math.floor(k)+1;p<k+points.length/count;p++)amp=Math.max(amp,points[p]||0);
  const y=(h-4)*Math.min(.96,.08+Math.sqrt(amp)*.55)*(.78+.22*Math.cos(i*11));
  const x=(i+.5)*w/count;g.strokeStyle=i/count<=f?'#594be2':'#a6adbf';g.beginPath();g.moveTo(x,(h-y)/2);g.lineTo(x,(h+y)/2);g.stroke()
 }
 g.fillStyle='#5648de';g.fillRect(Math.min(w-2,f*w),0,2,h)
}
if(window.ResizeObserver)new ResizeObserver(()=>drawWave(Math.max(0,pos())/spanCount(state))).observe($('.seek'));
function paintPosition(){
 let p=pos(),f=Math.max(0,p)/spanCount(state),i=startBar(state)+Math.max(0,Math.floor(p)),h=Math.max(0,Math.floor((p+1)*units(state)+.00001))%units(state);
 if(i!==shown){
  const cell=$('#grid').children[i];if(!cell)return;
  $('.cell.active')?.classList.remove('active');cell.classList.add('active');shown=i;beatShown=-1;
  let box=$('#scroll'),a=box.getBoundingClientRect(),b=cell.getBoundingClientRect();
  if(b.bottom>a.bottom)box.scrollTop+=b.bottom-a.bottom+4;
  else if(b.top<a.top)box.scrollTop-=a.top-b.top+4
 }
 if(h!==beatShown){
  $$('.active .beats b').forEach((b,k)=>b.classList.toggle('on',h===k));beatShown=h;
  const pulse=Math.floor(h/meterOf(state).div);
  for(const el of $$('.cell.active .segment')){
   const active=pulse>=+el.dataset.a&&pulse<+el.dataset.b;
   el.classList.toggle('here',active);
   if(active){$('#now b').textContent=el.textContent;$('#now').classList.toggle('extended',el.textContent.length>5)}
  }
  $('#now small').textContent=p<-.04?'預備拍':(i+1)+' 小節 · '+(pulse+1);
 }
 let t=p<-.035?'−'+Math.min(pulses(state),Math.ceil(-p*pulses(state))):time(Math.max(p,0)*sec(state));
 if($('#elapsed').textContent!==t)$('#elapsed').textContent=t;
 let n=Math.round(f*10000);if(+$('#seek').value!==n||!playing){$('#seek').value=n;drawWave(f)}
}
function showTransport(){
 $('#play').innerHTML=icon(playing?'pause':'play',27);$('#play').setAttribute('aria-label',playing?'暫停':'播放');$('#play').title=(playing?'暫停':'播放')+'（空白鍵）';
 for(const id of ['loop','click','count'])pressed($('#'+id),state[id]);
 $('#total').textContent=time(Math.round(spanCount(state)*sec(state)));paintPosition()
}
function renderGrid(){
 $('#keyValue').textContent=keyLabel(state.shift);
 $('#shift').classList.toggle('shifted',!!state.shift);
 $('#shift').title=state.shift?keyLabel(state.shift)+' 半音':'整首移調';
 const n=state.seq.length,N=pulses(state);$('#bars').value=n;$('#less').disabled=n===1;$('#more').disabled=n===64;
 $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyNext.length;
 $('#ab span').textContent=state.range?'A–B・'+state.range.join('–'):'A–B 循環';
 pressed($('#ab'),!!state.range);$('#releaseRange').hidden=!state.range;
 $('#grid').innerHTML=state.seq.map((b,i)=>{
  const chords=spans(b,N),many=chords.length>1,long=Math.max(...chords.map(c=>c.name.length)),inside=state.range&&i>=startBar(state)&&i<state.range[1];
  const label=chords.map(x=>(many?'第 '+(x.t+1)+' 拍 ':'')+x.name).join('，');
  const mark=inside?(state.range[0]===state.range[1]?'AB':i===startBar(state)?'A':i+1===state.range[1]?'B':''):'';
  const classes=['cell',long>6?'tiny':long>3?'small':'',many?'many':'',chords.length>2?'dense':'',inside?'inrange':state.range?'outside':''];
  return '<button class="'+classes.join(' ')+'" aria-label="第 '+(i+1)+' 小節 '+label+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+(mark?'<span class="pin">'+mark+'</span>':'<i class="edit">'+icon('edit',15)+'</i>')+'<span class="changes">'+chords.map(x=>'<span class="segment" data-a="'+x.t+'" data-b="'+x.end+'">'+x.name+'</span>').join('')+'</span><span class="beats">'+Array.from({length:units(state)},(_,j)=>'<b class="'+(chords.some(x=>x.t*meterOf(state).div===j)&&many?'accent':'')+'"></b>').join('')+'</span></button>'
 }).join('');
 $$('.cell').forEach((b,i)=>b.onclick=()=>pickChord(i));
 $('#grid').classList.toggle('long',state.seq.some(b=>b.split(':').some(x=>x.length>6)||spans(b,N).length>2||b.includes(':')&&b.length>7));
 shown=-1;computePeaks();showTransport()
}
function setRange(range){
 const resume=playing||starting;stop();state.range=range;
 if(range)state.loop=true;
 renderGrid();cache();if(resume)startAt(0)
}
on('#releaseRange',()=>setRange(null));
on('#ab',()=>{
 const [a,b]=state.range||[1,state.seq.length],opts=state.seq.map((s,i)=>'<option value="'+(i+1)+'">'+(i+1)+'　'+spans(s,pulses(state)).map(x=>x.name).join(' · ')+'</option>').join('');
 dialog('A–B 循環','<p>選擇起點和終點小節。播放與 WAV 匯出都會使用這段範圍。</p><div class="bounds">'+['A 起點','B 終點'].map((t,i)=>'<label>'+t+'<span class="sel"><select id="bound'+i+'">'+opts+'</select></span></label>').join('')+'</div><div id="feedback"></div><div class="actions"><button class="soft" id="clearAB">恢復全曲</button><button class="primary" id="apply">套用循環</button></div>');
 const A=$('#bound0'),B=$('#bound1');A.value=a;B.value=b;
 function check(){let len=+B.value- +A.value+1;$('#feedback').textContent=len+' 小節 · '+time(Math.round(len*sec(state)))}
 A.onchange=()=>{if(+B.value<+A.value)B.value=A.value;check()};B.onchange=()=>{if(+A.value>+B.value)A.value=B.value;check()};check();
 on('#clearAB',()=>{setRange(null);popup.close()});on('#apply',()=>{setRange([+A.value,+B.value]);popup.close()})
});
on('#shift',()=>{
 let by=state.shift,seq=[];
 dialog('整首移調','<p>以原調為基準，切換樂風時會保留移調。選「回原調」再套用即可還原。</p><div class="trans"><button class="soft" id="downKey" aria-label="降半音">−</button><strong id="amount"></strong><button class="soft" id="upKey" aria-label="升半音">＋</button></div><div id="previewKeys"></div><div class="actions"><button id="clearKey" class="soft">回原調</button><button class="primary" id="apply">套用</button></div>');
 function adjust(n){
  by=n;seq=n===state.shift?state.seq.slice():state.home.map(b=>transposeBar(b,n));$('#amount').textContent=(n>0?'+':'')+n+' 半音';
  $('#downKey').disabled=by<=-11;$('#upKey').disabled=by>=11;
  $('#previewKeys').textContent=seq.slice(0,8).map(b=>spans(b,pulses(state)).map(c=>c.name).join(' · ')).join('  |  ')+(seq.length>8?' …':'')
 }
 adjust(state.shift);on('#downKey',()=>adjust(by-1));on('#upKey',()=>adjust(by+1));on('#clearKey',()=>adjust(0));on('#apply',()=>{commit(seq,{shift:by,home:state.home.slice()});popup.close()})
});
const tiles=Object.keys(defaults).map((s,i)=>{
 const extra=i>=6;
 const xpos=extra?(i%2?99.6:.4):[.25,50,99.75][i%3];
 const ypos=extra?(i<8?8:90):(i<3?8:92);
 return '<button class="style" style="--x:'+xpos+'%;--y:'+ypos+'%"><span>'+s+'</span><i>'+icon('check')+'</i></button>'
}).join('');
$('#styles').innerHTML=tiles;
$('#meter').innerHTML=Object.keys(meters).map(m=>'<option value="'+m+'">'+m+'</option>').join('');
function miniPattern(k){
 const s={...state,range:null,seq:['Am','F'],variant:k},bars=Array(16).fill(1.8);
 for(const [channel,t,key,rate,d,g] of score(s,0)){
  const b=Math.min(15,Math.round(t/pulses(s)*16));
  bars[b]=Math.min(17,bars[b]+g*[9,6,2][channel])
 }
 return '<svg viewBox="0 0 48 20" width="48" height="20" aria-hidden="true">'+bars.map((v,i)=>'<rect x="'+(i*3+1)+'" y="'+(10-v/2)+'" width="2" height="'+v+'" rx="1" fill="currentColor"/>').join('')+'</svg>'
}
window.addEventListener('resize',()=>{scrollActive($('#styles'));scrollActive($('#variants'))});
function scrollActive(box){
 const b=box.querySelector('[aria-pressed=true]');if(!b)return;
 const a=box.getBoundingClientRect(),c=b.getBoundingClientRect();
 if(c.left<a.left+2||c.right>a.right-2)box.scrollLeft+=c.left-a.left-(a.width-c.width)/2
}
function showVariants(){
 $('#variants').innerHTML=variations[state.style].map((s,i)=>'<button class="variant" aria-pressed="'+(i===state.variant)+'">'+miniPattern(i)+'<span>'+s+'</span></button>').join('');
 $('#variants').classList.toggle('manyVariants',variations[state.style].length>6);
 $$('.variant').forEach((b,k)=>b.onclick=()=>{
  if(state.variant===k)return;
  state.variant=k;$$('.variant').forEach((el,n)=>pressed(el,k===n));
  scrollActive($('#variants'));drawFeel();cache();computePeaks();changed(true);
  if(variationName(state)==='Jazz Waltz'&&state.meter!=='3/4')toast('搭配 3/4 拍可練習爵士華爾滋')
 });
 drawFeel();
 $('#meter').value=state.meter;
 const compound=meterOf(state).div===3;
 $('#pulse').classList.toggle('dotted',compound);
 $('#pulse').title=compound?'每拍為附點四分音符':'每拍為四分音符';
 $('#meter').title=compound?'每小節 '+pulses(state)+' 大拍，每拍 3 個八分音符':'每小節 '+pulses(state)+' 拍';
 $('#count').title='從頭播放前預備一小節（'+pulses(state)+' 拍）';
 $('#grid').classList.toggle('compound',compound);
 $('#fill').value=state.fill;$('#movement').value=state.movement;
 $$('#power button').forEach((b,i)=>pressed(b,state.power===i));
 scrollActive($('#variants'))
}
function showStyles(){
 $$('#styles .style').forEach(b=>pressed(b,b.textContent===state.style));
 scrollActive($('#styles'));showVariants()
}
function chooseStyle(style){
 if(state.style===style)return;
 const preset=!state.lockBpm&&!state.shift&&state.bpm===defaults[state.style];
 state.style=style;state.variant=0;
 showStyles();computePeaks();setTempo(preset?defaults[state.style]:state.bpm,true)
}
$$('#styles .style').forEach(b=>b.onclick=()=>chooseStyle(b.textContent));
on('#allStyles',()=>{
 dialog('所有樂風','<div id="gallery">'+tiles+'</div>');
 $$('#gallery button').forEach(b=>{pressed(b,b.textContent===state.style);b.onclick=()=>{chooseStyle(b.textContent);popup.close()}})
});
function drawFeel(){
 const lock=$('#lockBpm');
 lock.innerHTML=icon(state.lockBpm?'lock':'unlock',17);pressed(lock,state.lockBpm);
 lock.title=state.lockBpm?'已鎖定 BPM，仍可手動調整':'依樂風帶入建議速度';
 for(const name of ['complexity','humanize'])$$('#'+name+' button').forEach((b,k)=>pressed(b,state[name]===k));
 const amount=state.swing??(swingGrid(state)?67:50);
 slider($('#swing'),amount);$('#swingValue').textContent=amount+'%';
 pressed($('#autoSwing'),state.swing==null);
}
on('#lockBpm',()=>{
 state.lockBpm=!state.lockBpm;drawFeel();cache();
 toast(state.lockBpm?'已鎖定 BPM，換樂風時保留速度':'已解鎖 BPM')
});
for(const key of ['complexity','humanize'])$$('#'+key+' button').forEach((b,k)=>b.onclick=()=>{
 if(state[key]!==k)changePart(key,k)
});
on('#autoSwing',()=>{if(state.swing!==null)changePart('swing',null)});
$('#swing').oninput=e=>{
 slider(e.target,e.target.value);$('#swingValue').textContent=e.target.value+'%';pressed($('#autoSwing'),false)
};
$('#swing').onchange=e=>changePart('swing',+e.target.value);
function changePart(key,v){state[key]=v;cache();showVariants();computePeaks();changed(true)}
$$('#power button').forEach((b,i)=>b.onclick=()=>changePart('power',i));
for(const key of ['fill','movement'])$('#'+key).onchange=e=>changePart(key,+e.target.value);
$('#meter').onchange=e=>{
 const next=e.target.value;
 if(!meters[next]||state.meter===next)return;
 const N=meters[next].beats,old=pulses(state);
 const seq=state.seq.map(b=>fitBar(b,old,N));
 const loss=seq.some((b,i)=>spans(b,N).length<spans(state.seq[i],old).length);
 const change=()=>{commit(seq,{meter:next,home:state.home.map(b=>fitBar(b,old,N))});toast(next+'　每小節 '+N+(meterOf(state).div===3?' 大拍，每拍 3 個八分音符':' 拍'))};
 if(loss){
  $('#meter').value=state.meter;
  dialog('變更拍號','<p>改為 '+next+' 後，部分和弦會落在同一拍。重疊的和弦只會保留一個，之後可以按「復原」。</p><div class="actions"><button class="soft" id="cancelMeter">取消</button><button class="primary" id="applyMeter">變更拍號</button></div>');
  on('#cancelMeter',()=>popup.close());on('#applyMeter',()=>{popup.close();change()})
 }else change()
};
$('#channels').innerHTML=instruments.map((v,i)=>'<div class="channel" style="--tone:'+['#6658db','#07977f','#d77824'][i]+'"><div class="row"><div class="channelName"><i>'+icon(['drum','bass','keys'][i],22)+'</i>'+v+'</div><span class="sel"><select class="tone" aria-label="'+v+' 音色">'+toneNames[i].map((name,k)=>'<option value="'+k+'">'+name+'</option>').join('')+'</select></span><div class="tools"><button class="mute" aria-label="'+v+' 靜音" title="靜音">M</button><button class="solo" aria-label="'+v+' 獨奏" title="獨奏">S</button></div></div><div class="row"><input type="range" class="slider" min="0" max="100" aria-label="'+v+' 音量"><span class="value"></span></div></div>').join('');
$$('.tone').forEach((el,k)=>el.onchange=()=>{state.tones[k]=+el.value;cache();changed()});
function mix(){
 $$('.channel').forEach((el,i)=>{
  el.querySelector('.tone').value=state.tones[i];pressed(el.querySelector('.mute'),state.mute[i]);pressed(el.querySelector('.solo'),state.solo===i);el.classList.toggle('off',!activeLevel(state,i));
  slider(el.querySelector('input'),state.vol[i]);el.querySelector('.value').textContent=state.vol[i]+'%'
 });cache();updateMix()
}
$$('.channel').forEach((el,i)=>{
 el.querySelector('input').oninput=e=>{state.vol[i]=+e.target.value;mix()};
 el.querySelector('.mute').onclick=()=>{state.mute[i]=!state.mute[i];if(state.solo===i)state.solo=-1;mix()};
 el.querySelector('.solo').onclick=()=>{state.solo=state.solo===i?-1:i;state.mute[i]=false;mix()}
});
on('#reset',()=>{state.vol=initial.vol.slice();state.mute=[false,false,false];state.solo=-1;state.tones=[0,0,0];mix();changed()});
on('#play',playPause);on('#home',()=>seek(0));
for(let k of ['loop','count','click'])on('#'+k,()=>{
 state[k]=!state[k];if(k!=='count'&&playing)changed();
 cache();showTransport();toast(({loop:'循環播放',count:'預備一小節',click:'節拍器'})[k]+(state[k]?'已開啟':'已關閉'))
});
$('#seek').oninput=e=>seek(+e.target.value/10000*spanCount(state));
document.addEventListener('keydown',e=>{
 if(popup.open||e.target.matches('input:not([type=range]),textarea,select')||e.repeat)return;
 if(e.code==='Space'){e.preventDefault();playPause()}
 if(e.key==='Escape')stop(true);
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}
});
function buttons(labels){return labels.map(x=>'<button type="button">'+x+'</button>').join('')}
let copied=null;
function pickChord(i){
 const roots='C C# D Eb E F F# G Ab A Bb B'.split(' ');
 const qualities=['','m','7','m7','maj7','sus2','sus4','5','dim','aug','6','m6','add9','m7b5','9'];
 const N=pulses(state),seq=state.seq.slice(),data=seq[i].split(':');
 while(data.length<N)data.push('.');
 let selected=0;
 dialog('第 '+(i+1)+' 小節　'+state.meter,
  '<div class="cap intro">選一拍再換和弦，橫線代表延續前一拍</div><div id="steps" style="--n:'+N+'">'+data.map((x,j)=>'<button aria-label="第 '+(j+1)+' 拍"><small>第 '+(j+1)+' 拍</small><b></b></button>').join('')+'</div>'+
  '<div class="noteLine"><input class="entry" id="noteInput" aria-label="和弦" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="soft" id="hold">延續</button><button class="soft" id="audition">'+icon('play',14)+'試聽</button></div>'+
  '<div class="pick roots">'+buttons(roots)+'</div><div class="pick quality">'+buttons(qualities.map(x=>x||'大三'))+'</div><div id="feedback"></div>'+
  '<details id="ops"><summary>小節操作</summary><div class="oplist">'+['複製','貼上','插入前方','插入後方','複製一節','刪除'].map((s,j)=>'<button id="op'+j+'">'+s+'</button>').join('')+'</div></details>'+
  '<div class="actions"><button class="soft" id="continue">套用並下一格</button><button class="primary" id="apply">套用</button></div>');
 const input=$('#noteInput'),slots=$$('#steps button');
 function current(){return parse(data.slice(0,selected+1).reverse().find(x=>x!=='.'))}
 function reflect(){
  const valid=!!canonical(data),q=parse(input.value);
  slots.forEach((b,k)=>{pressed(b,k===selected);b.querySelector('b').textContent=data[k]==='.'?'—':data[k]||'…';b.classList.toggle('hold',data[k]==='.')});
  $$('.roots button').forEach((b,k)=>pressed(b,!!q&&pc(q.root)===k));$$('.quality button').forEach((b,k)=>pressed(b,q?.q===qualities[k]));
  $('#feedback').textContent=valid?'可輸入 F#m7、Bb、C/E 等和弦。':'請檢查和弦，第一拍不可留白。';$('#feedback').className=valid?'':'error';
  $('#hold').disabled=!selected;$('#apply').disabled=!valid;$('#audition').disabled=!current();$('#continue').disabled=!valid||i===seq.length-1;
  for(let k=0;k<6;k++)$('#op'+k).disabled=k===1?!copied:k===5?seq.length===1:!valid||k>=2&&seq.length>=64
 }
 function choose(k){
  selected=k;input.placeholder=k?'延續':'和弦';input.value=data[k]==='.'?'':data[k];reflect()
 }
 function edit(x){
  const name=parse(x)?.name||x;data[selected]=!name&&selected?'.':name;input.value=x;reflect()
 }
 function apply(next){
  const bar=canonical(data);if(!bar)return;seq[i]=bar;commit(seq);
  if(next&&i<seq.length-1)pickChord(i+1);else popup.close()
 }
 slots.forEach((b,k)=>b.onclick=()=>choose(k));
 on('#hold',()=>edit(''));
 input.oninput=()=>edit(input.value);input.onfocus=()=>input.select();input.onkeydown=e=>{if(e.key==='Enter')apply(false)};
 $$('.roots button').forEach(b=>b.onclick=()=>edit(b.textContent+(parse(input.value)?.q||'')));
 $$('.quality button').forEach((b,k)=>b.onclick=()=>{const q=current()||parse('C');edit(q.root+qualities[k]+(q.slash?'/'+q.slash:''))});
 on('#apply',()=>apply(false));on('#continue',()=>apply(true));
 on('#audition',()=>{
  const q=current();if(!q)return;
  const one={...initial,tones:state.tones,seq:[q.name]},sound=renderBar(one,0)[2].slice(0,30000);
  for(let j=1;j<=1600;j++)sound[sound.length-j]*=j/1600;auditionNote(sound)
 });
 on('#op0',()=>{copied={b:canonical(data),N};popup.close();toast('已複製，點另一小節可貼上')});
 on('#op1',()=>{const bar=fitBar(copied.b,copied.N,N);data.splice(0,N,...bar.split(':'));while(data.length<N)data.push('.');choose(0);$('#ops').open=false;$('#feedback').textContent='已貼上，請按套用儲存。'});
 for(let k=2;k<=5;k++)on('#op'+k,()=>{
  if(k===5){seq.splice(i,1);commit(seq,{range:null});popup.close();toast('已刪除小節，可按復原');return}
  seq[i]=canonical(data);
  const at=k===2?i:i+1;
  seq.splice(at,0,k===4?seq[i]:seq[i].split(':')[0]);commit(seq,{range:null});
  if(k===4){popup.close();toast('已複製到下一小節')}else pickChord(at)
 });
 choose(0)
}
function bulk(){
 dialog('整段編輯','<p>空格分隔小節。用中括號逐拍輸入，句點延續前一拍。4/4 拍例子 <b>[Am . F .] C G</b>。也可以用直線分隔小節，如 <b>| Am F | C G |</b>，兩個和弦會平分一小節，奇數拍時前段多一拍。</p><textarea id="sequence" rows="4" class="entry" autocapitalize="off" spellcheck="false" aria-label="和弦進行"></textarea><div id="feedback"></div><div class="cap">試用範例</div><div class="presets"></div><div class="actions"><button class="soft" id="twice">重複一遍</button><button class="primary" id="apply">套用</button></div>');
 const input=$('#sequence');let tokens=[];
 function check(){
  let error='';try{tokens=readBars(input.value,pulses(state))}catch(e){error=e.message;tokens=[]}
  $('#feedback').textContent=error||tokens.length+' 小節 · '+state.meter+' 拍';$('#feedback').className=error?'error':'';
  $('#apply').disabled=!!error;$('#twice').disabled=!!error||tokens.length>32
 }
 function show(seq){input.value=seq.map((n,i)=>(i>0?(i%4===0?'\n':'  '):'')+barText(n)).join('');check()}
 input.oninput=check;show(state.seq);
 let presets={'一節兩和弦':'| Am F | C G | Am F | C G |','Am 循環':'Am F C G','12 小節藍調':'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7','爵士 ii–V–I':'Dm7 G7 Cmaj7 Cmaj7'};
 $('.presets').innerHTML=Object.keys(presets).map(k=>'<button class="preset">'+k+'</button>').join('');
 $$('.preset').forEach(b=>b.onclick=()=>{input.value=presets[b.textContent];check()});
 on('#twice',()=>show(tokens.concat(tokens)));on('#apply',()=>{commit(tokens);popup.close()})
}
on('#paste',bulk);
function load(){
 clearTimeout(speedTimer);taps=[];
 showStyles();$('#bpm').value=state.bpm;slider($('#speed'),state.bpm);mix();renderGrid()
}
function library(){
 let saves=readStore('sessions',[]).filter(x=>valid(x.data)).map(x=>({...x,data:normaliseKey(ensureRhythm(x.data))}));
 dialog('我的練習','<p>練習含逐拍和弦、節奏、音色與循環範圍，僅保存在這個瀏覽器。</p><input class="entry" id="title" aria-label="練習名稱" maxlength="52"><div class="actions"><button class="primary" id="save">儲存目前練習</button></div><div id="list" style="margin-top:20px"></div>');
 $('#title').value=state.pieceName||state.style+' '+variationName(state)+' · '+state.meter+' · '+state.bpm+' BPM · '+state.seq.slice(0,4).map(barText).join(' ');
 on('#save',()=>{
  let n=$('#title').value.trim();if(!n){$('#title').focus();return}
  saves.unshift({name:n,data:{...clone(state),pieceName:n}});
  if(!write('sessions',saves)){saves.shift();$('#save').textContent='瀏覽器無法儲存';return}
  popup.close();toast('已儲存至我的練習')
 });
 saves.forEach((s,k)=>{
  let d=document.createElement('div');d.className='saved';d.innerHTML='<button><span></span><small></small></button><button class="plain" aria-label="刪除">'+icon('trash')+'</button>';
  d.querySelector('span').textContent=s.name;d.querySelector('small').textContent=s.data.style+' '+variationName(s.data)+' · '+s.data.meter+' · '+s.data.bpm+' BPM · '+s.data.seq.length+' 小節'+(s.data.shift?' · '+keyLabel(s.data.shift):'')+(s.data.range?' · A–B '+s.data.range.join('–'):'');
  d.firstChild.onclick=()=>{stop(true);historyBack=[];historyNext=[];state=normaliseKey(clone(s.data));state.pieceName=state.pieceName||s.name;load();popup.close()};
  d.lastChild.onclick=()=>{d.lastChild.textContent='確認刪除';d.lastChild.onclick=()=>{saves.splice(k,1);write('sessions',saves);library()}};
  $('#list').append(d)
 })
}
on('#library',library);
on('#help',()=>dialog('JamCorner 1.0 使用說明','<p><b>練習資料</b>　和弦、練習和匯入的筆記保存在這個瀏覽器。更換裝置或網址前，請先另存 Markdown，再到新網址載入。使用共用裝置時，請留意本機保留的資料。</p><p><b>Markdown 檔案</b>　點上方文件圖示，開啟 .md 或貼上和弦譜。## Chords 的直線分隔小節，## Notes 和其他筆記會保留。另存檔案時會保留原調和弦，載入後再套用移調。檔案只在裝置上處理。</p><p><b>編曲密度</b>　Simple 簡化鼓點、貝斯和鍵盤。Standard 保留原節奏。Rich 加入切分、鬼音和經過音。手動指定的貝斯走位優先。</p><p><b>Humanize</b>　Tight 對齊拍點，Natural 和 Loose 依序加入時差與力度變化，維持計時鈸的拍點。</p><p><b>Swing</b>　50% 為平均分拍，約 67% 為長短拍。點自動恢復目前節奏的律動。</p><p><b>樂風</b>　左右滑動樂風與節奏，或點「樂風」看全部選項。連續播放時切換樂風或節奏，會從下一小節套用。鼓過門從播放範圍起點計算，演奏強度調整力度。</p><p><b>逐拍和弦</b>　點小節，再點要換和弦的拍子。4/4 拍時第 1 拍選 Am、第 3 拍選 F，第 2、4 拍保留橫線。用「小節操作」插入、複製、貼上或刪除小節，新增的一節預填原本第一個和弦。</p><p><b>片段練習</b>　用 A–B 選起訖小節，按「全曲」解除。循環鍵控制是否重複。移調數值會保留在樂風、音色與練習紀錄中。轉位低音跟著移調，變更拍號會按比例調整換和弦的位置。</p><p><b>編排</b>　每格是一小節，點選即可換和弦。可直接輸入小節數（1–64），增加時會循環填入現有和弦。「整段編輯」可一次貼入多個和弦。</p><p><b>節奏與拍號</b>　2/4、3/4、4/4、5/4 以四分音符為一拍。6/8、9/8、12/8 以附點四分音符為一拍，每組三個小點代表一大拍。預備拍長度為一小節。</p><p><b>速度</b>　可直接輸入 40–220 BPM、拖曳滑桿或按 TAP 測速。鎖頭開啟時，換樂風保留 BPM。解鎖後，若仍在預設速度且未移調，切換樂風時會帶入建議速度。</p><p><b>練習</b>　空白鍵播放或暫停，Esc 回到開頭。可點選波形跳到指定位置。預備拍只在從頭播放時加入。</p><p><b>混音</b>　音軌名稱旁可換音色。M 為靜音，S 為單軌獨奏。「匯出 WAV」會依照目前混音及 A–B 範圍輸出一輪伴奏，不含節拍器與預備拍。</p><details><summary>音源與授權</summary><p><a href="credits.txt" download="JamCorner-Credits.txt">下載音源署名與授權說明</a>　公開分享 WAV 時，請依實際使用的素材附上相關署名。</p>JamCorner Studio 鼓組改編自 Glen MacArthur 的 AVLDrumkits-BlackPearl-2023，裁切、重新取樣、調整音量及力度分層。改編取樣以 <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a> 釋出，請參閱<a href="studio-kit.txt">作者音樂作品例外與來源</a>。手鼓、拍手、木棒、牛鈴及沙鈴採用 <a href="percussion.txt">Versilian Studios · VCSL</a>（CC0）。<br>Rock、Blues、Funk 等原版節奏使用真人鼓譜，新節奏採逐拍編曲。鼓譜節選自 Google LLC 的 <a href="https://magenta.tensorflow.org/datasets/groove" target="_blank" rel="noopener">Groove MIDI Dataset</a>（<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>），速度、拍點與力度經調整。4/4 拍選段依鼓手／場次／檔案編號排列。Blues 5/1/17、8/1/20，Rock 3/1/18、1/1/202、1/2/62，Funk 7/2/72、1/2/90、1/1/101，Pop 7/3/11、1/3/6，Jazz 10/1/1、5/1/1、7/2/112。其餘鼓譜依樂風和拍號自行編排。<br>電貝斯與鋼琴取樣來自 <a href="https://github.com/nbrosowsky/tonejs-instruments">N. Brosowsky · tonejs-instruments</a>（<a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>），經裁切、重採樣、移調與混音。<br>部分貝斯、電鋼琴和 Clavinet 使用 Frank Wen 及 Toby Smithe 的 <a href="Fluid-license.txt">FluidR3 GM（MIT）</a> 取樣。Rhodes 使用電鋼琴取樣與合成，風琴及弦樂墊底以合成模擬。不同鼓組為同套鼓的音色處理及電子鼓疊加。<br>字型 Manrope · <a href="OFL.txt" download="OFL.txt">SIL OFL</a>。YAML 解析採用 js-yaml（<a href="js-yaml-LICENSE.txt">MIT</a>）。</details>'));
on('#download',async()=>{
 const el=$('#download'),s=playSheet(clone(state));s.click=false;
 if(!instruments.some((_,k)=>activeLevel(s,k))){toast('請先開啟至少一條音軌');return}
 el.disabled=true;
 try{
  const blob=await exportWav(s),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='JamCorner-'+s.style.replace('&','n')+'-'+variationName(s).replaceAll(' ','-')+'-'+s.meter.replace('/','-')+'-'+s.bpm+'bpm-'+s.seq.length+'bars.wav';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)
 }catch(e){console.error(e);toast('匯出失敗，請減少小節數再試。')}
 finally{el.disabled=false;$('#progress').textContent='匯出 WAV'}
});
load();requestAnimationFrame(frame);
requestAnimationFrame(()=>{scrollActive($('#styles'));scrollActive($('#variants'));drawWave(0)});
$('#startup').hidden=true;
$('#testclip').pause();
document.body.classList.add('ready');


mode=readStore('engine.151','live')==='native'?'native':'live';
const clipbox=$('#clipbox'),test=$('#testclip');
function audioSettings(message=''){
 if(playing||starting)stop(false);
 dialog('測試聲音','<p id="soundInfo"></p><div id="tester"></div><h2>伴奏播放方式</h2><div id="modeBox"><button id="live">連續播放</button><button id="standard">相容播放</button></div><p id="desc"></p><p>如果測試音樂有聲音，伴奏卻沒有，請切換播放方式再試一次。若兩者都無聲，請檢查媒體音量和藍牙輸出裝置。</p><div class="actions"><button class="primary" id="listen">播放伴奏</button></div>');
 $('#soundInfo').textContent=message;
 $('#tester').append(clipbox);
 function choose(next){
  mode=next;write('engine.151',mode);
  pressed($('#standard'),mode==='native');pressed($('#live'),mode==='live');
  $('#desc').textContent=mode==='native'?'使用瀏覽器的 WAV 播放器。適合連續播放無聲時使用，長時間循環可能有短暫間隔。':'音軌共用播放時鐘，預備拍只在開頭響一次。可即時調整音量。'
 }
 choose(mode);
 on('#standard',()=>choose('native'));on('#live',()=>choose('live'));
 on('#listen',()=>{test.pause();popup.close();startAt(0,state.count)})
}
on('#audioSettings',()=>audioSettings());
popup.addEventListener('close',()=>{test.pause();if(test.readyState)test.currentTime=0;$('#startup').append(clipbox);previewNote.pause()});
function fileDialog(){
 const title=state.pieceName||state.style+' '+variationName(state)+' '+state.bpm+' BPM';
 dialog('Markdown 檔案','<div id="mdBox"><div id="mdTabs" class="switchset"><button id="mdOpen">開啟 .md</button><button id="mdSave">另存 .md</button></div><div id="mdContent"></div></div>');
 const box=$('#mdContent');
 function tab(save){pressed($('#mdOpen'),!save);pressed($('#mdSave'),save)}
 function open(){
  tab(false);
  box.innerHTML='<p>選擇和弦譜，或直接貼上 Markdown。載入前可以先確認小節和速度。</p><div class="fileline"><button class="soft" id="browse">'+icon('folder')+'選擇檔案</button><span id="picked">尚未選取檔案</span><input hidden type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" id="mdFile"></div><textarea class="entry chartCode" aria-label="Markdown 內容" id="mdBody" rows="7" autocapitalize="off" spellcheck="false" placeholder="## Chords&#10;&#10;| Am | F | C | G |&#10;| Am F | C G |"></textarea><div id="mdResult" role="status"></div><div class="actions"><button id="demoMd" class="plain">試用範例</button><button class="primary" id="applyMd" disabled>載入練習</button></div>';
  const picker=$('#mdFile'),txt=$('#mdBody'),label=$('#picked'),result=$('#mdResult'),apply=$('#applyMd');
  let draft,origin='',job=0,rawSource;
  function validate(){
   draft=null;apply.disabled=true;result.classList.remove('error');
   try{
    draft=fromMarkdown(rawSource??txt.value,origin);
    result.textContent=[draft.style+' '+variationName(draft),draft.meter,draft.bpm+' BPM',draft.seq.length+' 小節',draft.shift?keyLabel(draft.shift):'',draft.range?'A–B '+draft.range.join('–'):''].filter(Boolean).join(' · ');
    apply.disabled=false
   }catch(e){result.textContent=e.message;result.classList.add('error')}
  }
  txt.oninput=()=>{job++;rawSource=null;validate()};
  on('#browse',()=>{picker.value='';picker.click()});
  picker.onchange=async()=>{
   const file=picker.files[0];if(!file)return;
   const ticket=++job;
   label.textContent=origin=file.name;apply.disabled=true;txt.value='';draft=null;
   try{
    if(file.size>maxChartBytes)throw Error('請選擇 512 KB 以內的檔案。');
    const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
    if(ticket!==job)return;
    rawSource=raw;txt.value=raw;validate()
   }catch(e){
    if(ticket!==job)return;
    result.textContent=file.size>maxChartBytes?e.message:'無法讀取，請使用 UTF-8 編碼的 Markdown 檔。';
    result.classList.add('error')
   }
  };
  on('#demoMd',()=>{
   job++;origin='';label.textContent='Slow Blues.md';rawSource=null;
   txt.value='---\ntitle: Slow Blues\nbpm: 80\nmeter: 4/4\nstyle: Blues\nvariation: Slow Blues\n---\n\n## Chords\n\n| Am | F | C | G |\n| Am | F | C | G |\n| Am F | C G | Am F | C G |\n\n## Notes\n\n練習 Am Pentatonic\n';
   validate()
  });
  apply.onclick=()=>{
   if(!draft||apply.disabled)return;
   stop(true);historyBack=[];historyNext=[];state=draft;load();popup.close();
   toast('已載入 '+state.pieceName+' · '+state.seq.length+' 小節')
  }
 }
 function save(){
  tab(true);
  box.innerHTML='<p>另存完整和弦譜、移調、演奏及混音設定。原有筆記和自訂欄位會保留。</p><label class="cap" for="mdTitle">曲名</label><input class="entry" id="mdTitle" maxlength="120"><div class="cap">檔案預覽</div><textarea aria-label="另存內容" id="mdPreview" class="entry chartCode" rows="7" readonly></textarea><div id="mdResult" role="status"></div><div class="actions"><button id="saveFile" class="primary">'+icon('download')+'下載 .md</button></div>';
  const name=$('#mdTitle'),output=$('#mdPreview'),result=$('#mdResult'),button=$('#saveFile');
  name.value=title;
  let doc='';
  function show(){
   result.classList.remove('error');button.disabled=true;
   try{
    if(!name.value.trim())throw Error('請輸入曲名。');
    doc=toMarkdown(state,name.value.trim());output.value=doc;button.disabled=false;
    result.textContent=state.seq.length+' 小節 · '+state.meter+' · '+state.bpm+' BPM'
   }catch(e){result.classList.add('error');result.textContent=e.message;output.value=''}
  }
  name.oninput=show;show();
  button.onclick=()=>{
   if(!doc||button.disabled)return;
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([doc],{type:'text/markdown;charset=utf-8'}));
   a.href=url;a.download=(name.value.trim().replace(/\.md$/i,'').replace(/[\\/:*?"<>|]/g,'-')||'JamCorner')+'.md';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   state.pieceName=name.value.trim();state.documentText=doc;cache();popup.close();toast('已送出下載 · '+a.download)
  }
 }
 on('#mdOpen',open);on('#mdSave',save);open()
}
on('#markdown',fileDialog);
