/* fluxcasimir2 — steady-state mode exclusion on ONE continuous
 * committed wire: two plates as mass-loaded boundaries ON the
 * wire, broadband bath maintained at the far ends.
 *
 * fluxcasimir v1's geometry was broken twice over:
 *   - interior/exterior wires were DISJOINT segments (odd plates
 *     between them) — no shared medium, so "mode exclusion" was
 *     comparing two independent ringdowns, not a filtered cavity
 *   - single-shot seed measured a decaying ringdown, and the
 *     interior energy trivially scaled ~L/EXT
 *
 * v2 geometry (the physical Casimir one):
 *   wire  : links (x0+k,y0+k,16) k=0..39 committed ch6/7 — ONE
 *           continuous medium through the whole region
 *   plates: odd cells at +x face of links i1 and i2=i1+L — the
 *           FIELD_REACT debit drains local fluxV each visitor-tick
 *           -> each plate is a partial absorbing boundary that
 *           filters the spectrum between them
 *   bath  : fluxV[0] = +-AMP random at BOTH far-end links every
 *           tick — maintained white bath, steady state, not a
 *           ringdown
 *
 * The falsifiable spectral question (Gemini's): does
 * <fluxV^2>_interior / <fluxV^2>_exterior < 1 at small L? If the
 * loaded boundaries suppress the interior spectrum, that's real
 * committed-medium mode exclusion. Then the fx register on the
 * plates tells whether the asymmetry expresses as force.
 *
 * Run: node script/cascade/fluxcasimir2.mjs
 *      [--Ls=4,8,14,20] [--vs=3] [--react=2] [--amp=400]
 *      [--settle=80] [--ticks=300] [--plate=30000] [--seed=1]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64, N = W;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const I16 = () => new Int16Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
let rs0 = (+arg('seed', 1)) >>> 0 || 1;

const VS = +arg('vs', 3), RX = +arg('react', 2), AMP = +arg('amp', 400);
const SETTLE = +arg('settle', 80), TICKS = +arg('ticks', 300);
const PMASS = +arg('plate', 30000), WEAR = 64;
const LS = arg('Ls', '4,8,14,20').split(',').map(Number);
const WLEN = 40, I1 = 12;             /* wire length, plate-1 link */
const X0 = 12, Y0 = 12;

const VX = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const wire = [];
for (let k = 0; k < WLEN; k++) wire.push([X0 + k, Y0 + k, 16]);

function run(L) {
  const i2 = I1 + L;
  const PA = [wire[I1][0] + 1, wire[I1][1], 16];   /* +x face of link i1 */
  const PB = [wire[i2][0] + 1, wire[i2][1], 16];
  const interior = wire.slice(I1 + 1, i2);         /* strictly between plates */
  const exterior = wire.slice(1, I1).concat(wire.slice(i2 + 1, WLEN - 1));
                                          /* excl. driven end links */
  initM26(q, W, W, W);
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(RX);
  q._moore26_wall_press_set(1);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  for (const c of wire) { q._moore26_winding_set(...c, 6, WEAR); q._moore26_winding_set(...c, 7, WEAR); }
  q._moore26_mass_set(...PA, PMASS);
  q._moore26_mass_set(...PB, PMASS);
  let rs = rs0;
  const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  const eL = wire[0], eR = wire[WLEN - 1];
  let eIn = 0, eOut = 0, n = 0;
  const fxA = [], fxB = [];
  for (let t = 1; t <= TICKS; t++) {
    /* maintained white bath at both far ends (all 3 axes) */
    for (let a = 0; a < 3; a++) {
      q._moore26_fluxv_set(...eL, a, Math.round(AMP * (2 * rnd() - 1)));
      q._moore26_fluxv_set(...eR, a, Math.round(AMP * (2 * rnd() - 1)));
    }
    q._moore26_tick();
    if (t > SETTLE) {
      const p = q._moore26_state_pointer(), i16 = I16(), i32 = I32();
      const fv2 = (c) => { const b = p + idx(...c) * nb; let s = 0;
        for (let a = 0; a < 3; a++) { const v = i16[(b + OFF.fluxV + 2 * a) >> 1]; s += v * v; } return s; };
      for (const c of interior) eIn += fv2(c);
      for (const c of exterior) eOut += fv2(c);
      n++;
      const f = (c) => { const b = p + idx(...c) * nb; let s = 0;
        for (let e = 3; e <= 8; e++) s += i32[(b + OFF.momentum + 4 * e) >> 2] * VX[e - 3][0]; return s; };
      fxA.push(f(PA)); fxB.push(f(PB));
    }
  }
  const mn = a => a.length ? a.reduce((x, y) => x + y) / a.length : 0;
  const rm = a => a.length ? Math.sqrt(a.reduce((x, y) => x + y * y, 0) / a.length) : 0;
  const rIn = eIn / (interior.length || 1), rOut = eOut / (exterior.length || 1);
  console.log(`  L=${String(L).padStart(2)}  <fv2>_in=<fv2>_out: ${(rIn / (rOut || 1)).toFixed(3)}` +
    `  (in=${rIn.toExponential(1)} out=${rOut.toExponential(1)} per link)` +
    `  fxA=${mn(fxA).toFixed(0)}+-${rm(fxA).toFixed(0)}  fxB=${mn(fxB).toFixed(0)}+-${rm(fxB).toFixed(0)}`);
  return rIn / (rOut || 1);
}
console.log(`=== fluxcasimir2: continuous wire + plate boundaries, L sweep ===`);
console.log(`    wire=${WLEN} links, plate-1 at link ${I1}, bath at ends amp=${AMP}, pmass=${PMASS}, react=${RX}`);
for (const L of LS) run(L);
