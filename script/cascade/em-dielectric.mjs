// em-dielectric.mjs — does an EM wave FEEL charged matter?
// Driven z-current source at x=XSRC radiates Ez/By +-x; a slab of
// charged+massed cells sits mid-path; probe maxE_z upstream (refl)
// and downstream (transmission) vs bare vacuum.
//
//   node script/cascade/em-dielectric.mjs --arm=slab [--q=64]
//           [--mass=240] [--push=5] [--qmom=255] [--amp=2000]
//           [--t0=8] [--ticks=80] [--xs=30] [--thick=4] [--diel=N]
//
// arms: bare (no slab) | uncharged (mass only) | slab (mass+charge
// dipole rows) | slabmono (all +q — also emits static field) |
// wedge (bound-charge prism, |q| odd cells on a 26.6deg sloped
// region — readout = transmitted |Ez| y-profile centroid at XD).
// --diel=N engages qDielectric: charged edges update Ampere as
// E1 = E0 + (curlB-J)/eps, eps = 1+(|q0|+|q1|)>>N — the
// unconditionally-stable form (lagged J_p=chi*dE ran away).
// push=0 keeps charge bound — push>0 frees carriers into a
// collisionless plasma runaway (measured).
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = +arg('w', 64), H = +arg('h', 32), D = +arg('d', 32);
const ARM = arg('arm', 'bare');
const Q = +arg('q', 64), MASS = +arg('mass', 240);
const PUSH = +arg('push', 5), QMOM = +arg('qmom', 255);
const AMP = +arg('amp', 2000), T0 = +arg('t0', 8);
const T = +arg('ticks', 80);
const XS = +arg('xs', 30), THICK = +arg('thick', 4);
const DIEL = +arg('diel', 0);
/* wedge arm: bound-charge prism — dielectric fills x in
 * [X0, X0+(y-8)/2) for y>8 (sloped exit face, ~26.6deg). The
 * readout is the transmitted Ez y-profile at XD: refraction
 * shifts the centroid. bare = control (no charge paint). */
const X0 = +arg('x0', 20), XD = +arg('xd', 44);
const XSRC = +arg('xsrc', 6), XUP = +arg('xup', 20), XDN = +arg('xdn', 44);
const yc = H >> 1, zc = D >> 1;
const even = (x, y, z) => ((x + y + z) & 1) === 0;

initM26(q, W, H, D);
q._moore26_openbox_set(1);
q._moore26_vac_flight_set(+arg('vf', 1));
q._moore26_momentum_set(QMOM);
q._moore26_maxwell_set(0x10 | (PUSH & 15));   /* Yee + Lorentz push */
q._moore26_dielectric_set(DIEL);              /* bound-charge eps —
  * unconditional: 0 is the off state, no q* persistence trap */

/* slab: y,z in [10,22); mass on every cell in-slab (oddonly-style is
 * unnecessary — carrier motion is what feeds J back); charge on odd
 * cells only, alternating sign so the sheet is neutral (dipole).
 * Slab arms ONLY — wedge paints its own dielectric below. */
if (ARM === 'uncharged' || ARM === 'slab' || ARM === 'slabmono') {
  for (let x = XS; x < XS + THICK; x++)
    for (let y = 10; y < 22; y++) for (let z = 10; z < 22; z++) {
      q._moore26_mass_set(x, y, z, MASS);
      if (ARM === 'uncharged') continue;
      if (!even(x, y, z)) {
        const sgn = ARM === 'slabmono' ? 1 : ((x + z) & 2 ? 1 : -1);
        q._moore26_charge_set(x, y, z, sgn * Q);
      }
    }
}

/* drive: z-current on a small patch at (XSRC, yc, zc) — point dipole
 * radiating mostly +-x near axis; square wave period T0.
 * wedge arm uses a collimated band source instead (y in [yc-6,yc+6],
 * full z) so the refracted beam has a resolvable transverse profile */
const src = [];
if (ARM === 'wedge') {
  for (let y = yc - 6; y < yc + 6; y++) for (let z = 0; z < D; z++)
    if (even(XSRC, y, z)) src.push([XSRC, y, z]);
} else {
  for (let y = yc - 1; y <= yc; y++) for (let z = zc - 1; z <= zc; z++)
    if (even(XSRC, y, z)) src.push([XSRC, y, z]);
}

if (ARM === 'wedge' && DIEL)
  for (let x = X0; x < X0 + 16; x++)
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (!even(x, y, z) && x < X0 + Math.max(0, (y - 8) / 2))
        q._moore26_charge_set(x, y, z, ((x + z) & 2 ? 1 : -1) * Q);

const eAt = (x, a) => { let s = 0, n = 0;
  for (let y = yc - 2; y <= yc + 2; y++) for (let z = zc - 2; z <= zc + 2; z++) {
    s += Math.abs(q._moore26_maxwell_E_get(x, y, z, a)); n++; }
  return +(s / n).toFixed(1); };

/* transmitted y-profile of |Ez| on plane XD (wedge arm): sum |Ez|
 * over z per y-row, report centroid + the profile itself. */
const yProf = (x) => {
  const prof = new Array(H).fill(0);
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    prof[y] += Math.abs(q._moore26_maxwell_E_get(x, y, z, 2));
  let s = 0, m = 0;
  for (let y = 0; y < H; y++) { s += prof[y] * y; m += prof[y]; }
  return { c: m ? +(s / m).toFixed(2) : null, m, prof };
};

console.log(`=== em-dielectric arm=${ARM} q=${Q} mass=${MASS} push=${PUSH} qmom=${QMOM} xs=${XS} t=${THICK} amp=${AMP} T0=${T0} diel=${DIEL} ===`);
console.log(`  src cells=${src.length}, probes up=x${XUP} dn=x${XDN} (Ez,By)`);
for (let t = 0; t < T; t++) {
  const s = (t % T0) < T0 / 2 ? 1 : -1;
  for (const [x, y, z] of src) q._moore26_maxwell_J_add(x, y, z, 2, s * AMP);
  q._moore26_tick();
  if (ARM === 'wedge' && (t % 8 === 0 || t === T - 1)) {
    const p = yProf(XD);
    console.log(`  t=${String(t).padStart(3)} XD=x${XD} yc=${p.c} m=${p.m} prof=${p.prof.map(v => Math.round(v / 100)).join(',')}`);
  } else if (t % 8 === 0 || t === T - 1)
    console.log(`  t=${String(t).padStart(3)} up: Ez=${eAt(XUP, 2)} By=${eAt(XUP, 1)}   dn: Ez=${eAt(XDN, 2)} By=${eAt(XDN, 1)}   divE=${q._moore26_maxwell_div_err_get(1)} H=${q._moore26_maxwell_H_get()}`);
}
