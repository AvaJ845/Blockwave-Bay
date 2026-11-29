// Shared harness: builds the instrumented copy, resolves three.js + Playwright, opens game pages.
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { build } = require('./instrument');
const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(__dirname, 'out');

function loadPlaywright() {
  try { return require('playwright'); } catch (e) {}
  try { return require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); } catch (e) {}
  throw new Error('Playwright not found. Install globally (npm i -g playwright && npx playwright install chromium) or locally (npm i -D playwright).');
}
function threePath() {
  const cands = [process.env.THREE_JS, path.join(ROOT, 'node_modules/three/build/three.min.js')].filter(Boolean);
  for (const c of cands) if (fs.existsSync(c)) return c;
  throw new Error('three.js r128 not found. Run `npm i` (three@0.128.0) or set THREE_JS=/path/to/three.min.js');
}
const HTML = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>' +
  fs.readFileSync(build(), 'utf8') + '</body></html>';
const THREE_JS = fs.readFileSync(threePath(), 'utf8');
const LAUNCH = { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
fs.mkdirSync(OUT_DIR, { recursive: true });

// Serves the game at http://game.test/, routes cdnjs to the local three.js, blocks Google Fonts.
async function openGame(browser, ctxOpts, { preSave, initSave, navigate = true } = {}) {
  const ctx = await browser.newContext(ctxOpts || {}); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  await p.route(/cdnjs/, r => r.fulfill({ body: THREE_JS, contentType: 'application/javascript' }));
  await p.route(/fonts\.g/, r => r.abort());
  await p.route('http://game.test/**', r => r.request().url().endsWith('/vendor/three.min.js') ? r.fulfill({ body: THREE_JS, contentType: 'application/javascript' }) : r.fulfill({ body: HTML, contentType: 'text/html' }));
  if (initSave) await p.addInitScript(s => localStorage.setItem('blockwave_v1', s), initSave);
  if (preSave) { await p.goto('http://game.test/'); await p.evaluate(s => localStorage.setItem('blockwave_v1', s), preSave); }
  if (navigate) await p.goto('http://game.test/');
  return { ctx, p, errs };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
module.exports = { loadPlaywright, openGame, wait, LAUNCH, OUT_DIR };
