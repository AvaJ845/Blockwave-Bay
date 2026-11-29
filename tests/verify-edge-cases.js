const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body>'+fs.readFileSync('inst.html','utf8')+'</body></html>';
const T=fs.readFileSync('../npm3/package/build/three.min.js','utf8');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
async function pg(o){const c=await b.newContext(o);const p=await c.newPage();const e=[];p.on('pageerror',x=>e.push(x.message));
 await p.route(/cdnjs/,r=>r.fulfill({body:T,contentType:'application/javascript'}));await p.route(/fonts\.g/,r=>r.abort());await p.route('http://game.test/**',r=>r.fulfill({body:HTML,contentType:'text/html'}));return{p,e}}
// bad save injected before scripts run
let {p,e}=await pg({});await p.addInitScript(()=>localStorage.setItem('blockwave_v1',JSON.stringify({cash:5,blocks:[[1,0,1]]})));await p.goto('http://game.test/');await new Promise(r=>setTimeout(r,3000));
console.log('L1_bad_save',JSON.stringify({errors:e.slice(0,2),playReady:await p.evaluate(()=>!document.querySelector('#play').disabled)}));
// real touch at screen edge via CDP
let m=await pg({...devices['iPhone 14']});await m.p.goto('http://game.test/');await m.p.waitForSelector('#play:not([disabled])');await m.p.tap('#play');await new Promise(r=>setTimeout(r,1000));
const cdp=await m.p.context().newCDPSession(m.p);
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:3,y:600}]});await new Promise(r=>setTimeout(r,150));
const a=await m.p.evaluate(()=>__g.joy.active);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
console.log('T9_edge_touch_x3_grabs_joystick',a);
await b.close()})();
