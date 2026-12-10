// spectro-xsec.mjs — sigma(nu,b) resonance curve + channel matrix
// on the bound composite, at GRAZING impact parameters.
//
// Extends xsec.mjs (the b=0 scan that read P_int|arrived=1.00 flat —
// head-on geometric capture saturates and masks any frequency peak).
// Design (Gemini spec, Pattern #1/#3 guards):
//   * nu swept finely across geo_gap (~34): 22..46 step 2, plus
//     high-nu shatter probes {80,150}.
//   * b lanes {0,1.41,2.83,4.24}: probe on ch6=(+1,+1,0) at (6,y0,TZ);
//     y0 must keep launch parity even (packet_set refuses odd cells).
//   * Probe tag = packetGen stamped 255: causal depth propagates as
//     max() through hops/merges while ambient photons sit at shallow
//     depth — separates probe from self-emission even AT nu=34 (the
//     ambiguity that made xsec.mjs's line-center reads bookkeeping).
//     packetBorn does NOT work (restamped to qTick during transit).
//   * Persistent grid per b column; the PUMPED arm re-pins the target
//     to a post-settle snapshot, DECAYING never re-pins — nu shots
//     interleaved so every nu samples all drift epochs evenly.
//   * Per-shot decomposition: transmitted / deflected / absorbed /
//     armed / shattered / drip+latedrip, PLUS ev17 stim deltas.
//     Shower census is baseline-subtracted per shot.
//   * --blank: vacuum control, same grid.
//
// TRAPS (burned once): moore26_init floors dims to pow2 — N=24 silently
// runs 16^3 while your IDX math reads wrong cells (guard below);
// mass/winding/heat are u16 (use getters, not u8 heap reads).
//
// Run: node script/cascade/spectro-xsec.mjs [--n=16] [--shots=8]
//        [--pump=1,0] [--blank] [--nus=...] [--y0s=...]
import { loadM26, initM26, nodeOff, ev } from '../lib/m26.mjs';
import { opts, loadConfig } from '../lib/p3.mjs';
const { opt, num } = opts(loadConfig());
const N = num('n', 16) | 0;
if ((N & (N - 1)) !== 0 || N < 8)
  throw new Error(`N=${N} rejected — moore26_init floors dims to pow2 (24 silently runs 16^3)`);
const TX = 10, TY = N - 4, TZ = N - 4;
const M = num('m', 200) | 0;
const SETTLE = num('settle', 45) | 0;
const FLIGHT = num('flight', 16) | 0;
const SHOTS = num('shots', 6) | 0;
const BLANK = opt('blank');
// --excited: seed above the tv>512 unwind floor (6 pairs @128 -> tv~760,
// line ~nu=50 vs ground-state ~34) + arm spec_mem so absorbed offers
// stand as incipient modes at their own nu (the stim path). The
// ground-state arms below sit at tv~509 — arrested: pump arms can't
// differ and ev17 is structurally forbidden.
const EXCITED = opt('excited');
// --noprobe: no-probe control — identical jitter/flight/rePin schedule,
// zero probe injected. Measures the excited target's SPONTANEOUS
// background (self-unwind dm/dw, self-stim ev17) so probe-driven
// reactions can be separated from the target's own drift.
const NOPROBE = opt('noprobe');
const NU_LIST = opt('nus', '22,24,26,28,30,32,34,36,38,40,42,44,46,80,150')
  .split(',').map(Number);
const Y0_LIST = opt('y0s') ? opt('y0s').split(',').map(Number)
  : [0, -2, -4, -6].map((d) => TY - 4 + d);       // b={0,1.41,2.83,4.24}
// y0 must keep (6,y0,TZ) even-parity — packet_set silently refuses odd
// sublattice cells. Even TY (N-4) + even y0 => b spacing of sqrt(2).
const PUMPS = opt('pump', '1,0').split(',').map(Number);

const q = await loadM26();
const OFF = nodeOff(q);
let NS = 0;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * N * N * N);
const IDX = (x, y, z) => (((z & (N - 1)) * N + (y & (N - 1))) * N + (x & (N - 1))) * NS;
const beamDist = (x, y, y0) => {           // toroidal lane distance
  const d = Math.abs((((y - x - (y0 - 6)) % N) + N) % N);
  return Math.min(d, N - d);
};
const op = OFF.packet, on = OFF.packetNu, oi = OFF.incip, oin = OFF.incipNu,
      og = OFF.packetGen;
// Probe tag: packetGen is causal depth carried as max() through hops and
// merges; engine-minted photons start at 0 or inherit shallow ancestry.
// Stamping the probe gen=255 separates it from ALL ambient photons —
// including the object's own line emission at nu~34 (the ambiguity that
// made xsec.mjs's line-center reads bookkeeping-only).

function pinDials() {
  q._moore26_reflect_set(255);
  q._moore26_res_emit_set(1);
  q._moore26_vac_rate_set(0);
  q._moore26_vac_floor_set(128);
  q._moore26_vac_spec_set(0);
  q._moore26_vac_pol_set(0);
  q._moore26_rung_shift_set(1);
  q._moore26_incip_ttl_set(120);
  q._moore26_mode_ledger_set(1);
  q._moore26_wear_decay_set(0);
  q._moore26_heat_flow_set(0);
  q._moore26_confine_set(0);
  q._moore26_absorb_set(0);
  q._moore26_spec_mem_set(EXCITED ? 255 : 0);
  if (+num('vf', 0)) q._moore26_vac_flight_set(1);
}

let tickCount = 0;                    // mirrors qTick (init resets to 0)
const tick = () => { q._moore26_tick(); tickCount++; };

let SNAP = null;                     // post-settle target registers
const seedTarget = () => {
  q._moore26_mass_set(TX, TY, TZ, M);
  if (EXCITED) {
    for (let e = 0; e < 6; e++) {
      q._moore26_winding_set(TX, TY, TZ, 2 * e, 128);
      q._moore26_winding_set(TX, TY, TZ, 2 * e + 1, 128);
    }
    return;
  }
  for (const [e, w] of [[3, 160], [4, 240], [5, 320]]) {
    q._moore26_winding_set(TX, TY, TZ, 2 * e, w);
    q._moore26_winding_set(TX, TY, TZ, 2 * e + 1, w);
  }
};
const snapTarget = () => {
  SNAP = { mass: objMass(), wind: [] };
  for (let c = 0; c < 26; c++) SNAP.wind[c] = Number(q._moore26_winding_get(TX, TY, TZ, c));
};
const rePin = () => {
  if (!SNAP || BLANK) return;
  q._moore26_mass_set(TX, TY, TZ, SNAP.mass);
  for (let c = 0; c < 26; c++) q._moore26_winding_set(TX, TY, TZ, c, SNAP.wind[c]);
};

function freshColumn() {              // once per b column
  initM26(q, N, N, N);
  NS = q._moore26_node_size();
  tickCount = 0;
  pinDials();
  if (BLANK) { SNAP = null; return; }
  seedTarget();
  for (let t = 0; t < SETTLE; t++) tick();
  snapTarget();
}

const nearIdx = (fn) => {
  for (let x = TX - 4; x <= TX + 4; x++) for (let y = TY - 4; y <= TY + 4; y++)
    for (let z = TZ - 4; z <= TZ + 4; z++)
      if (Math.hypot(x - TX, y - TY, z - TZ) <= 4) fn(x, y, z);
};
const incipE = (h) => {
  let s = 0;
  nearIdx((x, y, z) => {
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) if (h[i + oi + c] > 0) s += h[i + oi + c] * (h[i + oin + c] || 1);
  });
  return s;
};
const nearHeat = () => {              // getters — u16 registers
  let s = 0; nearIdx((x, y, z) => { s += Number(q._moore26_heat_get(x, y, z)); });
  return s;
};
const objMass = () => Number(q._moore26_mass_get(TX, TY, TZ));
const objWind = () => {
  let s = 0;
  for (let c = 0; c < 26; c++) s += Number(q._moore26_winding_get(TX, TY, TZ, c));
  return s;
};
const objTv = () => {                  // committed volume — unwind floor is tv>512
  let tv = 0;
  for (let e = 0; e < 13; e++) {
    const a = Number(q._moore26_winding_get(TX, TY, TZ, 2 * e)),
          b = Number(q._moore26_winding_get(TX, TY, TZ, 2 * e + 1));
    const m = Math.min(a, b);
    if (m >= 32) tv += m;              // qCommitMin
  }
  return tv;
};
const showerCensus = (h, y0) => {      // non-probe packet energy near + fwd
  let cnt = 0, E = 0;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const near = Math.hypot(x - TX, y - TY, z - TZ) <= 10;
    const fwdArc = ((x - TX) & (N - 1)) <= 8 && (x - TX) !== 0;
    if (!near && !(fwdArc && beamDist(x, y, y0) <= 2)) continue;
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) {
      const p = h[i + op + c], pn = h[i + on + c];
      if (p > 0 && pn > 0 && h[i + og + c] !== 255) { cnt += p; E += p * pn; }
    }
  }
  return { cnt, E };
};

function shot(y0, nu, jitter) {
  for (let j = 0; j < jitter + 10; j++) tick();
  const h0 = heap();
  const iE0 = incipE(h0), m0 = objMass(), w0 = objWind(), ht0 = nearHeat();
  const sh0 = showerCensus(h0, y0);
  const e17a = ev(q, 17);
  if (!NOPROBE) {
    q._moore26_packet_set(6, y0, TZ, 6, 1);
    q._moore26_packet_nu_set(6, y0, TZ, 6, nu);
    heap()[IDX(6, y0, TZ) + og + 6] = 255;   // gen-tag the probe
  }
  const lo = Math.max(2, nu * 0.6), hi = nu * 1.6;
  let seen = false, fwdSeen = false;
  for (let t = 0; t < FLIGHT; t++) {
    tick();
    const h = heap();
    for (let a = -1; a <= 8; a++) for (let y = 0; y < N; y++) for (let z = TZ - 1; z <= TZ + 1; z++) {
      const x = (TX + a) & (N - 1);
      if (beamDist(x, y, y0) > 2) continue;
      const i = IDX(x, y, z);
      for (let c = 6; c < 18; c++) {
        const pn = h[i + on + c];
        if (h[i + op + c] > 0 && pn >= lo && pn <= hi && h[i + og + c] === 255) {
          seen = true; if (a >= 2) fwdSeen = true;
        }
      }
    }
  }
  const h = heap();
  let fwd = 0, fwdNu = 0, fwdCh = -1;
  for (let a = 1; a <= 8; a++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const x = (TX + a) & (N - 1);
    if (beamDist(x, y, y0) > 2) continue;
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) {
      const p = h[i + op + c], pn = h[i + on + c];
      if (p > fwd && pn >= lo && pn <= hi && h[i + og + c] === 255) { fwd = p; fwdNu = pn; fwdCh = c; }
    }
  }
  const sh = showerCensus(h, y0);
  const showerE = sh.E - sh0.E - fwd * fwdNu,   // probe itself isn't shower
        shower = sh.cnt - sh0.cnt - fwd;
  const dIE = incipE(h) - iE0, dm = objMass() - m0,
        dw = objWind() - w0, dHt = nearHeat() - ht0,
        stim = ev(q, 17) - e17a;
  let cls;
  if (fwd > 0) cls = fwdCh === 6 ? 'transmitted' : 'deflected';
  else if (fwdSeen) cls = 'latedrip';
  else if (!seen) cls = 'drip';
  else if (dIE >= nu * 0.5) cls = 'armed';
  else if (showerE >= nu) cls = 'shattered';
  else cls = 'absorbed';
  const survE = fwd * fwdNu;
  return { cls, seen, fwdSeen, survE, showerE, dIE, dm, dw, dHt, stim };
}

const pad = (v) => String(v || 0).padStart(4);
const avg = (v, n) => (n ? (v / n) : 0).toFixed(1).padStart(6);
const KEY = { transmitted: 'T', deflected: 'D', absorbed: 'A', shattered: 'S',
              armed: 'arm', drip: 'drp', latedrip: 'lte' };
function fold(r, t) {
  t.n++;
  t[KEY[r.cls]]++;
  t.stim += r.stim; t.survE += r.survE; t.showE += r.showerE;
  t.dIE += r.dIE; t.dm += r.dm; t.dw += r.dw; t.dHt += r.dHt;
}

function sweep(pump) {
  console.log(`\n=== spectro-xsec ${BLANK ? 'VACUUM BLANK' : 'bound target'} pump=${pump} ` +
    `(M=${M}, ${EXCITED ? 'EXCITED tv>512 spec_mem=1' : 'ground-state tv~509'}${NOPROBE ? ' NO-PROBE CONTROL' : ''}, ` +
    `dials pinned, N=${N}) shots=${SHOTS}/cell ===`);
  console.log(' nu      b |   T   D   A   S arm drp lte stim | P_int|arr  survE  showE  dIE   dm    dw    dHeat');
  for (const y0 of Y0_LIST) {
    const b = Math.abs(TY - 4 - y0) / Math.SQRT2;
    freshColumn();
    if (!BLANK) console.log(` -- b=${b.toFixed(2)} col: tv=${objTv()} mass=${objMass()} geo_gap=${q._moore26_geo_gap(TX, TY, TZ)}`);
    const acc = {};
    const tally = (nu) => acc[nu] || (acc[nu] = {
      T: 0, D: 0, A: 0, S: 0, arm: 0, drp: 0, lte: 0, stim: 0,
      survE: 0, showE: 0, dIE: 0, dm: 0, dw: 0, dHt: 0, n: 0 });
    // interleave nu in BOTH arms — every nu samples all drift epochs
    for (let s = 0; s < SHOTS; s++) for (const nu of NU_LIST) {
      if (pump) rePin();
      const r = shot(y0, nu, (s + nu) % 8);
      fold(r, tally(nu));
    }
    for (const nu of NU_LIST) {
      const t = acc[nu];
      const live = t.n - t.drp;
      const past = t.T + t.lte + t.D;
      const pint = live ? (live - past) / live : 0;
      console.log(`${String(nu).padStart(3)}  ${b.toFixed(2).padStart(5)} |` +
        `${pad(t.T)}${pad(t.D)}${pad(t.A)}${pad(t.S)}${pad(t.arm)}${pad(t.drp)}${pad(t.lte)}${pad(t.stim)} |` +
        `  ${pint.toFixed(2)}    ${avg(t.survE, t.n)} ${avg(t.showE, t.n)} ${avg(t.dIE, t.n)}` +
        ` ${avg(t.dm, t.n)} ${avg(t.dw, t.n)} ${avg(t.dHt, t.n)}`);
    }
  }
}

for (const pump of PUMPS) sweep(pump);
