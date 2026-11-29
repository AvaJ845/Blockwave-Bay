const {chromium,devices}=require('playwright');const fs=require('fs');
const HTML='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>'+fs.readFileSync('inst.html','utf8')+'</body></html>';
const THREE_JS=fs.readFileSync('../npm3/package/build/three.min.js','utf8');
const R={};const log=(k,v)=>{R[k]=v;console.log(k,JSON.stringify(v))};
async function open(b,ctxOpts,preSave){const ctx=await b.newContext(ctxOpts);const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.route(/cdnjs/,r=>r.fulfill({body:THREE_JS,contentType:'application/javascript'}));await p.route(/fonts\.g/,r=>r.abort());
 await p.route('http://game.test/**',r=>r.fulfill({body:HTML,contentType:'text/html'}));
 if(preSave){await p.goto('http://game.test/');await p.evaluate(s=>localStorage.setItem('blockwave_v1',s),preSave);}
 await p.goto('http://game.test/');return {ctx,p,errs}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// ---------- desktop gameplay tests
let {p,errs}=await open(b,{viewport:{width:1100,height:700}});
await p.waitForSelector('#play:not([disabled])',{timeout:20000});await wait(1500);
log('T3a_drawcalls_title',await p.evaluate(()=>__g.renderer.info.render.calls));
await p.click('#play');await wait(1500);
log('T3b_drawcalls_street',await p.evaluate(()=>__g.renderer.info.render.calls));
// T1 busted in car
log('T1_busted_in_car',await p.evaluate(async()=>{const g=__g,c=g.cars.find(c=>c.name==='Sunbird');g.player.x=c.x+2;g.player.z=c.z;g.toggleCar();const inBefore=!!g.player.car;
  g.busted();await new Promise(r=>setTimeout(r,3600));const P=g.player;return{inCarBefore:inBefore,inCarAfter:!!P.car,carMode:P.car&&P.car.mode,distToPoliceSpawn:Math.round(Math.hypot(P.x-g.SPOT.police.x,P.z-g.SPOT.police.z)),speedHidden:document.querySelector('#speed').hidden}}));
await p.reload();await p.waitForSelector('#play:not([disabled])');await p.click('#play');await wait(800);
// T4 top speeds
log('T4_player_topspeed',await p.evaluate(async()=>{const g=__g,c=g.cars.find(c=>c.name==='Sunbird');g.player.x=c.x+2;g.player.z=c.z;g.toggleCar();
  // put car on long straight road x=0 lane heading +z, clear blocks
  c.x=-3;c.z=10;c.h=0;let mx=0;const k=new KeyboardEvent('keydown',{code:'KeyW'});dispatchEvent(k);
  for(let i=0;i<40;i++){await new Promise(r=>setTimeout(r,150));mx=Math.max(mx,c.speed);c.x=-3;if(c.z>300)c.z=10}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}));return +mx.toFixed(1)}));
log('T4_police_topspeed_5stars',await p.evaluate(async()=>{const g=__g;g.stars=5;let mx=0;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,150));g.stars=5;for(const c of g.cars)if(c.mode==='police')mx=Math.max(mx,c.speed)}return +mx.toFixed(1)}));
await p.reload();await p.waitForSelector('#play:not([disabled])');await p.click('#play');await wait(800);
// T5 steal civilian car
log('T5_steal_civilian',await p.evaluate(async()=>{const g=__g,c=g.cars.find(c=>c.mode==='traffic');const before=g.stars;g.player.x=c.x+1.5;g.player.z=c.z;g.player.y=0;c.speed=0;g.toggleCar();await new Promise(r=>setTimeout(r,200));return{stole:g.player.car===c,starsBefore:before,starsAfter:g.stars}}));
await p.reload();await p.waitForSelector('#play:not([disabled])');await p.click('#play');await wait(800);
// T6 heist
log('T6_heist',await p.evaluate(async()=>{const g=__g,P=g.player,S=g.SPOT;const cash0=g.cash;P.x=S.bank.x;P.z=S.bank.z;const t0=performance.now();
  let started=false;for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,100));P.x=S.bank.x;P.z=S.bank.z;if(g.mission)started=true;if(g.mission&&g.mission.stage==='escape')break}
  const crackSec=((performance.now()-t0)/1000).toFixed(1),starsAtCrack=g.stars,dist=Math.round(Math.hypot(S.bank.x-S.garage.x,S.bank.z-S.garage.z));
  P.x=S.garage.x;P.z=S.garage.z;await new Promise(r=>setTimeout(r,400));return{autoStartedOnWalkIn:started,crackSec,starsAtCrack,bankToGarage_m:dist,payout:g.cash-cash0,starsAfter:g.stars,cooldown_s:Math.round(g.heistCd)}}));
// T7 cash sinks (static)
const src=fs.readFileSync('inst.html','utf8');log('T7_cash_spend_sites',(src.match(/cash-=|cash=Math.max\(0,cash-/g)||[]).length);
log('desktop_page_errors',errs);
// T-lesser: bad save
let s2=await open(b,{viewport:{width:900,height:600}},JSON.stringify({cash:5,blocks:[[1,0,1]]}));await wait(2500);
log('L1_bad_save_errors',s2.errs.slice(0,2));
// ---------- mobile landscape
const land={viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,userAgent:devices['iPhone 14'].userAgent};
let m=await open(b,land);await m.p.waitForSelector('#play:not([disabled])');await m.p.tap('#play');await wait(1500);
await m.p.screenshot({path:'land.png'});
log('T2_landscape_overlaps',await m.p.evaluate(()=>{const ids=['#map','#cash','#stars','#mute','#clock','#pal','#bBreak','#bPlace','#bCar','#bJump','#obj','#joy'];const r={};ids.forEach(i=>{const e=document.querySelector(i);if(e&&!e.hidden){const b=e.getBoundingClientRect();r[i]=b}});
  const out=[];const k=Object.keys(r);for(let a=0;a<k.length;a++)for(let c=a+1;c<k.length;c++){const A=r[k[a]],B=r[k[c]];if(A.left<B.right&&A.right>B.left&&A.top<B.bottom&&A.bottom>B.top)out.push(k[a]+'×'+k[c])}return out}));
log('T8_small_targets',await m.p.evaluate(()=>[...document.querySelectorAll('#pal button,#mute,.btn')].filter(e=>!e.hidden).map(e=>{const b=e.getBoundingClientRect();return [e.id||e.title,Math.round(b.width)+'x'+Math.round(b.height)]}).filter(x=>{const [w,h]=x[1].split('x').map(Number);return w<44||h<44})));
log('T10_font_px',await m.p.evaluate(()=>['.btn','#clock','#speed small','#obj .s','#hint'].map(s=>{const e=document.querySelector(s);return [s,e?getComputedStyle(e).fontSize:null]})));
// ---------- mobile portrait edge swipe
let q=await open(b,{...devices['iPhone 14']});await q.p.waitForSelector('#play:not([disabled])');await q.p.tap('#play');await wait(1200);
await q.p.screenshot({path:'portrait.png'});
log('T9_edge_touch_grabs_joystick',await q.p.evaluate(()=>{const c=document.querySelector('#game');c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,clientX:3,clientY:600,pointerType:'touch',bubbles:true}));const a=__g.joy.active;c.dispatchEvent(new PointerEvent('pointerup',{pointerId:7,pointerType:'touch',bubbles:true}));return a}));
log('T10b_portrait_toast_overlaps',await q.p.evaluate(()=>{const t=document.querySelector('#toast .b').getBoundingClientRect();return ['#stars','#clock','#mute','#obj','#map'].filter(s=>{const b=document.querySelector(s).getBoundingClientRect();return t.left<b.right&&t.right>b.left&&t.top<b.bottom&&t.bottom>b.top})}));
fs.writeFileSync('results.json',JSON.stringify(R,null,1));await b.close()})();
