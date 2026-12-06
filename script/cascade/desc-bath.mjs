/* desc-bath — desc[32] corridor with an environment bath on B's
 * transit: does the hardware 6-tag/8-slot register follow the
 * probe's K-cap degradation curve (bell-v5-dh-probes setup=bath)?
 *
 * Same corridor as desc-bell.mjs except B's bench is pushed out to
 * s=45 so env modes can couple en route.  For each env_k (k=1..nb):
 * when B reaches designated path cell P_k, a fresh env record is
 * CREATED on lane(0,17) edge-adjacent (mass+desc in one step — no
 * pre-parked mass beside a conveyor, see desc-bell findings), then
 * RY(B,phi_k)+CNOT(B,env_k) fires with phi=(rnd-0.5)*2*kick —
 * identical algebra to the probe bath arm.
 *
 * Register pressure: B's dict = {l1,l2,e1..e_nb} -> nb=4 saturates
 * the 6-tag dictionary exactly; nb=5+ forces dict evictions.
 * B.X *= env.X per CNOT grows terms; the 8-slot cap evicts
 * smallest-|a| (booked to heat) -> the real K-cap observable.
 *
 * Geometry (conveyor = momentum pair 3):
 *   A(14,15,16) s29 -p, B(15,16,16) s31 +p on lane(-1,16)
 *   benchA t=3 -> DA0=(12,11,16) lane(+1,16) +p
 *   env stages (x+1,y,17) lane(0,17) at B path hops env0..env0+nb-1
 *   benchB at (22,23,16) s45 -> DB0=(23,23,15) lane(0,15) -p
 *   DA (s23+) / DB (s46-) meet edge-adjacent ~s34 -> readout.
 *
 * Run: node script/cascade/desc-bath.mjs [--nb=4] [--kick=0.2]
 *      [--env0=3] [--trials=20] [--chsh=1] [--dbg=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
let rs = (+arg('seed', 1234)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };

// ---------- desc[32] codec ----------
const P2B = { I: 0, X: 1, Y: 2, Z: 3 }, B2P = ['I', 'X', 'Y', 'Z'];
const HEAT = { v: 0 }, EVICT = { n: 0 };
/* desc = {Z:[{a,w:Map(tag->'X'|'Y'|'Z')}], X:[...]} -> Uint8Array(32)
 * Eviction is amplitude-ordered (smallest |a| first) for BOTH the
 * 6-tag dictionary cap and the 8-slot cap — insertion-order drops
 * break {X,Z}=0 asymmetrically; nzs counts SURVIVING Z terms so a
 * dict-evicted Z can't mislabel an X term as Z (audit). */
function packDesc(d, flags = 1) {
  const b = new Uint8Array(32);
  const terms = [];
  for (const t of d.Z) terms.push({ ...t, op: 'Z' });
  for (const t of d.X) terms.push({ ...t, op: 'X' });
  // dict: tags needed by the largest-|a| terms first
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
// op terms here: {a:float(re), w:Map} — c:[re,im] kept in products;
// Hermitian ops keep im==0 after canon merge (asserted at pack).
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
/* canonicalize: merge same words; keep complex internally, return
 * terms {c:[re,im],w}.  K-cap already enforced by 8-slot pack. */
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
/* bridge: unpacked desc (real {a,w}) <-> complex algebra terms */
const toC = d => ({ Z: d.Z.map(t => ({ c: [t.a, 0], w: t.w })), X: d.X.map(t => ({ c: [t.a, 0], w: t.w })) });
const toR = d => ({ Z: d.Z.map(t => ({ a: t.c[0], w: t.w })), X: d.X.map(t => ({ a: t.c[0], w: t.w })) });
const imErr = d => { let e = 0; for (const k of ['Z', 'X']) for (const t of d[k]) e = Math.max(e, Math.abs(t.c[1])); return e; };
// gates on complex-form descs (Z,X only — the closed subsystem)
const RY2 = (I, th) => { const c = Math.cos(th), s = Math.sin(th);
  const Zp = canonC(oadd(oscale(I.Z, c), oscale(I.X, s)));
  const Xp = canonC(oadd(oscale(I.X, c), oscale(I.Z, -s)));
  I.Z = Zp; I.X = Xp; };
const CNOT = (I, J) => { // control I, target J (Z,X closed: Xc*=Xt, Zt*=Zc)
  I.X = omul(I.X, J.X);
  J.Z = omul(J.Z, I.Z);
};
const HAD = I => { const t = I.Z; I.Z = I.X; I.X = t; };

// ---------- birth tags: uncoordinated 8-bit ----------
// Each birth draws uniform 1..255 (distinct within one mint).  Oracle
// registry maps tag->birthId solely for collision AUDIT — the packed
// record itself never sees birth ids.
const ORACLE = new Map(); let BIRTH = 0, COLLIS = 0;
const newTag = () => {
  const t = 1 + Math.floor(rnd() * 255);
  if (ORACLE.has(t)) COLLIS++; else ORACLE.set(t, ++BIRTH);
  return t;
};
const IMWARN = { n: 0 };   // imaginary terms discarded by toR —
                           // flags tag-alias conflation (two
                           // subsystems sharing one qubit)
/* minted pair |Phi+>: A{Z=x1, X=z1x2}  B{Z=x1z2, X=x2}
 * (--bell=psi conjugates B by Y: X_B->-X_B, Z_B->-Z_B)          */
function mintPair() {
  const l1 = newTag(); let l2 = newTag(); while (l2 === l1) l2 = newTag();
  const A = { Z: O(new Map([[l1, 'X']])), X: O(new Map([[l1, 'Z'], [l2, 'X']])) };
  const B = { Z: O(new Map([[l1, 'X'], [l2, 'Z']])), X: O(new Map([[l2, 'X']])) };
  if (arg('bell', 'phi') === 'psi') { B.X = oscale(B.X, -1); B.Z = oscale(B.Z, -1); }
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

// geometry
const ZC = 16;
const A0 = [14, 15, ZC], B0 = [15, 16, ZC];           // carrier lane x-y=-1
const DA0 = [12, 11, ZC], DB0 = [23, 23, 15];         // detector staging cells (edge-adjacent to carrier bench cells)
const BENCH_B = [22, 23, ZC];                          // B bench path cell (s=45)
const NB = +arg('nb', 4), KICK = +arg('kick', 0.2), ENV0 = +arg('env0', 3);
const adj = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]), dz = Math.abs(a[2] - b[2]);
  return dx <= 1 && dy <= 1 && dz <= 1 && (dx + dy + dz) === 2; };
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
/* B's designated path cells: hop k puts B at (15+k,16+k,16) */
const bPath = k => [15 + k, 16 + k, ZC];
const envStage = k => { const p = bPath(k); return [p[0] + 1, p[1], 17]; }; // lane(0,17), edge-adjacent

/* scan odd live cells (m>=40) -> lane buckets:
 * cLow/cHigh = min/max-s cell on carrier lane (x-y=-1,z=16);
 * da = lane (+1,16); db = lane (0,15) */
function scan() {
  const p = q._moore26_state_pointer(), u16 = U16();
  const lane = { cLow: null, cHigh: null, da: null, db: null };
  for (let z = 13; z <= 19; z++) for (let y = 2; y <= 30; y++) for (let x = 2; x <= 30; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m < 40) continue;
    const s = x + y, xy = x - y;
    if (z === ZC && xy === -1) {
      if (!lane.cLow || s < lane.cLow.s) lane.cLow = { c: [x, y, z], m, s };
      if (!lane.cHigh || s > lane.cHigh.s) lane.cHigh = { c: [x, y, z], m, s };
    }
    if (z === ZC && xy === 1 && (!lane.da || m > lane.da.m)) lane.da = { c: [x, y, z], m, s };
    if (z === 15 && xy === 0 && (!lane.db || m > lane.db.m)) lane.db = { c: [x, y, z], m, s };
  }
  return lane;
}

/* one trial: returns {E, collis, ev, drop} */
function trial(thAdeg, thBdeg, t0) {
  const c0 = COLLIS;
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(0);
  ORACLE.clear(); BIRTH = 0;
  const pair = mintPair();
  q._moore26_mass_set(...A0, M0); q._moore26_mass_set(...B0, M0);
  /* detectors are CREATED at the bench event (mass+desc+kick in one
   * step) — pre-parked mass next to a conveyor gets dragged by
   * junction coupling before the carrier ever arrives (measured). */
  dset(...A0, packDesc(toR(pair.A))); dset(...B0, packDesc(toR(pair.B)));
  q._moore26_momentum_at_set(...A0, 3, -P0);
  q._moore26_momentum_at_set(...B0, 3, +P0);
  const ev = { benchA: 0, benchB: 0 };
  const DBG = +arg('dbg', 0);
  let detA = null, detB = null;
  for (let t = 1; t <= 40; t++) {
    q._moore26_tick();
    const L = scan();
    if (DBG) console.log(`  t=${t} cLow=${L.cLow ? L.cLow.c + ' m' + L.cLow.m : '-'} cHigh=${L.cHigh ? L.cHigh.c + ' m' + L.cHigh.m : '-'} da=${L.da ? L.da.c + ' m' + L.da.m : '-'} db=${L.db ? L.db.c + ' m' + L.db.m : '-'}`);
    // bench A: carrier edge-adjacent to the staging cell coordinate
    if (!ev.benchA && L.cLow && adj(L.cLow.c, DA0)) {
      ev.benchA = t;
      const A = toC(unpackDesc(dget(...L.cLow.c)));
      detA = mintDet();
      RY2(A, thAdeg * Math.PI / 180);
      CNOT(A, detA);
      if (imErr(detA) > 1e-9 || imErr(A) > 1e-9) ev.imWarn = 1;
      dset(...L.cLow.c, packDesc(toR(A)));
      q._moore26_mass_set(...DA0, M0);
      dset(...DA0, packDesc(toR(detA)));
      q._moore26_momentum_at_set(...DA0, 3, +P0);
    }
    // bath: env_k created + coupled when B reaches designated cell
    if (NB && L.cHigh) for (let k = 0; k < NB; k++) {
      const hop = ENV0 + k;
      if (same(L.cHigh.c, bPath(hop))) {
        const B = toC(unpackDesc(dget(...L.cHigh.c)));
        const env = mintDet();
        const eCell = envStage(hop);
        q._moore26_mass_set(...eCell, M0);
        dset(...eCell, packDesc(toR(env)));
        const phi = (rnd() - 0.5) * 2 * KICK;
        RY2(B, phi); CNOT(B, env);
        if (imErr(B) > 1e-9 || imErr(env) > 1e-9) ev.imWarn = 1;
        dset(...L.cHigh.c, packDesc(toR(B)));
        dset(...eCell, packDesc(toR(env)));
        ev['bath' + hop] = t;
      }
    }
    // bench B
    if (!ev.benchB && L.cHigh && adj(L.cHigh.c, DB0)) {
      ev.benchB = t;
      const B = toC(unpackDesc(dget(...L.cHigh.c)));
      detB = mintDet();
      RY2(B, thBdeg * Math.PI / 180);
      CNOT(B, detB);
      if (imErr(detB) > 1e-9 || imErr(B) > 1e-9) ev.imWarn = 1;
      dset(...L.cHigh.c, packDesc(toR(B)));
      q._moore26_mass_set(...DB0, M0);
      dset(...DB0, packDesc(toR(detB)));
      q._moore26_momentum_at_set(...DB0, 3, -P0);
    }
    // counter meeting
    if (ev.benchA && ev.benchB && L.da && L.db && adj(L.da.c, L.db.c)) {
      const dA = unpackDesc(dget(...L.da.c)), dB = unpackDesc(dget(...L.db.c));
      if (!dA.flags || !dB.flags || (!dA.Z.length && !dA.X.length) || (!dB.Z.length && !dB.X.length))
        return { drop: 'desc-lost', ev };
      const E = oeval(omul(toC(dA).Z, toC(dB).Z));
      return { E, ev, t, metAt: [L.da.c, L.db.c], collis: COLLIS - c0, imWarn: ev.imWarn | 0 };
    }
  }
  return { drop: ev.benchA && ev.benchB ? 'no-meet' : 'no-bench', ev };
}

// ---------- probes ----------
if (arg('probe', '') === 'codec') {
  // offline round-trip: mint -> pack -> unpack -> repack identity
  const { A, B } = mintPair();
  const bA = packDesc(toR(A)), uA = unpackDesc(bA);
  console.log('A packed  ', [...bA].map(v => v.toString(16).padStart(2, '0')).join(''));
  console.log('A unpacked Z:', uA.Z.map(t => ({ a: t.a, w: [...t.w] })));
  console.log('A unpacked X:', uA.X.map(t => ({ a: t.a, w: [...t.w] })));
  const bB = packDesc(toR(B));
  console.log('B packed  ', [...bB].map(v => v.toString(16).padStart(2, '0')).join(''));
  // bench-chain algebra sanity, all off-engine:
  const Ac = toC(uA), det = mintDet();
  RY2(Ac, Math.PI / 4); CNOT(Ac, det);
  const Bu = toC(unpackDesc(bB)), detB = mintDet();
  CNOT(Bu, detB);
  const E = oeval(omul(det.Z, detB.Z));
  console.log('off-engine E(a=45,b=0) =', E.toFixed(4), ' heat=', HEAT.v.toExponential(2));
  process.exit(0);
}

const TRIALS = +arg('trials', 20);
const SETTINGS = +arg('dbg', 0) ? [[0, 45]] : [[0, 45], [0, -45], [90, 45], [90, -45]];
console.log(`=== desc-bath: DH corridor + env bath on desc[32], bell=${arg('bell', 'phi')}, trials=${TRIALS} ===`);
const cells = {}, stats = { met: 0, drop: {} };
for (const [a, b] of SETTINGS) {
  let Es = 0, n = 0, Ec = 0, nc = 0, list = [];
  for (let i = 0; i < TRIALS; i++) {
    const r = trial(a, b, i);
    if (r.drop) { stats.drop[r.drop] = (stats.drop[r.drop] || 0) + 1; continue; }
    if (r.imWarn) IMWARN.n++;
    list.push(r.E.toFixed(3));
    if (r.collis) { Ec += r.E; nc++; } else { Es += r.E; n++; }
  }
  const nAll = n + nc;
  cells[`${a},${b}`] = nAll ? (Es + Ec) / nAll : 0;
  stats.met += nAll;
  console.log(`  E(${a},${b}) = ${cells[`${a},${b}`].toFixed(4)}  clean=${n ? (Es / n).toFixed(4) : '-'} collided=${nc ? (Ec / nc).toFixed(4) : '-'} (n=${n}+${nc}/${TRIALS})`);
  if (+arg('dbg', 0)) console.log('    Es:', list.join(' '));
}
const S = Math.abs(cells['0,45'] + cells['0,-45'] + cells['90,45'] - cells['90,-45']);
console.log(`S = ${S.toFixed(4)}  (2sqrt2=2.8284; Q2.8 floor 2.8281)`);
console.log(`met=${stats.met}  drops=${JSON.stringify(stats.drop)}  tag collisions(oracle)=${COLLIS}  imWarn(discarded-im)=${IMWARN.n}  heat=${HEAT.v.toExponential(2)} evictions=${EVICT.n}`);
