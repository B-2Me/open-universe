/* eos-sweep — degeneracy EOS P(rho) via staged quasi-static crush.
 *
 * Seed a wound lump; apply isotropic opposing kicks on the three
 * face-axis momentum pairs (0,1,2) — a crush, not a translation.
 * With qPackPress armed, refused momentum banks as fluxV counter-
 * strain on the conduit: P = mean |fluxV| over block cells,
 * rho = mass / occupied volume.
 *
 * Gemini's guardrails baked in:
 *  (a) each stage settles to a plateau before logging — peak vs
 *      plateau reported separately;
 *  (b) unload leg after max depth — hysteresis distinguishes
 *      elastic degeneracy from plastic jamming;
 *  (c) two block sizes (R=2, R=4) + a pp=0 control on R=4 —
 *      bulk scaling vs surface tension / deadlock ceiling.
 *
 * Usage: node script/cascade/eos-sweep.mjs
 */
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();

const W = 64, C = W >> 1, LW = 96, T_CRUSH = 40, T_SETTLE = 80, T_UNLD = 80;
const STAGES = 5;

function seedBall(R, M) {
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const x = C + dx, y = C + dy, z = C + dz;
    q._moore26_mass_set(x, y, z, M);
    for (let e = 3; e < 6; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, LW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, LW);
    }
  }
}

/* measure: mass, occupied volume, rho, banked strain sum + mean,
 * max site mass (deadlock proxy), strain inside R-block only */
function meas(R) {
  let mass = 0, vol = 0, sSum = 0, sMax = 0, mMax = 0, inV = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const m = q._moore26_mass_get(x, y, z);
    if (!m) continue;
    mass += m; vol++;
    if (m > mMax) mMax = m;
    if (Math.abs(x - C) <= R && Math.abs(y - C) <= R && Math.abs(z - C) <= R) {
      inV++;
      for (let a = 0; a < 4; a++) {
        const s = Math.abs(q._moore26_fluxv_get(x, y, z, a));
        sSum += s; if (s > sMax) sMax = s;
      }
    }
  }
  return { mass, vol, rho: vol ? mass / vol : 0, sSum, sMean: inV ? sSum / inV : 0, sMax, mMax };
}

/* isotropic crush: inward-directed kicks on a shell at R+2 —
 * +x face pushed -x, -x face pushed +x, etc.  Squeezes the
 * lump instead of scrambling it. */
function crush(R, kicks) {
  const r = R;   /* kick the lump's own surface mass inward */
  const faces = [
    { p: [r, 0, 0], e: 0, dir: -1 }, { p: [-r, 0, 0], e: 0, dir: 1 },
    { p: [0, r, 0], e: 1, dir: -1 }, { p: [0, -r, 0], e: 1, dir: 1 },
    { p: [0, 0, r], e: 2, dir: -1 }, { p: [0, 0, -r], e: 2, dir: 1 },
  ];
  for (let t = 0; t < kicks; t++) {
    for (const f of faces) {
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const kx = C + f.p[0] + dx, ky = C + f.p[1] + dy, kz = C + f.p[2] + dz;
        const odd = ((kx + ky + kz) & 1) !== 0;
        q._moore26_momentum_at_set(kx, ky, kz, f.e, (odd ? 3200 : 400) * f.dir);
      }
    }
    q._moore26_tick();
  }
}

function run(R, pp, M) {
  q._moore26_init(W, W, W);
  q._moore26_momentum_set(255);
  q._moore26_pack_press_set(pp);
  seedBall(R, M);
  for (let t = 0; t < 10; t++) q._moore26_tick();
  console.log(`\n=== R=${R} pp=${pp} M=${M} ===`);
  console.log(`stage |    mass | vol |  rho  | strainSum | strainMean | strainMax | mMax`);
  let base = meas(R);
  console.log(`  pre | ${String(base.mass).padStart(7)} | ${String(base.vol).padStart(3)} | ${base.rho.toFixed(1).padStart(5)} | ${String(base.sSum).padStart(9)} | ${base.sMean.toFixed(0).padStart(9)} | ${String(base.sMax).padStart(6)} | ${base.mMax}`);
  for (let s = 1; s <= STAGES; s++) {
    crush(R, T_CRUSH);
    const pk = meas(R);                                   // peak (transient)
    for (let t = 0; t < T_SETTLE; t++) q._moore26_tick();
    const pl = meas(R);                                   // plateau
    console.log(`   ${s}  | ${String(pl.mass).padStart(7)} | ${String(pl.vol).padStart(3)} | ${pl.rho.toFixed(1).padStart(5)} | ${String(pl.sSum).padStart(9)} | ${pl.sMean.toFixed(0).padStart(9)} | ${String(pl.sMax).padStart(6)} | ${pl.mMax}   (pk sMean=${pk.sMean.toFixed(0)})`);
  }
  /* unload leg — no kicks, long relax */
  for (let t = 0; t < T_UNLD; t++) q._moore26_tick();
  const u = meas(R);
  console.log(` unld| ${String(u.mass).padStart(7)} | ${String(u.vol).padStart(3)} | ${u.rho.toFixed(1).padStart(5)} | ${String(u.sSum).padStart(9)} | ${u.sMean.toFixed(0).padStart(9)} | ${String(u.sMax).padStart(6)} | ${u.mMax}`);
}

run(2, 8, 256);
run(4, 8, 256);
run(4, 0, 256);   // pp=0 control: same crush, no elastic banking
process.exit(0);
