// Optional end-to-end checks. Use an installed Playwright and browser.
'use strict';
const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict');
const dist=path.join(__dirname,'..','dist');
const types={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',png:'image/png',ttf:'font/ttf',mp3:'audio/mpeg'};
const server=http.createServer((req,res)=>{
 const file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 const type=types[file.split('.').pop()];
 if(!type||! /^(brand\/)?[\w.-]+$/.test(file)||!fs.existsSync(path.join(dist,file))){
  res.writeHead(404).end();return
 }
 res.setHeader('Content-Type',type);
 fs.createReadStream(path.join(dist,file)).pipe(res);
});
async function run(){
 const engine=process.env.BROWSER==='webkit'?webkit:chromium;
 const browser=await engine.launch({executablePath:process.env.BROWSER_PATH||undefined});
 const url='http://127.0.0.1:'+server.address().port;
 try{
  const p=await browser.newPage({locale:'zh-TW',viewport:{width:768,height:1024},hasTouch:true});
  const errors=[],js=[];
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  p.on('request',r=>{const path=new URL(r.url()).pathname;if(path.endsWith('.js'))js.push(path)});
  await p.goto(url);await p.waitForSelector('body.ready');
  assert.equal(await p.title().then(t=>t.includes('1.5')),true);
  assert(!js.some(x=>/tones|guitar-|percussion/.test(x)));
  await p.click('#bandSettings summary');
  await p.click('#evolve button:nth-child(2)');await p.click('#space button:last-child');
  await p.click('#pocket button:last-child');
  await p.reload();await p.waitForSelector('body.ready');
  assert.match(await p.innerText('#bandSummary'),/變奏.*落拍.*小舞台/);
  if(!await p.locator('details#bandSettings').evaluate(e=>e.open))await p.click('#bandSettings summary');
  for(const lang of ['zh-Hant','en']){
   if(lang==='en')await p.click('#language');
   for(const [width,height] of [[375,812],[768,1024],[1024,768],[1366,860]]){
    await p.setViewportSize({width,height});
    const issues=await p.evaluate(()=>{
     const els=Array.from(document.querySelectorAll('#bandSettings button,#bandSummary'));
     return [document.documentElement.scrollWidth>innerWidth+1,...els.map(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>innerWidth)].filter(Boolean).length
    });
    assert.equal(issues,0,lang+' '+width+' overflow');
    if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,lang+width+'.png'),fullPage:true})
   }
  }
  assert.match(await p.innerText('#bandSummary'),/Vary.*Lay back.*Club/);
  console.log('PASS layouts, language, persisted settings, deferred assets');
  await p.click('#markdown');
  await p.fill('#mdBody','---\nbpm: 160\nstyle: Funk\nplay_as: Bass\nkeys: Rhodes\nguitar: Clean Electric\n---\n| D9 |');
  await p.click('#applyMd');
  assert.match(await p.innerText('#bandSummary'),/Fixed.*On beat.*Studio/);
  await p.click('#evolve button:nth-child(2)');
  await p.click('#play');
  await p.waitForFunction(()=>typeof cur!=='undefined'&&cur?.timer&&cur.hasPeak);
  await p.waitForFunction(()=>cur&&cur.index>=4);
  assert(js.includes('/tones.js')&&js.includes('/guitar-electric.js'));
  assert(!js.includes('/guitar-acoustic.js'));
  await p.locator('.tone').nth(3).selectOption('3');
  await p.waitForFunction(()=>cur?.settings.tones[3]===3&&cur.hasPeak);
  await p.click('#play');
  assert(js.includes('/guitar-acoustic.js'));
  console.log('PASS live audio, changing loops, on-demand instrument switch');
  const download=p.waitForEvent('download');
  await p.click('#download');
  const result=await download,bytes=fs.readFileSync(await result.path());
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.readUInt32LE(40),32000*1.5*4);
  assert(bytes.includes('JamCorner Studio'));
  await p.click('#audioSettings');await p.click('#standard');await p.click('#listen');
  await p.waitForFunction(()=>document.getElementById('nativeTrack').currentTime>.2);
  await p.click('#play');
  assert.equal(await p.locator('#nativeTrack').evaluate(e=>e.paused),true);
  console.log('PASS WAV download, compatibility playback and pause');
  // A failed request must be retriable. A stopped request must not start
  // playback when its last instrument arrives.
  await p.click('#audioSettings');await p.click('#live');await p.click('#close');
  await p.reload();await p.waitForSelector('body.ready');
  let tries=0,finish;
  const gate=new Promise(resolve=>{finish=resolve});
  await p.route('**/tones.js*',async route=>{
   if(++tries===1)return route.abort();
   await gate;await route.continue()
  });
  await p.click('#play');
  await p.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Could not load'));
  await p.click('#play');
  await p.waitForFunction(()=>document.querySelector('#play').getAttribute('aria-busy')==='true');
  await p.click('#play');finish();
  await p.waitForFunction(()=>typeof bankRequests!=='undefined'&&bankRequests.size===0);
  assert.equal(await p.evaluate(()=>playing||starting),false);
  assert.equal(tries,2);
  await p.click('#play');
  await p.waitForFunction(()=>cur?.hasPeak);
  await p.click('#play');
  assert.deepEqual(errors,[]);
  console.log('PASS failed bank, retry, cancelled start and replay');
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()));
