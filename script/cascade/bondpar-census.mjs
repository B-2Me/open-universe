// bondpar-census.mjs — the P-analog census: tagged-scar pair production
// emits left/right chirality products. Per event, record each product's
// (escape-direction sign along scar axis, bondPar sign).
// P-conservation: the mirror image of +@+d is -@−d — the correlation
// dir*par must be symmetric around 0 over the ensemble. A persistent
// sign = the substrate's production is chiral (lattice-handed or a
// minting asymmetry).
// Trials cover all 3 face axes and BOTH parent orderings (swap which
// endpoint carries +127) so lattice ordering can't masquerade as physics.
import { loadM26 } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, TICKS = 60, TRIALS = 60;
const AX = { x: [[15,15,15],[17,15,15]], y: [[15,15,15],[15,17,15]], z: [[15,15,15],[15,15,17]] };
const AXI = { x: 0, y: 1, z: 2 };
const PSEP = 2;

// tally[dirSign(+1/-1)][parSign(+1/-1)]
const tally = { '1': { '1': 0, '-1': 0 }, '-1': { '1': 0, '-1': 0 } };
let events = 0, noProd = 0;

for (const axis of ['x', 'y', 'z']) {
  const [pa, pb] = AX[axis];
  for (let t = 0; t < TRIALS; t++) {
    for (const swap of [0, 1]) {
      q._moore26_init(N, N, N);
      // jitter the pair around the center cell to average lattice phase
      const off = [0, 0, 0];
      off[AXI[axis] === 0 ? 1 : 0] = (t % 3) - 1;
      off[AXI[axis] === 2 ? 1 : 2] = ((t / 3) | 0 % 3) - 1;
      const A = [pa[0] + off[0], pa[1] + off[1], pa[2] + off[2]];
      const B = [pb[0] + off[0], pb[1] + off[1], pb[2] + off[2]];
      const scar = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
      q._moore26_mass_set(...A, 500); q._moore26_bondpar_set(...A, swap ? -127 : 127);
      q._moore26_mass_set(...B, 500); q._moore26_bondpar_set(...B, swap ? 127 : -127);
      for (let i = 0; i < TICKS; i++) q._moore26_tick();
      // products: massive cells near the scar, excluding the (destroyed) parents
      let found = 0;
      for (let d = -2; d <= 2; d += PSEP) {
        if (!d) continue;
        const c = [scar[0], scar[1], scar[2]]; c[AXI[axis]] += d;
        const x = Math.round(c[0]), y = Math.round(c[1]), z = Math.round(c[2]);
        const m = Number(q._moore26_mass_get(x, y, z));
        const bp = Number(q._moore26_bondpar_get(x, y, z));
        if (m > 20 && bp !== 0) {
          tally[Math.sign(d)][Math.sign(bp)]++;
          found++;
        }
      }
      if (found >= 2) events++; else noProd++;
    }
  }
}
console.log(`scar productions: ${events} (no-product/no-census: ${noProd})`);
console.log(`        bondPar+  bondPar-`);
console.log(`dir(+d)   ${String(tally[1][1]).padStart(6)}  ${String(tally[1][-1]).padStart(6)}`);
console.log(`dir(-d)   ${String(tally[-1][1]).padStart(6)}  ${String(tally[-1][-1]).padStart(6)}`);
const corr = tally[1][1] + tally[-1][-1] - tally[1][-1] - tally[-1][1];
const tot = tally[1][1] + tally[-1][-1] + tally[1][-1] + tally[-1][1];
console.log(`corr(dir*par) = ${corr}/${tot} = ${tot ? (corr / tot).toFixed(3) : 'n/a'}   (0 = P-symmetric; ±1 = full chirality)`);
console.log(`P-check: +@+d(${tally[1][1]}) should equal -@-d(${tally[-1][-1]}); +@-d(${tally[1][-1]}) should equal -@+d(${tally[-1][1]})`);
