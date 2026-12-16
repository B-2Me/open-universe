// demo-check.mjs — headless smoke of the CascadeSimulator scenarios.
// Replicates docs/.vitepress/cascade/main.js's seeds + dial dispatch
// against the sealed Campaign-6 configuration and ticks each scene,
// reporting whether the expected signature survives (lockstep walk,
// persistent ring current, charge-wall contrast, gain-medium
// brightening, fuse fracture, knot persistence).
//
//   node script/cascade/demo-check.mjs [--ticks=400] [--only=a,b]
//
// The browser sim is the same engine — this just runs its scenarios
// without the canvas so a config change can be checked in seconds.

import { loadM26, initM26, totals, centroid, ev, CH } from '../lib/m26.mjs';

const arg = (k) => {
  const m = process.argv.find(a => a === `--${k}` || a.startsWith(`--${k}=`));
  return m ? (m.includes('=') ? m.split('=')[1] : true) : undefined;
};
const TICKS = +(arg('ticks') ?? 300);
const ONLY = arg('only') ? String(arg('only')).split(',') : null;

const q = await loadM26();
const W3 = 32, H3 = 32, D3 = 32;
const CX = W3 >> 1, CY = H3 >> 1, CZ = D3 >> 1;
const NCH = q._moore26_channel_count();
const CV = [];
for (let c = 0; c < NCH; c++)
  CV.push([q._moore26_cvc(c, 0), q._moore26_cvc(c, 1), q._moore26_cvc(c, 2)]);

const set = (n, v) => { const f = q[`_moore26_${n}_set`]; if (f) f(v); };
const inb = (x, y, z) => x >= 0 && x < W3 && y >= 0 && y < H3 && z >= 0 && z < D3;
const wset = (x, y, z, c, v) => { if (inb(x, y, z) && c >= 0 && c < NCH) q._moore26_winding_set(x, y, z, c, v); };
const mset = (x, y, z, v) => { if (inb(x, y, z)) q._moore26_mass_set(x, y, z, v); };
const pset = (x, y, z, c, v) => { if (inb(x, y, z) && c >= 0 && c < NCH) q._moore26_packet_set(x, y, z, c, v); };
const cset = (x, y, z, v) => { if (inb(x, y, z)) q._moore26_charge_set(x, y, z, v); };
const nuset = (x, y, z, c, v) => {
  if (!inb(x, y, z) || c < 0 || c >= NCH) return;
  q._moore26_packet_nu_set(x, y, z, c, v);
  q._moore26_packet_par_set(x, y, z, c, (c & 1) ? -1 : 1);
};
const evenSnap = (x, y, z) => ((x + y + z) & 1) ? [x, y, z + 1] : [x, y, z];

/* ---------- seeds (mirrors of docs/.vitepress/cascade/main.js) ---------- */
const seedWound = (cx, cy, cz, bias, w = 120) => {
  const a = bias > 0 ? w : Math.round(w * 1.5),
        b = bias > 0 ? Math.round(w * 1.5) : w;
  let n = 0;
  for (let dz = -3; dz <= 3; dz++) for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
    if (dx * dx + dy * dy + dz * dz > 9) continue;
    for (let e = 0; e < 13; e++) { wset(cx + dx, cy + dy, cz + dz, 2 * e, a); wset(cx + dx, cy + dy, cz + dz, 2 * e + 1, b); }
    mset(cx + dx, cy + dy, cz + dz, 10); n++;
  }
  return n;
};
const seedLump = (lx, ly, lz, R = 3, M = 256, W = 96) => {
  let n = 0;
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    mset(lx + dx, ly + dy, lz + dz, M);
    for (let e = 3; e < 6; e++) { wset(lx + dx, ly + dy, lz + dz, 2 * e, W); wset(lx + dx, ly + dy, lz + dz, 2 * e + 1, W); }
    n++;
  }
  return n;
};
const RING_CH = [6, 12, 16, 7, 13, 17];
const seedRing = (cx, cy, cz, stream = 3, side = 1) => {
  let [x, y, z] = evenSnap(cx, cy, cz);
  let n = 0;
  for (let i = 0; i < 6; i++) {
    const c = RING_CH[i];
    for (let s = 0; s < side; s++) {
      for (let e = 0; e < 13; e++) { wset(x, y, z, 2 * e, 20); wset(x, y, z, 2 * e + 1, 20); }
      wset(x, y, z, c, 110);
      if (stream) { pset(x, y, z, c, stream); nuset(x, y, z, c, 128); }
      const v = CV[c]; x += v[0]; y += v[1]; z += v[2]; n++;
    }
  }
  return n;
};
const seedTube = (lx, ly, lz, half = 8, w = 128) => {
  let n = 0; const cells = [];
  for (let i = -half; i <= half; i++) {
    const x = lx + i, y = ly + i, z = lz;
    if (x < 1 || x >= W3 - 1 || y < 1 || y >= H3 - 1) continue;
    if (i === -half || i === half) mset(x, y, z, 512);
    wset(x, y, z, 6, w); wset(x, y, z, 7, w); n++; cells.push([x, y, z]);
  }
  return { n, cells };
};
const seedBond = (ax, ay, az, bx, by, bz) => {
  let x = ax, y = ay, z = az, n = 0;
  for (let s = 0; s < 40 && !(x === bx && y === by && z === bz); s++) {
    let bc = 6, bs = -2;
    for (let c = 6; c < 18; c++) {
      const v = CV[c], sc = v[0] * (bx - x) + v[1] * (by - y) + v[2] * (bz - z);
      if (sc > bs) { bs = sc; bc = c; }
    }
    const v = CV[bc]; x += v[0]; y += v[1]; z += v[2];
    for (let e = 0; e < 13; e++) { wset(x, y, z, 2 * e, 25); wset(x, y, z, 2 * e + 1, 25); }
    wset(x, y, z, bc, 200); n++;
  }
  return n;
};

/* ---------- the sealed-6 global dial set (from main.js) ---------- */
function sealed() {
  set('energy_mass', 1); set('frame_gate', 1); set('mode_ledger', 1);
  set('rung_shift', 1); set('catch_recoil', 1); set('reflect', 255);
  set('incip_ttl', 200); set('vac_flight', 1); set('evap_shift', 4);
  set('res_emit', 1);
}

/* ---------- scenarios ---------- */
const pump = { on: false, at: null, rate: 0, chargeSites: null, laserCells: null, beam: false };
function seedScenario(s) {
  pump.on = false; pump.at = null; pump.rate = 0; pump.chargeSites = null; pump.laserCells = null; pump.beam = false; pump.fuse = null;
  sealed();
  const moving = (s === 'glide' || s === 'walker');
  set('recoil_law', moving ? 0 : 4);
  set('skeleton_shift', moving ? 6 : 3);
  set('momentum', moving ? 255 : 0);
  set('wrap', moving ? 7 : 0);   /* walker/glide run the torus — demo parity */
  set('bond_share', s === 'walker' ? 1 : 0);
  set('vol_route', s === 'walker' ? 1 : 0);
  set('rail_gate', (s === 'ring' || s === 'link') ? 64 : 0);
  set('absorb', (s === 'attract' || s === 'repel' || s === 'laser') ? 1 : 0);
  switch (s) {
    case 'vacuum': return 0;
    case 'glide': {
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const x = CX + dx, y = CY + dy, z = CZ + dz, odd = ((x + y + z) & 1) !== 0;
        if (odd) mset(x, y, z, 200);
        q._moore26_momentum_at_set(x, y, z, 3, odd ? 3200 : 400);
      }
      return 27;
    }
    case 'walker': {
      const cx = CX - 7, cy = Math.max(2, CY - 8);
      const members = [[cx - 2, cy, CZ], [cx, cy, CZ], [cx + 2, cy, CZ]];
      for (const [kx, ky, kz] of [[cx - 1, cy, CZ], [cx + 1, cy, CZ]])
        for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 64);
      for (const [x, y, z] of members) { mset(x, y, z, 200); q._moore26_momentum_at_set(x, y, z, 3, 3200); }
      return 3;
    }
    case 'ring': {
      seedRing((W3 * 11 >> 4), (W3 * 13 >> 4), (W3 * 4 >> 4), 2, 1);
      seedRing((W3 * 12 >> 4), (W3 * 11 >> 4), (W3 * 10 >> 4), 2, 2);
      seedRing((W3 * 10 >> 4), (W3 * 2 >> 4), (W3 * 6 >> 4), 2, 4);
      return seedRing(CX - 6, CY - 6, CZ + 6, 2, 6);
    }
    case 'tube': {
      /* replicate main.js: mid string seeds at 124 then ramps
       * +1 winding/tick to 128 — that's what triggers ev6 fuse */
      const fuse = seedTube(CX, CY, CZ, 8, 124).cells;
      pump.fuse = fuse;
      return seedTube(CX, CY, CZ - 4, 5, 240).n + fuse.length
           + seedTube(CX, CY, CZ + 4, 5, 200).n;
    }
    case 'lump': return seedLump(CX, CY, CZ);
    case 'buckle': {
      const A = W3 >> 3, D = 16, pts = [];
      for (let t = 0; t <= 1.0001; t += 0.05)
        pts.push([Math.round(CX + A * (2 * t - 1)), Math.round(CY - D / 2 + D * (4 * t * (1 - t))), CZ]);
      mset(pts[0][0], pts[0][1], CZ, 512); mset(pts[pts.length - 1][0], pts[pts.length - 1][1], CZ, 512);
      let n = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x, y] = pts[i], [nx, ny] = pts[i + 1];
        let best = 6, bs = -1;
        for (let c = 6; c < 18; c++) { const s = CV[c][0] * (nx - x) + CV[c][1] * (ny - y); if (s > bs) { bs = s; best = c; } }
        wset(x, y, CZ, best, 128); wset(x, y, CZ, best ^ 1, 128); n++;
      }
      return n;
    }
    case 'link': {
      const dia = (cx, cy, cz, ch) => {
        let x = cx, y = cy, z = cz, n = 0;
        for (let i = 0; i < 4; i++) {
          const c = ch[i];
          for (let s = 0; s < 2; s++) {
            for (let e = 0; e < 13; e++) { wset(x, y, z, 2 * e, 20); wset(x, y, z, 2 * e + 1, 20); }
            wset(x, y, z, c, 110); pset(x, y, z, c, 2); nuset(x, y, z, c, 128);
            const v = CV[c]; x += v[0]; y += v[1]; z += v[2]; n++;
          }
        }
        return n;
      };
      dia(CX - 2, CY, CZ, [6, 8, 7, 9]);
      return dia(CX, CY, CZ, [10, 12, 11, 13]);
    }
    case 'attract': case 'repel': {
      pump.on = true; pump.rate = 20;
      const wx = (W3 * 5 >> 3);
      pump.at = [wx, CY, CZ];
      const chg = s === 'repel' ? 40 : -40;
      pump.chargeSites = [[wx, CY - 4, CZ, chg], [wx, CY + 4, CZ, chg]];
      let n = 0;
      for (let dy = -5; dy <= 5; dy++) for (let dz = -5; dz <= 5; dz++) {
        wset(wx, CY + dy, CZ + dz, 6, 140); wset(wx, CY + dy, CZ + dz, 7, 140);
        cset(wx, CY + dy, CZ + dz, chg); n++;
      }
      return n;
    }
    case 'laser': {
      pump.laserCells = [];
      for (const d of [-1, 0, 1]) {
        const kx = CX + d, ky = CY + d, kz = CZ;
        mset(kx, ky, kz, 256);
        for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 128);
        pump.laserCells.push([kx, ky, kz]);
      }
      pump.beam = true;
      return 3;
    }
    case 'pair': return seedWound(CX - 6, CY, CZ, 1) + seedWound(CX + 6, CY, CZ, -1);
    case 'quark': { pump.on = true; pump.at = [CX, CY, CZ]; return seedWound(CX, CY, CZ, -1, 50); }
    case 'meson': {
      let n = seedWound(CX - 6, CY, CZ, 1) + seedWound(CX + 6, CY, CZ, 1);
      let x = CX - 4, y = CY, i = 0;
      while (x <= CX + 4) {
        for (let e = 0; e < 13; e++) { wset(x, y, CZ, 2 * e, 25); wset(x, y, CZ, 2 * e + 1, 25); }
        wset(x, y, CZ, i % 2 ? 8 : 6, 200); x += 1; y += i % 2 ? -1 : 1; i++; n++;
      }
      return n;
    }
    case 'proton': {
      const A = [CX, CY - 6, CZ], B = [CX - 6, CY + 6, CZ], C = [CX + 6, CY + 6, CZ];
      let n = seedWound(...A, 1) + seedWound(...B, 1) + seedWound(...C, 1);
      n += seedBond(A[0], A[1], A[2], B[0], B[1], B[2]);
      n += seedBond(B[0], B[1], B[2], C[0], C[1], C[2]);
      n += seedBond(C[0], C[1], C[2], A[0], A[1], A[2]);
      return n;
    }
    case 'zoo': {
      let n = seedLump(CX - 10, CY, CZ);
      n += seedRing(CX - 2, CY - 1, CZ, 0);
      n += seedWound(CX + 10, CY, CZ, 1);
      return n;
    }
    default: return 0;
  }
}

/* per-tick inject — pump/charge/laser/beam fixtures */
const FEED_NU = 96;
function inject() {
  if (pump.chargeSites)
    for (const [cx, cy, cz, chg] of pump.chargeSites)
      for (let dz = -4; dz <= 4; dz++) for (let dy = -4; dy <= 4; dy++) for (let dx = -1; dx <= 1; dx++)
        cset(cx + dx, cy + dy, cz + dz, chg);
  if (pump.on && pump.at) {
    const [tx, ty, tz] = pump.at;
    for (let k = 0; k < 4; k++) {
      const jx = tx - 10 + ((k * 7) & 3), jy = ty - 10 + ((k * 5) & 3);
      let [sx, sy, sz] = evenSnap(jx, jy, tz + (k & 1));
      if (sx < 1 || sx >= W3 - 1 || sy < 1 || sy >= H3 - 1 || sz < 1 || sz >= D3 - 1) continue;
      const cur = q._moore26_packet_get(sx, sy, sz, 6), cap = pump.rate || 8;
      if (cur < cap) { pset(sx, sy, sz, 6, cur + 4); nuset(sx, sy, sz, 6, FEED_NU); }
    }
  }
  if (pump.laserCells)
    for (const [kx, ky, kz] of pump.laserCells)
      for (let c = 6; c < 18; c++) wset(kx, ky, kz, c, 128);
  if (pump.beam) {
    /* {1,1,0} diagonal stream — source offset DOWN by the travel
     * distance so the beam climbs +y through the core, matching
     * main.js's evenSnap(2, CY - (CX - 2) + dy, CZ + dz) slab */
    for (let dy = -2; dy <= 2; dy++) for (let dz = -1; dz <= 1; dz++) {
      const [sx, sy, sz] = evenSnap(2, CY - (CX - 2) + dy, CZ + dz);
      if (sy < 1 || sy >= H3 - 1 || sz < 1 || sz >= D3 - 1) continue;
      const cur = q._moore26_packet_get(sx, sy, sz, 6);
      if (cur < 10) { pset(sx, sy, sz, 6, cur + 2); nuset(sx, sy, sz, 6, 32); }
    }
  }
  if (pump.fuse) {
    /* fuse ramp: +1 winding/member/tick to 128 — the engine's
     * fracture gate then fires ev6 (mirrors main.js) */
    let done = true;
    for (const [fx, fy, fz] of pump.fuse) {
      const a = q._moore26_winding_get(fx, fy, fz, 6);
      if (a < 128) { wset(fx, fy, fz, 6, a + 1); wset(fx, fy, fz, 7, a + 1); done = false; }
    }
    if (done) pump.fuse = null;
  }
}

const SCENS = ['vacuum', 'walker', 'glide', 'ring', 'tube', 'lump', 'buckle',
  'link', 'pair', 'attract', 'repel', 'quark', 'laser', 'meson', 'proton', 'zoo'];

for (const s of SCENS) {
  if (ONLY && !ONLY.includes(s)) continue;
  initM26(q, W3, H3, D3);
  const seeded = seedScenario(s);
  const t0 = totals(q, W3);
  /* circular-mean centroid — the naive linear mean lands mid-grid when
   * a blob straddles the torus seam, which makes a walking knot read
   * as oscillating. Only used for the walk metric. */
  const ccen = () => {
    let s = 0, c = 0, n = 0;
    for (let z = 0; z < W3; z++) for (let y = 0; y < W3; y++) for (let x = 0; x < W3; x++) {
      const m = q._moore26_mass_get(x, y, z); if (!m) continue;
      const a = (x / W3) * 2 * Math.PI; s += Math.sin(a) * m; c += Math.cos(a) * m; n += m;
    }
    if (!n) return -1;
    const a = Math.atan2(s, c);
    return ((a < 0 ? a + 2 * Math.PI : a) / (2 * Math.PI)) * W3;
  };
  const cx0 = ccen();
  let minMass = t0.mass;
  let walk = 0, cxp = cx0;   /* wrap-aware cumulative drift: the torus
    makes naive cx1-cx0 meaningless — accumulate shortest-arc deltas */
  for (let t = 0; t < TICKS; t++) {
    inject();
    q._moore26_tick();
    if ((t & 7) === 7) {
      const c = ccen();
      if (c >= 0 && cxp >= 0) walk += ((c - cxp + W3 / 2) % W3 + W3) % W3 - W3 / 2;
      cxp = c;
    }
    if ((t & 31) === 31) { const m = totals(q, W3).mass; if (m < minMass) minMass = m; }
  }
  const t1 = totals(q, W3);
  const drift = cx0 >= 0 ? walk.toFixed(1) : 'n/a';
  console.log(
    `${s.padEnd(7)} seeded=${String(seeded).padStart(3)} ` +
    `mass ${t0.mass} -> ${t1.mass} (min ${minMass})  wind ${t0.wind} -> ${t1.wind}  ` +
    `phot ${t0.phot} -> ${t1.phot}  heat ${t0.heat} -> ${t1.heat}  driftX=${drift}  ` +
    `ev[conf=${ev(q, 3)} emit=${ev(q, 4)} annih=${ev(q, 9)} fuse=${ev(q, 6)}]`
  );
}
