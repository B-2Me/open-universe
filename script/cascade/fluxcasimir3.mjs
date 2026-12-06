/* fluxcasimir3 — the REAL force readout: quadratic wave pressure
 * (qWavePress) on a two-plate cavity, driven by a maintained bath.
 *
 * The geometry (inherited from fluxcasimir2) decouples cleanly:
 *   wire  : links (X0+k,Y0+k,16) k=0..39 committed ch6/7 — one
 *           continuous diagonal medium
 *   plateA: odd cell (x1+1,y1,16) — face-adjacent to link i1
 *           (at its -x face => pushes +x, EXTERIOR-side link) and
 *           link i1+1 (at its +y face => pushes -y, INTERIOR-side)
 *   plateB: odd cell (x2+1,y2,16) — pushes +x off link i2
 *           (interior-side), -y off link i2+1 (exterior-side)
 *
 * So each plate is its own differential pressure gauge:
 *   inward press on A ∝ fxA + fyA   (fxA~u_ext, fyA~-u_int)
 *   inward press on B ∝ -(fxB+fyB)
 * Under symmetric noise (u_in = u_out) both net to ~0 — the
 * built-in null. Under a low-k bath at small L the interior is
 * dark (fluxcav-modes: mode filtering confirmed) => exterior
 * press wins => NET INWARD force = the Casimir sign.
 *
 * qWavePress debits 4*v_a^2>>shift per axis from the conduit's
 * own fluxV — weak quadratic drain (the shift tunes wall
 * reflectivity), NOT the RX=2 total absorber that broke v1/v2.
 *
 * Run: node script/cascade/fluxcasimir3.mjs
 *      [--Ls=6,10,14,18] [--vs=3] [--wp=18] [--amp=400]
 *      [--settle=80] [--ticks=300] [--plate=30000] [--seed=1]
 *      [--T0=96]   bath drive period (0=white noise control)
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64, N = W;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const I16 = () => new Int16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
let rs0 = (+arg('seed', 1)) >>> 0 || 1;

const VS = +arg('vs', 3), WP = +arg('wp', 15), AMP = +arg('amp', 2500);
const SETTLE = +arg('settle', 80), TICKS = +arg('ticks', 300);
const PMASS = +arg('plate', 30000), WEAR = 64;
const LS = arg('Ls', '6,10,14,18').split(',').map(Number);
const T0 = +arg('T0', 96);
const SRC = arg('src', 'ends');            /* 'ends' = bath at far
    * ends (Casimir geometry); 'mid' = coherent drive injected at
    * the two interior links adjacent to the pins — lights the
    * cavity alone with the exterior dark. If force follows mode
    * occupancy, 'mid' should push both plates OUTWARD (net
    * negative inward), peaking at the cavity resonance
    * T0 ~ 2L/c with c~0.31 links/tick. */
const KAPPA = +arg('kappa', 0.3);          /* leaky-Dirichlet pin
    * strength at links i1,i2 — makes the interior a true bounded
    * cavity (0 disables). The plate press then reads the real
    * spectral asymmetry across the boundary, not just a marked
    * span's absorption shadow. */
const WLEN = 40, I1 = 12;
const X0 = 12, Y0 = 12;

const VE = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const VX = VE.map(v => v[0]), VY = VE.map(v => v[1]);
const wire = [];
for (let k = 0; k < WLEN; k++) wire.push([X0 + k, Y0 + k, 16]);

function run(L, T0) {
  const i2 = I1 + L;
  const PA = [wire[I1][0] + 1, wire[I1][1], 16];
  const PB = [wire[i2][0] + 1, wire[i2][1], 16];
  const interior = wire.slice(I1 + 1, i2);   /* strictly between plates */
  const exterior = wire.slice(1, I1).concat(wire.slice(i2 + 1, WLEN - 1));
                                             /* excl. driven end links */
  initM26(q, W, W, W);
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(WP);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  for (const c of wire) { q._moore26_winding_set(...c, 6, WEAR); q._moore26_winding_set(...c, 7, WEAR); }
  q._moore26_mass_set(...PA, PMASS);
  q._moore26_mass_set(...PB, PMASS);
  let rs = rs0;
  const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  const eL = wire[0], eR = wire[WLEN - 1];
  const pin = (c) => { for (let a = 0; a < 3; a++) {
    q._moore26_flux_set(...c, a, Math.round(q._moore26_flux_get(...c, a) * (1 - KAPPA)));
    q._moore26_fluxv_set(...c, a, Math.round(q._moore26_fluxv_get(...c, a) * (1 - KAPPA)));
  } };
  let eIn = 0, eOut = 0, n = 0;
  const fxA = [], fyA = [], fxB = [], fyB = [];
  for (let t = 1; t <= TICKS; t++) {
    for (let a = 0; a < 3; a++) {
      if (SRC === 'mid') {
        const s = Math.round(AMP * Math.sin(2 * Math.PI * t / T0));
        q._moore26_fluxv_set(...wire[I1 + 1], a, s);
        q._moore26_fluxv_set(...wire[i2 - 1], a, s);
      } else if (T0 > 0) {
        const s = Math.round(AMP * Math.sin(2 * Math.PI * t / T0));
        q._moore26_fluxv_set(...eL, a, s);
        q._moore26_fluxv_set(...eR, a, s);
      } else {   /* white bath: INDEPENDENT draws at each end */
        q._moore26_fluxv_set(...eL, a, Math.round(AMP * (2 * rnd() - 1)));
        q._moore26_fluxv_set(...eR, a, Math.round(AMP * (2 * rnd() - 1)));
      }
    }
    if (KAPPA > 0) { pin(wire[I1]); pin(wire[i2]); }
    q._moore26_tick();
    if (t > SETTLE) {
      const p = q._moore26_state_pointer(), i16 = I16(), i32 = I32();
      const fv2 = (c) => { const b = p + idx(...c) * nb; let s = 0;
        for (let a = 0; a < 3; a++) { const v = i16[(b + OFF.fluxV + 2 * a) >> 1]; s += v * v; } return s; };
      for (const c of interior) eIn += fv2(c);
      for (const c of exterior) eOut += fv2(c);
      n++;
      const f = (c, V) => { const b = p + idx(...c) * nb; let s = 0;
        for (let e = 3; e <= 8; e++) s += i32[(b + OFF.momentum + 4 * e) >> 2] * V[e - 3]; return s; };
      fxA.push(f(PA, VX)); fyA.push(f(PA, VY));
      fxB.push(f(PB, VX)); fyB.push(f(PB, VY));
    }
  }
  const mn = a => a.length ? a.reduce((x, y) => x + y) / a.length : 0;
  const end = a => a.length ? a[a.length - 1] : 0;
  /* registers INTEGRATE the delivered press and slowly bleed via
   * stall-denial — the END value (net impulse) is the honest
   * readout; the window mean is shown for context. Below the
   * quadratic threshold |v|=2^(wp/2) the press is force-blind. */
  const rIn = eIn / (interior.length || 1), rOut = eOut / (exterior.length || 1);
  /* inward impulse: A reads u(i1 ext) as +x vs u(i1+1 int) as -y;
   * B reads u(i2 int) as +x vs u(i2+1 ext) as -y. */
  const inA = end(fxA) + end(fyA), inB = -(end(fxB) + end(fyB));
  console.log(`  L=${String(L).padStart(2)} T0=${String(T0).padStart(3)} src=${SRC}` +
    `  u_in/u_out=${(rIn / (rOut || 1)).toFixed(3)}` +
    `  JxA=${end(fxA).toFixed(0)} JyA=${end(fyA).toFixed(0)}` +
    `  JxB=${end(fxB).toFixed(0)} JyB=${end(fyB).toFixed(0)}` +
    `  inwardA=${inA.toFixed(0)} inwardB=${inB.toFixed(0)}` +
    `  ev83=${q._moore26_events(83)}`);
  return rIn / (rOut || 1);
}
console.log(`=== fluxcasimir3: quadratic wave press, force readout ===`);
console.log(`    wire=${WLEN} links, plates at links ${I1},${I1}+L, amp=${AMP}, wp=${WP}, pmass=${PMASS}`);
for (const L of LS) run(L, T0);
for (const L of LS) run(L, 0);   /* white-noise null control */
