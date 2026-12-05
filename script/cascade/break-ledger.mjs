/* break-ledger — sealed census through string fracture.
 * String-tension fixture: A-knot .. L-cell saturated filament .. B-knot
 * kicked apart; watches whether the endpoint mass mint is funded
 * (winding -> mass conversion) or authored (unbookkept).
 *
 * Verification pass:
 *  --parity=even  shift fixture +1x onto the legal flight sublattice
 *                 (default odd = the canonical fixture; packet_set
 *                 refuses odd writes, so odd-site radiation could be
 *                 swallowed silently)
 *  --L=a,b,c      filament length sweep: is the -128 residual an O(1)
 *                 endpoint artifact or a proportional loss?
 *  --ctrl         control arm: qString=0 + no kick — the same census
 *                 without fracture (winding condensation baseline)
 * Census channels: mass, winding, heat, massFlight, packet*nu,
 * incip*nu, strainBank, charge + qExport[4].
 *
 * Run: node script/cascade/break-ledger.mjs [--parity=even] [--L=6,12,24]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const M = await loadM26();
const OFF = nodeOff(M);
const N = 36;
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = M._moore26_node_size();
const U16 = () => new Uint16Array(M.wasmMemory.buffer);
const U8 = () => new Uint8Array(M.wasmMemory.buffer);
const I32 = () => new Int32Array(M.wasmMemory.buffer);

function census() {
  const p = M._moore26_state_pointer(), u16 = U16(), u8 = U8(), i32 = I32();
  let m = 0, w = 0, h = 0, mf = 0, pk = 0, inc = 0, sb = 0, cg = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const b = p + idx(x, y, z) * nb;
    m += u16[(b + OFF.mass) >> 1]; h += u16[(b + OFF.heat) >> 1];
    cg += i32[(b + OFF.charge) >> 2];
    sb += i32[(b + OFF.strainBank) >> 2];
    for (let c = 0; c < 26; c++) {
      w += u16[(b + OFF.winding + 2 * c) >> 1];
      mf += u16[(b + OFF.massFlight + 2 * c) >> 1];
      pk += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
      inc += u8[b + OFF.incip + c] * (u8[b + OFF.incipNu + c] & 0x7f);
    }
  }
  const e = [0,1,2,3].map(i => Number(M._moore26_export_get(i)));
  return { m, w, h, mf, pk, inc, sb, cg, e };
}
const F = c => `m=${c.m} w=${c.w} h=${c.h} mf=${c.mf} pk=${c.pk} inc=${c.inc} sb=${c.sb} cg=${c.cg} exp=[${c.e}]`;

function trial(L, parity, ctrl) {
  initM26(M, N, N, N);
  M._moore26_wear_decay_set(0);
  M._moore26_catch_gate_set(2);
  M._moore26_string_set(ctrl ? 0 : 32);
  M._moore26_slack_set(2);
  M._moore26_openbox_set(3);
  const sh = parity === 'odd' ? 1 : 0;   // base fixture is even-parity
  const A = [4 + sh, 4, 16], B = [5 + L + sh, 5 + L, 16];
  const fil = Array.from({ length: L }, (_, k) => [5 + k + sh, 5 + k, 16]);
  for (const [x, y, z] of fil) {
    M._moore26_winding_set(x, y, z, 6, 128);
    M._moore26_winding_set(x, y, z, 7, 128);
  }
  M._moore26_mass_set(...A, 512); M._moore26_mass_set(...B, 512);
  if (!ctrl) {
    M._moore26_momentum_at_set(...A, 3, -200);
    M._moore26_momentum_at_set(...B, 3, +200);
  }
  const c0 = census();
  for (let t = 0; t < 60; t++) M._moore26_tick();
  const c1 = census();
  console.log(`L=${String(L).padStart(2)} ${parity}${ctrl ? ' CTRL' : '    '}  before: ${F(c0)}`);
  console.log(`                 after : ${F(c1)}`);
  console.log(`                 delta : m=${c1.m-c0.m} w=${c1.w-c0.w} h=${c1.h-c0.h} mf=${c1.mf-c0.mf} pk=${c1.pk-c0.pk} inc=${c1.inc-c0.inc} sb=${c1.sb-c0.sb} cg=${c1.cg-c0.cg} exp+=[${c1.e.map((v,i)=>v-c0.e[i])}]  resid(m+w+mf)=${(c0.m+c0.w+c0.mf)-(c1.m+c1.w+c1.mf)- (c1.e[1]-c0.e[1])}`);
}

const Ls = arg('L', '12').split(',').map(Number);
const par = arg('parity', 'odd');
const ctrl = arg('ctrl', 'no') === 'yes';
console.log(`=== break-ledger verify: parity=${par} L=${Ls} ctrl=${ctrl} ===`);
for (const L of Ls) trial(L, par, ctrl);
