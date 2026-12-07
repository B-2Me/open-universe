/* membrane-casimir — quadratic wave pressure (qWavePress) on a 2-D
 * committed sheet: two parallel wall lines vs separation L.
 *
 * fluxcasimir3 was a 1-D wire (40 links, deg=2): it found discrete
 * resonance windows on a flat barrier shadow, not a smooth L-law.
 * The 2-D sheet (strain-membrane geometry: basis a=(1,1,0),
 * b=(1,-1,0) at CZ=16 — every interior cell deg=4) has a dense
 * transverse mode spectrum along b for each a-mode, so the
 * across-wall force vs L should smooth out if mode counting is
 * what drives it.
 *
 *   sheet  : (m,n) in [-HM,HM]^2 painted ch6,7=WEAR (committed,
 *            deg=4 interior). All sheet cells are x+y+z even —
 *            the transport sublattice.
 *   walls  : pin lines at m=m1=-L/2 and m2=+L/2 spanning the full
 *            sheet width — kappa-damped (leaky-Dirichlet mirrors);
 *            no flank around them inside the sheet.
 *   probes : the load cells — UNPAINTED odd-sublattice mass cells
 *            at wallcell+-(1,0,0), exactly the fluxcasimir3 off-wire
 *            straddle in a 45-deg-tilted frame. A -x-face probe of
 *            wall (m1,n) is face-adjacent to sheet cells wc(+x),
 *            (m1-1,n)=exterior(-y), (m1,n-1)=wall(-y): reads the
 *            EXTERIOR-side press; +x face reads the interior side.
 *            Mass=plate => hop gate pr=0; momentum sampled (all
 *            pairs -> fx,fy -> a=(1,1,0) component) then zeroed
 *            per tick => pinned, never saturates.
 *   bath   : sheet perimeter (|m|=HM or |n|=HM) fluxv white noise
 *            on axes 0..2 (T0=0) or coherent sine (T0>0). The bath
 *            floods everything; the cavity interior fills only
 *            through wall leakage.
 *   readout: press_out/in per wall from probe-line means; net
 *            inward force inF = press_out - press_in (positive =
 *            attraction). u_in/u_out = mean fluxV^2 interior vs
 *            painted exterior. tan = b-tangential probe press
 *            (control — should cancel).
 *
 *   controls: --kappa=0 (undamped pin lines), --walls=0 (no walls
 *            or probes — baseline ~0), T0=0 white vs sine.
 *
 * Run: node script/cascade/membrane-casimir.mjs
 *      [--Ls=4,6,8,10,12] [--vs=3] [--wp=15] [--amp=2500]
 *      [--settle=80] [--ticks=280] [--plate=30000] [--kappa=0.3]
 *      [--T0=0] [--HM=15] [--walls=1] [--seed=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64;
const idx = (x, y, z) => x + y * W + z * W * W, nb = q._moore26_node_size();
const I16 = () => new Int16Array(q.wasmMemory.buffer);
let rs0 = (+arg('seed', 1)) >>> 0 || 1;

const VS = +arg('vs', 3), WP = +arg('wp', 15), AMP = +arg('amp', 2500);
const SETTLE = +arg('settle', 80), TICKS = +arg('ticks', 280);
const PMASS = +arg('plate', 30000), WEAR = 64;
const LS = arg('Ls', '4,6,8,10,12').split(',').map(Number);
const T0 = +arg('T0', 0), KAPPA = +arg('kappa', 0.3);
const HM = +arg('HM', 15), WALLS = +arg('walls', 1);
const CX = 32, CY = 32, CZ = 16;            /* even parity */
const pos = (m, n) => [CX + m + n, CY + m - n, CZ];

/* momentum-pair -> (fx,fy) reconstruction: pairs 0,1 = face +-x,+-y;
 * pair 2 = +-z (out of plane, dropped); pairs 3-8 = edge dirs VE;
 * pairs 9-12 = corners (out of plane component, dropped). */
const PXY = [[1,0],[0,1],[0,0],[1,1],[1,-1],[1,0],[1,0],[0,1],[0,1]];
function readP(c) {
  let fx = 0, fy = 0;
  for (let e = 0; e < 9; e++) {
    const v = q._moore26_momentum_at_get(...c, e);
    fx += v * PXY[e][0]; fy += v * PXY[e][1];
  }
  return [fx, fy];
}

const FIXA = +arg('fixA', -999);            /* pin wall A: m1=FIXA,
    m2=m1+L — inA then isolates cavity width from rim proximity
    (symmetric mode moves BOTH walls toward the rim as L grows) */
function run(L, T0) {
  const m1 = FIXA > -HM ? FIXA : -(L >> 1), m2 = m1 + L;
  initM26(q, W, W, W);
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(WP);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  const rim = [], interior = [], exterior = [], wA = [], wB = [];
  const pOA = [], pIA = [], pIB = [], pOB = [];   /* probe lines */
  for (let m = -HM; m <= HM; m++) for (let n = -HM; n <= HM; n++) {
    const c = pos(m, n);
    q._moore26_winding_set(...c, 6, WEAR);
    q._moore26_winding_set(...c, 7, WEAR);
    if (Math.abs(m) === HM || Math.abs(n) === HM) { rim.push(c); continue; }
    if (m === m1) wA.push(c); else if (m === m2) wB.push(c);
    else (m > m1 && m < m2 ? interior : exterior).push(c);
  }
  if (WALLS) for (const c of wA) {
    /* -x face: sees exterior (m1-1) ; +x face: sees interior (m1+1) */
    const po = [c[0] - 1, c[1], c[2]], pi = [c[0] + 1, c[1], c[2]];
    q._moore26_mass_set(...po, PMASS); pOA.push(po);
    q._moore26_mass_set(...pi, PMASS); pIA.push(pi);
  }
  if (WALLS) for (const c of wB) {
    /* mirrored: +x face sees exterior (m2+1), -x face interior */
    const po = [c[0] + 1, c[1], c[2]], pi = [c[0] - 1, c[1], c[2]];
    q._moore26_mass_set(...po, PMASS); pOB.push(po);
    q._moore26_mass_set(...pi, PMASS); pIB.push(pi);
  }
  const allP = pOA.concat(pIA, pIB, pOB);
  let rs = rs0;
  const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  const pin = (c) => { for (let a = 0; a < 3; a++) {
    q._moore26_flux_set(...c, a, Math.round(q._moore26_flux_get(...c, a) * (1 - KAPPA)));
    q._moore26_fluxv_set(...c, a, Math.round(q._moore26_fluxv_get(...c, a) * (1 - KAPPA)));
  } };
  let eIn = 0, eOut = 0, n = 0, hopTick = 0;
  let soA = 0, siA = 0, siB = 0, soB = 0, tb = 0;
  for (let t = 1; t <= TICKS; t++) {
    for (const c of rim) for (let a = 0; a < 3; a++)
      q._moore26_fluxv_set(...c, a, T0 > 0
        ? Math.round(AMP * Math.sin(2 * Math.PI * t / T0))
        : Math.round(AMP * (2 * rnd() - 1)));
    if (WALLS && KAPPA > 0) { for (const c of wA) pin(c); for (const c of wB) pin(c); }
    q._moore26_tick();
    /* load-cell: sample this tick's deposit, then pin p=0 */
    const post = t > SETTLE;
    if (post) {
      for (const c of pOA) { const [fx, fy] = readP(c); soA += fx + fy; tb += fx - fy; }
      for (const c of pIA) { const [fx, fy] = readP(c); siA += fx + fy; }
      for (const c of pIB) { const [fx, fy] = readP(c); siB += fx + fy; }
      for (const c of pOB) { const [fx, fy] = readP(c); soB += fx + fy; }
    }
    for (const c of allP) for (let e = 0; e < 13; e++) q._moore26_momentum_at_set(...c, e, 0);
    if (post) {
      for (const c of allP)
        if (q._moore26_mass_get(...c) !== PMASS) { hopTick = t; break; }
      if (hopTick) break;
      n++;
      const p = q._moore26_state_pointer(), i16 = I16();
      const fv2 = (c) => { const b = p + idx(...c) * nb; let s = 0;
        for (let a = 0; a < 3; a++) { const v = i16[(b + OFF.fluxV + 2 * a) >> 1]; s += v * v; } return s; };
      for (const c of interior) eIn += fv2(c);
      for (const c of exterior) eOut += fv2(c);
    }
  }
  const rIn = eIn / (interior.length || 1), rOut = eOut / (exterior.length || 1);
  const den = (wA.length || 1) * (n || 1);
  /* Measured convention: the -x out-probe of the left wall reads
   * fa>0 (exterior bath pushes it toward +a = inward); the +x
   * in-probe reads fa<0 (interior bath pushes it back -a). So
   * press_out_A = soA/den, press_in_A = -siA/den; B mirrors. */
  const poA = soA / den, piA = -siA / den, poB = -soB / den, piB = siB / den;
  const inA = poA - piA, inB = poB - piB, tan = tb / den;
  console.log(`  L=${String(L).padStart(2)} T0=${String(T0).padStart(3)} kap=${KAPPA}` +
    `  u_in/u_out=${(rIn / (rOut || 1)).toFixed(3)}` +
    `  pA=${poA.toFixed(3)}/${piA.toFixed(3)} pB=${poB.toFixed(3)}/${piB.toFixed(3)}` +
    `  inA=${inA.toFixed(3)} inB=${inB.toFixed(3)} tan=${tan.toFixed(3)}` +
    (hopTick ? `  HOP@t=${hopTick}!` : ''));
  return inA;
}
console.log(`=== membrane-casimir: 2D sheet ${2 * HM + 1}x${2 * HM + 1}, wall-vs-wall force ===`);
console.log(`    wp=${WP} vs=${VS} amp=${AMP} pmass=${PMASS} walls=${WALLS} T0=${T0 || 'white'}`);
for (const L of LS) run(L, T0);
if (T0 > 0) for (const L of LS) run(L, 0);   /* white null after sine */
