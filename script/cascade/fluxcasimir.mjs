/* fluxcasimir — committed-medium mode exclusion: does a cavity
 * between two plates show a gap-dependent net force?
 *
 * fluxcav-probe established the channel: a strained conduit's
 * fluxV presses an adjacent odd cell via qFieldReact, and the
 * stall gate rectifies the oscillating push — inward momentum is
 * denied/dumped, outward momentum accumulates -> a ringing wire
 * delivers sustained AWAY-from-wire pressure on a plate face.
 *
 * This harness builds the Casimir geometry on the committed
 * medium (qVacPol wave, NOT ballistic packets):
 *   interior wire  : L committed links spanning the gap, both
 *                    ends dead-end (reflecting) -> discrete modes
 *                    lambda = 2L/n only
 *   exterior wires : 16 committed links on each plate's outer
 *                    face — the ambient reservoir
 *   plates         : odd cells face-adjacent to the wire ends
 *                    (interior link pushes outward, exterior link
 *                    pushes inward)
 *   seed           : white-noise fluxV[0] on ALL links — the
 *                    interior filters to its modes, exterior keeps
 *                    the broad spectrum
 *
 * Casimir signature: small L -> few interior modes survive ->
 * interior press << exterior press -> net INWARD drift that
 * grows as L shrinks. Null result: L-insensitive press (either
 * no mode resolution within the ~20-30t coherence, or the
 * reservoir equalizes).
 *
 * Run: node script/cascade/fluxcasimir.mjs
 *      [--vs=3] [--react=2] [--Ls=4,6,8,12,16] [--ticks=120]
 *      [--amp=400] [--plate=800] [--seed=0]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const W = 64, N = W;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I16 = () => new Int16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);
let rs = (+arg('seed', 1234)) >>> 0 || 1;
const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };

const VS = +arg('vs', 3), RX = +arg('react', 2), AMP = +arg('amp', 400);
const TICKS = +arg('ticks', 120), PMASS = +arg('plate', 800);
const LS = arg('Ls', '4,6,8,12,16').split(',').map(Number);
const EXT = 16;                     /* exterior wire length */
const WEAR = 64;
const commit = (c) => { q._moore26_winding_set(...c, 6, WEAR); q._moore26_winding_set(...c, 7, WEAR); };

/* Geometry (all on z=16, wire axis = (1,1,0)):
 *   interior links: (x0+k, y0+k), k=0..L-1   [even cells]
 *   plate A: (x0-1, y0, 16)   odd, face -x of link0
 *   plate B: (x0+L, y0+L-1,16) odd, face +x of link L-1
 *   extA: (x0-2-j, y0-j,16) j=0..EXT-1  (dead end face-adj -x of A)
 *   extB: (x0+L+1+j, y0+L-1+j,16) j=0..EXT-1 */
function scene(L, arm) {
  const x0 = 24, y0 = 24;
  const interior = [], extA = [], extB = [];
  for (let k = 0; k < L; k++) interior.push([x0 + k, y0 + k, 16]);
  for (let j = 0; j < EXT; j++) {
    extA.push([x0 - 2 - j, y0 - j, 16]);
    extB.push([x0 + L + 1 + j, y0 + L - 1 + j, 16]);
  }
  const PA = [x0 - 1, y0, 16], PB = [x0 + L, y0 + L - 1, 16];
  initM26(q, W, W, W);
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(RX);
  q._moore26_wall_press_set(1);
  q._moore26_wall_stall_set(4);
  q._moore26_momentum_set(255);
  for (const c of interior) commit(c);
  for (const c of extA) commit(c);
  for (const c of extB) commit(c);
  if (arm !== 'noplate') { q._moore26_mass_set(...PA, PMASS); q._moore26_mass_set(...PB, PMASS); }
  /* white-noise seed: same spectral density everywhere; arm
   * 'interior' seeds only the cavity (control) */
  const seedSet = arm === 'interior' ? interior : interior.concat(extA, extB);
  for (const c of seedSet) q._moore26_fluxv_set(...c, 0, Math.round(AMP * (2 * rnd() - 1)));
  return { PA, PB, interior, extA, extB };
}

function plates(PA, PB) {
  const p = q._moore26_state_pointer(), u16 = U16(), i32 = I32();
  const out = [];
  for (const [px, py, pz] of [PA, PB]) {
    /* plate may hop one cell — take max-mass odd cell in 3x3x1 */
    let best = 0, bi = -1, bs = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const x = px + dx, y = py + dy, z = pz;
      if (!((x + y + z) & 1)) continue;
      const b = p + idx(x, y, z) * nb;
      const m = u16[(b + OFF.mass) >> 1];
      if (m > best) { best = m; bi = b; bs = x + y; }
    }
    if (bi < 0) { out.push(null); continue; }
    /* net x-directed momentum: sum_e mom[e] * vec_x(pair e) */
    let fx = 0;
    const mom = [];
    for (let e = 0; e < 13; e++) {
      const v = i32[(bi + OFF.momentum + 4 * e) >> 2];
      mom.push(v);
      /* edge pairs 3..8: pairs of channels {6,7},{8,9}...{16,17};
       * vec x-component of the pair's positive member */
      const vecs = [[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
      if (e >= 3 && e <= 8) fx += v * vecs[e - 3][0];
    }
    out.push({ s: bs, m: best, fx, mom });
  }
  return out;
}

console.log(`=== fluxcasimir: vs=${VS} react=${RX} amp=${AMP} pmass=${PMASS} ext=${EXT} ticks=${TICKS} ===`);
for (const L of LS) {
  const s = scene(L, 'all');
  const sA0 = s.PA[0] + s.PA[1], sB0 = s.PB[0] + s.PB[1];
  let dA = 0, dB = 0;
  const fxA = [], fxB = [], enIn = [], enOut = [];
  for (let t = 1; t <= TICKS; t++) {
    q._moore26_tick();
    const [a, b] = plates(s.PA, s.PB);
    if (a) { dA = a.s - sA0; fxA.push(a.fx); }
    if (b) { dB = b.s - sB0; fxB.push(b.fx); }
    /* spectral energy proxy: sum fluxV^2 on inner end-link region vs
     * outer end-link region of each plate */
    const p0 = q._moore26_state_pointer(), i16v = I16();
    const fv2 = (c) => { const b = p0 + idx(...c) * nb; let t2 = 0;
      for (let a3 = 0; a3 < 3; a3++) { const v = i16v[(b + OFF.fluxV + 2 * a3) >> 1]; t2 += v * v; } return t2; };
    enIn.push(fv2(s.interior[0]) + fv2(s.interior[s.interior.length - 1]));
    enOut.push(fv2(s.extA[0]) + fv2(s.extB[0]));
  }
  const mean = (a) => a.length ? a.reduce((x, y) => x + y) / a.length : 0;
  const rms = (a) => a.length ? Math.sqrt(a.reduce((x, y) => x + y * y, 0) / a.length) : 0;
  const late = (a) => a.slice(a.length / 2 | 0);
  console.log(`  L=${String(L).padStart(2)}  driftA=${dA} driftB=${dB}  ` +
    `fxA mean=${mean(fxA).toFixed(0)} lateMean=${mean(late(fxA)).toFixed(0)} rms=${rms(fxA).toFixed(0)}  ` +
    `fxB mean=${mean(fxB).toFixed(0)} lateMean=${mean(late(fxB)).toFixed(0)} rms=${rms(fxB).toFixed(0)}  ` +
    `E_in/E_out=${(mean(enIn) / (mean(enOut) || 1)).toFixed(2)}`);
}
