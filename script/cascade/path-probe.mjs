/* path-probe — transport a bound body, ask two questions:
 *   1) CLOCK TAX: does the lump's phase register advance at a
 *      different rate while moving vs stationary? (velocity-keyed
 *      dilation — the Lorentz anchor)
 *   2) PATH RECORD: after an out-and-back loop (same endpoint as
 *      start, nonzero path), do phase/bondPar differ from a matched
 *      stationary sample? (endpoint-determined vs path-record)
 *
 * Method: seed the demo wound lump + uniform phase/bondPar record.
 * Measure stationary clock rate over T_CTRL ticks.  Kick pair 0 (+x)
 * repeatedly, tracking centroid displacement + phase advance rate.
 * Then kick -x until the lump returns near start (closed 1-D loop)
 * over matched ticks, and compare registers.
 *
 * Usage: node script/cascade/path-probe.mjs [--w=64] [--ctrl=60]
 */
import { loadM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = parseInt(arg('w', '64')), T_CTRL = parseInt(arg('ctrl', '60'));
const C = W >> 1, R = 3, LM = 256, LW = 96, P0 = 137;

function seedLump(cx, cy, cz) {
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const x = cx + dx, y = cy + dy, z = cz + dz;
    q._moore26_mass_set(x, y, z, LM);
    q._moore26_phase_set(x, y, z, P0);
    q._moore26_bondpar_set(x, y, z, 127);
    for (let e = 3; e < 6; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, LW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, LW);
    }
  }
}

/* snapshot: centroid, majority site, mass-weighted circular mean
 * phase over mass-bearing cells, mean bondPar, localTime sum */
function snap() {
  let nx = 0, ny = 0, nz = 0, den = 0, sx = 0, sy = 0, bp = 0, nbp = 0, lt = 0;
  let bestM = -1, bx = -1, by = -1, bz = -1;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const m = q._moore26_mass_get(x, y, z);
    if (!m) continue;
    nx += x * m; ny += y * m; nz += z * m; den += m;
    const ph = q._moore26_phase_get(x, y, z);
    const th = ph * Math.PI * 2 / 512;
    sx += m * Math.cos(th); sy += m * Math.sin(th);
    const b = q._moore26_bondpar_get(x, y, z);
    if (b !== 0) { bp += b; nbp++; }
    lt += q._moore26_localtime_get ? q._moore26_localtime_get(x, y, z) : 0;
    if (m > bestM) { bestM = m; bx = x; by = y; bz = z; }
  }
  const cph = Math.atan2(sy, sx);
  return {
    cx: nx / den, cy: ny / den, cz: nz / den, mass: den,
    cphase: ((cph < 0 ? cph + 2 * Math.PI : cph) * 512 / (2 * Math.PI)),
    mBondPar: nbp ? bp / nbp : 0, nbondPar: nbp, lt,
    bx, by, bz, bm: bestM,
  };
}

function kick(pair, dir, c) {
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const kx = Math.round(c.cx) + dx, ky = Math.round(c.cy) + dy, kz = Math.round(c.cz) + dz;
    const odd = ((kx + ky + kz) & 1) !== 0;
    q._moore26_momentum_at_set(kx, ky, kz, pair, (odd ? 3200 : 400) * dir);
  }
}

/* run N ticks, re-kicking every RE ticks; report phase advance
 * rate, displacement rate, register drift */
function runLegs(pair, dir, ticks, re, label, ref) {
  const s0 = snap();
  for (let t = 0; t < ticks; t++) {
    if (re && t % re === 0) kick(pair, dir, snap());
    q._moore26_tick();
  }
  const s1 = snap();
  const d = Math.hypot(s1.cx - s0.cx, s1.cy - s0.cy, s1.cz - s0.cz);
  /* circular phase delta in register units */
  let dp = s1.cphase - s0.cphase;
  if (dp > 256) dp -= 512; if (dp < -256) dp += 512;
  console.log(`${label}: ${ticks}t  disp=${d.toFixed(2)}  dphase=${dp.toFixed(1)} (${(dp / ticks).toFixed(3)}/tick)  mass=${s1.mass}  mBondPar=${s1.mBondPar.toFixed(1)}(n=${s1.nbondPar})`);
  return { s0, s1, d, dp, ticks };
}

q._moore26_init(W, W, W);
q._moore26_momentum_set(255);
seedLump(C, C, C);

/* settle + stationary clock rate */
for (let t = 0; t < 10; t++) q._moore26_tick();
const st = runLegs(-1, 0, T_CTRL, 0, 'stationary', null);

/* blocked-kick control: same momentum injection on a non-transport
 * pair — same work, ~zero displacement.  Separates activity-keyed
 * clock advance from displacement-keyed. */
const bl = runLegs(6, +1, T_CTRL, 15, 'blocked p6', null);

/* moving arm: kick +x, measure clock rate under transport */
const mv = runLegs(0, +1, T_CTRL, 15, 'moving +x ', null);

/* return home (closed 1-D loop), matched ticks */
const bk = runLegs(0, -1, T_CTRL, 15, 'moving -x ', null);

/* final stationary sample */
const st2 = runLegs(-1, 0, T_CTRL, 0, 'stationary2', null);

const f = (s) => `c=(${s.cx.toFixed(1)},${s.cy.toFixed(1)},${s.cz.toFixed(1)}) cph=${s.cphase.toFixed(0)} mBP=${s.mBondPar.toFixed(0)}`;
console.log(`\n=== VERDICT ===`);
console.log(`closure: start ${f(st.s0)} -> final ${f(st2.s1)}`);
const rStat = (st.dp / st.ticks + st2.dp / st2.ticks) / 2;
const rMove = (mv.dp / mv.ticks + bk.dp / bk.ticks) / 2;
const rBlk = bl.dp / bl.ticks;
console.log(`clock rate: stationary=${rStat.toFixed(3)}/tick  blocked-kick=${rBlk.toFixed(3)}/tick  moving=${rMove.toFixed(3)}/tick  ratio=${(rMove / rStat).toFixed(3)}`);
console.log(`dphase/disp: moving=${(mv.dp / (mv.d || 1e-9)).toFixed(1)}/cell  blocked=${(bl.dp / (bl.d || 1e-9)).toFixed(1)}/cell`);
console.log(`bondPar: ${st.s0.mBondPar.toFixed(0)} -> ${st2.s1.mBondPar.toFixed(0)} (${st2.s1.nbondPar} sites)`);
if (Math.abs(rMove / rStat - 1) > 0.1) console.log(`CLOCK TAX — moving body ages at ${(rMove / rStat).toFixed(2)}x the stationary rate`);
else if (Math.abs(st2.s1.mBondPar - st.s0.mBondPar) > 1) console.log(`PATH-RECORD — loop changed bondPar`);
else console.log(`SCALAR-LOCAL — no clock tax, registers endpoint-determined`);
process.exit(0);
