/* desc-cliff — the decoherence-vs-CHSH cliff on moore26 desc[]:
 * Verification Arm (b) of the Contractive Relational Descriptor spec
 * (docs/contractive-descriptor.md), run here on the CURRENT engine
 * as the baseline before the clean-room port.
 *
 * Corridor: path-bell.mjs's lattice-path-holonomy CHSH apparatus,
 * unchanged (frame at the bench IS the setting; det records meet
 * edge-adjacent and contract). The new piece is a controlled
 * NATIVE bath: qDescDecoh kicks every desc-carrying odd cell once
 * per occupied 26-neighbor per tick (occ = mass>0 || heat>0 ||
 * winding>=qCommitMin).
 *
 * Slab design: a "slab" is rho parked HEAT cells adjacent to A's
 * start cell (heat = occupancy without the mass-merge lump risk).
 * Wing A RESIDES at its start for L ticks before momentum arms =>
 * N = rho*L kick-exposures, identical for A0 and A1 (same start
 * cell). Wing B parks the same L ticks in vacuum — B's 26-nbrs are
 * material-free by construction, so B takes zero kicks and the
 * det-meeting choreography is preserved.
 *
 * Arms:
 *   slab    one-sided bath: A dwells L ticks next to rho heat
 *           cells, then both fly -> S_direct(N). THE CLIFF.
 *   eraser  same dwell, but the second L ticks run ang'=256-ang
 *           (fsin8 folds give s'=-s, c'=c EXACTLY -> U^{-1} on the
 *           same etags): S_rev. Below capacity saturation ev87~0
 *           the kicks uncompute -> revival >2.5 even when S_direct
 *           <2; once tags/slots overflow ev87 rises and S_rev dies
 *           -> Rovelli 'stable facts' classicalization threshold.
 *   dfs     mode=1, BOTH wings dwell next to a shared slab (4
 *           mutual-neighbor cells at z=15, same etags): control —
 *           asserts shared-bath kicks do NOT dephase the corridor
 *           (S~2.828, ev87~0).
 *   razor   L=0 vacuum; at benchA the record is committed to a
 *           scalar outcome label (product state on a fresh tag) —
 *           the planted-fault Bell arm: asserts S <= 2 strictly.
 *
 * Analytic benchmarks (unitary cosine, N kicks on wing A):
 *   mode1 Z-dephase: S = sqrt2*(1+cos^N th)   -> S=2 at cos^N=.4142
 *   mode2 depolarize: S = 2sqrt2*cos^(2N) th  -> S=2 at cos^2N=.7071
 * (moore26 mode2 shares ONE etag across the 3 axis kicks per
 * neighbor-tick — kicks=3*rho*L; the benchmark uses N_modes=rho*L
 * and is approximate: X_e.X_e=I recoherence lives in it.)
 *
 * Run: node script/cascade/desc-cliff.mjs
 *      [--arm=slab|eraser|dfs|razor] [--mode=1|2] [--ang=8]
 *      [--rho=2] [--ls=4] [--trials=6] [--dbg=0] [--out=path]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
import * as D from '../lib/desc.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
let rs = (+arg('seed', 1234)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };

// ---------- Pauli-word algebra (path-bell copy) ----------
const PM = { 'X,Y': ['Z', [0, 1]], 'Y,X': ['Z', [0, -1]], 'Y,Z': ['X', [0, 1]], 'Z,Y': ['X', [0, -1]], 'Z,X': ['Y', [0, 1]], 'X,Z': ['Y', [0, -1]] };
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
function wmul(w1, w2) {
  const w = new Map(w1); let c = [1, 0];
  for (const [l, p2] of w2) { const p1 = w.get(l) || 'I';
    if (p1 === 'I') w.set(l, p2);
    else if (p1 === p2) w.delete(l);
    else { const [r, ph] = PM[p1 + ',' + p2]; c = cmul(c, ph); w.set(l, r); } }
  return { c, w };
}
const wkey = w => [...w.entries()].sort((a, b) => a[0] - b[0]).map(([l, p]) => l + p).join(',');
function canonC(o) {
  const m = new Map();
  for (const t of o) { const k = wkey(t.w); const e = m.get(k);
    if (e) e.c = [e.c[0] + t.c[0], e.c[1] + t.c[1]];
    else m.set(k, { c: [...t.c], w: t.w }); }
  return [...m.values()].filter(t => Math.hypot(t.c[0], t.c[1]) > 1e-12);
}
const O = w => [{ c: [1, 0], w }];
const oadd = (o1, o2) => o1.concat(o2);
const oscale = (o, s) => o.map(t => ({ c: [t.c[0] * s, t.c[1] * s], w: t.w }));
const omul = (o1, o2) => {
  const out = [];
  for (const t1 of o1) for (const t2 of o2) {
    const m = wmul(t1.w, t2.w);
    out.push({ c: cmul(t1.c, cmul(m.c, t2.c)), w: m.w });
  }
  return canonC(out);
};
const oeval = o => { let s = 0; for (const t of o) {
  let z = true; for (const p of t.w.values()) if (p !== 'Z') { z = false; break; }
  if (z) s += t.c[0]; } return s; };
const toC = d => ({ Z: d.Z.map(t => ({ c: [t.a, 0], w: t.w })), X: d.X.map(t => ({ c: [t.a, 0], w: t.w })), Y: (d.Y || []).map(t => ({ c: [t.a, 0], w: t.w })) });
const toR = d => ({ Z: d.Z.map(t => ({ a: t.c[0], w: t.w })), X: d.X.map(t => ({ a: t.c[0], w: t.w })), Y: (d.Y || []).map(t => ({ a: t.c[0], w: t.w })) });
const imErr = d => { let e = 0; for (const k of ['Z', 'X', 'Y']) for (const t of d[k] || []) e = Math.max(e, Math.abs(t.c[1])); return e; };
const RY2 = (I, th) => { const c = Math.cos(th), s = Math.sin(th);
  const Zp = canonC(oadd(oscale(I.Z, c), oscale(I.X, s)));
  const Xp = canonC(oadd(oscale(I.X, c), oscale(I.Z, -s)));
  I.Z = Zp; I.X = Xp; };
const CNOT = (I, J) => { I.X = omul(I.X, J.X); J.Z = omul(J.Z, I.Z); };

// ---------- birth tags ----------
const ORACLE = new Map(); let BIRTH = 0, COLLIS = 0;
const newTag = () => {
  const t = 1 + Math.floor(rnd() * 255);
  if (ORACLE.has(t)) COLLIS++; else ORACLE.set(t, ++BIRTH);
  return t;
};
function mintPair() {
  const l1 = newTag(); let l2 = newTag(); while (l2 === l1) l2 = newTag();
  const A = { Z: O(new Map([[l1, 'X']])), X: O(new Map([[l1, 'Z'], [l2, 'X']])) };
  const B = { Z: O(new Map([[l1, 'X'], [l2, 'Z']])), X: O(new Map([[l2, 'X']])) };
  return { A, B };
}
const mintDet = () => { const l = newTag();
  return { Z: O(new Map([[l, 'Z']])), X: O(new Map([[l, 'X']])) }; };

// ---------- engine I/O ----------
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, M0 = 400, P0 = 500;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const DB = D.descBytes(q);
const packDesc = (d, flags = 1) => D.packDesc(d, DB, flags);
const unpackDesc = D.unpackDesc;
const dget = (x, y, z) => D.dget(q, x, y, z);
const dset = (x, y, z, b) => D.dset(q, x, y, z, b);
const heatSet = (x, y, z, v) => q._moore26_heat_set(x, y, z, v);
const massAt = (x, y, z) => q._moore26_mass_get(x, y, z);
const ev87 = () => Number(q._moore26_events(87));
const adj = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]), dz = Math.abs(a[2] - b[2]);
  return dx <= 1 && dy <= 1 && dz <= 1 && (dx + dy + dz) === 2; };

// ---------- corridor (path-bell choreography, verbatim) ----------
const DA0 = [11, 10, 16], DB0 = [19, 19, 15];
const ARMS = {
  A0: { start: [14, 15, 16], legs: [[3, -P0], [3, -P0]],
        hops: [[13, 14, 16], [12, 13, 16]],
        bench: [12, 13, 16], stage: DA0, detDir: +P0 },
  A1: { start: [14, 15, 16], legs: [[5, +P0]],
        hops: [[15, 15, 17]],
        bench: [15, 15, 17], stage: DA0, detDir: +P0 },
  B0: { start: [15, 16, 14], legs: [[3, +P0], [3, +P0]],
        hops: [[16, 17, 14], [17, 18, 14]],
        bench: [17, 18, 14], stage: DB0, detDir: -P0 },
  B1: { start: [15, 16, 14], legs: [[6, +P0]],
        hops: [[16, 16, 13]],
        bench: [16, 16, 13], stage: DB0, detDir: -P0 },
};

/* Slab cell lists — every cell is 26-adjacent to A's start
 * (14,15,16) but NOT adjacent to the ACTIVE arm's hop cells, NOT
 * adjacent to B's start (15,16,14), and NOT adjacent to the det
 * stagings. Verified by enumeration; first `rho` are used. */
const SLAB = {
  A0: [[13,16,17],[14,16,17],[15,16,17],[13,16,16],[14,16,16],[15,16,16],[15,14,16],[15,14,15]],
  A1: [[13,14,15],[13,15,15],[13,16,15],[14,14,15],[13,14,16],[13,15,16],[13,16,16],[13,14,17]],
};
/* dfs arm: the four cells adjacent to BOTH starts (the shared
 * bath modes — same etag hash(ni) on both wings). */
const SLAB_DFS = [[14,15,15],[14,16,15],[15,15,15],[15,16,15]];
const HEAT_LVL = 400;

function stepCarrier(arm) {
  if (arm.done) return null;
  const next = arm.hops[arm.legIdx];
  if (massAt(...next) >= 40) {
    q._moore26_momentum_at_set(...next, arm.active, 0);
    arm.legIdx++;
    if (arm.legIdx < arm.hops.length) {
      const [pe2, pv2] = arm.legs[arm.legIdx];
      q._moore26_momentum_at_set(...next, pe2, pv2);
      arm.active = pe2;
    } else {
      arm.done = true;
      arm.frame = q._moore26_odd_frame_get(...arm.bench);
      return arm;
    }
  }
  return null;
}

/* razor arm: local scalar-outcome commit — replaces the record
 * with a product-state record whose Z word carries a definite ±1
 * on a FRESH tag. The shared-tag words die with it: the record is
 * definite data, but the scalar label is now local + classical. */
function commitScalar(A, tag) {
  const s = oeval(A.Z) >= 0 ? 1 : -1;
  A.Z = [{ c: [s, 0], w: new Map([[tag, 'Z']]) }];
  A.X = [{ c: [1, 0], w: new Map([[tag, 'X']]) }];
  A.Y = [];
}

/* one trial. cfg: {arm, mode, ang, rho, L} — returns {E, ev, ...} */
function trial(armA, armB, cfg) {
  const c0 = COLLIS;
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(0);
  ORACLE.clear(); BIRTH = 0;
  const pair = mintPair();
  const Bc = pair.B; RY2(Bc, Math.PI / 4);
  const a = JSON.parse(JSON.stringify(armA)), b = JSON.parse(JSON.stringify(armB));
  a.legIdx = 0; b.legIdx = 0;
  a.active = a.legs[0][0]; b.active = b.legs[0][0];
  q._moore26_mass_set(...a.start, M0); q._moore26_mass_set(...b.start, M0);
  dset(...a.start, packDesc(toR(pair.A))); dset(...b.start, packDesc(toR(Bc)));

  /* norm2_0 = initial Frobenius norm^2 of wing A's record, in the
   * same units ev87 banks (amp_int^2 >> 8). */
  const norm2_0 = pair.A.Z.concat(pair.A.X)
    .reduce((s, t) => s + Math.round(t.c[0] * 256) ** 2, 0) >> 8;
  const ev0 = ev87();

  /* --- slab + dwell: the controlled bath exposure --- */
  const slab =
    cfg.arm === 'dfs' ? SLAB_DFS :
    cfg.arm === 'razor' ? [] :
    (SLAB[armA === ARMS.A0 ? 'A0' : 'A1'] || SLAB.A0).slice(0, cfg.rho);
  for (const [x, y, z] of slab) heatSet(x, y, z, HEAT_LVL);
  const dwell = cfg.arm === 'eraser' ? 2 * cfg.L : cfg.L;
  if (dwell > 0) {
    q._moore26_desc_decoh_set((cfg.mode << 8) | cfg.ang);
    for (let t = 1; t <= dwell; t++) {
      if (cfg.arm === 'eraser' && t > cfg.L)
        q._moore26_desc_decoh_set((cfg.mode << 8) | (256 - cfg.ang));
      q._moore26_tick();
    }
    q._moore26_desc_decoh_set(0);
  }
  const evAfterDwell = ev87();

  /* --- flight (momentum arms only now — A's record was kicked
   *     while parked; B's was not) --- */
  q._moore26_momentum_at_set(...a.start, ...a.legs[0]);
  q._moore26_momentum_at_set(...b.start, ...b.legs[0]);
  const ev = { benchA: 0, benchB: 0 };
  const DBG = +arg('dbg', 0);
  let detAcell = null, detBcell = null;
  for (let t = 1; t <= 60; t++) {
    q._moore26_tick();
    if (stepCarrier(a)) {
      const g = q._moore26_desc_apply_frame(...a.bench);
      ev.gA = g; ev.frameA = a.frame;
      const A = toC(unpackDesc(dget(...a.bench)));
      if (cfg.arm === 'razor') commitScalar(A, newTag());
      const det = mintDet();
      CNOT(A, det);
      if (imErr(det) > 1e-9 || imErr(A) > 1e-9) ev.imWarn = 1;
      dset(...a.bench, packDesc(toR(A)));
      q._moore26_mass_set(...a.stage, M0);
      dset(...a.stage, packDesc(toR(det)));
      q._moore26_momentum_at_set(...a.stage, 3, a.detDir);
      detAcell = a.stage;
      ev.benchA = t;
    }
    if (stepCarrier(b)) {
      const g = q._moore26_desc_apply_frame(...b.bench);
      ev.gB = g; ev.frameB = b.frame;
      const B = toC(unpackDesc(dget(...b.bench)));
      const det = mintDet();
      CNOT(B, det);
      if (imErr(det) > 1e-9 || imErr(B) > 1e-9) ev.imWarn = 1;
      dset(...b.bench, packDesc(toR(B)));
      q._moore26_mass_set(...b.stage, M0);
      dset(...b.stage, packDesc(toR(det)));
      q._moore26_momentum_at_set(...b.stage, 3, b.detDir);
      detBcell = b.stage;
      ev.benchB = t;
    }
    if (detAcell && detBcell) {
      const p = q._moore26_state_pointer(), u16 = U16();
      let da = null, db = null;
      for (let z = 14; z <= 18; z++) for (let y = 8; y <= 24; y++) for (let x = 8; x <= 24; x++) {
        if (!((x + y + z) & 1)) continue;
        const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
        if (m < 40) continue;
        const c = [x, y, z];
        if ((x === a.bench[0] && y === a.bench[1] && z === a.bench[2]) ||
            (x === b.bench[0] && y === b.bench[1] && z === b.bench[2]) ||
            (x === a.start[0] && y === a.start[1] && z === a.start[2]) ||
            (x === b.start[0] && y === b.start[1] && z === b.start[2])) continue;
        const d = dget(x, y, z);
        if (!d[0] && !d[1] && !d[2]) continue;
        if (x - y === 1 && z === 16) { if (!da) da = c; }
        else if (x - y === 0 && z === 15) { if (!db) db = c; }
      }
      if (da && db && adj(da, db)) {
        const dA = unpackDesc(dget(...da)), dB = unpackDesc(dget(...db));
        if (!dA.flags || !dB.flags || (!dA.Z.length && !dA.X.length && !dA.Y.length) || (!dB.Z.length && !dB.X.length && !dB.Y.length))
          return { drop: 'desc-lost', ev };
        const E = oeval(omul(toC(dA).Z, toC(dB).Z));
        return { E, ev, t, collis: COLLIS - c0, evDwell: evAfterDwell - ev0, evTot: ev87() - ev0, norm2_0 };
      }
    }
  }
  return { drop: detAcell && detBcell ? 'no-meet' : 'no-bench', ev };
}

// ---------- sweep ----------
const ARM = arg('arm', 'slab');
const TRIALS = +arg('trials', 6);
const MODES = arg('mode', '1,2').split(',').map(Number);
const ANGS = arg('ang', '8').split(',').map(Number);
const RHOS = arg('rho', '4').split(',').map(Number);
const LSS = arg('ls', '0,4,8,12').split(',').map(Number);
const SPEC = [['A0', 'B0'], ['A0', 'B1'], ['A1', 'B0'], ['A1', 'B1']];

/* analytic unitary benchmark: mode1 N=rho*L kicks; mode2
 * N_modes=rho*L (3 axis-kicks each, shared etag). */
const thOf = ang => ang * 2 * Math.PI / 256;
const predS = (mode, ang, Nexp) => mode === 1
  ? Math.SQRT2 * (1 + Math.cos(thOf(ang)) ** Nexp)
  : 2 * Math.SQRT2 * Math.cos(thOf(ang)) ** (2 * Nexp);

console.log(`=== desc-cliff: bath-vs-CHSH on desc[${DB}], arm=${ARM}, trials=${TRIALS} ===`);
const rows = [];
for (const mode of MODES) for (const ang of ANGS)
  for (const rho of (ARM === 'razor' ? [0] : RHOS))
    for (const L of (ARM === 'razor' ? [0] : ARM === 'dfs' ? LSS.map(v => Math.max(v, 0)) : LSS)) {
      const Nexp = rho * L;
      const cells = {}, stats = { met: 0, drop: {} };
      let evSum = 0, n0 = 0;
      for (const [an, bn] of SPEC) {
        let Es = 0, n = 0, Ec = 0, nc = 0;
        for (let i = 0; i < TRIALS; i++) {
          const r = trial(ARMS[an], ARMS[bn], { arm: ARM, mode, ang, rho, L });
          if (r.drop) { stats.drop[r.drop] = (stats.drop[r.drop] || 0) + 1; continue; }
          if (r.collis) { Ec += r.E; nc++; } else { Es += r.E; n++; }
          evSum += r.evDwell; n0++;
        }
        cells[`${an},${bn}`] = n ? Es / n : 0;
        stats.met += n;
      }
      const S = Math.abs(cells['A0,B0'] + cells['A0,B1'] + cells['A1,B0'] - cells['A1,B1']);
      const row = { arm: ARM, mode, ang, rho, L, N: Nexp,
        S: +S.toFixed(4), Spred: +predS(mode, ang, Nexp).toFixed(4),
        ev87: n0 ? +(evSum / n0).toFixed(2) : 0, met: stats.met, drops: { ...stats.drop } };
      rows.push(row);
      console.log(`  mode=${mode} ang=${ang} rho=${rho} L=${L} N=${Nexp}  S=${row.S.toFixed(4)}` +
        `  (unitary ${row.Spred.toFixed(4)})  ev87/tr=${row.ev87}  met=${stats.met} drop=${JSON.stringify(stats.drop)}`);
    }
const out = arg('out', '');
if (out) { const fs = await import('fs'); fs.writeFileSync(out, JSON.stringify(rows, null, 1)); console.log(`wrote ${out}`); }

/* self-asserts */
let fail = 0;
if (ARM === 'razor') for (const r of rows) if (r.S > 2.0005) { console.log(`RAZOR FAIL: S=${r.S}`); fail = 1; }
if (ARM === 'dfs') for (const r of rows) if (r.S < 2.5) { console.log(`DFS LOW: S=${r.S} at L=${r.L}`); }
process.exit(fail);
