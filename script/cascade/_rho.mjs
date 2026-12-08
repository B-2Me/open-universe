// _rho.mjs — radial density profile of the xsec bound object:
// census committed structure (winding>=qCommitMin) + incipient +
// mass in spherical shells around (TX,TY,TZ) after settle.
// rho(r) -> F(q) = 4*pi*int rho r^2 sin(qr)/(qr) dr  (printed at end).
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = +arg('n', 32), TX = 10, TY = 16, TZ = 16;
const M = +arg('m', 200) | 0, SETTLE = +arg('settle', 45);
initM26(q, N, N, N);
q._moore26_reflect_set(255); q._moore26_res_emit_set(1);
q._moore26_vac_rate_set(0); q._moore26_rung_shift_set(1);
q._moore26_incip_ttl_set(120); q._moore26_mode_ledger_set(1);
q._moore26_mass_set(TX, TY, TZ, M);
for (const [e, w] of [[3, 160], [4, 240], [5, 320]]) {
  q._moore26_winding_set(TX, TY, TZ, 2 * e, w);
  q._moore26_winding_set(TX, TY, TZ, 2 * e + 1, w);
}
for (let t = 0; t < SETTLE; t++) q._moore26_tick();
const nb = q._moore26_node_size();
const h = new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), nb * N * N * N);
const IDX = (x, y, z) => (z * N * N + y * N + x) * nb;
const ow = OFF.winding, om = OFF.mass, oi = OFF.incip || 0;
const RMAX = 16;
const shells = Array.from({ length: RMAX }, () => ({ com: 0, mass: 0, wsum: 0 }));
for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
  const r = Math.hypot(x - TX, y - TY, z - TZ), ri = Math.floor(r);
  if (ri >= RMAX) continue;
  const i = IDX(x, y, z);
  let mx = 0;
  for (let c = 0; c < 26; c++) if (h[i + ow + c] > mx) mx = h[i + ow + c];
  if (mx >= 32) shells[ri].com++;               // committed cell
  shells[ri].wsum += mx;
  for (let a = 0; a < 4; a++) shells[ri].mass += h[i + om + a] || 0;
}
let out = 'shell census (rho):\n';
for (let r = 0; r < RMAX; r++) {
  const s = shells[r];
  out += `  r=[${r},${r + 1}) committed=${s.com} mass=${s.mass} wsum=${s.wsum}\n`;
}
/* crude rho from committed counts: rho[r]=com/shell-volume */
const rho = shells.map((s, r) => s.com / Math.max(1, (4 / 3) * Math.PI * ((r + 1) ** 3 - r ** 3)));
/* F(q) = 4pi sum_r rho[r] r^2 sin(qr)/(qr) delta_r — normalize F(0)=1 */
const F = qq => { let s = 0, n0 = 0;
  for (let r = 0; r < RMAX; r++) { const rc = r + 0.5, w = rho[r] * rc * rc;
    s += w * (qq * rc === 0 ? 1 : Math.sin(qq * rc) / (qq * rc)); n0 += w; }
  return s / (n0 || 1); };
out += 'F(q) from committed-density (shell-midpoint):\n';
for (let qq = 0.2; qq <= 3.0; qq += 0.2) out += `  q=${qq.toFixed(1)} F=${F(qq).toFixed(3)}\n`;
console.log(out);
