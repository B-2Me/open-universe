// fluxcasimir2d.mjs — 2D thermal-Casimir load cell on the committed
// SHEET (volcasimir --sheet=1 geometry): two wall LINES at m=+-L/2 on
// a 31x31 sheet (basis (1,1,0),(1,-1,0)), rims m=+-15 clamped.
// Plate STRIPS (13 mass cells, n in [-6,6]) straddle the conduit
// between a wall line and its neighbor line — a plate at sheet_cell
// (m,n)+(1,0,0) is an odd-parity mass cell touching cell m via -x
// and m+1 via +y, exactly like the 1D wire straddle.
//   side=out: PA straddles ext(m1-1)->wall(m1), PB wall(m2)->ext(m2+1)
//   side=in:  PA straddles wall(m1)->int(m1+1), PB int(m2-1)->wall(m2)
// Readout: strip-averaged (fx+fy) per wall = force per plate link —
// the 2D law is F/L_t ~ T/L^2 (per-cell strain deficit 0.87/L^2
// measured by volcasimir --sheet=1 under the JS bath).
// Bath: native qEmBath (heat-gated kicks) + vac_rate=0 + JS Dirichlet
// wall clamps; --isotherm=0 for the self-sustaining thermostat.
// Run: node script/cascade/fluxcasimir2d.mjs --bath=200 --heat=40000
//   --wp=16 --Ls=4,8,16 --side=out|in [--isotherm=0] [--pb=0]
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const W = 64, ZW = 4;
const SIDE = arg('side', 'out');
const TICKS = +arg('ticks', 1500), SETTLE = +arg('settle', 400);
const WP = +arg('wp', 16), VS = +arg('vs', 3), PMASS = +arg('pmass', 30000) | 0;
const BATH = +arg('bath', 0), BHEAT = +arg('heat', 40000);
const ISOTHERM = +arg('isotherm', 1);
const PB_ON = +arg('pb', 1);
const LS = arg('Ls', '4,8,16').split(',').map(Number);
const VE = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const VX = VE.map(v => v[0]), VY = VE.map(v => v[1]);
console.log(`=== fluxcasimir2d: 2D load cell on committed sheet ===`);
console.log(`    sheet=31x31 z=${ZW}, wall lines m=+-L/2, wp=${WP}, pmass=${PMASS}, side=${SIDE}`);

function run(L) {
  const m1 = -(L >> 1), m2 = L - (L >> 1);
  const at = (m, n) => [32 + m + n, 32 + m - n, ZW];
  const cells = [], wallKey = new Set();
  for (let m = -15; m <= 15; m++) for (let n = -15; n <= 15; n++) {
    cells.push(at(m, n));
    if (Math.abs(m) === 15 || m === m1 || m === m2) wallKey.add(m + ',' + n);
  }
  const PA = [], PB = [];
  for (let n = -6; n <= 6; n++) {
    if (SIDE === 'out') {
      const [x0, y0] = at(m1 - 1, n); PA.push([x0 + 1, y0, ZW]);
      const [x1, y1] = at(m2, n);     PB.push([x1 + 1, y1, ZW]);
    } else {
      const [x0, y0] = at(m1, n);     PA.push([x0 + 1, y0, ZW]);
      const [x1, y1] = at(m2 - 1, n); PB.push([x1 + 1, y1, ZW]);
    }
  }
  const interior = [], exterior = [];
  for (let n = -6; n <= 6; n++) {
    for (let m = m1 + 1; m <= m2 - 1; m++) interior.push(at(m, n));
    for (let m = -14; m <= m1 - 1; m++) exterior.push(at(m, n));
    for (let m = m2 + 1; m <= 14; m++) exterior.push(at(m, n));
  }
  initM26(q, W, W, 8);
  q._moore26_vac_rate_set(0);   /* packets ride winding THROUGH the
    * flux clamps — the qVacRate=64 packet wind polluted inA */
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(WP);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  for (const c of cells) {
    q._moore26_winding_set(...c, 6, 64); q._moore26_winding_set(...c, 7, 64);
  }
  /* heat seed: non-wall sheet cells only (walls stay cold so the
   * Dirichlet clamp stays hard) */
  for (let m = -15; m <= 15; m++) for (let n = -15; n <= 15; n++)
    if (BATH && !wallKey.has(m + ',' + n))
      q._moore26_heat_set(...at(m, n), BHEAT);
  if (BATH && q._moore26_embath_set) q._moore26_embath_set(BATH);
  for (const c of PA) q._moore26_mass_set(...c, PMASS);
  if (PB_ON) for (const c of PB) q._moore26_mass_set(...c, PMASS);
  const readP = (c) => {
    let fx = 0, fy = 0;
    for (let e = 3; e <= 8; e++) {
      const v = q._moore26_momentum_at_get(...c, e);
      fx += v * VX[e - 3]; fy += v * VY[e - 3];
    }
    return [fx, fy];
  };
  const zeroP = (c) => { for (let e = 0; e < 13; e++) q._moore26_momentum_at_set(...c, e, 0); };
  let eIn = 0, eOut = 0, n = 0;
  const sA = [], sB = [];
  for (let t = 1; t <= TICKS; t++) {
    /* wall clamps: flux=fluxV=0 on rim + wall lines every tick */
    for (let m = -15; m <= 15; m++) for (let nn = -15; nn <= 15; nn++)
      if (wallKey.has(m + ',' + nn)) {
        const c = at(m, nn);
        for (let a = 0; a < 3; a++) {
          q._moore26_flux_set(...c, a, 0);
          q._moore26_fluxv_set(...c, a, 0);
        }
      }
    if (BATH && ISOTHERM)
      for (let m = -15; m <= 15; m++) for (let nn = -15; nn <= 15; nn++)
        if (!wallKey.has(m + ',' + nn))
          q._moore26_heat_set(...at(m, nn), BHEAT);
    q._moore26_tick();
    /* plate deposits: strip-summed (fx+fy), then zero */
    let pa = 0, pb = 0;
    for (const c of PA) { const [fx, fy] = readP(c); pa += fx + fy; zeroP(c); }
    if (PB_ON) for (const c of PB) { const [fx, fy] = readP(c); pb += fx + fy; zeroP(c); }
    if (t > SETTLE) {
      sA.push(pa / PA.length); sB.push(pb / PB.length);
      const p = q._moore26_state_pointer(), i16 = new Int16Array(q.wasmMemory.buffer),
            nb = q._moore26_node_size(), OFFV = nodeOff(q).fluxV;
      const fv2 = (c) => { const b = p + (c[0] + c[1] * W + c[2] * W * W) * nb;
        const o = b + OFFV; let s = 0;
        for (let a = 0; a < 3; a++) { const v = i16[(o + 2 * a) >> 1]; s += v * v; } return s; };
      for (const c of interior) eIn += fv2(c);
      for (const c of exterior) eOut += fv2(c);
      n++;
    }
  }
  const mn = a => a.length ? a.reduce((x, y) => x + y) / a.length : 0;
  const u = (eIn / (interior.length || 1)) / (eOut / (exterior.length || 1));
  /* inward = press toward cavity along +m=(1,1,0): A +, B - (mirror) */
  const inA = mn(sA), inB = -mn(sB);
  console.log(`  L=${String(L).padStart(2)} u_in/u_out=${u.toFixed(3)}  ` +
    `inA=${inA.toFixed(2)} inB=${inB.toFixed(2)}  ` +
    `(strip-mean per plate cell, n=${PA.length})`);
}
for (const L of LS) run(L);
