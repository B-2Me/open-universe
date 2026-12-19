// composite-dimer.mjs — queue item 4: bound-state retention at
// COMPOSITE scale. The 2-cell spin-dimer verified the oddFrame
// hyperfine force (+/-k on the bond axis, Newton-III exact) but its
// dimer de-bonded at t~16-24: hops are face-diagonal parity-preserving
// moves, so one hop leaves the pair non-face-aligned — no distance-2
// conduit, no bond, no force. This harness gives the bond spatial
// redundancy: a "bond slab" of committed conduit cells painted across
// the interface gap lets re-forming pairs keep finding valid midpoints.
//
//   A = R=3 lump at (28,32,32), fA=0    B = R=3 lump at (36,32,32), fB
//   gap conduit slab: x in {32,33}, (y-32)^2+(z-32)^2 <= SLAB_R^2,
//   winding pair (0,1) = 120 (Meissner-locked < qSat, GF=120 -> dot
//   floor 56 stays committed after the defect shed).
//
//   arms: updn (fA=0 fB=1 dot=-4 attract), upup (+4 repel),
//         orth (dot=0), off (sc=0), noslab (updn, no slab seeded —
//         bare single-bond baseline matching the 2-cell dimer).
//
//   telemetry per epoch: 6-connected mass components (cells, mass,
//   centroid, frame census), separation of the two largest, live
//   cross-component bond count (odd-odd distance-2 pairs over
//   committed conduits with dot!=0), Ebox ledger, exp0.
//
//   node script/cascade/composite-dimer.mjs [--sc=4] [--em=1]
//        [--ticks=60] [--wsite=6] [--slab=4] [--volroute=1]
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const DIM = 64;
const SC = +arg('sc', 4), EM = +arg('em', 1), T = +arg('ticks', 60);
const WSITE = +arg('wsite', 6), BM = +arg('mass', 256), R = +arg('r', 3);
const SLAB_R = +arg('slab', 4), SLAB_W = +arg('slabw', 120);
const GF = +arg('gf', 120), VR = +arg('volroute', 1), BS = +arg('bondshare', 0);
const PC = +arg('parcore', 0), VISC = +arg('visc', 0), BP = +arg('bondpar', 0);
const KICK = +arg('kick', 0), ODDONLY = +arg('oddonly', 0);
const GEO = arg('geo', 'spheres');
const A = [28, 32, 32], B = [36, 32, 32];

/* flat-face composite: block of mass+winding cells. --geo=slabs puts
 * A x in {27..30}, B x in {32..35} (y,z in 29..34): every odd cell on
 * the x=30 face pairs with its x=32 counterpart through the committed
 * conduit plane x=31 -> ~18 parallel cross-bonds. */
function block(x0, x1, y0, y1, z0, z1, mass, wsite, f) {
  for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      /* oddonly: mass only on the odd sublattice — even cells carry
       * no relay, so painted even-mass is a static scaffold the
       * translating skeleton shears off (flight jettisons ~45%) */
      const odd = (x + y + z) & 1;
      if (!ODDONLY || odd) q._moore26_mass_set(x, y, z, mass);
      if (wsite) for (let e = 3; e < 6; e++) {
        q._moore26_winding_set(x, y, z, 2 * e, wsite);
        q._moore26_winding_set(x, y, z, 2 * e + 1, wsite);
      }
      if (odd && f !== null)
        q._moore26_odd_frame_set(x, y, z, f === 'chk' ? CHK(x, y, z) : f);
      if (BP && (!ODDONLY || odd)) q._moore26_bondpar_set(x, y, z, BP);
    }
}

function lump(cx, cy, cz, mass, wsite, R, f) {
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy + dz * dz > R * R) continue;
      const x = cx + dx, y = cy + dy, z = cz + dz;
      const odd = (x + y + z) & 1;
      if (!ODDONLY || odd) q._moore26_mass_set(x, y, z, mass);
      if (wsite) for (let e = 3; e < 6; e++) {
        q._moore26_winding_set(x, y, z, 2 * e, wsite);
        q._moore26_winding_set(x, y, z, 2 * e + 1, wsite);
      }
      if (odd && f !== null)
        q._moore26_odd_frame_set(x, y, z, f === 'chk' ? CHK(x, y, z) : f);
      if (BP && (!ODDONLY || odd)) q._moore26_bondpar_set(x, y, z, BP);
    }
}
/* antiferromagnetic frame order: odd cells take f in {0,1} by
 * ((x+y+z-1)/2)&1 — every +-2 face neighbor flips, so EVERY interior
 * distance-2 pair is conjugate-sheet (dot=-4 attract) instead of the
 * same-sheet +4 repulsion that detonates a uniform-frame composite. */
const CHK = (x, y, z) => ((x + y + z - 1) >> 1) & 1;
function slab(xc, cy, cz, r, w) {
  for (let dz = -r; dz <= r; dz++) for (let dy = -r; dy <= r; dy++) {
    if (dy * dy + dz * dz > r * r) continue;
    for (const x of xc) {
      q._moore26_winding_set(x, cy + dy, cz + dz, 0, w);
      q._moore26_winding_set(x, cy + dy, cz + dz, 1, w);
    }
  }
}

/* components over mass>0 cells; oddonly uses 18-connectivity (odd
 * cells adjoin through the 12 edge hops of the transport graph, not
 * faces); default 6-connectivity. Sorted by mass desc. */
function components() {
  const M = new Map();
  for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
    const m = q._moore26_mass_get(x, y, z);
    if (m > 0) M.set(x + y * DIM + z * DIM * DIM, [x, y, z, m]);
  }
  const seen = new Set(), comps = [];
  const DIRS = ODDONLY
    ? [[1, 1, 0], [-1, -1, 0], [1, -1, 0], [-1, 1, 0],
       [1, 0, 1], [-1, 0, -1], [1, 0, -1], [-1, 0, 1],
       [0, 1, 1], [0, -1, -1], [0, 1, -1], [0, -1, 1]]
    : [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, s] of M) {
    if (seen.has(k)) continue;
    const stack = [s]; seen.add(k);
    let cells = 0, mass = 0, sx = 0, sy = 0, sz = 0;
    while (stack.length) {
      const [x, y, z, m] = stack.pop();
      cells++; mass += m; sx += x * m; sy += y * m; sz += z * m;
      for (const d of DIRS) {
        const nk = (x + d[0]) + (y + d[1]) * DIM + (z + d[2]) * DIM * DIM;
        if (!seen.has(nk) && M.has(nk)) { seen.add(nk); stack.push(M.get(nk)); }
      }
    }
    comps.push({ cells, mass, cx: sx / mass, cy: sy / mass, cz: sz / mass });
  }
  comps.sort((a, b) => b.mass - a.mass);
  return comps;
}

/* live bond census: odd-odd distance-2 pairs (d=0..5, ni2>si) with a
 * committed conduit midpoint. {pairs, att=internal, cross} — cross =
 * pairs whose endpoints sit in different top components. */
const COMMIT = 32;
function bondCensus(comps) {
  const compOf = new Map(); // cell idx -> nearest component rank
  /* assign each mass cell to its NEAREST component centroid */
  compOf.clear();
  for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
    if (!q._moore26_mass_get(x, y, z)) continue;
    let bi = -1, bd = 1e9;
    for (let i = 0; i < Math.min(comps.length, 8); i++) {
      const c = comps[i],
            d2 = (x - c.cx) ** 2 + (y - c.cy) ** 2 + (z - c.cz) ** 2;
      if (d2 < bd) { bd = d2; bi = i; }
    }
    if (bi >= 0) compOf.set(x + y * DIM + z * DIM * DIM, bi);
  }
  let pairs = 0, att = 0, rep = 0, cross = 0;
  for (let z = 1; z < DIM - 1; z++) for (let y = 1; y < DIM - 1; y++) for (let x = 1; x < DIM - 1; x++) {
    if (!((x + y + z) & 1)) continue;                 /* odd cells only */
    if (!q._moore26_mass_get(x, y, z)) continue;
    const si = x + y * DIM + z * DIM * DIM;
    for (let d = 0; d < 6; d++) {
      const nx2 = x + 2 * ((d === 0) - (d === 1)),
            ny2 = y + 2 * ((d === 2) - (d === 3)),
            nz2 = z + 2 * ((d === 4) - (d === 5));
      if (nx2 < 0 || nx2 >= DIM || ny2 < 0 || ny2 >= DIM || nz2 < 0 || nz2 >= DIM) continue;
      const ni2 = nx2 + ny2 * DIM + nz2 * DIM * DIM;
      if (ni2 <= si) continue;
      if (!q._moore26_mass_get(nx2, ny2, nz2)) continue;
      const cx2 = x + ((d === 0) - (d === 1)),
            cy2 = y + ((d === 2) - (d === 3)),
            cz2 = z + ((d === 4) - (d === 5));
      let mn = 0;
      for (let e2 = 0; e2 < 13; e2++) {
        const a = q._moore26_winding_get(cx2, cy2, cz2, 2 * e2),
              b = q._moore26_winding_get(cx2, cy2, cz2, 2 * e2 + 1),
              mm = a < b ? a : b;
        if (mm > mn) mn = mm;
      }
      if (mn < COMMIT) continue;
      pairs++;
      const ca = compOf.get(si), cb = compOf.get(ni2);
      if (ca !== undefined && cb !== undefined && ca !== cb) cross++;
      else att++;
    }
  }
  return { pairs, att, rep, cross };
}

console.log(`=== composite-dimer [${GEO}]: ${GEO === 'slabs' ? 'A=27..30 B=32..35 face 6x6' : `R=${R} A=${A} B=${B} (dx=8)`}, mass=${BM} wsite=${WSITE}, slab=${SLAB_W}, sc=${SC} em=${EM} gf=${GF} vr=${VR} bs=${BS} pc=${PC} visc=${VISC} bp=${BP} oo=${ODDONLY} ${T}t ===`);
const ARMS = [
  { tag: 'checker', fB: 'chk', sc: SC, slab: 1 }, /* AFM order: all pairs attract */
  { tag: 'lonechk', fB: 'chk', sc: SC, slab: 0, lone: 1 }, /* one AFM slab, no partner */
  { tag: 'updn',   fB: 1, sc: SC, slab: 1 },   /* cross-bond attract  */
  { tag: 'upup',   fB: 0, sc: SC, slab: 1 },   /* cross-bond repel    */
  { tag: 'orth',   fB: 2, sc: SC, slab: 1 },   /* cross-bond null     */
  { tag: 'off',    fB: 1, sc: 0,  slab: 1 },   /* dial-off control    */
];
const ONLY = arg('only', '');
for (const arm of ARMS) {
  if (ONLY && arm.tag !== ONLY) continue;
  initM26(q, DIM, DIM, DIM);
  q._moore26_momentum_set(255);
  q._moore26_spin_couple_set(arm.sc);
  q._moore26_energy_mass_set(EM);
  q._moore26_vac_flight_set(1);
  q._moore26_openbox_set(1);
  q._moore26_attract_set(1);
  q._moore26_ground_floor_set(GF);
  q._moore26_welltune_set(28, 3);
  q._moore26_vol_route_set(VR);
  q._moore26_bond_share_set(BS);
  q._moore26_parcore_set(PC);
  q._moore26_visc_set(VISC);
  const fA = arm.fB === 'chk' ? 'chk' : 0;
  if (GEO === 'slabs') {
    block(27, 30, 29, 34, 29, 34, BM, WSITE, fA);
    if (!arm.lone) block(32, 35, 29, 34, 29, 34, BM, WSITE, arm.fB);
    if (arm.slab) for (let z = 28; z <= 35; z++) for (let y = 28; y <= 35; y++) {
      q._moore26_winding_set(31, y, z, 0, SLAB_W);
      q._moore26_winding_set(31, y, z, 1, SLAB_W);
    }
  } else {
    lump(...A, BM, WSITE, R, fA);
    if (!arm.lone) lump(...B, BM, WSITE, R, arm.fB);
    if (arm.slab) slab([32, 33], 32, 32, SLAB_R, SLAB_W);
  }
  if (KICK) for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++)
    for (let x = 0; x < DIM; x++)
      if (q._moore26_mass_get(x, y, z) > 0)
        q._moore26_momentum_at_set(x, y, z, 3, KICK);
  console.log(`  --- ${arm.tag} (fB=${arm.fB} sc=${arm.sc} slab=${arm.slab} kick=${KICK}) ---`);
  let eb0 = 0;
  for (let t = 0; t <= T; t++) {
    if (t) q._moore26_tick();
    if (t % 8 === 0 || t === T) {
      const comps = components();
      const bc = bondCensus(comps);
      let eb = 0, nuFly = 0;
      for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
        eb += q._moore26_mass_get(x, y, z) + q._moore26_heat_get(x, y, z);
        for (let c = 0; c < 26; c++) eb += q._moore26_winding_get(x, y, z, c);
        for (let c = 6; c < 18; c++) { const p = q._moore26_packet_get(x, y, z, c); if (p) nuFly += p * q._moore26_packet_nu_get(x, y, z, c); }
      }
      const exp0 = q._moore26_export_get(0), ev86 = q._moore26_events(86), ev76 = q._moore26_events(76);
      if (!t) eb0 = eb;
      const c0 = comps[0], c1 = comps[1];
      const sep = c1 ? Math.hypot(c0.cx - c1.cx, c0.cy - c1.cy, c0.cz - c1.cz).toFixed(1) : '—';
      const cs = comps.slice(0, 3).map(c => `{${c.cells}c/${c.mass}@(${c.cx.toFixed(1)},${c.cy.toFixed(1)},${c.cz.toFixed(1)})}`).join(' ');
      console.log(`    t=${String(t).padStart(3)} n=${comps.length} sep=${sep} bonds=${bc.pairs}(int${bc.att}/x${bc.cross}) Ebox=${eb} dE=${eb - eb0} nuFly=${nuFly} exp0=${exp0} ev86=${ev86} ev76=${ev76} | ${cs}`);
    }
  }
}
