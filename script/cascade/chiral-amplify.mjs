// chiral-amplify.mjs — self-amplification via a knot conveyor.
//
// Phase 1 (earn): a procession of single-handedness knots marches the
//   +x+y diagonal, transiting loaded emitter conduits on the trail —
//   (6,16),(9,19),(12,22). qTransPar soils each; the signed exhaust
//   pools as charge on the emitters (measured: (9,19,16)~+26 at t80).
// Phase 2 (select): tp is switched OFF so the earned signatures hold,
//   then a measurement stream of alternating-handedness knots transits
//   the persisting bath. The orbit passes the bath cell's own face
//   (8,19) — the stream itself is exposed. Census: odd-cell mass on
//   the z=16 plane by bondPar sign, every tick.
//
// Static selectees were dropped: the orbit's Manhattan-2 envelope
// covers every face neighbor of the trail cells (opposite-hand knots
// annihilate probes; same-hand merge carries the mass away).
// Arms:
//   A bath+ / mixed stream      B bath- / mixed stream
//   C tp=0 both phases (no bath — baseline attrition)
//   D bath+ / all+ stream       E tp stays ON phase 2 (re-soiling live)
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const MASS = 6000, KNOT = 100, SPAWN = 14;
const EMIT = [[6, 16], [9, 19], [12, 22]];
const T1 = 100;                       // phase 2 begins
const TICKS = T1 + 6 * SPAWN + 30;    // enough for stream 2 to transit

function spawn(x, y, hand) {
  q._moore26_mass_set(x, y, 16, KNOT);
  q._moore26_bondpar_set(x, y, 16, hand);
  q._moore26_momentum_at_set(x, y, 16, 3, 500);
}
function cleanup() {
  for (let y = 23; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!q._moore26_bondpar_get(x, y, 16) && !q._moore26_mass_get(x, y, 16)) continue;
    q._moore26_mass_set(x, y, 16, 0);
    q._moore26_bondpar_set(x, y, 16, 0);
    for (let e = 0; e < 9; e++) q._moore26_momentum_at_set(x, y, 16, e, 0);
  }
}
function census() {
  let kp = 0, km = 0, np = 0, nm = 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!((x + y + 16) & 1)) continue;
    const mm = Number(q._moore26_mass_get(x, y, 16));
    const bp = q._moore26_bondpar_get(x, y, 16);
    if (mm > 0 && mm < MASS) {            // knots only, not 6000-mass emitters
      if (bp > 0) { kp += mm; np++; } else if (bp < 0) { km += mm; nm++; }
    }
  }
  return [kp, km, np, nm];
}

function run(bathHands, probeHands, tp2, tg) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_transpar_set(1);
  q._moore26_transgate_set(tg);
  for (const [x, y] of EMIT) {
    q._moore26_mass_set(x, y, 16, MASS);
    q._moore26_winding_set(x, y, 16, 6, 300);
    q._moore26_winding_set(x, y, 16, 7, 200);
  }
  const snap = [];
  for (let t = 0; t < TICKS; t++) {
    if (t === T1) q._moore26_transpar_set(tp2);
    const hands = t < T1 ? bathHands : probeHands;
    const i = Math.floor((t % T1) / SPAWN);
    if (t % SPAWN === 0 && i < hands.length) spawn(2, 13, hands[i]);
    q._moore26_tick();
    cleanup();
    if (t % 20 === 19 || t === TICKS - 1) {
      const [kp, km, np, nm] = census();
      const ch = q._moore26_charge_get(9, 19, 16);
      snap.push(`t${t + 1} q=${ch} knots +${kp}(${np})/-${km}(${nm})`);
    }
  }
  return snap.join('\n   ');
}

const MIX = [127, -127, 127, -127, 127, -127];
for (const [tag, bath, probe, tp2, tg] of [
  ['A bath+ mixed tg=0', [127, 127, 127, 127, 127, 127], MIX, 0, 0],
  ['B bath- mixed tg=0', [-127, -127, -127, -127, -127, -127], MIX, 0, 0],
  ['C no-bath mixed tg=1', [], MIX, 0, 1],
  ['D bath+ all+  tg=1', [127, 127, 127, 127, 127, 127], [127, 127, 127, 127, 127, 127], 0, 1],
  ['E bath+ mixed tg=1', [127, 127, 127, 127, 127, 127], MIX, 0, 1],
  ['F bath- mixed tg=1', [-127, -127, -127, -127, -127, -127], MIX, 0, 1],
  ['G bath+ mixed tg=1 tp2=1', [127, 127, 127, 127, 127, 127], MIX, 1, 1],
]) console.log(`${tag}:\n   ${run(bath, probe, tp2, tg)}\n`);
