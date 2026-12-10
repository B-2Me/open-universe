// wireless.mjs — free-space 3D EM radiation & reception ("wireless
// Faraday"): an oscillating odd antenna radiates a qVacWave vacuum
// wave across EMPTY space (no connecting wire) into a charged
// detector loop.
//
// TX: odd cell ANT driven flux[0] = AMP*sin(2pi t/T0). qVacPol's
//   write side (dial gate opened to vacuum by qVacWave) deposits
//   the antenna's Delta-flux onto all 6 face-adjacent bare even
//   cells -> spherical wave. --dipole=1 adds a second antenna
//   anti-phase for a real dipole pattern.
// LINK: 16 cells of bare vacuum — nothing painted between x=10..23.
// RX: charged odd DET bracketed by committed pickup evens C-/C+ and
//   mass targets T-/T+. The arriving wave's Delta-flux on DET's face
//   evens fires qMagInd Lenz EMF: charge DET->T- when dflux>0,
//   DET->T+ when dflux<0 — alternating accumulation IS the AC read.
//
// Smoking gun = delayed causality: charge must sit static until the
// front crosses ~15 cells (t ~ 15/c_vac ~ 22 ticks), then T- and T+
// must ALTERNATE accumulating with the drive phase.
//
// Controls: --vw=0 (no vacuum wave), --vp=0 (no poling write),
//   --ind=0 (no EMF readout), --pickup=0 (uncommitted C cells —
//   wave arrives but the mn3 gate kills the transfer).
//
//   node script/cascade/wireless.mjs
//   node script/cascade/wireless.mjs --vw=0
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = +arg('w', 34), H = +arg('h', 32), D = +arg('d', 16);
const VS = +arg('vs', 3), VWALL = +arg('vwall', 16), IND = +arg('ind', 4);
const EMASS = +arg('emass', 24), MASS = +arg('mass', 500);
const AMP = +arg('amp', 4000), T0 = +arg('t0', 8), CYC = +arg('cyc', 6);
const TICKS = +arg('ticks', 80);
const XA = +arg('xa', 9), XD = +arg('xd', 25);          // antenna / detector x (odd)
const PICKUP = +arg('pickup', 1), DIPOLE = +arg('dipole', 0);
const YZ = [16, 8];
const even = (x, y, z) => ((x + y + z) & 1) === 0;

initM26(q, W, H, D);
q._moore26_vac_wave_set(+arg('vw', VWALL));
q._moore26_vac_pol_set(+arg('vp', VS));
q._moore26_mag_ind_set(IND);
q._moore26_vac_rate_set(0);
q._moore26_embath_set(0);
q._moore26_momentum_set(0);
q._moore26_vac_flight_set(+arg('vf', 0));

/* Dirichlet x-ends; y/z stay toroidal but the run is short. */
for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
  for (const x of [0, W - 1]) if (even(x, y, z)) q._moore26_mass_set(x, y, z, EMASS);

const ANT = [XA, ...YZ], ANT2 = [XA, YZ[0] + 2, YZ[1]];
const DET = [XD, ...YZ];
const CM = [XD - 1, ...YZ], CP = [XD + 1, ...YZ];       // committed pickups (even)
const TM = [XD - 2, ...YZ], TP = [XD + 2, ...YZ];       // EMF targets (odd)
const wound = (x, y, z) => { for (let c = 6; c < 18; c++) q._moore26_winding_set(x, y, z, c, 64); };

for (const c of [ANT, ANT2].slice(0, DIPOLE ? 2 : 1)) {
  q._moore26_mass_set(...c, MASS); q._moore26_charge_set(...c, 512);
}
q._moore26_mass_set(...DET, MASS); q._moore26_charge_set(...DET, 200);
q._moore26_mass_set(...TM, MASS); q._moore26_mass_set(...TP, MASS);
if (PICKUP) { wound(...CM); wound(...CP); }

const PROBES = [];                                     // even cells along the link
for (let x = 10; x < XD - 2; x += 2) PROBES.push([x, ...YZ]);

console.log(`=== wireless: ANT(${ANT}) -> ${XD - XA} cells bare vacuum -> DET(${DET}) ` +
  `pickup=${PICKUP} dipole=${DIPOLE} vw=${+arg('vw', VWALL)} vp=${+arg('vp', VS)} ind=${IND} ` +
  `amp=${AMP} T0=${T0} cyc=${CYC} ===`);
console.log('    t | probe flux[0] x=' + PROBES.map(p => p[0]).join(',') +
  ' | DET.q T-.q T+.q | ev24');

const e0 = Number(q._moore26_events(24));
let firstEMF = -1, minD = 1e9, maxD = -1e9;
const drive = t => {
  const v = t < CYC * T0 ? Math.round(AMP * Math.sin(2 * Math.PI * t / T0)) : 0;
  q._moore26_flux_set(...ANT, 0, v);
  if (DIPOLE) q._moore26_flux_set(...ANT2, 0, -v);
};
for (let t = 0; t <= TICKS; t++) {
  if (t) q._moore26_tick();
  drive(t);
  const pf = PROBES.map(p => q._moore26_flux_get(...p, 0));
  const qd = q._moore26_charge_get(...DET), qm = q._moore26_charge_get(...TM), qp = q._moore26_charge_get(...TP);
  const ev = Number(q._moore26_events(24)) - e0;
  if (ev > 0 && firstEMF < 0) firstEMF = t;
  minD = Math.min(minD, qd); maxD = Math.max(maxD, qd);
  if (t <= 40 || t % 10 === 0)
    console.log(`  ${String(t).padStart(3)} | ` +
      pf.map(f => String(Math.round(f / 100)).padStart(4)).join(' ') +
      ` | ${String(qd).padStart(4)} ${String(qm).padStart(4)} ${String(qp).padStart(4)} | ${ev}`);
}
console.log(`  first EMF tick = ${firstEMF}  (causal floor ~${Math.round((XD - XA - 2) / 0.68)})`);
console.log(`  DET.q range ${minD}..${maxD}  T-=${q._moore26_charge_get(...TM)}  T+=${q._moore26_charge_get(...TP)}`);
console.log(`  ev24 total = ${Number(q._moore26_events(24)) - e0}`);
console.log('  expect: EMF only after the front crosses, T-/T+ alternate with the drive; all controls silent');
