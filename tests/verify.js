// Main verification run: draw calls, busted flow, speeds, theft, heist, cash sinks, bad save, phone layout.
// Usage: node tests/verify.js   -> prints each result, writes tests/out/results.json + screenshots.
const fs = require('fs'), path = require('path');
const { loadPlaywright, openGame, wait, LAUNCH, OUT_DIR } = require('./lib');
const { chromium, devices } = loadPlaywright();
const R = {}; const log = (k, v) => { R[k] = v; console.log(k, JSON.stringify(v)); };
const ready = async p => { await p.waitForSelector('#play:not([disabled])', { timeout: 30000 }); };
const restart = async p => { await p.reload(); await ready(p); await p.click('#play'); await wait(800); };

(async () => {
  const b = await chromium.launch(LAUNCH);
  // ---------- desktop gameplay
  const { p, errs } = await openGame(b, { viewport: { width: 1100, height: 700 } });
  await ready(p); await wait(1500);
  log('T3a_drawcalls_title', await p.evaluate(() => __g.renderer.info.render.calls));
  await p.click('#play'); await wait(1500);
  log('T3b_drawcalls_street', await p.evaluate(() => __g.renderer.info.render.calls));

  // T1: busted while driving -> out of car, respawned at Bay PD. Polls game state (headless game time runs slow).
  log('T1_busted_in_car', await p.evaluate(async () => {
    const g = __g, c = g.cars.find(c => c.name === 'Sunbird'); g.player.x = c.x + 2; g.player.z = c.z; g.toggleCar();
    const inBefore = !!g.player.car; g.busted(); const inAfterBust = !!g.player.car;
    const t0 = performance.now(); while (g.bustedT > 0 && performance.now() - t0 < 30000) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 300)); const P = g.player;
    return { inCarBefore: inBefore, inCarRightAfterBust: inAfterBust, inCarAfterRespawn: !!P.car,
      distToPoliceSpawn_m: Math.round(Math.hypot(P.x - g.SPOT.police.x, P.z - g.SPOT.police.z)), speedHidden: document.querySelector('#speed').hidden,
      heistCd: Math.round(g.heistCd), wall_s: +((performance.now() - t0) / 1000).toFixed(1) };
  }));
  await restart(p);

  // T4: top speeds (6 s wall clock of throttle; game time is slower in headless)
  log('T4_player_topspeed', await p.evaluate(async () => {
    const g = __g, c = g.cars.find(c => c.name === 'Sunbird'); g.player.x = c.x + 2; g.player.z = c.z; g.toggleCar();
    c.x = -3; c.z = 10; c.h = 0; let mx = 0; dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW' }));
    for (let i = 0; i < 40; i++) { await new Promise(r => setTimeout(r, 150)); mx = Math.max(mx, c.speed); c.x = -3; if (c.z > 300) c.z = 10; }
    dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW' })); return +mx.toFixed(1);
  }));
  log('T4_police_topspeed_5stars', await p.evaluate(async () => {
    const g = __g; g.stars = 5; let mx = 0;
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 150)); g.stars = 5; for (const c of g.cars) if (c.mode === 'police') mx = Math.max(mx, c.speed); }
    return +mx.toFixed(1);
  }));
  await restart(p);

  // T5: stealing a civilian car
  log('T5_steal_civilian', await p.evaluate(async () => {
    const g = __g, c = g.cars.find(c => c.mode === 'traffic'); const before = g.stars;
    g.player.x = c.x + 1.5; g.player.z = c.z; g.player.y = 0; c.speed = 0; g.toggleCar(); await new Promise(r => setTimeout(r, 200));
    return { stole: g.player.car === c, starsBefore: before, starsAfter: g.stars };
  }));
  await restart(p);

  // T6: bank heist end to end
  log('T6_heist', await p.evaluate(async () => {
    const g = __g, P = g.player, S = g.SPOT; const cash0 = g.cash; P.x = S.bank.x; P.z = S.bank.z; const t0 = performance.now(); let started = false;
    for (let i = 0; i < 300; i++) { await new Promise(r => setTimeout(r, 100)); P.x = S.bank.x; P.z = S.bank.z; if (g.mission) started = true; if (g.mission && g.mission.stage === 'escape') break; }
    const crackSec = +((performance.now() - t0) / 1000).toFixed(1), starsAtCrack = g.stars, dist = Math.round(Math.hypot(S.bank.x - S.garage.x, S.bank.z - S.garage.z));
    P.x = S.garage.x; P.z = S.garage.z; await new Promise(r => setTimeout(r, 600));
    return { autoStartedOnWalkIn: started, crackWallSec: crackSec, starsAtCrack, bankToGarage_m: dist, payout: g.cash - cash0, starsAfter: g.stars, cooldown_s: Math.round(g.heistCd) };
  }));

  // T7: places that take money (static scan)
  const src = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  log('T7_cash_spend_sites', (src.match(/cash-=|cash=Math.max\(0,cash-/g) || []).length);
  log('desktop_page_errors', errs);

  // L1: corrupt save (block without colour index) must not hang on LOADING
  const s2 = await openGame(b, { viewport: { width: 900, height: 600 } }, { preSave: JSON.stringify({ cash: 5, blocks: [[1, 0, 1]] }) });
  await wait(2500);
  log('L1_bad_save', { errors: s2.errs.slice(0, 2), playReady: await s2.p.evaluate(() => !document.querySelector('#play').disabled) });

  // ---------- mobile landscape (iPhone 14 class, 844x390)
  const land = { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, userAgent: devices['iPhone 14'].userAgent };
  const m = await openGame(b, land); await ready(m.p); await m.p.tap('#play'); await wait(1500);
  await m.p.screenshot({ path: path.join(OUT_DIR, 'land.png') });
  log('T2_landscape_overlaps', await m.p.evaluate(() => {
    const ids = ['#map', '#cash', '#stars', '#mute', '#clock', '#pal', '#bBreak', '#bPlace', '#bCar', '#bJump', '#obj', '#joy']; const r = {};
    ids.forEach(i => { const e = document.querySelector(i); if (e && !e.hidden) r[i] = e.getBoundingClientRect(); });
    const out = [], k = Object.keys(r);
    for (let a = 0; a < k.length; a++) for (let c = a + 1; c < k.length; c++) { const A = r[k[a]], B = r[k[c]]; if (A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top) out.push(k[a] + ' x ' + k[c]); }
    return out;
  }));
  // T8: visible tap targets under 44 px (display:none swatches are skipped)
  log('T8_small_targets', await m.p.evaluate(() => [...document.querySelectorAll('#pal button,#mute,.btn')]
    .map(e => [e.id || e.title, e.getBoundingClientRect()]).filter(([, b]) => b.width > 0 && (b.width < 44 || b.height < 44))
    .map(([n, b]) => [n, Math.round(b.width) + 'x' + Math.round(b.height)])));
  log('T10_font_px', await m.p.evaluate(() => ['.btn', '#clock', '#speed small', '#obj .s', '#hint'].map(s => { const e = document.querySelector(s); return [s, e ? getComputedStyle(e).fontSize : null]; })));

  // ---------- mobile portrait
  const q = await openGame(b, { ...devices['iPhone 14'] }); await ready(q.p); await q.p.tap('#play'); await wait(1200);
  await q.p.screenshot({ path: path.join(OUT_DIR, 'portrait.png') });
  log('T9_edge_touch_grabs_joystick', await q.p.evaluate(() => {
    const c = document.querySelector('#game'); c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, clientX: 3, clientY: 600, pointerType: 'touch', bubbles: true }));
    const a = __g.joy.active; c.dispatchEvent(new PointerEvent('pointerup', { pointerId: 7, pointerType: 'touch', bubbles: true })); return a;
  }));
  log('T10b_portrait_toast_overlaps', await q.p.evaluate(() => {
    const t = document.querySelector('#toast .b').getBoundingClientRect();
    return ['#stars', '#clock', '#mute', '#obj', '#map'].filter(s => { const b = document.querySelector(s).getBoundingClientRect(); return t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top; });
  }));
  log('mobile_page_errors', m.errs.concat(q.errs));
  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(R, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
