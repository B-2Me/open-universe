// chiral-feedback.mjs — does the chirality-selection loop close?
//
// Even cells launch: mass>=32 + dd>=32 bleeds massFlight+chargeFlight
// along the dominant member, exhaust SIGNED by bondPar (~3278-3290).
// The charge pools on the x+y=22 anti-diagonal (z=16) trailing the
// emitter row — an EARNED bath, not injected. The charged-conduit
// burn (line 1623) selects odd lumps by sign(q)*sign(bondPar)<0.
//
// Selectees sit ONE STEP OFF the flight plane (z=15/17) so they see
// the bath through a z-face without intercepting the charge-bearing
// flight itself (caught charge parks on the lump's own cell —
// invisible to the burn). Same-sign within a layer, >=6 across.
//   A all+h emit / B all-h / C unsigned / D silent / E mixed.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const TICKS = 100, MASS = 6000, LUMP = 60;

// -h layer at z=15 below bath cells, +h layer at z=17 above.
const LUMPS = [
  [9, 13, 15, -127], [11, 11, 15, -127], [13, 9, 15, -127],
  [10, 12, 17, 127], [8, 14, 17, 127], [12, 10, 17, 127],
].map(([x, y, z, hand]) => ({ x, y, z, hand }));

function run(emap) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  if (emap) for (let x = 6; x <= 20; x += 2) {
    q._moore26_mass_set(x, 16, 16, MASS);
    q._moore26_bondpar_set(x, 16, 16, emap(x));
    q._moore26_winding_set(x, 16, 16, 6, 300);
    q._moore26_winding_set(x, 16, 16, 7, 200);
  }
  for (const l of LUMPS) {
    q._moore26_mass_set(l.x, l.y, l.z, LUMP);
    q._moore26_bondpar_set(l.x, l.y, l.z, l.hand);
  }
  for (let t = 0; t < TICKS; t++) q._moore26_tick();
  let pMass = 0, nMass = 0;
  const rows = LUMPS.map(l => {
    const m = Number(q._moore26_mass_get(l.x, l.y, l.z));
    if (l.hand > 0) pMass += m; else nMass += m;
    return `${l.hand > 0 ? '+' : '-'}(${l.x},${l.y},${l.z})=${m}`;
  });
  return `+h mass=${pMass}  -h mass=${nMass}  (seed 180 each)\n   ${rows.join(' ')}`;
}

for (const [tag, emap] of [
  ['A emit all +h', () => 127],
  ['B emit all -h', () => -127],
  ['C emit unsigned', () => 0],
  ['D silent', null],
  ['E mixed 4+/2-', x => x <= 12 ? 127 : -127],
]) console.log(`${tag} @t${TICKS}:\n   ${run(emap)}\n`);
