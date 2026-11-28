// bravais-cert.mjs — WASM parity cert for Engine v2.
// Runs the exact four gate certs from src/test_bravais.c against the
// compiled createBravais module: sealed ledger resid=0, 0/1152
// link-defect geometry, heat-funded demon transient + isothermal
// control, and the decay-minted Bell corridor S_fix=2.8284.
//   node script/rellink/bravais-cert.mjs
import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';

const DIR = join(process.cwd(), 'docs/public/wasm/bravais');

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
            + B._bravais_ledger_get(2) + B._bravais_ledger_get(3);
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

console.log(`\n=== ${pass}/4 certs PASS (wasm) ===`);
process.exit(pass === 4 ? 0 : 1);
