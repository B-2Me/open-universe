/* inertiasweep — does the odd-cell relay obey v ~ p/m below the
 * 1 hop/tick ceiling, or is march speed mass-independent?
 *
 * Conveyor recipe: odd-cell mass + momentum[pair3] -> relay hops
 * odd->even->odd along (1,1,0). Tracks the leading odd-cell mass
 * centroid; v = (x+y) displacement / ticks, measured until the knot
 * exits the scan corridor (s>=EXIT) or dies (m<5) — earlier version
 * misread boundary exits as shredding.
 *
 * Run: node script/cascade/inertiasweep.mjs [--n=60] [--m= --p= --bp=]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 60), EXIT = 44;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const K0 = [4, 5, 16];                          // odd cell origin, s0=9

function lead() {
  const p = q._moore26_state_pointer(), u16 = U16();
  let best = 0, bs = 0;
  for (let z = 14; z <= 18; z++) for (let y = 4; y <= 26; y++) for (let x = 2; x <= 26; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m > best) { best = m; bs = x + y; }
  }
  return { s: bs, m: best };
}

/* returns {v, disp, t, fate} — v in (x+y)/tick over the tracked span */
function run(m0, p0, bp) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_mass_set(...K0, m0);
  if (bp !== undefined) q._moore26_bondpar_set(...K0, bp);
  q._moore26_momentum_at_set(...K0, 3, p0);
  const s0 = 9;
  let s = s0, lastM = m0, t = 0;
  for (t = 1; t <= TICKS; t++) {
    q._moore26_tick();
    const c = lead();
    /* vanished lead: exited the corridor if it was already past EXIT */
    if (c.m < 5) {
      const fate = s >= EXIT ? 'exit' : 'died';
      return { v: (s - s0) / t, disp: s - s0, t, fate, mEnd: fate === 'exit' ? lastM : 0 };
    }
    s = c.s; lastM = c.m;
    if (s >= EXIT) return { v: (s - s0) / t, disp: s - s0, t, fate: 'exit', mEnd: lastM };
  }
  return { v: (s - s0) / TICKS, disp: s - s0, t: TICKS, fate: 'stall', mEnd: lastM };
}

const BP = arg('bp', undefined);
if (BP !== undefined || arg('m', undefined) !== undefined) {
  const m0 = +arg('m', 100), p0 = +arg('p', 500);
  for (const bp of (BP !== undefined ? [0, 85, -85] : [undefined])) {
    const r = run(m0, p0, bp);
    console.log(`m=${m0} p=${p0} bp=${bp} -> disp=${r.disp} v=${r.v.toFixed(2)} t=${r.t} fate=${r.fate} mEnd=${r.mEnd ?? '-'}`);
  }
  process.exit(0);
}

const MS = [100, 200, 400, 800], PS = [125, 250, 500, 1000, 2000];
console.log(`=== inertiasweep: odd-cell relay v(m,p), n<=${TICKS} (exit at s=${EXIT}) ===`);
console.log('m\\p0  ' + PS.map(p => String(p).padStart(9)).join(''));
const rows = [];
for (const m of MS) {
  const row = [];
  for (const p of PS) row.push(run(m, p));
  rows.push(row);
  console.log(`${String(m).padStart(4)}  ` +
    row.map(r => (r.fate === 'died' && r.disp <= 0 ? 'dead'.padStart(9) : `${r.v.toFixed(2)}/${r.fate[0]}`.padStart(9))).join(''));
}
console.log('\ncollapse check (v vs p/m):');
for (let i = 0; i < MS.length; i++) for (let j = 0; j < PS.length; j++) {
  const r = rows[i][j];
  console.log(`  m=${MS[i]} p=${PS[j]} p/m=${(PS[j] / MS[i]).toFixed(2)} -> v=${r.v.toFixed(3)} fate=${r.fate} t=${r.t}`);
}
