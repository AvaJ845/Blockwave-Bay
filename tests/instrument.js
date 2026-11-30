// Builds tests/inst.html: a copy of ../index.html that exposes game internals as window.__g.
// Usage: node tests/instrument.js   (also run automatically by lib.js)
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', 'index.html');
const OUT = path.join(__dirname, 'inst.html');
const ANCHOR = '})();\n</script>';
const HOOK = 'window.__g={get player(){return player},cars,peds,get stars(){return stars},set stars(v){stars=v},' +
  'get cash(){return cash},set cash(v){cash=v},get mission(){return mission},get bustedT(){return bustedT},' +
  'busted,toggleCar,renderer,SPOT,joy,get heistCd(){return heistCd},set heistCd(v){heistCd=v},' +
  'interact,addStars,damageCar,spawnRoadblock,addBlock,removeBlock,voxelRay,blocks,up,poof,parts,pause,resume,' +
  'get paused(){return paused},get shopOpen(){return shopOpen},get lastSeen(){return lastSeen},get blockCount(){return blockList.length},' +
  'encodeBuild,decodeBuild,get viewingSharedBuild(){return viewingSharedBuild},get blockList(){return blockList},get citySeed(){return citySeed}};\n';
function build() {
  const src = fs.readFileSync(SRC, 'utf8');
  const i = src.lastIndexOf(ANCHOR);
  if (i < 0) throw new Error('instrument: anchor "})();\\n</script>" not found in index.html');
  fs.writeFileSync(OUT, src.slice(0, i) + HOOK + src.slice(i));
  return OUT;
}
module.exports = { build, OUT };
if (require.main === module) console.log('wrote', build());
