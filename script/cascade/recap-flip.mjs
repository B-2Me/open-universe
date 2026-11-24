/* recapture-flip v2 — the flight-sector test.
 * Detector is now a TAGGED RAIL cell (w6=w7=64, bondPar=-127):
 *   sigma=0        -> sterile wire: flux never negotiates there
 *   sigma>0        -> rare vertex events (the weak interaction)
 *   parFlip>0      -> in-flight helicity evolution (Majorana):
 *                     flux arrives pre-flipped -> matched confirm
 * detW growth at a mismatched tag = the forbidden-recapture rate. */
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const DX = 8, DY = 8, DZ = 16;

function run(sigma, flip) {
  q._moore26_init(32, 32, 32);
  q._moore26_par_gate_set(1);
  q._moore26_par_flip_set(flip);
  q._moore26_rail_sigma_set(sigma);
  q._moore26_vac_rate_set(0);
  q._moore26_mode_ledger_set(1);
  q._moore26_rail_gate_set(32);   /* true rail: mm>gate strictly */
  for (const [x, y, z] of ring) {
    q._moore26_winding_set(x, y, z, 6, 64);
    q._moore26_winding_set(x, y, z, 7, 64);
  }
  q._moore26_bondpar_set(DX, DY, DZ, -127);   // tagged rail detector
  for (const [x, y, z] of ring) {
    q._moore26_packet_set(x, y, z, 6, 1);
    q._moore26_packet_nu_set(x, y, z, 6, 32);
    q._moore26_packet_par_set(x, y, z, 6, 1);
  }
  const e5 = Number(q._moore26_events(5)), e82 = Number(q._moore26_events(82));
  const out = [];
  for (let t = 1; t <= 400; t++) {
    q._moore26_tick();
    if (t === 100 || t === 400) {
      let p7 = 0, p6 = 0;
      for (const [x, y, z] of ring) {
        p6 += Number(q._moore26_packet_get(x, y, z, 6));
        p7 += Number(q._moore26_packet_get(x, y, z, 7));
      }
      const dw = Number(q._moore26_winding_get(DX, DY, DZ, 6)) +
                 Number(q._moore26_winding_get(DX, DY, DZ, 7));
      out.push(`t${t}: p6=${p6} p7=${p7} detW=${dw} arm=${Number(q._moore26_events(5)) - e5} pg=${Number(q._moore26_events(82)) - e82}`);
    }
  }
  return out.join('  ');
}
for (const [sigma, flip] of [
    [0, 0], [0, 255],           // sterile wire (+ flip in flight, unseen)
    [16, 0], [64, 0],           // weak vertex, no helicity evolution
    [16, 64], [64, 64], [64, 255],  // vertex x Majorana = 0nbb rate
  ])
  console.log(`sigma=${String(sigma).padStart(3)} flip=${String(flip).padStart(3)}  ${run(sigma, flip)}`);
