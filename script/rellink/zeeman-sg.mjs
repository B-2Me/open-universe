// zeeman-sg.mjs — GAUGE_MODE=3: the defected link as a Stern-Gerlach
// analyzer on the bond's own spinor (the sigma.B term, direction
// included).
//
// A bonded wing crossing a defected link gets its slot projectively
// read on the link's own transport axis n(c) = (q3,q2,q1) of
// EL[GAUGE[c]] — the same axis u6(GAUGE[c]) precesses about, so the
// projector commutes with transport.  Born weight (1+-<sigma_n>)/2
// picks aligned (zE=-MU) or anti-aligned (zE=+MU); the bond's zE
// register delta books into the internal ledger column, and an
// unaffordable anti-aligned outcome refuses the hop (the
// field-gradient force).
//
// Channel field axes (spinor space):
//   c0 -> (0,1,1)/sqrt2 = AXES[7];  c2 -> (0,-1,1)/sqrt2 (orthogonal);
//   c4 -> (1,0,1)/sqrt2 (60 deg from c0).
//
// Arms:
//   S1 collapse signature: singlet wing crosses a defected c0 link ->
//      psi -> product |+-n>|−n>, so E(a,b) = -(a.n)(b.n) over all
//      169 axis pairs (separable, rank-1) and zE = +-MU.
//   S2 Born rule: N fresh runs -> aligned fraction ~0.5 (singlet slot
//      is maximally mixed, s=0).
//   S3 sequential analyzers: a second defected link downstream on the
//      same axis (c0) -> outcome repeats deterministically (memory);
//      orthogonal axis (c2) -> 50/50; 60deg axis (c4) -> 75/25
//      conditional — the cos^2(theta/2) law on the bond's spinor.
//   S4 field-gradient force: ke < MU -> anti-aligned rolls bounce
//      (bond stays singlet, walker thermalizes); aligned rolls pass
//      and release MU into ke.
//
//   node script/rellink/zeeman-sg.mjs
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
const N = 16, MU = 8;
const wk = (i, f) => B._bravais_walker_get(i, f);
const Eab = (bi, a, b) => B._bravais_Eab(bi, a, b);
const zE = (bi) => B._bravais_bond_get(bi, 4);
const ledger = () => [0,1,2,3,4,5].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4] + l[5];

// 13-axis alphabet mirrored from src/bravais.c
const S2 = 0.70710678, S3 = 0.57735027;
const AXES = [
  [1,0,0],[0,1,0],[0,0,1],[S2,S2,0],[S2,-S2,0],
  [S2,0,S2],[S2,0,-S2],[0,S2,S2],[0,-S2,S2],
  [S3,S3,S3],[S3,S3,-S3],[S3,-S3,S3],[-S3,S3,S3]];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const N0 = AXES[7];                       // c0 field axis (0,1,1)/sqrt2

const init = (seed) => {
  B._bravais_init(N, N, N, seed);
  B._bravais_gauge_mode(3, 8);
  B._bravais_gauge_mu(MU);
};

// mint a decay singlet at (8,8,8): wing A massless on dir 0, wing B
// left massive on dir 1 (drifts away from the painted corridor).
const spawn = (keA) => {
  B._bravais_setmass(8, 8, 8, 32);
  const bi = B._bravais_decay(8, 8, 8, 0);
  const a = B._bravais_bond_get(bi, 1), b = B._bravais_bond_get(bi, 2);
  B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, keA);   // massless, ke
  return { bi, a, b };
};

// ---- S1: collapse signature — Eab factors onto the analyzer axis --
init(7);
B._bravais_link_flip(8, 8, 8, 0);          // analyzer: painted c0 link
{
  const { bi, a } = spawn(64);
  const l0 = ledger();
  B._bravais_tick(0);
  const l1 = ledger();
  let maxErr = 0;
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) {
    const pred = -dot(AXES[i], N0) * dot(AXES[j], N0);
    maxErr = Math.max(maxErr, Math.abs(Eab(bi, i, j) - pred));
  }
  console.log(`S1 collapse: crossed link -> pos=(${wk(a,0)},${wk(a,1)},${wk(a,2)})`);
  console.log(`           E(7,7)=${Eab(bi,7,7).toFixed(4)} (want -1)  ` +
    `E(0,0)=${Eab(bi,0,0).toFixed(4)} (want 0)  ` +
    `E(0,7)=${Eab(bi,0,7).toFixed(4)} (want 0)`);
  console.log(`           maxErr vs -(a.n)(b.n) over 169 pairs: ${maxErr.toExponential(2)}`);
  console.log(`           zE=${zE(bi)} (+-${MU})  ` +
    `dL=[${l1.map((v,i)=>v-l0[i])}] resid=${S(l1)-S(l0)} ` +
    `${S(l1)===S(l0)?'CLOSED':'LEAK!'}`);
}

// ---- S2: Born rule on the singlet ---------------------------------
{
  const TR = 400;
  let aligned = 0, resid = 0;
  for (let r = 0; r < TR; r++) {
    init(1000 + r);
    B._bravais_link_flip(8, 8, 8, 0);
    const { bi } = spawn(64);
    const l0 = ledger();
    B._bravais_tick(0);
    resid += S(ledger()) - S(l0);
    if (zE(bi) < 0) aligned++;
  }
  console.log(`S2 Born   : aligned ${aligned}/${TR} = ${(aligned/TR).toFixed(3)} ` +
    `(want ~0.5)  sum_resid=${resid}`);
}

// ---- S3: sequential analyzers — memory + cos^2(theta/2) ------------
// second analyzer painted on the hop-2 link (9,9,8)cX; A steered to
// channel X after hop 1.  Repeat = zE sign unchanged.
for (const [tag, c2ch, want] of [
    ['same axis (c0)', 0, 1.0],
    ['orthog    (c2)', 2, 0.5],
    ['60deg     (c4)', 4, 0.75]]) {
  const TR = 400;
  let repeat = 0, n1al = 0, n1al2al = 0, resid = 0;
  for (let r = 0; r < TR; r++) {
    init(5000 + r);
    B._bravais_link_flip(8, 8, 8, 0);
    B._bravais_link_flip(9, 9, 8, c2ch);
    const { bi, a } = spawn(64);
    const l0 = ledger();
    B._bravais_tick(0);                  // hop 1: analyzer 1 (axis n0)
    const o1 = zE(bi);
    B._bravais_wset(a, 5, c2ch);         // steer to second channel
    B._bravais_tick(0);                  // hop 2: analyzer 2 (axis n2)
    resid += S(ledger()) - S(l0);
    const o2 = zE(bi);
    if (o2 === o1) repeat++;
    if (o1 < 0) { n1al++; if (o2 < 0) n1al2al++; }
  }
  console.log(`S3 ${tag}: repeat=${(repeat/TR).toFixed(3)} (want ~${want})  ` +
    `P(al2|al1)=${n1al ? (n1al2al/n1al).toFixed(3) : 'n/a'}  ` +
    `sum_resid=${resid}`);
}

// ---- S4: field-gradient force — anti-aligned bounce ----------------
{
  const TR = 200;
  let crossed = 0, bounced = 0, singletHeld = 0, resid = 0;
  for (let r = 0; r < TR; r++) {
    init(9000 + r);
    B._bravais_link_flip(8, 8, 8, 0);
    const { bi, a } = spawn(4);          // ke=4 < MU=8: anti unaffordable
    const l0 = ledger();
    B._bravais_tick(0);
    resid += S(ledger()) - S(l0);
    if (wk(a, 0) === 9) crossed++;
    else {
      bounced++;
      // refused wing: bond must still be the uncollapsed singlet
      if (Math.abs(Eab(bi, 0, 0) + 1) < 1e-4) singletHeld++;
    }
  }
  console.log(`S4 bounce : crossed=${crossed} bounced=${bounced} ` +
    `(want ~50/50)  bond-uncollapsed-on-bounce=${singletHeld}/${bounced}  ` +
    `sum_resid=${resid}`);
}
console.log('\ndone.');
