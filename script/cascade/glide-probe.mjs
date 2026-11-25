/* glide-probe — does a FREE-COASTING bound body's clock advance?
 *
 * The path probe showed the phase clock tracks kick WORK
 * (~15-25x under continuous kicks), not displacement.  But the
 * kicks were continuous — this probe separates "work of being
 * accelerated" from "sustained drift": ONE kick, then a long
 * unpowered glide, measuring phase advance per tick and per cell
 * while the lump coasts on residual momentum.
 *
 * Arms: (a) stationary control — phase rate at rest;
 *       (b) kick once, measure phase rate over the glide window
 *           while displacement is still accumulating;
 *       (c) post-coast — after drift stalls, rate should return
 *           to the stationary floor.
 *
 * Usage: node script/cascade/glide-probe.mjs [--w=64] [--glide=300]
 */
import { loadM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = parseInt(arg('w', '64')), GLIDE = parseInt(arg('glide', '300'));
const C = W >> 1, R = 3, LM = 256, LW = 96, P0 = 137;

q._moore26_init(W, W, W);
q._moore26_momentum_set(255);
{
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const x = C + dx, y = C + dy, z = C + dz;
    q._moore26_mass_set(x, y, z, LM);
    q._moore26_phase_set(x, y, z, P0);
    q._moore26_bondpar_set(x, y, z, 127);
    for (let e = 3; e < 6; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, LW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, LW);
    }
  }
}

function snap() {
  let nx = 0, ny = 0, nz = 0, den = 0, sx = 0, sy = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const m = q._moore26_mass_get(x, y, z);
    if (!m) continue;
    nx += x * m; ny += y * m; nz += z * m; den += m;
    const th = q._moore26_phase_get(x, y, z) * Math.PI * 2 / 512;
    sx += m * Math.cos(th); sy += m * Math.sin(th);
  }
  const cph = Math.atan2(sy, sx);
  return { cx: nx / den, cy: ny / den, cz: nz / den, mass: den,
           cphase: ((cph < 0 ? cph + 2 * Math.PI : cph) * 512 / (2 * Math.PI)) };
}
const dphase = (a, b) => { let d = b.cphase - a.cphase; if (d > 256) d -= 512; if (d < -256) d += 512; return d; };
const ddisp = (a, b) => Math.hypot(b.cx - a.cx, b.cy - a.cy, b.cz - a.cz);

for (let t = 0; t < 10; t++) q._moore26_tick();

/* (a) stationary control */
const s0 = snap();
for (let t = 0; t < 60; t++) q._moore26_tick();
const s1 = snap();
console.log(`stationary: 60t  dphase=${dphase(s0, s1).toFixed(1)} (${(dphase(s0, s1) / 60).toFixed(3)}/tick)`);

/* (b) one kick, then unpowered glide — sample rate every 25t */
let c = snap();
for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
  const kx = Math.round(c.cx) + dx, ky = Math.round(c.cy) + dy, kz = Math.round(c.cz) + dz;
  const odd = ((kx + ky + kz) & 1) !== 0;
  q._moore26_momentum_at_set(kx, ky, kz, 0, (odd ? 3200 : 400));
}
console.log(`single kick applied at c=(${c.cx.toFixed(1)},${c.cy.toFixed(1)},${c.cz.toFixed(1)}) — coasting ${GLIDE}t`);
let prev = snap();
for (let t = 25; t <= GLIDE; t += 25) {
  for (let k = 0; k < 25; k++) q._moore26_tick();
  const cur = snap();
  console.log(`  glide t=${String(t).padStart(3)}: dphase=${dphase(prev, cur).toFixed(1)}/25t (${(dphase(prev, cur) / 25).toFixed(3)}/tick)  disp=${ddisp(prev, cur).toFixed(2)}/25t  c=(${cur.cx.toFixed(1)},${cur.cy.toFixed(1)},${cur.cz.toFixed(1)}) mass=${cur.mass}`);
  prev = cur;
}
process.exit(0);
