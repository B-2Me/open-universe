/* deadreg — which NodeState registers are provably dead, and where?
 * Maps free descriptor real estate in the volumetric lattice by
 * empirical bit-exactness: poke 0xA5 patterns into candidate dead
 * registers (covering BOTH ping-pong buffers via pokes after ticks
 * 0 and 1), run the same driven scene, and diff every unpoked byte
 * against a control run. Identical = register is never read; poked
 * content surviving = never written (stable storage).
 *
 * Candidates (never scanned by chunk liveness — winding/packet/
 * massFlight/incip are liveness+opacity visible, not free):
 *   odd cells, all 26 ch:  packetNu, incipNu/Born/Op/Par, packetBorn/
 *     Par/Gen, incipGen, ack, ackTtl, ackRtt, chargeFlight,
 *     packetFrame, incipFrame + scalar bondDist
 *   even cells, non-edge ch (0-5,18-25): same set + massFlight
 *     (control: engine zeroes it — should classify as WRITTEN)
 *
 * Run: node script/cascade/deadreg.mjs [--n=150]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 16, TICKS = +arg('n', 150), SHELL = 3, LO = SHELL, HI = N - 1 - SHELL;
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U8 = () => new Uint8Array(q.wasmMemory.buffer);

/* candidate channel-register set (byte fields, len 26) */
const ALL = ['packetNu', 'incipNu', 'incipBorn', 'incipOp', 'incipPar',
  'packetBorn', 'packetPar', 'packetGen', 'incipGen', 'ack', 'ackTtl',
  'ackRtt', 'chargeFlight', 'packetFrame', 'incipFrame'];
let CH8 = arg('fields', ALL.join(',')).split(',');
const NONEDGE = [...Array(6).keys(), ...Array(8).keys().map(v => v + 18)]; // 0-5 faces, 18-25 corners

function seedScene() {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(SHELL);
  q._moore26_heat_flow_set(4);
  q._moore26_wearsplit_set(1);
  q._moore26_mass_set(8, 8, 8, 512);             // knot on the flight graph
  q._moore26_mass_set(8, 8, 12, 512);
  for (let k = 0; k < 5; k++) {                  // committed filament
    q._moore26_winding_set(6 + k, 7 + k, 10, 6, 128);
    q._moore26_winding_set(6 + k, 7 + k, 10, 7, 128);
  }
  q._moore26_mass_set(4, 4, 10, 512);            // emitter
  q._moore26_mass_set(10, 12, 8, 512);
}
function feed() {
  q._moore26_packet_set(4, 4, 10, 6, 2);
  q._moore26_packet_nu_set(4, 4, 10, 6, 96);
  q._moore26_packet_set(10, 12, 8, 6, 2);
  q._moore26_packet_nu_set(10, 12, 8, 6, 96);
}
function poke() {
  if (arg('cells', 'both') === 'none') return;
  const one = arg('one', '');
  const chs0 = arg('ch', 'nonedge') === 'all' ? [...Array(26).keys()] : NONEDGE;
  if (one) {
    const [x, y, z] = one.split(',').map(Number);
    const b = q._moore26_state_pointer() + idx(x, y, z) * nb, u8 = U8();
    for (const f of CH8) for (const c of chs0) u8[b + OFF[f] + c] = 0xA5;
    return;
  }
  const p = q._moore26_state_pointer(), u8 = U8();
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const odd = (x + y + z) & 1, b = p + idx(x, y, z) * nb;
      if (!odd && arg('cells', 'both') === 'odd') continue;
      if (odd && arg('cells', 'both') === 'even') continue;
      const chs = arg('ch', 'nonedge') === 'all' ? [...Array(26).keys()] : NONEDGE;
      // edge channels on ODD cells are read by matter-lattice paths
      // (odd-side ack/incip copies cross conduits) — not dead.
      for (const f of CH8)
        for (const i of chs) u8[b + OFF[f] + i] = 0xA5;
      if (odd && CH8.includes('bondDist')) u8[b + OFF.bondDist] = 0xA5;  // scalar probe
      if (!odd && CH8.includes('massFlightNE')) for (const c of NONEDGE)
        u8[b + OFF.massFlight + 2 * c] = 0xA5;    // control: engine zeroes
    }
}
/* dump every byte EXCEPT the poked regions into a Map for diffing */
const POKE_FIELDS = () => CH8.map(f => OFF[f]);
function liveDump() {
  const p = q._moore26_state_pointer(), u8 = U8();
  const pokeFields = POKE_FIELDS();
  const cells = [];
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const odd = (x + y + z) & 1, b = p + idx(x, y, z) * nb;
      const arr = new Uint8Array(nb);
      for (let f = 0; f < nb; f++) {
        let skipB = false;
        if (odd && f === OFF.bondDist && CH8.includes('bondDist')) skipB = true;
        else {
          const allCh = arg('ch', 'nonedge') === 'all';
          for (const fo of pokeFields) {
            const r = f - fo;
            if (r >= 0 && r < 26 && (allCh ? true : NONEDGE.includes(r))) { skipB = true; break; }
          }
          if (!odd && CH8.includes('massFlightNE')) { const r2 = f - OFF.massFlight; if (r2 >= 0 && r2 < 52 && NONEDGE.includes(r2 >> 1)) skipB = true; }
        }
        if (!skipB) arr[f] = u8[b + f];
      }
      cells.push(arr);
    }
  return cells;
}
function liveHash(dump) {
  let h = 0x811c9dc5n;
  for (const a of dump) for (const v of a) { h ^= BigInt(v); h = (h * 0x100000001b3n) & 0xffffffffffffffffn; }
  return h.toString(16);
}
const FIELDN = ['winding','massFlight','packet','packetNu','incip','incipNu',
  'incipBorn','incipOp','packetBorn','packetPar','incipPar','ack','ackTtl',
  'ackRtt','bondDist','strainBank','chargeFlight','phase','mass','charge',
  'flux','fluxP','fluxV','scarPar','heat','localDensity','txnWork','bondTick',
  'workAge','localTime','bondPar','momentum','creep','well','packetGen',
  'incipGen','sat','spent','packetFrame','incipFrame'];
function fieldAt(f) {
  let best = null, bd = 1e9;
  for (const [name, o] of Object.entries(OFF)) {
    const d = f - o; if (d >= 0 && d < bd) { bd = d; best = `${name}+${d}`; }
  }
  return best;
}
function sampleDead() {
  const p = q._moore26_state_pointer(), u8 = U8();
  const out = {};
  for (const f of ['packetNu', 'incipOp', 'ack', 'chargeFlight', 'packetFrame']) {
    let nz = 0;
    for (let z = LO; z <= HI; z += 4) for (let y = LO; y <= HI; y += 4)
      for (let x = LO + ((z + y) & 1); x <= HI; x += 2) {          // odd cells
        const b = p + idx(x, y, z) * nb;
        for (let c = 0; c < 26; c += 6) if (u8[b + OFF[f] + c] === 0xA5) nz++;
      }
    out[f] = nz;
  }
  let mfz = 0;
  for (let z = LO; z <= HI; z += 4) for (let y = LO; y <= HI; y += 4)
    for (let x = LO + ((z + y + 1) & 1); x <= HI; x += 2) {        // even cells
      const b = p + idx(x, y, z) * nb;
      for (const c of NONEDGE) if (u8[b + OFF.massFlight + 2 * c] === 0xA5) mfz++;
    }
  out.mfNonEdge = mfz;
  return out;
}

function run(pokes) {
  seedScene();
  for (let t = 1; t <= TICKS; t++) {
    feed(); q._moore26_tick();
    if (pokes && t <= 2) poke();    // covers both ping-pong buffers
  }
  return { d: liveDump(), dead: sampleDead() };
}
/* persistence gate: after the poked run, count poked bytes that still
 * read 0xA5 over the SAME cells+channels poke() touched. A field the
 * engine zeroes/writes each tick can't hold state (chargeFlight). */
function persist() {
  const p = q._moore26_state_pointer(), u8 = U8();
  const out = {};
  for (const f of CH8) {
    if (f === 'massFlightNE' || f === 'bondDist') { /* handled below */ continue; }
    let hit = 0, tot = 0;
    const chs = arg('ch', 'nonedge') === 'all' ? [...Array(26).keys()] : NONEDGE;
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        const odd = (x + y + z) & 1;
        if (!odd && arg('cells', 'both') === 'odd') continue;
        if (odd && arg('cells', 'both') === 'even') continue;
        const b = p + idx(x, y, z) * nb;
        for (const c of chs) { tot++; if (u8[b + OFF[f] + c] === 0xA5) hit++; }
      }
    out[f] = `${hit}/${tot}`;
  }
  if (CH8.includes('bondDist')) {
    let hit = 0, tot = 0;
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        if (!((x + y + z) & 1)) continue;
        tot++; if (u8[p + idx(x, y, z) * nb + OFF.bondDist] === 0xA5) hit++;
      }
    out.bondDist = `${hit}/${tot}`;
  }
  if (CH8.includes('massFlightNE')) {
    let hit = 0, tot = 0;
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        if ((x + y + z) & 1) continue;
        const b = p + idx(x, y, z) * nb;
        for (const c of NONEDGE) { tot++; if (u8[b + OFF.massFlight + 2 * c] === 0xA5) hit++; }
      }
    out.massFlightNE = `${hit}/${tot}`;
  }
  return out;
}

run(false);                       // warm-up: the qJTick journal ring is
// not reset by init — run1 is contaminated vs run2+ (verified:
// run2==run3 bit-exact). Discard it so A and B share journal state.

if (arg('scan', '0') === '1') {
  /* both gates per field: non-interference + persistence */
  const FIELDS = [...ALL, 'bondDist', 'massFlightNE'];
  const cells = arg('cells', 'both'), ch = arg('ch', 'nonedge');
  console.log(`field            identical  persistent   verdict`);
  for (const f of FIELDS) {
    CH8 = [f];
    const A = run(false), B = run(true);
    const same = liveHash(A.d) === liveHash(B.d);
    const pv = persist()[f] || 'n/a';
    const [h, t] = pv.split('/').map(Number);
    const verdict = !same ? 'LIVE (read)' : (h === t ? 'FREE' : (h === 0 ? 'WRITTEN (unusable)' : 'DECAYED'));
    console.log(`${f.padEnd(16)} ${String(same).padEnd(10)} ${pv.padEnd(12)} ${verdict}`);
  }
  process.exit(0);
}

const A = run(false), B = run(true);
const ha = liveHash(A.d), hb = liveHash(B.d);
console.log(`control hash : ${ha}`);
console.log(`poked   hash : ${hb}`);
console.log(`live-state identical: ${ha === hb}`);
console.log(`poked-byte persistence:`, persist());
if (ha !== hb) {
  let shown = 0;
  const cap = +arg('maxdiff', 12);
  for (let i = 0; i < A.d.length && shown < cap; i++)
    for (let f = 0; f < nb && shown < cap; f++)
      if (A.d[i][f] !== B.d[i][f]) {
        const w = HI - LO + 1, ci = i;
        const z = LO + ((ci / (w * w)) | 0), y = LO + (((ci % (w * w)) / w) | 0), x = LO + ci % w;
        console.log(`  diff @(${x},${y},${z}) ${fieldAt(f)}: ${A.d[i][f]} -> ${B.d[i][f]}`);
        shown++;
      }
}
console.log(`poked bytes surviving (sampled odd-cell 0xA5s):`, B.dead);
