/* recapture-flip: the 0nbb analog. Ring+detector geometry; detector
 * tagged -127 mismatches the +parity train. Gate declines -> detW
 * flat. qParFlip lets a STANDING offer invert mid-negotiation ->
 * the forbidden confirm becomes possible. detW growth vs flip
 * probability = the measurable double-beta rate.
 * Rail arm: stream rides losslessly past a rare vertex.
 * No-rail arm: every cell negotiates (dense vertex exposure). */
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const DX = 8, DY = 8, DZ = 16;

function run(flip, rail) {
  q._moore26_init(32, 32, 32);
  q._moore26_par_gate_set(1);
  q._moore26_par_flip_set(flip);
  q._moore26_vac_rate_set(0);
  q._moore26_mode_ledger_set(1);
  q._moore26_rail_gate_set(rail);
  for (const [x, y, z] of ring) {
    q._moore26_winding_set(x, y, z, 6, 64);
    q._moore26_winding_set(x, y, z, 7, 64);
  }
  q._moore26_winding_set(DX, DY, DZ, 6, 32);
  q._moore26_bondpar_set(DX, DY, DZ, -127);   // mismatched absorber
  for (const [x, y, z] of ring) {
    q._moore26_packet_set(x, y, z, 6, 1);
    q._moore26_packet_nu_set(x, y, z, 6, 32);
    q._moore26_packet_par_set(x, y, z, 6, 1);
  }
  const e5 = Number(q._moore26_events(5)), e82 = Number(q._moore26_events(82));
  const out = [];
  for (let t = 1; t <= 400; t++) {
    q._moore26_tick();
    if (t === 100 || t === 200 || t === 400) {
      let p7 = 0;
      for (const [x, y, z] of ring) p7 += Number(q._moore26_packet_get(x, y, z, 7));
      const dw = Number(q._moore26_winding_get(DX, DY, DZ, 6)) +
                 Number(q._moore26_winding_get(DX, DY, DZ, 7));
      out.push(`t${t}: p7=${p7} detW=${dw} arm=${Number(q._moore26_events(5)) - e5} pg=${Number(q._moore26_events(82)) - e82}`);
    }
  }
  return out.join('  ');
}
for (const rail of [64, 0])
  for (const flip of [0, 16, 64, 128, 255])
    console.log(`rail=${rail} flip=${String(flip).padStart(3)}  ${run(flip, rail)}`);
