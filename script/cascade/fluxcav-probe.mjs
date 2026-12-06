/* fluxcav-probe — does a ringing committed wire deliver NET force
 * on an adjacent plate, or only jiggle? (the Casimir prerequisite)
 *
 * qFieldReact couples the conduit's fluxV[a] to an adjacent odd
 * cell's momentum linearly (fluxV>>shift per visitor-tick). A
 * standing wave's fluxV oscillates in sign -> if the coupling is
 * truly linear the plate's net momentum time-averages to zero and
 * no Casimir-like DC force can exist on this channel; only a
 * quadratic (energy/|v|) coupling rectifies a standing wave into
 * static pressure. This probe measures which is true.
 *
 * Arms:
 *   ac   — drive wire's link0 fluxV sinusoidally at T (resonant):
 *          standing wave rings, plate at the DEAD END link. Net p
 *          after many cycles vs jiggle amplitude.
 *   dc   — hold the END link at constant fluxV (static strain):
 *          sanity control — does a DC strain push steadily?
 *   free — single impulse at link0, ringdown press on the plate.
 *
 * Geometry: wire (8+i,8+i,16) i=0..15, committed ch6/7 (WEAR=64).
 * Plate = odd cell face-adjacent to link15: (24,23,16), m=256.
 * Readout: plate momentum pairs 3..8 series + drift s=x+y.
 *
 * Run: node script/cascade/fluxcav-probe.mjs [--vs=3] [--react=2]
 *      [--amp=1500] [--T=24] [--ticks=120] [--arm=ac|dc|free]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64, N = W;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
const VS = +arg('vs', 3), RX = +arg('react', 2), AMP = +arg('amp', 1500);
const T = +arg('T', 24), TICKS = +arg('ticks', 120), ARM = arg('arm', 'ac');
const WEAR = 64, MASS = 256;

const wire = [];
for (let i = 0; i < 16; i++) wire.push([8 + i, 8 + i, 16]);
const END = wire[15];                    /* (23,23,16) */
const PLATE = [END[0] + 1, END[1], 16];  /* (24,23,16) odd, face +x */

function knotMom() {
  const p = q._moore26_state_pointer(), u16 = U16(), i32 = I32();
  let best = 0, bi = -1, bx = 0, by = 0;
  for (let z = 14; z <= 18; z++) for (let y = 6; y <= 56; y++) for (let x = 6; x <= 56; x++) {
    if (!((x + y + z) & 1)) continue;
    const b = p + idx(x, y, z) * nb;
    const m = u16[(b + OFF.mass) >> 1];
    if (m > best) { best = m; bi = b; bx = x; by = y; }
  }
  if (bi < 0) return null;
  const mom = [];
  for (let e = 0; e < 13; e++) mom.push(i32[(bi + OFF.momentum + 4 * e) >> 2]);
  return { mom, x: bx, y: by, m: best };
}

initM26(q, W, W, W);
q._moore26_vac_pol_set(VS);
q._moore26_field_react_set(RX);
q._moore26_wall_press_set(1);
q._moore26_wall_stall_set(4);
q._moore26_momentum_set(255);
for (const c of wire) { q._moore26_winding_set(...c, 6, WEAR); q._moore26_winding_set(...c, 7, WEAR); }
q._moore26_mass_set(...PLATE, MASS);

console.log(`=== fluxcav-probe: vs=${VS} react=${RX} amp=${AMP} arm=${ARM} T=${T} ===`);
console.log(`    wire len=16, plate at (${PLATE}) m=${MASS}`);
if (ARM === 'free') q._moore26_fluxv_set(...wire[0], 0, AMP);
const series = [];
for (let t = 0; t <= TICKS; t++) {
  if (ARM === 'ac') q._moore26_fluxv_set(...wire[0], 0, Math.round(AMP * Math.sin(2 * Math.PI * t / T)));
  if (ARM === 'dc') q._moore26_fluxv_set(...END, 0, AMP);
  q._moore26_tick();
  const k = knotMom();
  if (k) series.push({ t, x: k.x, y: k.y, m: k.m, mom: k.mom });
  if (ARM !== 'free' && t % 10 === 0)
    console.log(`  t=${t} plate(${k ? k.x + ',' + k.y : 'gone'}) mom=[${k ? k.mom.join(',') : '-'}]`);
}
if (series.length) {
  const last = series[series.length - 1];
  let pmx = 0;
  for (const s of series) for (const v of s.mom) pmx = Math.max(pmx, Math.abs(v));
  console.log(`  final plate(${last.x},${last.y}) m=${last.m} mom=[${last.mom.join(',')}]`);
  console.log(`  peak |mom|=${pmx}  drift s=${last.x + last.y - 47}`);
}
