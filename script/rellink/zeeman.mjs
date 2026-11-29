// zeeman.mjs — the two-level Zeeman term: GAUGE_MODE=2 species gap MU.
//
// On a defected-link crossing the PE flip now moves MU between a new
// 6th ledger column `internal` (= MU * #u-parity walkers — derived
// state, can't drift) and ke/heat:
//   g->u (PAR(newF)=1): buys +MU from ke; ke<MU -> refused outright
//     (goto denied — the unfavored species can't enter the field:
//     the Stern-Gerlach force as an energetic threshold)
//   u->g (PAR(newF)=0): releases MU — inertial->ke, ergodic->landing
//     site heat (the rod's share again)
// Mode 2 with MU=0 == mode 1 exactly.
//
// Arms:
//   Z1 refusal: g-walker ke=3 < MU hits painted link -> denied,
//      thermalizes, never crosses (field repels the unfavored leg)
//   Z2 alternation: g-walker ke=32 rides a 3-link painted corridor —
//      flips alternate g->u (-8) / u->g (+8) on top of heal +32
//   Z3 threshold: ke==MU exactly -> affordable, parks at ke=0 on the
//      far side; ke==MU-1 -> refused
//   Z4 magnetization pulse: ergodic u-gas in a defected patch —
//      u->g conversions release MU each into heat; u-count decays
//
//   node script/rellink/zeeman.mjs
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
const ledger = () => [0,1,2,3,4,5].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4] + l[5];  // 6-column combo
const fmt = l => `[m=${l[0]} h=${l[1]} dr=${l[2]} ke=${l[3]} gE=${l[4]} int=${l[5]}]`;
const init = () => {
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(2, 8);
  B._bravais_gauge_mu(MU);
};

// ---- Z1: refusal — unfavored entrance bounced off the field wall ----
init();
B._bravais_link_flip(9, 9, 8, 0);          // painted link on the c0 rail
let wi = B._bravais_seed_walker(8, 8, 8, 0);
B._bravais_wset(wi, 5, 0); B._bravais_wset(wi, 8, 3);   // g, ke=3 < MU
const l10 = ledger();
for (let t = 0; t < 8; t++) B._bravais_tick(0);
const l11 = ledger();
console.log(`Z1 refuse: g ke=3 vs MU=${MU} painted link -> ` +
  `pos=(${wk(wi,0)},${wk(wi,1)},${wk(wi,2)}) F=${wk(wi,3)} par=${wk(wi,3)&1} ` +
  `ke=${wk(wi,8)} dir=${wk(wi,5)}`);
console.log(`         denied_events=${B._bravais_stat_get(0)} ` +
  `dL=[${l11.map((v,i)=>v-l10[i])}] resid=${S(l11)-S(l10)}`);

// ---- Z2: payment/release alternation down a corridor ----------------
init();
for (const [x, y] of [[6,5],[7,6],[8,7]]) B._bravais_link_flip(x, y, 5, 0);
wi = B._bravais_seed_walker(6, 5, 5, 0);
B._bravais_wset(wi, 5, 0); B._bravais_wset(wi, 8, 32);
const l20 = ledger();
for (let t = 0; t < 3; t++) {
  B._bravais_tick(0);
  console.log(`Z2 t=${t+1}: pos=(${wk(wi,0)},${wk(wi,1)},${wk(wi,2)}) ` +
    `par=${wk(wi,3)&1} ke=${wk(wi,8)} ${fmt(ledger())}`);
}
const l21 = ledger();
console.log(`         resid=${S(l21)-S(l20)} ${S(l21)===S(l20)?'CLOSED':'LEAK!'}`);

// ---- Z3: ke == MU threshold — paint the link hop-1 actually crosses -
for (const ke0 of [8, 7]) {
  init();
  B._bravais_link_flip(8, 8, 8, 0);          // the (8,8,8)->(9,9,8) edge
  wi = B._bravais_seed_walker(8, 8, 8, 0);
  B._bravais_wset(wi, 5, 0); B._bravais_wset(wi, 8, ke0);
  const l30 = ledger();
  B._bravais_tick(0);
  const l31 = ledger();
  console.log(`Z3 ke0=${ke0}: pos=(${wk(wi,0)},${wk(wi,1)},${wk(wi,2)}) ` +
    `par=${wk(wi,3)&1} ke=${wk(wi,8)} dir=${wk(wi,5)} ` +
    `dL=[${l31.map((v,i)=>v-l30[i])}] resid=${S(l31)-S(l30)} ` +
    `${ke0>=MU?'(crossed+parked)' : '(refused)'}`);
}

// ---- Z4: magnetization pulse — u-gas relaxing in a defected patch ---
init();
// defected patch: c0 links on even-parity sites, 4x4x2 block
let painted = 0;
for (let z = 6; z <= 7; z++)
  for (let x = 4; x <= 9; x++)
    for (let y = 4; y <= 9; y++)
      if (((x + y + z) & 1) === 0) { B._bravais_link_flip(x, y, z, 0); painted++; }
// seed u-gas (F=1) ergodic on even sites in the patch
const ids = [];
for (let z = 6; z <= 7; z++)
  for (let x = 4; x <= 7; x++)
    for (let y = 4; y <= 7; y++)
      if (((x + y + z) & 1) === 0) {
        const w = B._bravais_seed_walker(x, y, z, 1);   // u species
        B._bravais_wset(w, 8, 0);                        // ergodic, ke=0
        ids.push(w);
      }
const l40 = ledger();
console.log(`Z4 pulse : ${ids.length} u-walkers, ${painted} painted links, ` +
  `int0=${l40[5]}`);
for (let t = 0; t < 60; t++) B._bravais_tick(0);
const l41 = ledger();
let uLeft = 0;
for (const w of ids) if ((wk(w, 3) & 1) === 1) uLeft++;
console.log(`         after 60t: u=${ids.length}->${uLeft} ` +
  `heat+drained=${l41[1]+l41[2]-l40[1]-l40[2]} ke=${l41[3]}`);
console.log(`         dL=[${l41.map((v,i)=>v-l40[i])}] resid=${S(l41)-S(l40)} ` +
  `${S(l41)===S(l40)?'CLOSED':'LEAK!'}`);
console.log('\ndone.');
