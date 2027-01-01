// parity.mjs — Engine v5.5 native<->WASM bit-parity gate (v5.5).
// Runs the same fixed op sequence through both backends (compact_u1
// Wilson U(1) + spec2 + gauge_psi_s + dress_gauss + proper-time desc
// bridge) and demands the 64-bit FNV state hash and heat match
// bit-for-bit.  Leg 2 (hash2) replays the M4 surface: W_set /
// W_set_angle links, Q8 + continuous su2_gauge_site transforms,
// H_set, su2_on + higgs_on ticks — so wave_shift_su2,
// wave_coin_higgs and the anti-homomorphism-fixed link storage are
// under the parity seal too.  Leg 3 (hash3) replays the M5 surface:
// ym_on + ym_couple, EW/PiH seeds, Q8 gauge transforms with YM_ON
// live (EW adjoint), and live ym_substep ticks.  Leg 4 (hash4)
// replays the M6 clock/lapse surface: lapse_on + grav_couple with a
// nonuniform alpha well on the live su2+em+ym state — C_perp
// sandwich, alpha-Maxwell, coin LUTs, alpha-scaled lt_accum and
// grav_substep under the seal.  Reference hashes:
//   hash=15891703299408377090  heat=-43593395
//   hash2=3515208864582994043  heat2=-20584089
//   hash3=6996295082516666452  heat3=-7298835
//   hash4=15412955476320581074  heat4=-32988
//   hash5=4932534549117135396  heat5=0
//   hash6=997237147843249983  heat6=0
//   hash7=10298456935335219537  heat7=0
//   hash8=9712397341367763785  heat8=0   (leg 8: M11 split/phase/WP/merge)
//   hash9=436176258156850542  heat9=10174138299  (leg 9: M12 Schwinger breakdown)
//   hash10=5763784002413311561  heat10=15957240876  (leg 10: M14 pair annihilation)
//   hash11=10352933377747824700 heat11=17947442830 (leg 11: M15 thermal bath)
//   hash12=18057296516656669512 heat12=-14338422195909 (leg 12: M16 Z2 exchange)
//
// Usage:  node script/weyl/parity.mjs [--no-native]
// Exits non-zero on divergence or a missing probe.
import { spawnSync, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const NO_NATIVE = process.argv.includes('--no-native');

// ---------- wasm leg ----------
const file = resolve(ROOT, 'docs/public/wasm/flux/flux.js');
const src = readFileSync(file, 'utf8');
const mod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
  mod, mod.exports, require, dirname(file), file);
const W = await (mod.exports.createFlux || mod.exports)({});

const M = 1099511628211n, MASK = (1n << 64n) - 1n;
const h64 = v => { (v &= MASK); if (v >= (1n << 63n)) v -= (1n << 64n); return v; };
const D = 16;
W._weyl_init(D, D, D, 777); W._weyl_setmu(0.3);
W._weyl_em_evolve(1); W._weyl_j_couple(1); W._weyl_spec2(1);
W._weyl_qsign(1, -1); W._weyl_compact_u1(1);
for (let i = 0; i < 200; i++)
  W._weyl_psi_set(4 + i % 6, 5 + (i * 7) % 6, 6 + (i * 5) % 6, i % 8, (i * 977) % 4096);
for (let i = 0; i < 120; i++)
  W._weyl_psi_set_s(1, 8 + i % 4, 7 + (i * 3) % 5, 4 + (i * 11) % 4, i % 8, (i * 613) % 2048);
for (let i = 0; i < 40; i++)
  W._weyl_ae_set(3 + i % 8, 4 + (i * 5) % 8, 5 + (i * 3) % 8, i & 1, i % 3, BigInt((i * 1237) % 65536));
W._weyl_dress_gauss();
W._weyl_gauge_psi_s(1, 4, 4, 4, 1234n);
W._weyl_desc_attach(0, 8, 8, 8);
const dp = W._weyl_desc_ptr(0);
const H = new Uint8Array(W.wasmMemory.buffer);
// live 1-tag record (dc_commit_z layout): flags=1, nt=1,
// dict[0]=1234, one Q14 term per block X/Y/Z — weyl_desc_tick then
// hashes real dc_kick_nbr arithmetic, not empty slots.
for (let i = 0; i < 32; i++) H[dp + i] = 0;
H[dp + 0] = 1; H[dp + 1] = 1; H[dp + 2] = 1; H[dp + 3] = 1; H[dp + 4] = 1;
H[dp + 8] = 0xD2; H[dp + 9] = 0x04;                       // dict[0]=1234 u16 LE
H[dp + 40] = 0x00; H[dp + 41] = 0x40; H[dp + 42] = 1;   // t0: amp=Q14, word=X0
H[dp + 46] = 0x00; H[dp + 47] = 0x40; H[dp + 48] = 2;   // t1: amp=Q14, word=Y0
H[dp + 52] = 0x00; H[dp + 53] = 0x40; H[dp + 54] = 3;   // t2: amp=Q14, word=Z0
W._weyl_decoh_clock(1);
let h = 1469598103934665603n;
for (let t = 0; t < 40; t++) {
  W._weyl_tick();
  h = ((h ^ h64(W._weyl_desc_tick(0, 900 + t, 2, 3, 0, 8))) * M) & MASK;
}
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++) {
    // weyl_psi_get returns a C uint32; BigInt() sign-extends, so
    // >>> 0 (zero-extend) is mandatory before hashing.
    h = ((h ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
    h = ((h ^ BigInt(W._weyl_psi_get_s(1, x, y, z, u) >>> 0)) * M) & MASK;
  }
  for (let a = 0; a < 3; a++)
    h = ((h ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 0, a))))) * M) & MASK;
}
const dp2 = W._weyl_desc_ptr(0);
const H2 = new Uint8Array(W.wasmMemory.buffer);
for (let i = 0; i < 32; i++) h = ((h ^ BigInt(H2[dp2 + i])) * M) & MASK;
for (let s = 0; s < D * D * D; s += 13)
  h = ((h ^ h64(W._weyl_rhodamp_get(0, s % D, ((s / D) | 0) % D, (s / (D * D)) | 0))) * M) & MASK;
const wasmLine = `hash=${h.toString()} heat=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm:   ${wasmLine}`);

// ---------- leg 2: su2+higgs (hash2) ----------
// Same sequence as parity.c leg 2 — W links, gauge transforms, H
// field, 12 su2+higgs ticks, then the M4 state hash.
W._weyl_su2_on(1); W._weyl_higgs_on(1);
for (let i = 0; i < 96; i++)
  W._weyl_W_set(2 + i % 7, 3 + (i * 5) % 7, 4 + (i * 3) % 7, i % 3,
    (i * 3571) % 1048577 - 524288, (i * 1999) % 1048577 - 524288,
    (i * 733) % 1048577 - 524288, (i * 401) % 1048577 - 524288);
for (let i = 0; i < 48; i++)
  W._weyl_W_set_angle(3 + i % 6, 4 + (i * 7) % 6, 5 + (i * 5) % 6,
    i % 3, 1 + i % 3, BigInt((i * 2909) % 65536));
for (let i = 0; i < 24; i++) {
  const g = [0, 0, 0, 0];
  g[i % 4] = ((i >> 2) & 1) ? -1048576 : 1048576;
  W._weyl_su2_gauge_site(2 + i % 6, 3 + (i * 3) % 6, 4 + (i * 5) % 6,
    g[0], g[1], g[2], g[3]);
}
for (let i = 0; i < 16; i++)
  W._weyl_su2_gauge_site(6 + i % 5, 7 + (i * 3) % 5, 8 + (i * 7) % 5,
    (i * 977) % 1048577 - 524288, (i * 613) % 1048577 - 524288,
    (i * 331) % 1048577 - 524288, (i * 197) % 1048577 - 524288);
for (let i = 0; i < 32; i++)
  W._weyl_H_set(4 + i % 5, 5 + (i * 7) % 5, 6 + (i * 3) % 5,
    (i * 911) % 1048577 - 524288, (i * 577) % 1048577 - 524288,
    (i * 271) % 1048577 - 524288, (i * 131) % 1048577 - 524288);
let h2 = 1469598103934665603n;
for (let t = 0; t < 12; t++) W._weyl_tick();
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++) {
    h2 = ((h2 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
    h2 = ((h2 ^ BigInt(W._weyl_psi_get_s(1, x, y, z, u) >>> 0)) * M) & MASK;
  }
}
for (let s = 0; s < D * D * D; s += 11) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let a = 0; a < 3; a++) {
    for (let k = 0; k < 4; k++)
      h2 = ((h2 ^ BigInt(W._weyl_W_get(x, y, z, a, k) >>> 0)) * M) & MASK;
    h2 = ((h2 ^ BigInt(W._weyl_su2_plaq(x, y, z, a, 0) >>> 0)) * M) & MASK;
  }
  for (let k = 0; k < 4; k++)
    h2 = ((h2 ^ BigInt(W._weyl_H_get(x, y, z, k) >>> 0)) * M) & MASK;
}
const heat2v = W._weyl_wave_heat().toFixed(0);
const wasmLine2 = `hash2=${h2.toString()} heat2=${heat2v}`;
console.log(`wasm2:  ${wasmLine2}`);

// ---------- leg 3: ym+higgs dynamics (hash3) ----------
// Same sequence as parity.c leg 3 — ym_on + ym_couple, EW/PiH
// seeds, Q8 gauge transforms with YM_ON live (EW adjoint path),
// 10 ticks, then the W/EW/plaq/H/PiH state hash.
W._weyl_ym_on(1); W._weyl_ym_couple(0.3, 0.2, 0.8);
for (let i = 0; i < 64; i++)
  W._weyl_EW_set(2 + i % 7, 3 + (i * 5) % 7, 4 + (i * 3) % 7, i % 3, i % 3,
    (i * 449) % 801 - 400);
for (let i = 0; i < 64; i++)
  W._weyl_PiH_set(3 + i % 6, 4 + (i * 7) % 6, 5 + (i * 5) % 6,
    (i * 383) % 801 - 400, (i * 257) % 801 - 400,
    (i * 191) % 801 - 400, (i * 113) % 801 - 400);
for (let i = 0; i < 12; i++) {
  const g = [0, 0, 0, 0];
  g[i % 4] = ((i >> 2) & 1) ? -1048576 : 1048576;
  W._weyl_su2_gauge_site(5 + i % 5, 6 + (i * 3) % 5, 7 + (i * 4) % 5,
    g[0], g[1], g[2], g[3]);
}
let h3 = 1469598103934665603n;
for (let t = 0; t < 10; t++) W._weyl_tick();
for (let s = 0; s < D * D * D; s += 11) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let a = 0; a < 3; a++) {
    for (let k = 0; k < 3; k++)
      h3 = ((h3 ^ BigInt(W._weyl_EW_get(x, y, z, a, k) >>> 0)) * M) & MASK;
    for (let k = 0; k < 4; k++)
      h3 = ((h3 ^ BigInt(W._weyl_W_get(x, y, z, a, k) >>> 0)) * M) & MASK;
    h3 = ((h3 ^ BigInt(W._weyl_su2_plaq(x, y, z, a, 0) >>> 0)) * M) & MASK;
  }
  for (let k = 0; k < 4; k++) {
    h3 = ((h3 ^ BigInt(W._weyl_H_get(x, y, z, k) >>> 0)) * M) & MASK;
    h3 = ((h3 ^ BigInt(W._weyl_PiH_get(x, y, z, k) >>> 0)) * M) & MASK;
  }
}
const wasmLine3 = `hash3=${h3.toString()} heat3=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm3:  ${wasmLine3}`);

// ---------- leg 4: clock/lapse gravity (hash4) ----------
// Same sequence as parity.c leg 4 — lapse_on + grav_couple, a
// nonuniform alpha well on the live su2+em+ym state, 10 ticks —
// seals the C_perp sandwich, alpha-Maxwell, coin LUT, alpha-scaled
// lt_accum and grav_substep.
// v5.2: rho_e is energy density (mu-weighted) — G/0.3 preserves
// the leg's calibrated well depth under the new source law.
W._weyl_lapse_on(1); W._weyl_grav_couple(10666.7, 0.3);
for (let x = 0; x < D; x++) for (let y = 0; y < D; y++) for (let z = 0; z < D; z++) {
  const dx = x - 8, dy = y - 8, dz = z - 8, r2 = dx * dx + dy * dy + dz * dz;
  W._weyl_alpha_set(x, y, z, Math.round((1.0 - 0.35 * Math.exp(-r2 / 18.0)) * 1048576));
}
// M8: no p dial — bilateral handshake already pays
// alpha_src*alpha_dst/SWS; leg 4 seals the neighbor-consent
// refresh on the painted well.
let h4 = 1469598103934665603n;
for (let t = 0; t < 10; t++) W._weyl_tick();
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++) {
    h4 = ((h4 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
    h4 = ((h4 ^ BigInt(W._weyl_psi_get_s(1, x, y, z, u) >>> 0)) * M) & MASK;
  }
  for (let a = 0; a < 3; a++)
    h4 = ((h4 ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 1, a))))) * M) & MASK;
  h4 = ((h4 ^ BigInt(W._weyl_alpha_get(x, y, z) >>> 0)) * M) & MASK;
}
const wasmLine4 = `hash4=${h4.toString()} heat4=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm4:  ${wasmLine4}`);

// ---------- leg 5: M7 measurement engine (hash5) ----------
// Same sequence as parity.c leg 5 — strict_thermo + heat_cond,
// WALL_DET/CLK_DIRAC/CLK_EM/TX_DIRAC instrument sites on the live
// accumulated state, 16 ticks, then the psi + clicks/beats hash.
W._weyl_strict_thermo(1); W._weyl_heat_cond(4);
W._weyl_det_cfg(40n, 4n, 3); W._weyl_tx_shift(27);
for (let i = 0; i < 24; i++) {
  const x = 2 + (i * 5) % 12, y = 2 + (i * 7) % 12, z = 2 + (i * 3) % 12;
  W._weyl_setwall(x, y, z, (i % 3) + 1);
  W._weyl_setheat(x, y, z, 2000 + i * 97);
}
W._weyl_setwall(8, 8, 8, 0x0A);
W._weyl_setheat(8, 8, 8, 40000);
let h5 = 1469598103934665603n;
for (let t = 0; t < 16; t++) W._weyl_tick();
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++)
    h5 = ((h5 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
  h5 = ((h5 ^ BigInt(W._weyl_det_clicks(x, y, z) >>> 0)) * M) & MASK;
  h5 = ((h5 ^ BigInt(W._weyl_clk_beats(x, y, z) >>> 0)) * M) & MASK;
}
h5 = ((h5 ^ h64(W._weyl_det_latched())) * M) & MASK;
for (let a = 0; a < 3; a++)
  h5 = ((h5 ^ h64(W._weyl_det_recoil(a))) * M) & MASK;
h5 = ((h5 ^ h64(W._weyl_entropy_get(5))) * M) & MASK;
const wasmLine5 = `hash5=${h5.toString()} heat5=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm5:  ${wasmLine5}`);

// ---------- leg 6: M9 gravitomagnetic sector (hash6) ----------
// Same sequence as parity.c leg 6 — strict_thermo off +
// beta_couple sources the stored
// link bias from the accumulated momentum flux plus an authored
// swirl via beta_set; seals beta_substep, T0A accumulation, the
// ADM shift fold in mx_substep and wave_advect_beta.
W._weyl_strict_thermo(0);
W._weyl_beta_couple(12800.0, 0.3);
for (let i = 0; i < 40; i++) {
  const b = ((i % 7) - 3) * 32768;   /* +-3*SWS/32 spiral */
  W._weyl_beta_set(3 + (i * 3) % 11, 3 + (i * 5) % 11,
                   3 + (i * 7) % 11, i % 3, b);
}
let h6 = 1469598103934665603n;
for (let t = 0; t < 10; t++) W._weyl_tick();
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++)
    h6 = ((h6 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
  for (let a = 0; a < 3; a++) {
    h6 = ((h6 ^ BigInt(W._weyl_beta_get(x, y, z, a) >>> 0)) * M) & MASK;
    h6 = ((h6 ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 1, a))))) * M) & MASK;
  }
}
const wasmLine6 = `hash6=${h6.toString()} heat6=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm6:  ${wasmLine6}`);

// ---------- leg 7: M10 flux-guided carriers (hash7) ----------
// Same sequence as parity.c leg 7 — desc_mobile rides the
// per-species T0a rail, REM sub-hop accumulator, armed collision
// swap, internal warm-bath aging; seals desc_hop_phase.
W._weyl_desc_mobile(1, 10);
W._weyl_desc_attach_s(0, 0, 8, 8, 8);
W._weyl_desc_attach_s(1, 1, 16, 8, 8);
W._weyl_desc_arm(0, 1); W._weyl_desc_arm(1, 1);
for (let t = 0; t < 10; t++) W._weyl_tick();
let h7 = 1469598103934665603n;
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++)
    h7 = ((h7 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
}
h7 = ((h7 ^ BigInt(W._weyl_desc_swaps())) * M) & MASK;
h7 = ((h7 ^ BigInt(W._weyl_desc_hops())) * M) & MASK;
for (let i = 0; i < 16; i++) for (let a = 0; a < 3; a++)
  h7 = ((h7 ^ BigInt(W._weyl_desc_pos(i, a) >>> 0)) * M) & MASK;
const wasmLine7 = `hash7=${h7.toString()} heat7=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm7:  ${wasmLine7}`);

// ---------- leg 8: M11 branch-tag interferometry (hash8) ----------
// Same sequence as parity.c leg 8 — desc_split mints sibling path
// records on both species rails, a painted A_x ring drives
// WDC_PHASE, a funded WALL_WP exercises the non-absorbing path
// kick, and the first-contact merge + vis/port telemetry are
// hashed.  Inert on legs 1-7 (all WDC_SIB were -1).
W._weyl_setwall(4, 8, 8, 0x10); W._weyl_setheat(4, 8, 8, 30000);
for (let x = 0; x < D; x++) W._weyl_ae_set(x, 8, 8, 0, 0, 777n);
W._weyl_desc_split(0, 1, 0, 1, 8, 8, 8);
for (let t = 0; t < 24; t++) W._weyl_tick();
let h8 = 1469598103934665603n;
for (let i = 0; i < 16; i++) for (let a = 0; a < 3; a++)
  h8 = ((h8 ^ BigInt(W._weyl_desc_pos(i, a) >>> 0)) * M) & MASK;
h8 = ((h8 ^ h64(W._weyl_desc_merges())) * M) & MASK;
h8 = ((h8 ^ h64(BigInt(W._weyl_desc_overlap(0, 1)))) * M) & MASK;
h8 = ((h8 ^ h64(BigInt(W._weyl_desc_dist2(1)))) * M) & MASK;
h8 = ((h8 ^ h64(BigInt(W._weyl_desc_vis()))) * M) & MASK;
h8 = ((h8 ^ h64(BigInt(W._weyl_desc_port(0)))) * M) & MASK;
h8 = ((h8 ^ h64(BigInt(W._weyl_desc_port(1)))) * M) & MASK;
const HP8 = new Uint8Array(W.wasmMemory.buffer);
for (let i = 0; i < 16; i++) {
  const p = W._weyl_desc_path_ptr(i);
  for (let b = 0; b < 8; b++) h8 = ((h8 ^ BigInt(HP8[p + b])) * M) & MASK;
}
const wasmLine8 = `hash8=${h8.toString()} heat8=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm8:  ${wasmLine8}`);

// ---------- leg 9: M12 Schwinger vacuum breakdown (hash9) ----------
// Same sequence as parity.c leg 9 — strict funding + SCHW_ON over
// a supercritical E_x slab; seals EXP_LUT rate, schw_hash32 event
// select, pair injection (odd-QSHIFT 4-comp branch), E decrement
// and waveRem refund.  Inert on legs 1-8 (SCHW_ON==0 until now).
W._weyl_strict_thermo(1);
W._weyl_schwinger(1, 0.25);
for (let x = 2; x < 10; x++) for (let y = 0; y < D; y++) for (let z = 0; z < D; z++)
  W._weyl_ae_set(x, y, z, 1, 0, 40000000n);
for (let t = 0; t < 8; t++) W._weyl_tick();
let h9 = 1469598103934665603n;
h9 = ((h9 ^ h64(BigInt(W._weyl_schw_pairs()))) * M) & MASK;
h9 = ((h9 ^ h64(BigInt(W._weyl_schw_starved()))) * M) & MASK;
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++) {
    h9 = ((h9 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
    h9 = ((h9 ^ BigInt(W._weyl_psi_get_s(1, x, y, z, u) >>> 0)) * M) & MASK;
  }
  for (let a = 0; a < 3; a++)
    h9 = ((h9 ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 1, a))))) * M) & MASK;
}
const wasmLine9 = `hash9=${h9.toString()} heat9=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm9:  ${wasmLine9}`);

// ---------- leg 10: M14 funded pair annihilation (hash10) ------
// Same sequence as parity.c leg 10 — the Schwinger-boiled +-q
// plasma re-annihilates into transverse E loops: seals
// annih_hash32 select, matched-charge cancellation + contractive
// sqrt rescale, h_em3-telescoped eloop solvency, rhoDamp residual,
// waveRem refund.  Inert on legs 1-9 (ANNIH_ON==0 until now).
W._weyl_schwinger(0, 0);
W._weyl_annih(1, 0.5);
for (let t = 0; t < 8; t++) W._weyl_tick();
let h10 = 1469598103934665603n;
h10 = ((h10 ^ h64(BigInt(W._weyl_annih_events()))) * M) & MASK;
h10 = ((h10 ^ h64(BigInt(W._weyl_annih_blocked()))) * M) & MASK;
h10 = ((h10 ^ h64(BigInt(W._weyl_annih_em()))) * M) & MASK;
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let u = 0; u < 8; u++) {
    h10 = ((h10 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
    h10 = ((h10 ^ BigInt(W._weyl_psi_get_s(1, x, y, z, u) >>> 0)) * M) & MASK;
  }
  for (let a = 0; a < 3; a++)
    h10 = ((h10 ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 1, a))))) * M) & MASK;
}
const wasmLine10 = `hash10=${h10.toString()} heat10=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm10:  ${wasmLine10}`);

// ---------- leg 11: M15 microcanonical thermal bath (hash11) ----
// Same sequence as parity.c leg 11 — accumulated heat/waveRem
// banks fund sign-symmetric transverse E loops: seals
// therm_phase's pure-hash proposal, the signed-purse accept
// (heat*W_QUANT + waveRem), apply_eloop trial/commit/undo, the
// zero-slosh mx_substep booking branch, and the node_live
// waveRem gate.  Inert on legs 1-10 (THERM_ON==0 until now).
W._weyl_annih(0, 0);
W._weyl_therm_on(1);
for (let i = 0; i < 64; i++)
  W._weyl_setheat(2 + i % 12, 3 + (i * 5) % 11, 4 + (i * 7) % 10, 2000 + i * 37);
for (let t = 0; t < 8; t++) W._weyl_tick();
let h11 = 1469598103934665603n;
h11 = ((h11 ^ h64(BigInt(W._weyl_therm_acc()))) * M) & MASK;
h11 = ((h11 ^ h64(BigInt(W._weyl_therm_rej()))) * M) & MASK;
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  for (let a = 0; a < 3; a++)
    h11 = ((h11 ^ h64(BigInt(Math.round(W._weyl_ae_get(x, y, z, 1, a))))) * M) & MASK;
  h11 = ((h11 ^ BigInt(W._weyl_siteheat(x, y, z) >>> 0)) * M) & MASK;
  h11 = ((h11 ^ h64(BigInt(W._weyl_waverem_get(s)))) * M) & MASK;
}
const wasmLine11 = `hash11=${h11.toString()} heat11=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm11:  ${wasmLine11}`);

// ---------- leg 12: M16 Z2 exchange statistics (hash12) --------
// Same sequence as parity.c leg 12 — fermionic pair on the
// accumulated state, one painted vison link on carrier 0's path,
// 12 ticks of Z2L accrual + pair-scan + commit ordering: seals
// the Z2L plane, WDC_Z2/EX_* registers and counters.  Inert on
// legs 1-11 (EXCH_ON==0 until now).
W._weyl_therm_on(0);
W._weyl_lapse_on(0);   // freeze leg-4 alpha well + leg-6 beta spiral
W._weyl_clear_psi();   // drain residual wave: packets are the only T0A source
W._weyl_exch_on(1);
// uniform spec0 plane wave (kx=pi/2 torus eigenmode, integer
// amplitudes only) drives the carriers through the Z2L hop-parity
// accrual every tick; the painted vison link sits on carrier 0's
// forward path so the accrual ingests an authored bit as well.
for (let s = 0; s < D * D * D; s++) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  const re = 30000 * (((x & 3) === 0) - ((x & 3) === 2));
  const im = 30000 * (((x & 3) === 1) - ((x & 3) === 3));
  for (let u = 0; u < 8; u += 2) {
    W._weyl_psi_set_s(0, x, y, z, u, re); W._weyl_psi_set_s(0, x, y, z, u + 1, im);
  }
}
W._weyl_desc_attach_s(0, 0, 6, 8, 8);
W._weyl_desc_attach_s(1, 1, 9, 8, 8);
W._weyl_desc_stat(0, -1); W._weyl_desc_stat(1, -1);
W._weyl_z2_flip(8, 8, 8, 0);          // vison on carrier 0's +x path
for (let t = 0; t < 12; t++) W._weyl_tick();
let h12 = 1469598103934665603n;
for (let s = 0; s < D * D * D; s += 7) {
  const x = s % D, y = ((s / D) | 0) % D, z = (s / (D * D)) | 0;
  let b = 0;
  for (let a = 0; a < 3; a++) b |= (W._weyl_z2_get(x, y, z, a) << a) & 0xff;
  h12 = ((h12 ^ BigInt(b)) * M) & MASK;
  for (let u = 0; u < 8; u++)
    h12 = ((h12 ^ BigInt(W._weyl_psi_get(x, y, z, u) >>> 0)) * M) & MASK;
}
for (let i = 0; i < 16; i++) {
  h12 = ((h12 ^ h64(BigInt(W._weyl_desc_ex_bunch(i)))) * M) & MASK;
  h12 = ((h12 ^ h64(BigInt(W._weyl_desc_ex_anti(i)))) * M) & MASK;
  h12 = ((h12 ^ h64(BigInt(W._weyl_desc_z2(i)))) * M) & MASK;
}
h12 = ((h12 ^ W._weyl_exch_events()) * M) & MASK;
h12 = ((h12 ^ W._weyl_exch_z2_flips()) * M) & MASK;
const wasmLine12 = `hash12=${h12.toString()} heat12=${W._weyl_wave_heat().toFixed(0)}`;
console.log(`wasm12:  ${wasmLine12}`);

// ---------- native leg ----------
let nativeLine = null, nativeLine2 = null, nativeLine3 = null, nativeLine4 = null, nativeLine5 = null, nativeLine6 = null, nativeLine7 = null, nativeLine8 = null, nativeLine9 = null, nativeLine10 = null, nativeLine11 = null, nativeLine12 = null;
if (!NO_NATIVE) {
  const inner = 'gcc -O2 weyl.c desc_clean.c ../script/weyl/parity.c -o /tmp/parity -lm && /tmp/parity';
  let r;
  try {
    execFileSync('docker', ['version'], { stdio: 'ignore' });
    r = spawnSync('docker', ['run', '--rm', '-v', `${ROOT}:/src`, '-w', '/src/src',
      'gcc:13', 'sh', '-c', inner], { encoding: 'utf8', cwd: ROOT });
  } catch {
    r = spawnSync('sh', ['-c', `cd src && ${inner}`], { encoding: 'utf8', cwd: ROOT });
  }
  const out = (r.stdout || '') + (r.stderr || '');
  const m = out.match(/hash=\d+ heat=-?\d+/);
  const m2 = out.match(/hash2=\d+ heat2=-?\d+/);
  const m3 = out.match(/hash3=\d+ heat3=-?\d+/);
  const m4 = out.match(/hash4=\d+ heat4=-?\d+/);
  const m5 = out.match(/hash5=\d+ heat5=-?\d+/);
  const m6 = out.match(/hash6=\d+ heat6=-?\d+/);
  const m7 = out.match(/hash7=\d+ heat7=-?\d+/);
  const m8 = out.match(/hash8=\d+ heat8=-?\d+/);
  const m9 = out.match(/hash9=\d+ heat9=-?\d+/);
  const m10 = out.match(/hash10=\d+ heat10=-?\d+/);
  const m11 = out.match(/hash11=\d+ heat11=-?\d+/);
  const m12 = out.match(/hash12=\d+ heat12=-?\d+/);
  if (!m || !m2 || !m3 || !m4 || !m5 || !m6 || !m7 || !m8 || !m9 || !m10 || !m11 || !m12) { console.log(`native: probe failed\n${out.trim().split('\n').slice(-5).join('\n')}`); process.exit(1); }
  nativeLine = m[0];
  nativeLine2 = m2[0];
  nativeLine3 = m3[0];
  nativeLine4 = m4[0];
  nativeLine5 = m5[0];
  nativeLine6 = m6[0];
  nativeLine7 = m7[0];
  nativeLine8 = m8[0];
  nativeLine9 = m9[0];
  nativeLine10 = m10[0];
  nativeLine11 = m11[0];
  nativeLine12 = m12[0];
  console.log(`native: ${nativeLine}`);
  console.log(`native2: ${nativeLine2}`);
  console.log(`native3: ${nativeLine3}`);
  console.log(`native4: ${nativeLine4}`);
  console.log(`native5: ${nativeLine5}`);
  console.log(`native6: ${nativeLine6}`);
  console.log(`native7: ${nativeLine7}`);
  console.log(`native8: ${nativeLine8}`);
  console.log(`native9: ${nativeLine9}`);
  console.log(`native10: ${nativeLine10}`);
  console.log(`native11: ${nativeLine11}`);
  console.log(`native12: ${nativeLine12}`);
}

const ok = NO_NATIVE ? (wasmLine.startsWith('hash=') && wasmLine2.startsWith('hash2=')
                        && wasmLine3.startsWith('hash3=') && wasmLine4.startsWith('hash4=')
                        && wasmLine5.startsWith('hash5=') && wasmLine6.startsWith('hash6=')
                        && wasmLine7.startsWith('hash7=') && wasmLine8.startsWith('hash8=')
                        && wasmLine9.startsWith('hash9=')
                        && wasmLine10.startsWith('hash10=')
                        && wasmLine11.startsWith('hash11=')
                        && wasmLine12.startsWith('hash12='))
                     : (nativeLine === wasmLine && nativeLine2 === wasmLine2
                        && nativeLine3 === wasmLine3 && nativeLine4 === wasmLine4
                        && nativeLine5 === wasmLine5 && nativeLine6 === wasmLine6
                        && nativeLine7 === wasmLine7 && nativeLine8 === wasmLine8
                        && nativeLine9 === wasmLine9 && nativeLine10 === wasmLine10
                        && nativeLine11 === wasmLine11 && nativeLine12 === wasmLine12);
console.log(`WEYL PARITY: ${ok ? 'PASS' : 'FAIL'}`);
process.exit(ok ? 0 : 1);
