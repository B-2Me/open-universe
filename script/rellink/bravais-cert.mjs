// bravais-cert.mjs — WASM parity cert for Engine v2.
// Runs the exact eight gate certs from src/test_bravais.c against the
// compiled createBravais module: sealed ledger resid=0, 0/1152
// link-defect geometry, heat-funded demon transient + isothermal
// control, the decay-minted Bell corridor S_fix=2.8284, the M3
// contact-exchange mint (spin-0 vs raw vs perpendicular vs dF=-e
// anti-counterfeit control), the M4 heralded entanglement swap, the
// M5 dynamic Z2 gauge backreaction (write/heal, coboundary, sealed
// audit), and the M9 coherent C^8 record (deferred branch-norm
// collapse, conditioned fringe, transport-phase inversion, singlet
// conditioned-entanglement cert, environmental decoherence kill).
//   node script/rellink/bravais-cert.mjs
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
      throw new Error(`${file} is OLDER than src/bravais.c — stale build. ` +
        `Rebuild via src/build.sh (or BRAVAIS_STALE_OK=1 to force)`);
  } catch (e) { if (!e.message.includes('stale')) { /* missing -> readFileSync throws */ } else throw e; }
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
let rngS = 12345;
const rnd = () => (rngS = (rngS * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;

const B = await loadBravais();
let pass = 0;

// ================= cert 1: sealed ledger =================
{
  B._bravais_init(N, N, N, 7);
  let init = 0;
  for (let i = 0; i < N * N * N; i++) {
    const x = i % N, y = ((i / N) | 0) % N, z = (i / (N * N)) | 0;
    if ((x + y + z) % 2 === 0) {
      const h = ((i * 40503) % 53) << 10;
      B._bravais_setheat(x, y, z, h); init += h;
    }
  }
  for (let i = 0; i < N * N * N; i += 4) {
    const x = i % N, y = ((i / N) | 0) % N, z = (i / (N * N)) | 0;
    if ((x + y + z) % 2 === 0) {
      const m = (i * 7919) % 61;
      B._bravais_setmass(x, y, z, m); init += m * 8;
    }
  }
  for (let t = 0; t < 1000; t++) {
    B._bravais_tick(0);
    const i = (rnd() * N * N * N) | 0;
    const x = i % N, y = ((i / N) | 0) % N, z = (i / (N * N)) | 0;
    if ((x + y + z) % 2 === 0)
      B._bravais_convert(x, y, z, (rnd() < 0.5 ? 1 : -1) * ((rnd() * 9) | 0));
  }
  // M2: decay + seal wall -> live KE->heat thermalization inside the audit
  B._bravais_setmass(2, 3, 3, 64); init += 64 * 8;
  B._bravais_setwall(4, 5, 3, 2);            // ON wing-A's y-x==1 diagonal
  B._bravais_decay(2, 3, 3, 0);
  for (let t = 0; t < 200; t++) B._bravais_tick(0);
  const tot = B._bravais_ledger_get(0) * 8 + B._bravais_ledger_get(1)
            + B._bravais_ledger_get(2) + B._bravais_ledger_get(3)
            + B._bravais_ledger_get(4);
  const resid = init - tot;
  const thermo = B._bravais_ledger_get(3) === 0;   // BOTH wings: ch1 wraps
                                          // the torus into the same wall (64->0)
  console.log(`cert1 sealed ledger: init=${init} mass*8+heat+drained+ke=${tot} resid=${resid} ke=${B._bravais_ledger_get(3)}  ${(resid === 0 && thermo) ? 'PASS' : 'FAIL'}`);
  if (resid === 0 && thermo) pass++;
}

// ================= cert 2: O_h^D geometry =================
{
  B._bravais_init(N, N, N, 7);
  const PE = 1;
  let bad = 0, badInPlane = 0;
  const ED = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],
              [1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
  for (let F = 0; F < 96; F++) for (let c = 0; c < 12; c++) {
    const fwd = B._bravais_bmul(B._bravais_bmul(F, B._bravais_bvg(c)), PE);
    const back = B._bravais_bmul(B._bravais_bmul(fwd, B._bravais_bvg(c ^ 1)), PE);
    if (back !== F) bad++;
    if (ED[c][0] === 0 && (B._bravais_bmul(F, B._bravais_bvg(c)) & 1) !== (F & 1)) badInPlane++;
  }
  const h1 = B._bravais_bmul(B._bravais_bmul(B._bravais_bmul(
    B._bravais_bvg(0), B._bravais_bvg(3)), B._bravais_bvg(1)), B._bravais_bvg(2));
  const h2 = B._bravais_bmul(h1, h1);
  const ok = bad === 0 && badInPlane === 0 && h1 === 2 && h2 === 0;
  console.log(`cert2 geometry: out-and-back fails=${bad}/1152  in-plane=${badInPlane}  square=${h1} (expect 2=-e)  square^2=${h2} (expect 0)  ${ok ? 'PASS' : 'FAIL'}`);
  if (ok) pass++;
}

// ================= cert 3: thermodynamic demon =================
function seedRangeU(b, n, x0, x1) {
  let placed = 0, tries = 0;
  while (placed < n && tries++ < 10000) {
    const x = x0 + ((rnd() * (x1 - x0 + 1)) | 0), y = (rnd() * N) | 0, z = (rnd() * N) | 0;
    if ((x + y + z) % 2 !== 0) continue;
    const F = 2 * ((rnd() * 48) | 0) + 1;
    if (b._bravais_seed_walker(x, y, z, F) >= 0) placed++;
  }
}
function seedOutsideU(b, n) {
  let placed = 0, tries = 0;
  while (placed < n && tries++ < 10000) {
    const x = (rnd() * N) | 0, y = (rnd() * N) | 0, z = (rnd() * N) | 0;
    if ((x + y + z) % 2 !== 0 || (x >= 5 && x <= 11)) continue;
    const F = 2 * ((rnd() * 48) | 0) + 1;
    if (b._bravais_seed_walker(x, y, z, F) >= 0) placed++;
  }
}
{
  // arm A: hot half-lattice reservoir, inside-u demand from t=0
  B._bravais_init(N, N, N, 7);
  B._bravais_wall(5, 1); B._bravais_wall(11, 1);
  B._bravais_cut(4, -1, 0, 0); B._bravais_cut(11, -1, 0, 0);
  B._bravais_cut(7, 0, 256, 0);
  seedOutsideU(B, 24); seedRangeU(B, 24, 8, 10);
  B._bravais_heat_range(0, 7, 8192);
  let iuPeak = 0;
  console.log('cert3a finite bath (hot x<8 reservoir vs cold x>=8):');
  for (let t = 0; t < 2000; t++) {
    B._bravais_tick(0);
    if (t % 500 === 0 || t === 1999) {
      const den = B._bravais_stat_get(0), sp = B._bravais_stat_get(3), fo = B._bravais_stat_get(4);
      console.log(`  t=${String(t).padStart(4)} inside=${B._bravais_census(6, 10, 0)}g/${B._bravais_census(6, 10, 1)}u  denied=${den} spent=${sp} failopen=${fo}`);
    }
    const iu = B._bravais_census(6, 10, 1);
    if (iu > iuPeak) iuPeak = iu;
  }
  const iu = B._bravais_census(6, 10, 1);
  const denA = B._bravais_stat_get(0), spA = B._bravais_stat_get(3), foA = B._bravais_stat_get(4);
  const armA = denA > 5 && foA > 0 && iuPeak > 24 && iu < iuPeak;
  console.log(`   -> denied=${denA} spent=${spA} inside_u=${iu} peak=${iuPeak}  ${armA ? 'PASS (pumped then failed open)' : 'FAIL'}`);

  // arm B: isothermal control
  B._bravais_init(N, N, N, 7);
  B._bravais_wall(5, 1); B._bravais_wall(11, 1);
  B._bravais_cut(4, -1, 0, 0); B._bravais_cut(11, -1, 0, 0);
  B._bravais_cut(7, 0, 256, 0);
  seedOutsideU(B, 24); seedRangeU(B, 24, 8, 10);
  B._bravais_heat_range(0, 15, 8192);
  for (let t = 0; t < 2000; t++) B._bravais_tick(0);
  const denied = B._bravais_stat_get(0);
  console.log(`cert3b isothermal control: denied=${denied} (expect 0 — no gradient, no work)  ${denied === 0 ? 'PASS' : 'FAIL'}`);
  if (armA && denied === 0) pass++;
}

// ================= cert 4: sub-luminal corridor + stall dephasing =================
{
  B._bravais_init(N, N, N, 7);
  B._bravais_setmass(6, 5, 5, 64);
  let b = B._bravais_decay(6, 5, 5, 0);
  console.log('cert4 sub-luminal corridor (decay mint, mom ch0/ch1):');
  let ok = b >= 0;
  const wk = (i, f) => B._bravais_walker_get(i, f);
  for (let t = 0; t < 20 && ok; t++) {
    B._bravais_tick(0);
    const sep = Math.abs(wk(0,0)-wk(1,0)) + Math.abs(wk(0,1)-wk(1,1)) + Math.abs(wk(0,2)-wk(1,2));
    const s = B._bravais_chsh4(b, 0, 1, 3, 4);
    if (t % 4 === 0 || t === 19)
      console.log(`  t=${String(t).padStart(2)} sep=${sep} ke=${wk(0,8)}/${wk(1,8)}  S_fix=${s.toFixed(4)}`);
    if (Math.abs(s - 2.828427) > 1e-3) ok = false;
  }
  // stall dephasing: seal wing-A's path -> KE->heat + parity clock
  B._bravais_init(N, N, N, 7);
  B._bravais_setmass(6, 5, 5, 64);
  b = B._bravais_decay(6, 5, 5, 0);
  const h0 = B._bravais_siteheat(7, 6, 5);
  B._bravais_setwall(8, 7, 5, 2);
  let sStall = -1, dheat = -1, stalled = false;
  for (let t = 0; t < 20; t++) {
    B._bravais_tick(0);
    if (wk(0, 5) < 0 && !stalled) { stalled = true; dheat = B._bravais_siteheat(7, 6, 5) - h0; }
    if (stalled && sStall < 0) {
      const sv = B._bravais_chsh4(b, 0, 1, 3, 4);
      if (Math.abs(sv - 2.828427) > 1e-3) sStall = sv;
    }
  }
  console.log(`  stall: dir_a=${wk(0,5)} ke_a=${wk(0,8)} dheat=${dheat} S_after=${sStall.toFixed(4)}`);
  const ok4 = ok && stalled && dheat === 32 && sStall > 0;
  console.log(`   -> S_fix held 2.8284 sub-luminally, stall books dheat=32 + dephases: ${ok4 ? 'PASS' : 'FAIL'}`);
  if (ok4) pass++;
}

// ================= cert 5: native contact exchange (M3) =================
const chshMax = (bi) => {
  let best = 0;
  for (let a0 = 0; a0 < 13; a0++) for (let a1 = 0; a1 < 13; a1++)
  for (let b0 = 0; b0 < 13; b0++) for (let b1 = 0; b1 < 13; b1++) {
    const s = Math.abs(B._bravais_Eab(bi, a0, b0) + B._bravais_Eab(bi, a0, b1)
                     + B._bravais_Eab(bi, a1, b0) - B._bravais_Eab(bi, a1, b1));
    if (s > best) best = s;
  }
  return best;
};
{
  const QUAD0 = [0, 1, 3, 4];
  const wk = (i, f) => B._bravais_walker_get(i, f);
  const ledger = () => B._bravais_ledger_get(0) * 8 + B._bravais_ledger_get(1)
                     + B._bravais_ledger_get(2) + B._bravais_ledger_get(3)
                     + B._bravais_ledger_get(4);
  const arm = (mode, bx, by, bz, bF, bdir) => {
    B._bravais_init(N, N, N, 7);
    B._bravais_exch_mode(mode);
    const a = B._bravais_seed_walker(4, 5, 5, 0);
    const b = B._bravais_seed_walker(bx, by, bz, bF);
    B._bravais_wset(a, 5, 0); B._bravais_wset(a, 6, 12); B._bravais_wset(a, 8, 32);
    B._bravais_wset(b, 5, bdir); B._bravais_wset(b, 6, 12); B._bravais_wset(b, 8, 32);
    const l0 = ledger();
    let minted = -1, sfMin = 99, sfMax = 0, smMin = 99, smMax = 0;
    for (let t = 0; t < 24; t++) {
      B._bravais_tick(0);
      if (minted < 0 && wk(b, 7) >= 0) minted = t;
      if (minted >= 0) {
        const s = B._bravais_chsh4(wk(a, 7), ...QUAD0);
        if (s < sfMin) sfMin = s;
        if (s > sfMax) sfMax = s;
        if (t % 4 === 0) {
          const sm = chshMax(wk(a, 7));
          if (sm < smMin) smMin = sm;
          if (sm > smMax) smMax = sm;
        }
      }
    }
    const sep = Math.abs(wk(a,0)-wk(b,0)) + Math.abs(wk(a,1)-wk(b,1)) + Math.abs(wk(a,2)-wk(b,2));
    return { minted, sfMin, sfMax, smMin, smMax, resid: l0 - ledger(), a, sep,
             keA: wk(a, 8), keB: wk(b, 8) };
  };

  const rA = arm(2, 12, 13, 5, 8, 1);
  const ok5a = rA.minted > 0 && rA.sfMin > 2.82 && rA.resid === 0
            && rA.sep > 0 && rA.keA === 32 && rA.keB === 32;
  console.log(`cert5a head-on spin-0: mint@t=${rA.minted} S_fix[${rA.sfMin.toFixed(4)},${rA.sfMax.toFixed(4)}] sep=${rA.sep} ke=${rA.keA}/${rA.keB} resid=${rA.resid}  ${ok5a ? 'PASS' : 'FAIL'}`);

  const rB = arm(1, 12, 13, 5, 8, 1);
  const ok5b = rB.minted > 0 && rB.smMin > 2.80 && rB.sfMin < 2.4 && rB.resid === 0;
  console.log(`cert5b head-on raw:      mint@t=${rB.minted} S_fixMin=${rB.sfMin.toFixed(4)} S_maxMin=${rB.smMin.toFixed(4)} resid=${rB.resid}  ${ok5b ? 'PASS' : 'FAIL'}`);

  const rC = arm(2, 4, 13, 5, 8, 2);
  const ok5c = rC.minted > 0 && rC.smMin > 2.80 && rC.sfMax - rC.sfMin > 0.5 && rC.resid === 0;
  console.log(`cert5c perpendicular:    mint@t=${rC.minted} S_fix[${rC.sfMin.toFixed(4)},${rC.sfMax.toFixed(4)}] S_maxMin=${rC.smMin.toFixed(4)} resid=${rC.resid}  ${ok5c ? 'PASS' : 'FAIL'}`);

  const rD = arm(1, 12, 13, 5, 2, 1);
  const ok5d = rD.minted > 0 && rD.smMax < 2.001;
  console.log(`cert5d dF=-e control:    mint@t=${rD.minted} S_max=${rD.smMax.toFixed(4)} (expect <=2.001 — no counterfeit)  ${ok5d ? 'PASS' : 'FAIL'}`);

  B._bravais_exch_mode(0);
  if (ok5a && ok5b && ok5c && ok5d) pass++;
}

// ================= cert 6: M4-Bell entanglement swap =================
// Two decay pairs on the y-x==1 diagonal: inner wings B,C collide at
// (8,9,5); the BSM transfers the bond to outer wings A,D.
{
  const QUAD0 = [0, 1, 3, 4];
  const wk = (i, f) => B._bravais_walker_get(i, f);
  const ledger = () => B._bravais_ledger_get(0) * 8 + B._bravais_ledger_get(1)
                     + B._bravais_ledger_get(2) + B._bravais_ledger_get(3)
                     + B._bravais_ledger_get(4);
  const TR = 800;  // fmix64-era sampling: sigma_d~1/sqrt(TR); at 800
                   // the <=0.25 herald-blind gate is >3sigma (at 200
                   // the pre-fmix64 stratified draws masked real
                   // multinomial noise -> 0.0283 was anomalous)
  const outc = [0, 0, 0, 0];
  let swapped = 0, residBad = 0, nE = 0, adMeet = 0, adMeetBad = 0;
  let smMin = 99, sf3Min = 99;
  const Esum = Array.from({ length: 13 }, () => new Float64Array(13));
  for (let tr = 0; tr < TR; tr++) {
    B._bravais_init(N, N, N, 7 + tr); B._bravais_swap_mode(1);
    B._bravais_setmass(4, 5, 5, 64); B._bravais_decay(4, 5, 5, 1);
    B._bravais_setmass(12, 13, 5, 64); B._bravais_decay(12, 13, 5, 1);
    const l0 = ledger();
    let did = -1;
    for (let t = 0; t < 24; t++) {
      B._bravais_tick(0);
      if (did < 0 && B._bravais_last_bsm() >= 0) did = t;
      // antipodal wrap: A,D co-occupy post-swap only — every crossing
      // must be same-bond (b1!=b2 guard under live fire)
      if (wk(0, 0) === wk(3, 0) && wk(0, 1) === wk(3, 1) && wk(0, 2) === wk(3, 2)) {
        adMeet++;
        if (did < 0 || wk(0, 7) < 0 || wk(0, 7) !== wk(3, 7)) adMeetBad++;
      }
      if (did >= 0 && B._bravais_last_bsm() === 3) {
        const s = B._bravais_chsh4(wk(0, 7), ...QUAD0); if (s < sf3Min) sf3Min = s;
      }
    }
    if (did < 0) continue;
    swapped++;
    outc[B._bravais_last_bsm()]++;
    const ad = wk(0, 7);
    const sm = chshMax(ad); if (sm < smMin) smMin = sm;
    for (let a = 0; a < 13; a++) for (let b = 0; b < 13; b++)
      Esum[a][b] += B._bravais_Eab(ad, a, b);
    nE++;
    if (l0 !== ledger()) residBad++;
  }
  const ok6a = swapped === TR && outc.every(c => c >= 150)
            && smMin > 2.82 && sf3Min > 2.82 && residBad === 0
            && adMeet > 0 && adMeetBad === 0;
  console.log(`cert6a heralded swap:  swapped=${swapped}/${TR}  k={${outc}}  S_maxMin=${smMin.toFixed(4)}  S_fix(k3)Min=${sf3Min.toFixed(4)}  residBad=${residBad}  adMeet=${adMeet}(bad=${adMeetBad})  ${ok6a ? 'PASS' : 'FAIL'}`);

  let sun = 0;
  for (let a0 = 0; a0 < 13; a0++) for (let a1 = 0; a1 < 13; a1++)
  for (let b0 = 0; b0 < 13; b0++) for (let b1 = 0; b1 < 13; b1++) {
    const s = Math.abs(Esum[a0][b0]/nE + Esum[a0][b1]/nE
                     + Esum[a1][b0]/nE - Esum[a1][b1]/nE);
    if (s > sun) sun = s;
  }
  const ok6b = nE === TR && sun <= 0.25;
  console.log(`cert6b herald-blind:   S_uncond=${sun.toFixed(4)} over ${nE} trials (expect ~0.0000, <=0.25)  ${ok6b ? 'PASS' : 'FAIL'}`);

  let smMax = 0, swC = 0;
  for (let tr = 0; tr < TR; tr++) {
    B._bravais_init(N, N, N, 7 + tr); B._bravais_swap_mode(1);
    B._bravais_setmass(4, 5, 5, 64); B._bravais_decay(4, 5, 5, 1);
    B._bravais_bond_product(0, 1);
    B._bravais_setmass(12, 13, 5, 64); B._bravais_decay(12, 13, 5, 1);
    let did = -1;
    for (let t = 0; t < 24; t++) {
      B._bravais_tick(0);
      if (did < 0 && B._bravais_last_bsm() >= 0) did = t;
    }
    if (did < 0) continue;
    swC++;
    const sm = chshMax(wk(0, 7)); if (sm > smMax) smMax = sm;
  }
  const ok6c = swC === TR && smMax <= 2.001;
  console.log(`cert6c separable ctl:  swapped=${swC}/${TR}  S_maxMax=${smMax.toFixed(4)} (expect <=2.001 — no counterfeit)  ${ok6c ? 'PASS' : 'FAIL'}`);

  let ok6d = false;
  for (let tr = 0; tr < 60 && !ok6d; tr++) {
    B._bravais_init(N, N, N, 7 + tr); B._bravais_swap_mode(1);
    B._bravais_setmass(4, 5, 5, 64); B._bravais_decay(4, 5, 5, 1);
    B._bravais_setmass(12, 13, 5, 64); B._bravais_decay(12, 13, 5, 1);
    let did = -1;
    for (let t = 0; t < 24; t++) {
      B._bravais_tick(0);
      if (did < 0 && B._bravais_last_bsm() >= 0) did = t;
    }
    if (did < 0 || B._bravais_last_bsm() !== 3) continue;
    const ax = wk(0, 0), ay = wk(0, 1);
    const wx = (ax - 4 + 16) % 16, wy = (ay - 4 + 16) % 16;
    B._bravais_setwall(wx, wy, 5, 2);
    const hx = (wx + 1) % 16, hy = (wy + 1) % 16;
    const h0 = B._bravais_siteheat(hx, hy, 5);
    let dh = -1, sAfter = -1, stalled = false;
    for (let t = 0; t < 30; t++) {
      B._bravais_tick(0);
      if (wk(0, 5) < 0 && !stalled) { stalled = true; dh = B._bravais_siteheat(hx, hy, 5) - h0; }
      if (stalled && sAfter < 0) {
        const sv = B._bravais_chsh4(wk(0, 7), ...QUAD0);
        if (Math.abs(sv - 2.828427) > 1e-3) sAfter = sv;
      }
    }
    ok6d = stalled && dh === 32 && sAfter > 1.0 && sAfter < 2.0;
    console.log(`cert6d wall stall:     tr=${tr} stalled=${stalled} dheat=${dh} S_after=${sAfter.toFixed(4)}  ${ok6d ? 'PASS' : 'FAIL'}`);
  }
  B._bravais_swap_mode(0);
  if (ok6a && ok6b && ok6c && ok6d) pass++;
}

// ================= cert 7: M5 dynamic Z2 gauge backreaction =================
// Plaquette-vison energy law: per-link defect bits, 4 triangles per
// FCC edge, E_VISON=8 per frustrated triangle.  Matter writes the
// field (ke debit), the field steers matter (parity flip on transit),
// and gauge invariance falls out of the ledger (coboundary = 0).
{
  const wk = (i, f) => B._bravais_walker_get(i, f);
  const ledger = () => B._bravais_ledger_get(0) * 8 + B._bravais_ledger_get(1)
                     + B._bravais_ledger_get(2) + B._bravais_ledger_get(3)
                     + B._bravais_ledger_get(4);

  // 7a: 0/1152 out-and-back under a randomly toggled defect field.
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(0, 8);
  for (let i = 0; i < 64; i++) {
    const x = (rnd() * N) | 0, y = (rnd() * N) | 0, z = (rnd() * N) | 0,
          c = (rnd() * 12) | 0;
    if ((x + y + z) % 2 === 0) B._bravais_link_flip(x, y, z, c);
  }
  const a7 = B._bravais_seed_walker(4, 5, 5, 0);
  let bad7a = 0;
  for (let F = 0; F < 96; F++) for (let c = 0; c < 12; c++) {
    B._bravais_wset(a7, 3, F); B._bravais_wset(a7, 5, c); B._bravais_wset(a7, 6, 0);
    B._bravais_wset(a7, 8, 8); B._bravais_wset(a7, 9, 0); B._bravais_wset(a7, 4, -1);
    const x0 = wk(a7, 0), y0 = wk(a7, 1), z0 = wk(a7, 2);
    B._bravais_tick(0);
    B._bravais_wset(a7, 5, c ^ 1); B._bravais_wset(a7, 4, -1);
    B._bravais_tick(0);
    if (wk(a7, 0) !== x0 || wk(a7, 1) !== y0 || wk(a7, 2) !== z0 || wk(a7, 3) !== F) bad7a++;
  }
  const ok7a = bad7a === 0;
  console.log(`cert7a defect reversibility: out-and-back fails=${bad7a}/1152  ${ok7a ? 'PASS' : 'FAIL'}`);

  // 7b: coboundary — all 12 links around one site, visons 0 at the end.
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(0, 8);
  let vMax = 0;
  for (let c = 0; c < 12; c++) {
    B._bravais_link_flip(8, 8, 6, c);
    const v = B._bravais_visons(); if (v > vMax) vMax = v;
  }
  const vEnd = B._bravais_visons();
  const ok7b = vMax > 0 && vEnd === 0;
  console.log(`cert7b coboundary: visons max=${vMax} mid-seq, end=${vEnd} (expect 0)  ${ok7b ? 'PASS' : 'FAIL'}`);

  // 7c: A writes rings (ke 64->32->0 park), B reads the wake (g->u),
  //     heals both (ke 16->48->80), visons 8->4->0, resid==0.
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(1, 8);
  const aw = B._bravais_seed_walker(4, 5, 5, 0);
  const bw = B._bravais_seed_walker(3, 4, 5, 0);
  B._bravais_wset(aw, 5, 0); B._bravais_wset(aw, 6, 12); B._bravais_wset(aw, 8, 64);
  B._bravais_wset(bw, 5, 0); B._bravais_wset(bw, 6, 12); B._bravais_wset(bw, 8, 16);
  const li = ledger();
  B._bravais_tick(0); B._bravais_tick(0);          // A writes ring1
  const v2 = B._bravais_visons();
  const chk2 = v2 === 4 && B._bravais_ledger_get(4) === 32
             && wk(aw, 8) === 32 && wk(aw, 5) === 0;
  B._bravais_tick(0);                              // A writes ring2, parks
  const v3 = B._bravais_visons();
  const chk3 = v3 === 8 && wk(aw, 8) === 0 && wk(aw, 5) === -1;
  B._bravais_wset(aw, 5, 0); B._bravais_wset(aw, 4, -1); B._bravais_wset(aw, 9, 0); // freeze A
  B._bravais_tick(0);                              // B heals ring1 (g->u)
  const v4 = B._bravais_visons();
  const chk4 = v4 === 4 && (wk(bw, 3) & 1) === 1 && wk(bw, 8) === 48;
  B._bravais_tick(0); B._bravais_tick(0);          // B heals ring2 -> 0
  const v5 = B._bravais_visons();
  const res5 = li - ledger();
  const chk5 = v5 === 0 && wk(bw, 8) === 80 && res5 === 0;
  const ok7c = chk2 && chk3 && chk4 && chk5;
  console.log(`cert7c write/heal: A ke=${wk(aw, 8)} dir=${wk(aw, 5)} visons ${v2}->${v3}->${v4}->${v5}  B par=${wk(bw, 3) & 1} ke=${wk(bw, 8)} resid=${res5}  ${ok7c ? 'PASS' : 'FAIL'}`);

  // 7d: ergodic gas + painted vison cluster + heat, 200t sealed audit.
  B._bravais_init(N, N, N, 7);
  B._bravais_gauge_mode(1, 8);
  seedRangeU(B, 24, 4, 11);
  B._bravais_heat_range(0, 7, 4096);
  for (let i = 0; i < 12; i++) {
    const x = 2 + ((rnd() * 12) | 0), y = (rnd() * N) | 0, z = (rnd() * N) | 0;
    if ((x + y + z) % 2 === 0) B._bravais_link_flip(x, y, z, (rnd() * 12) | 0);
  }
  const ld0 = ledger();
  let resBad = 0;
  for (let t = 0; t < 200; t++) {
    B._bravais_tick(0);
    if (t % 20 === 0 || t === 199) { if (ld0 !== ledger()) resBad++; }
  }
  const ok7d = resBad === 0;
  console.log(`cert7d sealed audit: 200t ergodic+cluster residBad=${resBad}  visons=${B._bravais_visons()} gaugeE=${B._bravais_ledger_get(4)}  ${ok7d ? 'PASS' : 'FAIL'}`);

  B._bravais_gauge_mode(0, 8);
  if (ok7a && ok7b && ok7c && ok7d) pass++;
}

// ================= cert 8: M9 coherent C^8 branch-shadow record =====
// A pending S-G record stores the joint bond|link state psi8 =
// (P+ psi|0>, P- psi|1>): Born = branch-norm sampling, u6 transport
// adds +-pi of relative phase per hop on the record axis,
// bravais_link_rotate waveplates the (branch0,branch1) pair, and any
// crossing of the record link resolves it — environmental decoherence
// as live dynamics.  Gates: deferred coherence, full-visibility
// conditioned fringe, exact pi transport inversion, singlet
// conditioned-entanglement cert, bystander decoherence kill, resid=0.
{
  const S2 = 0.70710678, AX2 = [0, -S2, S2];
  const E8 = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
              [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
              [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
  const ldg = () => B._bravais_ledger_get(0) * 8 + B._bravais_ledger_get(1)
                  + B._bravais_ledger_get(2) + B._bravais_ledger_get(3)
                  + B._bravais_ledger_get(4) + B._bravais_ledger_get(5);
  const psiOf = (bi) => [0,1,2,3,4,5,6,7].map(i => B._bravais_bond_psi(bi, i));
  const onepointA = (bi, n) => {
    const p = psiOf(bi);
    const cx = (a, b) => p[2*a]*p[2*b] + p[2*a+1]*p[2*b+1];
    const ci = (a, b) => p[2*a]*p[2*b+1] - p[2*a+1]*p[2*b];
    const sx = 2 * (cx(0, 2) + cx(1, 3));
    const sy = 2 * (ci(0, 2) + ci(1, 3));
    const sz = (p[0]**2 + p[1]**2 + p[2]**2 + p[3]**2)
             - (p[4]**2 + p[5]**2 + p[6]**2 + p[7]**2);
    return n[0]*sx + n[1]*sy + n[2]*sz;
  };
  // one fringe trial: prep(S,c2) -> L1(j1,c0) -> [extra c0 hop] ->
  // rotate(pi/2,phi) -> L2(c2).  wing B parked inertially (ke=0 ->
  // hop_rate==0) so it can't back-cross its own mint and pre-resolve.
  // The site must VARY across trials: the apparatus-roll hash is
  // seeded by the record link, so a fixed site gives a constant roll
  // (correct determinism, wrong ensemble).
  // returns {y, bit, resid, rec2}  (y = <sigma_n2>_A * sign(-zE_rec1))
  const S8 = [];
  for (let x = 4; x <= 12; x++) for (let y = 4; y <= 12; y++)
    for (let z = 4; z <= 12; z += 4)
      if (((x + y + z) & 1) === 0) S8.push([x, y, z]);
  const fringe8 = (seed, phi, extraHop, bystander, siteIdx) => {
    const [x, y, z] = S8[siteIdx % S8.length];
    B._bravais_init(N, N, N, seed);
    B._bravais_gauge_mode(9, 8);
    const j1 = [x + 1, y - 1, z], j2 = [x + 2, y, z], j3 = [x + 3, y + 1, z];
    B._bravais_link_flip(x, y, z, 2);          // prep analyzer n2
    B._bravais_link_flip(j1[0], j1[1], j1[2], 0);  // L1 n0
    const l2 = extraHop ? j3 : j2;
    B._bravais_link_flip(l2[0], l2[1], l2[2], 2);  // L2 n2
    B._bravais_setmass(x, y, z, 32);
    const bi = B._bravais_decay(x, y, z, 0);
    const a = B._bravais_bond_get(bi, 1), bb = B._bravais_bond_get(bi, 2);
    B._bravais_wset(bb, 8, 0);                 // park wing B
    B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, 256);
    const l0 = ldg();
    B._bravais_wset(a, 5, 2); B._bravais_tick(0);   // cross prep -> rec1
    B._bravais_wset(a, 5, 0); B._bravais_tick(0);   // consult -> rec2
    const rec2 = B._bravais_bond_get(bi, 5) === 2;
    const sgn = B._bravais_bond_get(bi, 4) < 0 ? 1 : -1;
    let resolved = false;
    if (bystander) {                              // decohering crossing:
      B._bravais_wset(a, 8, 0);                   // park wing A this tick
      const by = B._bravais_seed_walker(j2[0], j2[1], j2[2], 1);
      B._bravais_wset(by, 5, 1);                  // massless unbonded,
      B._bravais_wset(by, 8, 64);                 // luminal hop on c1
      B._bravais_tick(0);                         // crosses L1 backwards
      resolved = B._bravais_bond_get(bi, 5) === 0; // -> resolves rec2
      B._bravais_wset(a, 8, 256);                 // restore wing A
    }
    if (extraHop) {                               // c0 hop: delta += pi
      B._bravais_wset(a, 5, 0); B._bravais_tick(0);
    }
    B._bravais_link_rotate(bi, Math.PI / 2, phi);
    B._bravais_wset(a, 5, 2); B._bravais_tick(0);   // cross L2 -> consult
    const resid = ldg() - l0;
    return { y: onepointA(bi, AX2) * sgn,
             bit: B._bravais_bond_get(bi, 4), resid, rec2, resolved };
  };
  // 8a: deferred coherence + conditioned fringe visibility
  let cnt2 = 0, resBad = 0;
  const y0 = [0, 0, 0, 0], y1 = [0, 0, 0, 0], n0 = [0, 0, 0, 0],
        n1 = [0, 0, 0, 0], unc = [0, 0, 0, 0];
  for (let ph = 0; ph < 4; ph++) for (let r = 0; r < 32; r++) {
    const t = fringe8(41000 + ph * 1000 + r, ph * Math.PI / 2, 0, 0,
                      ph * 32 + r);
    if (t.rec2) cnt2++;
    if (t.resid !== 0) resBad++;
    unc[ph] += t.y;
    if (t.bit < 0) { y0[ph] += t.y; n0[ph]++; }
    else if (t.bit > 0) { y1[ph] += t.y; n1[ph]++; }
  }
  const m0 = y0.map((v, i) => v / (n0[i] || 1)),
        m1 = y1.map((v, i) => v / (n1[i] || 1));
  const vis = (Math.abs(m0[0]) + Math.abs(m0[2])) / 2;
  const ok8a = cnt2 === 128 && resBad === 0 && vis > 0.9
            && m0[0] * m1[0] < 0 && m0[0] * m0[2] < 0
            && Math.abs(m0[1]) < 0.3 && Math.abs(m0[3]) < 0.3;
  console.log(`cert8a joint record: recOn==2 ${cnt2}/128 resBad=${resBad}  ` +
    `fringe y|bit0=[${m0.map(v => v.toFixed(2))}]  y|bit1@0=${m1[0].toFixed(2)} ` +
    `V=${vis.toFixed(2)}  ${ok8a ? 'PASS' : 'FAIL'}`);
  // 8b: transport-phase inversion — one clean c0 hop flips the fringe
  let inv0 = 0, inv1 = 0, ni0 = 0, ni1 = 0;
  for (let r = 0; r < 32; r++) {
    const t = fringe8(42000 + r, 0, 1, 0, r);
    if (t.bit < 0) { inv0 += t.y; ni0++; } else if (t.bit > 0) { inv1 += t.y; ni1++; }
  }
  const mi0 = inv0 / (ni0 || 1), mi1 = inv1 / (ni1 || 1);
  const ok8b = mi0 * m0[0] < 0 && Math.abs(mi0) > 0.9 && mi1 * m1[0] < 0;
  console.log(`cert8b transport pi: +1 c0 hop -> y|bit0=${mi0.toFixed(2)} ` +
    `(vs ${m0[0].toFixed(2)})  y|bit1=${mi1.toFixed(2)} (vs ${m1[0].toFixed(2)})  ` +
    `${ok8b ? 'PASS' : 'FAIL'}`);
  // 8c: singlet conditioned entanglement — rotate(pi/2) recovers ~1
  // vs theta=0 product records ~0; single-wing marginal flat.
  let qR = 0, q0 = 0, marg = 0;
  for (const [theta, acc] of [[0, 'q0'], [Math.PI / 2, 'qR']]) {
    for (const phi of [0, Math.PI / 3, 2 * Math.PI / 3]) {
      for (let r = 0; r < 24; r++) {
        const [x, y, z] = S8[(Math.round(theta * 1000)
                          + Math.round(phi * 100) + r) % S8.length];
        B._bravais_init(N, N, N, 43000 + Math.round(theta * 1000)
                        + Math.round(phi * 100) + r);
        B._bravais_gauge_mode(9, 8);
        B._bravais_link_flip(x, y, z, 0);              // L1
        B._bravais_link_flip(x + 1, y + 1, z, 2);      // L2
        B._bravais_setmass(x, y, z, 32);
        const bi = B._bravais_decay(x, y, z, 0);
        const a = B._bravais_bond_get(bi, 1);
        B._bravais_wset(B._bravais_bond_get(bi, 2), 8, 0);
        B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, 256);
        B._bravais_wset(a, 5, 0); B._bravais_tick(0);  // write rec1
        B._bravais_link_rotate(bi, theta, phi);
        B._bravais_wset(a, 5, 2); B._bravais_tick(0);  // consult
        const e00 = B._bravais_Eab(bi, 0, 0), e08 = B._bravais_Eab(bi, 0, 8);
        if (acc === 'qR') qR += e00 * e00 + e08 * e08;
        else q0 += e00 * e00 + e08 * e08;
        marg += Math.abs(onepointA(bi, AX2));
      }
    }
  }
  const ok8c = qR / 72 > 0.8 && q0 / 72 < 0.2 && marg / 144 < 0.2;
  console.log(`cert8c singlet cert: E^2 conditioned=${(qR / 72).toFixed(3)} ` +
    `product=${(q0 / 72).toFixed(3)} |marg|=${(marg / 144).toFixed(3)}  ` +
    `${ok8c ? 'PASS' : 'FAIL'}`);
  // 8d: environmental decoherence — at phi=0 the intact fringe is at
  // |y|=1 (not pi/2's zero crossing): the bystander must ACTUALLY
  // resolve the record (recOn==0) and the conditioned readout must
  // then sit flat ~0 (early consult collapses psi onto n0 perp n2).
  let d0 = 0, dn = 0, resN = 0;
  for (let r = 0; r < 32; r++) {
    const t = fringe8(44000 + r, 0, 0, 1, r);
    d0 += Math.abs(t.y); dn++;
    if (t.resolved) resN++;
  }
  const ok8d = resN === 32 && d0 / dn < 0.3;
  console.log(`cert8d decoherence: resolved=${resN}/32 |y|=${(d0 / dn).toFixed(3)} ` +
    `at phi=0 (intact |y|=1)  ${ok8d ? 'PASS' : 'FAIL'}`);

  B._bravais_gauge_mode(0, 8);
  if (ok8a && ok8b && ok8c && ok8d) pass++;
}

console.log(`\n=== ${pass}/8 certs PASS (wasm) ===`);
process.exit(pass === 8 ? 0 : 1);
