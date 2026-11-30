// zeeman-record.mjs — GAUGE_MODE=7: measurement decomposed into
// deterministic dynamics + a field-resident record.
//
// Two changes vs mode 4:
//   roll:  outcome = fmix64(psi, defect[k1], defect[k2], site) — a
//          deterministic function of quantum state + field
//          microstate.  No rf(): same (psi, field) -> same outcome,
//          always.  Born statistics become the ensemble
//          distribution over field microstates.
//   record: post-crossing defect bit = outcome (aligned clears /
//          anti keeps).  The field stores the which-way record:
//          analyzers survive anti outcomes, die on aligned ones.
//
// Arms:
//   R1 record correctness: post-crossing link bit tracks outcome
//      exactly (aligned->0, anti->1).
//   R2 determinism signature: FIXED seed, analyzer at 12 different
//      sites — mode 3 gives identical outcomes (rng stream doesn't
//      see the field); mode 7 varies with the microstate.
//   R3 Born over microstates: aligned fraction over the site
//      ensemble ~0.5; 60deg sequential ~0.75 — the cos^2 law now
//      carried by the microstate distribution, not a roll.
//   R4 analyzer survival: second bonded wing crosses the same link —
//      mode 7: readout only if wing1 rolled anti (~50%); mode 4:
//      never (defect always consumed).
//   R5 ledger: resid=0 everywhere.
//
//   node script/rellink/zeeman-record.mjs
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
const zE = (bi) => B._bravais_bond_get(bi, 4);
const lget = (x, y, z, c) => B._bravais_link_get(x, y, z, c);
const lvb = (x, y, z, c) => B._bravais_link_visons(x, y, z, c);
const ledger = () => [0,1,2,3,4,5].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4] + l[5];

// even-parity spawn sites spread across the lattice
const SITES = [];
for (let x = 4; x <= 12; x++) for (let y = 4; y <= 12; y++)
  for (let z = 4; z <= 12; z += 4)
    if (((x + y + z) & 1) === 0) SITES.push([x, y, z]);

const init = (seed, mode) => {
  B._bravais_init(N, N, N, seed);
  B._bravais_gauge_mode(mode, 8);
};
const spawn = (x, y, z, keA) => {
  B._bravais_setmass(x, y, z, 32);
  const bi = B._bravais_decay(x, y, z, 0);
  const a = B._bravais_bond_get(bi, 1);
  B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, keA);
  return { bi, a };
};

// ---- R1: the defect bit IS the record ----------------------------
{
  let ok = 0, tot = 0, resid = 0;
  for (let r = 0; r < 300; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(7000 + r, 7);
    B._bravais_link_flip(x, y, z, 0);
    const { bi } = spawn(x, y, z, 96);
    const l0 = ledger();
    B._bravais_tick(0);
    resid += S(ledger()) - S(l0);
    const bit = lget(x, y, z, 0), al = zE(bi) < 0;
    if ((al && bit === 0) || (!al && bit === 1)) ok++;
    tot++;
  }
  console.log(`R1 record  : bit==outcome ${ok}/${tot}  sum_resid=${resid}`);
}

// ---- R2: determinism signature — seed fixed, site varied ---------
{
  for (const mode of [3, 7]) {
    const outs = new Set();
    for (let i = 0; i < SITES.length && i < 24; i++) {
      const [x, y, z] = SITES[i];
      init(42, mode);                          // SAME seed every run
      B._bravais_link_flip(x, y, z, 0);
      const { bi } = spawn(x, y, z, 96);
      B._bravais_tick(0);
      outs.add(Math.sign(zE(bi)));
    }
    console.log(`R2 mode=${mode}: distinct outcomes over 24 sites ` +
      `(seed fixed) = ${outs.size}  ${outs.size === 1 ? 'FIELD-BLIND' : 'field-resolved'}`);
  }
}

// ---- R3: Born statistics over the microstate ensemble ------------
{
  let al = 0; const T = 400;
  for (let r = 0; r < T; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(7000 + r, 7);
    B._bravais_link_flip(x, y, z, 0);
    const { bi } = spawn(x, y, z, 96);
    B._bravais_tick(0);
    if (zE(bi) < 0) al++;
  }
  console.log(`R3 born    : aligned ${al}/${T} = ${(al / T).toFixed(3)} ` +
    `(want ~0.5 — from microstate ensemble, no rng)`);
}
{
  // 60deg sequential law under deterministic roll — analyzer 2's
  // bit is still set when wing reaches it (record semantics only
  // touch the crossed link), so every run gets both evals.
  let rep = 0, meas = 0; const T = 300;
  for (let r = 0; r < T; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(9000 + r, 7);
    B._bravais_link_flip(x, y, z, 0);
    B._bravais_link_flip(x + 1, y + 1, z, 4);
    const { bi, a } = spawn(x, y, z, 96);
    B._bravais_tick(0);
    const o1 = zE(bi);
    B._bravais_wset(a, 5, 4);
    B._bravais_tick(0);
    const o2 = zE(bi);
    if (o2 !== 0) { meas++; if (o2 === o1) rep++; }
  }
  console.log(`R3b 60deg  : repeat=${(rep / meas || 0).toFixed(3)} ` +
    `(want ~0.75 — conditional law via microstate ensemble) meas=${meas}/${T}`);
}

// ---- R3c: psi-diverse ensemble ----------------------------------
// approach channel c gives the wing a u6(GAUGE[c]) conjugation
// before eval -> 12 distinct psi states -> richer microstate sample.
{
  const E = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
             [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
             [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
  let al = 0, tot = 0;
  for (const [x, y, z] of [[8, 8, 8], [10, 10, 8], [12, 6, 10], [6, 12, 6]]) {
    for (let c = 0; c < 12; c++) {
      const sx = x - E[c][0], sy = y - E[c][1], sz = z - E[c][2];
      init(3000 + x * 100 + c, 7);
      B._bravais_link_flip(x, y, z, 0);          // analyzer c0 at S
      const { bi, a } = spawn(sx, sy, sz, 96);
      B._bravais_wset(a, 5, c);                  // approach channel
      B._bravais_tick(0);                        // clean hop -> u6(c) on psi
      B._bravais_wset(a, 5, 0);                  // depart on c0
      B._bravais_tick(0);                        // analyzer eval
      if (zE(bi) !== 0) { tot++; if (zE(bi) < 0) al++; }
    }
  }
  console.log(`R3c psi-div: aligned ${al}/${tot} = ${(al / tot || 0).toFixed(3)} ` +
    `(want ~0.5 with quantum-state diversity in the ensemble)`);
}

// ---- R3d: apparatus-microstate ensemble -------------------------
// a pair-flip (k,c1_i)+(j,c2_i) on analyzer triangle i preserves its
// parity -> vb stays 4, mu stays 32 — but defect[k1]/defect[k2] now
// hold decoration bits: real apparatus microstates for the roll.
// Discover the 4 partner pairs empirically.
const E2 = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
            [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
            [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
const idx = (x, y, z) => z * N * N + y * N + x;
function triPairs(x, y, z, c) {
  const pairs = [];
  const jx = x + E2[c][0], jy = y + E2[c][1], jz = z + E2[c][2];
  for (let c1 = 0; c1 < 12 && pairs.length < 4; c1++) {
    if (c1 === c) continue;
    B._bravais_link_flip(x, y, z, c1);
    if (lvb(x, y, z, c) === 4) { B._bravais_link_flip(x, y, z, c1); continue; }
    // vb dropped: triangle {c,c1} exists — find its c2 partner at j
    for (let c2 = 0; c2 < 12; c2++) {
      B._bravais_link_flip(jx, jy, jz, c2);
      if (lvb(x, y, z, c) === 4) { pairs.push([c1, c2]); B._bravais_link_flip(jx, jy, jz, c2); break; }
      B._bravais_link_flip(jx, jy, jz, c2);
    }
    B._bravais_link_flip(x, y, z, c1);          // restore
  }
  return pairs;
}
{
  init(1, 7);
  B._bravais_link_flip(8, 8, 8, 0);
  const pairs = triPairs(8, 8, 8, 0);
  console.log(`R3d pairs  : found ${pairs.length} decoration pairs: ` +
    pairs.map(p => `(${p[0]},${p[1]})`).join(' '));
  let al = 0, tot = 0;
  for (let r = 0; r < 400; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(7000 + r, 7);
    B._bravais_link_flip(x, y, z, 0);
    const pp = triPairs(x, y, z, 0);
    const jx = x + E2[0][0], jy = y + E2[0][1], jz = z + E2[0][2];
    const mask = r & 15;                       // decorate a subset
    for (let t = 0; t < pp.length; t++)
      if (mask & (1 << t)) {
        B._bravais_link_flip(x, y, z, pp[t][0]);
        B._bravais_link_flip(jx, jy, jz, pp[t][1]);
      }
    const { bi } = spawn(x, y, z, 96);
    B._bravais_tick(0);
    if (zE(bi) !== 0) { tot++; if (zE(bi) < 0) al++; }
  }
  console.log(`R3d decorated: aligned ${al}/${tot} = ${(al / tot || 0).toFixed(3)} ` +
    `(want ~0.5 — decorated apparatus microstates)`);
}

// ---- GAUGE_MODE=8: deferred conformance + the quantum eraser ------
// m8 writes the record bit at the crossing but does NOT touch psi —
// collapse materializes only when a later eval consults the stored
// bit.  Consequence: destroying the record before consultation
// un-happens the measurement.
const Eab8 = (bi, a, b) => B._bravais_Eab(bi, a, b);
const fro2 = (bi) => {                 // Cartesian 3x3 Frobenius^2
  let f = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const e = Eab8(bi, i, j); f += e * e; }
  return f; };
// E0: lone crossing leaves psi UNcollapsed in m8 — the record exists
// in the field but no eval has consulted it.  |E|^2=3 (transported
// singlet) vs 1 (collapsed product) in m7.
{
  for (const mode of [7, 8]) {
    let f = 0, n = 0;
    for (let r = 0; r < 200; r++) {
      const [x, y, z] = SITES[r % SITES.length];
      init(11000 + r, mode);
      B._bravais_link_flip(x, y, z, 0);
      const { bi } = spawn(x, y, z, 96);
      B._bravais_tick(0);
      if (zE(bi) !== 0) { f += fro2(bi); n++; }
    }
    console.log(`E0 mode=${mode}: <E^2>=${(f / n || 0).toFixed(2)} ` +
      `(want ${mode === 8 ? '~3 — record written, psi still coherent' : '~1 — collapsed'})`);
  }
}
// E1/E2: same-axis sequential analyzers.  L1 at S c0, L2 at j=S+e0
// c0.  Wing crosses L1 (record written), departs j on c0 -> L2 eval
// consults the record first.
//   E1 record intact : consult conforms psi -> s=+-1 -> repeat ~1.0
//   E2 record erased : harness toggles L1 between hops — the consult
//      finds a destroyed record, the measurement un-happened, and
//      the L2 eval is a FRESH Born read on the still-coherent psi
//      -> repeat ~0.5.  The eraser signature.
for (const erase of [0, 1]) {
  let rep = 0, meas = 0; const T = 300;
  for (let r = 0; r < T; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(12000 + r, 8);
    B._bravais_link_flip(x, y, z, 0);        // L1 analyzer
    B._bravais_link_flip(x + 1, y + 1, z, 0);// L2 same axis at j
    const { bi, a } = spawn(x, y, z, 96);
    B._bravais_tick(0);                      // cross L1, record written
    const o1 = zE(bi);
    if (erase) B._bravais_link_flip(x, y, z, 0);  // destroy the record
    B._bravais_wset(a, 5, 0);                // depart j on c0 -> L2
    B._bravais_tick(0);                      // eval 2 consults record
    const o2 = zE(bi);
    if (o2 !== 0) { meas++; if (o2 === o1) rep++; }
  }
  console.log(`E${erase ? '2 erase  ' : '1 intact '}: ` +
    `same-axis repeat=${(rep / meas || 0).toFixed(3)} meas=${meas}/${T}  ` +
    `(want ~${erase ? '0.5 — record destroyed, Born restored' : '1.0 — conformance'})`);
}
// E3: orthog second analyzer (c2 at j) with intact record — the
// conformed eigenstate gives a fresh Born read on the new axis.
{
  let rep = 0, meas = 0; const T = 300;
  for (let r = 0; r < T; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(13000 + r, 8);
    B._bravais_link_flip(x, y, z, 0);
    B._bravais_link_flip(x + 1, y + 1, z, 2);// L2 orthog at j
    const { bi, a } = spawn(x, y, z, 96);
    B._bravais_tick(0);
    const o1 = zE(bi);
    B._bravais_wset(a, 5, 2);                // depart j on c2 -> L2
    B._bravais_tick(0);
    const o2 = zE(bi);
    if (o2 !== 0) { meas++; if (o2 === o1) rep++; }
  }
  console.log(`E3 orthog  : repeat=${(rep / meas || 0).toFixed(3)} ` +
    `meas=${meas}/${T}  (want ~0.5 — conformed state, fresh axis)`);
}

// ---- R4: analyzer survival — the record has dynamics -------------
// wing1 crosses painted link L at site S t1; wing2 (bond2 wing at
// S-e0, massless dir 0) lands on S at t1 and crosses L at t2 — IF
// it's still defected.  Mode 7: L survives iff wing1 rolled anti.
{
  for (const mode of [4, 7]) {
    let w2measured = 0, w1anti = 0, w1al = 0, w2givenAnti = 0, tot = 0;
    for (let r = 0; r < 200; r++) {
      const [x, y, z] = SITES[r % SITES.length];
      init(5000 + r, mode);
      B._bravais_link_flip(x, y, z, 0);            // analyzer (vb=4)
      const { bi: b1 } = spawn(x, y, z, 96);       // wing1 crosses t1
      B._bravais_setmass(x - 1, y - 1, z, 32);
      const b2 = B._bravais_decay(x - 1, y - 1, z, 0);
      const a2 = B._bravais_bond_get(b2, 1);
      B._bravais_wset(a2, 6, 0); B._bravais_wset(a2, 8, 96);
      B._bravais_wset(a2, 5, 0);                   // -> S then c0
      B._bravais_tick(0);                          // w1 crosses L; a2 lands S
      const o1 = zE(b1);
      if (o1 > 0) w1anti++; else if (o1 < 0) w1al++;
      B._bravais_tick(0);                          // a2 crosses L if still defected
      if (zE(b2) !== 0) { w2measured++; if (o1 > 0) w2givenAnti++; }
      tot++;
    }
    console.log(`R4 mode=${mode}: wing2 measured ${w2measured}/${tot} ` +
      `(w1 anti=${w1anti} al=${w1al})  ` +
      `P(w2|anti)=${w1anti ? (w2givenAnti / w1anti).toFixed(2) : 'n/a'}  ` +
      `${mode === 7 ? 'want ~=1 after anti, ~0 after aligned' : 'want ~0 — defect always consumed'}`);
  }
}
console.log('\ndone.');
