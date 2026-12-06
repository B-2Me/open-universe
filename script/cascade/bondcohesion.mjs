/* bondcohesion — bound pair at SUB-LUMINAL drive: does the conduit
 * re-form ahead (traveling bond) or snap (trail)?
 *
 * bondshare.mjs saturated: A(p~7500) shared p>>4=500 to B, both hit
 * 1 hop/tick in parallel — two uncoupled conveyors, not a composite.
 * This version drives m=800 at p=500 (p/m=0.63 -> ~0.5 hop/tick per
 * inertiasweep) so speed differences can separate the partners.
 *
 * Readout per 5 ticks: two heaviest odd cells (A*, B*), their gap in
 * s=x+y and lattice distance, and committed conduits (min-pair>=32)
 * touching either partner — is a conduit held BETWEEN the partners
 * (bound) or only trailing (trail)?
 *
 * Run: node script/cascade/bondcohesion.mjs [--n=80] [--p0=500] [--m=800] [--bs=4] [--kick=0]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 80), P0 = +arg('p0', 500), M0 = +arg('m', 800), BS = +arg('bs', 4), KICK = +arg('kick', 0);
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
const A = [9, 12, 16], C = [10, 12, 16], B = [11, 12, 16];
const COMMIT = 32;

/* odd-cell census: every odd cell with mass>40 in the corridor */
function oddCells() {
  const p = q._moore26_state_pointer(), u16 = U16(), i32 = I32();
  const out = [];
  for (let z = 13; z <= 19; z++) for (let y = 8; y <= 24; y++) for (let x = 5; x <= 24; x++) {
    if (!((x + y + z) & 1)) continue;
    const b = p + idx(x, y, z) * nb;
    const m = u16[(b + OFF.mass) >> 1];
    if (m > 40) out.push({ x, y, z, m, s: x + y, p3: i32[(b + OFF.momentum + 4 * 3) >> 2] });
  }
  return out.sort((a, b) => b.m - a.m);
}

/* committed conduits (min-pair>=COMMIT) adjacent to a cell */
function conduitNear(cell) {
  const u16 = U16(), p = q._moore26_state_pointer();
  const D = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const out = [];
  for (const [dx, dy, dz] of D) {
    const x = cell.x + dx, y = cell.y + dy, z = cell.z + dz;
    if (x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N) continue;
    if ((x + y + z) & 1) continue;
    const b = p + idx(x, y, z) * nb;
    for (let e = 0; e < 13; e++) {
      const a = u16[(b + OFF.winding + 2 * (2 * e)) >> 1],
            c = u16[(b + OFF.winding + 2 * (2 * e + 1)) >> 1];
      if (Math.min(a, c) >= COMMIT) { out.push({ x, y, z, e, w: Math.min(a, c) }); break; }
    }
  }
  return out;
}

initM26(q, N, N, N);
q._moore26_vac_rate_set(0);
q._moore26_momentum_set(255);
q._moore26_openbox_set(3);
q._moore26_wearsplit_set(1);
q._moore26_bond_share_set(BS);
q._moore26_winding_set(...C, 0, 64); q._moore26_winding_set(...C, 1, 64);
q._moore26_mass_set(...A, M0); q._moore26_mass_set(...B, M0);
q._moore26_momentum_at_set(...A, 3, P0);
console.log(`=== bondcohesion: m=${M0} p0=${P0} (p/m=${(P0 / M0).toFixed(2)}) share=>>${BS} ===`);
for (let t = 1; t <= TICKS; t++) {
  q._moore26_tick();
  if (KICK && t === 20) {  /* transverse perturbation: shove trailing partner sideways */
    q._moore26_momentum_at_set(A[0], A[1], A[2], 2, KICK);   /* pair2 = (1,-1,0) */
    console.log(`  -- transverse kick p2=${KICK} on A-site at t=20`);
  }
  if (t % 5 && t !== TICKS) continue;
  const cells = oddCells();
  const [a, b] = cells;
  if (!a) { console.log(`t=${t} no massive odd cells`); continue; }
  const gap = b ? `${Math.abs(a.s - b.s)} (l1=${Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.z - b.z)})` : '-';
  const cnA = conduitNear(a), cnB = b ? conduitNear(b) : [];
  /* a conduit BETWEEN partners = committed cell adjacent to both */
  const shared = b ? cnA.filter(ca => cnB.some(cb => cb.x === ca.x && cb.y === ca.y && cb.z === ca.z)) : [];
  console.log(`t=${t} A*(${a.x},${a.y},${a.z})m=${a.m}p3=${a.p3} ` +
    `${b ? `B*(${b.x},${b.y},${b.z})m=${b.m}p3=${b.p3} gap_s=${gap}` : 'B=gone'} ` +
    `conduits: A*${cnA.length} B*${cnB.length} shared=${shared.length}${cells.length > 2 ? ` +${cells.length - 2}extra` : ''}`);
}
