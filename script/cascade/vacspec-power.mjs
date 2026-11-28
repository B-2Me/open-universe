// vacspec-power.mjs — qVacSpec thermal power law P(h) + Wien scaling.
//
// The legacy mint (vacSpec=0) emits a delta at nu=h>>3 and its power
// is linear: P = (mints/tick)*nu ~ const-rate * h/8 -> P ~ h^1.
// qVacSpec opens three authored spectral channels; this harness
// measures whether they bend the power law toward a blackbody shape:
//   spec=0      point map: nu = h>>3 (control)
//   spec=15     derived floor coupling: geometric walk, mean nu = h/floor
//   spec=15|32  bit5 mode density: sum of 3 walks -> nu^2 peak
//   spec=15|16|32: + bit4 (1+n) Bose bunching / stimulated joins
//
// Per (arm, H): stiff thermostat (uniform bath re-seeded every TOPUP
// ticks), warmup WARM ticks, then MEAS ticks:
//   P(h)      = d ev51/dt   — minted-nu energy flux (radiated power)
//   mintRate  = d ev10/dt   — emission events per tick
//   <nu>emit  = ev51/ev10   — mean minted quantum
//   histogram of in-flight packetNu -> nu_peak (count + nu*count views)
//   frac255   — fraction of emitted population at the u8 ceiling
//               (Pattern #1: clamped points are EXCLUDED from the fit)
//
// Fit: log-log alpha over unclamped H; Wien ratio nu_peak/h.
// Run: node script/cascade/vacspec-power.mjs [--h=256,512,1024,2048,4096,8192]
//        [--specs=0,15,47,63] [--floor=128] [--rate=8] [--meas=200]
import { loadM26, initM26 } from '../lib/m26.mjs';
import { opts, loadConfig } from '../lib/p3.mjs';
const { opt, num } = opts(loadConfig());
const N = num('n', 16) | 0;
if ((N & (N - 1)) !== 0 || N < 8)
  throw new Error(`N=${N} rejected — moore26_init floors dims to pow2 ` +
    `(24 silently runs 16^3; bath()/census() writes then go OUT OF BOUNDS ` +
    `because the getters index z*W*H+y*W+x unmasked)`);
const HLIST = opt('h', '256,512,1024,2048,4096,8192').split(',').map(Number);
const SPECS = opt('specs', '0,15,47,63').split(',').map(Number);
const FLOOR = num('floor', 128) | 0;
const RATE = num('rate', 8) | 0;
const TOPUP = num('topup', 4) | 0;
const WARM = num('warm', 60) | 0;
const MEAS = num('meas', 200) | 0;

const q = await loadM26();
const ev = (i) => Number(q._moore26_events(i));

function pinDials(spec) {
  q._moore26_vac_floor_set(FLOOR);
  q._moore26_vac_rate_set(RATE);
  q._moore26_vac_spec_set(spec);
  q._moore26_vac_pol_set(0);
  q._moore26_heat_flow_set(0);
  q._moore26_res_emit_set(0);
  q._moore26_mode_ledger_set(0);
  q._moore26_incip_ttl_set(6);
  q._moore26_rung_shift_set(2);
  q._moore26_wear_decay_set(0);
  q._moore26_confine_set(0);
  q._moore26_absorb_set(0);
}
const bath = (H) => {
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++)
    q._moore26_heat_set(x, y, z, H);
};
const census = () => {
  const hist = {};
  let pkN = 0, pkE = 0, n255 = 0;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++)
    for (let c = 6; c < 18; c++) {
      const p = Number(q._moore26_packet_get(x, y, z, c));
      if (!p) continue;
      const nu = Number(q._moore26_packet_nu_get(x, y, z, c)) || 1;
      pkN += p; pkE += p * nu; hist[nu] = (hist[nu] || 0) + p;
      if (nu === 255) n255 += p;
    }
  return { hist, pkN, pkE, n255 };
};

console.log(`=== vacspec-power: floor=${FLOOR} rate=${RATE} topup=${TOPUP} ` +
  `warm=${WARM} meas=${MEAS} N=${N} ===`);
const rows = [];
for (const spec of SPECS) {
  console.log(`\n-- vacSpec=${spec} (${spec === 0 ? 'point map nu=h>>3' :
    `${spec & 15 ? 'derived floor walk' : 'authored walk'}${spec & 32 ? ' + nu^2 mode density' : ''}${spec & 16 ? ' + (1+n) bunching' : ''}`})`);
  console.log('   H      P(h)   mint/t   <nu>emit  <nu>air   nuPeak(c/e)  frac255');
  for (const H of HLIST) {
    initM26(q, N, N, N);
    pinDials(spec);
    bath(H);
    for (let t = 0; t < WARM; t++) {
      q._moore26_tick();
      if (t % TOPUP === TOPUP - 1) bath(H);
    }
    const e51a = ev(51), e10a = ev(10);
    for (let t = 0; t < MEAS; t++) {
      q._moore26_tick();
      if (t % TOPUP === TOPUP - 1) bath(H);
    }
    const d51 = ev(51) - e51a, d10 = ev(10) - e10a;
    const s = census();
    const P = d51 / MEAS, rate = d10 / MEAS;
    const nuEmit = d10 ? d51 / d10 : 0;
    const nuAir = s.pkN ? s.pkE / s.pkN : 0;
    let pkC = 0, pkE2 = 0, cBest = 0, eBest = 0;
    for (const [nu, n] of Object.entries(s.hist)) {
      if (n > cBest) { cBest = n; pkC = +nu; }
      if (+nu * n > eBest) { eBest = +nu * n; pkE2 = +nu; }
    }
    const f255 = s.pkN ? s.n255 / s.pkN : 0;
    rows.push({ spec, H, P, rate, nuEmit, nuAir, pkC, pkE: pkE2, f255 });
    console.log(`${String(H).padStart(5)}  ${P.toFixed(1).padStart(9)} ${rate.toFixed(1).padStart(7)}` +
      ` ${nuEmit.toFixed(2).padStart(8)}  ${nuAir.toFixed(2).padStart(7)}  ${String(pkC).padStart(4)}/${String(pkE2).padStart(4)}` +
      `   ${(f255 * 100).toFixed(2)}%`);
  }
}

// ---- fits: log-log alpha over UNCLAMPED points only (Pattern #1) ----
console.log(`\n=== fits (clamped points frac255>5% excluded) ===`);
for (const spec of SPECS) {
  const rs = rows.filter(r => r.spec === spec);
  const ok = rs.filter(r => r.f255 <= 0.05 && r.P > 0);
  let alpha = NaN;
  if (ok.length >= 2) {
    let sx = 0, sy = 0, sxx = 0, sxy = 0;
    for (const r of ok) {
      const lx = Math.log(r.H), ly = Math.log(r.P);
      sx += lx; sy += ly; sxx += lx * lx; sxy += lx * ly;
    }
    const n = ok.length;
    alpha = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  }
  const wien = rs.map(r => `h=${r.H}:${(r.pkE / r.H).toFixed(3)}`).join(' ');
  console.log(`spec=${String(spec).padStart(2)}  alpha=${isNaN(alpha) ? ' n/a (<2 unclamped)' : alpha.toFixed(2)}` +
    `  fitted over ${ok.length} pts  |  Wien nu_peakE/h: ${wien}`);
}
console.log(`\nreference: nature alpha=4 (Stefan-Boltzmann), Wien hnu/kT=2.82; ` +
  `legacy point map predicts alpha~1 below the h=2040 clamp.`);
