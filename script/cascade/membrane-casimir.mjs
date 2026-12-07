/* membrane-casimir — quadratic wave pressure (qWavePress) on a 2-D
 * committed sheet: parallel wall lines vs separation L.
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
 *            deg=4 interior). All sheet cells x+y+z even —
 *            the transport sublattice.
 *   walls  : pin lines at m=m1,m2 (kappa-damped = leaky-Dirichlet
 *            mirrors) spanning the full sheet width.
 *            --walls=1 places ONLY wA (single-barrier shadow floor:
 *            inA is then the one-wall baseline to subtract).
 *   box    : --box=1 adds damped pin lines at n=+-L/2 between the
 *            m-walls — a closed LxL box; kills the open end-feed
 *            where rim cells at n=+-HM pump the cavity interior
 *            directly between the walls (a volume-pumping confound
 *            that scales with L).
 *   probes : the load cells — UNPAINTED odd-sublattice mass cells
 *            at wallcell+-(1,0,0) (the fluxcasimir3 straddle tilted
 *            45 deg): committed cells drain momentum through the
 *            conduit, so press must be read off-conduit. A -x-face
 *            probe of wall (m1,n) touches wc(+x), exterior (m1-1,n)
 *            (-y), wall (m1,n-1) (+y) — reads the exterior side;
 *            +x reads interior. Probe lines span |n|<=npr (default
 *            HM-2: trims the n=+-HM rim cells that otherwise touch
 *            the end probes diagonally — that corner contact was
 *            the tan~+53 offset).
 *            NOTE probes are ACTIVE absorbers: qWavePress debits
 *            fluxV per touching massive probe and JS zeroes it —
 *            at wp=15 the pinned probe curtain alone drains the
 *            bath (~kappa=0 control reads as a weak mirror).
 *            wp=18 drains 8x less: the non-invasive gauge setting.
 *   bath   : sheet perimeter fluxv white noise axes 0..2 (T0=0)
 *            or coherent sine (T0>0). --drive=rim (default): all
 *            perimeter cells; --drive=m: only |m|=HM columns —
 *            kills the n-end feed into open channels without
 *            closing the box.
 *   readout: press_out/in per wall from probe-line means; net
 *            inward force inF = press_out - press_in (positive =
 *            attraction). u_in/u_out = mean fluxV^2 interior vs
 *            painted exterior. tan = b-tangential probe press
 *            (control — should cancel away from rim contact).
 *
 * Run: node script/cascade/membrane-casimir.mjs
 *      [--Ls=4,6,8,10,12] [--vs=3] [--wp=15] [--amp=2500]
 *      [--settle=80] [--ticks=280] [--plate=30000] [--kappa=0.3]
 *      [--T0=0] [--HM=15] [--walls=2] [--box=0] [--drive=rim]
 *      [--fixA=-999] [--npr=13] [--seed=1]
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
const HM = +arg('HM', 15), WALLS = +arg('walls', 2);
const BOX = +arg('box', 0), DRIVE = arg('drive', 'rim');
const NPR = +arg('npr', HM - 2);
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
  const nB = L >> 1;                        /* box n-walls at +-nB */
  initM26(q, W, W, W);
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(WP);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  const rim = [], interior = [], exterior = [], wA = [], wB = [], wN = [];
  const pOA = [], pIA = [], pIB = [], pOB = [];   /* probe lines */
  const npm = BOX ? Math.min(NPR, nB - 1) : NPR; /* box: probes inside span */
  for (let m = -HM; m <= HM; m++) for (let n = -HM; n <= HM; n++) {
    const c = pos(m, n);
    q._moore26_winding_set(...c, 6, WEAR);
    q._moore26_winding_set(...c, 7, WEAR);
    if (Math.abs(m) === HM || (DRIVE === 'rim' && Math.abs(n) === HM)) {
      rim.push(c); continue;
    }
    if (WALLS >= 1 && m === m1) { wA.push([c, n]); continue; }
    if (WALLS >= 2 && m === m2) { wB.push([c, n]); continue; }
    if (BOX && Math.abs(n) === nB && m >= m1 && m <= m2) { wN.push(c); continue; }
    (m > m1 && m < m2 && (!BOX || Math.abs(n) < nB) ? interior : exterior).push(c);
  }
  for (const [c, n] of wA) {
    if (Math.abs(n) > npm) continue;
    /* -x face: sees exterior (m1-1) ; +x face: sees interior (m1+1) */
    const po = [c[0] - 1, c[1], c[2]], pi = [c[0] + 1, c[1], c[2]];
    q._moore26_mass_set(...po, PMASS); pOA.push(po);
    q._moore26_mass_set(...pi, PMASS); pIA.push(pi);
  }
  for (const [c, n] of wB) {
    if (Math.abs(n) > npm) continue;
    /* mirrored: +x face sees exterior (m2+1), -x face interior */
    const po = [c[0] + 1, c[1], c[2]], pi = [c[0] - 1, c[1], c[2]];
    q._moore26_mass_set(...po, PMASS); pOB.push(po);
    q._moore26_mass_set(...pi, PMASS); pIB.push(pi);
  }
  const allP = pOA.concat(pIA, pIB, pOB);
  const wAll = wA.map(w => w[0]).concat(wB.map(w => w[0]), wN);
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
    if (KAPPA > 0) for (const c of wAll) pin(c);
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
  const dA = (pOA.length || 1) * (n || 1), dB = (pOB.length || 1) * (n || 1);
  /* Measured convention: the -x out-probe of the left wall reads
   * fa>0 (exterior bath pushes it toward +a = inward); the +x
   * in-probe reads fa<0 (interior bath pushes it back -a). So
   * press_out_A = soA/den, press_in_A = -siA/den; B mirrors. */
  const poA = soA / dA, piA = -siA / dA, poB = -soB / dB, piB = siB / dB;
  const inA = poA - piA, inB = poB - piB, tan = tb / dA;
  console.log(`  L=${String(L).padStart(2)} T0=${String(T0).padStart(3)} kap=${KAPPA}` +
    `  u_in/u_out=${(rIn / (rOut || 1)).toFixed(3)}` +
    `  pA=${poA.toFixed(3)}/${piA.toFixed(3)} pB=${poB.toFixed(3)}/${piB.toFixed(3)}` +
    `  inA=${inA.toFixed(3)} inB=${inB.toFixed(3)} tan=${tan.toFixed(3)}` +
    (hopTick ? `  HOP@t=${hopTick}!` : ''));
  return inA;
}
console.log(`=== membrane-casimir: 2D sheet ${2 * HM + 1}x${2 * HM + 1}, wall-vs-wall force ===`);
console.log(`    wp=${WP} vs=${VS} amp=${AMP} pmass=${PMASS} walls=${WALLS} box=${BOX} drive=${DRIVE} T0=${T0 || 'white'} fixA=${FIXA}`);
for (const L of (WALLS === 1 ? LS.slice(0, 1) : LS)) run(L, T0);
if (T0 > 0) for (const L of (WALLS === 1 ? LS.slice(0, 1) : LS)) run(L, 0);
