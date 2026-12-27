'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = path => fs.readFileSync(path, 'utf8');
const html = read('index.html');
const ui = read('ui.js');
const definitions = ui.split('\n').filter(line => /^const (initial|clone)=/.test(line));
const source = ['i18n', 'guide', 'music', 'arrange', 'score', 'feel', 'markdown']
  .map(name => read(name + '.js')).concat(definitions).join('\n');
const saved = new Map();
const storage = {
  getItem: key => saved.get(key),
  setItem: (key, value) => saved.set(key, value)
};
function boot(locale, localStorage = storage) {
  const context = vm.createContext({
    localStorage, navigator: {language: locale}, Blob, grooves: {},
    jsyaml: require(process.cwd() + '/js-yaml.js')
  });
  return vm.runInContext(source + `
    ;({ messages, tr, barCount, stepCount, practiceGuide, switchLanguage, fromMarkdown,
        toMarkdown, readBars, current: () => language })
  `, context);
}

for (const locale of ['zh-TW', 'zh-Hant-HK', 'zh-CN', 'zh']) assert.equal(boot(locale).current(), 'zh-Hant');
for (const locale of ['en-GB', 'fr', 'ja-JP', undefined]) assert.equal(boot(locale).current(), 'en');
const app = boot('en-US');
const slots = text => text.match(/\{\d+\}/g)?.sort() ?? [];
for (const [key, pair] of Object.entries(app.messages)) {
  assert.equal(pair.length, 2, key);
  assert(pair.every(value => value.trim()), key);
  assert.deepEqual(slots(pair[0]), slots(pair[1]), key);
}
for (const [,bindings] of html.matchAll(/data-i18n="([^"]+)"/g)) {
  for (const item of bindings.split(' ')) assert(Object.hasOwn(app.messages, item.split('=')[1]), item);
}
for (const file of ['ui.js', 'player.js', 'score.js', 'markdown.js']) {
  for (const [,key] of read(file).matchAll(/\btr\('([^']+)'/g)) assert(Object.hasOwn(app.messages, key), key);
}
assert.equal(app.barCount(1), '1 bar');
assert.equal(app.barCount(2), '2 bars');
assert.equal(app.stepCount(-1), '-1 semitone');
assert.equal(app.stepCount(3), '+3 semitones');
assert.equal(app.tr('loaded', '練習 $& {1}', '2 bars'), 'Loaded 練習 $& {1} · 2 bars');
assert.match(app.practiceGuide(), /Samples and licenses/);
assert.match(app.practiceGuide(), /Guitar and bass backing/);
assert.throws(() => app.readBars('Am X', 4), /bar 2/);
const bad = '---\nbpm: 300\n---\n| Am |';
assert.throws(() => app.fromMarkdown(bad), /Check the YAML setting for bpm/);
const chart = '---\ntitle: 夜曲\ntranspose: 2\n---\n## 和弦進行\n| Am F | C G |\n## Notes\n移調 · Do not translate\n';
const english = app.toMarkdown(app.fromMarkdown(chart), '夜曲');
assert.equal(app.switchLanguage(), true);
assert.equal(boot('en-US').current(), 'zh-Hant');
assert.equal(app.barCount(2), '2 小節');
assert.match(app.practiceGuide(), /音源與授權/);
assert.match(app.practiceGuide(), /吉他與貝斯伴奏/);
assert.throws(() => app.readBars('Am X', 4), /第 2 小節/);
assert.throws(() => app.fromMarkdown(bad), /請檢查 YAML 的 bpm/);
assert.equal(app.toMarkdown(app.fromMarkdown(english), '夜曲'), english);
assert(english.endsWith('移調 · Do not translate\n'));
assert.equal(app.switchLanguage(), true);
assert.equal(boot('zh-TW').current(), 'en');
saved.set('jamcorner.language', 'unsupported');
assert.equal(boot('zh-HK').current(), 'zh-Hant');
const blocked = boot('en', {getItem() {throw Error()}, setItem() {throw Error()}});
assert.equal(blocked.switchLanguage(), false);
assert.equal(blocked.current(), 'zh-Hant');

for (const file of ['../README.md','../README.zh-TW.md']) {
  const doc = read(file);
  assert(doc.includes('https://jamcorner.logicresonance.com/'));
  assert(!doc.includes('chatgpt.site'));
  for (const [,target] of doc.matchAll(/\]\((?!https?:)([^)]+)\)/g)) assert(fs.existsSync('../' + target),target);
}
console.log('PASS bilingual labels, language preference, help, validation, cross-language charts and README links');
