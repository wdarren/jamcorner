'use strict';
// Chords in the file are always at concert pitch before applying transpose.
// The original document is retained locally. Only owned settings and chart rows change.
const maxChartBytes=512*1024;
const chartFields=['title','bpm','meter','style','variation','transpose','drums','bass','keys','volume','mute','solo','fill','movement','intensity','groove','humanize','swing','bpm_lock','loop','count_in','click','range'];
const flowNames=['Style','Root','Walking'],powerNames=['Soft','Standard','Strong'];
const yamlOptions={maxDepth:24,maxAliases:0};
function readHeader(text){
 if(!text.trim()||text.split("\n").every(l=>!l.trim()||l.trim().startsWith("#")))return {};
 let obj;
 try{obj=jsyaml.load(text,yamlOptions)??{}}catch(e){throw Error('YAML 設定有誤，請檢查縮排、冒號及重複的欄位。')}
 if(typeof obj!=='object'||Array.isArray(obj))throw Error('請用「欄位名稱: 值」設定 YAML。');
 return obj
}
function chartParts(source){
 if(typeof source!=='string'||new Blob([source]).size>maxChartBytes)throw Error('請選擇 512 KB 以內的 Markdown 文件。');
 const crlf=source.includes('\r\n'),bom=source.startsWith('\uFEFF');
 const lines=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
 let front='';
 if(lines[0].trim()==='---'){
  const to=lines.findIndex((x,i)=>i>0&&/^(---|\.\.\.)\s*$/.test(x));
  if(to<1)throw Error('YAML 設定缺少結尾的 ---。');
  front=lines.splice(0,to+1).slice(1,-1).join('\n')
 }
 const meta=readHeader(front);
 let start=-1,end=lines.length,fence='',title='';
 for(let i=0;i<lines.length;i++){
  const line=lines[i].trim(), marker=line.match(/^(\x60{3,}|~{3,})/);
  if(fence){if(line.startsWith(fence))fence='';continue}
  if(marker){fence=marker[1];continue}
  if(!title&&/^#\s/.test(line))title=line.slice(2).trim();
  if(/^#{1,6}\s+/.test(line)){
   if(start>=0&&end===lines.length)end=i;
   if(/^#{1,6}\s+(?:chords|和弦進行|和弦)\s*#*$/i.test(line)){
    if(start>=0)throw Error('請將和弦合併至同一個 ## Chords 段落。');
    start=i+1
   }
  }
 }
 const implicit=start===-1;
 if(implicit){
  start=lines.findIndex(x=>/^\s*[|｜]/.test(x));
  if(start<0||lines.slice(0,start).some(x=>x.trim()&&!/^#\s+/.test(x)))throw Error('找不到和弦。請在 ## Chords 下方寫入 | Am | F | C | G |。');
  end=lines.findIndex((x,i)=>i>start&&/^\s*#{1,6}\s+/.test(x));if(end<0)end=lines.length
 }
 const rows=[];
 let inside='';
 for(let i=start;i<end;i++){
  const l=lines[i].trim();
  if(!l||/^<!--.*-->$/.test(l))continue;
  if(/^(\x60{3,}|~{3,})/.test(l)){inside=inside?'':l[0];continue}
  if(/^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(l))continue;
  rows.push(i)
 }
 if(!rows.length)throw Error('Chords 段落沒有和弦。');
 return {front,meta,lines,rows,start,implicit,title,crlf,bom}
}
function fromMarkdown(text,filename=''){
 const {lines,rows,meta:m,title}=chartParts(text);
 const s=ensureRhythm(clone(initial));
 const fail=k=>{throw Error('請檢查 YAML 的 '+k+' 設定。')};
 function num(key,n,lo,hi){
  if(typeof n==='string'&&/^[+-]?\d+$/.test(n))n=Number(n);
  if(!Number.isInteger(n)||n<lo||n>hi)fail(key);return n
 }
 function option(k,list,def){
  if(m[k]==null)return def;
  const found=list.findIndex(x=>String(x).toLowerCase()===String(m[k]).trim().toLowerCase());
  if(found===-1)fail(k+'（'+list.join('、')+'）');return found
 }
 function flag(key,v){if(typeof v!=='boolean')fail(key);return v}
 s.style=Object.keys(variations)[option('style',Object.keys(variations),0)];
 s.variant=option('variation',variations[s.style],0);
 s.meter=Object.keys(meters)[option('meter',Object.keys(meters),2)];
 s.bpm=num('bpm',m.bpm??defaults[s.style],40,220);
 s.shift=num('transpose',m.transpose??0,-11,11);
 s.tones=['drums','bass','keys'].map((k,i)=>option(k,toneNames[i],0));
 s.fill=[0,4,8,12][option('fill',[0,4,8,12],0)];
 s.power=option('intensity',powerNames,1);
 s.movement=option('movement',flowNames,0);
 s.complexity=option('groove',complexities,1);
 s.humanize=option('humanize',humanModes,1);
 s.swing=m.swing==null||/^auto$/i.test(String(m.swing))?null:num('swing',m.swing,50,75);
 for(const [k,f] of [['bpm_lock','lockBpm'],['loop','loop'],['count_in','count'],['click','click']])if(m[k]!=null)s[f]=flag(k,m[k]);
 for(const [k,f] of [['volume','vol'],['mute','mute']])if(m[k]!=null){
  if(!Array.isArray(m[k])||m[k].length!==3)fail(k);
  s[f]=m[k].map(v=>k==='volume'?num(k,v,0,100):flag(k,v))
 }
 s.solo=option('solo',['Off',...instruments],0)-1;
 const N=pulses(s),seq=[];
 for(const row of rows){
  const raw=lines[row].trim().replaceAll('｜','|');
  try{
   if(!raw.includes('|'))seq.push(...readBars(raw,N));
   else for(const cell of raw.split('|').map(x=>x.trim()).filter(Boolean)){
    let bits;
    if(cell.startsWith('[')&&cell.endsWith(']'))bits=cell.slice(1,-1).trim().split(/\s+/);
    else{
     bits=cell.split(/[\s:]+/);
     if(bits.length===2&&N>2&&!bits.includes('.')&&!cell.includes(':'))bits.splice(1,0,...Array(Math.ceil(N/2)-1).fill('.'));
    }
    const bar=canonical(bits);
    if(!bar||bits.length>N)throw Error();
    seq.push(bar)
   }
  }catch{throw Error('請檢查第 '+(seq.length+1)+' 小節的和弦或拍數。'+s.meter+' 每小節最多 '+N+' 拍。')}
  if(seq.length>64)throw Error('最多支援 64 小節，請縮短和弦進行。')
 }
 if(!seq.length)throw Error('請至少輸入 1 小節。');
 s.range=null;
 if(m.range!=null){
  if(!Array.isArray(m.range)||m.range.length!==2)fail('range');
  const a=num('range',m.range[0],1,seq.length);
  s.range=[a,num('range',m.range[1],a,seq.length)]
 }
 s.home=seq;s.seq=seq.map(b=>transposeBar(b,s.shift));
 s.pieceName=String(m.title||title||filename.replace(/\.md$/i,'')||'JamCorner').slice(0,120);
 if(typeof m.title==='object'&&m.title!==null)fail('title');
 s.documentText=text;
 return s
}
function headerValues(s,title){
 return {title,bpm:s.bpm,meter:s.meter,style:s.style,variation:variationName(s),transpose:s.shift,
  drums:toneNames[0][s.tones[0]],bass:toneNames[1][s.tones[1]],keys:toneNames[2][s.tones[2]],
  volume:s.vol,mute:s.mute,solo:instruments[s.solo]||'Off',fill:s.fill,movement:flowNames[s.movement],
  intensity:powerNames[s.power],groove:complexities[s.complexity],humanize:humanModes[s.humanize],
  swing:s.swing??'auto',bpm_lock:s.lockBpm,loop:s.loop,count_in:s.count,click:s.click,range:s.range}
}
function writeHeader(front,meta,settings){
 // Replace only known top-level properties. The original spelling, comments and
 // indentation of user-defined fields (including nested Obsidian properties) survive.
 const lines=front?front.split('\n'):[],used=new Set(),result=[];
 for(let i=0;i<lines.length;i++){
  const m=lines[i].match(/^([a-z_]+)[ \t]*:(?:\s|$)/);
  if(!m||!chartFields.includes(m[1])){result.push(lines[i]);continue}
  const k=m[1];used.add(k);
  if(JSON.stringify(meta[k])===JSON.stringify(settings[k])){result.push(lines[i]);continue}
  const comment=lines[i].match(/(?:^|\s)(#[^"']*)$/);
  result.push(k+': '+JSON.stringify(settings[k])+(comment?'  '+comment[1]:''));
  while(i+1<lines.length&&/^(?:\s+|-\s)/.test(lines[i+1])&&!/^\s*#/.test(lines[i+1]))i++
 }
 for(const key of chartFields)if(!used.has(key))result.push(key+': '+JSON.stringify(settings[key]));
 const newText=result.join('\n'),check=readHeader(newText);
 for(const [k,v] of Object.entries({...meta,...settings}))if(JSON.stringify(check[k])!==JSON.stringify(v))
  throw Error('無法完整保留 YAML 的 '+k+' 欄位。請使用每行一個欄位的格式。');
 return newText
}
function chartRow(bar,N){
 const a=bar.split(':');
 if(a.length===1)return a[0];
 if(a.filter(x=>x!=='.').length===2&&a.length-1===Math.ceil(N/2))return a[0]+' '+a.at(-1);
 return '['+a.join(' ')+']'
}
function toMarkdown(s,title){
 const src=s.documentText||'## Chords\n\n| Am |\n\n## Notes\n\n';
 const {lines,front,meta,rows,crlf,bom,implicit,start}=chartParts(src);
 const header=writeHeader(front,meta,headerValues(s,title));
 const values=s.home.map(b=>chartRow(b,pulses(s))), fresh=[];
 while(values.length)fresh.push('| '+values.splice(0,4).join(' | ')+' |');
 for(let i=rows.length-1;i>=0;i--){
  const at=rows[i];
  if(i===rows.length-1)lines.splice(at,1,...fresh.slice(i));
  else if(i<fresh.length)lines[at]=fresh[i];
  else lines.splice(at,1)
 }
 if(implicit)lines.splice(start,0,'## Chords','');
 let out='---\n'+header+'\n---\n'+(s.documentText?'':'\n')+lines.join('\n');
 if(crlf)out=out.replaceAll('\n','\r\n');
 if(bom)out='\uFEFF'+out;
 const replay=fromMarkdown(out);
 if(JSON.stringify(replay.home)!==JSON.stringify(s.home))throw Error('請確認 ## Chords 中只包含和弦進行。');
 return out
}
