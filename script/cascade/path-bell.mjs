/* path-bell — lattice-path-holonomy Bell test on moore26 desc[].
 *
 * The measurement setting is the GEOMETRIC PATH the carrier walks:
 * every complete mass handoff along edge channel c right-multiplies
 * the cell's oddFrame by the channel's 2O gauge element (the
 * pi-rotation about that edge). At the bench the accumulated frame
 * is consumed by moore26_desc_apply_frame, conjugating the
 * descriptor's {Z,X} operator blocks — the observable-pair rotation
 * that RY2(theta) performs continuously, restricted to the 24
 * Clifford rotations the lattice can actually produce.
 *
 * Arm map (verified against 't Hooft eval — all rotations stay
 * inside the real {Z,X} subspace, zero Y terms ever generated):
 *   A0  0°:   pair-3 flight, 2 hops ch7 (g7^2 = -e, central -> id)
 *             newZ = oldZ = {X_l1}                     -> E=+0.7071
 *   A1  90°:  pair-5 flight, 1 hop ch10 (g10=(i+k)/sqrt2: R(Z)=+X)
 *             newZ = oldX = {Z_l1 X_l2}                -> E=+0.7071
 *   B0 +45°:  authored +45 anchor at mint (RY2(pi/4) once — the
 *             half-angle lives in state prep, not the path);
 *             pair-3 flight, 2 hops ch6 -> frame -e -> keeps +45
 *   B1 -45°:  same +45 anchor; pair-6 flight, 1 hop ch12
 *             (g12=(i-k)/sqrt2: R(Z)=-X, R(X)=-Z)
 *             newZ = -oldX = (X_l1Z_l2 - X_l2)/sqrt2   -> E=-0.7071
 *             vs A1. NOTE: the spec's [ch6,ch8] detour gives
 *             g6g8=-k (Z->Z) which under block-conjugation keeps
 *             the +45 anchor — a B0-equivalent arm, not B1. The
 *             -45 rotation needs R(Z)=-X: a pair-6 edge, not xy.
 *             (--arm=b1k runs the spec's literal path to show it.)
 *
 * S = |E(A0,B0)+E(A0,B1)+E(A1,B0)-E(A1,B1)| -> 2sqrt2 = 2.8284
 * (Q2.8 amplitude floor -> 2.8281).
 *
 * Run: node script/cascade/path-bell.mjs [--trials=8] [--dbg=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
import * as D from '../lib/desc.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
let rs = (+arg('seed', 1234)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };


// ---------- Pauli-word algebra (from bell-v5-dh-probes) ----------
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
const IMWARN = { n: 0 };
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
const massAt = (x, y, z) => q._moore26_mass_get(x, y, z);
const adj = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]), dz = Math.abs(a[2] - b[2]);
  return dx <= 1 && dy <= 1 && dz <= 1 && (dx + dy + dz) === 2; };

/* ARM choreography: each carrier gets {start, kick:[pair,dir],
 * waypoints:[cells it must land on, in order], bench (final cell),
 * stage (det mint cell, edge-adjacent to bench), detLane/dDet.
 * The frame at the bench IS the setting. */
/* geometry: Alice's apparatus lives on the z=16/17 planes, Bob's on
 * z=13/14 — carriers must NOT start edge-adjacent (two adjacent
 * massive odd cells form one lump and drift into each other).
 * Detectors ride fixed meeting lanes: detA on (x-y=1, z=16) with +p,
 * detB on (x-y=0, z=15) with -p; the lanes pass edge-adjacent when
 * their s-coordinates cross. Stage cells sit near each bench;
 * bench->stage adjacency is flavor, the CNOT is applied in JS. */
/* det stages are FIXED meeting-lane cells, far from every parked
 * carrier — a stage edge-adjacent to a bench mass merges into a
 * lump and the det never flies. detA: (x-y=1,z=16) rides +p;
 * detB: (x-y=0,z=15) rides -p; lanes adjacency-meet at s-crossing. */
const DA0 = [11, 10, 16], DB0 = [19, 19, 15];
/* legs[i] = [pair, dir] driving hops[i]; the carrier's momentum is
 * re-armed on each landing cell (clearing + re-kicking the same
 * pair is a no-op for straight flights — the hop transfers it) */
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
  /* spec-literal control: Bob's 2-hop xy detour [ch6,ch8] -> frame
   * -k -> conjugation Z->+Z, X->-X — under block-map this PRESERVES
   * the +45 anchor's Z-block (a B0-equivalent arm). Included to
   * show the path assignment, not the mechanism, needed the fix:
   * the -45 rotation needs R(Z)=-X, an xz-plane edge, not xy. */
  B1K: { start: [15, 16, 14], legs: [[3, +P0], [4, +P0]],
         hops: [[16, 17, 14], [17, 16, 14]],
         bench: [17, 16, 14], stage: DB0, detDir: -P0 },
  /* mixed-plane demonstrator for the {X,Y,Z}-closed apply_frame:
   * xy-edge (pair3) then xz-edge (pair5) -> frame = 120-deg body-
   * diagonal element: cyclic X->Y->Z permutation. The old {Z,X}
   * format returned -1 (Y-leak); the new one permutes the term
   * blocks cleanly and returns the element index. Its E is a
   * DIFFERENT measurement setting by construction (the frame IS
   * the setting) — the arm is a frame-integrity probe, not a CHSH
   * setting. */
  B2: { start: [15, 16, 14], legs: [[3, +P0], [5, +P0]],
        hops: [[16, 17, 14], [17, 17, 15]],
        bench: [17, 17, 15], stage: DB0, detDir: -P0 },
  /* xy-edge (pair3) then yz-edge (pair8) — frame = g32 (120-deg
   * about a body diagonal): conjugates Z->-X — the SAME effective
   * setting as B1's xz-edge frame (E flips only under A1) — while
   * X->-Y: the {Z,X} format Y-leaked (-1) on this exact
   * conjugation; the {X,Y,Z} format applies it cleanly. This is
   * the spec's "xy or yz edge arm": a real CHSH setting on a path
   * the old codec refused. */
  B3: { start: [15, 16, 14], legs: [[3, +P0], [8, +P0]],
        hops: [[16, 17, 14], [16, 18, 13]],
        bench: [16, 18, 13], stage: DB0, detDir: -P0 },
};

/* fly a carrier through its leg plan; returns bench info when the
 * carrier is parked at the bench cell, else null (still flying).
 * arm.active tracks the momentum pair currently driving it. */
function stepCarrier(arm, t) {
  if (arm.done) return null;   /* done stays done — the bench fires once */
  const next = arm.hops[arm.legIdx];
  if (massAt(...next) >= 40) {
    /* waypoint landed — clear this leg's pair, arm the next leg */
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

/* one trial: Alice arm + Bob arm -> {E, ev} or {drop} */
function trial(armA, armB) {
  const c0 = COLLIS;
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(0);
  if (PRESET) {   /* unified-audit dials — the A+B live/death boundary
    * test: restDecay drains desc-bearing parked mass, qVacWave opens
    * the vacuum wave sector on the same engine */
    for (const [s, v] of [
      ['energy_mass_set', 1], ['skeleton_shift_set', 3],
      ['vac_pol_set', 3], ['embath_set', 200],
      ['wave_press_set', 16], ['frame_gate_set', 1],
      ['mode_ledger_set', 1], ['rung_shift_set', 1],
      ['catch_recoil_set', 1], ['rest_decay_set', 4],
      ['reflect_set', 255], ['incip_ttl_set', 200]])
      q[`_moore26_${s}`](v);
    q._moore26_vac_wave_set(+arg('vwall', 16));
  }
  ORACLE.clear(); BIRTH = 0;
  const pair = mintPair();
  /* Bob's +45 anchor is AUTHORED STATE PREP — RY2(pi/4) applied once
   * at mint (the half-angle cannot be a lattice Clifford; the path
   * supplies only the sign-selecting rotation between B0 and B1). */
  /* pair.B is already {c:[r,i]} form — RY2 mutates it in place
   * (fresh mint per trial, no copy needed) */
  const Bc = pair.B; RY2(Bc, Math.PI / 4);
  const a = JSON.parse(JSON.stringify(armA)), b = JSON.parse(JSON.stringify(armB));
  a.legIdx = 0; b.legIdx = 0;
  a.active = a.legs[0][0]; b.active = b.legs[0][0];
  q._moore26_mass_set(...a.start, M0); q._moore26_mass_set(...b.start, M0);
  const pb = packDesc(toR(Bc));
  if (+arg('dbg', 0)) console.log(`    mintB packed: nxyz=${pb[0]},${pb[1]},${pb[2]} dict=${pb[8]},${pb[9]} slots=${[...pb.slice(24,36)].map(x=>x.toString(16).padStart(2,'0')).join('')}`);
  dset(...a.start, packDesc(toR(pair.A))); dset(...b.start, pb);
  if (+arg('dbg', 0)) { const r0 = dget(...b.start); console.log(`    mintB readback: nxyz=${r0[0]},${r0[1]},${r0[2]} dict=${r0[8]},${r0[9]}`); }
  q._moore26_momentum_at_set(...a.start, ...a.legs[0]);
  q._moore26_momentum_at_set(...b.start, ...b.legs[0]);
  const ev = {};
  const DBG = +arg('dbg', 0);
  let detAcell = null, detBcell = null;
  for (let t = 1; t <= 60; t++) {
    q._moore26_tick();
    /* carrier legs */
    if (stepCarrier(a, t)) {
      /* frame consumed natively — conjugates desc by oddFrame */
      const g = q._moore26_desc_apply_frame(...a.bench);
      ev.gA = g; ev.frameA = a.frame;
      const A = toC(unpackDesc(dget(...a.bench)));
      if (DBG) console.log('    benchA Z:', A.Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
      const det = mintDet();
      CNOT(A, det);
      if (DBG) console.log('    detA Z:', det.Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
      if (imErr(det) > 1e-9 || imErr(A) > 1e-9) ev.imWarn = 1;
      dset(...a.bench, packDesc(toR(A)));
      q._moore26_mass_set(...a.stage, M0);
      dset(...a.stage, packDesc(toR(det)));
      q._moore26_momentum_at_set(...a.stage, 3, a.detDir);
      detAcell = a.stage;
      ev.benchA = t;
    }
    if (stepCarrier(b, t)) {
      if (DBG) { const r = dget(...b.bench); console.log(`    preB nxyz=${r[0]},${r[1]},${r[2]} dict=${r[8]},${r[9]} slots=${[...r.slice(24,36)].map(x=>x.toString(16).padStart(2,'0')).join('')}`); }
      const g = q._moore26_desc_apply_frame(...b.bench);
      ev.gB = g; ev.frameB = b.frame;
      if (DBG) { const r = dget(...b.bench); console.log(`    postB nxyz=${r[0]},${r[1]},${r[2]} slots=${[...r.slice(24,36)].map(x=>x.toString(16).padStart(2,'0')).join('')}`); }
      const B = toC(unpackDesc(dget(...b.bench)));
      if (DBG) console.log('    benchB Z:', B.Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
      const det = mintDet();
      CNOT(B, det);
      if (DBG) console.log('    detB Z:', det.Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
      if (imErr(det) > 1e-9 || imErr(B) > 1e-9) ev.imWarn = 1;
      dset(...b.bench, packDesc(toR(B)));
      q._moore26_mass_set(...b.stage, M0);
      dset(...b.stage, packDesc(toR(det)));
      q._moore26_momentum_at_set(...b.stage, 3, b.detDir);
      detBcell = b.stage;
      ev.benchB = t;
    }
    /* det meeting: the two det records ride pair-3 in opposite
     * directions; first edge-adjacency -> readout */
    if (detAcell && detBcell) {
      /* track det cells by scanning their lanes for the moving
       * mass records (the staged carriers stay parked at bench) */
      const p = q._moore26_state_pointer(), u16 = U16();
      let da = null, db = null;
      for (let z = 14; z <= 18; z++) for (let y = 8; y <= 24; y++) for (let x = 8; x <= 24; x++) {
        if (!((x + y + z) & 1)) continue;
        const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
        if (m < 40) continue;
        const c = [x, y, z];
        /* exclude the parked bench carriers themselves */
        if ((x === a.bench[0] && y === a.bench[1] && z === a.bench[2]) ||
            (x === b.bench[0] && y === b.bench[1] && z === b.bench[2]) ||
            (x === a.start[0] && y === a.start[1] && z === a.start[2]) ||
            (x === b.start[0] && y === b.start[1] && z === b.start[2])) continue;
        /* det records carry nonzero desc — distinguish from stray */
        const d = dget(x, y, z);
        if (!d[0] && !d[1] && !d[2]) continue;   /* nx|ny|nz all empty */
        /* strict lane classification: detA rides (x-y=1,z=16),
         * detB rides (x-y=0,z=15) — nothing else counts */
        if (x - y === 1 && z === 16) { if (!da) da = c; }
        else if (x - y === 0 && z === 15) { if (!db) db = c; }
      }
      if (DBG) console.log(`  t=${t} da=${da} db=${db} frameA=${ev.frameA} frameB=${ev.frameB}` +
        (detAcell ? ` p3da=${q._moore26_momentum_at_get(detAcell[0], detAcell[1], detAcell[2], 3)}` : '') +
        (detBcell ? ` p3db=${q._moore26_momentum_at_get(detBcell[0], detBcell[1], detBcell[2], 3)}` : ''));
      if (da && db && adj(da, db)) {
        const dA = unpackDesc(dget(...da)), dB = unpackDesc(dget(...db));
        if (!dA.flags || !dB.flags || (!dA.Z.length && !dA.X.length && !dA.Y.length) || (!dB.Z.length && !dB.X.length && !dB.Y.length))
          return { drop: 'desc-lost', ev };
        if (DBG) {
          console.log('    meet dA.Z:', toC(dA).Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
          console.log('    meet dB.Z:', toC(dB).Z.map(t => `${t.c[0].toFixed(3)}*{${wkey(t.w)}}`).join(' + '));
        }
        const E = oeval(omul(toC(dA).Z, toC(dB).Z));
        return { E, ev, t, metAt: [da, db], collis: COLLIS - c0 };
      }
    }
  }
  return { drop: detAcell && detBcell ? 'no-meet' : 'no-bench', ev };
}

// ---------- settings ----------
const TRIALS = +arg('trials', 8);
const PRESET = +arg('preset', 0);   /* 1: unified-audit dial set (+ --vwall) */
const SPEC = arg('arm', '') === 'b1k'
  ? [['A0', 'B0'], ['A0', 'B1K'], ['A1', 'B0'], ['A1', 'B1K']]
  : arg('arm', '') === 'mix'
  ? [['A0', 'B2'], ['A1', 'B2']]
  : arg('arm', '') === 'xyp'
  ? [['A0', 'B0'], ['A0', 'B3'], ['A1', 'B0'], ['A1', 'B3']]
  : [['A0', 'B0'], ['A0', 'B1'], ['A1', 'B0'], ['A1', 'B1']];
console.log(`=== path-bell: lattice-path holonomy on desc[${DB}], trials=${TRIALS}, spec=${arg('arm', 'canon')} ===`);
const cells = {}, stats = { met: 0, drop: {} };
for (const [an, bn] of SPEC) {
  let Es = 0, n = 0, Ec = 0, nc = 0, list = [];
  for (let i = 0; i < TRIALS; i++) {
    const r = trial(ARMS[an], ARMS[bn]);
    if (r.drop) { stats.drop[r.drop] = (stats.drop[r.drop] || 0) + 1;
      if (+arg('dbg', 0)) console.log(`    drop=${r.drop} ev=${JSON.stringify(r.ev)}`);
      continue; }
    list.push(r.E.toFixed(3));
    if (r.collis) { Ec += r.E; nc++; } else { Es += r.E; n++; }
    if (+arg('dbg', 0)) console.log(`    E=${r.E.toFixed(3)} t=${r.t} gA=${r.ev.gA} gB=${r.ev.gB} collis=${r.collis} met=${JSON.stringify(r.metAt)}`);
  }
  cells[`${an},${bn}`] = n ? Es / n : 0;
  stats.met += n;
  console.log(`  E(${an},${bn}) = ${cells[`${an},${bn}`].toFixed(4)}  (n=${n}/${TRIALS}${nc ? `, ${nc} collision-tagged excluded` : ''})`);
  if (+arg('dbg', 0)) console.log('    Es:', list.join(' '));
}
const b0n = SPEC[0][1], b1n = SPEC[1][1];   /* spec columns' B arms */
const S = Math.abs(cells[`A0,${b0n}`] + cells[`A0,${b1n}`] + cells[`A1,${b0n}`] - cells[`A1,${b1n}`]);
console.log(`S = ${S.toFixed(4)}  (2sqrt2=2.8284; Q2.8 floor 2.8281)`);
console.log(`met=${stats.met}  drops=${JSON.stringify(stats.drop)}  tag collisions=${COLLIS}  imWarn=${IMWARN.n}  heat=${D.HEAT.v.toExponential(2)} evictions=${D.EVICT.n}`);
