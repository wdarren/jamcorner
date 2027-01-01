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
 guitar:'M13 8l5-5 3 3-5 5M11 9c-3-2-5 0-5 3-5 1-5 5-2 8s7 3 8-2c3 0 5-2 3-5l-4-4ZM8 14a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0ZM5 16l3 3M11 13l9-9',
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
const initial={style:'Blues',variant:0,meter:'4/4',bpm:80,seq:'Am F C G Am F C G'.split(' '),loop:true,count:false,click:false,role:'Guitar',...defaultMix('Guitar')};
const clone=x=>JSON.parse(JSON.stringify(x));
// Keep the original storage namespace for sessions on the original site.
function readStore(key,def){try{return JSON.parse(localStorage.getItem('jamroom.1.'+key))??def}catch{return def}}
function write(key,data){try{localStorage.setItem('jamroom.1.'+key,JSON.stringify(data));return true}catch{return false}}
function valid(s){return s&&Object.prototype.hasOwnProperty.call(defaults,s.style)&&s.bpm>=40&&s.bpm<=220&&Array.isArray(s.seq)&&s.seq.length&&s.seq.length<=64&&s.seq.every(x=>barValid(x,pulses(s)))&&[3,4].includes(s.vol?.length)&&s.vol.length===s.mute?.length}
let state=readStore('last',null);if(!valid(state))state=clone(initial);normaliseKey(ensureRhythm(state));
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
 if(taps.length>=2)setTempo(60000*(taps.length-1)/(t-taps[0]));else toast(tr('again'))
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
  $('#now small').textContent=p<-.04?tr('count'):tr('position',i+1,pulse+1);
 }
 let t=p<-.035?'−'+Math.min(pulses(state),Math.ceil(-p*pulses(state))):time(Math.max(p,0)*sec(state));
 if($('#elapsed').textContent!==t)$('#elapsed').textContent=t;
 let n=Math.round(f*10000);if(+$('#seek').value!==n||!playing){$('#seek').value=n;drawWave(f)}
}
function showTransport(){
 $('#play').setAttribute('aria-busy',String(starting));
 $('#play').innerHTML=icon(playing||starting?'pause':'play',27);$('#play').setAttribute('aria-label',playing||starting?tr('pause'):tr('play'));$('#play').title=tr(playing?'pauseHint':'playHint');
 for(const id of ['loop','click','count'])pressed($('#'+id),state[id]);
 $('#total').textContent=time(Math.round(spanCount(state)*sec(state)));paintPosition()
}
function renderGrid(){
 $('#keyValue').textContent=keyLabel(state.shift);
 $('#shift').classList.toggle('shifted',!!state.shift);
 $('#shift').title=state.shift?stepCount(state.shift):tr('transposeAll');
 const n=state.seq.length,N=pulses(state);$('#bars').value=n;$('#less').disabled=n===1;$('#more').disabled=n===64;
 $('#undo').disabled=!historyBack.length;$('#redo').disabled=!historyNext.length;
 $('#ab span').textContent=state.range?'A–B・'+state.range.join('–'):tr('ab');
 pressed($('#ab'),!!state.range);$('#releaseRange').hidden=!state.range;
 $('#grid').innerHTML=state.seq.map((b,i)=>{
  const chords=spans(b,N),many=chords.length>1,long=Math.max(...chords.map(c=>c.name.length)),inside=state.range&&i>=startBar(state)&&i<state.range[1];
  const label=chords.map(x=>(many?tr('beat',x.t+1)+' ':'')+x.name).join(tr('list'));
  const mark=inside?(state.range[0]===state.range[1]?'AB':i===startBar(state)?'A':i+1===state.range[1]?'B':''):'';
  const classes=['cell',long>6?'tiny':long>3?'small':'',many?'many':'',chords.length>2?'dense':'',inside?'inrange':state.range?'outside':''];
  return '<button class="'+classes.join(' ')+'" aria-label="'+tr('bar',i+1)+' '+label+'"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+(mark?'<span class="pin">'+mark+'</span>':'<i class="edit">'+icon('edit',15)+'</i>')+'<span class="changes">'+chords.map(x=>'<span class="segment" data-a="'+x.t+'" data-b="'+x.end+'">'+x.name+'</span>').join('')+'</span><span class="beats">'+Array.from({length:units(state)},(_,j)=>'<b class="'+(chords.some(x=>x.t*meterOf(state).div===j)&&many?'accent':'')+'"></b>').join('')+'</span></button>'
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
 dialog(tr('ab'),'<p>'+tr('abIntro')+'</p><div class="bounds">'+[tr('from'),tr('to')].map((t,i)=>'<label>'+t+'<span class="sel"><select id="bound'+i+'">'+opts+'</select></span></label>').join('')+'</div><div id="feedback"></div><div class="actions"><button class="soft" id="clearAB">'+tr('clearLoop')+'</button><button class="primary" id="apply">'+tr('applyLoop')+'</button></div>');
 const A=$('#bound0'),B=$('#bound1');A.value=a;B.value=b;
 function check(){let len=+B.value- +A.value+1;$('#feedback').textContent=barCount(len)+' · '+time(Math.round(len*sec(state)))}
 A.onchange=()=>{if(+B.value<+A.value)B.value=A.value;check()};B.onchange=()=>{if(+A.value>+B.value)A.value=B.value;check()};check();
 on('#clearAB',()=>{setRange(null);popup.close()});on('#apply',()=>{setRange([+A.value,+B.value]);popup.close()})
});
on('#shift',()=>{
 let by=state.shift,seq=[];
 dialog(tr('transposeAll'),'<p>'+tr('transposeIntro')+'</p><div class="trans"><button class="soft" id="downKey" aria-label="'+tr('lower')+'">−</button><strong id="amount"></strong><button class="soft" id="upKey" aria-label="'+tr('raise')+'">＋</button></div><div id="previewKeys"></div><div class="actions"><button id="clearKey" class="soft">'+tr('original')+'</button><button class="primary" id="apply">'+tr('apply')+'</button></div>');
 function adjust(n){
  by=n;seq=n===state.shift?state.seq.slice():state.home.map(b=>transposeBar(b,n));$('#amount').textContent=stepCount(n);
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
  bars[b]=Math.min(17,bars[b]+g*[9,6,2,1.5][channel])
 }
 return '<svg viewBox="0 0 48 20" width="48" height="20" aria-hidden="true">'+bars.map((v,i)=>'<rect x="'+(i*3+1)+'" y="'+(10-v/2)+'" width="2" height="'+v+'" rx="1" fill="currentColor"/>').join('')+'</svg>'
}
window.addEventListener('resize',()=>{scrollActive($('#styles'));scrollActive($('#variants'))});
function scrollActive(box){
 const b=box.querySelector('[aria-pressed=true]');if(!b)return;
 const a=box.getBoundingClientRect(),c=b.getBoundingClientRect();
 if(c.left<a.left+2||c.right>a.right-2)box.scrollLeft+=c.left-a.left-(a.width-c.width)/2
}
function updateAutoTones(){
 for(const track of [2,3]){
  const select=$$('.tone')[track],auto=select.querySelector('option[value="'+autoTone+'"]');
  const chosen=styleTone(state,track);
  const name=toneNames[track][chosen].split(' ')[0];
  auto.textContent='Auto · '+name
 }
}
function showVariants(){
 updateAutoTones();
 $('#variants').innerHTML=variations[state.style].map((s,i)=>'<button class="variant" aria-pressed="'+(i===state.variant)+'">'+miniPattern(i)+'<span>'+s+'</span></button>').join('');
 $('#variants').classList.toggle('manyVariants',variations[state.style].length>6);
 $$('.variant').forEach((b,k)=>b.onclick=()=>{
  if(state.variant===k)return;
  state.variant=k;updateAutoTones();$$('.variant').forEach((el,n)=>pressed(el,k===n));
  scrollActive($('#variants'));drawFeel();cache();computePeaks();changed(true);
  if(variationName(state)==='Jazz Waltz'&&state.meter!=='3/4')toast(tr('waltz'))
 });
 drawFeel();
 $('#meter').value=state.meter;
 const compound=meterOf(state).div===3;
 $('#pulse').classList.toggle('dotted',compound);
 $('#pulse').title=compound?tr('compound'):tr('simple');
 $('#meter').title=tr(compound?'groups':'beats',pulses(state));
 $('#count').title=tr('lead',pulses(state));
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
 dialog(tr('styles'),'<div id="gallery">'+tiles+'</div>');
 $$('#gallery button').forEach(b=>{pressed(b,b.textContent===state.style);b.onclick=()=>{chooseStyle(b.textContent);popup.close()}})
});
const bandOptions=['evolve','pocket','space'];
function drawFeel(){
 const captions=[];
 for(const name of bandOptions){
  $$('#'+name+' button').forEach((b,i)=>{
   const active=Number(state[name])===i;
   pressed(b,active);if(active)captions.push(b.textContent)
  })
 }
 $('#bandSummary').textContent=captions.join(' · ');
 const lock=$('#lockBpm');
 lock.innerHTML=icon(state.lockBpm?'lock':'unlock',17);pressed(lock,state.lockBpm);
 lock.title=state.lockBpm?tr('locked'):tr('unlocked');
 for(const name of ['complexity','humanize'])$$('#'+name+' button').forEach((b,k)=>pressed(b,state[name]===k));
 const amount=state.swing??(swingGrid(state)?67:50);
 slider($('#swing'),amount);$('#swingValue').textContent=amount+'%';
 pressed($('#autoSwing'),state.swing==null);
}
on('#lockBpm',()=>{
 state.lockBpm=!state.lockBpm;drawFeel();cache();
 toast(state.lockBpm?tr('lockOn'):tr('lockOff'))
});
for(const key of ['complexity','humanize'])$$('#'+key+' button').forEach((b,k)=>b.onclick=()=>{
 if(state[key]!==k)changePart(key,k)
});
for(const name of bandOptions)$$('#'+name+' button').forEach((button,i)=>{
 button.onclick=()=>{if(+state[name]!==i)changePart(name,name==='evolve'?!!i:i)}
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
 const change=()=>{commit(seq,{meter:next,home:state.home.map(b=>fitBar(b,old,N))});toast(next+' · '+tr(meterOf(state).div===3?'groups':'beats',N))};
 if(loss){
  $('#meter').value=state.meter;
  dialog(tr('meterChange'),'<p>'+tr('meterLoss',next)+'</p><div class="actions"><button class="soft" id="cancelMeter">'+tr('cancel')+'</button><button class="primary" id="applyMeter">'+tr('meterChange')+'</button></div>');
  on('#cancelMeter',()=>popup.close());on('#applyMeter',()=>{popup.close();change()})
 }else change()
};
function labelChannels(){
 $$('.channel').forEach((el,i)=>{
  const name=instruments[i];
  el.querySelector('.tone').setAttribute('aria-label',tr('tone',name));
  el.querySelector('input').setAttribute('aria-label',tr('volume',name));
  for(const key of ['mute','solo']){
   const button=el.querySelector('.'+key);
   button.title=tr(key);
   button.setAttribute('aria-label',tr('onLabel',name,tr(key)));
  }
 });
}
$('#channels').innerHTML=instruments.map((v,i)=>'<div class="channel" style="--tone:'+['#6658db','#07977f','#d77824','#3474c7'][i]+'"><div class="row"><div class="channelName"><i>'+icon(['drum','bass','keys','guitar'][i],22)+'</i>'+v+'</div><span class="sel"><select class="tone">'+toneNames[i].map((name,k)=>'<option value="'+k+'">'+name+'</option>').join('')+'</select></span><div class="tools"><button class="mute">M</button><button class="solo">S</button></div></div><div class="row"><input type="range" class="slider" min="0" max="100"><span class="value"></span></div></div>').join('');
labelChannels();
$$('.tone').forEach((el,k)=>el.onchange=()=>{state.tones[k]=+el.value;cache();computePeaks();changed()});
function mix(refresh=true){
 $$('#role button').forEach(b=>pressed(b,b.dataset.role===state.role));
 $$('.channel').forEach((el,i)=>{
  el.querySelector('.tone').value=state.tones[i];pressed(el.querySelector('.mute'),state.mute[i]);pressed(el.querySelector('.solo'),state.solo===i);el.classList.toggle('off',!activeLevel(state,i));
  slider(el.querySelector('input'),state.vol[i]);el.querySelector('.value').textContent=state.vol[i]+'%'
 });cache();if(refresh)updateMix()
}
$$('.channel').forEach((el,i)=>{
 el.querySelector('input').oninput=e=>{state.vol[i]=+e.target.value;mix()};
 el.querySelector('.mute').onclick=()=>{state.mute[i]=!state.mute[i];if(state.solo===i)state.solo=-1;mix()};
 el.querySelector('.solo').onclick=()=>{state.solo=state.solo===i?-1:i;state.mute[i]=false;mix()}
});
on('#reset',()=>{Object.assign(state,defaultMix(state.role));mix(false);computePeaks();changed()});
$$('#role button').forEach(b=>b.onclick=()=>{
 if(state.role===b.dataset.role)return;
 changeRole(state,b.dataset.role);
 mix(false);showVariants();computePeaks();changed(true)
});
on('#play',playPause);on('#home',()=>seek(0));
for(let k of ['loop','count','click'])on('#'+k,()=>{
 state[k]=!state[k];if(k!=='count'&&playing)changed();
 cache();showTransport();toast(tr(state[k]?'enabled':'disabled',tr(k)))
});
$('#seek').oninput=e=>seek(+e.target.value/10000*spanCount(state));
document.addEventListener('keydown',e=>{
 if(popup.open||e.target.id==='language'||e.target.closest('#role,#bandSettings')||e.target.matches('input:not([type=range]),textarea,select')||e.repeat)return;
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
 dialog(tr('bar',i+1)+' · '+state.meter,
  '<div class="cap intro">'+tr('beatHint')+'</div><div id="steps" style="--n:'+N+'">'+data.map((x,j)=>'<button aria-label="'+tr('beat',j+1)+'"><small>'+tr('beat',j+1)+'</small><b></b></button>').join('')+'</div>'+
  '<div class="noteLine"><input class="entry" id="noteInput" aria-label="'+tr('chord')+'" maxlength="15" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="soft" id="hold">'+tr('hold')+'</button><button class="soft" id="audition">'+icon('play',14)+tr('listen')+'</button></div>'+
  '<div class="pick roots">'+buttons(roots)+'</div><div class="pick quality">'+buttons(qualities.map(x=>x||tr('major')))+'</div><div id="feedback"></div>'+
  '<details id="ops"><summary>'+tr('barTools')+'</summary><div class="oplist">'+[tr('copy'),tr('paste'),tr('before'),tr('after'),tr('duplicate'),tr('delete')].map((s,j)=>'<button id="op'+j+'">'+s+'</button>').join('')+'</div></details>'+
  '<div class="actions"><button class="soft" id="continue">'+tr('next')+'</button><button class="primary" id="apply">'+tr('apply')+'</button></div>');
 const input=$('#noteInput'),slots=$$('#steps button');
 function current(){return parse(data.slice(0,selected+1).reverse().find(x=>x!=='.'))}
 function reflect(){
  const valid=!!canonical(data),q=parse(input.value);
  slots.forEach((b,k)=>{pressed(b,k===selected);b.querySelector('b').textContent=data[k]==='.'?'—':data[k]||'…';b.classList.toggle('hold',data[k]==='.')});
  $$('.roots button').forEach((b,k)=>pressed(b,!!q&&pc(q.root)===k));$$('.quality button').forEach((b,k)=>pressed(b,q?.q===qualities[k]));
  $('#feedback').textContent=valid?tr('examples'):tr('firstBeat');$('#feedback').className=valid?'':'error';
  $('#hold').disabled=!selected;$('#apply').disabled=!valid;$('#audition').disabled=!current();$('#continue').disabled=!valid||i===seq.length-1;
  for(let k=0;k<6;k++)$('#op'+k).disabled=k===1?!copied:k===5?seq.length===1:!valid||k>=2&&seq.length>=64
 }
 function choose(k){
  selected=k;input.placeholder=k?tr('hold'):tr('chord');input.value=data[k]==='.'?'':data[k];reflect()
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
 on('#audition',async()=>{
  const q=current();if(!q)return;
  const one={...state,range:null,seq:[q.name]};
  const preview=$('#audition');
  try{await prepareBanks(one)}catch{toast(tr('bankError'));return}
  if(!popup.open||!preview.isConnected||current()?.name!==q.name)return;
  const sound=renderBar(one,0)[2].slice(0,30000);
  for(let j=1;j<=1600;j++)sound[sound.length-j]*=j/1600;auditionNote(sound)
 });
 on('#op0',()=>{copied={b:canonical(data),N};popup.close();toast(tr('copied'))});
 on('#op1',()=>{const bar=fitBar(copied.b,copied.N,N);data.splice(0,N,...bar.split(':'));while(data.length<N)data.push('.');choose(0);$('#ops').open=false;$('#feedback').textContent=tr('pasted')});
 for(let k=2;k<=5;k++)on('#op'+k,()=>{
  if(k===5){seq.splice(i,1);commit(seq,{range:null});popup.close();toast(tr('removed'));return}
  seq[i]=canonical(data);
  const at=k===2?i:i+1;
  seq.splice(at,0,k===4?seq[i]:seq[i].split(':')[0]);commit(seq,{range:null});
  if(k===4){popup.close();toast(tr('duplicated'))}else pickChord(at)
 });
 choose(0)
}
function bulk(){
 dialog(tr('bulk'),'<p>'+tr('bulkHint')+'</p><textarea id="sequence" rows="4" class="entry" autocapitalize="off" spellcheck="false" aria-label="'+tr('chords')+'"></textarea><div id="feedback"></div><div class="cap">'+tr('tryExample')+'</div><div class="presets"></div><div class="actions"><button class="soft" id="twice">'+tr('repeat')+'</button><button class="primary" id="apply">'+tr('apply')+'</button></div>');
 const input=$('#sequence');let tokens=[];
 function check(){
  let error='';try{tokens=readBars(input.value,pulses(state))}catch(e){error=e.message;tokens=[]}
  $('#feedback').textContent=error||barCount(tokens.length)+' · '+state.meter;$('#feedback').className=error?'error':'';
  $('#apply').disabled=!!error;$('#twice').disabled=!!error||tokens.length>32
 }
 function show(seq){input.value=seq.map((n,i)=>(i>0?(i%4===0?'\n':'  '):'')+barText(n)).join('');check()}
 input.oninput=check;show(state.seq);
 let presets={[tr('pair')]:'| Am F | C G | Am F | C G |',[tr('amLoop')]:'Am F C G',[tr('blues')]:'A7 D7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7',[tr('jazz')]:'Dm7 G7 Cmaj7 Cmaj7'};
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
 dialog(tr('library'),'<p>'+tr('libraryHint')+'</p><input class="entry" id="title" aria-label="'+tr('session')+'" maxlength="52"><div class="actions"><button class="primary" id="save">'+tr('saveSession')+'</button></div><div id="list" style="margin-top:20px"></div>');
 $('#title').value=state.pieceName||state.style+' '+variationName(state)+' · '+state.meter+' · '+state.bpm+' BPM · '+state.seq.slice(0,4).map(barText).join(' ');
 on('#save',()=>{
  let n=$('#title').value.trim();if(!n){$('#title').focus();return}
  saves.unshift({name:n,data:{...clone(state),pieceName:n}});
  if(!write('sessions',saves)){saves.shift();$('#save').textContent=tr('storageFailed');return}
  popup.close();toast(tr('saved'))
 });
 saves.forEach((s,k)=>{
  let d=document.createElement('div');d.className='saved';d.innerHTML='<button><span></span><small></small></button><button class="plain" aria-label="'+tr('delete')+'">'+icon('trash')+'</button>';
  d.querySelector('span').textContent=s.name;d.querySelector('small').textContent=s.data.style+' '+variationName(s.data)+' · '+s.data.meter+' · '+s.data.bpm+' BPM · '+barCount(s.data.seq.length)+(s.data.shift?' · '+keyLabel(s.data.shift):'')+(s.data.range?' · A–B '+s.data.range.join('–'):'');
  d.firstChild.onclick=()=>{stop(true);historyBack=[];historyNext=[];state=normaliseKey(clone(s.data));state.pieceName=state.pieceName||s.name;load();popup.close()};
  d.lastChild.onclick=()=>{d.lastChild.textContent=tr('confirmDelete');d.lastChild.onclick=()=>{saves.splice(k,1);write('sessions',saves);library()}};
  $('#list').append(d)
 })
}
on('#library',library);
on('#help',()=>dialog(tr('helpTitle'),practiceGuide()));
on('#download',async()=>{
 const el=$('#download'),s=playSheet(clone(state));s.click=false;
 if(!instruments.some((_,k)=>activeLevel(s,k))){toast(tr('enableTrack'));return}
 el.disabled=true;
 try{
  const blob=await exportWav(s),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='JamCorner-'+s.style.replace('&','n')+'-'+variationName(s).replaceAll(' ','-')+'-'+s.meter.replace('/','-')+'-'+s.bpm+'bpm-'+s.seq.length+'bars.wav';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),120000)
 }catch(e){console.error(e);toast(tr('exportFailed'))}
 finally{el.disabled=false;$('#progress').textContent=tr('exportWav')}
});
// Relabel in place. Do not reload the chart or restart the audio clock.
on('#language',()=>{
 const saved=switchLanguage();
 // Closed dialogs are rebuilt in the current language when opened.
 if(!popup.open)content.replaceChildren();
 clearTimeout(toastTimer);
 $('#notice').classList.remove('visible');
 $('#notice').textContent='';
 const progress=$('#progress').textContent;
 localizePage();
 labelChannels();
 if($('#download').disabled)$('#progress').textContent=progress;
 showVariants();
 renderGrid();
 if(!saved)toast(tr('noStorage'));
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
 dialog(tr('sound'),'<p id="soundInfo"></p><div id="tester"></div><h2>'+tr('mode')+'</h2><div id="modeBox"><button id="live">'+tr('continuous')+'</button><button id="standard">'+tr('compatible')+'</button></div><p id="desc"></p><p>'+tr('troubleshoot')+'</p><div class="actions"><button class="primary" id="listen">'+tr('playTrack')+'</button></div>');
 $('#soundInfo').textContent=message;
 $('#tester').append(clipbox);
 function choose(next){
  mode=next;write('engine.151',mode);
  if(mode==='native')prepareBanks(state)?.catch(()=>toast(tr('bankError')));
  pressed($('#standard'),mode==='native');pressed($('#live'),mode==='live');
  $('#desc').textContent=mode==='native'?tr('nativeHint'):tr('liveHint')
 }
 choose(mode);
 on('#standard',()=>choose('native'));on('#live',()=>choose('live'));
 on('#listen',()=>{test.pause();popup.close();startAt(0,state.count)})
}
on('#audioSettings',()=>audioSettings());
popup.addEventListener('close',()=>{test.pause();if(test.readyState)test.currentTime=0;$('#startup').append(clipbox);previewNote.pause()});
function fileDialog(){
 const title=state.pieceName||state.style+' '+variationName(state)+' '+state.bpm+' BPM';
 dialog(tr('markdown'),'<div id="mdBox"><div id="mdTabs" class="switchset"><button id="mdOpen">'+tr('openMd')+'</button><button id="mdSave">'+tr('saveMd')+'</button></div><div id="mdContent"></div></div>');
 const box=$('#mdContent');
 function tab(save){pressed($('#mdOpen'),!save);pressed($('#mdSave'),save)}
 function open(){
  tab(false);
  box.innerHTML='<p>'+tr('openHint')+'</p><div class="fileline"><button class="soft" id="browse">'+icon('folder')+tr('browse')+'</button><span id="picked">'+tr('noFile')+'</span><input hidden type="file" accept=".md,.markdown,.txt,text/markdown,text/plain" id="mdFile"></div><textarea class="entry chartCode" aria-label="'+tr('mdBody')+'" id="mdBody" rows="7" autocapitalize="off" spellcheck="false" placeholder="## Chords&#10;&#10;| Am | F | C | G |&#10;| Am F | C G |"></textarea><div id="mdResult" role="status"></div><div class="actions"><button id="demoMd" class="plain">'+tr('tryExample')+'</button><button class="primary" id="applyMd" disabled>'+tr('load')+'</button></div>';
  const picker=$('#mdFile'),txt=$('#mdBody'),label=$('#picked'),result=$('#mdResult'),apply=$('#applyMd');
  let draft,origin='',job=0,rawSource;
  function validate(){
   draft=null;apply.disabled=true;result.classList.remove('error');
   try{
    draft=fromMarkdown(rawSource??txt.value,origin);
    result.textContent=[draft.role,draft.style+' '+variationName(draft),draft.meter,draft.bpm+' BPM',barCount(draft.seq.length),draft.shift?keyLabel(draft.shift):'',draft.range?'A–B '+draft.range.join('–'):''].filter(Boolean).join(' · ');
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
    if(file.size>maxChartBytes)throw Error(tr('fileSize'));
    const raw=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
    if(ticket!==job)return;
    rawSource=raw;txt.value=raw;validate()
   }catch(e){
    if(ticket!==job)return;
    result.textContent=file.size>maxChartBytes?e.message:tr('encoding');
    result.classList.add('error')
   }
  };
  on('#demoMd',()=>{
   job++;origin='';label.textContent='Slow Blues.md';rawSource=null;
   txt.value='---\ntitle: Slow Blues\nbpm: 80\nmeter: 4/4\nstyle: Blues\nvariation: Slow Blues\n---\n\n## Chords\n\n| Am | F | C | G |\n| Am | F | C | G |\n| Am F | C G | Am F | C G |\n\n## Notes\n\n'+tr('demoNote')+'\n';
   validate()
  });
  apply.onclick=()=>{
   if(!draft||apply.disabled)return;
   stop(true);historyBack=[];historyNext=[];state=draft;load();popup.close();
   toast(tr('loaded',state.pieceName,barCount(state.seq.length)))
  }
 }
 function save(){
  tab(true);
  box.innerHTML='<p>'+tr('saveHint')+'</p><label class="cap" for="mdTitle">'+tr('title')+'</label><input class="entry" id="mdTitle" maxlength="120"><div class="cap">'+tr('preview')+'</div><textarea aria-label="'+tr('output')+'" id="mdPreview" class="entry chartCode" rows="7" readonly></textarea><div id="mdResult" role="status"></div><div class="actions"><button id="saveFile" class="primary">'+icon('download')+tr('downloadMd')+'</button></div>';
  const name=$('#mdTitle'),output=$('#mdPreview'),result=$('#mdResult'),button=$('#saveFile');
  name.value=title;
  let doc='';
  function show(){
   result.classList.remove('error');button.disabled=true;
   try{
    if(!name.value.trim())throw Error(tr('needTitle'));
    doc=toMarkdown(state,name.value.trim());output.value=doc;button.disabled=false;
    result.textContent=barCount(state.seq.length)+' · '+state.meter+' · '+state.bpm+' BPM'
   }catch(e){result.classList.add('error');result.textContent=e.message;output.value=''}
  }
  name.oninput=show;show();
  button.onclick=()=>{
   if(!doc||button.disabled)return;
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([doc],{type:'text/markdown;charset=utf-8'}));
   a.href=url;a.download=(name.value.trim().replace(/\.md$/i,'').replace(/[\\/:*?"<>|]/g,'-')||'JamCorner')+'.md';
   document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   state.pieceName=name.value.trim();state.documentText=doc;cache();popup.close();toast(tr('downloaded',a.download))
  }
 }
 on('#mdOpen',open);on('#mdSave',save);open()
}
on('#markdown',fileDialog);
