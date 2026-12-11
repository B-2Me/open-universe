// unified-audit.mjs — unified-preset collision audit (Seam A/B map).
//
// The campaign's "good" flags were each proven in ISOLATION — this
// driver asks whether they coexist. Per audit spec:
//   * fresh process per run -> pristine q* globals (they persist
//     across moore26_init, so cross-scenario leaks are impossible
//     only if each scenario runs its own process)
//   * order: initM26 -> SCENARIO setup (the harness's own universe)
//     -> applyUnifiedPreset LAST -> tick -> measure
//   * --preset=0 gives the baseline arm in the SAME code path, so
//     a collision is attributable to the preset, not the scenario
//   * --vac_rate=0|64 is an explicit universe axis (thermal packet
//     boiling vs fluxV-only bath — known Seam-A fault line)
//
//   node script/cascade/unified-audit.mjs --scenario=dedx --preset=1 --vac_rate=0
//
// Scenarios (mini versions of the flagship measurements):
//   dedx       committed wire waveguide — nu-slope in-structure ~0
//   linescheme 3-ladder rung cascade — emitted lines vs predicted
//   xsec       probe vs wound object classes + misnu 180deg control
//   cavity     mini-volcasimir S_in/S_out mode suppression (L=8)
//   plate      bare load plate survival under bath + press read
//   anchor     bare odd mass anchor survival (gravity fixture)
//   conveyor   odd mass + pair-3 momentum + desc tag integrity
import { loadM26, initM26, nodeOff, ev } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TZ = 16;
const SCEN = arg('scenario', 'dedx');
const PRESET_ON = +arg('preset', 1) > 0;
const VACRATE = +arg('vac_rate', 0) | 0;
const T = +arg('t', 40) | 0;
const SHOTS = +arg('shots', 8) | 0;

/* THE UNIFIED PRESET — every flag that proved out individually,
 * per the audit spec (qVacPol=3 gates the entire qEmBath block;
 * qMomentum=255 enables odd transport AND boundary-selective
 * confirm — the highest-signal collision dial). vac_rate is the
 * explicit axis. */
function applyUnifiedPreset() {
  const DROP = arg('drop', '').split(',').filter(Boolean);
  const D = [
    ['energy_mass_set', 1], ['skeleton_shift_set', 3],
    ['vac_pol_set', 3], ['embath_set', 200],
    ['wave_press_set', 16], ['frame_gate_set', 1],
    ['mode_ledger_set', 1], ['rung_shift_set', 1],
    ['catch_recoil_set', 1], ['rest_decay_set', 4],
    ['momentum_set', 255], ['reflect_set', 255],
    ['incip_ttl_set', 200], ['vac_wave_set', +arg('vwall', 0)],
    ['vac_flight_set', +arg('vf', 0)],
  ];
  for (const [s, v] of D) {
    const key = s.replace(/_set$/, '');
    if (DROP.includes(key) || DROP.includes(s)) continue;
    q[`_moore26_${s}`](v);
  }
  q._moore26_vac_rate_set(VACRATE);
}

initM26(q, N, N, N);
const nb = q._moore26_node_size();
const IDX = (x, y, z) => (z * N * N + y * N + x) * nb;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), nb * N * N * N);
const u16 = () => new Uint16Array(q.wasmMemory.buffer);
const op = OFF.packet, on = OFF.packetNu, oi = OFF.incip, oin = OFF.incipNu;

const out = [];
const say = s => { console.log(s); out.push(s); };
say(`unified-audit: scenario=${SCEN} preset=${PRESET_ON ? 'ON' : 'baseline'} vac_rate=${VACRATE}`);

/* =================== dedx — wire waveguide slope =================== */
if (SCEN === 'dedx') {
  const cj = 6, cell = k => [6 + k, 6 + k + cj, TZ];
  q._moore26_vac_rate_set(0);
  for (let k = 1; k <= 15; k++) {
    const c = cell(k);
    q._moore26_winding_set(...c, 6, 64); q._moore26_winding_set(...c, 7, 64);
  }
  if (PRESET_ON) applyUnifiedPreset();
  q._moore26_packet_set(6, 12, TZ, 6, 1);
  q._moore26_packet_nu_set(6, 12, TZ, 6, 96);
  const tr = [];
  for (let t = 0; t < T; t++) {
    q._moore26_tick();
    const h = heap();
    let bp = 0, bx = -1, bn = 0;
    for (let x = 0; x < N; x++) {
      const y = x + cj; if (y >= N) break;
      const i = IDX(x, y, TZ);
      for (let c = 6; c < 18; c++) {
        const p = h[i + op + c], pn = h[i + on + c];
        if (p > bp && pn > 0) { bp = p; bx = x; bn = pn; }
      }
    }
    if (bp > 0) tr.push([bx, bn]);
  }
  const inSt = tr.filter(([x]) => x >= 7 && x <= 21);
  const slope = pts => { const m = pts.length; if (m < 3) return NaN;
    const sx = pts.reduce((s, p) => s + p[0], 0) / m, sy = pts.reduce((s, p) => s + p[1], 0) / m;
    let nu2 = 0, de = 0; for (const p of pts) { nu2 += (p[0] - sx) * (p[1] - sy); de += (p[0] - sx) ** 2; } return nu2 / de; };
  say(`  traj: ${tr.map(p => `x${p[0]}:nu${p[1]}`).join(' ') || '(dead)'}`);
  say(`  in-struct slope=${isNaN(slope(inSt)) ? 'n/a' : slope(inSt).toFixed(3)} nu/link  hops=${tr.length} exit=${tr.length ? tr[tr.length - 1][1] : '—'}`);
  say(`  VERDICT: baseline expects slope~0.000 toll-free; divergence = preset collision`);
}

/* ================ linescheme — 3-ladder cascade ================= */
if (SCEN === 'linescheme') {
  const CX = 16, MASS = 160;
  const LADDERS = [[6, 64, 240, 6], [8, 192, 230, 6], [10, 320, 220, 6]];
  q._moore26_vac_rate_set(0);
  q._moore26_reflect_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_rung_shift_set(1);
  q._moore26_incip_ttl_set(200);
  q._moore26_mass_set(CX, CX, CX, MASS);
  for (const [c, w, nu, h] of LADDERS) {
    q._moore26_winding_set(CX, CX, CX, c, w); q._moore26_winding_set(CX, CX, CX, c ^ 1, w);
    q._moore26_incipient_set(CX, CX, CX, c, h);
    heap()[IDX(CX, CX, CX) + oin + c] = nu;
  }
  if (PRESET_ON) applyUnifiedPreset();
  const pred = LADDERS.map(([c, w]) => ({ c, line: (MASS + (w >> 2)) >> 2 }));
  say(`  pred lines: ${pred.map(p => `ch${p.c}->${p.line}`).join('  ')}  loop_w=${LADDERS.reduce((s, l) => s + 2 * l[1], 0)} (band ${4 * MASS}-${8 * MASS})`);
  const descent = Object.fromEntries(LADDERS.map(([c, , nu]) => [c, [nu]]));
  const evHist = {}; let coinc = 0, massNow = MASS;
  for (let t = 0; t < T; t++) {
    q._moore26_tick();
    const drops = [];
    for (const [c] of LADDERS) {
      const nuNow = Number(q._moore26_incipient_nu_get(CX, CX, CX, c));
      const prev = descent[c][descent[c].length - 1];
      descent[c].push(nuNow);
      if (nuNow < prev) { drops.push(`ch${c}@${prev - nuNow}`); evHist[prev - nuNow] = (evHist[prev - nuNow] || 0) + 1; }
    }
    if (drops.length >= 2) coinc++;
    massNow = Number(q._moore26_mass_get(CX, CX, CX));
  }
  say(`  descent: ${LADDERS.map(([c]) => `ch${c}:${descent[c].filter((_, i) => i % 8 === 0).join('>')}`).join('  ')}`);
  say(`  emitted-line histogram: ${Object.keys(evHist).sort((a, b) => a - b).map(k => `${k}:${evHist[k]}`).join(' ') || '(none)'}`);
  say(`  coincidences=${coinc}  mass ${MASS}->${massNow}  incip[6]=${q._moore26_incipient_get(CX, CX, CX, 6)}`);
  say(`  VERDICT: baseline emits 44/52/60 with rung descents; line shift/absent cascade = collision`);
}

/* ================ xsec — probe classes + 180 control ================ */
if (SCEN === 'xsec') {
  const TX = 10, TY = 16, M = 200, NU = 34, SRCX = 8, Y0 = 14;   // b=0
  const MISNU = +arg('misnu', 0) | 0;
  q._moore26_reflect_set(255); q._moore26_res_emit_set(1);
  q._moore26_vac_rate_set(0); q._moore26_rung_shift_set(1);
  q._moore26_incip_ttl_set(120); q._moore26_mode_ledger_set(1);
  q._moore26_mass_set(TX, TY, TZ, M);
  for (const [e, w] of [[3, 160], [4, 240], [5, 320]]) {
    q._moore26_winding_set(TX, TY, TZ, 2 * e, w);
    q._moore26_winding_set(TX, TY, TZ, 2 * e + 1, w);
  }
  if (PRESET_ON) applyUnifiedPreset();
  const SETTLE_X = +arg('settle', 10) | 0;
  for (let t = 0; t < SETTLE_X; t++) q._moore26_tick();
  const THETA = { 6: 0, 10: 60, 12: 60, 14: 60, 16: 60, 8: 90, 9: 90, 11: 120, 13: 120, 15: 120, 17: 120, 7: 180 };
  const bins = { 0: 0, 60: 0, 90: 0, 120: 0, 180: 0 }; let gone = 0, int = 0, armed = 0;
  const iE = () => { const h = heap(); let s = 0;
    for (let x = TX - 4; x <= TX + 4; x++) for (let y = TY - 4; y <= TY + 4; y++) for (let z = TZ - 4; z <= TZ + 4; z++) {
      const i = IDX(x, y, z);
      for (let c = 6; c < 18; c++) if (h[i + oi + c] > 0) s += h[i + oi + c] * (h[i + oin + c] || 1);
    } return s; };
  for (let s = 0; s < SHOTS; s++) {
    for (let j = 0; j < (s % 8) + 10; j++) q._moore26_tick();
    if (MISNU) { q._moore26_incipient_set(TX, TY, TZ, 6, 1); heap()[IDX(TX, TY, TZ) + oin + 6] = MISNU; }
    const e0 = iE();
    q._moore26_packet_set(SRCX, Y0, TZ, 6, 1);
    q._moore26_packet_nu_set(SRCX, Y0, TZ, 6, NU);
    const lo = NU * 0.6, hi = NU * 1.6;
    let scatCh = -1, seen = false, hitR4 = false, lastCh = -1, tx = SRCX, ty = Y0, tz = TZ, fwdSeen = false;
    for (let t = 0; t < 16; t++) {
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
        lastCh = bc; tx = bx; ty = by; tz = bz;
      }
      for (let x = TX - 1; x <= TX + 8; x++) for (let y = 0; y < N; y++) {
        if (Math.abs(y - x - (Y0 - SRCX)) > 2) continue;
        const i = IDX(x, y, TZ);
        for (let c = 6; c < 18; c++) {
          const pn = h[i + on + c];
          if (h[i + op + c] > 0 && pn >= lo && pn <= hi) { seen = true; if (x > TX + 1) fwdSeen = true; }
        }
      }
      if (scatCh < 0 && bp > 0 && bc !== 6 && (hitR4 || seen)) scatCh = bc;
    }
    const dIE = iE() - e0;
    if (scatCh >= 0) bins[THETA[scatCh]]++;
    else if (lastCh === 6 && (seen || fwdSeen)) bins[0]++;
    else if (!seen) gone++;
    else int++;
    if (dIE >= NU * 0.5) armed++;
  }
  say(`  misnu=${MISNU}  0deg=${bins[0]} 60=${bins[60]} 90=${bins[90]} 120=${bins[120]} 180=${bins[180]} int=${int} gone=${gone} armed=${armed}/${SHOTS}`);
  say(`  VERDICT: baseline misnu=0 -> all 0deg/gone; misnu=50 -> 180deg hits ~2/16`);
}

/* ============ cavity — mini-volcasimir S_in/S_out (L=8) ============ */
if (SCEN === 'cavity') {
  const WIRE = 32, I1 = 12, L = +arg('L', 4) | 0, i2 = I1 + L, BATHHEAT = 20000;
  const cells = [], walls = new Set([0, I1, i2, WIRE - 1]);
  for (let k = 0; k < WIRE; k++) cells.push([k, k, 16]);
  const PR = [
    { tag: 'i1', out: [I1 - 1], inn: [I1 + 1], Lext: I1 },
    { tag: 'i2', out: [i2 + 1], inn: [i2 - 1], Lext: WIRE - 1 - i2 },
  ];
  q._moore26_vac_rate_set(0);
  q._moore26_vac_pol_set(3);
  for (let k = 0; k < WIRE; k++) {
    const c = cells[k];
    q._moore26_winding_set(...c, 6, 64); q._moore26_winding_set(...c, 7, 64);
    if (!walls.has(k)) q._moore26_heat_set(...c, BATHHEAT);
  }
  q._moore26_embath_set(200);
  if (PRESET_ON) applyUnifiedPreset();
  const i16 = () => new Int16Array(q.wasmMemory.buffer);
  const reg3 = (j16, b, off) => { let s = 0; for (let a = 0; a < 3; a++) { const v = j16[(b + off + 2 * a) >> 1]; s += v * v; } return s; };
  const SETTLE = Math.min(500, (T * 0.3) | 0);
  const acc = PR.map(() => ({ so: 0, si: 0, ho: 0, hi: 0 })); let n = 0;
  for (let t = 1; t <= T; t++) {
    const sp = q._moore26_state_pointer(), j16 = i16();
    for (let k = 0; k < WIRE; k++) {
      const b = sp + IDX(...cells[k]);
      if (walls.has(k)) {
        for (let a = 0; a < 3; a++) { j16[(b + OFF.flux + 2 * a) >> 1] = 0; j16[(b + OFF.fluxV + 2 * a) >> 1] = 0; }
        continue;
      }
      u16()[(b + OFF.heat) >> 1] = BATHHEAT;   // isothermal re-pin
    }
    q._moore26_tick();
    if (t <= SETTLE) continue;
    const p2 = q._moore26_state_pointer(), k16 = i16(), h16 = u16();
    PR.forEach((pr, i) => {
      for (const k of pr.out) { const b = p2 + IDX(...cells[k]);
        acc[i].so += reg3(k16, b, OFF.flux); acc[i].ho += h16[(b + OFF.heat) >> 1]; }
      for (const k of pr.inn) { const b = p2 + IDX(...cells[k]);
        acc[i].si += reg3(k16, b, OFF.flux); acc[i].hi += h16[(b + OFF.heat) >> 1]; }
    });
    n++;
  }
  for (let i = 0; i < PR.length; i++) {
    const a = acc[i], pr = PR[i], pred = ((1 - 1 / L) / (1 - 1 / pr.Lext)).toFixed(3);
    say(`  ${pr.tag}[Lext=${pr.Lext}] S_out=${(a.so / n).toFixed(0)} S_in=${(a.si / n).toFixed(0)}  S_in/out=${(a.si / a.so).toFixed(3)} (pred ${pred})  h_in/out=${(a.hi / a.ho).toFixed(2)}`);
  }
  /* side-branch census — the vr=64 mechanism under test: boiled
   * nu=255 packets step off the wire, get caught, fail the
   * confirmCap=160 gate, and internally-route ~240 winding onto
   * a pair — paving the bare cell past commitMin=32 and turning
   * it into an EM-conducting stub (deg>2). Count off-wire cells
   * within the box carrying committed winding. */
  const p3 = q._moore26_state_pointer(), m16 = u16();
  const wireSet = new Set(cells.map(c => c[0] + c[1] * 64 + c[2] * 4096));
  let stubs = 0, stubList = [];
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (wireSet.has(x + y * 64 + z * 4096)) continue;
    const b = p3 + IDX(x, y, z);
    let committed = false;
    for (let e = 0; e < 13 && !committed; e++) {
      if (m16[(b + OFF.winding + 4 * e) >> 1] >= 32 && m16[(b + OFF.winding + 4 * e + 2) >> 1] >= 32) committed = true;
    }
    if (committed) { stubs++; if (stubList.length < 8) stubList.push(`${x},${y},${z}`); }
  }
  say(`  side-branch census: ${stubs} committed off-wire cells ${stubList.join(' | ')}`);
  say(`  VERDICT: baseline hits ~pred; suppression collapse/blow-up = collision`);
}

/* ============ plate + anchor — bare mass survival under preset ============ */
if (SCEN === 'plate' || SCEN === 'anchor') {
  const isPlate = SCEN === 'plate';
  // wire a=(1,1,0) committed, odd plate straddles k=8<->9 via (1,0,0)
  for (let k = 8; k <= 23; k++) {
    const c = [4 + k, 4 + k, TZ];
    q._moore26_winding_set(...c, 6, 64); q._moore26_winding_set(...c, 7, 64);
    if (isPlate) q._moore26_heat_set(...c, 20000);
  }
  const PA = isPlate ? [4 + 9, 4 + 8, TZ] : [15, 16, TZ];   // odd parity check below
  const PMASS = isPlate ? 30000 : 500;
  if (isPlate) { q._moore26_embath_set(200); q._moore26_wave_press_set(16); }
  q._moore26_momentum_set(255);
  q._moore26_mass_set(...PA, PMASS);
  if (PRESET_ON) applyUnifiedPreset();
  const par = (PA[0] + PA[1] + PA[2]) & 1;
  const series = [];
  let dep = 0;
  for (let t = 1; t <= T; t++) {
    q._moore26_tick();
    if (isPlate) {
      let fx = 0;
      for (let e = 0; e < 13; e++) fx += q._moore26_momentum_at_get(...PA, e);
      dep += Math.abs(fx);
      for (let e = 0; e < 13; e++) q._moore26_momentum_at_set(...PA, e, 0);
    }
    if (t % 10 === 0) series.push(Number(q._moore26_mass_get(...PA)));
    if (!q._moore26_mass_get(...PA)) { series.push(0); break; }
  }
  say(`  fixture ${PA} parity=${par ? 'odd' : 'EVEN(bad!)'} mass=${PMASS}  survival: ${series.join(' -> ')}${isPlate ? `  press-dep=${(dep / T).toFixed(1)}/tick` : ''}`);
  say(`  VERDICT: baseline holds ${PMASS}; preset qRestDecay=4 predicted to DRAIN it (bare odd mass, p~0, winding<commitMin)`);
}

/* ============ sheet — frame-rw Arm A under the preset ============
 * Two 2-hop walks into one absorber: P1=6->8 (admit, frame -k=7),
 * P2=8->6 (dF=-e -> DECLINE via frame gate, ev50 fires). Collision
 * suspects: qReflect=255 redirects the decline to ch^1 backscatter
 * instead of ev52 heat; qModeLedger strips bit-7 stim + enforces
 * mode purity on the absorber's standing incip. */
if (SCEN === 'sheet') {
  /* wrap at the ENGINE's grid size — the torus wraps at N, and a
   * mismatched JS modulo makes reads/writes land on wrong cells */
  const wrap = (x, y, z) => [(x + N) % N, (y + N) % N, (z + N) % N];
  const VEC = { 6: [1, 1, 0], 8: [1, -1, 0] };
  const NU = 8;
  /* frame-rw apparatus (its own universe — scenario setters) */
  q._moore26_catch_gate_set(1);
  q._moore26_rail_gate_set(16);
  q._moore26_rail_sigma_set(255);
  q._moore26_incip_ttl_set(249);
  q._moore26_merge_min_set(256);
  q._moore26_merge_gate_set(32);
  q._moore26_frame_gate_set(1);
  const pave = (x, y, z, c) => q._moore26_winding_set(...wrap(x, y, z), c, 256);
  pave(1, 1, 0, 6); pave(2, 0, 0, 8); pave(1, -1, 0, 8); pave(2, 0, 0, 6);
  q._moore26_mass_set(...wrap(2, 0, 0), 512);
  if (PRESET_ON) applyUnifiedPreset();
  const evc = i => Number(q._moore26_events(i));
  const walk = seq => {
    let [x, y, z] = wrap(0, 0, 0), frame = 0;
    for (let i = 0; i < seq.length; i++) {
      const c = seq[i];
      q._moore26_packet_set(x, y, z, c, 1);
      q._moore26_packet_nu_set(x, y, z, c, NU);
      q._moore26_packet_frame_set(x, y, z, c, frame);
      const [nx, ny, nz] = wrap(x + VEC[c][0], y + VEC[c][1], z + VEC[c][2]);
      q._moore26_tick();
      const inc = q._moore26_incipient_get(nx, ny, nz, c);
      if (inc) {
        frame = q._moore26_incip_frame_get(nx, ny, nz, c);
        if (i + 1 < seq.length) q._moore26_incipient_set(nx, ny, nz, c, 0);
      } else {
        frame = q._moore26_packet_frame_get(nx, ny, nz, c);
      }
      [x, y, z] = [nx, ny, nz];
    }
    return { frame, armed: q._moore26_incipient_get(x, y, z, seq[seq.length - 1]) };
  };
  const p1 = walk([6, 8]);
  const e50 = evc(50), e52 = evc(52), h0 = q._moore26_heat_get(...wrap(2, 0, 0));
  const p2 = walk([8, 6]);
  const dh = q._moore26_heat_get(...wrap(2, 0, 0)) - h0;
  /* post-decline: did the declined P2 come back as a reflected
   * packet? check the absorber + its upstream neighbor for packets
   * on ch6^1=7 (the mirror of the arrival direction) */
  let refl = 0;
  for (const cell of [wrap(2, 0, 0), wrap(1, -1, 0)])
    for (let c = 6; c < 18; c++) refl += q._moore26_packet_get(...cell, c);
  say(`  P1[6,8] frame=${p1.frame} armed=${p1.armed}  P2[8,6] frame=${p2.frame} armed=${p2.armed}`);
  say(`  ev50+${evc(50) - e50} ev52+${evc(52) - e52} heat+${dh}  packets-left-near-absorber=${refl}`);
  say(`  VERDICT: baseline P1 f7/armed + P2 f6/decline(ev50,heat+${NU}). Collision = P2 admitted, sheet corrupted, or decline mirrored to ch7 reflection instead of ev52`);
}

/* ============ conveyor — desc[] carrier integrity ============ */
if (SCEN === 'conveyor') {
  const A0 = [14, 15, 16];   // odd: 14+15+16=45
  const M0 = 60, P0 = 500;
  const DB = q._moore26_desc_size();
  const tag = new Uint8Array(DB); for (let i = 0; i < DB; i++) tag[i] = (i * 7 + 13) & 255;
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mass_set(...A0, M0);
  for (let i = 0; i < DB; i++) q._moore26_desc_set(...A0, i, tag[i]);
  q._moore26_momentum_at_set(...A0, 3, -P0);
  if (PRESET_ON) applyUnifiedPreset();
  const dget = (x, y, z) => { const b = new Uint8Array(DB); for (let i = 0; i < DB; i++) b[i] = q._moore26_desc_get(x, y, z, i); return b; };
  let found = null;
  for (let t = 1; t <= T; t++) {
    q._moore26_tick();
    const p = q._moore26_state_pointer(), v16 = u16();
    found = null;
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!((x + y + z) & 1)) continue;
      if (v16[(p + IDX(x, y, z) + OFF.mass) >> 1] >= 40) found = [x, y, z];
    }
    if (!found) break;
  }
  const mass = found ? Number(q._moore26_mass_get(...found)) : 0;
  let diff = -1;
  if (found) {
    const b = dget(...found); diff = 0;
    for (let i = 0; i < DB; i++) if (b[i] !== tag[i]) diff++;
  }
  say(`  carrier: ${found ? `at ${found} mass=${mass}` : 'LOST'}  desc tag: ${diff < 0 ? 'n/a' : diff === 0 ? `INTACT (${DB}/${DB})` : `${diff}/${DB} bytes diverged`}`);
  say(`  VERDICT: baseline carries tag intact ~10 hops; preset collision = tag corrupted/carrier decayed or dragged`);
}
