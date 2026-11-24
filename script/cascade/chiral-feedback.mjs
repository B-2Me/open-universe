// chiral-feedback.mjs — does the chirality-selection loop close
// ENDOGENOUSLY? (qTransPar: the conduit keeps the handedness of
// what cleared it — the missing chirality->launch link.)
//
// Natural emitters: ODD lumps with bondPar relay +x through the
// conduit row — each soils the x-face conduit it crosses (new
// qTransPar stamp). The conduits (mass=4000, dd pair ch6/7, no
// seeded bondPar) then launch exhaust signed by the transiting
// lump's chirality -> bath -> selectee burn (line 1623).
//
//   knots: lumps at odd cells (5,16),(7,16)...(15,16), momentum
//          pair3 +500 -> hop dest (x+1,17,16) through conduit
//          (x+1,16,16) = emitter cell.
//   selectees: 3-h at z=15, 3+h at z=17, off-plane (see prior run).
//   A knots+h tp=1 / B knots-h tp=1 / C knots+h tp=0 / D silent.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const TICKS = 100, MASS = 4000, LUMP = 60, KNOT = 400;

const LUMPS = [
  [9, 13, 15, -127], [11, 11, 15, -127], [13, 9, 15, -127],
  [10, 12, 17, 127], [8, 14, 17, 127], [12, 10, 17, 127],
].map(([x, y, z, hand]) => ({ x, y, z, hand }));

function run(kpar, tp) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_transpar_set(tp);
  // emitter conduits: mass + dd pair, NO seeded bondPar
  for (let x = 6; x <= 16; x += 2) {
    q._moore26_mass_set(x, 16, 16, MASS);
    q._moore26_winding_set(x, 16, 16, 6, 300);
    q._moore26_winding_set(x, 16, 16, 7, 200);
  }
  // knots: odd lumps at x=5,7,...,15 on the same row, chirality
  // kpar, momentum pair3 -> each hops +x through its conduit once
  if (kpar) for (let x = 5; x <= 15; x += 2) {
    q._moore26_mass_set(x, 16, 16, KNOT);
    q._moore26_bondpar_set(x, 16, 16, kpar(x));
    q._moore26_momentum_at_set(x, 16, 16, 3, 500);
  }
  for (const l of LUMPS) {
    q._moore26_mass_set(l.x, l.y, l.z, LUMP);
    q._moore26_bondpar_set(l.x, l.y, l.z, l.hand);
  }
  const knots = kpar ? [5, 7, 9, 11, 13, 15] : [];
  for (let t = 0; t < TICKS; t++) {
    q._moore26_tick();
    // knots soil their conduit on the first hop, then retire —
    // else they march the plane and eat the depositing flight.
    // Sweep the whole corridor they crawled (x+.., 16+.. diagonal),
    // sparing the emitter cells (even x on y=16) and selectees.
    if (t === 6) for (let y = 16; y <= 24; y++)
      for (let x = 4; x <= 26; x++) {
        if (y === 16 && !(x & 1)) continue;   // emitter cells keep mass
        if (!q._moore26_bondpar_get(x, y, 16) &&
            !q._moore26_mass_get(x, y, 16)) continue;
        q._moore26_mass_set(x, y, 16, 0);
        q._moore26_bondpar_set(x, y, 16, 0);
        for (let e = 0; e < 9; e++)
          q._moore26_momentum_at_set(x, y, 16, e, 0);
      }
  }
  let pMass = 0, nMass = 0, emit = [];
  const rows = LUMPS.map(l => {
    const m = Number(q._moore26_mass_get(l.x, l.y, l.z));
    if (l.hand > 0) pMass += m; else nMass += m;
    return `${l.hand > 0 ? '+' : '-'}(${l.x},${l.y},${l.z})=${m}`;
  });
  for (let x = 6; x <= 16; x += 2)
    emit.push(q._moore26_bondpar_get(x, 16, 16));
  return `+h mass=${pMass}  -h mass=${nMass}  (seed 180 each)\n` +
         `   conduit bondPar=[${emit.join(',')}]\n   ${rows.join(' ')}`;
}

for (const [tag, kpar, tp] of [
  ['A knots +h tp=1', () => 127, 1],
  ['B knots -h tp=1', () => -127, 1],
  ['C knots +h tp=0', () => 127, 0],
  ['D silent   tp=1', null, 1],
  ['E mixed +-+- tp=1', x => (x & 2) ? -127 : 127, 1],
]) console.log(`${tag} @t${TICKS}:\n   ${run(kpar, tp)}\n`);
