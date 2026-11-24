// chiral-burn.mjs — P-violation census on the contact-annihilation
// rule (moore26.c:1611): an odd-cell lump (mass + bondPar) burns
// when an adjacent cell's CHARGE sign disagrees with its handedness.
//
// bondPar is a direction tally -> P-odd (pseudoscalar); charge is a
// scalar -> P-even. sign(q*par) is a P-odd observable: the mirror of
// a stable config is an unstable one. Census hand x side x charge:
//   code predicts burn iff sign(q)*sign(bondPar)<0, side-independent
//   P-symmetry requires burn(h,d,q) == burn(-h,-d,q)
//   any residual side/axis dependence is a further deviation.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const TICKS = 60, MASS = 500, Q0 = 20;
// lump on an ODD cell adjacent to an EVEN charged cell
const SIDES = { '+x': [17, 16, 16], '-x': [15, 16, 16], '+y': [16, 17, 16], '-y': [16, 15, 16], '+z': [16, 16, 17], '-z': [16, 16, 15] };
const E = [16, 16, 16];   // the charged even cell

function run(hand, side, charge) {
  q._moore26_init(32, 32, 32);
  const [lx, ly, lz] = SIDES[side];
  q._moore26_mass_set(lx, ly, lz, MASS);
  q._moore26_bondpar_set(lx, ly, lz, hand);
  q._moore26_charge_set(E[0], E[1], E[2], charge);
  // committed winding on the charged cell so it reads as structure
  q._moore26_winding_set(E[0], E[1], E[2], 0, 300);
  q._moore26_winding_set(E[0], E[1], E[2], 1, 300);
  const m0 = Number(q._moore26_mass_get(lx, ly, lz));
  for (let t = 0; t < TICKS; t++) q._moore26_tick();
  const m1 = Number(q._moore26_mass_get(lx, ly, lz));
  const q1 = Number(q._moore26_charge_get(E[0], E[1], E[2]));
  return { burned: m0 - m1, qLeft: q1 };
}

console.log(`charge-sign x handedness census (${TICKS}t, mass=${MASS}, |q|=${Q0})`);
for (const qq of [Q0, -Q0]) {
  console.log(`--- conduit charge ${qq > 0 ? '+' : '-'}${Math.abs(qq)} ---`);
  console.log('  hand\\side    +x     -x     +y     -y     +z     -z');
  for (const hand of [127, -127, 0]) {
    let row = `  ${hand > 0 ? '+127' : hand < 0 ? '-127' : '  0 '}   `;
    for (const s of ['+x', '-x', '+y', '-y', '+z', '-z']) {
      const r = run(hand, s, qq);
      row += `${String(r.burned).padStart(4)}(${r.qLeft}) `.padEnd(8);
    }
    console.log(row);
  }
}
console.log('\nmirror pairs to compare: burn(+h,+d,q) vs burn(-h,-d,q)');
console.log('  P-symmetric iff equal; the sign(q*par) rule predicts violation');
