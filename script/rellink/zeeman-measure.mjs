// zeeman-measure.mjs — discriminate candidate field-strength
// measures for the derived Zeeman gap.  Three live modes:
//
//   GAUGE_MODE=4:  mu_eff = |4-2vb| * E_VISON   (commitment/removal
//                  cost — SYMMETRIC under the link flip vb<->4-vb)
//   GAUGE_MODE=5:  mu_eff =     vb  * E_VISON   (stored frustration)
//   GAUGE_MODE=6:  mu_eff =   (4-vb)* E_VISON   (heal headroom)
//
// The mandatory backreaction toggles every crossed link, so the
// field's own dynamics map vb <-> 4-vb.  A strength measure that
// assigns different gaps to two Z2-equivalent configurations breaks
// the defect field's own symmetry — only mode 4 is flip-invariant.
//
// Arms:
//   M1 profile table: measured |zE| for each (mode, vb) cell —
//      modes 5/6 must give complementary-asymmetric rows.
//   M2 dead bands: each mode has exactly one dead vb — verify the
//      no-readout signature lands on the predicted cell.
//   M3 flip-pair: vb=1 vs vb=3 analyzers — same |field| under the
//      Z2 symmetry -> only mode 4 should give equal gaps.
//
//   node script/rellink/zeeman-measure.mjs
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
const Eab = (bi, a, b) => B._bravais_Eab(bi, a, b);
const zE = (bi) => B._bravais_bond_get(bi, 4);
const lvb = (x, y, z, c) => B._bravais_link_visons(x, y, z, c);
const fro2 = (bi) => {
  let s = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const e = Eab(bi, i, j); s += e * e;
  }
  return s;
};

const tuneVb = (x, y, z, c, target) => {
  for (let pass = 0; pass < 2 && lvb(x, y, z, c) > target; pass++)
    for (let c2 = 0; c2 < 12 && lvb(x, y, z, c) > target; c2++) {
      if (c2 === c) continue;
      const before = lvb(x, y, z, c);
      B._bravais_link_flip(x, y, z, c2);
      if (lvb(x, y, z, c) >= before) B._bravais_link_flip(x, y, z, c2);
    }
};
const spawn = (keA) => {
  B._bravais_setmass(8, 8, 8, 32);
  const bi = B._bravais_decay(8, 8, 8, 0);
  const a = B._bravais_bond_get(bi, 1);
  B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, keA);
  return { bi, a };
};
const pred = (mode, vb) =>
  mode === 4 ? Math.abs(4 - 2 * vb) * 8 :
  mode === 5 ? vb * 8 : (4 - vb) * 8;

// ---- M1: measured profile table ----------------------------------
console.log('M1 measured |zE| gap profile (rows=vb, cols=mode):');
console.log('        m4 |4-2v|   m5 v*E   m6 (4-v)*E');
const table = [];
for (let vb = 0; vb <= 4; vb++) {
  const row = [];
  for (const mode of [4, 5, 6]) {
    let seen = new Set(), dead = 0;
    for (let r = 0; r < 24; r++) {
      B._bravais_init(N, N, N, 300 + r);
      B._bravais_gauge_mode(mode, 8);
      B._bravais_link_flip(8, 8, 8, 0);
      tuneVb(8, 8, 8, 0, vb);
      const { bi } = spawn(96);
      B._bravais_tick(0);
      const z = zE(bi);
      if (z === 0) dead++;
      seen.add(Math.abs(z));
    }
    row.push(seen.size === 1 && dead === 24 ? 'dead' : [...seen].sort((a, b) => a - b).join('/'));
  }
  table.push(row);
  console.log(`  vb=${vb}:  ${row.map(s => String(s).padStart(10)).join(' ')}`);
}

// ---- M2: dead-band signature — |E|^2 must stay 3 (unmeasured) ----
console.log('\nM2 dead-band no-readout signature:');
for (const [mode, vb] of [[4, 2], [5, 0], [6, 4]]) {
  B._bravais_init(N, N, N, 41);
  B._bravais_gauge_mode(mode, 8);
  B._bravais_link_flip(8, 8, 8, 0);
  tuneVb(8, 8, 8, 0, vb);
  const { bi } = spawn(96);
  B._bravais_tick(0);
  console.log(`  m${mode} vb=${vb}: vb_now=${lvb(8,8,8,0)} zE=${zE(bi)} ` +
    `|E|^2=${fro2(bi).toFixed(3)} (want 3=unmeasured)`);
}

// ---- M3: flip-pair — vb=1 vs vb=3 strength equality --------------
console.log('\nM3 flip-pair vb=1 vs vb=3 (same |field| under Z2 flip):');
for (const mode of [4, 5, 6]) {
  const gaps = [];
  for (const vb of [1, 3]) {
    B._bravais_init(N, N, N, 50 + vb);
    B._bravais_gauge_mode(mode, 8);
    B._bravais_link_flip(8, 8, 8, 0);
    tuneVb(8, 8, 8, 0, vb);
    const { bi } = spawn(96);
    B._bravais_tick(0);
    gaps.push(Math.abs(zE(bi)));
  }
  console.log(`  m${mode}: vb=1 -> ${gaps[0]}, vb=3 -> ${gaps[1]}  ` +
    `${gaps[0] === gaps[1] ? 'SYMMETRIC' : 'asymmetric'} ` +
    `(pred ${pred(mode, 1)}/${pred(mode, 3)})`);
}
console.log('\ndone.');
