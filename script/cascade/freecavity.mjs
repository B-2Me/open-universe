/* freecavity — Seam A acceptance test: free-space thermal Casimir
 * between two native Dirichlet plates on the live qVacWave medium.
 *
 *   plates : planes at constant x (default 16±L/2), full y,z cross-
 *            section, BOTH parities — even cells mass=1 (Dirichlet
 *            clamp via o->mass>0, below the 32 launch threshold),
 *            odd cells mass=PMASS (load cells). A 1-cell plate is
 *            watertight: every edge hop out of an even cell has
 *            |dx|<=1 so nothing crosses x=x1.
 *   walls  : none painted — qVacWave clamps plate flux natively.
 *            Outer x=0/31 box faces are Neumann by the bounds
 *            check (free ends) unless --boxwalls=1.
 *   bath   : qEmBath kicks on every non-mass cell, ISOTHERM re-pin
 *            each tick -> uniform T in the live 3D vacuum.
 *   readout: per tick, fx = sum_e momentum[e]*vx[e] over each
 *            plate's 64 odd load cells -> the two-sided Casimir
 *            force F_out - F_in directly. flux^2 (S) and fluxV^2
 *            (K) sampled on the even planes one cell off each
 *            plate face, so field-side strain vs kinetic are
 *            separable (integer truncation vs true mode count).
 *
 *   arms   : --mode=ctrl   single plate at x=16 (symmetry: S,K ~1)
 *            --mode=sweep  L in --Ls (default 2,4,6,8)
 *            --vrate=64    Test b: winding stubs vs wave topology
 *            --boxwalls=1  EMASS on x=0,31 (Dirichlet-Dirichlet)
 *
 * Run: node script/cascade/freecavity.mjs --mode=ctrl
 *      [--vs=3] [--wp=14] [--bath=255] [--heat=60000]
 *      [--settle=80] [--ticks=280] [--plate=30000]
 *      [--vrate=0] [--isotherm=1] [--boxwalls=0] [--Ls=2,4,6,8]
 */
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const W = 32, H = 16, D = 8, MID = 16;
const VS = +arg('vs', 3), WP = +arg('wp', 14);
const BATH = +arg('bath', 255), BHEAT = +arg('heat', 60000);
const VR = +arg('vrate', 0), ISOTHERM = +arg('isotherm', 1);
const SETTLE = +arg('settle', 80), TICKS = +arg('ticks', 280);
const PMASS = +arg('plate', 30000), BOXWALLS = +arg('boxwalls', 0);
const VWALL = +arg('vwall', 1);   /* qVacWave value = Dirichlet mass
  * threshold: 16 seats emass=24 plates above pair dust (~15) */
const EMASS = +arg('emass', 1);   /* even-plate cell mass (Dirichlet) */
const PINMASS = +arg('pinmass', 0);   /* re-assert plate mass each
  * tick — recoil debits photoevaporate mass cells into holes */
const FWALL = +arg('fwall', 0);   /* >0: raise fusion wall so boiled
  * packets can't pair-produce mass>0 dust mirrors in the cavity */
const MODE = arg('mode', 'sweep');
const PRESET = +arg('preset', 0);   /* 1: apply unified-audit dial set */
const LS = arg('Ls', '3,5,7').split(',').map(Number);   /* odd L only:
  * centered pairs need x1+x2=31 */
const COMMIT = 32;   /* qCommitMin default — stub census threshold */

/* edge pairs 3..8 -> x-component of their channel vectors
 * (ch6,8,10,12 = (1,1,0),(1,-1,0),(1,0,1),(1,0,-1); 14,16 = yz) */
const XPRJ = [1,1,1,1,0,0];
const key = (x, y, z) => x + y * W + z * W * H;

function run(xs) {
  initM26(q, W, H, D);
  q._moore26_vac_wave_set(VWALL);
  q._moore26_vac_pol_set(VS);
  q._moore26_embath_set(BATH);
  q._moore26_wave_press_set(WP);
  q._moore26_vac_rate_set(VR);
  q._moore26_field_react_set(0);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  if (FWALL > 0) q._moore26_fusion_wall_set(FWALL);
  if (PRESET) for (const [s, v] of [   /* unified-audit 13-dial
    * preset (minus vac_pol/embath/wave_press/vac_rate/momentum —
    * already flags) + qVacWave via --vwall */
    ['energy_mass_set', 1], ['skeleton_shift_set', 3],
    ['frame_gate_set', 1], ['mode_ledger_set', 1],
    ['rung_shift_set', 1], ['catch_recoil_set', 1],
    ['rest_decay_set', 4], ['reflect_set', 255],
    ['incip_ttl_set', 200]]) q[`_moore26_${s}`](v);
  if (+arg('vf', 0)) q._moore26_vac_flight_set(1);

  const massed = new Set(), plateOdds = [[], []], plateCells = [];
  xs.forEach((x1, pi) => {
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
      const even = ((x1 + y + z) & 1) === 0, m = even ? EMASS : PMASS;
      q._moore26_mass_set(x1, y, z, m);
      massed.add(key(x1, y, z));
      plateCells.push([x1, y, z, m]);
      if (!even) plateOdds[pi].push([x1, y, z]);
    }
  });
  if (BOXWALLS) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    for (const xb of [0, W - 1]) if (!massed.has(key(xb, y, z))) {
      q._moore26_mass_set(xb, y, z, EMASS); massed.add(key(xb, y, z));
      plateCells.push([xb, y, z, EMASS]); }

  const hotCells = [];
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    if (!massed.has(key(x, y, z))) { hotCells.push([x, y, z]); q._moore26_heat_set(x, y, z, BHEAT); }

  /* probe planes: one cell off each plate face */
  const xA = xs[0], xB = xs.length > 1 ? xs[1] : null;
  const probes = {
    inA: xA + 1, outA: xA - 1,
    inB: xB !== null ? xB - 1 : null, outB: xB !== null ? xB + 1 : null,
  };
  const probeCells = xp => {
    const out = [];
    if (xp >= 0 && xp < W)
      for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
        if (((xp + y + z) & 1) === 0 && !massed.has(key(xp, y, z))) out.push([xp, y, z]);
    return out;
  };
  const pIn = [probeCells(probes.inA), probeCells(probes.inB)].flat();
  const pOut = [probeCells(probes.outA), probeCells(probes.outB)].flat();

  const readFx = cells => {
    let fx = 0;
    for (const c of cells)
      for (let e = 3; e <= 8; e++) fx += q._moore26_momentum_at_get(...c, e) * XPRJ[e - 3];
    return fx;
  };
  const zeroP = cells => { for (const c of cells) for (let e = 0; e < 13; e++) q._moore26_momentum_at_set(...c, e, 0); };
  const sampF2 = cells => {
    let f2 = 0, v2 = 0;
    for (const c of cells) for (let a = 0; a < 3; a++) {
      const f = q._moore26_flux_get(...c, a), v = q._moore26_fluxv_get(...c, a);
      f2 += f * f; v2 += v * v;
    }
    return [f2 / cells.length, v2 / cells.length];
  };

  let fxA = 0, fxB = 0, sIn = 0, sOut = 0, kIn = 0, kOut = 0, n = 0;
  for (let t = 1; t <= TICKS; t++) {
    if (ISOTHERM) for (const c of hotCells) q._moore26_heat_set(...c, BHEAT);
    if (PINMASS) for (const c of plateCells)
      if (q._moore26_mass_get(c[0], c[1], c[2]) !== c[3])
        q._moore26_mass_set(c[0], c[1], c[2], c[3]);
    q._moore26_tick();
    const a = readFx(plateOdds[0]), b = xB !== null ? readFx(plateOdds[1]) : 0;
    zeroP(plateOdds[0]); if (xB !== null) zeroP(plateOdds[1]);
    if (t > SETTLE) {
      fxA += a; fxB += b;
      const [fi, vi] = sampF2(pIn), [fo, vo] = sampF2(pOut);
      sIn += fi; sOut += fo; kIn += vi; kOut += vo; n++;
    }
  }

  /* Test b census: committed winding stubs off the plates */
  let stubs = 0;
  if (VR) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    if (massed.has(key(x, y, z))) continue;
    let mn = 0;
    for (let e = 0; e < 13; e++) {
      const a = q._moore26_winding_get(x, y, z, 2 * e), b = q._moore26_winding_get(x, y, z, 2 * e + 1);
      const m = a < b ? a : b; if (m > mn) mn = m;
    }
    if (mn >= COMMIT) stubs++;
  }

  /* mirror census: off-plate cells with mass>0 (pair-produced dust
   * Dirichlet mirrors) + plate even cells eroded to mass=0
   * (photoevaporation holes in the wall) */
  let dust = 0, holes = 0;
  for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    const m = q._moore26_mass_get(x, y, z);
    if (massed.has(key(x, y, z))) { if (m === 0) holes++; }
    else if (m > 0) dust++;
  }

  const r = v => +(v.toFixed(4));
  console.log(JSON.stringify({
    plates: xs, L: xB !== null ? xB - xA : null, vrate: VR, wp: WP,
    fxInA: r(fxA / n), fxInB: r(xB !== null ? -fxB / n : 0),
    netfx: r((fxA - fxB) / n),
    S_in: r(sIn / n), S_out: r(sOut / n), S_ratio: r(sIn / (sOut || 1e-9)),
    K_in: r(kIn / n), K_out: r(kOut / n), K_ratio: r(kIn / (kOut || 1e-9)),
    stubs, dust, holes, ticks: TICKS, settle: SETTLE,
  }));
}

console.log(`# freecavity W=${W} H=${H} D=${D} vs=${VS} wp=${WP} bath=${BATH} heat=${BHEAT} plate=${PMASS} isotherm=${ISOTHERM} boxwalls=${BOXWALLS}`);
/* box x=0..31 -> geometric center 15.5. A centered plate PAIR needs
 * x1+x2=31 (odd L only); a single plate is intrinsically off-center
 * by half a cell, so ctrl runs BOTH x=15 and x=16 to bracket the
 * box-asymmetry systematic. */
if (MODE === 'ctrl') { run([15]); run([16]); }
else for (const L of LS) {
  /* odd L centers on 15.5 (x1+x2=31); even L lands on the 16.0
   * node (x1+x2=32) — 0.5-cell exterior asymmetry, acceptable for
   * the field-level readout */
  const x1 = (L & 1) ? 16 - ((L + 1) >> 1) : 16 - (L >> 1);
  run([x1, x1 + L]);
}
