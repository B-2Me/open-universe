/* clock-shear — does a translating body's proper-time debit shear
 * across its volume, or is the clock per-object?
 *
 * qPropTime's `spent` flag IS the clock register: set on BOTH ends of
 * every mass hop (moore26.c hop block), read+leared by phase 6 one
 * tick later ("one tick per flag"). The proptime-dilation lump arm
 * read null at ~3% per-cell hop fraction — but that was an aggregate.
 * This fixture resolves the field spatially: for a lump translating
 * under an inertial kick, which cells accumulate spent ticks?
 *
 * Mechanism prior (moore26.c:2625): a cell relays ONLY while it holds
 * momentum ("no momentum, no relay"). If p travels with the mass wave
 * every relayed cell spends alike -> uniform dilation, no shear.
 * If p concentrates (skin leads, interior rides) the lump carries a
 * proper-time gradient — the shear hypothesis.
 *
 * Readouts per axis-layer (dx = site d - instantaneous mass centroid,
 * d = x+y since momentum[3] drives the (1,1,0) diagonal channel):
 *   spentFrac  = spent-ticks / ticks    (the clock register itself)
 *   decayRate  = mass-decrement events / populated site-ticks
 *               (the observable consequence: evap skip on busy cells)
 * Detection: a site's mass falling by exactly 1 tick-over-tick is the
 * evap path (grid_next.mass-- is the only -1 debit; hops shed all).
 *
 * Arms:
 *   wound       thrust-probe lump (sheltered: no evap) — spent map only
 *   bare        same geometry, no winding — spent + decay maps
 *   bare-still  bare, no kick — uniform-decay control
 *   bare-off    bare + kick, propTime=0 — flag-off control
 *
 * Usage: node script/cascade/clock-shear.mjs [--ticks=120] [--arm=name]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q), NS = q._moore26_node_size();

const W = 64, C = W >> 1;
const TICKS = parseInt(arg('ticks', '40')), SETTLE = 10;
const R = 3, LM = 256, LW = 96;
const PKICK = parseInt(arg('pkick', '400'));
const ONLY = arg('arm', '');

/* scan box: momentum[3] is the (1,1,0) diagonal — the lump slides
 * +x+y. Bin sites by d = x+y (coordinate along the motion axis);
 * the box must cover drift in BOTH x and y (~0.3 cells/tick each). */
const X0 = C - 8, X1 = C + 26, Y0 = C - 8, Y1 = C + 26, Z0 = C - 6, Z1 = C + 6;
const sites = [];
for (let z = Z0; z <= Z1; z++) for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++)
  sites.push({ x, y, z, d: x + y, i: (z * W + y) * W + x });

const views = () => ({
  u16: new Uint16Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W / 2),
  u8: new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W),
});

function seedLump(wound) {
  const cells = [];
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const x = C + dx, y = C + dy, z = C + dz;
    q._moore26_mass_set(x, y, z, LM);
    if (wound) for (let e = 3; e < 6; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, LW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, LW);
    }
    cells.push([x, y, z]);
  }
  return cells;
}
/* thrust-probe kick: momentum[3] on the lump's 3^3 core (odd=3200 /
 * even=400). Kick-all was measured to SPRAY — every cell hopping at
 * p/m~1 dissolves the body into an 80-cell diagonal wake (no coherent
 * object left to ask the shear question of). The core kick translates
 * coherently: ~5.3 cells/40t before the impulse drains. */
function kick() {
  for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const kx = C + dx, ky = C + dy, kz = C + dz;
    q._moore26_momentum_at_set(kx, ky, kz, 3, (((kx + ky + kz) & 1) ? 3200 : 400));
  }
  q._moore26_momentum_set(255);
}

const ARMS = [
  { name: 'wound',      wound: true,  kicked: true,  propTime: 1 },
  { name: 'bare',       wound: false, kicked: true,  propTime: 1 },
  { name: 'bare-still', wound: false, kicked: false, propTime: 1 },
  { name: 'bare-off',   wound: false, kicked: true,  propTime: 0 },
];

for (const arm of ARMS) {
  if (ONLY && arm.name !== ONLY) continue;
  initM26(q, W, W, W);
  q._moore26_proptime_set(arm.propTime);
  q._moore26_confine_set(1);      // confine value IS the winding threshold
  q._moore26_evap_shift_set(2);
  const cells = seedLump(arm.wound);
  for (let t = 0; t < SETTLE; t++) q._moore26_tick();
  if (arm.kicked) kick();

  const prev = new Map();          /* site index -> last-tick mass */
  const cxSeries = [], massSeries = [];
  const layers = new Map();        /* dx -> {pop, spent, decays} */
  const lay = (dx) => {
    let a = layers.get(dx);
    if (!a) { a = { pop: 0, spent: 0, decays: 0 }; layers.set(dx, a); }
    return a;
  };

  for (let t = 0; t < TICKS; t++) {
    q._moore26_tick();
    const { u16, u8 } = views();
    /* pass 1: centroid along the motion axis d = x+y */
    let num = 0, den = 0;
    for (const s of sites) {
      const m = u16[(s.i * NS + OFF.mass) >> 1];
      num += s.d * m; den += m;
    }
    const cd = den ? num / den : -1;
    cxSeries.push(cd); massSeries.push(den);
    if (cd < 0) continue;
    const cdi = Math.round(cd);
    /* pass 2: bin every box site by axis-offset from centroid */
    for (const s of sites) {
      const m = u16[(s.i * NS + OFF.mass) >> 1];
      const sp = u8[s.i * NS + OFF.spent];
      const dx = s.d - cdi;
      const a = lay(dx);
      if (m > 0) a.pop++;
      if (sp) a.spent++;
      const pm = prev.get(s.i);
      if (pm !== undefined && pm > 0 && m === pm - 1) a.decays++;
      prev.set(s.i, m);
    }
  }

  const dxTot = cxSeries.length > 1 ? cxSeries[cxSeries.length - 1] - cxSeries[0] : 0;
  console.log(`\n=== arm ${arm.name} (wound=${arm.wound} kicked=${arm.kicked} propTime=${arm.propTime}) ===`);
  console.log(`seeded ${cells.length} sites | centroid: ${cxSeries[0]?.toFixed(2)} -> ${cxSeries[cxSeries.length - 1]?.toFixed(2)} (drift ${dxTot.toFixed(2)}) | mass ${massSeries[0]} -> ${massSeries[massSeries.length - 1]}`);
  console.log(`  dx | pop-ticks | spent | spent/pop | decays | decayRate`);
  const keys = [...layers.keys()].sort((a, b) => a - b);
  for (const dx of keys) {
    const a = layers.get(dx);
    if (!a.pop && !a.spent) continue;
    console.log(`  ${String(dx).padStart(3)} | ${String(a.pop).padStart(9)} | ${String(a.spent).padStart(11)} | ${(a.pop ? a.spent / a.pop : 0).toFixed(3).padStart(9)} | ${String(a.decays).padStart(6)} | ${a.pop ? (a.decays / a.pop).toFixed(4) : '—'}`);
  }
}
