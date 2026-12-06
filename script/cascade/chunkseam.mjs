/* chunkseam — continuity audit at the 8^3 quiescence boundary.
 *
 * C-side baseline (audited): build_proc covers live ∪ full 3^3 halo —
 * every 1-cell hop lands inside a processed chunk, so no cross-chunk
 * flight can stall on an unprocessed destination. The open question is
 * CONSERVATION across the seam: does ΔE_dest equal the quantum that
 * crossed, per channel path, or does something leak at the boundary?
 *
 * Cases:
 *   F  face-cross flight:  packet at (7,y,z) ch10 (+1,0,+1) -> (8,y,z+1)
 *      crosses 1 chunk seam (chunk x:0->1)
 *   E  edge-cross flight:  packet at (7,7,16) ch6 (+1,+1,0) -> (8,8,16)
 *      crosses 2 seams into an EDGE-adjacent chunk
 *   D  donation seam:      packet caught by mass at even (7,12,16) —
 *      even->odd donation pk>>2 lands on odd (8,12,16) across the seam
 *   H  heat conduction:    hot cell at a face seam — Laplacian heat
 *      must conduct across the chunk boundary (heatflow=4)
 *   Q  quiescent entry:    packet aimed into a chunk that has never been
 *      live — verify it keeps flying (halo processes it), not freezes
 *
 * Ledger per chunk: E = m + h + w + charge + packet·nu + incip·nu +
 * massFlight. Resid = ΔE_dst - (what crossed); any nonzero resid is a
 * seam leak.
 *
 * Run: node script/cascade/casimir.mjs... no — chunkseam.mjs [--n=8]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 8), SHELL = 3;
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
const CH = 8, CN = N / CH;                      // chunk size, chunks/axis

function init() {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(SHELL);
  q._moore26_heat_flow_set(4);
  q._moore26_wearsplit_set(1);
}

/* per-chunk energy ledger — 4^3 chunk array of totals */
function ledger() {
  const p = q._moore26_state_pointer(), u8 = U8(), u16 = U16(), i32 = I32();
  const L = new Float64Array(CN * CN * CN);
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const b = p + idx(x, y, z) * nb;
      let e = u16[(b + OFF.mass) >> 1] + u16[(b + OFF.heat) >> 1]
            + i32[(b + OFF.strainBank) >> 2];
      for (let c = 0; c < 26; c++) {
        e += u16[(b + OFF.winding + 2 * c) >> 1]
           + u16[(b + OFF.massFlight + 2 * c) >> 1]
           + u8[b + OFF.packet + c] * (u8[b + OFF.packetNu + c] & 0x7f)
           + u8[b + OFF.incip + c] * (u8[b + OFF.incipNu + c] & 0x7f);
      }
      L[(z >> 3) * CN * CN + (y >> 3) * CN + (x >> 3)] += e;
    }
  return L;
}
const ci = (x, y, z) => ((z >> 3) * CN * CN) + ((y >> 3) * CN) + (x >> 3);
const EXP = () => [0, 1, 2, 3].map(i => Number(q._moore26_export_get(i)));

function runCase(name, seed) {
  init();
  seed();
  const frames = [ledger()];
  for (let t = 1; t <= TICKS; t++) { q._moore26_tick(); frames.push(ledger()); }
  console.log(`\n=== ${name} ===`);
  const tot0 = frames[0].reduce((a, b) => a + b, 0);
  for (let t = 1; t <= TICKS; t++) {
    const nz = [];
    for (let i = 0; i < CN ** 3; i++) {
      const d = frames[t][i] - frames[t - 1][i];
      if (d) nz.push(`c(${i % CN},${(i / CN | 0) % CN},${(i / (CN * CN)) | 0}):${d > 0 ? '+' : ''}${d}`);
    }
    const tot = frames[t].reduce((a, b) => a + b, 0);
    if (nz.length) console.log(`  t=${t} ${nz.join('  ')}  | tot=${tot} exp=[${EXP()}]`);
  }
  const totT = frames[TICKS].reduce((a, b) => a + b, 0);
  console.log(`  total: ${tot0} -> ${totT}  dE=${totT - tot0}  exp=[${EXP()}]`);
}

const CASES = arg('cases', 'F,E,D,H,Q').split(',');
console.log(`=== chunkseam: N=${N} chunks=${CN}^3 of 8^3, n=${TICKS} ===`);
for (const c of CASES) {
  if (c === 'F') runCase('F face-cross (7,13,16)+ch10 -> (8,13,17)',
    () => { q._moore26_packet_set(7, 13, 16, 10, 1); q._moore26_packet_nu_set(7, 13, 16, 10, 96); });
  if (c === 'E') runCase('E edge-cross (7,7,16)+ch6 -> (8,8,16)',
    () => { q._moore26_packet_set(7, 7, 16, 6, 1); q._moore26_packet_nu_set(7, 7, 16, 6, 96); });
  if (c === 'D') runCase('D donation: catch@even(7,12,17) -> odd(8,12,17) x-seam',
    () => { q._moore26_mass_set(7, 12, 17, 512);
            q._moore26_packet_set(6, 12, 16, 10, 4); q._moore26_packet_nu_set(6, 12, 16, 10, 96); });
  if (c === 'H') runCase('H heat seam: hot cell (7,20,16) conducts into chunk x=1',
    () => { q._moore26_heat_set(7, 20, 16, 4000); });
  if (c === 'Q') runCase('Q quiescent entry: (24,24,4)+ch8 (+1,-1,0) into chunk y=2',
    () => { q._moore26_packet_set(24, 24, 4, 8, 1); q._moore26_packet_nu_set(24, 24, 4, 8, 96); });
}
