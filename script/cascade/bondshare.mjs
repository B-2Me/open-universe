/* bondshare — does qBondShare actually transfer momentum between odd
 * partners across a committed even conduit?
 *
 * Architecture (moore26.c:1943): conduit = the shared EVEN face cell
 * between two odd sites 2-along-face. Commit = winding-pair min >=
 * qCommitMin(32) on the conduit cell's channels. bondShare block sits
 * inside the odd-cell branch: share = p>>qBondShare moves cell->partner
 * through the committed conduit.
 *
 * Fixture: odd A=(9,12,16) — even conduit C=(10,12,16) — odd B=(11,12,16)
 * winding[0]=winding[1]=64 on C (x-face pair, min=64 >= 32 = committed).
 * Seed momentum[e] on A; measure p on A, B, C over T ticks.
 * Control: same but conduit uncommitted (winding=16 < 32).
 *
 * Run: node script/cascade/bondshare.mjs [--n=200] [--bs=4] [--p0=8000]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 200), BS = +arg('bs', 4), P0 = +arg('p0', 8000);
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const I32 = () => new Int32Array(q.wasmMemory.buffer);
const A = [9, 12, 16], C = [10, 12, 16], B = [11, 12, 16];

function pm(cell) {
  const b = q._moore26_state_pointer() + idx(...cell) * nb, i32 = I32();
  const out = [];
  for (let e = 0; e < 13; e++) { const v = i32[(b + OFF.momentum + 4 * e) >> 2]; if (v) out.push(`e${e}=${v}`); }
  return out.join(' ') || '-';
}

function run(committed) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_bond_share_set(BS);
  const w = committed ? 64 : 16;
  q._moore26_winding_set(...C, 0, w); q._moore26_winding_set(...C, 1, w);
  q._moore26_mass_set(...A, 256); q._moore26_mass_set(...B, 256);
  q._moore26_momentum_at_set(...A, 3, P0);        // pair3 = (1,1,0)
  for (let t = 1; t <= TICKS; t++) {
    q._moore26_tick();
    if (t <= 3 || t % 50 === 0)
      console.log(`  ${committed ? 'COMMIT' : 'bare  '} t=${t} A[${pm(A)}] C[${pm(C)}] B[${pm(B)}]`);
  }
}
console.log(`=== bondshare: A--C--B odd pair, share=1>>${BS}, p0=${P0} ===`);
run(true); run(false);
