// recap-gate.mjs — the 0nu2beta analog: is radiation recapture
// chirality-gated?
//
// Substrate facts this measures (authored, default-off):
//   emission stamps packetPar = direction parity ONLY ("bare mass
//   has no circulation to align it") — radiation carries no
//   emitter chirality. Offers arm incipPar = packetPar. qParGate
//   gates CONFIRM on incipPar x absorber bondPar: mismatched parity
//   is declined AND emits a counter-parity recoil on c^1 — the
//   refusal radiates back upstream.
//
// Apparatus: closed torus ring (ch6 diagonal (k,k,16), committed
// winding pair [6,7] w=64 on every ring cell). Uni-directional
// train on ch6 = mono-helicity (+parity) radiation circulating
// forever. One ring cell (8,8,16) is the tagged absorber
// (bondPar per arm). Census: packets on ch6 (the train), ch7
// (the recoil/return stream), absorber winding growth, ev82.
//
// Prediction (gate=1, absorber=-127): every +parity offer declines
// at the absorber — train depletes per pass into recoil+heat, the
// radiation CANNOT be absorbed by the mismatched tag. gate=0 or
// absorber=+127/0: recapture proceeds, train drinks down.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const W = 64, TICKS = 400;
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const ABS = 8;

function run(gate, absPar, allPar) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_par_gate_set(gate);
  for (const [x, y, z] of ring) {
    q._moore26_winding_set(x, y, z, 6, W);
    q._moore26_winding_set(x, y, z, 7, W);
    if (allPar) q._moore26_bondpar_set(x, y, z, allPar);
  }
  if (absPar) q._moore26_bondpar_set(8, 8, 16, absPar);
  for (const [x, y, z] of ring) {           // mono-helicity train
    q._moore26_packet_set(x, y, z, 6, 4);
    q._moore26_packet_nu_set(x, y, z, 6, 32);
    q._moore26_packet_par_set(x, y, z, 6, 1);
  }
  const e0 = Number(q._moore26_events(82));
  const snap = [];
  for (let t = 0; t < TICKS; t++) {
    q._moore26_tick();
    if (t % 25 === 24 || t === TICKS - 1) {
      let p6 = 0, p7 = 0, rm = 0, rh = 0;
      for (const [x, y, z] of ring) {
        p6 += Number(q._moore26_packet_get(x, y, z, 6));
        p7 += Number(q._moore26_packet_get(x, y, z, 7));
        rm += Number(q._moore26_mass_get(x, y, z));
        rh += Number(q._moore26_heat_get(x, y, z));
      }
      const aw = Number(q._moore26_winding_get(8, 8, 16, 6)) +
                 Number(q._moore26_winding_get(8, 8, 16, 7));
      const ah = Number(q._moore26_heat_get(8, 8, 16));
      snap.push(`t${t + 1} ch6=${p6} ch7=${p7} ringM=${rm} ringH=${rh} absW=${aw} absH=${ah}`);
    }
  }
  return snap.join('\n   ') +
    `\n   declines ev82=${Number(q._moore26_events(82)) - e0}`;
}

for (const [tag, gate, par, all] of [
  ['E gate=1 ALL-ring -127 (cavity refuses)', 1, 0, -127],
  ['F gate=0 ALL-ring -127 (tag inert)     ', 0, 0, -127],
]) console.log(`${tag}:\n   ${run(gate, par, all)}\n`);
