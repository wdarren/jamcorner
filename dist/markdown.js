'use strict';
// Chords in the file are always at concert pitch before applying transpose.
// The original document is retained locally. Only owned settings and chart rows change.
const maxChartBytes=512*1024;
const chartFields=['title','bpm','meter','style','variation','transpose','play_as','drums','bass','keys','guitar','volume','mute','solo','fill','movement','intensity','groove','humanize','swing','bpm_lock','loop','count_in','click','range','jam_variation','jam_pocket','jam_room'];
const pocketNames=['On beat','Push','Lay back'],roomNames=['Dry','Studio','Club'];
const flowNames=['Style','Root','Walking'],powerNames=['Soft','Standard','Strong'];
const yamlOptions={maxDepth:24,maxAliases:0};
function readHeader(text){
 if(!text.trim()||text.split("\n").every(l=>!l.trim()||l.trim().startsWith("#")))return {};
 let obj;
 try{obj=jsyaml.load(text,yamlOptions)??{}}catch(e){throw Error(tr('badYaml'))}
 if(typeof obj!=='object'||Array.isArray(obj))throw Error(tr('yamlFormat'));
 return obj
}
function chartParts(source){
 if(typeof source!=='string'||new Blob([source]).size>maxChartBytes)throw Error(tr('mdSize'));
 const crlf=source.includes('\r\n'),bom=source.startsWith('\uFEFF');
 const lines=source.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').split('\n');
 let front='';
 if(lines[0].trim()==='---'){
  const to=lines.findIndex((x,i)=>i>0&&/^(---|\.\.\.)\s*$/.test(x));
  if(to<1)throw Error(tr('yamlEnd'));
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
    if(start>=0)throw Error(tr('singleSection'));
    start=i+1
   }
  }
 }
 const implicit=start===-1;
 if(implicit){
  start=lines.findIndex(x=>/^\s*[|｜]/.test(x));
  if(start<0||lines.slice(0,start).some(x=>x.trim()&&!/^#\s+/.test(x)))throw Error(tr('missing'));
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
 if(!rows.length)throw Error(tr('empty'));
 return {front,meta,lines,rows,start,implicit,title,crlf,bom}
}
function fromMarkdown(text,filename=''){
 const {lines,rows,meta:m,title}=chartParts(text);
 const s=ensureRhythm(clone(initial));
 const fail=k=>{throw Error(tr('badField',k))};
 function num(key,n,lo,hi){
  if(typeof n==='string'&&/^[+-]?\d+$/.test(n))n=Number(n);
  if(!Number.isInteger(n)||n<lo||n>hi)fail(key);return n
 }
 function option(k,list,def){
  if(m[k]==null)return def;
  const found=list.findIndex(x=>String(x).toLowerCase()===String(m[k]).trim().toLowerCase());
  if(found===-1)fail(tr('allowed',k,list.join(tr('optionSeparator'))));return found
 }
 function flag(key,v){if(typeof v!=='boolean')fail(key);return v}
 s.style=Object.keys(variations)[option('style',Object.keys(variations),0)];
 s.variant=option('variation',variations[s.style],0);
 s.meter=Object.keys(meters)[option('meter',Object.keys(meters),2)];
 s.bpm=num('bpm',m.bpm??defaults[s.style],40,220);
 s.shift=num('transpose',m.transpose??0,-11,11);
 s.role=['Guitar','Bass'][option('play_as',['Guitar','Bass'],0)];
 Object.assign(s,defaultMix(s.role));
 s.tones=['drums','bass','keys','guitar'].map((k,i)=>option(k,toneNames[i],s.tones[i]));
 s.fill=[0,4,8,12][option('fill',[0,4,8,12],0)];
 s.power=option('intensity',powerNames,1);
 s.movement=option('movement',flowNames,0);
 s.complexity=option('groove',complexities,1);
 s.humanize=option('humanize',humanModes,1);
 s.evolve=m.jam_variation==null?false:flag('jam_variation',m.jam_variation);
 s.pocket=option('jam_pocket',pocketNames,0);
 s.space=option('jam_room',roomNames,1);
 s.swing=m.swing==null||/^auto$/i.test(String(m.swing))?null:num('swing',m.swing,50,75);
 for(const [k,f] of [['bpm_lock','lockBpm'],['loop','loop'],['count_in','count'],['click','click']])if(m[k]!=null)s[f]=flag(k,m[k]);
 for(const [k,f] of [['volume','vol'],['mute','mute']])if(m[k]!=null){
  if(!Array.isArray(m[k])||![3,4].includes(m[k].length))fail(k);
  m[k].forEach((v,i)=>s[f][i]=k==='volume'?num(k,v,0,100):flag(k,v))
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
  }catch{throw Error(tr('barError',seq.length+1,s.meter,N))}
  if(seq.length>64)throw Error(tr('tooMany'))
 }
 if(!seq.length)throw Error(tr('tooFew'));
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
 return {title,play_as:s.role,guitar:toneNames[3][s.tones[3]],bpm:s.bpm,meter:s.meter,style:s.style,variation:variationName(s),transpose:s.shift,
  drums:toneNames[0][s.tones[0]],bass:toneNames[1][s.tones[1]],keys:toneNames[2][s.tones[2]],
  volume:s.vol,mute:s.mute,solo:instruments[s.solo]||'Off',fill:s.fill,movement:flowNames[s.movement],
  intensity:powerNames[s.power],groove:complexities[s.complexity],humanize:humanModes[s.humanize],
  swing:s.swing??'auto',bpm_lock:s.lockBpm,loop:s.loop,count_in:s.count,click:s.click,range:s.range,
  jam_variation:s.evolve===true,jam_pocket:pocketNames[s.pocket??0],jam_room:roomNames[s.space??1]}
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
  throw Error(tr('yamlKeep',k));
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
 if(JSON.stringify(replay.home)!==JSON.stringify(s.home))throw Error(tr('onlyChords'));
 return out
}
