// linescheme.mjs — multi-line level scheme on ONE object (targets B.26).
// The rung cascade (moore26.c, qModeLedger && qRungShift): an off-shell
// standing incip mode drops nu -> nu-line2 per event, emitting `line2`
// photons isotropically, where
//     line2(c) = (mass + (winding[c]>>2)) >> 2        — PER-CHANNEL.
// One cell hosting incip modes on channels of different windings =
// several level ladders -> a multi-line spectrum. The winding must sit
// inside the capacitor dead-band (4*mass < loop_winding < 8*mass) or
// the bonds condense into mass and the lines chirp mid-cascade.
// READOUT: a per-tick incipNu DROP of line2(c) on channel c IS an
// emission event at that nu — immune to photon merging (radiate() can
// land two born photons on the same edge -> merged nu). Coincidence =
// two channels dropping in the same tick.
//   node script/cascade/linescheme.mjs [--t=60] [--shift=1] [--m=160]
import { loadM26, initM26, nodeOff, ev } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, CX = 16;
const T = +arg('t', 60), MASS = +arg('m', 160) | 0;
const SHIFT = +arg('shift', 1) | 0, TTL = +arg('ttl', 200) | 0;
// ladders: channel:winding:incipNu:count — off-shell nu required.
// default: 6 ladders spanning the 8*mass dead-band on mass=160
const LADDERS = arg('chans', '6:48:240:6,8:112:230:6,10:176:220:6,12:240:210:6,14:304:200:6,16:368:190:6')
  .split(',').map(s => s.split(':').map(Number));

initM26(q, N, N, N);
const nb = q._moore26_node_size();
const IDX = (x, y, z) => (z * N * N + y * N + x) * nb;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), nb * N * N * N);
q._moore26_reflect_set(255);
q._moore26_vac_rate_set(0);
q._moore26_mode_ledger_set(1);
q._moore26_rung_shift_set(SHIFT);
q._moore26_incip_ttl_set(TTL);

q._moore26_mass_set(CX, CX, CX, MASS);
for (const [c, w, nu, h] of LADDERS) {
  q._moore26_winding_set(CX, CX, CX, c, w);
  q._moore26_winding_set(CX, CX, CX, c ^ 1, w);      // commit the pair
  q._moore26_incipient_set(CX, CX, CX, c, h);
  const hbuf = heap(), i = IDX(CX, CX, CX);
  hbuf[i + OFF.incipNu + c] = nu;
}
const line2of = (c) => ((MASS + (Number(q._moore26_winding_get(CX, CX, CX, c)) >> 2)) >> 2) | 0;
const pred = LADDERS.map(([c, w, nu, h]) => ({ c, w: Number(q._moore26_winding_get(CX, CX, CX, c)), line: line2of(c), nu0: nu }));
console.log(`linescheme: cell(${CX},${CX},${CX}) mass=${MASS} shift=${SHIFT} ttl=${TTL} loop_w=${pred.reduce((s, p) => s + 2 * p.w, 0)} (band ${4 * MASS}-${8 * MASS})`);
for (const p of pred) console.log(`  ch${p.c}: w=${p.w} -> pred line2=${p.line}  incipNu=${p.nu0}`);

const descent = {}, events = [], evHist = {};
for (const [c] of LADDERS) descent[c] = [Number(q._moore26_incipient_nu_get(CX, CX, CX, c))];
let coinc = 0, emitTicks = 0;
for (let t = 0; t < T; t++) {
  q._moore26_tick();
  const drops = [];
  for (const [c] of LADDERS) {
    const nuNow = Number(q._moore26_incipient_nu_get(CX, CX, CX, c));
    const prev = descent[c][descent[c].length - 1];
    descent[c].push(nuNow);
    if (nuNow < prev) { drops.push({ c, d: prev - nuNow }); events.push({ t, c, nu: prev - nuNow }); evHist[prev - nuNow] = (evHist[prev - nuNow] || 0) + 1; }
  }
  if (drops.length) { emitTicks++; if (drops.length >= 2) { coinc++; console.log(`  COINCIDENCE t=${t}: ${drops.map(d => `ch${d.c}@${d.d}`).join(' + ')}`); } }
  if (t % 20 === 19) console.log(`t=${t + 1} incipNu: ${LADDERS.map(([c]) => `ch${c}=${descent[c][descent[c].length - 1]}`).join(' ')}`);
}
console.log(`\nrung descent (incipNu per 5t):`);
for (const [c] of LADDERS)
  console.log(`  ch${c}: ${descent[c].filter((_, i) => i % 5 === 0).join(' -> ')}`);
console.log(`\nEMISSION-LINE spectrum from descent events (emitted nu = incipNu drop):`);
const ek = Object.keys(evHist).map(Number).sort((a, b) => a - b);
console.log(`  ${ek.map(k => `${k}:${evHist[k]}`).join(' ') || '(empty)'}`);
console.log(`predicted lines: ${pred.map(p => `ch${p.c}->nu${p.line}`).join('  ')}`);
console.log(`emission events=${events.length} over ${emitTicks} ticks, line-coincident ticks=${coinc}`);
console.log(`ledger: packets=${q._moore26_packet_total()} incip=${q._moore26_incip_total()} ev66(rung-emitted)=${ev(q, 66)}`);
