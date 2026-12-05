/* halobind — halo-cancellation binding test, grown not seeded.
 * Two mass anchors grow their wear halo under sustained ch6 feed
 * (transits wear conduit winding around each knot — the halo is
 * accrued structure, never hand-written).  Five arms:
 *   isoA / isoBn / isoBf   single anchor controls
 *   near   A + B at d=4  — halos overlap as they grow
 *   far    A + B at d=10 — independent baseline
 *
 * Feed geometry (Pattern-3 safe): every anchor gets an identical
 * emitter on its own ch6 (+1,+1,0) diagonal; paths never cross the
 * other anchor.  Metric: interior census of all structure channels
 * + cumulative qExport.  If E(near) < E(isoA)+E(isoBn) the overlap
 * shed surplus (halo cancellation); if >= it, binding stores.
 *
 * Run: node script/cascade/halobind.mjs [--n=400]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 24, TICKS = +arg('n', 400), FLUX = +arg('flux', 0.9);
const SHELL = 3, LO = SHELL, HI = N - 1 - SHELL;
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
let s = 777;
const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

const A  = [8, 12, 12], BN = [12, 12, 12], BF = [18, 12, 12];
const EA = [4, 8, 12],  EN = [8, 8, 12],   EF = [14, 8, 12];   // ch6 emitters
const ARMS = {
  vacA:  { knots: [],         feed: [EA] },       // per-emitter vacuum floors
  vacBn: { knots: [],         feed: [EN] },
  vacBf: { knots: [],         feed: [EF] },
  vac2:  { knots: [],         feed: [EA, EN] },   // background wear, 2 emitters (near feed set)
  vac2f: { knots: [],         feed: [EA, EF] },   // background wear, far feed set
  isoA:  { knots: [A],        feed: [EA] },
  isoBn: { knots: [BN],       feed: [EN] },
  isoBf: { knots: [BF],       feed: [EF] },
  near:  { knots: [A, BN],    feed: [EA, EN] },
  far:   { knots: [A, BF],    feed: [EA, EF] },
};

function seed(arm) {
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
  for (const k of ARMS[arm].knots)  q._moore26_mass_set(...k, 512);   // line~32 < nu: absorbable
  for (const e of ARMS[arm].feed)   q._moore26_mass_set(...e, 512);   // emitter mass
}
function feed(arm) {
  for (const [x, y, z] of ARMS[arm].feed) {
    if (rnd() >= FLUX) continue;
    q._moore26_packet_set(x, y, z, 6, 2);
    q._moore26_packet_nu_set(x, y, z, 6, 96);   // nu>=line(512) lands on the knot
  }
}
function ledger() {
  const p = q._moore26_state_pointer(), u16 = U16(), u8 = U8();
  const L = { m: 0, w: 0, h: 0, mf: 0, pk: 0, inc: 0 };
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const b = p + idx(x, y, z) * nb;
      L.m += u16[(b + OFF.mass) >> 1]; L.h += u16[(b + OFF.heat) >> 1];
      for (let c = 0; c < 26; c++) {
        L.w += u16[(b + OFF.winding + 2 * c) >> 1];
        L.mf += u16[(b + OFF.massFlight + 2 * c) >> 1];
        L.pk += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
        L.inc += u8[b + OFF.incip + c] * (arg('ml', '1') === '1' ? u8[b + OFF.incipNu + c] : (u8[b + OFF.incipNu + c] & 0x7f));
      }
    }
  L.E = L.m + L.w + L.mf + L.pk + L.inc;
  L.exp = [0,1,2,3].map(i => Number(q._moore26_export_get(i)));
  return L;
}
const F = l => `m=${l.m} w=${l.w} h=${l.h} mf=${l.mf} pk=${l.pk} inc=${l.inc} E=${l.E}`;

const R = {};
for (const arm of arg('arms', 'vacA,vacBn,vacBf,vac2,vac2f,isoA,isoBn,isoBf,near,far').split(',')) {
  seed(arm);
  for (let t = 1; t <= TICKS; t++) {
    feed(arm);
    q._moore26_tick();
    if (t % 100 === 0) { const L = ledger(); console.log(`  ${arm.padEnd(5)} t=${String(t).padStart(3)} ${F(L)} exp=[${L.exp}]`); }
  }
  R[arm] = ledger();
}
console.log('\n=== halo verdicts — grown structure net of vacuum wear floor ===');
const KNOT = 512;   // emitter mass already sits in the vac floors
const has = (...a) => a.every(k => R[k]);
if (has('isoA', 'isoBn', 'isoBf', 'near', 'far', 'vacA', 'vacBn', 'vacBf', 'vac2', 'vac2f')) {
  const haloA  = R.isoA.E  - R.vacA.E  - KNOT;
  const haloBn = R.isoBn.E - R.vacBn.E - KNOT;
  const haloBf = R.isoBf.E - R.vacBf.E - KNOT;
  const haloNear = R.near.E - R.vac2.E - 2 * KNOT;
  const haloFar  = R.far.E  - R.vac2f.E - 2 * KNOT;
  console.log(`grown increment: A=${haloA} Bn=${haloBn} Bf=${haloBf} near=${haloNear} far=${haloFar}`);
  console.log(`near defect: ${haloNear} - (${haloA}+${haloBn}) = ${haloNear - haloA - haloBn}`);
  console.log(`far  defect: ${haloFar} - (${haloA}+${haloBf}) = ${haloFar - haloA - haloBf}`);
  console.log('Δ<0 = overlap sheds grown structure (halo cancellation); Δ>=0 = additive/costly');
}
for (const arm of Object.keys(R)) {
  const L = R[arm];
  console.log(`  ${arm.padEnd(5)} FINAL ${F(L)}  exp=[${L.exp}]`);
}
