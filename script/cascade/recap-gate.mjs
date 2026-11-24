// recap-gate.mjs — the 0nu2beta analog, final geometry.
//
// Transport audit found the real ontology: moving packets pay a
// per-hop density decay (v*live>>8 + stochastic floor) — the
// medium is DISSIPATIVE by construction; tag/gate machinery sits
// downstream of an attrition that kills any population before
// parity can matter. The ONE lossless channel: qRailGate —
// packets on channels with winding>=railGate ride THROUGH:
// decay=0, no negotiation. A rail is the substrate's "vacuum for
// radiation": transport free, absorbers transparent.
//
// Neutrino analog = rail + detector: mono-helicity train on a
// w=256 rail ring (lossless, skips arming), ONE cell dropped to
// w=64 on ch6 — the only place an offer can arm. That cell is the
// vertex; bondPar tags it. Matched tag -> confirms (detector
// drinks); mismatched -> declines + counter-parity recoil -> the
// train should keep circulating = streaming background that a
// same-helicity vertex cannot absorb.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const TICKS = 400, TRAIN = 1;
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const DX = 8, DY = 8, DZ = 16;             // the detector cell

function run(gate, detPar, ml, railGate) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_par_gate_set(gate);
  q._moore26_vac_rate_set(0);
  if (ml) q._moore26_mode_ledger_set(1);
  q._moore26_rail_gate_set(railGate);   /* set unconditionally —
   * dial globals persist across init; a skipped call leaks the
   * previous arm's value into the "control" (arm D bug) */
  for (const [x, y, z] of ring) {
    q._moore26_winding_set(x, y, z, 6, 64);
    q._moore26_winding_set(x, y, z, 7, 64);
  }
  q._moore26_winding_set(DX, DY, DZ, 6, 32);   // detector: ch6 < rail
  if (detPar) q._moore26_bondpar_set(DX, DY, DZ, detPar);
  for (const [x, y, z] of ring) {
    q._moore26_packet_set(x, y, z, 6, TRAIN);
    q._moore26_packet_nu_set(x, y, z, 6, 32);
    q._moore26_packet_par_set(x, y, z, 6, 1);
  }
  const e0 = Number(q._moore26_events(82));
  const snap = [];
  for (let t = 0; t < TICKS; t++) {
    q._moore26_tick();
    if (t % 25 === 24 || t === TICKS - 1) {
      let p6 = 0, p7 = 0, i6 = 0, rm = 0, rh = 0;
      for (const [x, y, z] of ring) {
        p6 += Number(q._moore26_packet_get(x, y, z, 6));
        p7 += Number(q._moore26_packet_get(x, y, z, 7));
        i6 += Number(q._moore26_incipient_get(x, y, z, 6));
        rm += Number(q._moore26_mass_get(x, y, z));
        rh += Number(q._moore26_heat_get(x, y, z));
      }
      const dw = Number(q._moore26_winding_get(DX, DY, DZ, 6)) +
                 Number(q._moore26_winding_get(DX, DY, DZ, 7));
      snap.push(`t${t + 1} rad=${p6 + i6} (p6=${p6} i6=${i6} p7=${p7}) detW=${dw} ringM=${rm} ringH=${rh}`);
    }
  }
  return snap.join('\n   ') +
    `\n   declines ev82=${Number(q._moore26_events(82)) - e0}`;
}

for (const [tag, gate, par, ml, rail] of [
  ['A rail+gate det=-127 (streaming?)', 1, -127, 1, 64],
  ['B rail+gate det=+127 (matched)   ', 1, 127, 1, 64],
  ['C rail only det=-127 (no gate)   ', 0, -127, 1, 64],
  ['D no-rail gate det=-127 (control)', 1, -127, 1, 0],
]) console.log(`${tag}:\n   ${run(gate, par, ml, rail)}\n`);
