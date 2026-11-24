// chiral-gas.mjs — the survivor census: a closed-box mixed-chirality
// population under sustained stirring.
//
// ~48 knots (mass=200), alternating bondPar, seeded momentum on
// edge axes. All relay hops bounds-check, so every knot stalls at
// a grid edge — unstirred the gas freezes ~t25 (measured: ~1/3
// annihilated then bit-identical stasis, control included).
// The stir: every STIR ticks, every knot gets re-aimed momentum on
// a random edge axis — a thermal driver keeping the population
// mixing (no position/identity tampering).
// Census per 25t: +mass/-mass, knot counts, soiled cells.
// End: 4x4x4 domain map.
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const KNOT = 200, N = 48, TICKS = 800, STIR = 15;
const PAIRS = [3, 4, 5, 6, 7, 8];               // the 6 edge pairs
let seed = 12345;
const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x80000000;

function knots() {
  const out = [];
  for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const mm = Number(q._moore26_mass_get(x, y, z));
      const bp = q._moore26_bondpar_get(x, y, z);
      if (((x + y + z) & 1) && mm > 0 && mm < 6000 && bp)
        out.push([x, y, z, mm, bp]);
    }
  return out;
}
function stir() {
  for (const [x, y, z] of knots())
    q._moore26_momentum_at_set(x, y, z,
      PAIRS[(rnd() * 6) | 0], rnd() < 0.5 ? 500 : -500);
}
function seedGas(bias, n, minSep) {
  let placed = 0, tries = 0;
  const cells = [];
  while (placed < n && tries++ < 60000) {
    const x = 4 + ((rnd() * 24) | 0), y = 4 + ((rnd() * 24) | 0),
          z = 4 + ((rnd() * 24) | 0);
    if (!((x + y + z) & 1)) continue;
    if (cells.some(([a, b, c]) => Math.abs(a - x) + Math.abs(b - y) + Math.abs(c - z) < minSep)) continue;
    cells.push([x, y, z]);
    const hand = placed < n * bias ? 127 : -127;
    q._moore26_mass_set(x, y, z, KNOT);
    q._moore26_bondpar_set(x, y, z, hand);
    q._moore26_momentum_at_set(x, y, z, PAIRS[placed % 6], placed % 2 ? 500 : -500);
    placed++;
  }
  return placed;
}
function census() {
  let kp = 0, km = 0, np = 0, nm = 0, soil = 0, qt = 0;
  for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const mm = Number(q._moore26_mass_get(x, y, z));
      const bp = q._moore26_bondpar_get(x, y, z);
      if (((x + y + z) & 1)) {
        if (mm > 0 && mm < 6000) { if (bp > 0) { kp += mm; np++; } else if (bp < 0) { km += mm; nm++; } }
      } else {
        if (bp) soil++;
        const qc = q._moore26_charge_get(x, y, z);
        if (qc) qt += qc;
      }
    }
  return [kp, km, np, nm, soil, qt];
}
// maintained charge reservoir: half-box slab of conduit (even) cells,
// re-seeded each tick — thermostat convention, burn drain fights
// the reseed so the live charge level reads bath-vs-burn balance.
function bathReseed(sign) {
  for (let x = 2; x < 16; x++)
    for (let y = 0; y < 32; y++)
      for (let z = 0; z < 32; z++)
        if (!((x + y + z) & 1))
          q._moore26_charge_set(x, y, z, 20 * sign);
}
function domainMap() {
  const B = [];
  for (let bz = 0; bz < 4; bz++) {
    const row = [];
    for (let by = 0; by < 4; by++) {
      let net = 0;
      for (let z = bz * 8; z < bz * 8 + 8; z++)
        for (let y = by * 8; y < by * 8 + 8; y++)
          for (let x = 0; x < 32; x++) {
            const bp = q._moore26_bondpar_get(x, y, z);
            const mm = q._moore26_mass_get(x, y, z);
            if (mm > 0 && mm < 6000) net += bp;
          }
      row.push(net > 0 ? '+' : net < 0 ? '-' : '.');
    }
    B.push(row.join(' '));
  }
  return B;
}
function run(bias, tp, tg, yld, n, minSep, bath) {
  q._moore26_init(32, 32, 32);
  q._moore26_charge_flow_set(3);
  q._moore26_transpar_set(tp);
  q._moore26_transgate_set(tg);
  q._moore26_creep_yield_set(yld);
  const n0 = seedGas(bias, n, minSep || 5);
  const snap = [`seeded ${n0}${bath ? ` bath=${bath > 0 ? '+' : '-'}20 x<16` : ''}`];
  for (let t = 0; t < TICKS; t++) {
    if (bath) bathReseed(bath);
    if (t && t % STIR === 0) stir();
    q._moore26_tick();
    if (t % 50 === 49 || t === TICKS - 1) {
      const [kp, km, np, nm, soil, qt] = census();
      snap.push(`t${t + 1} +${kp}(${np}) -${km}(${nm}) soil=${soil} q=${qt}`);
    }
  }
  const [kp, km, np, nm, soil, qt] = census();
  const tot = kp + km, net = Math.abs(kp - km);
  const tail = `survived ${np + nm}/${n0} (${(tot / (n0 * KNOT)).toFixed(2)} mass)` +
    `  residual Δ=${kp - km > 0 ? '+' : ''}${kp - km} (${(net / (tot || 1)).toFixed(3)} of survivors)` +
    `  1/√N≈${(1 / Math.sqrt(np + nm)).toFixed(3)}  soil=${soil} q=${qt}`;
  return snap.join('\n   ') + '\n   ' + tail +
    '\n   map:\n   ' + domainMap().join('\n   ');
}

// Charged-bath arms: a maintained +q (or -q) half-box reservoir is the
// ONLY C-odd channel — burns drain the mismatched chirality while the
// matched sign is immune. Predict: residual drifts toward bath-sign
// beyond 1/sqrt(N); null/arm-A control (bath=0) already measured
// |D|/surv ~0.10 on this same seed.
for (const [tag, bias, tp, tg, y, n, sep, bath] of [
  ['B+ walls', 0.5, 1, 1, 0, 48, 5, 1],
  ['B+ flat ', 0.5, 0, 0, 0, 48, 5, 1],
  ['B- walls', 0.5, 1, 1, 0, 48, 5, -1],
]) { seed = 12345; console.log(`${tag}:\n   ${run(bias, tp, tg, y, n, sep, bath)}\n`); }
