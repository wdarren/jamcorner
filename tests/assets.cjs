'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const get = f => fs.readFileSync(f, 'utf8');
const html = get('index.html');
const version = get('../VERSION').trim();
for (const text of [html, get('i18n.js'), get('../README.zh-TW.md'), get('credits.txt'), get('../README.md')]) assert(text.includes('JamCorner '+version));
for (const [,src] of (html + get('guide.js') + get('ui.js') + get('style.css')).matchAll(/(?:src="|href="|url\()([\w.-]+(?:\/[\w.-]+)*\.[a-z0-9]+)(?:[?"]|\))/g)) {
  assert(fs.statSync(src).size > 0,src);
}
const files = [...html.matchAll(/<script src="([\w.-]+\.js)/g)].map(m=>m[1]);
files.push('tones.js','percussion.js','guitar-electric.js','guitar-acoustic.js');
const body = files.filter(n=>!['js-yaml.js','ui.js'].includes(n)).map(get).join('\n')+'\n'+get('ui.js').split('\n').filter(l=>/^const (initial|clone)=/.test(l)).join('\n');
for (const lang of ['','.zh-TW']) {
  const guide = get('../docs/guide'+lang+'.md');
  for(const [,target] of guide.matchAll(/\]\((?!https?:)([^)]+)\)/g)) assert(fs.existsSync('../docs/'+target),target);
}
const test = async (doc, pocket, funk) => {
  const take=fromMarkdown(funk);
  assert.deepEqual(take.seq,['Am7','D9','Fmaj7:.:E7','Am7']);
  assert(take.evolve&&take.space===1&&take.pocket===0);

  const bass = fromMarkdown(pocket);
  assert.equal(bass.role, 'Bass');
  assert.equal(bass.seq[6], 'Fmaj7:.:E7');
  assert.equal(activeLevel(bass,1),0);
  assert(activeLevel(bass,3)>0);
  assert.equal(instrumentTone(bass,3),4);
  const state = fromMarkdown(doc);
  assert.equal(state.seq.length,12);
  assert.equal(state.seq[8],'Am:.:F');
  const clip = await exportWav({...state,seq:['Am'],home:['Am']});
  const data = Buffer.from(await clip.arrayBuffer());
  assert.equal(data.toString('ascii',0,4),'RIFF');
  assert.equal(data.length,data.readUInt32LE(4)+8);
  assert(data.includes('JamCorner Studio'));
  assert(data.includes('Glen MacArthur'));
  assert(data.includes('Google LLC'));
  assert(data.includes('Karoryfer electric guitar'));
  console.log('PASS site assets, published example and WAV attribution');
};
new Function('document','assert','jsyaml','$','doc','pocket','funk',body+'\nreturn ('+test.toString()+')(doc,pocket,funk)')({getElementById:()=>({})},assert,require(process.cwd()+'/js-yaml.js'),()=>({}),get('../examples/slow-blues.md'),get('../examples/bass-pocket.md'),get('../examples/funk-pocket.md')).catch(e=>{console.error(e);process.exitCode=1});
