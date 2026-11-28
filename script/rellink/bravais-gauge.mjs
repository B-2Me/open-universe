// bravais-gauge.mjs — M5 phenomenology campaign on the dynamic Z2
// gauge field (wasm build of src/bravais.c).
//
//   Arm A  Bell-gauge decoupling vs kinetic-recoil dephasing:
//          a decay Bell pair crosses a painted defect corridor.
//          A1 read-only (GAUGE_MODE=0): PE is central in O_h^D and
//          commutes with U6(g_c) -> parity flips, S_fix untouched.
//          A2 backreact excite (mode 1, fresh links): wing A pays
//          E_vison*4=32 per crossing -> parks ke=0, wing B keeps
//          transporting -> gauge-recoil dephasing (no wall needed).
//          A3 backreact heal (mode 1, painted ring): wing A harvests
//          +32 ke -> accelerates out of the dn=0 lockstep -> S_fix
//          dips while S_max holds (basis drift, not decoherence).
//   Arm B  wake-surfing cross-section: a ke=64 writer parks after
//          two 4-vison rings; surfers sweep lateral offset on
//          parallel rails (co- and counter-propagating) and we read
//          net ke transfer + parity flips per offset.
//   Arm C  ergodic vison annealing: a painted cluster under an
//          ergodic gas at density rho — n_v(t) lifetime vs rho, and
//          a heat-only arm testing whether thermal energy can mint
//          visons at all (honest-negative check on the ledger).
//
//   node script/rellink/bravais-gauge.mjs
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
  } catch (e) { if (!e.message.includes('stale')) {} else throw e; }
  const src = readFileSync(wasmPath, 'utf8');
  const mod = { exports: {} };
  new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
    mod, mod.exports, require, DIR, file);
  const factory = mod.exports.createBravais || mod.exports;
  const Module = await factory({});
  console.log(`[bravais] loaded ${file} rev=${Module.ccall('bravais_gitrev', 'string', [], [])}`);
  return Module;
}

const N = 16;
let rngS = 4242;
const rnd = () => (rngS = (rngS * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;
const B = await loadBravais();
const wk = (i, f) => B._bravais_walker_get(i, f);
const QUAD0 = [0, 1, 3, 4];
function chshMax(bi) {
  let best = 0;
  for (let a0 = 0; a0 < 13; a0++) for (let a1 = 0; a1 < 13; a1++)
  for (let b0 = 0; b0 < 13; b0++) for (let b1 = 0; b1 < 13; b1++) {
    const s = Math.abs(B._bravais_Eab(bi, a0, b0) + B._bravais_Eab(bi, a0, b1)
                     + B._bravais_Eab(bi, a1, b0) - B._bravais_Eab(bi, a1, b1));
    if (s > best) best = s;
  }
  return best;
}

// ================= ARM A: Bell-gauge decoupling vs recoil =================
console.log('\n=== ARM A: Bell pair across a defect corridor (wing A rail) ===');
// wing A rides ch0 (+1,+1,0) from (6,5,5): links (6,5,5,c0),(7,6,5,c0),...
const RAIL = [[6,5,5],[7,6,5],[8,7,5],[9,8,5],[10,9,5],[11,10,5]];
const paint = (n) => { for (let i = 0; i < n; i++) B._bravais_link_flip(...RAIL[i], 0); };
for (const [name, mode, painted] of [
    ['A1 read-only PE transit (mode 0, 4 painted)', 0, 4],
    ['A2 backreact excite     (mode 1, fresh links)', 1, 0],
    ['A3 backreact heal       (mode 1, 4 painted)', 1, 4]]) {
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(mode, 8);
  if (painted) paint(painted);
  B._bravais_setmass(6, 5, 5, 64);
  const bi = B._bravais_decay(6, 5, 5, 0);       // wings ch0(+)/ch1(-), ke=32
  let sfMin = 99, sfMax = 0, flips = 0, prevPar = -1, ke0t = -1;
  const trace = [];
  for (let t = 0; t < 24; t++) {
    B._bravais_tick(0);
    const s = B._bravais_chsh4(bi, ...QUAD0);
    if (s < sfMin) sfMin = s; if (s > sfMax) sfMax = s;
    trace.push(s);
    if ((wk(0, 3) & 1) !== prevPar) { if (prevPar >= 0) flips++; prevPar = wk(0, 3) & 1; }
    if (ke0t < 0 && wk(0, 8) === 0) ke0t = t;
  }
  const sm = chshMax(bi);
  console.log(`${name}: parFlips=${flips} keA=${wk(0,8)}@${ke0t<0?'alive':ke0t} ` +
    `S_fix[${sfMin.toFixed(4)},${sfMax.toFixed(4)}] end=${trace[23].toFixed(4)} S_max=${sm.toFixed(4)}`);
}

// ================= ARM B: wake-surfing cross-section =================
console.log('\n=== ARM B: wake-surf cross-section (writer ke=64 -> 2 rings, surfer ke=16) ===');
console.log('offset = perpendicular (1,-1,0) steps off the writer rail; ' +
            'co-prop dir=0, counter-prop dir=1');
// writer rail (4,5,5)->(5,6,5)->(6,7,5); surfer rails offset by k*(1,-1,0)
for (const dir of [0, 1]) {
  const lab = dir === 0 ? 'co-prop ' : 'counter ';
  for (let k = 0; k <= 3; k++) {
    B._bravais_init(N, N, N, 7);
    B._bravais_gauge_mode(1, 8);
    const a = B._bravais_seed_walker(4, 5, 5, 0);
    const b = B._bravais_seed_walker(dir === 0 ? 3 + k : 9 + k, dir === 0 ? 4 - k : 10 - k, 5, 0);
    B._bravais_wset(a, 5, 0); B._bravais_wset(a, 6, 12); B._bravais_wset(a, 8, 64);
    B._bravais_wset(b, 5, dir); B._bravais_wset(b, 6, 12); B._bravais_wset(b, 8, 16);
    // freeze the writer after its two rings (t>=3: parked, ke=0, dir=-1
    // ergodic -> pin it inertial-stopped so it can't wander)
    let froze = false, flips = 0, prevPar = wk(b, 3) & 1, thm = -1, keMax = 16;
    for (let t = 0; t < 20; t++) {
      B._bravais_tick(0);
      if (!froze && wk(a, 8) === 0) { B._bravais_wset(a, 5, 0); B._bravais_wset(a, 4, -1); B._bravais_wset(a, 9, 0); froze = true; }
      if ((wk(b, 3) & 1) !== prevPar) { flips++; prevPar = wk(b, 3) & 1; }
      if (wk(b, 8) > keMax) keMax = wk(b, 8);
      if (thm < 0 && wk(b, 5) < 0 && wk(b, 8) === 0 && t > 2) thm = t;
    }
    console.log(`${lab} off=${k}: surfer ke 16->${wk(b,8)} peak=${keMax} parFlips=${flips} ` +
      `${wk(b,5)<0?'(thermalized@'+(thm<0?'?':thm)+')':'(inertial)'} visons=${B._bravais_visons()}`);
  }
}

// ================= ARM C: ergodic vison annealing =================
console.log('\n=== ARM C: ergodic annealing — vison lifetime vs gas density ===');
const cluster = () => {
  for (let i = 0; i < 12; i++) {
    const x = 4 + ((rnd() * 8) | 0), y = 4 + ((rnd() * 8) | 0), z = 4 + ((rnd() * 8) | 0);
    if ((x + y + z) % 2 === 0) B._bravais_link_flip(x, y, z, (rnd() * 12) | 0);
  }
};
function seedGas(n) {
  let placed = 0, tries = 0;
  while (placed < n && tries++ < 40000) {
    const x = 4 + ((rnd() * 8) | 0), y = 4 + ((rnd() * 8) | 0), z = 4 + ((rnd() * 8) | 0);
    if ((x + y + z) % 2 !== 0) continue;
    const F = 2 * ((rnd() * 48) | 0);
    if (B._bravais_seed_walker(x, y, z, F) >= 0) placed++;
  }
}
for (const rho of [0, 8, 24, 48]) {
  // fixed cluster per rho for comparability: same rngS reseed
  rngS = 4242;                       // deterministic cluster
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(1, 8);
  cluster();
  const v0 = B._bravais_visons();
  seedGas(rho);
  let half = -1;
  const curve = [];
  for (let t = 0; t < 300; t++) {
    B._bravais_tick(0);
    const v = B._bravais_visons();
    if (half < 0 && v <= v0 / 2) half = t;
    if (t % 50 === 0 || t === 299) curve.push(v);
  }
  console.log(`rho=${rho}: v0=${v0} n_v(t)=[${curve.join(',')}] t_half=${half < 0 ? '>300' : half}`);
}
// thermal-excitation arm: hot bath, no walkers — can heat mint visons?
{
  rngS = 4242;
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(1, 8);
  B._bravais_heat_range(0, 15, 32768);            // furious bath, zero walkers
  let minted = 0;
  for (let t = 0; t < 200; t++) { B._bravais_tick(0); if (B._bravais_visons() > 0) minted++; }
  console.log(`heat-only arm (T=32768, 0 walkers, 200t): visons seen on ${minted} ticks ` +
    `— heat->gauge_E channel is ${minted === 0 ? 'CLOSED (matter-only backreaction)' : 'OPEN'}`);
}
console.log('\ndone.');
