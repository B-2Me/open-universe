/* halobind v2 — halo-cancellation binding test, grown not seeded.
 * Two mass anchors grow their wear halo under sustained ch6 feed
 * (transits wear conduit winding around each knot — the halo is
 * accrued structure, never hand-written).
 *
 * v2 symmetry fixes (referee pass):
 *  - Pair axis = z on N=33 (interior [3,29], midpoint z=16). Every
 *    anchor sits at (16,16,z), fed by its own emitter at (12,12,z)
 *    — 4 hops upstream on ch6 (1,1,0), 13 hops downstream to the
 *    shell, and |z-16| symmetric. IDENTICAL shell distances for
 *    every anchor in every arm — even-parity anchors only.
 *    (The v1 flaw: B near/far had 8 vs 2 downstream hops ->
 *    differential thermalization. N=32's midpoint is z=15.5 which
 *    forces asymmetric z-distances or odd-parity anchors.)
 *  - FLUX=1.0 deterministic feed + RNG reseeded per arm — every
 *    arm gets bit-identical input energy per emitter.
 *  - Feed-cut + relaxation: drive FEED ticks, cut, relax RELAX
 *    ticks, then census. Separates live-beam thermalization from
 *    a static post-cutoff mass defect.
 *  - Full closure: Ein (injected pknu + seeded mass) vs E_tot
 *    (all interior channels incl heat + strainBank) + sum(exp);
 *    clamp census counts cells pinned at register caps.
 *
 * Arms: v<z> single-emitter vac floors, v2n/v2f pair-feed vacs,
 *       i<z> iso anchors, near (z=14,18 d=4), far (z=10,22 d=12).
 * Run: node script/cascade/halobind.mjs [--feed=200] [--relax=200]
 *      [--heatflow=4] [--wearsplit=1] [--flux=1.0] [--arms=near,far]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 33, FEEDT = +arg('feed', 200), RELAX = +arg('relax', 200);
const FLUX = +arg('flux', 1.0);
const SHELL = 3, LO = SHELL, HI = N - 1 - SHELL;
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const I16 = () => new Int16Array(q.wasmMemory.buffer);
const I8 = () => new Int8Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
let s = 777;
const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

const K = z => [16, 16, z], E = z => [12, 12, z];    // anchor / its emitter
const ZN = [14, 18], ZF = [10, 22];                  // near d=4, far d=12
const ARMS = {};
for (const z of [14, 18, 10, 22]) {
  ARMS[`v${z}`] = { knots: [],    feed: [E(z)] };
  ARMS[`i${z}`] = { knots: [K(z)], feed: [E(z)] };
}
ARMS.v2n = { knots: [],           feed: ZN.map(E) };
ARMS.v2f = { knots: [],           feed: ZF.map(E) };
ARMS.near = { knots: ZN.map(K),   feed: ZN.map(E) };
ARMS.far  = { knots: ZF.map(K),   feed: ZF.map(E) };

let Ein = 0;
function seed(arm) {
  s = 777;                                     // deterministic per arm
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(SHELL);
  const HF = +arg('heatflow', 0);
  if (HF) q._moore26_heat_flow_set(HF);   // Laplacian conduction —
  // exactly conserved; lets parked cancellation heat reach the shell
  if (+arg('wearsplit', 0)) q._moore26_wearsplit_set(1); // honest nu/2
  // deposit — legacy 0 double-books wear (2x mint per caught quantum)
  Ein = 0;
  for (const k of ARMS[arm].knots) { q._moore26_mass_set(...k, 512); Ein += 512; }
  for (const e of ARMS[arm].feed)  { q._moore26_mass_set(...e, 512); Ein += 512; }
}
function feed(arm) {
  for (const [x, y, z] of ARMS[arm].feed) {
    if (rnd() >= FLUX) continue;
    q._moore26_packet_set(x, y, z, 6, 2);
    q._moore26_packet_nu_set(x, y, z, 6, 96);   // nu>=line(512) lands on the knot
    Ein += 2 * 96;
  }
}
function ledger() {
  const p = q._moore26_state_pointer(), u16 = U16(), u8 = U8(), i16 = I16(), i8 = I8(), i32 = I32();
  const L = { m: 0, w: 0, h: 0, mf: 0, pk: 0, inc: 0, sb: 0, cf: 0, cg: 0, p2: 0,
              clM: 0, clH: 0, clW: 0, clP: 0 };
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const b = p + idx(x, y, z) * nb;
      const m = u16[(b + OFF.mass) >> 1], h = u16[(b + OFF.heat) >> 1];
      L.m += m; L.h += h;
      if (m === 65535) L.clM++; if (h === 65535) L.clH++;
      L.sb += u16[(b + OFF.strainBank) >> 1];
      L.cg += i16[(b + OFF.charge) >> 1] < 0 ? -i16[(b + OFF.charge) >> 1] : i16[(b + OFF.charge) >> 1];
      for (let m2 = 0; m2 < 13; m2++) L.p2 += i32[(b + OFF.momentum + 4 * m2) >> 2] < 0
        ? -i32[(b + OFF.momentum + 4 * m2) >> 2] : i32[(b + OFF.momentum + 4 * m2) >> 2];
      for (let c = 0; c < 26; c++) {
        const w = u16[(b + OFF.winding + 2 * c) >> 1];
        L.w += w; if (w === 65535) L.clW++;
        L.mf += u16[(b + OFF.massFlight + 2 * c) >> 1];
        const pk = u8[b + OFF.packet + c];
        L.pk += pk * u8[b + OFF.packetNu + c]; if (pk === 255) L.clP++;
        L.inc += u8[b + OFF.incip + c] * (arg('ml', '1') === '1' ? u8[b + OFF.incipNu + c] : (u8[b + OFF.incipNu + c] & 0x7f));
        const cf = i8[b + OFF.chargeFlight + c]; L.cf += cf < 0 ? -cf : cf;
      }
    }
  L.E = L.m + L.w + L.h + L.mf + L.pk + L.inc + L.sb;   // full interior energy
  L.exp = [0, 1, 2, 3].map(i => Number(q._moore26_export_get(i)));
  return L;
}
const F = l => `m=${l.m} w=${l.w} h=${l.h} mf=${l.mf} pk=${l.pk} inc=${l.inc} sb=${l.sb} E=${l.E}`;
const CL = l => (l.clM || l.clH || l.clW || l.clP) ? ` CLAMP[m${l.clM} h${l.clH} w${l.clW} p${l.clP}]` : '';
const XT = l => l.exp[0] + l.exp[1] + l.exp[2] + l.exp[3];

const R = {}, EI = {};
const PHASE = t => t <= FEEDT ? 'feed' : 'cut ';
for (const arm of arg('arms', 'v14,v18,v10,v22,v2n,v2f,i14,i18,i10,i22,near,far').split(',')) {
  seed(arm);
  for (let t = 1; t <= FEEDT + RELAX; t++) {
    if (t <= FEEDT) feed(arm);
    q._moore26_tick();
    if (t % 100 === 0 || t === FEEDT + RELAX) {
      const L = ledger();
      console.log(`  ${arm.padEnd(4)} ${PHASE(t)} t=${String(t).padStart(3)} ${F(L)} exp=[${L.exp}]${CL(L)}`);
    }
  }
  R[arm] = ledger(); EI[arm] = Ein;
}
console.log(`\n=== halo verdicts v2 — post-cutoff static defect + closure ===`);
const KNOT = 512;
const has = (...a) => a.every(k => R[k]);
if (has('i14', 'i18', 'i10', 'i22', 'near', 'far', 'v14', 'v18', 'v10', 'v22', 'v2n', 'v2f')) {
  // static (post-relax) interior defect, netted on matched vac floors
  const stat = (pair, i1, i2, v1, v2, v2f) => {
    const pi = R[pair].E - R[v2f].E - 2 * KNOT;
    const si = (R[i1].E - R[v1].E - KNOT) + (R[i2].E - R[v2].E - KNOT);
    return { pi, si, d: pi - si };
  };
  const n = stat('near', 'i14', 'i18', 'v14', 'v18', 'v2n');
  const f = stat('far',  'i10', 'i22', 'v10', 'v22', 'v2f');
  console.log(`near: pair inc=${n.pi}  iso sum=${n.si}  static defect=${n.d}`);
  console.log(`far : pair inc=${f.pi}  iso sum=${f.si}  static defect=${f.d}`);
  console.log(`export deltas near: [${R.near.exp.map((e, i) => e - R.v2n.exp[i])}]  far: [${R.far.exp.map((e, i) => e - R.v2f.exp[i])}]`);
  console.log('defect<0 + near exp-delta>far = bound state radiated surplus');
}
for (const arm of Object.keys(R)) {
  const L = R[arm], tot = L.E + XT(L), resid = EI[arm] - tot;
  console.log(`  ${arm.padEnd(4)} Ein=${EI[arm]}  Eint=${L.E}  Xtot=${XT(L)}  resid=${resid}  |cg|=${L.cg} |cf|=${L.cf} |p|=${L.p2}`);
}
