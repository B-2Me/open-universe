// cherenkov-wake.mjs — Campaign-7 pre-baseline Experiment 2.
// Single-odd-cell Cherenkov threshold: a lone charged carrier (which
// cannot shear) driven past the qMaxwell light cone.
//
//   Arm A: maxwell = 0x10 | push_sh  -> 2-substep Yee, c_EM = 1.0
//   Arm B: maxwell = 0x210 | push_sh -> 3-substep Yee, c_EM = 1.5
//          (strictly subluminal control — v_max = sqrt(2) = 1.414)
//   Arm C: identical kinematics, charge = 0 (neutral control)
//
// Kinematics: hop probability pr = min(1, p3/m) per tick along the
// dominant pair ({1,1,0}, edgeLen sqrt2) -> v_phys = sqrt2*min(1,p3/m).
// mass m = 200, so v crosses c_EM = 1.0 at p3 ~= 141 and saturates
// at v = 1.414 for p3 >= 200. Sweep p3 in
//   {60, 100, 130, 150, 170, 200, 260, 400} x N_SEEDS qseed values.
//
// Carrier = one odd site (x+y+z odd) with mass=200, charge=8,
// momentum[3]=p3, Coulomb dressed by maxwell_dress_charge (divE==0
// at t=0). T = 40 ticks on 64^3 wrap=7 (max drift ~56 cells, stays
// clear of self-wrap; carrier tracked by a 3^3 max-mass rescan each
// tick — cheap, wrap-aware).
//
// Observables: mean speed vs the free-flight law; dH_EM =
// H_EM(T)-H_EM(0); U_B/U_E; behind/ahead wake-energy asymmetry along
// v-hat; Dp3 = p3(T)-p3(0) (radiative drag under push_sh=10);
// ev91/ev92 Lorentz impulse counters; resid==0 and div_err==0.
//
//   node script/cascade/cherenkov-wake.mjs [--json=path]
//         [--fault=zero_charge] [--p3=...] [--seeds=...] [--ticks=40]
//
// Gates run to completion (D2); exit 0 iff all pass. The
// --fault=zero_charge control must fail the superluminal-radiation
// gate and exit 1.

import { loadM26, initM26, ev } from '../lib/m26.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const arg = (k, d) => {
  const m = process.argv.find(a => a === `--${k}` || a.startsWith(`--${k}=`));
  return m ? (m.includes('=') ? m.split('=')[1] : true) : d;
};
const FAULT = arg('fault', null);
const JOUT = arg('json', `results/pre-c7/cherenkov-wake.json`);
const T = +arg('ticks', 40);
const MASS = 200, CHARGE = 8;
/* p3=0 rows give the string-relaxation baseline dH(0) per arm —
 * the motion-driven radiation is dH(p3)-dH(0); without it the
 * Dirac-string transient swamps the Cherenkov signal */
const P3S = String(arg('p3', '0,60,100,130,150,170,200,260,400')).split(',').map(Number);
const SEEDS = String(arg('seeds', '1,2,3,4,5,6,7,8')).split(',').map(Number);
const PUSH = +arg('push', 10);

const q = await loadM26();
const WQ = 1n << 20n;
const set = (n, v) => { const f = q[`_moore26_${n}_set`]; if (f) f(v); };
const W = 64, H = 64, D = 64;
const EV90 = 91, EV92 = 92, EV93 = 93;

const gates = [];
const check = (name, pass, expected, observed) => {
  gates.push({ name, pass: !!pass, expected: String(expected), observed: String(observed) });
  console.log(`  [${pass ? 'PASS' : 'FAIL'}] ${name}  expected=${expected}  observed=${observed}`);
};

/* qExport[0..2] are energy (packet nu, mass flight, heat); [3] is
 * exited |charge| — deliberately NOT in the invariant */
const exports3 = () => {
  let e = 0n;
  for (let i = 0; i < 3; i++) e += BigInt(q._moore26_export_get(i));
  return e;
};
const inv = () => BigInt(q._moore26_maxwell_H_get())
  + BigInt(q._moore26_wave_rem_get())
  + WQ * (BigInt(q._moore26_ledger_get()) + exports3());
const divB = () => BigInt(q._moore26_maxwell_div_err_get(0));
const divE = () => BigInt(q._moore26_maxwell_div_err_get(1));

function pinBase() {
  for (const [n, v] of [
    ['energy_mass', 0], ['frame_gate', 1], ['mode_ledger', 1],
    ['rung_shift', 1], ['catch_recoil', 1], ['reflect', 255],
    ['incip_ttl', 200], ['vac_flight', 1], ['evap_shift', 0],
    ['res_emit', 1], ['vac_rate', 0], ['openbox', 0], ['wrap', 7],
    ['rest_decay', 0], ['embath', 0], ['wave_press', 0],
    ['vac_wave', 0], ['vac_pol', 0], ['wave_guide', 0], ['maxwell', 0],
    ['momentum', 255], ['bond_share', 0], ['vol_route', 1],
    ['recoil_law', 0], ['skeleton_shift', 3], ['absorb', 0],
    ['batheq', 0], ['heat_flow', 0], ['mutfric', 0], ['sat', 128],
    ['visc', 0], ['stall_load', 0], ['carve_load', 0], ['wall_stall', 0],
    ['wellpush', 0], ['elecpush', 0], ['launch_mode', 0],
  ]) set(n, v);
}

const w3 = (v, M) => v & M;
/* the carrier is the max-mass odd cell in the tracked neighborhood */
function findCarrier(cx, cy, cz) {
  let bx = cx, by = cy, bz = cz, bm = -1;
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = w3(cx + dx, W - 1), y = w3(cy + dy, H - 1), z = w3(cz + dz, D - 1);
    if (((x + y + z) & 1) === 0) continue;
    const m = q._moore26_mass_get(x, y, z);
    if (m > bm) { bm = m; bx = x; by = y; bz = z; }
  }
  return [bx, by, bz, bm];
}

/* wrap-aware displacement on the torus — x/y/z wrap, so a raw a-b
 * flips sign whenever the carrier crosses a seam */
const du = (a, b, M) => { let d = a - b; if (d > M / 2) d -= M; if (d < -M / 2) d += M; return d; };

/* EM energy split + wake asymmetry on a stride-2 sublattice
 * (field is smooth; ~8x cheaper than a full scan) */
function fieldScan(vx, vy, vz, cHat) {
  let ue = 0, ub = 0, ahead = 0, behind = 0;
  for (let z = 0; z < D; z += 2) for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) {
    let e2 = 0, b2 = 0;
    for (let a = 0; a < 3; a++) {
      const E = q._moore26_maxwell_E_get(x, y, z, a);
      const B = q._moore26_maxwell_B_get(x, y, z, a);
      e2 += E * E; b2 += B * B;
    }
    ue += e2; ub += b2;
    /* wrap-aware displacement along v-hat */
    const dxw = du(x, vx, W), dyw = du(y, vy, H), dzw = du(z, vz, D);
    const s = dxw * cHat[0] + dyw * cHat[1] + dzw * cHat[2];
    if (s > 0) ahead += e2 + b2; else if (s < 0) behind += e2 + b2;
  }
  return { ue, ub, ahead, behind };
}

function runCarrier(arm, p3, seed) {
  initM26(q, W, H, D);
  pinBase();
  set('energy_mass', arm.em ?? 0);
  set('maxwell', arm.mx);
  q._moore26_qseed_set(seed);

  /* single odd carrier — (9,8,8): 25 odd, far from the +x,+y rim */
  const charge = (FAULT === 'zero_charge' && arm.key === 'A') ? 0 : arm.charge;
  let [cx, cy, cz] = [9, 8, 8];
  q._moore26_mass_set(cx, cy, cz, MASS);
  if (charge) q._moore26_charge_set(cx, cy, cz, charge);
  q._moore26_momentum_at_set(cx, cy, cz, 3, p3);      /* pair 3 = {1,1,0} */
  if (charge) q._moore26_maxwell_dress_charge(cx, cy, cz, charge);

  const I0 = inv();
  const dB0 = divB(), dE0 = divE();
  const ev91_0 = BigInt(ev(q, EV90)), ev92_0 = BigInt(ev(q, EV92)),
        ev93_0 = BigInt(ev(q, EV93));
  const H0 = BigInt(q._moore26_maxwell_H_get());

  const pos = [[cx, cy, cz]];
  for (let t = 0; t < T; t++) {
    q._moore26_tick();
    [cx, cy, cz] = findCarrier(cx, cy, cz);
    pos.push([cx, cy, cz]);
  }
  /* wrap-aware displacement along {1,1,0}: net hops n -> (n,n,0) */
  let hops = 0;
  for (let t = 1; t < pos.length; t++) {
    const dx = du(pos[t][0], pos[t - 1][0], W), dy = du(pos[t][1], pos[t - 1][1], H);
    if (dx === 1 && dy === 1) hops++;          /* +{1,1,0} hop */
    else if (dx === -1 && dy === -1) hops--;   /* backward hop */
  }
  const vMean = Math.SQRT2 * hops / T;
  const p3T = q._moore26_momentum_at_get(cx, cy, cz, 3);
  const dP = p3T - p3;
  const H1 = BigInt(q._moore26_maxwell_H_get());
  const fs = fieldScan(cx, cy, cz, [Math.SQRT1_2, Math.SQRT1_2, 0]);
  const resid = inv() - I0;

  return {
    arm: arm.key, p3, seed, vMean, hops,
    dH_EM: (H1 - H0).toString(),
    dP3: dP, p3T,
    uB_uE: fs.ue ? fs.ub / fs.ue : null,
    wakeBA: fs.ahead ? fs.behind / fs.ahead : null,
    resid: resid.toString(),
    divB: [dB0.toString(), divB().toString()],
    divE: [dE0.toString(), divE().toString()],
    ev91: (BigInt(ev(q, EV90)) - ev91_0).toString(),
    ev92: (BigInt(ev(q, EV92)) - ev92_0).toString(),
    ev93: (BigInt(ev(q, EV93)) - ev93_0).toString(),
  };
}

/* ============================= RUN ============================= */
const t0 = Date.now();
const report = { gitrev: q.ccall('moore26_gitrev', 'string', [], []),
  fault: FAULT || null, mass: MASS, charge: CHARGE, push_sh: PUSH,
  cEM: { A: 1.0, B: 1.5 }, ticks: T, rows: [], gates };

const ARM_ALL = [
  { key: 'A', mx: 0x10 | PUSH, charge: CHARGE, em: 0 },
  { key: 'A0', mx: 0x10, charge: CHARGE, em: 0 },   /* push_sh=0: unscreened
     back-reaction probe — records whether the Lorentz kick can fire at all */
  { key: 'B', mx: 0x210 | PUSH, charge: CHARGE, em: 0 },
  { key: 'C', mx: 0x10 | PUSH, charge: 0, em: 0 },
  { key: 'A1', mx: 0x10 | PUSH, charge: CHARGE, em: 1 },  /* parity row */
];
const ARM_FILTER = arg('arms', null);
const ARMS = ARM_FILTER
  ? ARM_ALL.filter(a => String(ARM_FILTER).split(',').includes(a.key))
  : ARM_ALL;
/* --merge=f1,f2,...: skip all runs, load row tables from shard
 * JSONs, evaluate gates over the merged table. Lets the sweep be
 * sharded by --arms/--p3/--seeds across parallel processes. */
const MERGE = arg('merge', null);

if (MERGE) {
  const { readFileSync } = await import('node:fs');
  for (const f of String(MERGE).split(',')) {
    const j = JSON.parse(readFileSync(f, 'utf8'));
    report.rows.push(...j.rows);
  }
  console.log(`merged ${report.rows.length} rows from ${String(MERGE).split(',').length} shards`);
} else for (const arm of ARMS) {
  /* probe arms run reduced grids — A0 only needs the p3=0
   * baseline plus superluminal drag probes; A1 is an
   * informational energy_mass parity row */
  const armP3 = arm.key === 'A0' ? [0, 260, 400]
    : arm.key === 'A1' ? [60, 150, 260, 400] : P3S;
  const armSeeds = (arm.key === 'A0' || arm.key === 'A1')
    ? SEEDS.slice(0, 4) : SEEDS;
  for (const p3 of armP3) {
    let sv = 0, sdh = 0n, sdp = 0, n = 0, sba = 0;
    let maxR = 0n, maxDivB = 0n, maxDivE = 0n;
    const rows = [];
    let ev91 = 0n, ev92 = 0n, ev93 = 0n;
    for (const seed of armSeeds) {
      const r = runCarrier(arm, p3, seed);
      rows.push(r);
      sv += r.vMean; sdh += BigInt(r.dH_EM); sdp += r.dP3;
      if (r.wakeBA != null) sba += r.wakeBA;
      ev91 += BigInt(r.ev91); ev92 += BigInt(r.ev92);
      ev93 += BigInt(r.ev93 ?? 0);
      const ar = r.resid.startsWith('-') ? -BigInt(r.resid) : BigInt(r.resid);
      if (ar > maxR) maxR = ar;
      for (const s of r.divB) { const v = BigInt(s); if (v > maxDivB) maxDivB = v; }
      for (const s of r.divE) { const v = BigInt(s); if (v > maxDivE) maxDivE = v; }
      n++;
    }
    const vPhys = Math.SQRT2 * Math.min(1, p3 / MASS);
    const row = {
      arm: arm.key, p3, seeds: n,
      vMean: sv / n, vPhys,
      dH_EM_mean: (sdh / BigInt(n)).toString(),
      dP3_mean: sdp / n,
      wakeBA_mean: sba / n,
      maxResid: maxR.toString(), maxDivB: maxDivB.toString(), maxDivE: maxDivE.toString(),
      ev91: ev91.toString(), ev92: ev92.toString(), ev93: ev93.toString(),
    };
    report.rows.push(row);
    console.log(`arm${arm.key} p3=${p3} v=${row.vMean.toFixed(3)} (free ${vPhys.toFixed(3)}) ` +
      `dH_EM=${row.dH_EM_mean} dP3=${row.dP3_mean.toFixed(1)} wakeB/A=${row.wakeBA_mean.toFixed(2)} ` +
      `ev91/92/93=${row.ev91}/${row.ev92}/${row.ev93}`);
  }
}

/* ============================= GATES ============================= */
/* invariants: every row must be resid==0, div==0 */
for (const r of report.rows) {
  check(`resid==0 arm${r.arm} p3=${r.p3}`, r.maxResid === '0', '0', r.maxResid);
  check(`divB==0 arm${r.arm} p3=${r.p3}`, r.maxDivB === '0', '0', r.maxDivB);
  check(`divE arm${r.arm} p3=${r.p3}`, r.maxDivE === '0', '0', r.maxDivE);
}

/* neutral control: Arm C radiates nothing, keeps momentum, obeys
 * the free-flight law v = sqrt2*min(1,p3/m) within 3% */
const armC = report.rows.filter(r => r.arm === 'C');
for (const r of armC) {
  check(`neutral dH_EM==0 p3=${r.p3}`, r.dH_EM_mean === '0', '0', r.dH_EM_mean);
  check(`neutral dP3==0 p3=${r.p3}`, r.dP3_mean === 0, '0', r.dP3_mean);
  /* v-law: 3% relative match OR statistical consistency with the
   * Bernoulli hop process — hops ~ Bin(T*N, pr), so
   * sigma(v) = sqrt2 * sqrt(pr(1-pr)/(T*N)); 8 seeds makes the
   * sampling noise comparable to the 3% bound at mid-range pr */
  const pr = Math.min(1, r.p3 / MASS);
  const sigV = Math.SQRT2 * Math.sqrt(pr * (1 - pr) / (T * r.seeds));
  const vOK = r.p3 === 0 ? r.vMean === 0
    : Math.abs(r.vMean / r.vPhys - 1) < 0.03 || Math.abs(r.vMean - r.vPhys) < 3 * sigV;
  check(`neutral v-law p3=${r.p3}`, vOK,
    `v=${r.vPhys.toFixed(3)}±3% or 3σ`, `v=${r.vMean.toFixed(3)} sig=${sigV.toFixed(3)}`);
}

/* threshold separation: at v>1.05 (p3=260,400 -> v=1.414) the
 * motion-driven radiation (dH minus the arm's own p3=0 relaxation
 * baseline) in Arm A should exceed Arm B's by >2x, with a trailing
 * wake (>2x behind/ahead energy) */
const h0 = (key) => {
  const r = report.rows.find(x => x.arm === key && x.p3 === 0);
  return r ? Number(r.dH_EM_mean) : 0;
};
for (const p3 of [260, 400]) {
  const A = report.rows.find(r => r.arm === 'A' && r.p3 === p3);
  const B = report.rows.find(r => r.arm === 'B' && r.p3 === p3);
  if (!A || !B) continue;
  const hA = Number(A.dH_EM_mean) - h0('A');
  const hB = Number(B.dH_EM_mean) - h0('B');
  check(`superluminal motion-H ratio p3=${p3}`,
    hB <= 0 ? hA > 0 : hA / hB > 2.0,
    'dH_motion_A/dH_motion_B > 2', `${hA}/${hB} = ${(hB > 0 ? hA / hB : Infinity).toFixed(2)}`);
  check(`trailing wake p3=${p3}`, (A.wakeBA_mean || 0) > 2.0,
    'B/A asymmetry > 2', A.wakeBA_mean.toFixed(2));
}

/* back-reaction sign: push_sh=10 superluminal Arm A must DRAG the
 * carrier (dP3 < 0). If it runs away instead, the gate fails
 * honestly — the JSON still records the observed sign. */
for (const p3 of [260, 400]) {
  const A = report.rows.find(r => r.arm === 'A' && r.p3 === p3);
  if (!A) continue;
  check(`radiative drag p3=${p3}`, A.dP3_mean < 0, 'dP3<0', A.dP3_mean.toFixed(1));
}

/* parity row: energy_mass=1 arm should qualitatively match Arm A on
 * the free-flight law at moderate p (informational — recorded, not
 * gated, since EREST renormalizes m0) */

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
