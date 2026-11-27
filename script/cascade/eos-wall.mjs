/* eos-wall — packed committed core against a hard committed wall.
 *
 * The §3.4 apparatus.  Mechanism history (all measured):
 *   - winding-fatigue wall (qWallStall): LEAKS — stall checks only
 *     the x-corner conduit; mass sediments onto wall cells and
 *     escapes through the unsaturated outer corner.
 *   - bondPar domain wall (qTransGate): SEALS — but only via soil
 *     on EVEN-parity cells.  The gate runs on hopping ODD cells
 *     (matter sites) and reads the even conduit faces each hop
 *     presses on.  Verified by parity-split: -1 on even cells alone
 *     retains ~80% of the sample; -1 on odd cells alone ~65%.
 *   - -1 soil on ODD cells is an ANTIMATTER IGNITION SITE: it adds
 *     zero containment, and massFlight donations landing mass on
 *     an odd -1 wall cell detonate Phase-1c range-2 annihilation
 *     vs the +1 interior -> scar -> pair production -> burn loop.
 *     (Was the 40-60%/leg mass-burn confound in v4.)
 *   - maintenance: a +1 flight landing on a wall cell can stamp
 *     its soil +1 (door), and wall cells must stay mass-free (an
 *     even -1 cell holding mass>=32 signs its chargeFlight - and
 *     burns adjacent +1 through the charged-conduit rule) — the
 *     drain pass re-soils the shell and zeroes mass+charge on all
 *     cells at d>=h+1 every tick.
 *
 * Pressure readout: ev81 = transGate denial count — total boundary
 * FORCE, not pressure.  P = ev81/A_odd where A_odd = odd-parity
 * boundary hoppers at d=h = (L^3-(L-2)^3)/2, L=2h+1.  (The v4
 * "saturation" was the wall area shrinking 2.2x under it.)
 *
 * Arms:
 *   A) J sweep at fixed h -> thermal scaling
 *   B) unhanded control (leaks — chiral selectivity)
 *   C) parCore=1 rigid control (frozen jam)
 *   D) compression ladder h={8,7,6,5,4} -> P(rho)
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
/* odd-parity hoppers on the d=h boundary shell */
const areaOdd = (h) => (((2 * h + 1) ** 3 - (2 * h - 1) ** 3) / 2);

const views = () => ({
  u16: new Uint16Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W / 2),
  i16: new Int16Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W / 2),
  i8: new Int8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * W * W * W),
});
const mAt = (u16, i) => u16[(i * NS + OFF.mass) >> 1];
const cAt = (i16, i) => i16[(i * NS + OFF.charge) >> 1];
const bAt = (i8, i) => i8[i * NS + OFF.bondPar];

function buildWall(hw) {
  for (let z = C - hw; z <= C + hw; z++)
  for (let y = C - hw; y <= C + hw; y++)
  for (let x = C - hw; x <= C + hw; x++)
    if (cheb(x, y, z) === hw && isEven(x, y, z))
      q._moore26_bondpar_set(x, y, z, -1);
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

/* drain moat + maintain wall each tick: zero mass AND charge on all
 * cells at d>=h+1 (charge drain kills the even-wall chargeFlight
 * burn), re-assert -1 on the shell's even cells only. */
function drain(h) {
  const { u16, i16, i8 } = views();
  let pos = 0, neg = 0, neu = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const d = cheb(x, y, z);
    if (d <= h) continue;
    const i = (z * W + y) * W + x, m = mAt(u16, i), b = bAt(i8, i);
    if (m) {
      if (b > 0) pos += m; else if (b < 0) neg += m; else neu += m;
      q._moore26_mass_set(x, y, z, 0);
    }
    if (cAt(i16, i)) q._moore26_charge_set(x, y, z, 0);
    const want = (d === h + 1 && isEven(x, y, z)) ? -1 : 0;
    if (b !== want) q._moore26_bondpar_set(x, y, z, want);
  }
  return { pos, neg, neu };
}

/* quasi-static shrink: collect the moat ring's mass, re-soil the
 * wall at the new shell (even-only), redistribute over interior. */
function shrinkWall(hOld, hNew) {
  let claimed = 0;
  for (let z = 0; z < W; z++) for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const d = cheb(x, y, z);
    if (d <= hNew || d > hOld + 1) continue;
    claimed += q._moore26_mass_get(x, y, z);
    q._moore26_mass_set(x, y, z, 0);
    q._moore26_bondpar_set(x, y, z, 0);
    q._moore26_charge_set(x, y, z, 0);
  }
  buildWall(hNew + 1);
  /* spread claimed mass EVENLY over the interior (share/cell) —
   * corner-first packing (min(room,spill) in scan order) leaves a
   * cap-loaded wedge that suppresses the coarsening transient and
   * read as fake zero wall force at h<=7 */
  let vol = 0;
  for (let z = C - hNew; z <= C + hNew; z++)
  for (let y = C - hNew; y <= C + hNew; y++)
  for (let x = C - hNew; x <= C + hNew; x++) vol++;
  const share = Math.ceil(claimed / vol);
  let spill = 0;
  for (let z = C - hNew; z <= C + hNew; z++)
  for (let y = C - hNew; y <= C + hNew; y++)
  for (let x = C - hNew; x <= C + hNew; x++) {
    const m = q._moore26_mass_get(x, y, z);
    const add = Math.min(share, MCAP - m);
    q._moore26_mass_set(x, y, z, m + add);
    /* cells emptied by coarsening have bondPar=0 — refilled mass
     * must be re-handed or it leaks through the -1 wall unhanded */
    q._moore26_bondpar_set(x, y, z, 1);
    spill += share - add;
  }
  return spill;
}

function jitter(h, J, rng) {
  /* ODD cells are the mass hoppers (the transGate relay runs on
   * them; even cells are the conduit faces they press).  Verified:
   * odd-cell jitter gives ~9x the wall denials of even-cell jitter. */
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    if (isEven(x, y, z) || rng() > JIT_FRAC) continue;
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
    if (cheb(x, y, z) === h && !isEven(x, y, z))
      for (let e = 0; e < 13; e++) {
        const p = q._moore26_momentum_at_get(x, y, z, e);
        lean += p < 0 ? -p : p;
      }
  }
  return { mass, vol, rho: mass / boxVol, rhoCell: vol ? mass / vol : 0,
           mMax, neg, creep, lean, A: areaOdd(h) };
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

function leg(h, J, settle = T_SETTLE) {
  for (let t = 0; t < settle; t++) {
    jitter(h, J, rng); q._moore26_tick(); drain(h);
  }
  const ev0 = Number(q._moore26_events(81));
  let dP = 0, dN = 0, dU = 0, evA = 0;
  for (let t = 0; t < T_MEAS; t++) {
    jitter(h, J, rng); q._moore26_tick();
    const d = drain(h); dP += d.pos; dN += d.neg; dU += d.neu;
    if (t === (T_MEAS >> 1) - 1) evA = Number(q._moore26_events(81)) - ev0;
  }
  const s = meas(h);
  s.ev = (Number(q._moore26_events(81)) - ev0) / T_MEAS;
  s.evA = evA / (T_MEAS >> 1);                    /* transient half */
  s.evB = (Number(q._moore26_events(81)) - ev0 - evA) / (T_MEAS >> 1);
  s.dP = dP / T_MEAS; s.dN = dN / T_MEAS; s.dU = dU / T_MEAS;
  return s;
}
const row = (tag, s) => console.log(
  `${tag.padStart(10)} | m=${String(s.mass).padStart(7)} | rho=${s.rho.toFixed(1).padStart(6)} (cell ${s.rhoCell.toFixed(0)})` +
  ` | F=${s.ev.toFixed(1).padStart(5)} (${s.evA.toFixed(0)}->${s.evB.toFixed(0)}) | P=F/A=${(s.ev / s.A).toFixed(4)} | lean/A=${(s.lean / s.A).toFixed(0).padStart(5)}` +
  ` | drn+/-/0=${s.dP.toFixed(0)}/${s.dN.toFixed(0)}/${s.dU.toFixed(0)} | creep=${String(s.creep).padStart(6)} | mMax=${String(s.mMax).padStart(5)} | -in=${s.neg}`);

console.log(`=== eos-wall v7: even-soil chiral membrane box ===`);
console.log(`-1 soil on EVEN wall cells only; drain moat (mass+charge) at d>=h+1`);

const ONLY = process.argv[2];           /* e.g. 'D' skips A-C */

/* ---- arm A: thermal scaling ---- */
if (!ONLY || ONLY === 'A')
for (const J of [64, 128, 256]) {
  init(); const h = 8; buildWall(h + 1); seedCore(h, 256, true);
  row(`A J=${J}`, leg(h, J));
}

/* ---- arm B: unhanded control ---- */
if (!ONLY || ONLY === 'B') {
  init(); const h = 8; buildWall(h + 1); seedCore(h, 256, false);
  row('B unhanded', leg(h, 256));
}

/* ---- arm C: Pauli-rigid control ---- */
if (!ONLY || ONLY === 'C') {
  init({ parCore: 1 }); const h = 8; buildWall(h + 1); seedCore(h, 256, true);
  row('C pauli', leg(h, 256));
}

/* top the interior back to a target mass after each shrink —
 * constant-mass compression: rho_geo genuinely rises as the box
 * shrinks (without it, the annihilation/drain bleed makes the
 * ladder a decay sequence, not a compression) */
function topUp(h, target) {
  let have = 0, vol = 0;
  for (let z = C - h; z <= C + h; z++)
  for (let y = C - h; y <= C + h; y++)
  for (let x = C - h; x <= C + h; x++) {
    have += q._moore26_mass_get(x, y, z); vol++;
  }
  let deficit = target - have;
  if (deficit <= 0) return 0;
  let spill = deficit;
  const share = Math.ceil(deficit / vol);
  for (let z = C - h; z <= C + h && spill > 0; z++)
  for (let y = C - h; y <= C + h && spill > 0; y++)
  for (let x = C - h; x <= C + h && spill > 0; x++) {
    const m = q._moore26_mass_get(x, y, z), room = MCAP - m;
    if (room <= 0) continue;
    const add = Math.min(share, room, spill);
    q._moore26_mass_set(x, y, z, m + add);
    q._moore26_bondpar_set(x, y, z, 1);
    spill -= add;
  }
  return deficit - spill;
}

/* ---- arm D: constant-mass compression ladder — no settle after
 * shrink: the re-collapse transient IS the compression signal for
 * a self-bound medium (settle would hide it).  topUp restores the
 * h=8 mass each stage so rho_geo genuinely rises ---- */
if (!ONLY || ONLY === 'D') {
  init();
  let h = 8; buildWall(h + 1); seedCore(h, 256, true);
  let target = 0;
  for (; h >= 4; h--) {
    const s = leg(h, 256, 0);
    row(`D h=${h}`, s);
    if (h === 8) target = s.mass;   /* lock the ladder's mass */
    if (h > 4) {
      const spill = shrinkWall(h, h - 1);
      if (spill) console.log(`           (spill=${spill} — interior at cap)`);
      const added = topUp(h - 1, target);
      if (added) console.log(`           (topup +${added} to hold m=${target})`);
    }
  }
}
process.exit(0);
