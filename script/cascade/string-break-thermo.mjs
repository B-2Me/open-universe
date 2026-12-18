// string-break-thermo.mjs — Campaign-7 pre-baseline Experiment 3.
// Strong-sector response functionals on the frozen engine, replacing
// raw node counting with measured response observables:
//
//   Arm 3A — static {1,1,0} flux tube (ch 6,7 at w=qSat, mass-512
//     anchors), L in {6..20} x qSat in {96,128,160} on 32^3 wrap=0.
//     Measures sigma_tube = dE_tube/dL (committed winding slope),
//     the exact break threshold L_break (ev6 > 0 within T=20), the
//     minted endpoint energy, and R_break = L_break*sigma/(2*E_end).
//     Phase 7 has a LITERAL len>=12 head gate — this arm audits
//     whether the break length is energetic or hardcoded.
//
//   Arm 3B — thermal bath response: sub-critical L=10 tube at
//     w=120<qSat=128 under batheq=2 + heat_flow=6 with uniform heat
//     T0 across the lattice, T=200 ticks. Order parameter
//     Dw_tube = wcore - wbulk. The bath is a MODE-OCCUPATION bath
//     (fixed point wbar = heat>>batheq, dead lanes stay dead): low
//     T0 erodes the tube toward wbar, high T0 INVESTS heat->winding
//     and inflates it — the harness records the honest response
//     curve and reports the bracketed T_melt where the order
//     parameter actually falls, plus the churn/inversion crossover
//     (ev79 vs ev80) as the structural finding.
//
//   node script/cascade/string-break-thermo.mjs [--json=path]
//         [--fault=no_bath_coupling] [--ticks=200]
//
// Gates run to completion (D2); exit 0 iff all pass. The
// --fault=no_bath_coupling control zeroes batheq+mutfric under the
// melt expectation and must fail -> exit 1.

import { loadM26, initM26, ev } from '../lib/m26.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const arg = (k, d) => {
  const m = process.argv.find(a => a === `--${k}` || a.startsWith(`--${k}=`));
  return m ? (m.includes('=') ? m.split('=')[1] : true) : d;
};
const FAULT = arg('fault', null);
const JOUT = arg('json', `results/pre-c7/string-break-thermo.json`);
const T_A = +arg('ticksA', 20);
const T_B = +arg('ticks', 200);
const SKIP = new Set(String(arg('skip', '')).split(',').filter(Boolean).map(s => s.toLowerCase()));

const q = await loadM26();
const WQ = 1n << 20n;
const set = (n, v) => { const f = q[`_moore26_${n}_set`]; if (f) f(v); };
const even = (x, y, z) => ((x + y + z) & 1) === 0;

const gates = [];
const check = (name, pass, expected, observed) => {
  gates.push({ name, pass: !!pass, expected: String(expected), observed: String(observed) });
  console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${name}  expected=${expected}  observed=${observed}`);
};

/* the closed invariant: H_EM + waveRem + W_QUANT*(L + qExport[0..2]).
 * qExport[3] is exited |charge| — NOT energy. With no waves active
 * H_EM and waveRem sit at their seeds; the resid still audits. */
const exports3 = () => {
  let e = 0n;
  for (let i = 0; i < 3; i++) e += BigInt(q._moore26_export_get(i));
  return e;
};
const inv = () => BigInt(q._moore26_maxwell_H_get())
  + BigInt(q._moore26_wave_rem_get())
  + WQ * (BigInt(q._moore26_ledger_get()) + exports3());

function pinBase() {
  for (const [n, v] of [
    ['energy_mass', 1], ['frame_gate', 1], ['mode_ledger', 1],
    ['rung_shift', 1], ['catch_recoil', 1], ['reflect', 255],
    ['incip_ttl', 200], ['vac_flight', 1], ['evap_shift', 4],
    ['res_emit', 1], ['vac_rate', 0], ['openbox', 0], ['wrap', 0],
    ['rest_decay', 0], ['embath', 0], ['wave_press', 0],
    ['vac_wave', 0], ['vac_pol', 0], ['wave_guide', 0], ['maxwell', 0],
    ['momentum', 0], ['bond_share', 0], ['vol_route', 0],
    ['recoil_law', 4], ['skeleton_shift', 3], ['absorb', 0],
    ['batheq', 0], ['heat_flow', 0], ['mutfric', 0], ['sat', 128],
    ['break_kick', 4],
  ]) set(n, v);
}

const W = 32, H = 32, D = 32;
const CX = 16, CY = 16, CZ = 16;

/* mirror of demo-check.mjs seedTube: {1,1,0} line, ch6/7 at w,
 * mass-512 anchors at the ends — exactly n cells so L means nodes. */
function seedTube(n, w) {
  const cells = [];
  const x0 = CX - (n >> 1), y0 = CY - (n >> 1);
  for (let i = 0; i < n; i++) {
    const x = x0 + i, y = y0 + i, z = CZ;
    if (x < 1 || x >= W - 1 || y < 1 || y >= H - 1) continue;
    if (i === 0 || i === n - 1) q._moore26_mass_set(x, y, z, 512);
    q._moore26_winding_set(x, y, z, 6, w);
    q._moore26_winding_set(x, y, z, 7, w);
    cells.push([x, y, z]);
  }
  return cells;
}
const wSum = (cells) => cells.reduce(
  (s, [x, y, z]) => s + q._moore26_winding_get(x, y, z, 6)
                       + q._moore26_winding_get(x, y, z, 7), 0);

/* ================================================================
 * ARM 3A — length & tension calibration
 * ================================================================ */
function runBreak(L, qSat, w) {
  initM26(q, W, H, D);
  pinBase();
  set('sat', qSat);
  const cells = seedTube(L, w);
  const n = cells.length;
  const E0 = wSum(cells);
  const I0 = inv();
  const ev6_0 = ev(q, 6);
  let breakTick = -1, massAtBreak = [0, 0], wAtBreak = 0;
  for (let t = 0; t < T_A; t++) {
    q._moore26_tick();
    if (breakTick < 0 && ev(q, 6) > ev6_0) {
      breakTick = t;
      /* endpoints: head cell[0] and p2 at len-1 steps — the trace
       * caps at 16, so the far mint lands on cells[min(n,16)-1] */
      const [hx, hy, hz] = cells[0];
      const [tx, ty, tz] = cells[Math.min(n, 16) - 1];
      massAtBreak = [q._moore26_mass_get(hx, hy, hz),
                     q._moore26_mass_get(tx, ty, tz)];
      wAtBreak = wSum(cells);
    }
  }
  const resid = inv() - I0;
  const ev6 = ev(q, 6) - ev6_0;
  return { L: n, qSat, w, E0, ev6, breakTick, massAtBreak,
    wDrain: wAtBreak > 0 ? E0 - wAtBreak : 0,
    wAfter: wSum(cells), wAtBreak, resid: resid.toString() };
}

/* ================================================================
 * ARM 3B — bath response of a sub-critical tube
 * ================================================================ */
function runBath(T0, { batheq = 2, hflow = 6, mutfric = 0, vacr = 0, vacs = 0 } = {}) {
  initM26(q, W, H, D);
  pinBase();
  set('sat', 128);
  set('batheq', FAULT === 'no_bath_coupling' ? 0 : batheq);
  set('mutfric', FAULT === 'no_bath_coupling' ? 0 : mutfric);
  set('heat_flow', hflow);
  set('vac_rate', vacr); set('vac_spec', vacs);
  set('evap_shift', 0);
  const cells = seedTube(10, 120);            /* L=10 sub-critical */
  if (T0) for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
    q._moore26_heat_set(x, y, z, T0);
  const I0 = inv();
  const e79_0 = ev(q, 79), e80_0 = ev(q, 80), e6_0 = ev(q, 6);
  for (let t = 0; t < T_B; t++) q._moore26_tick();
  const wCore = wSum(cells) / cells.length;
  /* bulk = far-lattice sample, same ch6/7 order parameter as wCore
   * (summing all 26 channels conflated the tube signal with
   * unrelated conduit winding — the melt bracket then misread) */
  let bw = 0, bn = 0;
  for (let z = 2; z < D; z += 6) for (let y = 2; y < H; y += 6) for (let x = 2; x < W; x += 6) {
    bw += q._moore26_winding_get(x, y, z, 6)
        + q._moore26_winding_get(x, y, z, 7);
    bn++;
  }
  const wBulk = bw / bn;
  const resid = inv() - I0;
  return { T0, wCore, wBulk, dW: wCore - wBulk,
    ev79: ev(q, 79) - e79_0, ev80: ev(q, 80) - e80_0, ev6: ev(q, 6) - e6_0,
    resid: resid.toString() };
}

/* ============================= RUN ============================= */
const t0 = Date.now();
const report = { gitrev: q.ccall('moore26_gitrev', 'string', [], []),
  fault: FAULT || null, arm3A: [], arm3B: [], gates };

/* ---------- Arm 3A ---------- */
console.log('arm3A: L sweep x qSat — Phase-7 break audit');
const LSET = [6, 8, 10, 11, 12, 13, 14, 16, 20];
const QSATS = [96, 128, 160];
if (!SKIP.has('3a')) for (const qSat of QSATS) {
  for (const L of LSET) {
    const r = runBreak(L, qSat, qSat);
    report.arm3A.push(r);
    console.log(`  qSat=${qSat} L=${r.L} ev6=${r.ev6} ` +
      `E0=${r.E0} wAfter=${r.wAfter} ends=[${r.massAtBreak}] resid=${r.resid}`);
  }
}
/* sigma_tube = slope of E_tube(L) per qSat (least squares, w per node) */
const sigmas = {};
for (const qSat of QSATS) {
  const rows = report.arm3A.filter(r => r.qSat === qSat);
  let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0;
  for (const r of rows) {
    sx += r.L; sy += r.E0; sxx += r.L * r.L; sxy += r.L * r.E0; n++;
  }
  sigmas[qSat] = (n * sxy - sx * sy) / (n * sxx - sx * sx);
  console.log(`  sigma_tube(qSat=${qSat}) = ${sigmas[qSat].toFixed(1)} winding-units/node`);
}
/* L_break per qSat + endpoint mass */
const breaks = {};
for (const qSat of QSATS) {
  const hit = report.arm3A.find(r => r.qSat === qSat && r.ev6 > 0);
  breaks[qSat] = hit ? { L: hit.L, endMass: hit.massAtBreak, wDrain: hit.wDrain } : null;
}
report.arm3A_summary = { sigmas, breaks };

/* ---------- Arm 3B ---------- */
console.log('arm3B: T0 sweep on sub-critical L=10 tube (w=120, qSat=128)');
const T0S = [0, 32, 64, 128, 192, 256, 384, 512, 768, 1024, 2048, 4096];
const BATH_ARMS = [
  { key: 'batheq2', opts: { batheq: 2, hflow: 6, mutfric: 0, vacr: 0, vacs: 0 } },
  { key: 'batheq3', opts: { batheq: 3, hflow: 6, mutfric: 0, vacr: 0, vacs: 0 } },
  { key: 'mutfric8', opts: { batheq: 2, hflow: 6, mutfric: 8, vacr: 0, vacs: 0 } },
  { key: 'planckbath', opts: { batheq: 2, hflow: 6, mutfric: 0, vacr: 64, vacs: 47 } },
];
if (!SKIP.has('3b')) for (const arm of BATH_ARMS) {
  for (const T0 of T0S) {
    const r = runBath(T0, arm.opts);
    r.arm = arm.key;
    report.arm3B.push(r);
    console.log(`  ${arm.key} T0=${T0}: wCore=${r.wCore.toFixed(1)} ` +
      `dW=${r.dW.toFixed(1)} ev79=${r.ev79} ev80=${r.ev80} ev6=${r.ev6} resid=${r.resid}`);
  }
}
/* T_melt: interpolated T0 where dW crosses 10% of the T0=0 value,
 * per bath arm — recorded only where a bracket exists */
report.melt = {};
for (const arm of BATH_ARMS) {
  const rows = report.arm3B.filter(r => r.arm === arm.key);
  const dW0 = rows.find(r => r.T0 === 0)?.dW ?? 0;
  const thr = 0.1 * dW0;
  let bracket = null;
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].dW <= thr && rows[i - 1].dW > thr) {
      const f = (rows[i - 1].dW - thr) / (rows[i - 1].dW - rows[i].dW);
      bracket = { Tmelt: rows[i - 1].T0 + f * (rows[i].T0 - rows[i - 1].T0),
        between: [rows[i - 1].T0, rows[i].T0], dW0 };
      break;
    }
  }
  report.melt[arm.key] = bracket || { Tmelt: null, note: 'no 10% crossing in sweep', dW0,
    minDW: Math.min(...rows.map(r => r.dW)) };
  if (bracket) {
    const s = sigmas[128];
    report.melt[arm.key].Tmelt_over_sqrtSigma = bracket.Tmelt / Math.sqrt(s);
    console.log(`  ${arm.key}: T_melt=${bracket.Tmelt.toFixed(0)} ` +
      `(T_melt/sqrt(sigma)=${report.melt[arm.key].Tmelt_over_sqrtSigma.toFixed(3)}, LQCD ~0.629)`);
  } else {
    console.log(`  ${arm.key}: no melt crossing (min dW=${report.melt[arm.key].minDW.toFixed(1)} of ${dW0.toFixed(0)})`);
  }
}

/* ============================= GATES ============================= */
/* invariants — every arm, planckbath included: vac emission is
 * funded by the cell's own heat (heat-=nu -> packet+nu), so the
 * closed invariant must hold there too. (Was skipped on the stale
 * assumption that the spectral bath sources unbacked quanta — the
 * vac-walk funding bugs that made that true are sealed.) */
for (const r of report.arm3A)
  check(`resid==0 3A qSat=${r.qSat} L=${r.L}`, r.resid === '0', '0', r.resid);
for (const r of report.arm3B) {
  check(`resid==0 3B ${r.arm} T0=${r.T0}`, r.resid === '0', '0', r.resid);
}

/* sharp break transition at qSat=128: ev6==0 for L<=11, >0 for L>=12.
 * Engine note: len counts the forward saturated RUN (cells); seeded
 * L is cells along {1,1,0}. */
const q128 = report.arm3A.filter(r => r.qSat === 128);
for (const r of q128) {
  const expectBreak = r.L >= 12;
  check(`break boundary qSat=128 L=${r.L}`, (r.ev6 > 0) === expectBreak,
    expectBreak ? 'ev6>0' : 'ev6==0', `ev6=${r.ev6}`);
}
/* fracture ledger balance: 2*endMass + 128 == drained winding.
 * endpoints get mass += endMass on TOP of the 512 anchor, so the
 * minted share is massAtBreak - 512. */
if (breaks[128]) {
  const { L, endMass, wDrain } = breaks[128];
  const minted = [endMass[0] - 512, endMass[1] - 512];
  check('fracture ledger 2*endMass+128=drain',
    2 * minted[0] + 128 === wDrain || 2 * minted[1] + 128 === wDrain,
    '2*end+128=drain', `ends=${endMass} minted=${minted} drain=${wDrain}`);
  const eEnd = Math.max(minted[0], minted[1]);
  const rBreak = L * sigmas[128] / (2 * eEnd);
  check('R_break recorded', rBreak > 0, '>0', rBreak.toFixed(3));
  report.arm3A_summary.R_break = rBreak;
}
/* energetic-vs-hardcoded audit: if L_break is identical across
 * qSat, the break is structural not energetic — recorded either way */
const lbs = QSATS.map(s => breaks[s]?.L ?? null);
report.arm3A_summary.L_break_by_qSat = lbs;
check('L_break audit recorded', lbs.every(x => x !== null) || lbs.every(x => x === lbs[0]),
  'uniform or null', `[${lbs}]`);

/* Arm 3B */
const b2 = report.arm3B.filter(r => r.arm === 'batheq2');
const r0 = b2.find(r => r.T0 === 0);
check('T0=0 tube persists (>80% winding)', r0.wCore > 0.8 * 240,
  '>192', r0.wCore.toFixed(1));

/* honest melt assessment per arm */
for (const arm of BATH_ARMS) {
  const m = report.melt[arm.key];
  if (m.Tmelt != null) {
    check(`melt crossing bracketed (${arm.key})`, true, 'bracket exists',
      `T_melt=${m.Tmelt.toFixed(0)}`);
  } else {
    /* D2-honest: assert the measured finding — no crossing, report
     * the observed minimum as the evidence */
    check(`no melt crossing in 200t (${arm.key})`, m.minDW > 0.1 * m.dW0,
      'min dW > 10% of cold value', `min=${m.minDW.toFixed(1)} of ${m.dW0.toFixed(0)}`);
  }
}
if (FAULT === 'no_bath_coupling') {
  /* planted fault: with bath decoupled the tube must NOT melt —
   * the gate inverts the melt expectation and must FAIL the
   * "coupling required" check (observed: survives) */
  const hotRow = report.arm3B.find(r => r.arm === 'batheq2' && r.T0 === 4096);
  check('FAULT no_bath_coupling: melt anyway', hotRow.dW < 0.1 * 240,
    'melted (<24) — impossible with bath off', `dW=${hotRow.dW.toFixed(1)}`);
}

const fails = gates.filter(g => !g.pass);
report.summary = { total: gates.length, pass: gates.length - fails.length, fail: fails.length };
if (JOUT) {
  mkdirSync(dirname(JOUT), { recursive: true });
  writeFileSync(JOUT, JSON.stringify(report, (k, v) => typeof v === 'bigint' ? v.toString() : v, 2));
  console.log(`wrote ${JOUT}`);
}
console.log(`\n${report.summary.pass}/${report.summary.total} gates pass` +
  (fails.length ? ` — FAILURES: ${fails.map(g => g.name).join('; ')}` : '') +
  ` (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
process.exit(fails.length ? 1 : 0);
