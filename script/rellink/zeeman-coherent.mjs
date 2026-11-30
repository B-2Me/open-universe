// zeeman-coherent.mjs — GAUGE_MODE=9: the C^8 branch-shadow record.
// The crossing writes a joint bond|link state psi8 = (P+ psi |0>,
// P- psi |1>); the record decoheres only when the field is consulted
// (next eval, environmental crossing, external flip).  Consultation
// = branch sampling by NORM (Born rule = apparatus measure, no
// formula) + atomic commit of the realized classical state.
// bravais_link_rotate(bi, theta, phi) coherently mixes the branches —
// the waveplate dial of the quantum eraser.
//
// Arms (the F-series):
//   F1 theta=0 regression: deferred collapse (|E|^2=3), conformance
//      repeat via branch-norm masses (same-axis ~1, orthog ~0.5,
//      60deg ~0.75), resid=0.
//   F2 single-wing fringe (polarized input): prep-collapse puts wing
//      A in an n2 eigenstate; conditioned one-point <sigma_n2> sweeps
//      +-cos(phi-delta) with ~unit visibility; unconditioned flat.
//   F3 transport phase: one extra clean hop between write and consult
//      adds exactly pi of relative phase (u6 eigenvalues +-i) — the
//      fringe inverts.
//   F4 singlet two-wing: marginal stays flat (no-signaling cert) while
//      conditioned correlator E(0,0)^2+E(0,8)^2 ~ 1 (maximally
//      entangled conditioned states) vs ~0 for theta=0 products.
//   F5 environmental decoherence: a bystander wing crossing L1
//      resolves the record BEFORE the rotation — fringe dies.
//
//   node script/rellink/zeeman-coherent.mjs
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
const zE = (bi) => B._bravais_bond_get(bi, 4);
const recOn = (bi) => B._bravais_bond_get(bi, 5);
const p0 = (bi) => B._bravais_bond_get(bi, 6) / 1048576;
const p1 = (bi) => B._bravais_bond_get(bi, 7) / 1048576;
const Eab = (bi, a, b) => B._bravais_Eab(bi, a, b);
const rotate = (bi, th, ph) => B._bravais_link_rotate(bi, th, ph);
const ledger = () => [0,1,2,3,4,5].map(i => B._bravais_ledger_get(i));
const S = l => 8*l[0] + l[1] + l[2] + l[3] + l[4] + l[5];

const S2 = 0.70710678;
const AX8 = [0, -S2, S2];            // n(c2) — orthog to c0's (0,S2,S2)
const psiOf = (bi) => [0,1,2,3,4,5,6,7].map(i => B._bravais_bond_psi(bi, i));
// slot-A one-point <sigma_n tensor I> on psi=[re,im]x4
const onepointA = (bi, n) => {
  const p = psiOf(bi);   // psi0=a+b+, psi1=a+b-, psi2=a-b+, psi3=a-b-
  const cx = (a, b) => p[2*a]*p[2*b] + p[2*a+1]*p[2*b+1];       // Re a*b
  const ci = (a, b) => p[2*a]*p[2*b+1] - p[2*a+1]*p[2*b];       // Im a*b
  const sx = 2 * (cx(0, 2) + cx(1, 3));
  const sy = 2 * (ci(0, 2) + ci(1, 3));
  const sz = (p[0]**2 + p[1]**2 + p[2]**2 + p[3]**2)
           - (p[4]**2 + p[5]**2 + p[6]**2 + p[7]**2);
  return n[0]*sx + n[1]*sy + n[2]*sz;
};
const fro2 = (bi) => {
  let f = 0;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    const e = Eab(bi, i, j); f += e * e; }
  return f;
};

const SITES = [];
for (let x = 4; x <= 12; x++) for (let y = 4; y <= 12; y++)
  for (let z = 4; z <= 12; z += 4)
    if (((x + y + z) & 1) === 0) SITES.push([x, y, z]);

const init = (seed) => {
  B._bravais_init(N, N, N, seed);
  B._bravais_gauge_mode(9, 8);
};
const spawn = (x, y, z, keA) => {
  B._bravais_setmass(x, y, z, 32);
  const bi = B._bravais_decay(x, y, z, 0);
  const a = B._bravais_bond_get(bi, 1);
  B._bravais_wset(a, 6, 0); B._bravais_wset(a, 8, keA);
  return { bi, a };
};
const E = [[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
           [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
           [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
const jp = (s, c) => [s[0]+E[c][0], s[1]+E[c][1], s[2]+E[c][2]];
const flip = (s, c) => B._bravais_link_flip(s[0], s[1], s[2], c);

// ---- F1: theta=0 regression --------------------------------------
{
  let fsum = 0, n = 0, resid = 0;
  for (let r = 0; r < 200; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(20000 + r);
    flip([x, y, z], 0);
    const { bi } = spawn(x, y, z, 256);
    const l0 = ledger();
    B._bravais_tick(0);
    resid += S(ledger()) - S(l0);
    if (recOn(bi) === 2) { fsum += fro2(bi); n++; }
  }
  console.log(`F1a deferred: <E^2>=${(fsum / n || 0).toFixed(2)} ` +
    `recOn==2 ${n}/200 (want ~3 — joint record written, psi coherent)`);
  console.log(`    resid=${resid}`);
  // conformance repeat via branch-norm masses — the conditional law
  // without an authored (1+s)/2 anywhere
  for (const [lc, name, want] of [[0, 'same', 1.0], [2, 'orthog', 0.5], [4, '60deg', 0.75]]) {
    let rep = 0, meas = 0;
    for (let r = 0; r < 300; r++) {
      const [x, y, z] = SITES[r % SITES.length];
      init(21000 + r);
      flip([x, y, z], 0);                    // L1
      const j1 = jp([x, y, z], 0);
      flip(j1, lc);                          // L2 on axis lc
      const { bi, a } = spawn(x, y, z, 256);
      B._bravais_tick(0);                    // cross L1, write rec1
      B._bravais_wset(a, 5, lc);             // depart j1 on lc -> L2
      B._bravais_tick(0);                    // consult rec1, write rec2
      const o1 = zE(bi);                     // rec1 realized
      const m0 = p0(bi), m1 = p1(bi);
      if (recOn(bi) === 2 && m0 + m1 > 0) {
        meas++;
        rep += (o1 < 0 ? m0 : m1) / (m0 + m1);   // matching-branch mass
      }
    }
    console.log(`F1 ${name.padEnd(6)}: repeat-mass=${(rep / meas || 0).toFixed(3)} ` +
      `meas=${meas}/300 (want ~${want})`);
  }
}

// ---- F2/F3: single-wing coherent-eraser fringe --------------------
// path: prep(S,c2) -> L1(j1,c0) -> [F3: extra clean c0 hop] ->
// L2(j2 or j3, c2).  Wing A arrives at L1 in an n2 eigenstate (realized
// prep record); the rotated joint record conditions the superposition.
// The F3 hop runs on c0 BEFORE the rotate: u6(GAUGE[0]) has eigenvalues
// +-i directly on the computational branches |+-n0>, so it imparts a
// pure delta += pi relative phase — no Bloch-vector tilting.
// Wing B is parked inertially (ke=0 -> hop_rate==0): left live it hops
// c1 at t=2, mints, and on the t=3 ergodic roll (~1/12) steps back
// across its own fresh defect — resolving rec3 early and clipping ~10%
// of fringe visibility.
// y = <sigma_n2>_A * sign(-zE_rec1) normalizes out the prep branch;
// condition on the rec2 bit realized at the L2 consult.
function fringe(extraHop, phi, T, seed0, bystander) {
  let y0 = 0, y1 = 0, n0 = 0, n1 = 0, unc = 0, nu = 0, resid = 0,
      resolvedN = 0;
  for (let r = 0; r < T; r++) {
    const [x, y, z] = SITES[r % SITES.length];
    init(seed0 + r);
    const j1 = [x + 1, y - 1, z];            // S + e2
    const j2 = [x + 2, y, z];                // j1 + e0
    const j3 = [x + 3, y + 1, z];            // j2 + e0 (F3 hop)
    flip([x, y, z], 2);                      // prep analyzer n2
    flip(j1, 0);                             // L1 analyzer n0
    flip(extraHop ? j3 : j2, 2);             // L2 analyzer n2
    const { bi, a } = spawn(x, y, z, 256);
    B._bravais_wset(B._bravais_bond_get(bi, 2), 8, 0);   // park wing B
    B._bravais_wset(a, 5, 2);
    let l0 = ledger();
    B._bravais_tick(0);                      // cross prep, write rec1
    resid += S(ledger()) - S(l0);
    B._bravais_wset(a, 5, 0);
    l0 = ledger();
    B._bravais_tick(0);                      // consult rec1 -> product;
    resid += S(ledger()) - S(l0);            // write rec2 (joint)
    const sgn = zE(bi) < 0 ? 1 : -1;         // prep branch sign
    if (bystander) {                         // F5: decohering crossing —
      B._bravais_wset(a, 8, 0);              // park wing A; a massless
      const by = B._bravais_seed_walker(j2[0], j2[1], j2[2], 1);
      B._bravais_wset(by, 5, 1);             // unbonded bystander hops
      B._bravais_wset(by, 8, 64);            // across the record link
      l0 = ledger();                         // BACKWARDS (j2 on c1) —
      B._bravais_tick(0);                    // env-scan resolves rec2
      resid += S(ledger()) - S(l0);          // BEFORE the rotation
      resolvedN += (recOn(bi) === 0) ? 1 : 0;
      B._bravais_wset(a, 8, 256);            // restore wing A
    }
    if (extraHop) {                          // F3: clean hop on the
      B._bravais_wset(a, 5, 0);              // record's OWN axis — delta
      l0 = ledger();                         // += pi from u6 = +-i on
      B._bravais_tick(0);                    // |+-n0>, before rotate
      resid += S(ledger()) - S(l0);
    }
    rotate(bi, Math.PI / 2, phi);            // coherent erasure
    B._bravais_wset(a, 5, 2);
    l0 = ledger();
    B._bravais_tick(0);                      // cross L2, consult rec2
    resid += S(ledger()) - S(l0);
    const yy = onepointA(bi, AX8) * sgn;
    const z2 = zE(bi);                       // rec2's realized bit
    unc += yy; nu++;
    if (z2 < 0) { y0 += yy; n0++; } else if (z2 > 0) { y1 += yy; n1++; }
  }
  return { y0: y0 / n0 || 0, y1: y1 / n1 || 0, unc: unc / nu || 0,
           n0, n1, resid, resolvedN };
}
{
  console.log('F2 fringe (polarized input, theta=pi/2):');
  for (const phi of [0, Math.PI/2, Math.PI, 3*Math.PI/2]) {
    const r = fringe(0, phi, 120, 22000 + Math.round(phi * 1000), 0);
    console.log(`  phi=${(phi / Math.PI).toFixed(2)}pi: ` +
      `y|bit0=${r.y0.toFixed(3)} (n=${r.n0})  ` +
      `y|bit1=${r.y1.toFixed(3)} (n=${r.n1})  ` +
      `uncond=${r.unc.toFixed(3)}  resid=${r.resid}`);
  }
}
{
  console.log('F3 transport phase (one extra clean hop):');
  for (const phi of [0, Math.PI/2]) {
    const r = fringe(1, phi, 120, 23000 + Math.round(phi * 1000), 0);
    console.log(`  phi=${(phi / Math.PI).toFixed(2)}pi: ` +
      `y|bit0=${r.y0.toFixed(3)}  y|bit1=${r.y1.toFixed(3)}  ` +
      `(want F2 fringe INVERTED — delta += pi from u6 transport)`);
  }
}

// ---- F4: singlet two-wing coincidence eraser ----------------------
// conditioned state (|+-> + e^{ig}|-+>)/sqrt2 stays maximally
// entangled: single-wing marginal flat (no-signal cert) while the
// correlator norm E(0,0)^2+E(0,8)^2 ~ 1 for every phi — vs ~0 for
// theta=0 product records.
for (const theta of [0, Math.PI / 2]) {
  let q = 0, marg = 0, n = 0;
  for (const phi of [0, Math.PI / 3, 2 * Math.PI / 3]) {
    for (let r = 0; r < 80; r++) {
      const [x, y, z] = SITES[r % SITES.length];
      init(24000 + Math.round(phi * 1000) + r);
      const j1 = [x + 1, y + 1, z];          // S + e0
      flip([x, y, z], 0);                    // L1
      flip(j1, 2);                           // L2 (eval -> consult)
      const { bi, a } = spawn(x, y, z, 256);
      B._bravais_tick(0);                    // write rec1 (singlet)
      rotate(bi, theta, phi);
      B._bravais_wset(a, 5, 2);              // depart j1 on c2 -> L2
      B._bravais_tick(0);                    // consult conditioned
      const e00 = Eab(bi, 0, 0), e08 = Eab(bi, 0, 8);
      q += e00 * e00 + e08 * e08;
      marg += Math.abs(onepointA(bi, AX8));
      n++;
    }
  }
  console.log(`F4 theta=${(theta / Math.PI).toFixed(2)}pi: ` +
    `<E00^2+E08^2>=${(q / n).toFixed(3)} (want ~${theta ? '1.0 — conditioned entangled' : '0 — product records'})  ` +
    `|marginal|=${(marg / n).toFixed(3)} (flat cert)`);
}

// ---- F5: environmental decoherence control ------------------------
// At phi=0 the intact fringe is at |y|=1 (NOT pi/2's zero crossing —
// the earlier version tested a dead zone AND the decay-minted
// bystander never hopped: it resolved nothing).  A massless unbonded
// bystander crosses the record link backwards while wing A is parked;
// recOn must drop to 0 and the conditioned readout must sit flat ~0
// (the early consult collapses psi onto n0, and n0 perp n2).
{
  const r = fringe(0, 0, 120, 25000, 1);
  console.log(`F5 bystander crossing before rotate (phi=0): ` +
    `resolved=${r.resolvedN}/120  ` +
    `y|bit0=${r.y0.toFixed(3)}  y|bit1=${r.y1.toFixed(3)}  ` +
    `uncond=${r.unc.toFixed(3)}  resid=${r.resid}  ` +
    `(want resolved=120, ~0 — fringe dead by inspection)`);
}
console.log('\ndone.');

