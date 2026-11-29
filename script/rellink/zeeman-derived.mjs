// zeeman-derived.mjs — GAUGE_MODE=4: the S-G analyzer with the gap
// DERIVED from the link's own rest-energy content instead of the
// authored MU parameter:
//
//   mu_eff = |(4 - 2*vb) * E_VISON|   (vb = frustrated triangles
//   incident on the crossed link, read live before the eval)
//
// Rationale: the only field energy a crossing ever sees is the link's
// own flip cost dE — so the Zeeman splitting rides on it.  Field
// strength is now measured, not set: an isolated defect (vb=4) is a
// strong analyzer (mu=32), a link in a neutral frustration bath
// (vb=2) is DEAD — a zero-strength field can't resolve a spin, so the
// readout is skipped entirely (no collapse, no zE, free passage).
//
// Arms:
//   D1 isolated link: vb=4 -> mu_eff=32.  Collapse signature intact
//      (Eab -> -(a.n)(b.n) rank-1), zE=+-32 (not authored 8).
//   D2 threshold: anti-aligned needs ke>=32 — ke=31 bounces ~50%,
//      ke=33 all cross.
//   D3 dead analyzer: vb=2 -> mu_eff=0 -> NO readout: singlet
//      survives the crossing, zE untouched, free passage (dE=0 too).
//   D4 down-conversion: strong (vb=4, mu=32) then mid (vb=3, mu=16)
//      sequential analyzers — zE converts 32<->16, delta books.
//   D5 statistics at the derived scale: Born / memory / orthog /
//      60deg law must be UNCHANGED — probabilities don't see mu.
//
//   node script/rellink/zeeman-derived.mjs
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
const Eab = (bi, a, b) => B._bravais_Eab(bi, a, b);
const zE = (bi) => B._bravais_bond_get(bi, 4);
const lvb = (x, y, z, c) => B._bravais_link_visons(x, y, z, c);
const ledger = () => [0,1,2,3,4,5].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4] + l[5];

const S2 = 0.70710678, S3 = 0.57735027;
const AXES = [
  [1,0,0],[0,1,0],[0,0,1],[S2,S2,0],[S2,-S2,0],
  [S2,0,S2],[S2,0,-S2],[0,S2,S2],[0,-S2,S2],
  [S3,S3,S3],[S3,S3,-S3],[S3,-S3,S3],[-S3,S3,S3]];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
const N0 = AXES[7];                       // c0 field axis (0,1,1)/sqrt2

const init = (seed) => {
  B._bravais_init(N, N, N, seed);
  B._bravais_gauge_mode(4, 8);          // derived gap; MU never set
};
const spawn = (keA) => {
  B._bravais_setmass(8, 8, 8, 32);
  const bi = B._bravais_decay(8, 8, 8, 0);
  const a = B._bravais_bond_get(bi, 1);
  B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, keA);
  return { bi, a };
};

// step vb on link (x,y,z)c down toward target by flipping OTHER
// channels at the same site that share a triangle with it.  Each
// sharing flip toggles exactly one of the link's incident triangles.
const tuneVb = (x, y, z, c, target) => {
  const flipped = [];
  for (let c2 = 0; c2 < 12 && lvb(x, y, z, c) > target; c2++) {
    if (c2 === c) continue;
    const before = lvb(x, y, z, c);
    B._bravais_link_flip(x, y, z, c2);
    const after = lvb(x, y, z, c);
    if (after < before) flipped.push(c2);
    else B._bravais_link_flip(x, y, z, c2);      // undo non-sharers
  }
  return flipped;
};

// ---- D1: isolated link — gap derived = 32, collapse exact --------
init(7);
B._bravais_link_flip(8, 8, 8, 0);
{
  const vb = lvb(8, 8, 8, 0);
  const { bi, a } = spawn(64);
  const l0 = ledger();
  B._bravais_tick(0);
  const l1 = ledger();
  let maxErr = 0;
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++) {
    const pred = -dot(AXES[i], N0) * dot(AXES[j], N0);
    maxErr = Math.max(maxErr, Math.abs(Eab(bi, i, j) - pred));
  }
  console.log(`D1 isolated: vb=${vb} -> mu_eff=${Math.abs(4-2*vb)*8} (derived, want 32)`);
  console.log(`           zE=${zE(bi)} (+-32)  E(7,7)=${Eab(bi,7,7).toFixed(4)}  maxErr=${maxErr.toExponential(2)}`);
  console.log(`           dL=[${l1.map((v,i)=>v-l0[i])}] resid=${S(l1)-S(l0)} ${S(l1)===S(l0)?'CLOSED':'LEAK!'}`);
}

// ---- D2: threshold at the derived scale --------------------------
{
  for (const ke of [31, 33]) {
    let crossed = 0;
    for (let r = 0; r < 200; r++) {
      init(1000 + r);
      B._bravais_link_flip(8, 8, 8, 0);
      const { a } = spawn(ke);
      B._bravais_tick(0);
      if (wk(a, 0) === 9) crossed++;
    }
    console.log(`D2 ke=${ke}: crossed=${crossed}/200 ` +
      `(mu_eff=32 -> want ${ke<32?'~aligned-only ~50%':'100%'})`);
  }
}

// ---- D3: dead analyzer — vb=2 reads nothing ----------------------
init(21);
{
  B._bravais_link_flip(8, 8, 8, 0);
  const adj = tuneVb(8, 8, 8, 0, 2);
  const vb = lvb(8, 8, 8, 0);
  const { bi, a } = spawn(64);
  const l0 = ledger();
  B._bravais_tick(0);
  const l1 = ledger();
  // singlet survives transport: the pi-rotation is a conjugation, so
  // E(i,j) = -(R e_i).e_j stays FULL-RANK (Frobenius^2 = 3 on the
  // Cartesian 3x3); a collapsed product would collapse it to 1.
  let fro2 = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const e = Eab(bi, i, j); fro2 += e * e;
  }
  console.log(`D3 dead    : vb=${vb} (adj ${adj}) -> mu_eff=0 -> skipped readout`);
  console.log(`           pos=(${wk(a,0)},${wk(a,1)},${wk(a,2)}) zE=${zE(bi)} ` +
    `|E|^2=${fro2.toFixed(4)} (want 3=transported singlet, not 1=collapsed) ` +
    `dL=[${l1.map((v,i)=>v-l0[i])}] resid=${S(l1)-S(l0)}`);
}

// ---- D4: down-conversion 32 -> 16 across analyzers ---------------
init(22);
{
  B._bravais_link_flip(8, 8, 8, 0);              // vb=4 -> mu=32
  B._bravais_link_flip(9, 9, 8, 4);              // c4: 60deg axis
  tuneVb(9, 9, 8, 4, 3);                          // -> vb=3 -> mu=16
  const vb1 = lvb(8, 8, 8, 0), vb2 = lvb(9, 9, 8, 4);
  const { bi, a } = spawn(96);
  B._bravais_tick(0);
  const o1 = zE(bi);
  const vb2b = lvb(9, 9, 8, 4);                    // live, post-hop1
  B._bravais_wset(a, 5, 4);
  const l0 = ledger();
  B._bravais_tick(0);
  const l1 = ledger();
  console.log(`D4 convert : vb1=${vb1}(mu32) vb2=${vb2}->${vb2b}(mu16)`);
  console.log(`           zE ${o1} -> ${zE(bi)}  ` +
    `dL=[${l1.map((v,i)=>v-l0[i])}] resid=${S(l1)-S(l0)} ${S(l1)===S(l0)?'CLOSED':'LEAK!'}`);
}

// ---- D5: statistics at the derived scale — unchanged -------------
for (const [tag, c2ch, want] of [
    ['same axis (c0)', 0, 1.0],
    ['orthog    (c2)', 2, 0.5],
    ['60deg     (c4)', 4, 0.75]]) {
  const TR = 400;
  let repeat = 0, aligned1 = 0, resid = 0;
  for (let r = 0; r < TR; r++) {
    init(5000 + r);
    B._bravais_link_flip(8, 8, 8, 0);
    B._bravais_link_flip(9, 9, 8, c2ch);
    const { bi, a } = spawn(96);
    const l0 = ledger();
    B._bravais_tick(0);
    const o1 = zE(bi);
    B._bravais_wset(a, 5, c2ch);
    B._bravais_tick(0);
    resid += S(ledger()) - S(l0);
    const o2 = zE(bi);
    if (o2 === o1) repeat++;
    if (o1 < 0) aligned1++;
  }
  console.log(`D5 ${tag}: repeat=${(repeat/TR).toFixed(3)} (want ~${want})  ` +
    `born1=${(aligned1/TR).toFixed(3)}  sum_resid=${resid}`);
}
console.log('\ndone.');
