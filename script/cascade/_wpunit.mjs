/* _wpunit — unit-verify the qWavePress strain term:
 * one odd mass cell M + one committed even conduit C (face-adjacent).
 * qVacPol=0 so painted flux/fluxV persist EXACTLY to the press read.
 * Predicted per axis: ta2 = (F^2>>wp) capped |F|>>2  (strain, g=F-0)
 *                     ta  = (V^2>>wp) capped |V|>>2  (kinetic)
 * tt = sum; ev83 += 4*tt; C.flux -= 4*dbf, C.fluxV -= 4*dbt. */
import { loadM26, initM26 } from '../lib/m26.mjs';
const q = await loadM26();
const M = [4,5,4], C = [4,4,4];   /* M odd (13), C even (12), -y face pair */
const WP = 12, F = 1000, V = 800;
const pred = (x) => Math.min((x*x)>>WP, Math.abs(x)>>2);
const ta2 = pred(F), ta = pred(V);
initM26(q, 8, 8, 8);
q._moore26_vac_pol_set(0);
q._moore26_field_react_set(0);
q._moore26_wave_press_set(WP);
q._moore26_momentum_set(255);
q._moore26_winding_set(...C, 6, 64); q._moore26_winding_set(...C, 7, 64);
q._moore26_mass_set(...M, 30000);
/* arm 1: strain only (flux on axis 0) */
q._moore26_flux_set(...C, 0, F);
const e0 = q._moore26_events(83);
q._moore26_tick();
let fx = 0; for (let e=0;e<13;e++) fx += Math.abs(q._moore26_momentum_at_get(...M, e));
console.log(`arm strain-only: ev83Δ=${q._moore26_events(83)-e0} pred=${4*ta2} | ` +
  `fluxC=${q._moore26_flux_get(...C,0)} pred=${F-4*ta2} | |p|_M=${fx}`);
/* arm 2: + kinetic (fluxV on axis 1) — second tick adds ta */
const e1 = q._moore26_events(83);
q._moore26_flux_set(...C, 1, F);
q._moore26_fluxv_set(...C, 1, V);
q._moore26_tick();
let fx2 = 0; for (let e=0;e<13;e++) fx2 += Math.abs(q._moore26_momentum_at_get(...M, e));
console.log(`arm strain+kin: ev83Δ=${q._moore26_events(83)-e1} pred=${4*(ta2+ta)} | ` +
  `fluxC1=${q._moore26_flux_get(...C,1)} pred=${F-4*ta2} fluxV_C1=${q._moore26_fluxv_get(...C,1)} pred=${V-4*ta} | |p|_M=${fx2}`);
/* arm 3: dark null */
for (let e=0;e<13;e++) q._moore26_momentum_at_set(...M, e, 0);
const e2 = q._moore26_events(83);
q._moore26_tick();
console.log(`arm null: ev83Δ=${q._moore26_events(83)-e2} (expect 0 — conduit drained)`);
