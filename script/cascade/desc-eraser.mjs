/* desc-eraser — PHYSICAL eraser arm on desc[32]: hardware
 * arrow-of-time.  B marches forward past nb env modes on
 * lane(0,17) (RY(phi)+CNOT at designated hops), flips momentum at
 * the turnaround cell, marches BACK over its own trail and
 * uncomputes CNOT(B,env_k);RY(B,-phi_k) in reverse order, then is
 * benched on the return leg.  DB chases a slow-crawling DA and the
 * readout asks: does S revive to 2.8281?
 *
 * Three predicted regimes (register geometry):
 *   nb=1,2  : <=8 slots, <=4 tags — zero bath evictions ->
 *             FULL revival (reversible entanglement)
 *   nb=3,4  : 16/32-term expansion overflows the 8-slot cap ->
 *             evicted norm banked to desc_heat CANNOT be
 *             uncomputed -> irreversibility cliff
 *   nb=5+   : 6-tag dictionary overflows too -> second ceiling
 *
 * Audit guards (from desc-bath review):
 *   - ALL forward couplings AND the reverse uncompute happen
 *     strictly before benchB: every env lies in DB's causal past.
 *   - kick swept 0.2 vs 0.6: small kicks put ~0.04 norm into
 *     evicted slots, masking the cliff on E_zz; full CHSH S (not
 *     E_zz) is the measured channel.
 *   - env cells on lane(0,17) are tracked per tick: junction drag
 *     or desc loss on the return pass is logged (env-moved,
 *     env-lost, uncompute-miss) — honest partial erasure, not
 *     silent corruption.  clean-vs-collided split retained.
 *
 * Geometry (conveyor = momentum pair 3, axis (±1,±1,0)):
 *   A(14,15,16) s29 -p ; B(15,16,16) s31 +p on lane(-1,16)
 *   benchA t=3: DA created at (12,11,16) lane(+1,16), kick +125
 *     (slow crawl ~0.3 hop/tick so DB can catch it)
 *   forward envs at bPath hops ENV0..ENV0+nb-1, staged (x+1,y,17)
 *   turnaround at bPath(ENV0+nb+1): momentum -> -P0
 *   return: uncompute at the same bPath cells (reverse order by
 *     geometry), bench when B re-reaches (14,15,16): DB created at
 *     (14,14,15) lane(0,15), kick +P0 (saturated chase)
 *   meeting: DB overtakes DA -> edge-adjacent -> E=oeval(ZA*ZD)
 *
 * Run: node script/cascade/desc-eraser.mjs [--nb=3] [--kick=0.2]
 *      [--env0=3] [--trials=20] [--dbg=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
let rs = (+arg('seed', 777)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };

// ---------- desc[32] codec ----------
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

// ---------- Pauli algebra (from bell-v5-dh-probes) ----------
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

// ---------- uncoordinated 8-bit birth tags ----------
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

// ---------- engine ----------
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, M0 = 400, P0 = 500, P_SLOW = 125;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const dget = (x, y, z) => { const b = new Uint8Array(32); for (let i = 0; i < 32; i++) b[i] = q._moore26_desc_get(x, y, z, i); return b; };
const dset = (x, y, z, b) => { for (let i = 0; i < 32; i++) q._moore26_desc_set(x, y, z, i, b[i]); };

const A0 = [14, 15, 16], B0 = [15, 16, 16];            // lane(-1,16)
const DA0 = [12, 11, 16], DB0 = [14, 14, 15];          // detector stagings
const BENCH_B_CELL = [14, 15, 16];                     // = A0 — B's return bench cell
const NB = +arg('nb', 3), KICK = +arg('kick', 0.2), ENV0 = +arg('env0', 3);
const TURN_HOP = ENV0 + NB + 1;
const bPath = k => [15 + k, 16 + k, 16];
const envStage = k => { const p = bPath(k); return [p[0] + 1, p[1], 17]; };
const adj = (a, b) => { const dx = Math.abs(a[0] - b[0]), dy = Math.abs(a[1] - b[1]), dz = Math.abs(a[2] - b[2]);
  return dx <= 1 && dy <= 1 && dz <= 1 && (dx + dy + dz) === 2; };
const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

/* scan -> {a: min-s lane(-1,16), b: max-s lane(-1,16), da: (1,16),
 * dd: (0,15), envs: all (x-y=0,z17) cells} */
function scan() {
  const p = q._moore26_state_pointer(), u16 = U16();
  const L = { a: null, b: null, da: null, dd: null, envs: [] };
  for (let z = 13; z <= 19; z++) for (let y = 2; y <= 30; y++) for (let x = 2; x <= 30; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m < 40) continue;
    const s = x + y, xy = x - y, e = { c: [x, y, z], m, s };
    if (z === 16 && xy === -1) {
      if (!L.a || s < L.a.s) L.a = e;
      if (!L.b || s > L.b.s) L.b = e;
    }
    if (z === 16 && xy === 1 && (!L.da || m > L.da.m)) L.da = e;
    if (z === 15 && xy === 0 && (!L.dd || m > L.dd.m)) L.dd = e;
    if (z === 17) L.envs.push(e);
  }
  return L;
}

function trial(thAdeg, thBdeg) {
  const c0 = COLLIS, im0 = IMWARN.n;
  ORACLE.clear(); BIRTH = 0;
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_transpar_set(0);
  const pair = mintPair();
  q._moore26_mass_set(...A0, M0); q._moore26_mass_set(...B0, M0);
  dset(...A0, packDesc(toR(pair.A))); dset(...B0, packDesc(toR(pair.B)));
  q._moore26_momentum_at_set(...A0, 3, -P0);
  q._moore26_momentum_at_set(...B0, 3, +P0);
  const ev = { bA: 0, turned: 0, bB: 0, envMoved: 0, envLost: 0, uMiss: 0 };
  const envs = [];                       // {stage, cur, phi, fwd, undone}
  const bDone = new Set(), uDone = new Set();
  const DBG = +arg('dbg', 0);
  for (let t = 1; t <= 56; t++) {
    q._moore26_tick();
    const L = scan();
    // env position maintenance: nearest (0,17) cell to last known
    for (const e of envs) {
      if (e.lost) continue;
      let best = null, bd = 99;
      for (const c of L.envs) {
        const d = Math.abs(c.c[0] - e.cur[0]) + Math.abs(c.c[1] - e.cur[1]) + Math.abs(c.c[2] - e.cur[2]);
        if (d < bd) { bd = d; best = c.c; }
      }
      if (!best) { e.lost = 1; ev.envLost++; }
      else { if (!same(best, e.cur)) { e.cur = best; e.moved = 1; ev.envMoved = 1; } }
    }
    if (DBG) console.log(`  t=${t} a=${L.a ? L.a.c : '-'} b=${L.b ? L.b.c + ' s' + L.b.s : '-'} da=${L.da ? L.da.c : '-'} dd=${L.dd ? L.dd.c : '-'} envs=${envs.map(e => e.cur + (e.lost ? 'X' : '')).join(' ')}`);
    // bench A (forward only)
    if (!ev.bA && L.a && adj(L.a.c, DA0)) {
      ev.bA = t;
      const A = toC(unpackDesc(dget(...L.a.c)));
      const DA = mintDet();
      RY2(A, thAdeg * Math.PI / 180); CNOT(A, DA);
      dset(...L.a.c, packDesc(toR(A)));
      q._moore26_mass_set(...DA0, M0);
      dset(...DA0, packDesc(toR(DA)));
      q._moore26_momentum_at_set(...DA0, 3, +P_SLOW);
    }
    const Bcell = L.b;
    if (Bcell) {
      // forward env couplings (designated cells, pre-turnaround)
      if (!ev.turned) for (let k = 0; k < NB; k++) {
        const hop = ENV0 + k;
        if (!bDone.has(hop) && same(Bcell.c, bPath(hop))) {
          bDone.add(hop);
          const B = toC(unpackDesc(dget(...Bcell.c)));
          const env = mintDet(), eCell = envStage(hop), phi = (rnd() - 0.5) * 2 * KICK;
          q._moore26_mass_set(...eCell, M0);
          RY2(B, phi); CNOT(B, env);
          if (imErr(B) > 1e-9 || imErr(env) > 1e-9) ev.imWarn = 1;
          dset(...Bcell.c, packDesc(toR(B)));
          dset(...eCell, packDesc(toR(env)));
          envs[k] = { stage: eCell, cur: eCell, phi, hop };
        }
      }
      // turnaround
      if (!ev.turned && same(Bcell.c, bPath(TURN_HOP))) {
        q._moore26_momentum_at_set(...Bcell.c, 3, -P0); ev.turned = t;
      }
      // uncompute on the return leg (geometry gives reverse order)
      if (ev.turned) for (let k = NB - 1; k >= 0; k--) {
        const hop = ENV0 + k;
        if (!uDone.has(hop) && same(Bcell.c, bPath(hop))) {
          uDone.add(hop);
          const e = envs[k];
          if (!e || e.lost || !adj(Bcell.c, e.cur)) { ev.uMiss++; continue; }
          const B = toC(unpackDesc(dget(...Bcell.c)));
          const env = toC(unpackDesc(dget(...e.cur)));
          CNOT(B, env); RY2(B, -e.phi);
          if (imErr(B) > 1e-9 || imErr(env) > 1e-9) ev.imWarn = 1;
          dset(...Bcell.c, packDesc(toR(B)));
          dset(...e.cur, packDesc(toR(env)));
        }
      }
      // bench B on the return leg
      if (ev.turned && !ev.bB && same(Bcell.c, BENCH_B_CELL)) {
        ev.bB = t;
        const B = toC(unpackDesc(dget(...Bcell.c)));
        const DB = mintDet();
        RY2(B, thBdeg * Math.PI / 180); CNOT(B, DB);
        dset(...Bcell.c, packDesc(toR(B)));
        q._moore26_mass_set(...DB0, M0);
        dset(...DB0, packDesc(toR(DB)));
        q._moore26_momentum_at_set(...DB0, 3, +P0);
      }
    }
    // meeting: DB chases slow DA and overtakes edge-adjacent
    if (ev.bA && ev.bB && L.da && L.dd && adj(L.da.c, L.dd.c)) {
      const dA = unpackDesc(dget(...L.da.c)), dB = unpackDesc(dget(...L.dd.c));
      if (!dA.flags || !dB.flags || (!dA.Z.length && !dA.X.length) || (!dB.Z.length && !dB.X.length))
        return { drop: 'desc-lost', ev };
      const E = oeval(omul(toC(dA).Z, toC(dB).Z));
      return { E, ev, t, collis: COLLIS - c0, imWarn: ev.imWarn | 0 };
    }
  }
  return { drop: 'no-meet', ev };
}

const TRIALS = +arg('trials', 20);
const SETTINGS = +arg('dbg', 0) ? [[0, 45]] : [[0, 45], [0, -45], [90, 45], [90, -45]];
console.log(`=== desc-eraser: physical eraser on desc[32], nb=${NB} kick=${KICK} turn-hop=${TURN_HOP}, trials=${TRIALS} ===`);
const cells = {}, stats = { met: 0, drop: {}, imWarn: 0, uMiss: 0, envLost: 0, envMoved: 0 };
for (const [a, b] of SETTINGS) {
  let Es = 0, n = 0, Ec = 0, nc = 0;
  for (let i = 0; i < TRIALS; i++) {
    const r = trial(a, b);
    if (r.drop) { stats.drop[r.drop] = (stats.drop[r.drop] || 0) + 1; continue; }
    if (r.imWarn) stats.imWarn++;
    if (r.ev.uMiss) stats.uMiss += r.ev.uMiss;
    if (r.ev.envLost) stats.envLost += r.ev.envLost;
    if (r.ev.envMoved) stats.envMoved++;
    if (r.collis) { Ec += r.E; nc++; } else { Es += r.E; n++; }
  }
  const nAll = n + nc;
  cells[`${a},${b}`] = nAll ? (Es + Ec) / nAll : 0;
  stats.met += nAll;
  console.log(`  E(${a},${b}) = ${cells[`${a},${b}`].toFixed(4)}  clean=${n ? (Es / n).toFixed(4) : '-'} collided=${nc ? (Ec / nc).toFixed(4) : '-'} (n=${n}+${nc}/${TRIALS})`);
}
const S = Math.abs(cells['0,45'] + cells['0,-45'] + cells['90,45'] - cells['90,-45']);
console.log(`S = ${S.toFixed(4)}  (clean-revival target 2.8281; bath floor ~1.36-1.41)`);
console.log(`met=${stats.met} drops=${JSON.stringify(stats.drop)} envLost=${stats.envLost} envMoved=${stats.envMoved} uncomputeMiss=${stats.uMiss} collisions=${COLLIS} imWarn=${stats.imWarn} heat=${HEAT.v.toExponential(2)} evictions=${EVICT.n}`);
