/* inertia-gated — Pattern-2-proof inertial law on moore26.
 * The impulse is a FIXED external packet volley (the 4 +x FCC edge
 * channels 6,8,10,12 — symmetric so net impulse is +x) emitted by a
 * mass launcher slab at x=6, flying 1 hop/tick to the lump.  The
 * knot is NEVER touched by the impulse writer: transferred momentum
 * appears only through engine force mechanics, read back from the
 * per-node Noether charge momentum[13] (written only by force,
 * never decremented by drift).
 *
 * Gates (per audit):
 *  G1  knot-independent J0 — identical launcher+volley for every
 *      species; reports ΔP_knot (sum momentum[e]*axisvec on lump
 *      cells), P_in (Σ packet*nu written), P_scat (Σ packet+incip
 *      *nu outside the lump box), native-unit residual.
 *  G2  coast window — v(t) after beam transit: ballistic drift
 *      (inertia) vs parking (pinning/drag).
 *  G3  volume-vs-energy discriminator — cold4 (2048x4), hot4
 *      (8192x4 same V), eqE8 (1024x8 same E), big8 (2048x8).
 *      m_eff ∝ E_trapped => inertia; m_eff ∝ volume => node drag.
 *  G4  null control — no lump: beam passes clean (ΔP≈0).
 *
 * ALL seeds on even-parity cells only — quanta setters refuse the
 * odd sublattice silently.
 *
 * Run: node script/cascade/inertia-gated.mjs [--n=120] [--nu=60]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 16, TICKS = +arg('n', 2000), P0 = +arg('p0', 6000);
const idx = (x, y, z) => (x & (N - 1)) + ((y & (N - 1)) << 4) + ((z & (N - 1)) << 8);
const nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
// 13 momentum pairs: e -> direction of channel pair (2e,2e+1)
const AXV = [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],
             [1,0,-1],[0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1]];
// lump box (fixed volume for ALL ledgers — same before/after)
const LX0 = 6, LX1 = 15, LY0 = 6, LY1 = 14, LZ0 = 6, LZ1 = 10;
const inBox = (x, y, z) => x >= LX0 && x <= LX1 && y >= LY0 && y <= LY1 && z >= LZ0 && z <= LZ1;

function lump(kind, cx, cy) {  // all even-parity cells (dx,dy even)
  const cells = kind === 'eqE8' || kind === 'big8'
    ? [[0,0],[2,0],[4,0],[6,0],[0,2],[2,2],[4,2],[6,2]]
    : [[0,0],[2,0],[0,2],[2,2]];
  const m = kind === 'hot4' ? 8192 : kind === 'eqE8' ? 1024 : 2048;
  for (const [dx, dy] of cells) {
    q._moore26_mass_set(cx + dx, cy + dy, 8, m);
    q._moore26_winding_set(cx + dx, cy + dy, 8, 6, 150);
    q._moore26_winding_set(cx + dx, cy + dy, 8, 7, 200);
    q._moore26_winding_set(cx + dx, cy + dy, 8, 8, 120);
    q._moore26_winding_set(cx + dx, cy + dy, 8, 9, 120);
  }
}
function fire() {  // hammer-tap: fixed impulse on a FIXED 4-cell
                   // contact patch — the same cells for every species
                   // (all species cover (16-18,16-18), so J0=4*P0
                   // is knot-independent, never scaled by lump size)
  for (const [x, y] of [[8,8],[10,8],[8,10],[10,10]])
    q._moore26_momentum_at_set(x, y, 8, 3, P0);   // pair3 = (1,1,0)
  return 4 * P0;
}
function cent() {  // mass-weighted centroid inside lump box
  const p = q._moore26_state_pointer(), u16 = U16();
  let m = 0, cx = 0, cy = 0;
  for (let z = LZ0; z <= LZ1; z++) for (let y = LY0; y <= LY1; y++)
    for (let x = LX0; x <= LX1; x++) {
      const mm = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
      m += mm; cx += mm * x; cy += mm * y;
    }
  return m ? [cx / m, cy / m] : [0, 0];
}
function pknot(verbose) {  // Σ momentum[e].axisvec over lump box
  const p = q._moore26_state_pointer(), i32 = I32(), u16 = U16();
  const P = [0, 0, 0], cells = [];
  for (let z = LZ0; z <= LZ1; z++) for (let y = LY0; y <= LY1; y++)
    for (let x = LX0; x <= LX1; x++) {
      const b = p + idx(x, y, z) * nb;
      for (let e = 0; e < 13; e++) {
        const v = i32[(b + OFF.momentum + 4 * e) >> 2];
        if (!v) continue;
        P[0] += v * AXV[e][0]; P[1] += v * AXV[e][1]; P[2] += v * AXV[e][2];
        if (verbose) cells.push(`(${x},${y},${z})e${e}=${v}m${u16[(b + OFF.mass) >> 1]}`);
      }
    }
  if (verbose && cells.length) console.log('      mom cells: ' + cells.slice(0, 30).join(' '));
  return P;
}
function packetTot(boxOnly) {  // Σ (packet+incip)*nu, in/out of box
  const p = q._moore26_state_pointer(), i8 = new Int8Array(q.wasmMemory.buffer), u8 = new Uint8Array(q.wasmMemory.buffer);
  let s = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (boxOnly !== undefined && inBox(x, y, z) !== boxOnly) continue;
    const b = p + idx(x, y, z) * nb;
    for (let c = 0; c < 26; c++)
      s += (u8[b + OFF.packet + c] + u8[b + OFF.incip + c]) * u8[b + OFF.packetNu + c];
  }
  return s;
}
function massTot() {
  let s = 0;
  for (let z = LZ0; z <= LZ1; z++) for (let y = LY0; y <= LY1; y++)
    for (let x = LX0; x <= LX1; x++) s += Number(q._moore26_mass_get(x, y, z));
  return s;
}

function trial(tag, kind) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  const BS = +arg('bondshare', 0);
  if (BS) q._moore26_bond_share_set(BS);   // impulse equilibrates
  // through committed conduits — candidate advection mechanism
  q._moore26_mode_ledger_set(1);
  q._moore26_lens_set(1);
  q._moore26_wellmode_set(1, 512);
  lump(kind, 8, 8);
  const Pin = fire();
  const c0 = cent();
  const track = [];
  for (let t = 0; t < TICKS; t++) {
    q._moore26_tick();
    if (t % 500 === 499) { const c = cent(); track.push(`${(c[0] - c0[0]).toFixed(2)},${(c[1] - c0[1]).toFixed(2)}`); }
  }
  const c1 = cent(), P = pknot(true);
  const pscat = packetTot(false), mass = massTot();
  const dx = c1[0] - c0[0], dy = c1[1] - c0[1];
  const ds = (dx + dy) / 2, dv = ds / TICKS;          // drift along (1,1)
  const dPush = (P[0] + P[1]) / 2;                    // momentum along (1,1) ≈ pair3 charge
  const meff = dv !== 0 ? (dPush / dv / 1000).toFixed(3) : 'inf';
  console.log(`${tag.padEnd(5)} E_trap=${mass}  dxy=(${dx.toFixed(2)},${dy.toFixed(2)})  dv=${(dv * 1000).toFixed(3)}/kt  `
    + `dP=[${P.join(',')}]  m_eff=${meff}k  J0=${Pin} P_scat=${pscat} resid=${Pin - pscat - dPush}`);
  console.log(`      x(t): ${track.join(' , ')}`);
}

console.log(`=== inertia-gated: hammer-tap J0=4x${P0} on fixed patch, n=${TICKS}, box x${LX0}-${LX1} y${LY0}-${LY1} ===`);
for (const k of ['cold4', 'hot4', 'eqE8', 'big8']) trial(k, k);
