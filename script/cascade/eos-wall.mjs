/* eos-wall — packed committed core against a hard committed wall.
 *
 * The §3.4 apparatus.  Mechanism history (all measured):
 *   - winding-fatigue wall (qWallStall): LEAKS — stall checks only
 *     the x-corner conduit; mass lands on the wall via in-plane
 *     edge hops and escapes through the unsaturated outer corner.
 *   - bondPar domain wall (qTransGate): SEALS — every hop presses
 *     ALL nonzero-component faces of v, so any landing on the shell
 *     presses a disagreeing face.  Verified: zero leak, exact
 *     conservation — BUT it is a CHIRAL membrane: it confines only
 *     lumps whose bondPar disagrees with the soil.  The scar->pair
 *     production cycle mints -1 mass inside the +1 core, and -1
 *     walks straight through the -1 wall (agreeing parity).
 *
 * So the container is a selective membrane + drain moat:
 *   wall   = massless bondPar=-1 soil shell at Chebyshev h+1
 *   sample = packed handed core (mass=256/site, bondPar=+1)
 *   drain  = each tick, mass at d>=h+1 is zeroed fixture-side and
 *            counted -> the drain rate IS the antimatter flux, a
 *            pressure readout of the annihilation/production cycle.
 *   parCore=0 -> handed lumps merge on contact (compressible chiral
 *            fluid; parCore=1 would be the Pauli-rigid control).
 *   qSat=255  -> suppresses string-break minting on worn lanes.
 *
 * Pressure readout: ev81/t = transGate denial rate (refused
 * crossings ~ contact force), creep = push history, lean = |p| on
 * the boundary layer, drain = escaped/minted flux.
 *
 * Arms:
 *   A) J sweep at fixed h -> thermal scaling of P
 *   B) unhanded control (bondPar=0 -> leaks, drain shows it)
 *   C) parCore=1 rigid control (rho frozen, creep explodes)
 *   D) compression ladder h 8->4 -> P(rho)
 *
 * Usage: node script/cascade/eos-wall.mjs
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q), NS = q._moore26_node_size();

const W = 64, C = W >> 1;
const CORE_W = 48, MCAP = 65535;
const T_SETTLE = 60, T_MEAS = 140;
const JIT_FRAC = 0.25;

const isEven = (x, y, z) => ((x + y + z) & 1) === 0;
const cheb = (x, y, z) => Math.max(Math.abs(x - C), Math.abs(y - C), Math.abs(z - C));

const views = () => ({
  u16: new Uint16Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W / 2),
  i8: new Int8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W),
});
const mAt = (u16, i) => u16[(i * NS + OFF.mass) >> 1];
const bAt = (i8, i) => i8[i * NS + OFF.bondPar];

function buildWall(hw) {
  for (let z = C - hw; z <= C + hw; z++)
  for (let y = C - hw; y <= C + hw; y++)
  for (let x = C - hw; x <= C + hw; x++)
    if (cheb(x, y, z) === hw) q._moore26_bondpar_set(x, y, z, -1);
}
function seedCore(h, m, handed) {
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    q._moore26_mass_set(x, y, z, m);
    if (handed) q._moore26_bondpar_set(x, y, z, 1);
    for (let e = 3; e <= 8; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, CORE_W);
      q._moore26_winding_set(x, y, z, 2 * e + 1, CORE_W);
    }
  }
}

/* drain moat + maintain wall: zero every cell's mass at d>=h+1 and
 * re-assert the wall's -1 soil each tick — a +1 flight landing on a
 * wall cell would otherwise stamp the soil +1 and open a door.
 * Returns the drained mass split by parity. */
function drain(h) {
  const { u16, i8 } = views();
  let pos = 0, neg = 0, neu = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const d = cheb(x, y, z);
    if (d <= h) continue;
    const i = (z * W + y) * W + x, m = mAt(u16, i);
    const b = bAt(i8, i);
    if (m) {
      if (b > 0) pos += m; else if (b < 0) neg += m; else neu += m;
      q._moore26_mass_set(x, y, z, 0);
    }
    const want = d === h + 1 ? -1 : 0;
    if (b !== want) q._moore26_bondpar_set(x, y, z, want);
  }
  return { pos, neg, neu };
}

/* quasi-static shrink: collect moat mass (incl. the old -1 soil),
 * re-soil the wall at the new shell, redistribute claimed mass over
 * the new interior. */
function shrinkWall(hOld, hNew) {
  let claimed = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const d = cheb(x, y, z);
    if (d <= hNew || d > hOld + 1) continue;
    claimed += q._moore26_mass_get(x, y, z);
    q._moore26_mass_set(x, y, z, 0);
    q._moore26_bondpar_set(x, y, z, 0);
  }
  buildWall(hNew + 1);
  let spill = claimed;
  for (let z = C - hNew; z <= C + hNew && spill; z++)
  for (let y = C - hNew; y <= C + hNew && spill; y++)
  for (let x = C - hNew; x <= C + hNew && spill; x++) {
    const m = q._moore26_mass_get(x, y, z), room = MCAP - m;
    if (room <= 0) continue;
    const add = Math.min(room, spill);
    q._moore26_mass_set(x, y, z, m + add);
    spill -= add;
  }
  return spill;
}

function jitter(h, J, rng) {
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    if (!isEven(x, y, z) || rng() > JIT_FRAC) continue;
    if (!q._moore26_mass_get(x, y, z)) continue;
    q._moore26_momentum_at_set(x, y, z, (rng() * 13) | 0, (rng() < 0.5 ? -1 : 1) * J);
  }
}

function meas(h) {
  const { u16, i8 } = views();
  let mass = 0, vol = 0, mMax = 0, neg = 0;
  const boxVol = (2 * h + 1) ** 3;
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    const i = (z * W + y) * W + x, m = mAt(u16, i);
    if (!m) continue;
    if (bAt(i8, i) < 0) neg += m;
    mass += m; vol++; if (m > mMax) mMax = m;
  }
  let creep = 0, lean = 0;
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    creep += q._moore26_creep_get(x, y, z);
    if (cheb(x, y, z) === h)
      for (let e = 0; e < 13; e++) {
        const p = q._moore26_momentum_at_get(x, y, z, e);
        lean += p < 0 ? -p : p;
      }
  }
  return { mass, vol, rho: mass / boxVol, rhoCell: vol ? mass / vol : 0, mMax, neg, creep, lean };
}

let seed = 12345;
const rng = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;

function init({ parCore = 0 } = {}) {
  initM26(q, W, W, W);
  q._moore26_momentum_set(255);
  q._moore26_transgate_set(1);       /* the domain wall */
  q._moore26_parcore_set(parCore);
  q._moore26_creep_yield_set(0);     /* walls never breach */
  q._moore26_evap_shift_set(0);
  q._moore26_sat_set(255);           /* suppress string-break mint */
}

function leg(h, J) {
  let dP = 0, dN = 0, dU = 0;
  for (let t = 0; t < T_SETTLE; t++) {
    jitter(h, J, rng); q._moore26_tick();
    const d = drain(h); dP += d.pos; dN += d.neg; dU += d.neu;
  }
  const ev0 = Number(q._moore26_events(81));
  dP = dN = dU = 0;
  for (let t = 0; t < T_MEAS; t++) {
    jitter(h, J, rng); q._moore26_tick();
    const d = drain(h); dP += d.pos; dN += d.neg; dU += d.neu;
  }
  const s = meas(h);
  s.ev = (Number(q._moore26_events(81)) - ev0) / T_MEAS;
  s.dP = dP / T_MEAS; s.dN = dN / T_MEAS; s.dU = dU / T_MEAS;
  return s;
}
const row = (tag, s) => console.log(
  `${tag.padStart(10)} | m=${String(s.mass).padStart(7)} | rho=${s.rho.toFixed(1).padStart(6)} (cell ${s.rhoCell.toFixed(0)})` +
  ` | ev81/t=${s.ev.toFixed(1).padStart(6)} | drain+/-/0=${s.dP.toFixed(0)}/${s.dN.toFixed(0)}/${s.dU.toFixed(0)}` +
  ` | creep=${String(s.creep).padStart(6)} | mMax=${String(s.mMax).padStart(5)} | -in=${s.neg}`);

console.log(`=== eos-wall: handed core in a chiral membrane box ===`);
console.log(`wall=-1 soil @h+1, drain moat d>=h+1, sample=+1 m=256, transGate=1, parCore=0`);

/* ---- arm A: thermal scaling ---- */
for (const J of [64, 128, 256]) {
  init(); const h = 8; buildWall(h + 1); seedCore(h, 256, true);
  row(`A J=${J}`, leg(h, J));
}

/* ---- arm B: unhanded control -> leaks, drain catches it ---- */
{
  init(); const h = 8; buildWall(h + 1); seedCore(h, 256, false);
  row('B unhanded', leg(h, 256));
}

/* ---- arm C: Pauli-rigid control ---- */
{
  init({ parCore: 1 }); const h = 8; buildWall(h + 1); seedCore(h, 256, true);
  row('C pauli', leg(h, 256));
}

/* ---- arm D: compression ladder ---- */
{
  init();
  let h = 8; buildWall(h + 1); seedCore(h, 256, true);
  for (; h >= 4; h -= 2) {
    const s = leg(h, 256);
    row(`D h=${h}`, s);
    if (h > 4) {
      const spill = shrinkWall(h, h - 2);
      if (spill) console.log(`           (spill=${spill} — interior at cap)`);
    }
  }
}
process.exit(0);
