/* tagconveyor — can a moving knot carry a multi-bit descriptor?
 *
 * Archive conveyor recipe (chiral-amplify): odd-cell mass=100 +
 * bondPar(hand) + momentum[pair3]=500 marches +x+y at ~1 hop/tick via
 * the odd->even->odd relay. Proven: bp SIGN survives transit and
 * transit-soil stamps the lane (qTransPar).
 *
 * Open: does bp MAGNITUDE survive — i.e., can bondPar carry a ~7-bit
 * payload, not just chirality? And does mass low-bits ride?
 *
 * Arms: A bp=85 (0x55 payload)  B bp=1 (sign-only control)  C bp=0
 * Each also seeds mass = 100+armTag in low bits to test mass payload.
 * Readout per tick: every odd cell m>4 -> pos, m, bp; lane conduits
 * (even cells) with nonzero bp = transit soil stamps.
 *
 * Run: node script/cascade/tagconveyor.mjs [--n=14] [--p0=500]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 14), P0 = +arg('p0', 500);
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I8 = () => new Int8Array(q.wasmMemory.buffer);
const K = [4, 5, 16];                           // odd cell, parity 25

function scan() {
  const p = q._moore26_state_pointer(), u16 = U16(), i8 = I8(), u8 = U8();
  const knots = [], soil = [];
  for (let z = 14; z <= 18; z++) for (let y = 4; y <= 24; y++) for (let x = 2; x <= 26; x++) {
    const b = p + idx(x, y, z) * nb;
    const m = u16[(b + OFF.mass) >> 1], bp = i8[b + OFF.bondPar];
    if ((x + y + z) & 1) { if (m > 4) knots.push(`(${x},${y},${z})m=${m}bp=${bp}`); }
    else if (bp) soil.push(`(${x},${y},${z})bp=${bp}`);
  }
  return { knots, soil };
}

function run(arm, bp, mlow) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(1);
  q._moore26_mass_set(...K, 100 + mlow);
  q._moore26_bondpar_set(...K, bp);
  q._moore26_momentum_at_set(...K, 3, P0);
  console.log(`\n=== arm ${arm}: bp=${bp} mass=${100 + mlow} p0=${P0} ===`);
  for (let t = 0; t <= TICKS; t++) {
    const { knots, soil } = scan();
    console.log(`  t=${t} knots[${knots.join(' ')}] soil[${soil.join(' ')}]`);
    q._moore26_tick();
  }
}
run('A', 85, 0x2B);      // 7-bit payload bp, mass low bits = 0x2B
run('B', 1, 0);          // sign-only control
run('C', 0, 0);          // untagged
