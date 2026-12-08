/* _wpunit — unit-verify the qWavePress strain term:
 * one odd mass cell M + one committed even conduit C (face-adjacent).
 * qVacPol=0 so painted flux/fluxV persist EXACTLY to the press read.
 * Kinetic: ta  = (V^2>>wp)    capped |V|>>2
 * Strain : ta2 = (g^2>>(wp+vs)) capped |flux_ei|>>2  [vs=6 fallback
 *          when both pol knobs are 0 — same chain Phase 1d uses]
 * tt = sum over axes; ev83 += 4*tt; C.flux -= 4*dbf, C.fluxV -= 4*dbt. */
import { loadM26, initM26 } from '../lib/m26.mjs';
const q = await loadM26();
const M = [4,5,4], C = [4,4,4];   /* M odd (13), C even (12), -y face pair */
const WP = 12, VS = 6, F = 1000, V = 800;
const kpred = (x) => Math.min((x*x)>>WP, Math.abs(x)>>2);
const spred = (g, fv) => Math.min((g*g)>>(WP+VS), Math.abs(fv)>>2);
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
let t1 = spred(F, F);
console.log(`arm strain-only: ev83Δ=${q._moore26_events(83)-e0} pred=${4*t1} | ` +
  `fluxC=${q._moore26_flux_get(...C,0)} pred=${F-4*t1} | |p|_M=${fx} pred|p|=${4*t1}`);
/* arm 2: axis1 strain+kinetic + axis0 residual strain */
const e1 = q._moore26_events(83);
const f0 = q._moore26_flux_get(...C, 0);
q._moore26_flux_set(...C, 1, F);
q._moore26_fluxv_set(...C, 1, V);
const t2 = spred(f0, f0) + spred(F, F) + kpred(V);
q._moore26_tick();
let fx2 = 0; for (let e=0;e<13;e++) fx2 += Math.abs(q._moore26_momentum_at_get(...M, e));
console.log(`arm strain+kin: ev83Δ=${q._moore26_events(83)-e1} pred=${4*t2} | ` +
  `fluxC1=${q._moore26_flux_get(...C,1)} pred=${F-4*spred(F,F)} ` +
  `fluxV_C1=${q._moore26_fluxv_get(...C,1)} pred=${V-4*kpred(V)} | |p|_M=${fx2}`);
/* arm 3: residuals-only decay arm */
for (let e=0;e<13;e++) q._moore26_momentum_at_set(...M, e, 0);
const e2 = q._moore26_events(83);
const g0 = q._moore26_flux_get(...C,0), g1 = q._moore26_flux_get(...C,1),
      v1 = q._moore26_fluxv_get(...C,1);
const t3 = spred(g0,g0)+spred(g1,g1)+kpred(v1);
q._moore26_tick();
console.log(`arm residual: ev83Δ=${q._moore26_events(83)-e2} pred=${4*t3} ` +
  `(leftover strain+kinetic, not a mint)`);
