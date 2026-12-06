/* platecasimir — two odd plates under directed exterior thruster
 * flux: does radiation pressure close the gap?  NOTE (audit):
 * this is radiation-pressure convergence, NOT shadowing — the
 * dark gap is authored by the injector (no interior flux), not
 * cast by the plates; each plate rides its own one-sided beam.
 *
 * Geometry: march axis (1,1,0) = s=x+y. Plate A: 12 odd cells at
 * s=18 (x in 10..15, z in {15,17}); plate B: same at s=26.
 * Exterior flux: ch6 (+1,+1,0) injected onto A's upstream even
 * conduits, ch7 (-1,-1,0) onto B's downstream conduits — packets
 * hop once onto the conduits, arm, confirm, kick routes to the
 * odd plate cell under qCatchRecoil=1.
 *
 * Arms:
 *   gap-dark : exterior flux only — closing gap = Casimir-like pull
 *   gap-lit  : same + symmetric ch6/ch7 flux inside the gap (control:
 *              pressure should balance, no net convergence)
 *   solo     : plate A only, same upstream flux — lone-plate baseline
 * Metric: per-plate centroid s(t) and per-cell spread (coherence).
 *
 * Run: node script/cascade/platecasimir.mjs [--n=60] [--nu=96]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 60), NU = +arg('nu', 96), M0 = 400;
const idx = (x, y, z) => x + y * N + z * N * N, nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const plate = s => { const cells = []; for (let x = 10; x <= 15; x++) for (const z of [15, 17]) cells.push([x, s - x, z]); return cells; };
const PA = plate(18), PB = plate(26);
const gapConduits = [];   /* even cells strictly between the plates, z 14..18 */
for (let x = 8; x <= 20; x++) for (let y = 8; y <= 20; y++) for (let z = 14; z <= 18; z++) {
  const s = x + y;
  if (s > 18 && s < 26 && !((x + y + z) & 1)) gapConduits.push([x, y, z]);
}

function census(cells) {
  const p = q._moore26_state_pointer(), u16 = U16();
  let s = 0, m = 0, n = 0, min = 99, max = -99;
  /* centroid over live odd cells NEAR the original plate footprint:
   * cells march, so scan the plane +-4 in s around each seed s */
  return { s, m, n, min, max };
}

/* track per-cell: each seed cell's march = leading odd cell within
 * radius 2 of its position in the previous frame (cells hop 1/tick) */
function trackOdd(prevMap) {
  const p = q._moore26_state_pointer(), u16 = U16();
  const found = new Map(), cand = [];
  for (let z = 12; z <= 20; z++) for (let y = 6; y <= 28; y++) for (let x = 6; x <= 28; x++) {
    if (!((x + y + z) & 1)) continue;
    const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
    if (m < 40) continue;
    for (const [id, pp] of prevMap) {
      const d = Math.abs(x - pp[0]) + Math.abs(y - pp[1]) + Math.abs(z - pp[2]);
      if (d <= 2) cand.push([d, id, [x, y, z, m]]);
    }
  }
  /* greedy nearest-unique assignment: sort all (live,prev) pairs by
   * distance, claim ids once — the old found.set(best,...) let two
   * adjacent live cells claim the SAME id, silently dropping cells */
  cand.sort((a, b) => a[0] - b[0]);
  const usedId = new Set(), usedCell = new Set();
  for (const [, id, c] of cand) {
    const ck = c[0] + ',' + c[1] + ',' + c[2];
    if (usedId.has(id) || usedCell.has(ck)) continue;
    usedId.add(id); usedCell.add(ck);
    found.set(id, c);
  }
  return found;
}

function inject(list, ch) {
  for (const [x, y, z] of list) {
    q._moore26_packet_set(x, y, z, ch, 1);
    q._moore26_packet_nu_set(x, y, z, ch, NU);
  }
}

function run(arm) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_openbox_set(3);
  q._moore26_wearsplit_set(1);
  q._moore26_catch_recoil_set(1);
  q._moore26_reflect_set(128);
  const seeds = arm === 'solo' ? PA : PA.concat(PB);
  seeds.forEach((c, i) => q._moore26_mass_set(...c, M0));
  /* cell ids: 0..11 = A, 12..23 = B */
  let prev = new Map(seeds.map((c, i) => [i, c]));
  const s0 = i => (i < 12 ? 18 : 26);
  const rows = [];
  for (let t = 1; t <= TICKS; t++) {
    /* exterior flux follows the plates: inject on each tracked
     * cell's upstream (A: -x,-y) or downstream (B: +x,+y) even
     * conduits — sustained pressure on the exterior face */
    const injA = [], injB = [];
    for (const [id, [x, y, z]] of prev) {
      if (id < 12) { injA.push([x - 1, y, z], [x, y - 1, z]); }
      else { injB.push([x + 1, y, z], [x, y + 1, z]); }
    }
    inject(injA, 6); inject(injB, 7);
    if (arm === 'gap-lit') { inject(gapConduits, 6); inject(gapConduits, 7); }
    q._moore26_tick();
    prev = trackOdd(prev);
    if (t % 5 === 0 || t === TICKS) {
      const A = [], B = [];
      for (const [id, c] of prev) (id < 12 ? A : B).push(c);
      const cs = a => a.length ? (a.reduce((s, c) => s + c[0] + c[1], 0) / a.length).toFixed(1) : 'gone';
      const sp = a => a.length ? `${Math.min(...a.map(c => c[0] + c[1]))}..${Math.max(...a.map(c => c[0] + c[1]))}` : '-';
      rows.push(`  ${arm} t=${t} A:cs=${cs(A)} n=${A.length} spr=${sp(A)} | B:cs=${cs(B)} n=${B.length} spr=${sp(B)} | gap=${A.length && B.length ? (cs(B) - cs(A)).toFixed(1) : '-'}`);
    }
  }
  return rows;
}

console.log(`=== platecasimir: 12-cell plates s=18 vs s=26, m=${M0}/cell, nu=${NU}, cr=1 ===`);
for (const arm of ['gap-dark', 'gap-lit', 'solo']) run(arm).forEach(r => console.log(r));
