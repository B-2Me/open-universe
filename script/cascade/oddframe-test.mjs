/* oddframe-test.mjs — smoke test for the oddFrame 2O holonomy byte.
 * One pair-3 odd carrier (edge channel) hops down a corridor; each
 * complete handoff right-multiplies oddFrame by M26GAUGE[ch-6].
 * Gauge elements are pi-rotations squaring to -e (index 1), so the
 * expected frame orbit is 0 -> g -> 1 -> g' -> 0 (period 4).
 * Prints the observed orbit; PASS if it matches that structure. */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';

const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, nb = q._moore26_node_size();
const idx = (x, y, z) => x + y * N + z * N * N;
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);

initM26(q, N, N, N);
q._moore26_momentum_set(255);

// seed a lone bare-mass carrier on an odd cell, pair-3 conveyor (+x,+y,0)
const M0 = 400, P0 = 500;
q._moore26_mass_set(14, 15, 16, M0);
q._moore26_momentum_at_set(14, 15, 16, 3, P0);

const frameAt = (x, y, z) => U8()[q._moore26_state_pointer() + idx(x, y, z) * nb + OFF.oddFrame];
const massAt = (x, y, z) => U16()[(q._moore26_state_pointer() + idx(x, y, z) * nb + OFF.mass) >> 1];

// find the live mass cell each tick (the carrier relocates)
function liveCell() {
  const p = q._moore26_state_pointer(), u16 = U16();
  for (let z = 14; z <= 18; z++) for (let y = 10; y <= 30; y++) for (let x = 10; x <= 30; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m >= 40) return { c: [x, y, z], m };
  }
  return null;
}

console.log(`t=0 seed (14,15,16) frame=${frameAt(14, 15, 16)} mass=${massAt(14, 15, 16)}`);
const orbit = [0];
for (let t = 1; t <= 8; t++) {
  q._moore26_tick();
  const L = liveCell();
  if (!L) { console.log(`t=${t} carrier gone`); break; }
  const f = frameAt(...L.c);
  orbit.push(f);
  console.log(`t=${t} cell=(${L.c}) mass=${L.m} oddFrame=${f}`);
}

// validate: f0=0 -> g -> 1(-e) -> g' -> 0 -> g ... (period 4 orbit)
let ok = orbit.length >= 5 &&
  orbit[1] >= 36 && orbit[1] < 48 &&   // g is a pi-rotation
  orbit[2] === 1 &&                    // g^2 = -e
  orbit[3] >= 36 && orbit[3] < 48 && orbit[3] !== orbit[1] && // -g
  orbit[4] === 0;                      // g' * g... wait: f4 = CAY[f3][g]
// f3 = -g ; (-g)*g = -(g^2) = -(-e) = +e -> index 0
for (let t = 5; t < orbit.length; t++)
  ok = ok && orbit[t] === orbit[t - 4];
console.log(ok ? 'PASS: period-4 double-cover orbit confirmed' : 'FAIL: orbit does not match pi-rotation structure');
process.exit(ok ? 0 : 1);
