// wave-optics.mjs — zero-C wave optics on the qVacWave live vacuum.
//
// Three arms on a COLD deterministic vacuum (qEmBath=0, vac_rate=0;
// the f>>6 resistive bleed damps wrap-around echoes). x=0,x=W-1
// painted Dirichlet (EMASS on even cells) to kill torus wrap.
//
//   --arm=index   impulse: first-arrival speeds — c_vac vs c_slab
//                 through a winding=64 mass=0 dielectric slab;
//                 n_pred = sqrt(2) (vsl=vs+1 halves c^2).
//                 Also reports upstream reflected peak (Fresnel).
//   --arm=slits   coherent source sin(2pi t/T0) at x=4 -> Dirichlet
//                 barrier x=12, two slits sep d (+1-slit control) ->
//                 <flux^2> fringe map on screen x=24.
//   --arm=prism   angled winding wedge -> centroid deflection of a
//                 collimated beam on the screen.
//
//   node script/cascade/wave-optics.mjs --arm=index
//   node script/cascade/wave-optics.mjs --arm=slits --slits=2
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const ARM = arg('arm', 'index');
const W = +arg('w', ARM === 'index' ? 64 : 32);
const H = +arg('h', ARM === 'index' ? 16 : 32), D = +arg('d', ARM === 'knot' ? 16 : 8);
const VS = +arg('vs', 3), VWALL = +arg('vwall', 16), EMASS = +arg('emass', 24);
const WW = +arg('ww', 64);                 // dielectric winding depth
const AMP = +arg('amp', 2000), T0 = +arg('t0', 16);
const TICKS = +arg('ticks', 300);
const SLAB0 = +arg('slab0', 30), SLAB1 = +arg('slab1', 38);
const XSRC = +arg('xsrc', 4), XBAR = +arg('xbar', 12), XSCR = +arg('xscr', 24);
const SLITW = +arg('slitw', 4), SLITD = +arg('slitd', 8), NSLITS = +arg('slits', 2);
const even = (x, y, z) => ((x + y + z) & 1) === 0;

function boot() {
  initM26(q, W, H, D);
  q._moore26_vac_wave_set(VWALL);
  q._moore26_vac_pol_set(VS);
  q._moore26_vac_rate_set(0);
  q._moore26_wave_press_set(0);
  q._moore26_momentum_set(0);
  q._moore26_vac_flight_set(+arg('vf', 0));
}
const drive = (t) => Math.round(AMP * Math.sin(2 * Math.PI * t / T0));
const f2 = (x, y, z) => {
  let s = 0;
  for (let a = 0; a < 3; a++) { const f = q._moore26_flux_get(x, y, z, a); s += f * f; }
  return s;
};
const vmax = (x, y, z) => {
  let s = 0;
  for (let a = 0; a < 3; a++) { const v = q._moore26_fluxv_get(x, y, z, a); s += v * v; }
  return s;
};
/* x-end Dirichlet walls: even cells only — edge hops are same-parity,
 * so even-cell mass is watertight (odd cells aren't wave nodes). */
function endWalls() {
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    for (const x of [0, W - 1]) if (even(x, y, z)) q._moore26_mass_set(x, y, z, EMASS);
}
function windingSlab(x0, x1, fn) {   /* fn(x,y,z)->bool paint mask */
  for (let x = x0; x < x1; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
    if (!even(x, y, z) || (fn && !fn(x, y, z))) continue;
    for (let c = 0; c < 26; c++) q._moore26_winding_set(x, y, z, c, WW);
  }
}
function sourcePlane(ylo, yhi, v) {  /* pin flux[0] on even x=XSRC cells */
  for (let y = ylo; y < yhi; y++) for (let z = 0; z < D; z++)
    if (even(XSRC, y, z)) q._moore26_flux_set(XSRC, y, z, 0, v);
}

/* =================== index — arrival-time n measurement =================== */
if (ARM === 'index') {
  const run = (withSlab) => {
    boot(); endWalls();
    if (withSlab) windingSlab(SLAB0, SLAB1);
    /* one-tick impulse: velocity kick on the source plane */
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (even(XSRC, y, z)) q._moore26_fluxv_set(XSRC, y, z, 0, AMP);
    const P1 = +arg('p1', 20), P2 = +arg('p2', 52), PR = +arg('pr', 12);
    let t1 = -1, t2 = -1, pk1 = 0, pk2 = 0, pkR = 0, tR = -1;
    for (let t = 0; t < TICKS; t++) {
      q._moore26_tick();
      for (const [px, slot] of [[P1, 0], [P2, 1]]) {
        let m = 0;
        for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
          if (even(px, y, z)) m = Math.max(m, vmax(px, y, z));
        if (slot === 0) { pk1 = Math.max(pk1, m); if (t1 < 0 && m > 100) t1 = t; }
        else { pk2 = Math.max(pk2, m); if (t2 < 0 && m > 100) t2 = t; }
      }
      /* upstream reflection probe: peak after t1+4 (past direct pass) */
      let mr = 0;
      for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
        if (even(PR, y, z)) mr = Math.max(mr, vmax(PR, y, z));
      if (t1 > 0 && t > t1 + 4 && mr > pkR) { pkR = mr; tR = t; }
    }
    return { t1, t2, c: (P2 - P1) / (t2 - t1), pk1, pk2, pkR, tR };
  };
  const vac = run(false), slab = run(true);
  const d = SLAB1 - SLAB0;
  /* effective slab speed: delay attributable to the slab thickness —
   * t2' - t2 = d*(1/c_s - 1/c_v) -> c_s = c_v*d/(d + c_v*dt) */
  const dt = slab.t2 - vac.t2;
  const cS = vac.c * d / (d + vac.c * dt);
  console.log(JSON.stringify({
    arm: 'index', vac, slab, dt,
    c_vac: +vac.c.toFixed(4), c_slab: +cS.toFixed(4),
    n: +(vac.c / cS).toFixed(3), n_pred: Math.SQRT2.toFixed(3),
    reflRatio: +(slab.pkR / vac.pkR || 0).toFixed(3),
  }));
}

/* =================== slits — double vs single slit =================== */
if (ARM === 'slits') {
  boot(); endWalls();
  const yc = H >> 1, gaps = [];
  if (NSLITS === 2) { gaps.push([yc - SLITD / 2 - SLITW / 2, yc - SLITD / 2 + SLITW / 2],
                                [yc + SLITD / 2 - SLITW / 2, yc + SLITD / 2 + SLITW / 2]); }
  else gaps.push([yc - SLITW / 2, yc + SLITW / 2]);
  const inGap = y => gaps.some(([a, b]) => y >= a && y < b);
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    if (even(XBAR, y, z) && !inGap(y)) q._moore26_mass_set(XBAR, y, z, EMASS);
  /* default settle = front transit source->screen at c_vac~0.68 +
   * one period — the old SS=0 gave WIN=3*T0 shorter than transit */
  const SS = +arg('settle', Math.ceil((XSCR - XSRC) / 0.68) + T0), WIN = +arg('win', 3 * T0);
  const acc = new Float64Array(H);
  let n = 0;
  for (let t = 0; t < SS + WIN; t++) {
    sourcePlane(0, H, drive(t));
    q._moore26_tick();
    if (t >= SS) {
      for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
        if (even(XSCR, y, z)) acc[y] += f2(XSCR, y, z);
      n++;
    }
  }
  const prof = [...acc].map(v => +(v / n).toFixed(1));
  /* fringe readout: local minima/maxima positions + peak/valley ratio */
  const mins = [], maxs = [];
  for (let y = 1; y < H - 1; y++) {
    if (prof[y] < prof[y - 1] && prof[y] < prof[y + 1]) mins.push(y);
    if (prof[y] > prof[y - 1] && prof[y] > prof[y + 1]) maxs.push(y);
  }
  console.log(JSON.stringify({
    arm: 'slits', ns: NSLITS, slitw: SLITW, slitd: SLITD, t0: T0,
    xscr: XSCR, prof, mins, maxs,
    maxVal: +Math.max(...prof).toFixed(0),
    minVal: +Math.min(...prof.filter(v => v > 0)).toFixed(0),
  }));
}

/* =================== prism — dielectric wedge deflection =================== */
if (ARM === 'prism') {
  const run = (withWedge) => {
    boot(); endWalls();
    if (withWedge) {
      /* real prism: ONE slanted face — thickness grows toward +y
       * (base side). Bends the phase front toward the base. */
      const X0 = 14;
      windingSlab(X0, X0 + 12, (x, y, z) => x < X0 + Math.max(0, (y - 8) / 2));
    }
    const BLO = H / 2 - 4, BHI = H / 2 + 4, T = +arg('ticks', 200);
    const acc = new Float64Array(H);
    let n = 0;
    for (let t = 0; t < T; t++) {
      sourcePlane(BLO, BHI, drive(t));
      q._moore26_tick();
      if (t >= T - 2 * T0) {
        for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
          if (even(XSCR, y, z)) acc[y] += f2(XSCR, y, z);
        n++;
      }
    }
    let s = 0, m = 0;
    for (let y = 0; y < H; y++) { s += acc[y] * y; m += acc[y]; }
    /* phase-front read: quadrature sample — flux at t and t+T0/4
     * gives per-column phase atan2(f2,f1); a linear ramp = tilted
     * wavefront = real deflection (not intensity noise) */
    const qT = Math.max(1, T0 / 4 | 0), fq1 = new Float64Array(H), fq2 = new Float64Array(H);
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (even(XSCR, y, z)) fq1[y] += q._moore26_flux_get(XSCR, y, z, 0);
    for (let t = 0; t < qT; t++) { sourcePlane(BLO, BHI, drive(T + t)); q._moore26_tick(); }
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (even(XSCR, y, z)) fq2[y] += q._moore26_flux_get(XSCR, y, z, 0);
    const phase = [...fq1].map((a, i) => +(Math.atan2(fq2[i], a)).toFixed(2));
    return { centroid: +(s / m).toFixed(2), prof: [...acc].map(v => +(v / n).toFixed(1)), phase };
  };
  const bare = run(false), wed = run(true);
  /* audit fix: pure Snell bend = phase_wed - phase_bare (unwrapped) —
   * the bare beam's own diffraction spread is subtracted out */
  const dphase = wed.phase.map((p, i) => {
    let d = p - bare.phase[i];
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    return d;
  });
  /* spatial unwrap along y: adjacent-column jumps > pi are 2pi wraps
   * of the underlying phase, not real ramps */
  const uw = [dphase[0]];
  for (let y = 1; y < H; y++) {
    let d = dphase[y] - dphase[y - 1];
    while (d > Math.PI) d -= 2 * Math.PI;
    while (d < -Math.PI) d += 2 * Math.PI;
    uw.push(uw[y - 1] + d);
  }
  const slope = (y0, y1) => +((uw[y1] - uw[y0]) / (y1 - y0)).toFixed(3);
  console.log(JSON.stringify({
    arm: 'prism', bare, wed,
    shift: +(wed.centroid - bare.centroid).toFixed(2),
    dphase: dphase.map(v => +v.toFixed(2)), uw: uw.map(v => +v.toFixed(2)),
    dphSlopeIn: slope(H / 2 - 4, H / 2), dphSlopeOut: slope(H / 2, H / 2 + 4),
  }));
}

/* =================== knot — wave scattering off a bound composite ======
 * Plane wave (x=4 source plane) vs a painted knot at box center:
 * mass=500 core on odd cells r<=RC, committed winding=64 halo on even
 * cells r<=RH (n=sqrt2 dielectric). I(theta): <flux^2> accumulated on
 * the even-cell shell r in [R0,R1], binned by angle from +x.
 * --tgt=bare|odd|core|halo|full isolates core vs halo contributions.
 * Closing A.15: ballistic packets gave a form-factor null; the wave
 * sector should show real diffraction structure. */
if (ARM === 'knot') {
  const TGT = arg('tgt', 'full'), RC = +arg('rc', 2), RH = +arg('rh', 4);
  const R0 = +arg('r0', 8), R1 = +arg('r1', 11), NB = +arg('nb', 12);
  const BURST = +arg('burst', 3);          /* wavepacket cycles — a burst
    * crosses once; time-integrated shell flux^2 = differential cross
    * section without the Dirichlet standing-wave confound */
  const TT = +arg('ticks', Math.ceil(2 * W / 0.68) + BURST * T0);
  const KC = [W >> 1, H >> 1, D >> 1];
  const run = (tgt) => {
    boot(); endWalls();
    if (tgt !== 'bare') for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
      const dx = x - KC[0], dy = y - KC[1], dz = z - KC[2];
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz), ev = even(x, y, z);
      /* odd-cell mass is now wave-visible: Phase 1d sums the 6 face
       * neighbors' odd mass into each even cell's Dirichlet check */
      if (tgt !== 'halo' && r <= RC && (tgt !== 'odd' || !ev))
        q._moore26_mass_set(x, y, z, +arg('kmass', 500));
      if (tgt !== 'core' && tgt !== 'odd' && ev && r <= RH)
        for (let c = 6; c < 18; c++) q._moore26_winding_set(x, y, z, c, WW);
    }
    /* shell census: even cells in [R0,R1] -> theta bins from +x */
    const shell = [];
    for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
      if (!even(x, y, z)) continue;
      const dx = x - KC[0], dy = y - KC[1], dz = z - KC[2];
      const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (r >= R0 && r <= R1)
        shell.push([x, y, z, Math.min(NB - 1, Math.floor(Math.acos(Math.max(-1, Math.min(1, dx / r))) / Math.PI * NB))]);
    }
    const acc = new Float64Array(NB), cnt = new Float64Array(NB);
    for (const [, , , b] of shell) cnt[b]++;
    for (let t = 0; t < TT; t++) {
      if (t < BURST * T0) sourcePlane(0, H, drive(t));
      q._moore26_tick();
      for (const [x, y, z, b] of shell) acc[b] += f2(x, y, z);
    }
    return { cells: shell.length, Ith: [...acc].map((v, i) => +(v / Math.max(1, cnt[i])).toFixed(0)) };
  };
  const out = {};
  for (const tgt of (TGT === 'all' ? ['bare', 'odd', 'core', 'halo', 'full'] : [TGT])) out[tgt] = run(tgt);
  /* normalize per-bin to bare — cancels the f>>6 propagation-decay
   * gradient (upstream cells integrate more pulse energy) */
  if (out.bare) for (const t of Object.keys(out)) if (t !== 'bare')
    out[t].ratio = out[t].Ith.map((v, i) => +(v / out.bare.Ith[i]).toFixed(2));
  const bins = [...Array(NB)].map((_, i) => +(180 * (i + 0.5) / NB).toFixed(0));
  console.log(JSON.stringify({ arm: 'knot', tgt: TGT, rc: RC, rh: RH, r0: R0, r1: R1, t0: T0, burst: BURST, bins, out }));
}
