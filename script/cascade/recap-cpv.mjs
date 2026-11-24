/* recap-cpv — CP violation in the mixing channel.
 * Beam on a true-rail ring (railGate=32 < w=64), sigma=64 tagged
 * rail detector. Forbidden recapture needs an in-flight flip to
 * the tag's sign. qParAsym biases the two flip directions —
 * the channel parity is a two-state Markov process with
 * steady-state -fraction = asym/256. CP-mirror arm swaps beam
 * and tag signs: R+ != R- under asym != 128 = measured CPV.
 * Readouts: detW (recaptured winding), ev82 (tag declines),
 * beam helicity = time-averaged -parity fraction on the ring
 * (raw packetPar readback via node_off — validates Markov). */
import { loadM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q);
const NS = q._moore26_node_size();
const N = 32;
const idx = (x,y,z) => (z*N+y)*N+x;
const heap = () => new Int8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS*N*N*N);
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const DX = 8, DY = 8, DZ = 16;

function run(asym, beamPar, detTag) {
  q._moore26_init(N,N,N);
  q._moore26_par_gate_set(1);
  q._moore26_par_flip_set(255);
  q._moore26_par_asym_set(asym);
  q._moore26_rail_sigma_set(64);
  q._moore26_vac_rate_set(0);
  q._moore26_mode_ledger_set(1);
  q._moore26_rail_gate_set(32);
  for (const [x,y,z] of ring) {
    q._moore26_winding_set(x,y,z,6,64); q._moore26_winding_set(x,y,z,7,64);
  }
  q._moore26_bondpar_set(DX,DY,DZ,detTag);
  for (const [x,y,z] of ring) {
    q._moore26_packet_set(x,y,z,6,1); q._moore26_packet_nu_set(x,y,z,6,32);
    q._moore26_packet_par_set(x,y,z,6,beamPar);
  }
  const e82=Number(q._moore26_events(82));
  let minus=0, plus=0;
  for (let t=1;t<=400;t++) {
    q._moore26_tick();
    if (t>100) {          /* steady-state beam helicity census */
      const b = heap();
      for (const [x,y,z] of ring) {
        const base = idx(x,y,z)*NS;
        const pk = b[base+OFF.packet+7];
        if (!pk) continue;
        const m = b[base+OFF.packetPar+7];   /* net parity: +count - -count */
        plus  += (pk+m)>>1;
        minus += (pk-m)>>1;
      }
    }
  }
  const dw=Number(q._moore26_winding_get(DX,DY,DZ,6))+Number(q._moore26_winding_get(DX,DY,DZ,7));
  const frac = minus/(minus+plus||1);
  return `detW=${dw} pg=${Number(q._moore26_events(82))-e82} beam-minus-frac=${frac.toFixed(3)} (pred ${(asym/256).toFixed(3)})`;
}
console.log('+ beam, det -127 (forbidden = +->-):');
for (const a of [0,64,128,192,255]) console.log(`  asym=${String(a).padStart(3)}  ${run(a,1,-127)}`);
console.log('- beam, det +127 (CP mirror):');
for (const a of [0,64,128,192,255]) console.log(`  asym=${String(a).padStart(3)}  ${run(a,-1,127)}`);
