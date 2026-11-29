// align-audit.mjs — the substrate's Einstein-de Haas bookkeeping.
//
// The electron-spin gap: E-dH shows internal-state flips must recoil
// somewhere (rod counter-rotates), but bravais' 5-column ledger
// (mass*8 + heat + drained + ke + gauge_E) has no angular-momentum
// column.  The substrate's answer: an internal flip is not a separate
// observable — it IS a gauge operation.  Crossing a defected link
// PE-flips F (src/bravais.c:334) AND toggles the link with the exact
// plaquette cost booked against the carrier (351-360):
//   heal (vb>2): dE<0  -> inertial walker: ke += |dE|   (bulk recoil)
//                        ergodic walker:  site heat += |dE| (the "rod")
//   mint (vb<2): dE>0  -> ke -= dE, park if broke; refused if ke<dE
//   vb==2:      dE=0   -> free pure-gauge toggle
// So every flip's recoil is already inside the existing columns; the
// audit question is whether the ledger still closes at resid=0.
//
// Arms:
//   A read-only control: 12 flips, ledger untouched (flips are free
//     when the field can't write back)
//   B inertial batch: 4 walkers x 3 painted corridor links -> 12
//     heals, Dke=+384, Dgauge_E=-384, resid=0
//   C spend-back: corridor harvest then clean-rail mints until broke
//   D ergodic: wanderer in a painted patch, heals credit SITE HEAT —
//     the rod-rotation channel; resid=0 with heat+drained carrying it
//
//   node script/rellink/align-audit.mjs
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
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4];   // conserved combo
const fmt = l => `[mass=${l[0]} heat=${l[1]} drained=${l[2]} ke=${l[3]} gE=${l[4]}]`;

// corridor: 3 consecutive c0 links on the rail starting (6,5,z)
const RAILS = [5, 7, 9, 11];
function paintCorridors() {
  for (const z of RAILS)
    for (const [x, y] of [[6,5],[7,6],[8,7]])
      B._bravais_link_flip(x, y, z, 0);
}
function seedWalkers() {
  const ids = [];
  for (const z of RAILS) {
    const wi = B._bravais_seed_walker(6, 5, z, 0);
    B._bravais_wset(wi, 5, 0);   // dir = c0
    B._bravais_wset(wi, 8, 1);   // ke=1, massless -> 1 hop/tick
    ids.push(wi);
  }
  return ids;
}
const countFlips = (ids, prev) => {
  let f = 0;
  for (const wi of ids) { const p = wk(wi, 3) & 1; if (p !== prev.get(wi)) f++; prev.set(wi, p); }
  return f;
};

// ---- ARM A: read-only control -------------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(0, 8);
paintCorridors();
let ids = seedWalkers();
let prev = new Map(ids.map(wi => [wi, wk(wi, 3) & 1]));
const lA0 = ledger(); let flipsA = 0;
for (let t = 0; t < 3; t++) { B._bravais_tick(0); flipsA += countFlips(ids, prev); }
const lA1 = ledger();
console.log(`A mode0 : parFlips=${flipsA} visons=${B._bravais_visons()} ` +
  `dLedger=${lA1.map((v,i)=>v-lA0[i])} resid=${S(lA1)-S(lA0)}`);

// ---- ARM B: inertial batch — the audit ------------------------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(1, 8);
paintCorridors();
const vB0 = B._bravais_visons();
ids = seedWalkers();
prev = new Map(ids.map(wi => [wi, wk(wi, 3) & 1]));
const lB0 = ledger(); let flipsB = 0;
for (let t = 0; t < 3; t++) { B._bravais_tick(0); flipsB += countFlips(ids, prev); }
const lB1 = ledger();
const kesB = ids.map(wi => wk(wi, 8));
console.log(`B mode1 : parFlips=${flipsB} visons ${vB0}->${B._bravais_visons()} ` +
  `walker ke=[${kesB}]`);
console.log(`         ledger ${fmt(lB0)} -> ${fmt(lB1)}`);
console.log(`         dLedger=[${lB1.map((v,i)=>v-lB0[i])}] resid=${S(lB1)-S(lB0)} ` +
  `${S(lB1)===S(lB0) ? 'CLOSED' : 'LEAK!'}`);

// ---- ARM C: spend-back — harvest then re-mint until broke -----------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(1, 8);
for (const [x, y] of [[6,5],[7,6],[8,7]]) B._bravais_link_flip(x, y, 5, 0);
const wiC = B._bravais_seed_walker(6, 5, 5, 0);
B._bravais_wset(wiC, 5, 0); B._bravais_wset(wiC, 8, 1);
const lC0 = ledger();
const trace = [];
for (let t = 0; t < 7; t++) {
  B._bravais_tick(0);
  trace.push(`t${t+1}: (${wk(wiC,0)},${wk(wiC,1)},${wk(wiC,2)}) ` +
    `F=${wk(wiC,3)} par=${wk(wiC,3)&1} ke=${wk(wiC,8)} dir=${wk(wiC,5)} ` +
    `visons=${B._bravais_visons()}`);
}
console.log('C rail  : ' + trace.join('\n          '));
const lC1 = ledger();
console.log(`         dLedger=[${lC1.map((v,i)=>v-lC0[i])}] resid=${S(lC1)-S(lC0)} ` +
  `${S(lC1)===S(lC0) ? 'CLOSED' : 'LEAK!'}`);

// ---- ARM D: ergodic wanderer — recoil into the heat bath ------------
B._bravais_init(N, N, N, 7);
B._bravais_gauge_mode(1, 8);
// sparse forest: isolated c0 links spaced 3 apart -> every painted
// link has vb=4 (all 4 triangles frustrated) -> every crossing heals,
// ergodic credit goes to the LANDING SITE's heat: the rod warms.
for (let z = 3; z <= 12; z += 3)
  for (let x = 2; x <= 14; x += 3)
    for (let y = 2; y <= 14; y += 3)
      B._bravais_link_flip(x, y, z, 0);
const vD0 = B._bravais_visons();
const wiD = B._bravais_seed_walker(7, 7, 5, 0);
B._bravais_wset(wiD, 8, 200);     // ergodic (dir=-1), ke=200
const lD0 = ledger();
let flipsD = 0, pD = 0;
for (let t = 0; t < 80; t++) {
  B._bravais_tick(0);
  const p = wk(wiD, 3) & 1; if (p !== pD) { flipsD++; pD = p; }
}
const lD1 = ledger();
const healed = vD0 - B._bravais_visons();
console.log(`D ergod : parFlips=${flipsD} visons ${vD0}->${B._bravais_visons()} ` +
  `ke ${200}->${wk(wiD,8)} at (${wk(wiD,0)},${wk(wiD,1)},${wk(wiD,2)})`);
console.log(`         ledger ${fmt(lD0)} -> ${fmt(lD1)}`);
console.log(`         healed=${healed} visons, heat+drained=${lD1[1]+lD1[2]-lD0[1]-lD0[2]} ` +
  `dLedger=[${lD1.map((v,i)=>v-lD0[i])}] resid=${S(lD1)-S(lD0)} ` +
  `${S(lD1)===S(lD0) ? 'CLOSED' : 'LEAK!'}`);
console.log('\ndone.');
