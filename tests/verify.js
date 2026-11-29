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
    const g = __g; g.addStars(5); let mx = 0;
    for (let i = 0; i < 60; i++) { await new Promise(r => setTimeout(r, 150)); g.stars = 5; for (const c of g.cars) if (c.mode === 'police') mx = Math.max(mx, c.speed); }
    return +mx.toFixed(1);
  }));
  await restart(p);

  // T5: stealing a civilian car
  // v3: theft raises heat only when a pedestrian (28 m) or a cop (50 m) sees it
  log('T5_steal_civilian', await p.evaluate(async () => {
    const g = __g, steal = (witness) => { const c = g.cars.find(c => c.mode === 'traffic'); g.stars = 0;
      for (const q of g.peds) { q.x = 9999; q.z = 9999; } if (witness) { const q = g.peds.find(q => q.mode === 'walk'); q.x = c.x + 6; q.z = c.z; }
      g.player.x = c.x + 1.5; g.player.z = c.z; g.player.y = 0; c.speed = 0; g.toggleCar(); const r = { stole: g.player.car === c, heat: g.stars }; g.toggleCar(true); return r; };
    const unseen = steal(false); const seen = steal(true); return { unseen, seen };
  }));
  await restart(p);

  // T6: bank heist end to end
  // v3: press USE to start, alarm trips, cash only lands at the garage once heat is zero
  log('T6_heist', await p.evaluate(async () => {
    const g = __g, P = g.player, S = g.SPOT, sleep = ms => new Promise(r => setTimeout(r, ms)); const cash0 = g.cash; P.x = S.bank.x; P.z = S.bank.z;
    await sleep(500); const autoStarted = !!g.mission; g.interact(); const startedOnUse = !!g.mission;
    for (let i = 0; i < 900; i++) { await sleep(100); P.x = S.bank.x; P.z = S.bank.z; if (g.mission && g.mission.stage === 'escape') break; }
    const heatAtCrack = g.stars; P.x = S.garage.x; P.z = S.garage.z; await sleep(1500);
    const paidWhileHot = g.cash - cash0; g.stars = 0; for (let i = 0; i < 400 && g.mission; i++) { P.x = S.garage.x; P.z = S.garage.z; g.stars = 0; await sleep(100); }
    return { autoStarted, startedOnUse, heatAtCrack, paidWhileHot, payout: g.cash - cash0, heatAfter: g.stars, cooldown_s: Math.round(g.heistCd) };
  }));
  await restart(p);

  // v3: pause, shop, damage, roadblock, voxel ray, particles, heat label
  log('T11_pause_on_blur', await p.evaluate(async () => { dispatchEvent(new Event('blur')); const a = __g.paused, vis = !document.querySelector('#pause').hidden; __g.resume(); return { paused: a, menuShown: vis, resumed: !__g.paused }; }));
  log('T12_shop', await p.evaluate(async () => { const g = __g; g.cash = 10000; g.player.x = g.SPOT.garage.x; g.player.z = g.SPOT.garage.z; g.player.y = 0; await new Promise(r => setTimeout(r, 300)); g.interact();
    const open = g.shopOpen; const b = document.querySelector('#shopItems [data-id="eng"]'); b && b.click(); const r = { opened: open, engine: g.up.engine, cashAfter: g.cash }; document.querySelector('#shopClose').click(); return r; }));
  log('T13_wreck', await p.evaluate(async () => { const g = __g, c = g.cars.find(c => c.name === 'Sunbird'); g.player.x = c.x + 2; g.player.z = c.z; g.toggleCar(); g.damageCar(c, 500);
    const r = { hp: c.hp, wrecked: c.wrecked }; g.toggleCar(); g.player.x = c.x + 2; g.player.z = c.z; g.toggleCar(); r.canReenter = g.player.car === c; return r; }));
  log('T14_roadblock', await p.evaluate(async () => { const g = __g; if (g.player.car) g.toggleCar(true); g.player.x = 4 * 44; g.player.z = 2 * 44 + 3; g.player.face = 0; g.addStars(4); g.spawnRoadblock(g.player);
    return { roadblockCars: g.cars.filter(c => c.mode === 'roadblock').length, lastSeenSet: !!g.lastSeen }; }));
  log('T15_voxel_ray', await p.evaluate(() => { const g = __g; g.addBlock({ x: 10, y: 0, z: 10, ci: 1 }); const hit = g.voxelRay({ x: 10.5, y: 5, z: 10.5 }, { x: 0, y: -1, z: 0 }, 10);
    const b = g.blocks.get(((10 + 2048) * 4096 + (10 + 2048)) * 128 + 0); g.removeBlock(b); return { hit: !!hit, t: hit && +hit.t.toFixed(2), normalY: hit && hit.n[1], countAfterRemove: g.blockCount }; }));
  log('T16_poof_particles', await p.evaluate(async () => { __g.poof(0, 1, 0, 0xff0000, 12); return __g.parts.length; }));
  log('T17_heat_label', await p.evaluate(async () => { await new Promise(r => setTimeout(r, 300)); return document.querySelector('#stars .lbl').textContent; }));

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
    const ids = ['#pauseBtn', '#map', '#cash', '#stars', '#clock', '#pal', '#bBreak', '#bPlace', '#bCar', '#bJump', '#obj', '#joy']; const r = {};
    ids.forEach(i => { const e = document.querySelector(i); if (e && !e.hidden) r[i] = e.getBoundingClientRect(); });
    const out = [], k = Object.keys(r);
    for (let a = 0; a < k.length; a++) for (let c = a + 1; c < k.length; c++) { const A = r[k[a]], B = r[k[c]]; if (A.left < B.right && A.right > B.left && A.top < B.bottom && A.bottom > B.top) out.push(k[a] + ' x ' + k[c]); }
    return out;
  }));
  // T8: visible tap targets under 44 px (display:none swatches are skipped)
  log('T8_small_targets', await m.p.evaluate(() => [...document.querySelectorAll('#pal button,#pauseBtn,.btn')]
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
    return ['#stars', '#clock', '#obj', '#map'].filter(s => { const b = document.querySelector(s).getBoundingClientRect(); return t.left < b.right && t.right > b.left && t.top < b.bottom && t.bottom > b.top; });
  }));
  log('mobile_page_errors', m.errs.concat(q.errs));
  fs.writeFileSync(path.join(OUT_DIR, 'results.json'), JSON.stringify(R, null, 1));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
