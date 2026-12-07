/* desc-age — persistent-lattice tag aging on the desc-swap corridor.
 * Same Setup-2 swap geometry as desc-swap.mjs, but run REPEATEDLY on
 * ONE persistent moore26 lattice: no initM26 reset and no
 * ORACLE.clear() between trials — the uncoordinated 8-bit birth-tag
 * space stays live.
 *
 *   --arm=exit  free-exiting corridors: after each trial's meeting,
 *               all corridor records are consumed (mass cleared,
 *               desc zeroed) and the trial's tags are dropped from
 *               ORACLE — records left the box, tags self-recycle.
 *   --arm=park  parked-debris corridors: records linger (parked
 *               detectors/herald + in-transit debris) and their
 *               tags stay live in ORACLE, colliding with new births.
 *   --arm=kick  ejection model: after readout, every live record in
 *               the corridor gets momentum pair3 toward the nearest
 *               rim — records physically exit and absorbWall wipes
 *               them mid-flight (emulates an odd-mass openbox sink).
 *               Same decay/heat/wall setters as native; ORACLE resync
 *               from live cells.
 *   --arm=native NATIVE self-cleaning: no harness purge at all —
 *               qRestDecay=n (momentum-gated phonon decay: parked
 *               bare mass sheds mass>>n/tick to heat, floor 1,
 *               drains to 0; flying carriers p!=0 are immune),
 *               qHeatFlow=4, qAbsorbWall=1 (rim wipe).
 *               ORACLE is resynced from actually-live cells' desc
 *               dicts after each trial — a tag frees only when its
 *               record's mass is physically gone. --rdecay=n.
 *
 * Measures how many epochs a live corridor stays above S>2 before
 * tag exhaustion / debris require 12/16-bit tags.
 *
 * Run: node script/cascade/desc-age.mjs [--arm=exit|park]
 *      [--epochs=10] [--trials=8] [--dbg=1]
 */
/* desc-swap base — heralded entanglement swap on live moore26 desc[32].
 *
 * Setup 2 of the DH corridor (see desc-bell.mjs): two |Phi+> pairs
 * minted on separate lanes; inner partners B,C meet edge-adjacent
 * at the BSM slab; outer partners A,D are benched BEFORE the BSM
 * (delayed choice).  The herald courier is C's own knot — its
 * descriptor is consumed by the BSM and overwritten with
 * {Z:[H1.Z, H2.Z]} (6 tags, one courier, no engine rebuild).
 * Detector records DA,DD and the herald all park at a three-cell
 * counter cluster across two z-planes; readout = 16-projector
 * Born conditioning on the herald bytes.
 *
 * Geometry (conveyor = momentum pair 3, axis (±1,±1,0)):
 *   pair1 lane (x-y=-1,z16): A(14,15) s29 -p, B(15,16) s31 +p
 *   pair2 lane (x-y=-3,z16): C(24,27) s51 -p, D(25,28) s53 +p
 *   benchA t=3: A adj (11,11,15) -> DA minted on lane(0,15) +p
 *   benchD t=2: D adj (28,30,15) -> DD minted on lane(-2,15) -p
 *   BSM    t=5: B(20,21,16) adj C(19,22,16)
 *   herald parks (18,21,16) s39 t=6; DD parks (19,21,15) s40 t=11;
 *   DA parks (20,20,15) s40 t=12 -> chain DA-DD-H -> readout.
 *   Distinct (x-y,z) lanes => no two records can share a cell
 *   (merge-proof by construction).
 *
 * NOTE (scope): moore26's 2O frame holonomy lives on even-cell
 * packets; desc rides passively on odd conveyors — this tests
 * delayed-choice composability + finite-byte transport, not
 * wire parity.  qTransPar=0 throughout.
 *
 * Run: node script/cascade/desc-swap.mjs [--trials=20] [--bsm=0]
 *      [--probe=codec] [--dbg=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
let rs = (+arg('seed', 2025)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };

// ---------- desc[32] codec (shared with desc-bell) ----------
const P2B = { I: 0, X: 1, Y: 2, Z: 3 }, B2P = ['I', 'X', 'Y', 'Z'];
const HEAT = { v: 0 }, EVICT = { n: 0 }, IMWARN = { n: 0 };
function packDesc(d, flags = 1) {
  const b = new Uint8Array(32);
  const terms = [];
  for (const t of d.Z) terms.push({ ...t, op: 'Z' });
  for (const t of d.X) terms.push({ ...t, op: 'X' });
  const dict = [];
  for (const t of [...terms].sort((x, y) => Math.abs(y.a) - Math.abs(x.a)))
    for (const tag of t.w.keys()) if (!dict.includes(tag)) dict.push(tag);
  const useDict = dict.slice(0, 6), over = new Set(dict.slice(6));
  let slots = terms.filter(t => {
    for (const tag of t.w.keys()) if (over.has(tag)) { HEAT.v += t.a * t.a; EVICT.n++; return false; }
    return true;
  });
  if (slots.length > 8) {
    const keep = new Set([...slots].sort((x, y) => Math.abs(y.a) - Math.abs(x.a)).slice(0, 8));
    slots = slots.filter(t => { if (!keep.has(t)) { HEAT.v += t.a * t.a; EVICT.n++; return false; } return true; });
  }
  const nzs = slots.filter(t => t.op === 'Z').length, nxs = slots.length - nzs;
  b[0] = nzs | (nxs << 4); b[1] = useDict.length | (flags << 4);
  useDict.forEach((t, i) => b[2 + i] = t);
  slots.forEach((t, i) => {
    let w = 0;
    for (const [tag, p] of t.w) w |= P2B[p] << (2 * useDict.indexOf(tag));
    const ri = Math.max(-2048, Math.min(2047, Math.trunc(t.a * 256)));
    HEAT.v += t.a * t.a - (ri / 256) * (ri / 256);
    const am = ri & 0xFFF, o = 8 + i * 3;
    b[o] = am & 0xFF; b[o + 1] = ((am >> 8) & 0xF) | ((w & 0xF) << 4); b[o + 2] = (w >> 4) & 0xFF;
  });
  return b;
}
function unpackDesc(b) {
  const nz = b[0] & 15, nx = b[0] >> 4, nt = b[1] & 15, flags = b[1] >> 4;
  const tags = [...b.slice(2, 2 + nt)], terms = [];
  for (let i = 0; i < nz + nx; i++) {
    const o = 8 + i * 3;
    let am = b[o] | ((b[o + 1] & 0xF) << 8); if (am & 0x800) am -= 0x1000;
    const w = ((b[o + 1] >> 4) | (b[o + 2] << 4)) & 0xFFF, wm = new Map();
    for (let k = 0; k < 6; k++) { const p = (w >> (2 * k)) & 3; if (p) wm.set(tags[k], B2P[p]); }
    terms.push({ a: am / 256, w: wm });
  }
  return { tags, Z: terms.slice(0, nz), X: terms.slice(nz), flags };
}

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
const toC = d => ({ Z: d.Z.map(t => ({ c: [t.a, 0], w: t.w })), X: d.X.map(t => ({ c: [t.a, 0], w: t.w })) });
const toR = d => ({ Z: d.Z.map(t => { if (Math.abs(t.c[1]) > 1e-9) IMWARN.n++; return { a: t.c[0], w: t.w }; }),
                    X: d.X.map(t => { if (Math.abs(t.c[1]) > 1e-9) IMWARN.n++; return { a: t.c[0], w: t.w }; }) });
const imErr = d => { let e = 0; for (const k of ['Z', 'X']) for (const t of d[k]) e = Math.max(e, Math.abs(t.c[1])); return e; };
const RY2 = (I, th) => { const c = Math.cos(th), s = Math.sin(th);
  const Zp = canonC(oadd(oscale(I.Z, c), oscale(I.X, s)));
  const Xp = canonC(oadd(oscale(I.X, c), oscale(I.Z, -s)));
  I.Z = Zp; I.X = Xp; };
const CNOT = (I, J) => { I.X = omul(I.X, J.X); J.Z = omul(J.Z, I.Z); };
const HAD = I => { const t = I.Z; I.Z = I.X; I.X = t; };

// ---------- uncoordinated 8-bit birth tags ----------
// PERSISTENT: ORACLE and BIRTH live for the whole run — no per-trial
// clear.  trialTags records this trial's mints so the exit arm can
// drop them (records gone -> tags free again).
const ORACLE = new Map(); let BIRTH = 0, COLLIS = 0;
let trialTags = [];
const newTag = () => {
  const t = 1 + Math.floor(rnd() * 255);
  if (ORACLE.has(t)) COLLIS++; else ORACLE.set(t, ++BIRTH);
  trialTags.push(t);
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
const dget = (x, y, z) => { const b = new Uint8Array(32); for (let i = 0; i < 32; i++) b[i] = q._moore26_desc_get(x, y, z, i); return b; };
const dset = (x, y, z, b) => { for (let i = 0; i < 32; i++) q._moore26_desc_set(x, y, z, i, b[i]); };

const A0 = [14, 15, 16], B0 = [15, 16, 16];            // pair1 lane(-1,16)
const C0 = [24, 27, 16], D0 = [25, 28, 16];            // pair2 lane(-3,16)
const DA0 = [11, 11, 15], DD0 = [28, 30, 15];          // detector staging
const P_DA = [20, 20, 15], P_DD = [19, 21, 15], P_H = [18, 21, 16]; // counter
const adj = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]), dz = Math.abs(a[2] - b[2]);
  return dx <= 1 && dy <= 1 && dz <= 1 && (dx + dy + dz) === 2; };
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

/* scan -> lane buckets: a/b on (-1,16) by min/max s;
 * cHerald/d on (-3,16) by min/max s; da on (0,15); dd on (-2,15) */
function scan() {
  const p = q._moore26_state_pointer(), u16 = U16();
  const L = { a: null, b: null, c: null, d: null, da: null, dd: null };
  for (let z = 13; z <= 19; z++) for (let y = 2; y <= 30; y++) for (let x = 2; x <= 30; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m < 40) continue;
    const s = x + y, xy = x - y, e = { c: [x, y, z], m, s };
    if (z === 16 && xy === -1) {
      if (!L.a || s < L.a.s) L.a = e;
      if (!L.b || s > L.b.s) L.b = e;
    }
    if (z === 16 && xy === -3) {
      if (!L.c || s < L.c.s) L.c = e;
      if (!L.d || s > L.d.s) L.d = e;
    }
    if (z === 15 && xy === 0 && (!L.da || m > L.da.m)) L.da = e;
    if (z === 15 && xy === -2 && (!L.dd || m > L.dd.m)) L.dd = e;
  }
  return L;
}

/* engine init — ONCE for the whole persistent run */
let latticeUp = false;
const URATE = +arg('urate', 128);
function bringUp() {
  if (latticeUp) return;
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  const A = arg('arm', 'exit');
  /* openbox per arm — the odd-mass export is load-bearing now:
   * shell = last qOpenBox cells before each face.  park = sealed
   * torus (stall at edge, the old engine's behavior).  export arms
   * = 1: the D carrier benches at (27,30) one hop before its
   * destination hits the true rim — openbox>=3 would export it at
   * y>=29 BEFORE the bench (corridor was built on stall-at-rim). */
  q._moore26_openbox_set(A === 'park' ? 0 : 1);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(0);
  if (A === 'native' || A === 'kick') {
    q._moore26_rest_decay_set(+arg('rdecay', 4));  // parked bare mass sheds mass>>n
    q._moore26_heat_flow_set(4);                   // odd heat conducts to even cells
    q._moore26_absorb_set(1);                      // rim-stalled carriers wiped
  }
  latticeUp = true;
}

/* corridor purge (exit arm): consume every mass-bearing odd cell in
 * the corridor region — records 'left the box' via openbox. */
function purgeRegion() {
  const p = q._moore26_state_pointer(), u16 = U16(), zero = new Uint8Array(32);
  for (let z = 13; z <= 19; z++) for (let y = 6; y <= 31; y++) for (let x = 6; x <= 31; x++) {
    if (!((x + y + z) & 1)) continue;
    if (u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1] > 0) {
      q._moore26_mass_set(x, y, z, 0); dset(x, y, z, zero);
    }
  }
}

/* kick arm: eject every live odd cell in the corridor region along
 * the z-moving edge channel (ch10..17 = momentum pairs 5-8, sign +
 * on even ch) that reaches the rim fastest — models measurement
 * ejection + an odd-mass openbox sink (absorbWall wipes at the rim).
 * Off-plane kicks leave the z=15/16 lanes within ~2 hops instead of
 * riding them like the pair-3 conveyors do. */
function kickRegion() {
  const p = q._moore26_state_pointer(), u16 = U16(), P0K = 500;
  const DIRS = [[1, 0, 1], [-1, 0, -1], [1, 0, -1], [-1, 0, 1],
                [0, 1, 1], [0, -1, -1], [0, 1, -1], [0, -1, 1]];
  for (let z = 13; z <= 19; z++) for (let y = 6; y <= 31; y++) for (let x = 6; x <= 31; x++) {
    if (!((x + y + z) & 1)) continue;
    if (!u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1]) continue;
    let best = 99, bi = 0;
    for (let i = 0; i < 8; i++) {
      const [dx, dy, dz] = DIRS[i];
      const d = Math.min(dx > 0 ? 31 - x : dx < 0 ? x : 99,
                         dy > 0 ? 31 - y : dy < 0 ? y : 99,
                         dz > 0 ? 31 - z : dz < 0 ? z : 99);
      if (d < best) { best = d; bi = i; }
    }
    const ch = 10 + bi, pair = 3 + ((ch - 6) >> 1);
    q._moore26_momentum_at_set(x, y, z, pair, (ch & 1) ? -P0K : P0K);
  }
}

/* native arm: rebuild ORACLE from physically-live cells — scan the
 * whole lattice for mass>0 odd cells and keep only the tags their
 * desc dicts still carry.  A tag frees exactly when its record's
 * mass evaporates to 0 (or a rim stall gets wiped by absorbWall). */
function resyncOracle() {
  const p = q._moore26_state_pointer(), u16 = U16();
  const live = new Set();
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (!((x + y + z) & 1)) continue;
    if (!u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1]) continue;
    const b = dget(x, y, z), nt = b[1] & 15;
    for (let i = 0; i < nt; i++) live.add(b[2 + i]);
  }
  for (const t of [...ORACLE.keys()]) if (!live.has(t)) ORACLE.delete(t);
  return live.size;
}

/* one swap trial: a,d wing settings in degrees (persistent lattice) */
function trial(thAdeg, thDdeg) {
  const c0 = COLLIS, im0 = IMWARN.n;
  trialTags = [];
  bringUp();
  const p1 = mintPair(), p2 = mintPair();
  q._moore26_mass_set(...A0, M0); q._moore26_mass_set(...B0, M0);
  q._moore26_mass_set(...C0, M0); q._moore26_mass_set(...D0, M0);
  dset(...A0, packDesc(toR(p1.A))); dset(...B0, packDesc(toR(p1.B)));
  dset(...C0, packDesc(toR(p2.A))); dset(...D0, packDesc(toR(p2.B)));
  q._moore26_momentum_at_set(...A0, 3, -P0);
  q._moore26_momentum_at_set(...B0, 3, +P0);
  q._moore26_momentum_at_set(...C0, 3, -P0);
  q._moore26_momentum_at_set(...D0, 3, +P0);
  const BSM = +arg('bsm', 1);
  const ev = { bA: 0, bD: 0, bsm: 0, pH: 0, pDA: 0, pDD: 0 };
  const DBG = +arg('dbg', 0);
  for (let t = 1; t <= 40; t++) {
    q._moore26_tick();
    const L = scan();
    if (DBG) console.log(`  t=${t} a=${L.a ? L.a.c : '-'} b=${L.b ? L.b.c : '-'} c=${L.c ? L.c.c : '-'} d=${L.d ? L.d.c : '-'} da=${L.da ? L.da.c : '-'} dd=${L.dd ? L.dd.c : '-'}`);
    // wing benches (before BSM — delayed choice)
    if (!ev.bA && L.a && adj(L.a.c, DA0)) {
      ev.bA = t;
      const A = toC(unpackDesc(dget(...L.a.c)));
      const DA = mintDet();
      RY2(A, thAdeg * Math.PI / 180); CNOT(A, DA);
      dset(...L.a.c, packDesc(toR(A)));
      q._moore26_mass_set(...DA0, M0);
      dset(...DA0, packDesc(toR(DA)));
      q._moore26_momentum_at_set(...DA0, 3, +P0);
    }
    if (!ev.bD && L.d && adj(L.d.c, DD0)) {
      ev.bD = t;
      const D = toC(unpackDesc(dget(...L.d.c)));
      const DD = mintDet();
      RY2(D, thDdeg * Math.PI / 180); CNOT(D, DD);
      dset(...L.d.c, packDesc(toR(D)));
      q._moore26_mass_set(...DD0, M0);
      dset(...DD0, packDesc(toR(DD)));
      q._moore26_momentum_at_set(...DD0, 3, -P0);
    }
    // BSM: herald record packed onto C's knot (C becomes courier)
    if (BSM && !ev.bsm && L.b && L.c && adj(L.b.c, L.c.c)) {
      ev.bsm = t;
      const B = toC(unpackDesc(dget(...L.b.c)));
      const C = toC(unpackDesc(dget(...L.c.c)));
      const H1 = mintDet(), H2 = mintDet();
      CNOT(B, C); HAD(B);
      CNOT(B, H2);            // x-parity copy
      CNOT(C, H1);            // z-parity copy
      dset(...L.b.c, packDesc(toR(B)));
      dset(...L.c.c, packDesc(toR({ Z: H1.Z.concat(H2.Z), X: [] })));
    }
    // parking: herald at P_H, detectors at P_DA/P_DD
    if (ev.bsm && !ev.pH && L.c && same(L.c.c, P_H)) {
      q._moore26_momentum_at_set(...P_H, 3, 0); ev.pH = t;
    }
    if (ev.bA && !ev.pDA && L.da && L.da.s >= 40) {
      q._moore26_momentum_at_set(...L.da.c, 3, 0); ev.pDA = t;
    }
    if (ev.bD && !ev.pDD && L.dd && L.dd.s <= 40) {
      q._moore26_momentum_at_set(...L.dd.c, 3, 0); ev.pDD = t;
    }
    // counter meeting: bsm=0 needs only da-dd; swap needs da-dd-H chain
    const met = L.da && L.dd && adj(L.da.c, L.dd.c) && (!BSM || (L.c && adj(L.dd.c, L.c.c)));
    if (ev.bA && ev.bD && met) {
      const dA = unpackDesc(dget(...L.da.c)), dD = unpackDesc(dget(...L.dd.c));
      if (!BSM) {
        const E = oeval(omul(toC(dA).Z, toC(dD).Z));
        return { uncond: E, ev, collis: COLLIS - c0, imWarn: IMWARN.n - im0 };
      }
      const dH = unpackDesc(dget(...L.c.c));
      if (!dA.flags || !dD.flags || dH.Z.length < 2)
        return { drop: 'desc-lost', ev };
      const H1 = toC({ Z: [dH.Z[0]], X: [] }).Z, H2 = toC({ Z: [dH.Z[1]], X: [] }).Z;
      const ZA = toC(dA).Z, ZD = toC(dD).Z, one = O(new Map());
      const out = { uncond: oeval(omul(ZA, ZD)), ev, collis: COLLIS - c0, imWarn: IMWARN.n - im0, sectors: {} };
      for (const mz of [1, -1]) for (const mx of [1, -1]) {
        const Pmz = oadd(oscale(one, 0.5), oscale(H1, 0.5 * mz));
        const Pmx = oadd(oscale(one, 0.5), oscale(H2, 0.5 * mx));
        const Pi = omul(Pmz, Pmx);
        const den = oeval(Pi), num = oeval(omul(omul(ZA, ZD), Pi));
        out.sectors[`${mz},${mx}`] = { E: den ? num / den : 0, den };
      }
      /* ---- single-shot Born click (16-projector sampler, from
       * bell-v5-dh-probes): P(oA,oD,mz,mx) =
       * <(I+oA*ZA)/2 (I+oD*ZD)/2 (I+mz*H1)/2 (I+mx*H2)/2> — one
       * click sampled per trial; neg flags any projector
       * coefficient < -1e-9 (Q2.8/transport positivity audit). */
      const probs = []; let neg = false;
      for (const oa of [1, -1]) for (const od of [1, -1])
        for (const mz of [1, -1]) for (const mx of [1, -1]) {
          const P = omul(omul(
            oadd(oscale(one, 0.5), oscale(ZA, 0.5 * oa)),
            oadd(oscale(one, 0.5), oscale(ZD, 0.5 * od))),
            omul(oadd(oscale(one, 0.5), oscale(H1, 0.5 * mz)),
                 oadd(oscale(one, 0.5), oscale(H2, 0.5 * mx))));
          const pv = oeval(P); if (pv < -1e-9) neg = true;
          probs.push([Math.max(0, pv), oa, od, mz, mx]);
        }
      const tot = probs.reduce((s, p) => s + p[0], 0);
      let rr = rnd() * tot, pick = probs[15];
      for (const p of probs) { rr -= p[0]; if (rr <= 0) { pick = p; break; } }
      out.click = { oa: pick[1], od: pick[2], mz: pick[3], mx: pick[4] };
      out.neg = neg;
      return out;
    }
  }
  return { drop: ev.bsm || !BSM ? 'no-meet' : 'no-bsm', ev };
}

// ---------- probes ----------
if (arg('probe', '') === 'codec') {
  const { A, B } = mintPair();
  const dA = toC(mintDet()), dD = toC(mintDet());
  const H1 = mintDet(), H2 = mintDet();
  RY2(A, Math.PI / 4); CNOT(A, dA);
  const Bc = toC(unpackDesc(packDesc(toR(B))));
  const C = toC(unpackDesc(packDesc(toR(mintPair().A))));
  CNOT(Bc, C); HAD(Bc); CNOT(Bc, H2); CNOT(C, H1);
  const h = packDesc(toR({ Z: H1.Z.concat(H2.Z), X: [] }));
  const u = unpackDesc(h);
  console.log('herald packed nZ=' + (h[0] & 15) + ' nTags=' + (h[1] & 15),
    [...h].map(v => v.toString(16).padStart(2, '0')).join(''));
  console.log('herald Z terms:', u.Z.map(t => ({ a: t.a, tags: [...t.w.keys()] })));
  process.exit(0);
}

const ARM = arg('arm', 'exit'), EPOCHS = +arg('epochs', 10), TRIALS = +arg('trials', 8);
const SETTINGS = [[0, 45], [0, 135], [90, 45], [90, 135]];
console.log(`=== desc-age: persistent-lattice tag aging, arm=${ARM}, epochs=${EPOCHS}, trials/setting=${TRIALS} ===`);
let collisPrev = 0;
for (let e = 0; e < EPOCHS; e++) {
  const secCells = { '1,1': {}, '1,-1': {}, '-1,1': {}, '-1,-1': {} };
  const ssCells = {}, ssCnt = {};
  const st = { met: 0, drop: {}, collis: 0, neg: 0 };
  for (const [a, d] of SETTINGS) {
    const Es = {};
    for (let i = 0; i < TRIALS; i++) {
      const r = trial(a, d);
      if (ARM === 'exit') { purgeRegion(); for (const t of trialTags) ORACLE.delete(t); }
      if (ARM === 'native' || ARM === 'kick') {
        if (ARM === 'kick') kickRegion();
        const GAP = +arg('gap', 0);
        for (let g = 0; g < GAP; g++) q._moore26_tick();  // ballistic
        // clearance: parked records decay, in-flight debris exits
        resyncOracle();
      }
      if (r.drop) {
        st.drop[r.drop] = (st.drop[r.drop] || 0) + 1;
        if (+arg('dbg', 0)) console.log(`    drop ${r.drop} ev=${JSON.stringify(r.ev)}`);
        continue;
      }
      st.collis += r.collis; st.met++;
      if (r.neg) st.neg++;
      if (r.sectors) for (const k in r.sectors)
        (Es[k] = Es[k] || []).push(r.sectors[k].E);
      if (r.click) {
        const sk = `${a},${d}`, hk = `${r.click.mz},${r.click.mx}`;
        ssCells[sk] = ssCells[sk] || {}; ssCnt[sk] = ssCnt[sk] || {};
        ssCells[sk][hk] = (ssCells[sk][hk] || 0) + r.click.oa * r.click.od;
        ssCnt[sk][hk] = (ssCnt[sk][hk] || 0) + 1;
      }
    }
    for (const k in Es) secCells[k][`${a},${d}`] = Es[k].reduce((x, y) => x + y, 0) / Es[k].length;
  }
  const Sa = [], Ss = [];
  for (const k in secCells) {
    const [mz, mx] = k.split(',').map(Number), c = secCells[k];
    Sa.push(Math.abs(mz * ((c['0,45'] || 0) - (c['0,135'] || 0)) + mx * ((c['90,45'] || 0) + (c['90,135'] || 0))));
  }
  const ssE = {};
  for (const sk in ssCells) for (const hk in ssCells[sk]) {
    ssE[hk] = ssE[hk] || {};
    ssE[hk][sk] = ssCells[sk][hk] / ssCnt[sk][hk];
  }
  for (const k of ['1,1', '1,-1', '-1,1', '-1,-1']) {
    const c = ssE[k] || {}, [mz, mx] = k.split(',').map(Number);
    Ss.push(Math.abs(mz * ((c['0,45'] || 0) - (c['0,135'] || 0)) + mx * ((c['90,45'] || 0) + (c['90,135'] || 0))));
  }
  const f = v => v.toFixed(3);
  console.log(`epoch ${e}: tags=${ORACLE.size} births=${BIRTH} collis+${COLLIS - collisPrev} met=${st.met}/${4 * TRIALS} neg=${st.neg} drops=${JSON.stringify(st.drop)}`);
  console.log(`  S_analytic=${Sa.map(f).join('/')}  S_click=${Ss.map(f).join('/')}`);
  collisPrev = COLLIS;
}
console.log(`final: liveTags=${ORACLE.size} totalBirths=${BIRTH} collisions=${COLLIS} imWarn=${IMWARN.n} heat=${HEAT.v.toExponential(2)} evictions=${EVICT.n}`);
