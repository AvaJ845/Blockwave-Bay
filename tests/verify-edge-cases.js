// Edge cases: bad save injected before scripts run, real CDP touch at the screen edge,
// v2.1 checks (rooftop car hint, focus loss releases touch input).
// Usage: node tests/verify-edge-cases.js
const { loadPlaywright, openGame, wait, LAUNCH } = require('./lib');
const { chromium, devices } = loadPlaywright();
(async () => {
  const b = await chromium.launch(LAUNCH);
  // L1b: bad save present before any script runs
  const s = await openGame(b, {}, { initSave: JSON.stringify({ cash: 5, blocks: [[1, 0, 1]] }) }); await wait(3000);
  console.log('L1b_bad_save_initscript', JSON.stringify({ errors: s.errs.slice(0, 2), playReady: await s.p.evaluate(() => !document.querySelector('#play').disabled) }));

  // T9b: real touch 3 px from the left edge via CDP
  const m = await openGame(b, { ...devices['iPhone 14'] });
  await m.p.waitForSelector('#play:not([disabled])', { timeout: 30000 }); await m.p.tap('#play'); await wait(1000);
  const cdp = await m.p.context().newCDPSession(m.p);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 3, y: 600 }] }); await wait(150);
  const edge = await m.p.evaluate(() => __g.joy.active); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  console.log('T9b_edge_touch_x3_grabs_joystick', edge);

  // V21a: touch inside the left zone grabs the joystick; window blur releases it
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 90, y: 600 }] }); await wait(150);
  const grabbed = await m.p.evaluate(() => __g.joy.active);
  const released = await m.p.evaluate(() => { dispatchEvent(new Event('blur')); const r = !__g.joy.active; __g.resume(); return r; }); // v3: blur also pauses
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  console.log('V21a_blur_releases_joystick', JSON.stringify({ grabbed, released }));

  // V21b: standing on a roof next to a car shows no "Steal/Drive" hint (toggleCar refuses above y=2)
  const hint = await m.p.evaluate(async () => {
    const g = __g, c = g.cars.find(c => c.name === 'Sunbird'), P = g.player; let hidden = true;
    for (let i = 0; i < 10; i++) { P.x = c.x + 2; P.z = c.z; P.y = 6; P.vy = 0; await new Promise(r => setTimeout(r, 60)); if (!document.querySelector('#hint').hidden && P.y >= 2) hidden = false; }
    P.y = 0; return hidden;
  });
  console.log('V21b_rooftop_hint_hidden', hint);
  console.log('page_errors', JSON.stringify(s.errs.concat(m.errs)));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
