// xsec.mjs — bound-object reaction cross-sections at fm scale.
// Nature's measurement: fire probes at a bound object, classify each
// event, get sigma(nu, b) — the reaction matrix, not just totals.
//
// Target: mass-bearing composite self-tuned into the radiating band
//   (4*mass < loop_winding < 8*mass) — settles to a stable line ~34.
// Probe: single packet on ch6=(+1,+1,0) injected 4 hops upstream at
//   (6,y0,16) -> impact b = |12-y0|/sqrt(2) at the object (10,16,16).
//   Short flight (4 hops to contact) limits the lone-quantum drip.
//
// Metrics per event (raw NodeState reads — wasm getters are ~50us):
//   transmitted — probe-energy packet survives past the object on the
//                 forward corridor (nu in [0.6nu,1.6nu])
//   armed       — near-object incipient energy grew by ~probe nu
//                 (mode uptake — the absorption channel)
//   shattered   — probe gone, emitted energy >> spontaneous baseline
//   absorbed    — probe gone after reaching r<4, no big shower
//   drip        — probe never seen in the r<4 sphere (transit death;
//                 excluded from P_int which is quoted per-ARRIVAL)
// Probe tagging: for nu != object line (~34) the nu-window separates
//   probe from the object's own emitted photons. At nu=34 the arm
//   growth (delta incipient energy) is the discriminator.
//
// Scans:
//   --scan=nu   excitation function sigma(nu) at b=0 (resonance curve)
//   --scan=b    opacity profile sigma(b) at fixed nu
// Run: node script/cascade/xsec.mjs --scan=nu --shots=8
import { loadM26, initM26, nodeOff, ev } from '../lib/m26.mjs';
import { opts, loadConfig } from '../lib/p3.mjs';
const { opt, num } = opts(loadConfig());
const N = 32;
const TX = 10, TY = 16, TZ = 16;
const M = num('m', 200) | 0;
const SETTLE = num('settle', 45) | 0;
const FLIGHT = num('flight', 16) | 0;
const SHOTS = num('shots', 8) | 0;
const SCAN = opt('scan', 'nu');
const NUFIX = num('nu', 34) | 0;
const NU_LIST = opt('nus', '8,17,25,34,50,80,150').split(',').map(Number);
const Y0_LIST = opt('y0s', '4,6,8,10,12,14,16,18,20').split(',').map(Number);
const SRCX = num('srcx', 6) | 0;          // launch x — closer = less vacuum drip
const REFL = num('reflect', 255) | 0;     // declined-offer mirror prob (255=always
                                          //   ->ch7 backscatter; 0=freest-channel deflect)
const DALIGN = num('dalign', 0) | 0;      // qDeflectAlign: forward-60deg deflects only
const LENS = num('lens', 0) | 0;          // qLens refractive arm (well-gradient bending)
const MISNU = num('misnu', 0) | 0;        // POSITIVE CONTROL: stand an incip mode
                                          // at incipNu=MISNU on the target's ch6.
                                          // Probe nu != MISNU -> mode-purity
                                          // decline -> REFLECT -> ch7 (180deg) —
                                          // proves the detector sees backscatter.

const q = await loadM26();
const OFF = nodeOff(q);
let NS = 0;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS * N * N * N);
const IDX = (x, y, z) => (z * N * N + y * N + x) * NS;
const op = OFF.packet, on = OFF.packetNu, oi = OFF.incip, oin = OFF.incipNu;

const BLANK = opt('blank');        // vacuum control — no target
const DRESS = num('dress', 0);     // cloud-growth ticks before scanning
                                   // (hot core + vac mint + arming —
                                   //  the incip cloud IS what
                                   //  intercepts probes; grown to
                                   //  r~3-6 it resolves sigma(b))
function newTarget() {
  initM26(q, N, N, N);
  NS = q._moore26_node_size();
  q._moore26_reflect_set(REFL);
  q._moore26_deflect_align_set(DALIGN);
  q._moore26_lens_set(LENS);
  q._moore26_res_emit_set(1);
  q._moore26_vac_rate_set(0);
  q._moore26_rung_shift_set(1);
  q._moore26_incip_ttl_set(120);
  q._moore26_mode_ledger_set(1);
  if (+num('vf', 0)) q._moore26_vac_flight_set(1);
  if (BLANK) return;
  q._moore26_mass_set(TX, TY, TZ, M);
  for (const [e, w] of [[3, 160], [4, 240], [5, 320]]) {
    q._moore26_winding_set(TX, TY, TZ, 2 * e, w);
    q._moore26_winding_set(TX, TY, TZ, 2 * e + 1, w);
  }
  if (DRESS) {   /* dress: sustained bath mints packets that arm
    * into the incipient cloud (modecloud recipe) */
    q._moore26_vac_rate_set(num('drate', 8));
    q._moore26_catch_gate_set(num('gate', 8));
    q._moore26_heat_set(TX, TY, TZ, num('dheat', 2000));
    q._moore26_heat_set(TX + 1, TY + 1, TZ, num('dheat', 2000));
    for (let t = 0; t < DRESS; t++) q._moore26_tick();
    q._moore26_vac_rate_set(0);
  }
  for (let t = 0; t < SETTLE; t++) q._moore26_tick();
}

const incipE = (h) => {           // incipient energy within r<=4 of target
  let s = 0;
  for (let x = TX - 4; x <= TX + 4; x++) for (let y = TY - 4; y <= TY + 4; y++) for (let z = TZ - 4; z <= TZ + 4; z++) {
    if (Math.hypot(x - TX, y - TY, z - TZ) > 4) continue;
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) if (h[i + oi + c] > 0) s += h[i + oi + c] * (h[i + oin + c] || 1);
  }
  return s;
};
const objMass = () => Number(q._moore26_mass_get(TX, TY, TZ));

function shot(y0, nu, jitter) {
  // rand_site(si,salt) is deterministic per site+tick: identical shots
  // replay identically. Jitter + 10 cleanup ticks let stray packets
  // from the previous shot decay before this one launches.
  for (let j = 0; j < jitter + 10; j++) q._moore26_tick();
  const h0 = heap();
  const iE0 = incipE(h0), m0 = objMass();
  if (MISNU) {   /* re-arm the standing mode each shot (incip_ttl
    * refreshes): probe nu != MISNU must mode-purity decline ->
    * REFLECT onto ch7 — the detector's positive control. nu ==
    * MISNU stacks (boson-like sharing) = the negative arm. */
    q._moore26_incipient_set(TX, TY, TZ, 6, 1);
    h0[IDX(TX, TY, TZ) + oin + 6] = MISNU;
  }
  q._moore26_packet_set(SRCX, y0, TZ, 6, 1);
  q._moore26_packet_nu_set(SRCX, y0, TZ, 6, nu);
  const lo = Math.max(2, nu * 0.6), hi = nu * 1.6;
  // track: seen = probe reached the object's plane on its corridor;
  // fwdSeen = probe got PAST the object (then may still drip — that's
  // vacuum loss, not interaction — the vacuum control normalizes it).
  let seen = false, fwdSeen = false;
  /* per-tick probe tag — PROXIMITY-tracked: the probe moves <=1
   * link/tick, so follow the in-window packet nearest its last known
   * position (a global-strongest tag can hop onto the object's own
   * line photons at nu~34). lastCh records EVERY tracked tick — the
   * old `bx>TX+1` gate was a detector blind spot: reflect=255 mirrors
   * declined offers onto ch7 (180deg, dx=-1) and freest deflects can
   * land on ch9/11/13 (dx=-1) or ch14-17 (dx=0) — none ever clear
   * x>TX+1, so real backscatter filed as 'absorbed'. scatCh = first
   * non-beam channel ridden after the probe reaches the object —
   * that IS the scattering angle (single-scatter regime). */
  let lastCh = -1, lastX = -1, scatCh = -1, hitR4 = false;
  let tx = SRCX, ty = y0, tz = TZ;
  for (let t = 0; t < FLIGHT; t++) {
    q._moore26_tick();
    const h = heap();
    let bp = 0, bc = -1, bx = -1, by = -1, bz = -1, bd = 1e9;
    for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
      const i = IDX(x, y, z);
      for (let c = 6; c < 18; c++) {
        const p = h[i + op + c], pn = h[i + on + c];
        if (p <= 0 || pn < lo || pn > hi) continue;
        const d = Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(z - tz);
        if (d <= 4 && (d < bd || (d === bd && p > bp))) { bd = d; bp = p; bc = c; bx = x; by = y; bz = z; }
      }
    }
    if (bp > 0) {
      if (Math.hypot(bx - TX, by - TY, bz - TZ) <= 4) hitR4 = true;
      lastCh = bc; lastX = bx; tx = bx; ty = by; tz = bz;
    }
    for (let x = TX - 1; x <= TX + 8; x++) for (let y = 0; y < N; y++) for (let z = TZ - 1; z <= TZ + 1; z++) {
      if (Math.abs(y - x - (y0 - SRCX)) > 2) continue;
      const i = IDX(x, y, z);
      for (let c = 6; c < 18; c++) {
        const pn = h[i + on + c];
        if (h[i + op + c] > 0 && pn >= lo && pn <= hi) {
          seen = true; if (x > TX + 1) fwdSeen = true;
        }
      }
    }
    if (scatCh < 0 && bp > 0 && bc !== 6 && (hitR4 || seen)) scatCh = bc;
  }
  // final census — forward corridor + near sphere
  const h = heap();
  let fwd = 0, fwdNu = 0, fwdCh = -1, shower = 0, showerE = 0;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const beamD = Math.abs(y - x - (y0 - SRCX));
    const near = Math.hypot(x - TX, y - TY, z - TZ) <= 10;
    const fw = x > TX && beamD <= 2;
    if (!near && !fw) continue;
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) {
      const p = h[i + op + c], pn = h[i + on + c];
      if (p <= 0 || pn <= 0) continue;
      if (x > TX && beamD <= 2 && pn >= lo && pn <= hi && p > fwd) {
        shower += fwd; showerE += fwd * fwdNu;
        fwd = p; fwdNu = pn; fwdCh = c;
      } else { shower += p; showerE += p * pn; }
    }
  }
  /* probe tag for the channel scan: the STRONGEST packet in the
   * probe's nu window anywhere in the grid — a deflected probe
   * leaves the forward corridor entirely (60deg cones, even
   * backscatter), so fwd/beamD would miss it. Off-line nu keeps the
   * window probe-pure vs the object's own line emission. */
  let probeP = 0, probeCh = -1, probeX = -1;
  for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) for (let z = 0; z < N; z++) {
    const i = IDX(x, y, z);
    for (let c = 6; c < 18; c++) {
      const p = h[i + op + c], pn = h[i + on + c];
      if (p > probeP && pn >= lo && pn <= hi) { probeP = p; probeCh = c; probeX = x; }
    }
  }
  const dIE = incipE(h) - iE0, dm = objMass() - m0;
  /* exitCh: the channel the probe SCATTERED onto (scatCh — first
   * non-beam channel post-contact), else 6 if it stayed on the beam
   * while tracked, else -1 (never tracked past launch). This is the
   * d(sigma)/d(Omega) observable — never x-gated. */
  const exitCh = scatCh >= 0 ? scatCh : (lastCh === 6 ? 6 : -1);
  let cls;
  if (fwd > 0) cls = fwdCh === 6 ? 'transmitted' : 'deflected';
  else if (scatCh > 0) cls = 'deflected';        // non-forward exit incl. 180deg backscatter
  else if (fwdSeen) cls = 'latedrip';            // past the object, died downstream — vacuum, not target
  else if (!seen) cls = 'drip';                  // died upstream — vacuum
  else if (dIE >= nu * 0.5) cls = 'armed';
  else if (showerE >= nu) cls = 'shattered';
  else cls = 'absorbed';
  return { cls, seen, fwdSeen, fwd, fwdNu, shower, showerE, dIE, dm, probeP, probeCh, probeX, lastCh, lastX, scatCh, exitCh };
}

if (SCAN === 'nu') {
  console.log(`xsec nu-scan: M=${M} b=0 shots=${SHOTS} (object line~34)`);
  for (const nu of NU_LIST) {
    const t = { transmitted: 0, deflected: 0, absorbed: 0, shattered: 0, armed: 0, drip: 0, latedrip: 0 };
    let shE = 0, dIE = 0, dm = 0;
    for (let s = 0; s < SHOTS; s++) {
      newTarget();
      const r = shot(12, nu, s % 8);
      t[r.cls]++; shE += r.showerE; dIE += r.dIE; dm += r.dm;
    }
    const live = SHOTS - t.drip;                       // reached the object plane
    const past = t.transmitted + t.latedrip;           // survived the object
    const pint = live ? (live - past) / live : 0;
    console.log(`nu=${String(nu).padStart(3)}  T=${t.transmitted} D=${t.deflected} ` +
      `A=${t.absorbed} S=${t.shattered} arm=${t.armed} drip=${t.drip} late=${t.latedrip}  ` +
      `P_int|arr=${pint.toFixed(2)} <showerE>=${(shE / SHOTS).toFixed(0)} ` +
      `<dIncipE>=${(dIE / SHOTS).toFixed(0)} <dmass>=${(dm / SHOTS).toFixed(1)}`);
  }
}

if (SCAN === 'b') {
  // round-robin: ONE object, shots interleaved across all b so target
  // drift hits every b equally. Vacuum control (--blank) gives the
  // normalization: P_int(b) = 1 - P_past(obj,b)/P_past(vac).
  console.log(`xsec b-scan: M=${M} nu=${NUFIX} shots=${SHOTS}/b reflect=${REFL} dalign=${DALIGN} lens=${LENS} ${BLANK ? 'VACUUM CONTROL' : ''}`);
  newTarget();
  const THETA = { 6: 0, 10: 60, 12: 60, 14: 60, 16: 60, 8: 90, 9: 90,
                  11: 120, 13: 120, 15: 120, 17: 120, 7: 180 };
  const tally = {};
  for (const y0 of Y0_LIST) tally[y0] = { n: 0, past: 0, scat: 0, absorbed: 0, armed: 0, shattered: 0, ch: { 0: 0, 60: 0, 90: 0, 120: 0, 180: 0 } };
  for (let s = 0; s < SHOTS; s++) {
    for (const y0 of Y0_LIST) {
      const r = shot(y0, NUFIX, (s + y0) % 8);
      const t = tally[y0];
      t.n++;
      if (r.cls === 'transmitted' || r.cls === 'latedrip') t.past++;
      if (r.cls === 'deflected') t.scat++;
      if (r.cls === 'absorbed') t.absorbed++;
      if (r.cls === 'armed') t.armed++;
      if (r.cls === 'shattered') t.shattered++;
      /* angle bins: scatCh = detected non-forward scattering (any dx,
       * incl. ch7 backscatter); 0deg = forward survivors. Interacted
       * shots with no angle info (absorbed/armed, no scatter seen)
       * land in the class columns only. */
      if (r.scatCh >= 0) t.ch[THETA[r.scatCh]]++;
      else if (r.cls === 'transmitted' || r.cls === 'latedrip') t.ch[0]++;
    }
  }
  for (const y0 of Y0_LIST) {
    const b = Math.abs(TY - (TX - SRCX) - y0) / Math.SQRT2, t = tally[y0];
    const chs = `0deg=${t.ch[0]} 60=${t.ch[60]} 90=${t.ch[90]} 120=${t.ch[120]} 180=${t.ch[180]}`;
    console.log(`b=${b.toFixed(2)} (y0=${y0})  past=${t.past}/${t.n}  scat=${t.scat} ` +
      `absorbed=${t.absorbed} armed=${t.armed} shattered=${t.shattered}  P_past=${(t.past / t.n).toFixed(2)}  [${chs}]`);
  }
}

if (SCAN === 'ch') {
  /* CHANNEL-RESOLVED ELASTIC MAP — the form-factor read. Beam is
   * ch6=(1,1,0). Exit channels give the scattering angle on the FCC
   * stencil: ch6->0deg (transmitted), {10,12,14,16}->60deg,
   * {8,9}->90deg, {11,13,15,17}->120deg, ch7->180deg (backscatter).
   * q = 2*k(nu)*sin(theta/2); sweeping nu at fixed theta scans q
   * along that ray — a diffraction minimum shows as a dip-then-rise
   * in that bin, at a nu* that should SCALE as 1/sin(theta/2)
   * across bins if k is linear in nu. */
  const THETA = { 6: 0, 10: 60, 12: 60, 14: 60, 16: 60, 8: 90, 9: 90,
                  11: 120, 13: 120, 15: 120, 17: 120, 7: 180 };
  const Y0CH = num('y0', 12) | 0;
  console.log(`xsec ch-scan: M=${M} y0=${Y0CH} srcx=${SRCX} shots=${SHOTS}/nu reflect=${REFL} ${BLANK ? 'VACUUM CONTROL' : ''}`);
  newTarget();
  for (const nu of NU_LIST) {
    const bins = { 0: 0, 60: 0, 90: 0, 120: 0, 180: 0 };
    let gone = 0, int = 0;
    for (let s = 0; s < SHOTS; s++) {
      const r = shot(Y0CH, nu, (s + nu) % 8);
      if (r.scatCh >= 0) bins[THETA[r.scatCh]]++;
      else if (r.cls === 'transmitted' || r.cls === 'latedrip') bins[0]++;
      else if (!r.seen) gone++;
      else int++;                        // interacted, no scattering detected
    }
    console.log(`nu=${String(nu).padStart(3)}  0deg=${bins[0]} 60deg=${bins[60]} ` +
      `90deg=${bins[90]} 120deg=${bins[120]} 180deg=${bins[180]} int=${int} gone=${gone}/${SHOTS}`);
  }
}
