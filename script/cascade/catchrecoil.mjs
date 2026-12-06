/* catchrecoil — does qCatchRecoil route absorption impulse onto
 * the odd knot (radiation pressure) rather than the even conduit?
 *
 * Step 1 (beam push): odd knot m=800 at (15,16,16). Packets hop
 * once then arm — so a "beam" = sustained injection directly onto
 * the knot's upstream conduits (14,16,16) and (15,15,16) on ch6
 * (+1,+1,0): the packet arms on the conduit, confirms next tick,
 * kick routes to the knot under cr=1. Arms:
 *   cr=0 baseline (kicks park on conduits; flux-drag still eats)
 *   cr=1 (confirm/reflect/catch kicks route to odd mass neighbor)
 * Readout: knot momentum[3] + position s=x+y + conduit |p| pool.
 *
 * Step 2 (Le Sage coasting drag): knot m=800 p3=500 (p/m=0.63)
 * marches +x+y through dense isotropic even-only bath vs vacuum.
 * Measure p3(t) decay while in-box (knot exits ~t=15-20 on 32^3).
 *
 * Run: node script/cascade/catchrecoil.mjs [--n=30]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 30);
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
const KNOT = [15, 16, 16], M0 = 800, NU = 96;
const SRC = [[14, 16, 16], [15, 15, 16]];  /* upstream face conduits (even) */

function knot() {
  const p = q._moore26_state_pointer(), u16 = U16(), i32 = I32();
  let best = 0, bs = 0, bp3 = 0, bx = 0, by = 0;
  for (let z = 14; z <= 18; z++) for (let y = 6; y <= 28; y++) for (let x = 6; x <= 28; x++) {
    if (!((x + y + z) & 1)) continue;
    const b = p + idx(x, y, z) * nb;
    const m = u16[(b + OFF.mass) >> 1];
    if (m > best) { best = m; bs = x + y; bp3 = i32[(b + OFF.momentum + 4 * 3) >> 2]; bx = x; by = y; }
  }
  return { s: bs, m: best, p3: bp3, x: bx, y: by };
}

function conduitP() {
  const p = q._moore26_state_pointer(), i32 = I32();
  let tot = 0;
  for (const [dx, dy, dz] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]) {
    const b = p + idx(KNOT[0] + dx, KNOT[1] + dy, KNOT[2] + dz) * nb;
    for (let e = 0; e < 13; e++) { const v = i32[(b + OFF.momentum + 4 * e) >> 2]; tot += v < 0 ? -v : v; }
  }
  return tot;
}

function scene(cr, beam, bath, p0) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_catch_recoil_set(cr);
  q._moore26_reflect_set(128);               /* reflection arm live in both */
  q._moore26_mass_set(...KNOT, M0);
  if (p0) q._moore26_momentum_at_set(...KNOT, 3, p0);
  const traj = [];
  for (let t = 1; t <= TICKS; t++) {
    if (beam) for (const [x, y, z] of SRC) {
      q._moore26_packet_set(x, y, z, 6, 1);
      q._moore26_packet_nu_set(x, y, z, 6, NU);
    }
    if (bath) {   /* isotropic bath ahead of the march — even cells only */
      for (let i = 0; i < 80; i++) {
        const x = 15 + (i * 7) % 13, y = 15 + (i * 11) % 12, z = 14 + (i % 5);
        if ((x + y + z) & 1) { const c = 6 + (i * 5) % 12; q._moore26_packet_set(x, y, z, c, 1); q._moore26_packet_nu_set(x, y, z, c, NU); }
      }
    }
    q._moore26_tick();
    const k = knot();
    if (k.m === 0) { traj.push({ t, ...k, cp: 0 }); break; }
    if (t % 5 === 0 || t === TICKS) traj.push({ t, ...k, cp: conduitP() });
    if (k.s > 50) break;
  }
  return traj;
}

console.log(`=== catchrecoil: knot m=${M0} at (15,16,16), conduit injection ch6 nu=${NU} ===`);
for (const [tag, cr] of [['cr=0', 0], ['cr=1', 1]]) {
  const tr = scene(cr, true, false, 0);
  for (const r of tr)
    console.log(`  beam ${tag} t=${r.t} knot(${r.x},${r.y}) m=${r.m} p3=${r.p3} s=${r.s} conduitP=${r.cp}`);
}
console.log('--- coasting drag: p3=500 (p/m=0.63), cr=1 ---');
for (const [tag, bath] of [['vacuum', 0], ['bath', 1]]) {
  const tr = scene(1, false, bath, 500);
  for (const r of tr)
    console.log(`  ${tag} t=${r.t} knot(${r.x},${r.y}) m=${r.m} p3=${r.p3} s=${r.s} disp=${r.s - 31}`);
}
