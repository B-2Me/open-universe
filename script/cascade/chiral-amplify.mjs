// chiral-amplify.mjs — walls under sustained pressure.
//
// Phase 1 (earn): +h knots transit, soiling the whole x-face
//   corridor +127; emitters on the trail recharge a +bath (~19).
// Phase 2 (assault): a majority-biased stream (++-++-) pressures
//   the earned walls at finite qCreepYield. Per tick, refused
//   knots bank creep; at yield they rupture through AND flip the
//   wall's soil to their sign (the transit completes -> stamp).
//   Held adjacent to charge, they also burn each stalled tick.
// Census: z=16 odd-cell mass by bondPar sign; crossings = knot
//   mass reaching y>=22 (past all three gates) before cull.
// Arms: yield=0 (absolute wall) / yield=4 / yield=2 / gate off.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const MASS = 6000, KNOT = 100, SPAWN = 10;
const EMIT = [[6, 16], [9, 19], [12, 22]];
const T1 = 100, NPROBE = 12;
const TICKS = T1 + NPROBE * SPAWN + 40;

function spawn(hand) {
  q._moore26_mass_set(2, 13, 16, KNOT);
  q._moore26_bondpar_set(2, 13, 16, hand);
  q._moore26_momentum_at_set(2, 13, 16, 3, 500);
}
function census() {
  let kp = 0, km = 0;
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!((x + y + 16) & 1)) continue;
    const mm = Number(q._moore26_mass_get(x, y, 16));
    const bp = q._moore26_bondpar_get(x, y, 16);
    if (mm > 0 && mm < MASS) { if (bp > 0) kp += mm; else if (bp < 0) km += mm; }
  }
  return [kp, km];
}
function run(probeHands, yield_, tg) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_transpar_set(1);
  q._moore26_transgate_set(tg);
  q._moore26_creep_yield_set(yield_);
  for (const [x, y] of EMIT) {
    q._moore26_mass_set(x, y, 16, MASS);
    q._moore26_winding_set(x, y, 16, 6, 300);
    q._moore26_winding_set(x, y, 16, 7, 200);
  }
  const snap = [];
  let xp = 0, xm = 0;                     // crossings by sign
  for (let t = 0; t < TICKS; t++) {
    const hands = t < T1 ? [127, 127, 127, 127, 127, 127] : probeHands;
    const i = Math.floor((t % T1) / SPAWN);
    if (t % SPAWN === 0 && i < hands.length) spawn(hands[i]);
    q._moore26_tick();
    for (let y = 22; y < 32; y++) for (let x = 0; x < 32; x++) {
      if (!((x + y + 16) & 1)) continue;
      const mm = q._moore26_mass_get(x, y, 16);
      const bp = q._moore26_bondpar_get(x, y, 16);
      if (!mm || mm >= MASS) continue;
      if (y >= 22) { if (bp > 0) xp++; else if (bp < 0) xm++; }
      q._moore26_mass_set(x, y, 16, 0);
      q._moore26_bondpar_set(x, y, 16, 0);
      for (let e = 0; e < 9; e++) q._moore26_momentum_at_set(x, y, 16, e, 0);
    }
    if (t % 20 === 19 || t === TICKS - 1) {
      const [kp, km] = census();
      const q19 = q._moore26_charge_get(9, 19, 16);
      const walls = EMIT.map(([x, y]) => q._moore26_bondpar_get(x, y, 16));
      snap.push(`t${t + 1} q=${q19} walls=[${walls}] knots +${kp}/-${km} xing +${xp}/-${xm}`);
    }
  }
  return snap.join('\n   ');
}

const MAJ = [127, 127, -127, 127, 127, -127, 127, 127, -127, 127, 127, -127];
for (const [tag, probe, y, tg] of [
  ['Y0  gate=1 yield=0', MAJ, 0, 1],
  ['Y4  gate=1 yield=4', MAJ, 4, 1],
  ['Y2  gate=1 yield=2', MAJ, 2, 1],
  ['G0  gate=0         ', MAJ, 0, 0],
]) console.log(`${tag}:\n   ${run(probe, y, tg)}\n`);
