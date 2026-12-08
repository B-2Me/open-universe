// ffbeam.mjs — beam-diffraction form factor: a committed TUBE line
// scatterer vs a ch6 packet beam. Nature's method: elastic scattering
// off an extended object -> angular distribution dσ/dΩ ~ |F(q)|^2,
// F(q) = FT of the density profile. A uniform line of length D has
// F(q) = sinc(q D/2) — the most tractable diffraction target.
//
// Target: tube along (1,-1,0) (perpendicular to the beam) centered
//   (TX,TY,TZ), half-length L, every cell committed (ch6..13=96).
// Beam: KPPS packets/tick on ch6 at (SX, y0, TZ) for BM ticks —
//   congestion-diverts (ev30) preserve nu -> angle-resolved elastic.
// Readout: per tick, every in-window packet past x>TX+1 tallied by
//   channel -> theta bins vs beam ch6=(1,1,0):
//   ch6->0deg, {10,12,14,16}->60deg, {8,9}->90deg,
//   {11,13,15,17}->120deg, ch7->180deg.
// q = 2k(nu) sin(theta/2); a line's F(q) minimum vs nu/theta is the
// diffraction signature.
//   --blank: vacuum control. --L=0: single committed cell.
// Run: node script/cascade/ffbeam.mjs --L=4 --nu=64 --beam=4
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = +arg('n', 32);
const TX = 10, TY = 16, TZ = 16, SX = +arg('sx', 8);
const L = +arg('L', 4), NU = +arg('nu', 64);
const Y0 = +arg('y0', 14);          // b=0 corridor for sx=8
const KPPS = +arg('beam', 4);       // packets per tick
const BM = +arg('bm', 12);          // beam-on ticks
const RUN = +arg('run', 40);        // total ticks (drain window)
const BLANK = +arg('blank', 0);
const NUWIN = [Math.max(2, NU * 0.6), NU * 1.6];
const THETA = { 6: 0, 10: 60, 12: 60, 14: 60, 16: 60, 8: 90, 9: 90,
                11: 120, 13: 120, 15: 120, 17: 120, 7: 180 };

initM26(q, N, N, N);
q._moore26_vac_rate_set(0);
q._moore26_reflect_set(255);
q._moore26_incip_ttl_set(120);
if (!BLANK) {
  for (let d = -L; d <= L; d++) {
    const c = [TX + d, TY - d, TZ];        // along (1,-1,0), perp to beam
    for (const ch of [6, 7, 8, 9, 10, 11, 12, 13])
      q._moore26_winding_set(...c, ch, 96);
  }
}
const nb = q._moore26_node_size(), NS = () => q._moore26_node_size();
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS() * N * N * N);
const IDX = (x, y, z) => (z * N * N + y * N + x) * nb;
const op = OFF.packet, on = OFF.packetNu;

const bins = { 0: 0, 60: 0, 90: 0, 120: 0, 180: 0 };
const ev = i => Number(q._moore26_events(i));
const e30a = ev(30), e50a = ev(50);
let launched = 0;
for (let t = 0; t < RUN; t++) {
  if (t < BM) {   // beam on
    for (let k = 0; k < KPPS; k++) {
      q._moore26_packet_set(SX, Y0, TZ, 6, 1);
      q._moore26_packet_nu_set(SX, Y0, TZ, 6, NU);
      launched++;
    }
  }
  q._moore26_tick();
  const h = heap();
  /* GRID-WIDE census: a diverted packet leaves the forward corridor —
   * 60deg cones exit +-x,+-z; backscatter goes upstream. Tally every
   * in-window packet anywhere, split at the object plane. */
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) {
      const p = h[i + op + c], pn = h[i + on + c];
      if (p > 0 && pn >= NUWIN[0] && pn <= NUWIN[1]) bins[THETA[c]] += p;
    }
  }
}
console.log(`ffbeam L=${L} nu=${NU} beam=${KPPS}x${BM} y0=${Y0} ${BLANK ? 'VACUUM' : ''}`);
const tot = Object.values(bins).reduce((a, b) => a + b, 0);
for (const [th, n] of Object.entries(bins))
  console.log(`  theta=${String(th).padStart(3)}deg  count=${String(n).padStart(5)}  frac=${tot ? (n / tot).toFixed(3) : '—'}`);
console.log(`  total=${tot} launched=${launched}  ev30(divert)=${ev(30) - e30a} ev50(decline)=${ev(50) - e50a}`);
