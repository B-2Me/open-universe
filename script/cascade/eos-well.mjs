/* eos-well — degeneracy EOS via hydrostatic confinement.
 *
 * Anchor mass at C seeds an eikonal well (qWellMode=1,
 * V = m - qWellHop*r).  A free-mass shell drifts down-gradient
 * under qWellPush and packs against the qCore wall, banking
 * fluxV counter-strain on refused handoffs.  Stepping the
 * anchor mass deepens the well quasi-statically; zeroing it
 * is the unload leg.
 *
 * Gemini hooks: pinnedCells (int16 saturation) logged per
 * stage — any P(rho) fit must stay below sMax<32767; pp=0 vs
 * pp=8 arms separate packing pressure from well geometry;
 * unload leg tests elastic vs plastic banking.
 *
 * Usage: node script/cascade/eos-well.mjs
 */
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();

const W = 64, C = W >> 1, T_SETTLE = 100, RC = 5;
const DEPTHS = [512, 1024, 2048, 4096];

function seedShell() {
  /* free mass on a shell r=6..9 — mobile, drifts into the well */
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const dx = x - C, dy = y - C, dz = z - C;
    const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (r >= 6 && r < 9) q._moore26_mass_set(x, y, z, 128);
  }
}

function meas() {
  let mass = 0, vol = 0, sSum = 0, sMax = 0, mMax = 0, pinned = 0, wellMax = 0;
  for (let z = C - RC; z <= C + RC; z++) for (let y = C - RC; y <= C + RC; y++) for (let x = C - RC; x <= C + RC; x++) {
    const m = q._moore26_mass_get(x, y, z);
    const w = q._moore26_well_get(x, y, z);
    if (w > wellMax) wellMax = w;
    if (!m) continue;
    mass += m; vol++;
    if (m > mMax) mMax = m;
    for (let a = 0; a < 4; a++) {
      const s = Math.abs(q._moore26_fluxv_get(x, y, z, a));
      sSum += s; if (s > sMax) sMax = s;
      if (s >= 32767) pinned++;
    }
  }
  return { mass, vol, rho: vol ? mass / vol : 0, sSum, sMean: vol ? sSum / vol : 0, sMax, pinned, mMax, wellMax };
}

function run(pp) {
  q._moore26_init(W, W, W);
  q._moore26_momentum_set(255);
  q._moore26_pack_press_set(pp);
  q._moore26_wellmode_set(1, 512);   /* eikonal cone, hop=512 slope */
  q._moore26_wellpush_set(12);       /* committed mass rides gradient */
  q._moore26_attract_set(128);       /* declined offers steer downhill */
  q._moore26_core_set(3000);         /* repulsive floor below anchor */
  seedShell();
  console.log(`\n=== well EOS pp=${pp} ===`);
  console.log(`anchor |    mass | vol |  rho  | strainSum | strainMean | sMax | pinned | mMax | wellMax`);
  for (const m of DEPTHS) {
    q._moore26_mass_set(C, C, C, m);
    for (let t = 0; t < T_SETTLE; t++) q._moore26_tick();
    const s = meas();
    console.log(`${String(m).padStart(6)} | ${String(s.mass).padStart(7)} | ${String(s.vol).padStart(3)} | ${s.rho.toFixed(1).padStart(5)} | ${String(s.sSum).padStart(9)} | ${s.sMean.toFixed(0).padStart(9)} | ${String(s.sMax).padStart(5)} | ${String(s.pinned).padStart(6)} | ${s.mMax} | ${s.wellMax}`);
  }
  /* unload: zero anchor, relax */
  q._moore26_mass_set(C, C, C, 0);
  for (let t = 0; t < T_SETTLE * 2; t++) q._moore26_tick();
  const u = meas();
  console.log(` unld  | ${String(u.mass).padStart(7)} | ${String(u.vol).padStart(3)} | ${u.rho.toFixed(1).padStart(5)} | ${String(u.sSum).padStart(9)} | ${u.sMean.toFixed(0).padStart(9)} | ${String(u.sMax).padStart(5)} | ${String(u.pinned).padStart(6)} | ${u.mMax} | ${u.wellMax}`);
}

run(0);
run(8);
process.exit(0);
