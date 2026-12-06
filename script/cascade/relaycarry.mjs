/* relaycarry — when an odd-cell knot relays odd->even->odd, which
 * registers ride? Poke a tag into DEAD registers (incipOp, packetNu,
 * bondDist) on a conveyor knot; let it relay +x+y; check whether the
 * tag follows the mass or stays on the vacated cell.
 * Tag fields: dead (incipOp — never read), semi (incipFrame — live),
 * bondPar (the archive's proven rider).
 * Run: node script/cascade/relaycarry.mjs [--n=12] [--p0=500]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 12), P0 = +arg('p0', 500);
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);

initM26(q, N, N, N);
q._moore26_vac_rate_set(0); q._moore26_momentum_set(255);
q._moore26_openbox_set(3); q._moore26_wearsplit_set(1);
const K = [9, 12, 16];                          // odd cell conveyor knot (8+12+16=36 was EVEN — sum must be odd)
q._moore26_mass_set(...K, 256);
q._moore26_momentum_at_set(...K, 3, P0);        // pair3 = (1,1,0)

/* tag the knot BEFORE it moves — dead regs + bondPar */
function tag(x, y, z) {
  const b = q._moore26_state_pointer() + idx(x, y, z) * nb, u8 = U8();
  for (let c = 0; c < 26; c++) {
    u8[b + OFF.incipOp + c] = 0xA5;             // dead tag
    u8[b + OFF.packetNu + c] = 0xB7;
    u8[b + OFF.incipFrame + c] = 0x5C;          // live frame tag
  }
  u8[b + OFF.bondDist] = 0x77;
  q._moore26_charge_set(x, y, z, 0);            // leave charge alone
}
tag(...K);
const FIELDS = ['incipOp', 'packetNu', 'incipFrame'];
function scan() {
  const p = q._moore26_state_pointer(), u8 = U8(), u16 = U16();
  const out = [];
  for (let z = 14; z <= 18; z++) for (let y = 10; y <= 20; y++) for (let x = 6; x <= 20; x++) {
    const b = p + idx(x, y, z) * nb;
    const m = u16[(b + OFF.mass) >> 1];
    const tags = FIELDS.map(f => { let n = 0; for (let c = 0; c < 26; c++) if (u8[b + OFF[f] + c]) n++; return `${f[0]}${f[3]}=${n}`; });
    const bp = u8[b + OFF.bondPar], bd = u8[b + OFF.bondDist];
    if (m > 4 || tags.some(t => !t.endsWith('=0')) || bp || bd === 0x77)
      out.push(`(${x},${y},${z}) m=${m} ${tags.join(',')} bp=${bp} bd=${bd === 0x77 ? 'Y' : '-'}`);
  }
  return out.join('\n   ');
}
for (let t = 0; t <= TICKS; t++) {
  console.log(`t=${t}\n   ${scan()}`);
  q._moore26_tick();
}
