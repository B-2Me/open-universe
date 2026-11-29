// precession.mjs — the substrate's "g analog": spinor transport rate.
//
// Each bond-wing hop conjugates the bond psi by u6(GAUGE[c])
// (src/bravais.c:363).  GAUGE[c] is the pi-rotation about the edge's
// OWN axis (EL[36]=(i+j)/sqrt2 for c0), order 4 in 2O: U^2=-I, U^4=+I.
// So a lone riding wing rotates the bond's correlation tensor by the
// SO3 image R(v)=2(n.v)n-v per hop — measurable exactly via the
// 13-axis Eab alphabet.  The spinor's -1 at 2 hops is a global phase
// on the bond: invisible to Eab (correctly — phases don't commute
// into observables); the discrete sheet flip lives on F instead
// (measured in holonomy.mjs).
//
// Arms:
//   P1 bare transport, A rides c0, B parked: Eab_n == -(R^n a).b for
//      all 169 axis pairs — rep-exact, zero anomalous term
//   P2 lockstep control: symmetric wings share the hop schedule ->
//      (U x U')|singlet> = -|singlet> -> Eab pinned (differential-only)
//   P3 direction dependence: A rides c4 -> rotation axis swaps to
//      (1,0,1)/sqrt2 — the connection, not a universal rotation
//   P4 dressed: mode 1 + painted links on A's rail — heals speed A
//      up; transport law per hop must stay rep-exact, resid=0
//
//   node script/rellink/precession.mjs
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const DIR = join(process.cwd(), 'docs/public/wasm/belt');
async function loadBravais(file = 'bravais.js') {
  const require = createRequire(import.meta.url);
  const wasmPath = join(DIR, file);
  const cPath = join(process.cwd(), 'src/bravais.c');
  try {
    if (statSync(wasmPath).mtimeMs < statSync(cPath).mtimeMs
        && !process.env.BRAVAIS_STALE_OK)
      throw new Error(`${file} is OLDER than src/bravais.c — stale build`);
  } catch (e) { if (!e.message.includes('stale')) throw e; }
  const src = readFileSync(wasmPath, 'utf8');
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
    mod, mod.exports, require, DIR, file);
  const factory = mod.exports.createBravais || mod.exports;
  const Module = await factory({});
  console.log(`[bravais] loaded ${file} rev=${Module.ccall('bravais_gitrev', 'string', [], [])}`);
  return Module;
}

const B = await loadBravais();
const N = 16;
const wk = (i, f) => B._bravais_walker_get(i, f);
const ledger = () => [0,1,2,3,4].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4];

// 13-axis alphabet (mirror of AXES in bravais.c)
const S2 = Math.SQRT1_2, S3 = 1/Math.sqrt(3);
// 13-axis alphabet (mirror of AXES in bravais.c — index 8 is (0,+,-))
const AXES = [[1,0,0],[0,1,0],[0,0,1],[S2,S2,0],[S2,-S2,0],
              [S2,0,S2],[S2,0,-S2],[0,S2,S2],[0,S2,-S2],
              [S3,S3,S3],[S3,S3,-S3],[S3,-S3,S3],[-S3,S3,S3]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// pi rotation about n: v -> 2(n.v)n - v
const rot = (v,n) => { const d = 2*dot(v,n);
  return [d*n[0]-v[0], d*n[1]-v[1], d*n[2]-v[2]]; };
// predicted singlet Eab after h hops: -(R^h a).b
function ePred(a, b, h, n) {
  let v = AXES[a];
  for (let i = 0; i < h; i++) v = rot(v, n);
  return -dot(v, AXES[b]);
}
// worst |meas - pred| over all 169 pairs
function scanE(bi, h, n) {
  let worst = 0, wa = -1, wb = -1;
  for (let a = 0; a < 13; a++) for (let b = 0; b < 13; b++) {
    const m = B._bravais_Eab(bi, a, b), d = Math.abs(m - ePred(a, b, h, n));
    if (d > worst) { worst = d; wa = a; wb = b; }
  }
  return { worst, wa, wb };
}

// mint a decay pair, park wing B, return [wiA, bi]
function loneWing(cA, mode) {
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(mode, 8);
  B._bravais_setmass(8, 8, 8, 64);
  const bi = B._bravais_decay(8, 8, 8, cA);
  const wiA = B._bravais_bond_get(bi, 1), wiB = B._bravais_bond_get(bi, 2);
  B._bravais_wset(wiA, 6, 0);    // massless -> v=1, hop every tick
  B._bravais_wset(wiB, 8, 0);    // ke=0 -> parked
  return [wiA, wiB, bi];
}

// ---- P1: bare transport along c0 ------------------------------------
// u6(g) = q0 I + i(q1 sz + q2 sy + q3 sx): EL[36]=(0,S2,S2,0) rotates
// the Bloch sphere by pi about (q3,q2,q1) = (0,1,1)/sqrt2 = AXES[7].
{
  const n = AXES[7];
  const [wiA,, bi] = loneWing(0, 0);
  console.log(`P1 bare  : wingA=${wiA} bond=${bi} axis=(0,1,1)/rt2=AXES[7]`);
  console.log(`   t0    : E(7,7)=${B._bravais_Eab(bi,7,7).toFixed(4)} ` +
    `E(0,0)=${B._bravais_Eab(bi,0,0).toFixed(4)} E(0,1)=${B._bravais_Eab(bi,0,1).toFixed(4)}`);
  for (let t = 1; t <= 8; t++) {
    B._bravais_tick(0);
    const r = scanE(bi, t, n);
    console.log(`   t=${t} pos=(${wk(wiA,0)},${wk(wiA,1)},${wk(wiA,2)}) ` +
      `E(7,7)=${B._bravais_Eab(bi,7,7).toFixed(3)} ` +
      `E(0,0)=${B._bravais_Eab(bi,0,0).toFixed(3)} ` +
      `E(0,1)=${B._bravais_Eab(bi,0,1).toFixed(3)} ` +
      `maxErr=${r.worst.toExponential(2)} (a=${r.wa},b=${r.wb})`);
  }
}

// ---- P2: lockstep control — symmetric wings, Eab pinned -------------
{
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(0, 8);
  B._bravais_setmass(8, 8, 8, 64);
  const bi = B._bravais_decay(8, 8, 8, 0);
  const wiA = B._bravais_bond_get(bi, 1), wiB = B._bravais_bond_get(bi, 2);
  B._bravais_wset(wiA, 6, 0); B._bravais_wset(wiB, 6, 0);  // both massless, v=1
  let worst = 0;
  for (let t = 1; t <= 8; t++) {
    B._bravais_tick(0);
    for (let a = 0; a < 13; a++) for (let b = 0; b < 13; b++) {
      const d = Math.abs(B._bravais_Eab(bi, a, b) - (-dot(AXES[a], AXES[b])));
      if (d > worst) worst = d;
    }
  }
  console.log(`P2 lock  : 8 ticks both riding -> max |Eab - singlet| = ` +
    `${worst.toExponential(2)} ${worst < 1e-5 ? '(PINNED — phase only)' : '(DRIFTED!)'}`);
}

// ---- P3: direction dependence — c4, EL[40]=(0,S2,0,S2) --------------
// axis (q3,q2,q1) = (S2,0,S2) = (1,0,1)/sqrt2 = AXES[5]
{
  const n = AXES[5];
  const [wiA,, bi] = loneWing(4, 0);
  const r1 = scanE(bi, 0, n);
  B._bravais_tick(0);
  const r2 = scanE(bi, 1, n);
  console.log(`P3 c4    : axis=(1,0,1)/rt2  t0 maxErr=${r1.worst.toExponential(2)} ` +
    `t1 maxErr=${r2.worst.toExponential(2)} ` +
    `E(5,5)=${B._bravais_Eab(bi,5,5).toFixed(3)} (axis-invariant=-1)`);
}

// ---- P4: dressed — backreaction on, painted links on A's rail -------
// Keep A MASSIVE (mass=12, ke=32, v~0.66): heals raise ke -> v shifts
// -> hop SCHEDULE perturbs, but transport law must stay rep-exact
// PER HOP.  Paint the rail A actually crosses: (8,8,8)c0, (9,9,8)c0,
// (10,10,8)c0 — each painted link heals vb=4 -> ke += 32.
{
  const n = AXES[7];
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(1, 8);
  B._bravais_setmass(8, 8, 8, 64);
  const bi = B._bravais_decay(8, 8, 8, 0);
  const wiA = B._bravais_bond_get(bi, 1), wiB = B._bravais_bond_get(bi, 2);
  B._bravais_wset(wiB, 8, 0);                       // park B (ke=0, v=0)
  B._bravais_link_flip(8, 8, 8, 0);
  B._bravais_link_flip(9, 9, 8, 0);
  B._bravais_link_flip(10, 10, 8, 0);
  const l0 = ledger(); const v0 = B._bravais_visons();
  let hops = 0, px = wk(wiA, 0), py = wk(wiA, 1), pz = wk(wiA, 2), worst = 0;
  for (let t = 1; t <= 8; t++) {
    B._bravais_tick(0);
    const moved = wk(wiA,0) !== px || wk(wiA,1) !== py || wk(wiA,2) !== pz;
    if (moved) { hops++; px = wk(wiA,0); py = wk(wiA,1); pz = wk(wiA,2); }
    const r = scanE(bi, hops, n);              // law: predict by HOP count
    if (r.worst > worst) worst = r.worst;
    console.log(`   t=${t} hops=${hops} ke=${wk(wiA,8)} dir=${wk(wiA,5)} ` +
      `E(0,0)=${B._bravais_Eab(bi,0,0).toFixed(3)} maxErr=${r.worst.toExponential(2)}`);
  }
  const l1 = ledger();
  console.log(`P4 dress : visons ${v0}->${B._bravais_visons()} ` +
    `maxErr(vs hop-count)=${worst.toExponential(2)} ` +
    `resid=${S(l1)-S(l0)} ${S(l1)===S(l0) ? 'CLOSED' : 'LEAK!'}`);
}
console.log('\ndone.');
