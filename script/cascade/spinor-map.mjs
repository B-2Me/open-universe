/* spinor-map.mjs — the moore26 -> Gamma6 mapping study (Gemini's
 * two dynamical gates).
 *
 * The C^2 manifold is NOT per-site phase x parity x sheet (abelian
 * bits cannot rotate continuously).  Per Gemini: it lives on an
 * extended bound lump — its 3D winding direction w-hat in S^2 plus
 * its 720-degree double-cover phase gamma — the Hopf chart
 *   |psi(w,g)> = e^{ig/2}(cos(th/2)|0> + e^{i ph} sin(th/2)|1>).
 *
 * Extraction:
 *   w  = L/|L|,  L = SUM_cells (r - rbar) x v_cell over the lump's
 *        mass-bearing cells;  v_cell = SUM_c (winding[c]-winding[c^1])
 *        * QChannelVec[c]  (net directedness — a lump with net
 *        circulation has a definite w; the symmetric seedLump ball
 *        does not).
 *   g  = mass-weighted circular mean of phase[] (u32, 0..511 =
 *        the 720-degree register) over the same cells.
 *
 * Seed: a vortex-textured lump — R=3 ball, mass=256, and on each
 * cell directed winding on the edge channel best aligned with the
 * local circulation direction t = axis x (r - rbar).  For axis=z
 * the expected extraction is w ~ +z and V (net flow) ~ 0.
 *
 * Cells:
 *   A. extraction + stability — does the vortex lump hold w over
 *      quiet ticks, and what does gamma do (drift? lock? decay)?
 *   B. transport gate — thrust kicks along face/edge directions:
 *      does w reorient covariantly with translation direction
 *      (a consistent connection), translate rigidly (vector), or
 *      scramble (no structure)?  Also a torque-kick pair
 *      (opposite momenta at offset blocks).
 *   C. collision gate — two vortex lumps on a collision course:
 *      do (wA,gA),(wB,gB) exchange/mix continuously with norms
 *      preserved (Heisenberg-exchange-like) or add/reconnect
 *      classically (vector sum) or destroy?
 *
 * Usage: node script/cascade/spinor-map.mjs [--w=64] [--ticks=120]
 */
import { loadM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = parseInt(arg('w', '64')), TICKS = parseInt(arg('ticks', '120'));
const PADV = parseInt(arg('phaseadv', '4'));    // qPhaseAdv: the bound
const C = W >> 1;                                // clock's tick rate
q._moore26_init(W, W, W);
if (!q._moore26_grid_ready()) { console.error('init failed'); process.exit(1); }
q._moore26_phase_adv_set(PADV);

// ---- channel geometry (mirrors QChannelVec) ----
const CV = [
  [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
  [1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
  [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
  [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1],
  [1,1,1],[-1,-1,-1],[1,1,-1],[-1,-1,1],
  [1,-1,1],[-1,1,-1],[1,-1,-1],[-1,1,1]];
const EDGE0 = 6, EDGE1 = 17;      // the 12 FCC transport channels

const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm = a => Math.hypot(...a);

// ---- seed a vortex-textured lump at (cx,cy,cz) with spin axis `ax` ----
function seedVortex(cx, cy, cz, ax, R = 3, LM = 256, LW = 96) {
  let n = 0;
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx*dx + dy*dy + dz*dz > R*R || (dx === 0 && dy === 0 && dz === 0)) continue;
    const r = [dx, dy, dz];
    const t = cross(ax, r);                       // circulation dir
    if (norm(t) < 0.5) continue;                  // on-axis cells: no wind
    let best = -1, bd = -1;
    for (let c = EDGE0; c <= EDGE1; c++) {        // wind the transport
      const d = dot(CV[c], t) / norm(t);          //  channels only
      if (d > bd) { bd = d; best = c; }
    }
    const x = cx+dx, y = cy+dy, z = cz+dz;
    q._moore26_mass_set(x, y, z, LM);
    q._moore26_winding_set(x, y, z, best, LW);
    n++;
  }
  return n;
}

// ---- extract (w, g, V, mass) over a spherical ROI around (cx,cy,cz) ----
function extract(cx, cy, cz, RR = 6) {
  let M = 0, rbar = [0,0,0];
  const cells = [];
  for (let dz = -RR; dz <= RR; dz++) for (let dy = -RR; dy <= RR; dy++) for (let dx = -RR; dx <= RR; dx++) {
    const x = cx+dx, y = cy+dy, z = cz+dz;
    if (x < 1 || y < 1 || z < 1 || x >= W-1 || y >= W-1 || z >= W-1) continue;
    const m = q._moore26_mass_get(x, y, z);
    if (m > 0) { cells.push([x,y,z,m]); M += m;
      rbar[0] += x*m; rbar[1] += y*m; rbar[2] += z*m; }
  }
  if (!M) return { w: null, g: 0, V: [0,0,0], M: 0, n: 0 };
  rbar = rbar.map(v => v / M);
  const L = [0,0,0], V = [0,0,0];
  let cs = 0, sn = 0;
  for (const [x,y,z,m] of cells) {
    const v = [0,0,0];
    for (let c = 0; c < 26; c++) {
      const wPlus = q._moore26_winding_get(x,y,z,c);
      const wMinus = q._moore26_winding_get(x,y,z,c^1);
      const net = wPlus - wMinus;
      if (net) { v[0] += net*CV[c][0]; v[1] += net*CV[c][1]; v[2] += net*CV[c][2]; }
    }
    const r = [x-rbar[0], y-rbar[1], z-rbar[2]];
    const t = cross(r, v);
    L[0] += t[0]; L[1] += t[1]; L[2] += t[2];
    V[0] += v[0]; V[1] += v[1]; V[2] += v[2];
    const ph = q._moore26_phase_get(x, y, z) & 511;
    const ang = ph * (2*Math.PI/256);            // 512 = 720deg cover
    cs += m*Math.cos(ang); sn += m*Math.sin(ang);
  }
  const Ln = norm(L);
  return { w: Ln > 1e-9 ? L.map(v => v/Ln) : null, Ln,
           g: Math.atan2(sn, cs), V, M, n: cells.length, rbar };
}

console.log('=== spinor-map : bound-lump (w, gamma) -> Gamma6 gates ===');

// ---------- A. extraction + stability ----------
const AX = [0,0,1];
const nSeed = seedVortex(C, C, C, AX);
console.log(`A. vortex lump seeded on ${nSeed} cells (axis +z, R=3, LW=96)`);
const probe = t => {
  const e = extract(C, C, C);
  const w = e.w ? e.w.map(v => v.toFixed(3)).join(',') : 'none';
  console.log(`   t=${String(t).padStart(4)}  w=(${w})  |L|=${e.Ln.toFixed(0)}  g=${e.g.toFixed(3)}  |V|=${norm(e.V).toFixed(0)}  M=${e.M}  cells=${e.n}`);
  return e;
};
console.log('   t | w axis | |L| | gamma | |V| | mass | cells');
probe(0);
for (let t = 1; t <= TICKS; t++) { q._moore26_tick(); if (t % 20 === 0) probe(t); }
const eA = probe(TICKS);

// ---------- B. transport gate ----------
// Kick arms (fresh init per arm for clean deltas): face kicks on
// pairs 0,1,2 (x/y/z), an edge kick on pair 3 (+xy), and a torque
// pair (opposite y-momenta at +-4 x).  Question: does w reorient
// COVARIANTLY with translation direction (a consistent connection),
// stay rigid (vector transport), or scramble (no structure)?
console.log('\nB. transport gate — kick -> (w, gamma) response:');
const kick = (cx, cy, cz, pair, amt) => {
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const odd = ((cx+dx+cy+dy+cz+dz) & 1) !== 0;
    q._moore26_momentum_at_set(cx+dx, cy+dy, cz+dz, pair, (odd ? 3200 : 400) * amt);
  }
};
const fmt = e => e.w ? `w=(${e.w.map(v=>v.toFixed(2)).join(',')}) g=${e.g.toFixed(2)} M=${e.M}` : `w=none M=${e.M}`;
for (const [label, fn] of [
    ['+x face kick  ', () => kick(C, C, C, 0, 1)],
    ['+y face kick  ', () => kick(C, C, C, 1, 1)],
    ['+z face kick  ', () => kick(C, C, C, 2, 1)],
    ['+xy edge kick ', () => kick(C, C, C, 3, 1)],
    ['torque (z-axis)', () => { kick(C+4, C, C, 1, 1); kick(C-4, C, C, 1, -1); }],
  ]) {
  q._moore26_init(W, W, W);
  seedVortex(C, C, C, AX);
  for (let t = 0; t < 20; t++) q._moore26_tick();
  const e0 = extract(C, C, C);
  fn();
  q._moore26_momentum_set(255);
  for (let t = 0; t < 60; t++) q._moore26_tick();
  // centroid may have moved — re-extract around the moved lump
  const cm = extract(C, C, C, 20);              // wide ROI to find it
  const cc = cm.rbar ? cm.rbar.map(v => Math.round(v)) : [C, C, C];
  const e1 = extract(cc[0], cc[1], cc[2]);
  const dw = (e0.w && e1.w) ? (1 - dot(e0.w, e1.w)) : NaN;
  const disp = cm.rbar ? norm([cm.rbar[0]-C, cm.rbar[1]-C, cm.rbar[2]-C]) : NaN;
  console.log(`   ${label} before ${fmt(e0)}  ->  after ${fmt(e1)}   1-w.w'=${isNaN(dw) ? '—' : dw.toFixed(3)}  dg=${(e1.g - e0.g).toFixed(2)}  disp=${isNaN(disp) ? '—' : disp.toFixed(2)}`);
}

// ---------- C. collision gate ----------
// Two vortex lumps seeded adjacent (sep 8 = R3+R3+2) — direct
// contact interaction, no transport needed.  Arms: same-axis (+z,+z)
// and anti-aligned (+z,-z).  Exchange signature: wA,wB mix
// continuously with norms preserved; classical: vector-add or
// reconnection; the combined object's w tells which.
console.log('\nC. collision gate — adjacent vortex pair, direct contact:');
for (const [label, axB] of [['aligned (+z,+z)', [0,0,1]], ['anti-aligned (+z,-z)', [0,0,-1]]]) {
  q._moore26_init(W, W, W);
  q._moore26_phase_adv_set(PADV);
  const SA = C - 4, SB = C + 4;
  seedVortex(SA, C, C, [0,0,1]);
  seedVortex(SB, C, C, axB);
  console.log(`   ${label}:`);
  console.log('     t | wA | wB | wA.wB | M_A M_B | merged w');
  for (let t = 0; t <= 100; t += 20) {
    for (let k = 0; k < (t ? 20 : 0); k++) q._moore26_tick();
    const eA2 = extract(SA, C, C, 5), eB2 = extract(SB, C, C, 5);
    const eM = extract(C, C, C, 12);
    const wA = eA2.w ? eA2.w.map(v=>v.toFixed(2)).join(',') : 'gone';
    const wB = eB2.w ? eB2.w.map(v=>v.toFixed(2)).join(',') : 'gone';
    const wM = eM.w ? eM.w.map(v=>v.toFixed(2)).join(',') : '—';
    const ww = (eA2.w && eB2.w) ? dot(eA2.w, eB2.w).toFixed(2) : '—';
    console.log(`     ${String(t).padStart(3)} | (${wA}) | (${wB}) | ${ww} | ${eA2.M} ${eB2.M} | (${wM})`);
  }
}

// ---------- D. the walker arm — a genuinely mobile composite ----------
// moore26's deep constraint: committed winding can't hop — the
// exoskeleton is stationary medium.  What MOVES is mass + phase +
// bonds.  The walker (bonded triad: three odd masses linked by
// committed conduits, drift + bond_share + vol_route) carries a
// SHAPE axis — its inertia principal direction — plus bound phase.
// Gate question restated for a mobile carrier: does the body's
// axis hold/precess under its own locomotion, and what does its
// clock do?  (w here = shape axis, an unoriented line — SO(3)/Z2.)
console.log('\nD. walker arm — mobile composite (shape axis + gamma):');
q._moore26_init(W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(PADV);
{
  const cx = C - 7, cy = Math.max(2, C - 8), cz = C;
  const members = [[cx-2, cy, cz], [cx, cy, cz], [cx+2, cy, cz]];
  for (const [kx, ky, kz] of [[cx-1, cy, cz], [cx+1, cy, cz]])
    for (let c = 6; c < 18; c++) q._moore26_winding_set(kx, ky, kz, c, 64);
  for (const [x, y, z] of members) {
    q._moore26_mass_set(x, y, z, 200);
    q._moore26_momentum_at_set(x, y, z, 3, 3200);
  }
  console.log(`   walker seeded at cx=${cx}: 3 masses + 2 conduits`);
  // shape-axis extraction: principal axis of the mass covariance
  const shapeAxis = (cx0, cy0, cz0, RR) => {
    let M = 0, rbar = [0,0,0]; const cells = [];
    for (let dz = -RR; dz <= RR; dz++) for (let dy = -RR; dy <= RR; dy++) for (let dx = -RR; dx <= RR; dx++) {
      const x = cx0+dx, y = cy0+dy, z = cz0+dz;
      if (x<1||y<1||z<1||x>=W-1||y>=W-1||z>=W-1) continue;
      const m = q._moore26_mass_get(x, y, z);
      if (m > 0) { cells.push([x,y,z,m]); M += m;
        rbar[0]+=x*m; rbar[1]+=y*m; rbar[2]+=z*m; }
    }
    if (!M || cells.length < 2) return null;
    rbar = rbar.map(v=>v/M);
    const I = [[0,0,0],[0,0,0],[0,0,0]];
    for (const [x,y,z] of cells) {
      const r = [x-rbar[0], y-rbar[1], z-rbar[2]];
      for (let i=0;i<3;i++) for (let j=0;j<3;j++) I[i][j] += r[i]*r[j];
    }
    // power iteration for the largest eigvec (elongation axis)
    let v = [1, 0.3, 0.2];
    for (let k = 0; k < 40; k++) {
      const nv = [0,0,0];
      for (let i=0;i<3;i++) for (let j=0;j<3;j++) nv[i]+=I[i][j]*v[j];
      const n = norm(nv); v = nv.map(x=>x/n);
    }
    return { axis: v, rbar, M, n: cells.length };
  };
  let wcx = cx, wcy = cy, wcz = cz;
  const wprobe = t => {
    const s = shapeAxis(Math.round(wcx), Math.round(wcy), Math.round(wcz), 12);
    if (!s) { console.log(`   t=${t}  walker gone`); return; }
    wcx = s.rbar[0]; wcy = s.rbar[1]; wcz = s.rbar[2];
    // gamma over the body's cells
    let cs = 0, sn = 0, M = 0;
    for (let dz = -6; dz <= 6; dz++) for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const x = Math.round(s.rbar[0])+dx, y = Math.round(s.rbar[1])+dy, z = Math.round(s.rbar[2])+dz;
      if (x<0||y<0||z<0||x>=W||y>=W||z>=W) continue;
      const m = q._moore26_mass_get(x, y, z); if (!m) continue;
      const ph = q._moore26_phase_get(x, y, z) & 511;
      const ang = ph * (2*Math.PI/256); cs += m*Math.cos(ang); sn += m*Math.sin(ang); M += m;
    }
    const g = M ? Math.atan2(sn, cs) : 0;
    console.log(`   t=${String(t).padStart(3)}  axis=(${s.axis.map(v=>v.toFixed(2)).join(',')})  c=(${s.rbar.map(v=>v.toFixed(1)).join(',')})  g=${g.toFixed(2)}  M=${s.M}  cells=${s.n}`);
  };
  for (let t = 0; t <= 60; t += 10) {
    for (let k = 0; k < (t ? 10 : 0); k++) q._moore26_tick();
    wprobe(t);
  }
}
