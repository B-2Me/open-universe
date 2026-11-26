/* proptime-dilation — exercises the qPropTime/spent tick-budget lever.
 * A bare-mass cell evaporates at (mass>>shift) rate; a mass hop marks
 * both cells `spent` so the NEXT tick's internal decay is skipped —
 * "proper time = event budget: moving clocks tick slower" (linear,
 * not Lorentzian — moore26's authored version of the rel-link-1
 * hop-tax lever).  The signal needs hop fraction ~1: ONE fast cell
 * under saturated momentum hops nearly every tick -> decay ~frozen.
 * Lump arms (low per-cell hop fraction) showed the expected null.
 * Total mass is the clean observable: hops conserve it, evap drains.
 *
 * Usage: node script/cascade/proptime-dilation.mjs [--w=64] [--ticks=200]
 *        [--lm=5000] [--shift=2] [--kick=1]
 */
import { loadM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = parseInt(arg('w', '64')), TICKS = parseInt(arg('ticks', '200'));
const LM = parseInt(arg('lm', '5000')), SHIFT = parseInt(arg('shift', '2'));
const C = W >> 1, PY = C + 1;                 // odd-parity cell (mass host)

const totalMass = () => {
  let den = 0, cx = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const m = q._moore26_mass_get(x, y, z); den += m; cx += x * m;
  }
  return { mass: den, cx: den ? cx / den : -1 };
};

console.log(`proptime-dilation: ${W}^3, single cell m=${LM}, evapShift=${SHIFT}, T=${TICKS}`);
const rows = [];
for (const propTime of [0, 1]) for (const kicked of [0, 1]) {
  q._moore26_init(W, W, W);
  q._moore26_mass_set(C, PY, C, LM);
  q._moore26_evap_shift_set(SHIFT);
  q._moore26_confine_set(1);              // gate on: evap lives inside it;
                                          // unwound mass = unsheltered -> decays
  q._moore26_proptime_set(propTime);
  if (kicked) {
    q._moore26_momentum_at_set(C, PY, C, 3, 3200);
    q._moore26_momentum_set(255);
  }
  const m0 = totalMass().mass;
  const track = [];
  for (let t = 1; t <= TICKS; t++) {
    q._moore26_tick();
    if (t % 20 === 0) track.push(totalMass());
  }
  const fin = totalMass();
  rows.push({ propTime, kicked, m0, mT: fin.mass, dx: fin.cx - C });
  console.log(`propTime=${propTime} kicked=${kicked}: mass ${m0} -> ${fin.mass}  drift=${(fin.cx - C).toFixed(2)} cells  (hop fraction ~${((fin.cx - C) / TICKS).toFixed(2)})`);
}
const a0s = rows[0].m0 - rows[0].mT, a0k = rows[1].m0 - rows[1].mT;
const a1s = rows[2].m0 - rows[2].mT, a1k = rows[3].m0 - rows[3].mT;
console.log(`\nevap losses:  pt0 still=${a0s} kicked=${a0k}  pt1 still=${a1s} kicked=${a1k}`);
console.log(`propTime=0 check: kicked/still = ${(a0k / a0s).toFixed(3)}  (expect ~1.00 — flag off)`);
console.log(`propTime=1 dilation: kicked/still = ${(a1k / a1s).toFixed(3)}  (= 1 - hop fraction ~${((rows[3].dx) / TICKS).toFixed(2)})`);
