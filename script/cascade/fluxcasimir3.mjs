/* fluxcasimir3 — quadratic wave pressure (qWavePress) on a
 * mirror-symmetric two-plate cavity, LOAD-CELL readout.
 *
 * Audit-corrected (the 600/-2244 "plateaus" were vacated-cell
 * ghost fossils: the plate hopped off-wire within ~50 ticks and
 * the abandoned cell froze with one tick's deposit):
 *
 *   plates: PA straddles wire[i1-1](-x) & wire[i1](+y);
 *           PB straddles wire[i2](-x) & wire[i2+1](+y)  -- exact
 *           mirror pair, both read (exterior link, pinned wall)
 *           with --side=out; --side=in flips both to
 *           (pinned wall, interior link)
 *   pins  : leaky-Dirichlet clamps (flux,fluxV *= 1-kappa) on
 *           wire[i1], wire[i2] -- the cavity walls
 *   load  : after EVERY tick, momentum[0..12] on PA/PB is read
 *           (that tick's press deposit = the force sample) and
 *           zeroed via momentum_at_set (both buffers). The hop
 *           gate reads pre-tick grid_current -> pr=0 forever:
 *           the plate can never hop, bleed, or saturate. The
 *           per-tick sample IS the force (impulse/tick).
 *   assert: mass_get must stay PMASS at both plates all run —
 *           any nonzero hopTick reports the apparatus failed.
 *
 *   drive : src=ends  maintained bath at wire[0],wire[39]
 *           src=mid   coherent sine at the single cavity-center
 *                     link wire[i1+L/2] -- lights the interior,
 *                     exterior dark; plates read local press only
 *
 * Run: node script/cascade/fluxcasimir3.mjs
 *      [--Ls=6,10,14,18] [--vs=3] [--wp=15] [--amp=2500]
 *      [--settle=80] [--ticks=280] [--plate=30000] [--seed=1]
 *      [--T0=96] [--src=ends|mid] [--kappa=0.3] [--pins=2]
 *      [--side=out|in]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64, N = W;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const I16 = () => new Int16Array(q.wasmMemory.buffer);
let rs0 = (+arg('seed', 1)) >>> 0 || 1;

const VS = +arg('vs', 3), WP = +arg('wp', 15), AMP = +arg('amp', 2500);
const SETTLE = +arg('settle', 80), TICKS = +arg('ticks', 280);
const PMASS = +arg('plate', 30000), WEAR = 64;
const LS = arg('Ls', '6,10,14,18').split(',').map(Number);
const T0 = +arg('T0', 96);
const SRC = arg('src', 'ends'), SIDE = arg('side', 'out');
const NPINS = +arg('pins', 2);
const KAPPA = +arg('kappa', 0.3);
const BATH = +arg('bath', 0), BHEAT = +arg('heat', 20000);   /* volumetric
  * embath mode: replaces rim drive + kappa pins with native
  * heat-gated kicks + hard JS Dirichlet clamps */
const ISOTHERM = +arg('isotherm', 1);   /* 0: seed heat once only —
   * tests the self-sustaining fluxV-Langevin thermostat */
const WLEN = 40, I1 = 12;
const X0 = 12, Y0 = 12;

const VE = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const VX = VE.map(v => v[0]), VY = VE.map(v => v[1]);
const wire = [];
for (let k = 0; k < WLEN; k++) wire.push([X0 + k, Y0 + k, 4]);

function run(L, T0) {
  const i2 = I1 + L;
  /* mirror-symmetric straddles */
  const PA = SIDE === 'out'
    ? [wire[I1 - 1][0] + 1, wire[I1 - 1][1], 4]   /* (-x: i1-1 ext, +y: i1 pin) */
    : [wire[I1][0] + 1, wire[I1][1], 4];         /* (-x: i1 pin, +y: i1+1 int) */
  const PB = SIDE === 'out'
    ? [wire[i2][0] + 1, wire[i2][1], 4]          /* (-x: i2 pin, +y: i2+1 ext) */
    : [wire[i2 - 1][0] + 1, wire[i2 - 1][1], 4]; /* (-x: i2-1 int, +y: i2 pin) */
  const interior = wire.slice(I1 + 1, i2);   /* strictly between pins */
  const exterior = wire.slice(1, I1).concat(wire.slice(i2 + 1, WLEN - 1));
  initM26(q, W, W, 8);
  q._moore26_vac_rate_set(0);   /* qVacFloor=128 + heat=40000 would
    * boil nu=255 packets every ~64t — they ride the winding guide
    * THROUGH the flux-clamped walls and drag-kick the plates */
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(WP);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  wire.forEach((c, k) => {
    q._moore26_winding_set(...c, 6, WEAR); q._moore26_winding_set(...c, 7, WEAR);
    /* walls + free ends stay cold: a hot boundary cell would kick
     * itself mid-tick and soften the Dirichlet clamp */
    if (BATH && k !== I1 && k !== i2 && k !== 0 && k !== WLEN - 1)
      q._moore26_heat_set(...c, BHEAT);
  });
  if (BATH && q._moore26_embath_set) q._moore26_embath_set(BATH);
  q._moore26_mass_set(...PA, PMASS);
  const PB_ON = +arg('pb', 1);   /* --pb=0: drop the far plate —
    * kills mutual plate-drain inside small cavities (the
    * u_in/u_out<1 confound in side=in) while keeping wall B's
    * Dirichlet clamp */
  if (PB_ON) q._moore26_mass_set(...PB, PMASS);
  let rs = rs0;
  const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  const eL = wire[0], eR = wire[WLEN - 1];
  const mid = wire[I1 + (L >> 1)];
  const pin = (c) => { for (let a = 0; a < 3; a++) {
    const k = BATH ? 0 : 1 - KAPPA;   /* bath mode = hard Dirichlet */
    q._moore26_flux_set(...c, a, Math.round(q._moore26_flux_get(...c, a) * k));
    q._moore26_fluxv_set(...c, a, Math.round(q._moore26_fluxv_get(...c, a) * k));
  } };
  let eIn = 0, eOut = 0, n = 0, hopTick = 0;
  const fxA = [], fyA = [], fxB = [], fyB = [];
  const readP = (c) => {
    let fx = 0, fy = 0;
    for (let e = 3; e <= 8; e++) {
      const v = q._moore26_momentum_at_get(...c, e);
      fx += v * VX[e - 3]; fy += v * VY[e - 3];
    }
    return [fx, fy];
  };
  const zeroP = (c) => { for (let e = 0; e < 13; e++) q._moore26_momentum_at_set(...c, e, 0); };
  for (let t = 1; t <= TICKS; t++) {
    for (let a = 0; a < 3; a++) {
      if (BATH) break;   /* volumetric bath: kicks happen in-engine */
      if (SRC === 'mid') {
        const s = Math.round(AMP * Math.sin(2 * Math.PI * t / T0));
        q._moore26_fluxv_set(...mid, a, s);
      } else if (T0 > 0) {
        const s = Math.round(AMP * Math.sin(2 * Math.PI * t / T0));
        q._moore26_fluxv_set(...eL, a, s);
        q._moore26_fluxv_set(...eR, a, s);
      } else {
        q._moore26_fluxv_set(...eL, a, Math.round(AMP * (2 * rnd() - 1)));
        q._moore26_fluxv_set(...eR, a, Math.round(AMP * (2 * rnd() - 1)));
      }
    }
    if (KAPPA > 0 && NPINS >= 1) pin(wire[I1]);
    if (KAPPA > 0 && NPINS >= 2) pin(wire[i2]);
    if (BATH) {
      pin(wire[0]); pin(wire[WLEN - 1]);   /* reference-cavity ends */
      /* isothermal reservoir: re-pin heat so ev44 + the G(x,x)
       * boundary-layer payback can't cool the wire — every cell
       * radiates at the SAME local T for this measurement */
      if (ISOTHERM) wire.forEach((c, k) => {
        if (k !== I1 && k !== i2 && k !== 0 && k !== WLEN - 1)
          q._moore26_heat_set(...c, BHEAT);
      });
    }
    q._moore26_tick();
    /* load-cell: sample this tick's deposit, then pin p=0 */
    const [xa, ya] = readP(PA), [xb, yb] = readP(PB);
    zeroP(PA); zeroP(PB);
    if (t > SETTLE) {
      if (q._moore26_mass_get(...PA) !== PMASS || (PB_ON && q._moore26_mass_get(...PB) !== PMASS)) {
        hopTick = t; break;   /* apparatus failure — a plate moved */
      }
      fxA.push(xa); fyA.push(ya); fxB.push(xb); fyB.push(yb);
      const p = q._moore26_state_pointer(), i16 = I16();
      const fv2 = (c) => { const b = p + idx(...c) * nb; let s = 0;
        for (let a = 0; a < 3; a++) { const v = i16[(b + OFF.fluxV + 2 * a) >> 1]; s += v * v; } return s; };
      for (const c of interior) eIn += fv2(c);
      for (const c of exterior) eOut += fv2(c);
      n++;
    }
  }
  const mn = a => a.length ? a.reduce((x, y) => x + y) / a.length : 0;
  const rIn = eIn / (interior.length || 1), rOut = eOut / (exterior.length || 1);
  /* inward = press toward the cavity along wire dir (1,1,0):
   * A: +x press (ext/pin face) + (-y) press => fxA + fyA
   * B: -(fxB + fyB) */
  const inA = mn(fxA) + mn(fyA), inB = -(mn(fxB) + mn(fyB));
  console.log(`  L=${String(L).padStart(2)} T0=${String(T0).padStart(3)} ${SRC}/${SIDE}/pins${NPINS}` +
    `  u_in/u_out=${(rIn / (rOut || 1)).toFixed(3)}` +
    `  FxA=${mn(fxA).toFixed(2)} FyA=${mn(fyA).toFixed(2)}` +
    `  FxB=${mn(fxB).toFixed(2)} FyB=${mn(fyB).toFixed(2)}` +
    `  inA=${inA.toFixed(2)} inB=${inB.toFixed(2)}` +
    `  ev83=${q._moore26_events(83)}` +
    (hopTick ? `  HOP@t=${hopTick}!` : ''));
  return rIn / (rOut || 1);
}
console.log(`=== fluxcasimir3: quadratic wave press, load-cell readout ===`);
console.log(`    wire=${WLEN} links, pin links ${I1},${I1}+L, amp=${AMP}, wp=${WP}, pmass=${PMASS}, side=${SIDE}`);
for (const L of LS) run(L, T0);
if (SRC !== 'mid' && !BATH) for (const L of LS) run(L, 0);   /* white null */
