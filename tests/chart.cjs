const fs=require("fs"), assert=require('node:assert/strict'),yaml=require(process.cwd()+'/js-yaml.js');
const get=k=>fs.readFileSync(k+'.js','utf8');
const body=['i18n','music','arrange','score','feel','markdown'].map(get).join('\n')+'\n'+get('ui').split('\n').filter(l=>l.startsWith('const initial=')||l.startsWith('const clone=')).join('\n');
const run=()=>{
 const example='---\ntitle: Slow Blues\nbpm: 80\nmeter: 4/4\nstyle: Blues\nvariation: Slow Blues\ntags:\n  - guitar\n  - Jazz\nextra:\n  x: 75\n---\n\n## Chords\n\n| Am | F | C | G |\n| Am | F | C | G |\n| Am F | C G | Am F | C G |\n\n## Notes\n\n練習 Am Pentatonic\n[[song]]\n| not | a chord |\n';
 const s=fromMarkdown(example);
 assert.equal(s.seq.length,12);assert.equal(s.seq[8],'Am:.:F');assert.equal(s.variant,1);
 assert.deepEqual(fromMarkdown('| Am F | C G |').seq,['Am:.:F','C:.:G']);
 const d=toMarkdown(s,'Practice 01');assert(d.includes('extra:\n  x: 75\n'));assert(d.endsWith(example.slice(example.indexOf('## Notes'))));
 let count=0;
 for(const style of Object.keys(variations))for(const [variant,v] of variations[style].entries())for(const meter of Object.keys(meters)){
 const n=meters[meter].beats;
 const home=['Am','F/A','C#maj7','G7','Am:F', ['A','Bm','C7','Bb','Em7'].slice(0,n).join(':'),['C',...Array(n-2).fill('.'),'D'].join(':')];
 Object.assign(s,{style,variant,meter,home,shift:2,seq:home.map(b=>transposeBar(b,2)),vol:[28,44,99,50],tones:[3,4,1,0],mute:[true,false,true,false],solo:-1,lockBpm:false,loop:true,count:true,click:true,fill:4,power:2,range:[2,3],complexity:2,humanize:0,swing:62,movement:2,evolve:true,pocket:2,space:2});
 const text=toMarkdown(s,'Special # track: A ♯'), out=fromMarkdown(text);
 for(const k of ['seq','shift','home','bpm','style','variant','meter','range','vol','tones','mute','solo','loop','lockBpm','click','count','power','fill','movement','complexity','humanize','swing','evolve','pocket','space'])assert.deepEqual(out[k],s[k],k+' '+style+' '+meter);
 assert.equal(toMarkdown(out,out.pieceName),text); count++
 }
 for(const bad of ['# song\n## Verse\n| Am |','## Chords\n| Am Foob |','| Am |'.repeat(65),'## Chords\n','---\nbpm: 999\n---\n| Am |','---\nmeter: 6/8\n---\n| Am F C |','---\ntitle: &s foo\ntag: *s\n---\n| Am |']) assert.throws(()=>fromMarkdown(bad));
 const mixed=fromMarkdown('## Chords\n| Am F | [G D] | [Bm . . G] | D |\n| A |');assert.deepEqual(mixed.home,['Am:.:F','G:D','Bm:.:.:G','D','A']);
 const df=toMarkdown(normaliseKey(ensureRhythm(clone(initial))),'JamCorner');assert.deepEqual(fromMarkdown(df).seq,initial.seq);
 console.log('PASS',count,'round trips, 12 bar song, Markdown properties, mixed beats, transposition and invalid input.');
};
new Function('grooves','assert','jsyaml',body+'\n;('+run+')()')({},assert,yaml)
