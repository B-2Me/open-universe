// chiral-select.mjs — emergent chirality selection.
//
// v1 finding (mutual arm): opposite-bondPar lumps at range-2
// annihilate INSTANTLY (both mass=0 in one tick; the dead cell
// still annihilates the partner) — no rescue window for charge.
// So the selection census uses ISOLATED lumps (>=4 apart, no
// range-2 odd partner) inside a sustained charge bath:
//
//   bath: each lump's own charged face-neighbor, re-seeded each tick
//   prediction: mismatched handedness burns (4x|q|/unit reservoir),
//   matched survives; mirror charge flips the survivor
//   controls: no charge -> all survive; finite reservoir -> the
//   charge is spent by burning and the remainder survive
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const TICKS = 200, MASS = 400, Q0 = 20;
// isolated lumps: x spaced 4 (no range-2), odd cells on y=17 row,
// charged even neighbor directly below at y=16
const lumps = [];
for (let i = 0; i < 6; i++)
  lumps.push({ x: 8 + 4 * i, y: 17, z: 16, hand: i % 2 ? -127 : 127,
               bath: [8 + 4 * i, 16, 16] });

function run(qSeed, sustain) {
  q._moore26_init(32, 32, 32);
  for (const l of lumps) {
    q._moore26_mass_set(l.x, l.y, l.z, MASS);
    q._moore26_bondpar_set(l.x, l.y, l.z, l.hand);
  }
  const seed = () => { for (const l of lumps)
    q._moore26_charge_set(l.bath[0], l.bath[1], l.bath[2], qSeed); };
  if (qSeed) seed();
  const snap = [];
  for (let t = 0; t < TICKS; t++) {
    if (sustain && qSeed) seed();
    q._moore26_tick();
    if (t === 39 || t === 99 || t === TICKS - 1) {
      let p = 0, m = 0;
      for (const l of lumps) { const mm = Number(q._moore26_mass_get(l.x, l.y, l.z));
        if (l.hand > 0) p += mm; else m += mm; }
      snap.push(`t${t + 1}:+${p}/-${m}`);
    }
  }
  return snap.join('  ');
}

console.log(`6 isolated lumps (3x +h, 3x -h, mass=${MASS} each = ${3 * MASS}/hand), bath |q|=${Q0}`);
for (const [tag, qSeed, sustain] of [
  ['q=0   control       ', 0, false],
  ['q=+20 sustained bath', Q0, true],
  ['q=-20 sustained bath', -Q0, true],
  ['q=+20 finite bath   ', Q0, false],
]) console.log(`${tag}: ${run(qSeed, sustain)}`);
console.log('\nselection iff survivors skew to the charge-matched handedness');
