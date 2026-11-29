// holonomy.mjs — the substrate's Rauch-Werner test.
//
// A walker's frame F (0..95, O_h^D = 2O x C2) right-multiplies by
// BVG[c] per link hop, plus a central PE insertion per defected link
// crossed (src/bravais.c:304,334).  Driving a massless probe around a
// closed triangular plaquette therefore accumulates exactly the
// plaquette's Z2 flux into PAR(F):
//
//   lap around clean plaquette  -> 0 PE insertions -> no sheet flip
//   lap around vison plaquette  -> 1 PE insertion  -> sheet flip (-1)
//   two laps around the vison   -> 2 PE insertions -> restored (+1)
//
// The 720-degree period: parity flips once per lap but the SHEET
// restores only after two — the double cover measured dynamically.
//
// Arms:
//   A clean plaquette, 1 lap        expect 0 flips
//   B vison plaquette, 1 lap        expect 1 flip;  F_B == F_A*PE
//   C vison plaquette, 2 laps       expect 2 flips -> net restored
//   D vison, reversed loop          expect 1 flip (Z2: no chirality)
//   E out-and-back on painted edge  expect even (2 PE = can't fake)
//
//   node script/rellink/holonomy.mjs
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
const N = 16, PE = 1;
const wk = (i, f) => B._bravais_walker_get(i, f);
const EDGES = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],
               [1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
const step = (p, c) => [(p[0]+EDGES[c][0]+N)%N, (p[1]+EDGES[c][1]+N)%N, (p[2]+EDGES[c][2]+N)%N];
// mirror of EDGE_TRI in bravais.c: for directed edge c, the (c1,c2)
// pairs with EDGES[c]+EDGES[c2] == EDGES[c1]  (tri: u-c->v-c2->w-(c1^1)->u)
const tris = (c) => {
  const out = [];
  for (let c1 = 0; c1 < 12 && out.length < 4; c1++)
    for (let c2 = 0; c2 < 12; c2++) {
      let ok = 1;
      for (let d = 0; d < 3; d++)
        if (EDGES[c][d] + EDGES[c2][d] !== EDGES[c1][d]) { ok = 0; break; }
      if (ok) { out.push([c1, c2]); break; }
    }
  return out;
};

// choose leg-1 channel c=0 and its first EDGE_TRI pair
const C = 0;
const [C1, C2] = tris(C)[0];
const U = [8, 8, 8];
const V = step(U, C), W = step(U, C1);           // w = u+EDGES[c1] = v+EDGES[c2]
const LAP   = [C, C2, C1 ^ 1];                    // forward loop
const LAP_R = [C1, C2 ^ 1, C ^ 1];                // reversed loop
console.log(`plaquette u=${U} v=${V} w=${W}  legs=[${LAP}] rev=[${LAP_R}]`);

// seed a massless probe (v=1 -> exactly one hop per tick), steer via dir
function drive(legs, laps = 1) {
  const wi = B._bravais_seed_walker(U[0], U[1], U[2], 0);
  const seq = [];
  const p0 = wk(wi, 3) & 1;
  let flips = 0, prev = p0;
  for (let l = 0; l < laps; l++)
    for (const ch of legs) {
      B._bravais_wset(wi, 5, ch);                 // dir
      B._bravais_wset(wi, 8, 1);                  // ke=1, mass=0 -> v=1
      B._bravais_tick(0);
      const p = wk(wi, 3) & 1;
      if (p !== prev) flips++;
      prev = p;
      seq.push({ ch, at: [wk(wi, 0), wk(wi, 1), wk(wi, 2)], F: wk(wi, 3), par: p });
    }
  return { wi, seq, flips, Fend: wk(wi, 3), pend: wk(wi, 3) & 1 };
}
const at = (p) => `${p[0]},${p[1]},${p[2]}`;

// ---- ARM A: clean plaquette ------------------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);                      // read-only transport
const A = drive(LAP);
console.log(`A clean 1lap : end=${at([wk(A.wi,0),wk(A.wi,1),wk(A.wi,2)])} ` +
  `parFlips=${A.flips} F: 0 -> ${A.Fend} visons=${B._bravais_visons()}`);

// ---- ARM B: vison plaquette, 1 lap ------------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);
B._bravais_link_flip(U[0], U[1], U[2], C);        // paint leg-1 edge
const vB = B._bravais_visons();
const Bres = drive(LAP);
const expectPE = B._bravais_bmul(A.Fend, PE);     // PE central: F_B == F_A*PE?
console.log(`B vison 1lap : end=${at([wk(Bres.wi,0),wk(Bres.wi,1),wk(Bres.wi,2)])} ` +
  `parFlips=${Bres.flips} F: 0 -> ${Bres.Fend} (clean*PE=${expectPE}, ` +
  `${Bres.Fend === expectPE ? 'EXACT' : 'differs'}) visons=${vB}`);

// ---- ARM C: vison plaquette, 2 laps ------------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);
B._bravais_link_flip(U[0], U[1], U[2], C);
const Cres = drive(LAP, 2);
console.log(`C vison 2lap : end=${at([wk(Cres.wi,0),wk(Cres.wi,1),wk(Cres.wi,2)])} ` +
  `parFlips=${Cres.flips} F: 0 -> ${Cres.Fend} parEnd=${Cres.pend} ` +
  `(restored=${Cres.pend === 0 ? 'YES — 4pi period' : 'NO'})`);

// ---- ARM D: vison, reversed loop ---------------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);
B._bravais_link_flip(U[0], U[1], U[2], C);
const D = drive(LAP_R);
console.log(`D vison rev  : end=${at([wk(D.wi,0),wk(D.wi,1),wk(D.wi,2)])} ` +
  `parFlips=${D.flips} F: 0 -> ${D.Fend} (sense-reversed still flips)`);

// ---- ARM E: out-and-back on painted edge (can't fake a vison) ----------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);
B._bravais_link_flip(U[0], U[1], U[2], C);
{
  const wi = B._bravais_seed_walker(U[0], U[1], U[2], 0);
  let flips = 0, prev = 0;
  // leg 1: cross painted edge (PE #1)
  B._bravais_wset(wi, 5, C); B._bravais_wset(wi, 8, 1); B._bravais_tick(0);
  if ((wk(wi, 3) & 1) !== prev) { flips++; prev = wk(wi, 3) & 1; }
  // leg 2: attempt immediate reverse — engine forbids c==prevC (skip tick)
  B._bravais_wset(wi, 5, C ^ 1); B._bravais_tick(0);
  const skipped = wk(wi, 0) === V[0] && wk(wi, 1) === V[1];
  if ((wk(wi, 3) & 1) !== prev) { flips++; prev = wk(wi, 3) & 1; }
  // leg 3: now the reverse lands — crosses painted edge again (PE #2)
  B._bravais_wset(wi, 5, C ^ 1); B._bravais_tick(0);
  if ((wk(wi, 3) & 1) !== prev) { flips++; prev = wk(wi, 3) & 1; }
  console.log(`E out-and-back: end=${at([wk(wi,0),wk(wi,1),wk(wi,2)])} ` +
    `parFlips=${flips} (reverse-forbidden skip=${skipped ? 'observed' : 'no'}) ` +
    `-> net sheet ${flips % 2 === 0 ? 'EVEN (restored)' : 'ODD'}`);
}
console.log('\ndone.');
