// wave-guide.mjs — Campaign 5 qWaveGuide verification harness.
//
// The mutually-conserving two-layer model: a discrete packet core
// co-propagates with a flux/fluxV wave wake at matched speed
// (2 leapfrog sub-steps/tick = sqrt(2) = the FCC packet hop), while
// the ambient qEmBath/heat sea is the conserving counterparty.
// The exact quadratic ledger:
//
//   W_QUANT*(Ebox + nuFly + exp0 + exp2 + ev44) + H + Sum(waveRem) == const
//
// must hold BIT-EXACT (BigInt residual 0) on every tick.
//
//   --arm=ledger    pure wave arms: free pulse, drag dissipation,
//                   funded kick, wall clamp, shell export — resid==0
//   --arm=beamsplit single-shot: nu0=64 quantum -> nu=56 core +
//                   dw=8 wake at a 2-slit barrier; detector line=64;
//                   warm bath (heat=2000,qEmBath=64) -> ev89 top-up
//                   settles the off-shell confirm; SPLIT=0
//   --arm=cold      same shot in a COLD bath (heat=0,qEmBath=0):
//                   the top-up starves -> ev90>0, no confirm — the
//                   "vacuum cannot be 0/0" falsifier arm
//
//   node script/cascade/wave-guide.mjs --arm=ledger
//   node script/cascade/wave-guide.mjs --arm=beamsplit
//   node script/cascade/wave-guide.mjs --arm=cold
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const ARM = arg('arm', 'ledger');
const STAGE2 = new Set(['slits', 'splitter', 'knot', 'prism', 'cross']);
const S2 = STAGE2.has(ARM);
const EM = +arg('em', 0);               /* Stage 3: Maxwell E/B wave
  * drive (J_add) + vector-S steering weight (qMaxwell 0x40) in place
  * of the scalar fluxV wave + gradient steering */
const DIEL = +arg('diel', 0);           /* qDielectric shift — prism
  * wedge paints bound charge on odd cells when set (EM arm) */
const W = +arg('w', 32), H = +arg('h', S2 ? 32 : 16), D = +arg('d', S2 ? 32 : 16);
/* Stage-2 mass ladder (Gemini catch): qVacWave is THE wall threshold —
 * every mass >= VWALL cell is a hard Dirichlet mirror + a steering
 * veto (all dx=+1 edges onto the det plane get excluded, so steered
 * packets were repelled at x=det-1 and skated sideways off-band; the
 * det plane also mirrored the whole wave back into a standing-wave
 * cavity). Seat DETM=128 inside the optically transparent band:
 * barrier 240 >= 200 stays a mirror, det 128 < 200 is wave-transparent
 * yet still packet-absorbing (vacBare gates on mass>0, confirm at
 * line=mass>>2=32). Stage-1 defaults unchanged (16/24). */
const VS = +arg('vs', 3), VWALL = +arg('vwall', S2 ? 200 : 16), EMASS = +arg('emass', S2 ? 240 : 24);
const WQ = 1n << 20n;
const TICKS = +arg('ticks', 40);
const even = (x, y, z) => ((x + y + z) & 1) === 0;
/* dial packing: bits0-7 p_steer, bit8 hybrid weight (0=pure S,
 * 1=S*isqrt(U)), bit9 top-up, bit10 wake-split, bit11 wave-only
 * sentinel. Any nonzero dial runs the 2-substep quadratic wave. */
const WG = +arg('psteer', 0) | (+arg('hyb', 0) << 8)
         | (+arg('topup', 1) << 9) | (+arg('wake', 0) << 10)
         | (+arg('sent', 1) << 11);

function boot(warm) {
  initM26(q, W, H, D);
  q._moore26_vac_wave_set(VWALL);
  q._moore26_vac_pol_set(VS);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(0);
  q._moore26_vac_flight_set(1);          /* lossless vacuum flight —
    * the lone quantum must survive the transit to the detector */
  q._moore26_openbox_set(1);             /* rim exports -> exp0/exp2 */
  q._moore26_arm_burst_set(64);          /* catch ~1/16 x 64 rolls */
  /* the standing offer inherits incipBorn=packetBorn — it arrives at
   * DET already ~flight-ticks old, so the default TTL=6 expires it
   * before the confirm gate evaluates. --ttl widens the window past
   * the transit time (arrival iage ~= 10). */
  q._moore26_incip_ttl_set(+arg('ttl', warm ? 16 : 16));
  q._moore26_embath_set(+arg('embath', warm ? 64 : 0));
  q._moore26_wave_guide_set(WG);
}
/* exact ledger census — every term in the conserved invariant.
 * incip*inu rides in nuFly (the offer is the in-flight quantum's
 * standing form); massFlight/chargeFlight join Ebox like audit_L. */
function census() {
  let eb = 0n, nuFly = 0n;
  for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    eb += BigInt(q._moore26_mass_get(x, y, z));
    eb += BigInt(q._moore26_heat_get(x, y, z));
    eb += BigInt(q._moore26_charge_get(x, y, z));
    for (let e = 0; e < 13; e++)
      eb += BigInt(q._moore26_momentum_at_get(x, y, z, e));
      /* SIGNED charge + momentum sums — NOT |·|: the confirm path
       * mints zero-sum dipoles (charge provenance is free) and the
       * recoil kick (nu -> nu-1 structure + 1 impulse) lives in
       * momentum[]. Signed sums count lone impulses once while every
       * paired mint cancels; audit_L excludes momentum entirely, so
       * each confirm would otherwise leak 1 unit out of the ledger */
    for (let c = 0; c < 26; c++) {
      eb += BigInt(q._moore26_winding_get(x, y, z, c));
      eb += BigInt(q._moore26_massflight_get(x, y, z, c));
      const cf = q._moore26_chargeflight_get(x, y, z, c);
      eb += BigInt(cf < 0 ? -cf : cf);
      if (c >= 6 && c <= 17) {
        const p = q._moore26_packet_get(x, y, z, c);
        if (p) nuFly += BigInt(p) * BigInt(q._moore26_packet_nu_get(x, y, z, c) || 1);
        const ic = q._moore26_incipient_get(x, y, z, c);
        if (ic) { const iu = q._moore26_incipient_nu_get(x, y, z, c) & 0x7f; nuFly += BigInt(ic) * BigInt(iu || 1); }
      }
    }
  }
  const exp0 = BigInt(q._moore26_export_get(0));
  const exp2 = BigInt(q._moore26_export_get(2));
  const ev44 = BigInt(q._moore26_events(44));
  const Hw = q._moore26_wave_H_get();      /* already BigInt (i64) */
  const rem = q._moore26_wave_rem_get();
  return {
    eb, nuFly, exp0, exp2, ev44,
    H: BigInt(Hw), rem: BigInt(rem),
    tot: WQ * (eb + nuFly + exp0 + exp2 + ev44) + BigInt(Hw) + BigInt(rem),
  };
}
function endWalls() {
  for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
    for (const x of [0, W - 1]) if (even(x, y, z)) q._moore26_mass_set(x, y, z, EMASS);
}
const fluxv = (x, y, z) => { let s = 0; for (let a = 0; a < 3; a++) { const v = q._moore26_fluxv_get(x, y, z, a); s += v * v; } return s; };
const heat = (x, y, z) => q._moore26_heat_get(x, y, z);

/* =================== ledger — pure quadratic-ledger arms ========== */
if (ARM === 'ledger') {
  boot(0); endWalls();
  const X0 = 8;
  /* optional ambient sea: --bath=N heat on every even live cell,
   * --embath=K enables the volumetric kick path under the ledger. */
  const BATH = +arg('bath', 0);
  if (BATH || +arg('embath', 0)) {
    for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (even(x, y, z) && q._moore26_mass_get(x, y, z) < VWALL)
        q._moore26_heat_set(x, y, z, BATH);
  }
  /* seed a funded kick BEFORE the baseline: heat -> wave via the
   * kick export (also exercises wave_kick_funded itself). */
  for (let y = 6; y < 10; y++) for (let z = 6; z < 10; z++)
    if (even(X0, y, z)) { q._moore26_heat_set(X0, y, z, 2000); }
  const spent0 = q._moore26_wave_kick_funded(X0, 7, 7, 0, 8, +1);
  const spent1 = q._moore26_wave_kick_funded(X0, 8, 8, 1, 8, -1);
  let base = census(), maxResid = 0n, maxAbs = 0n;
  for (let t = 0; t <= TICKS; t++) {
    if (t) q._moore26_tick();
    const c = census();
    const resid = c.tot - base.tot;
    if (resid > maxResid) maxResid = resid;
    if (resid < -maxAbs) maxAbs = -resid;
    if (t % 8 === 0 || t === TICKS || resid !== 0n)
      console.log(`  t=${t} Ebox=${c.eb} nuFly=${c.nuFly} exp0=${c.exp0} exp2=${c.exp2} ev44=${c.ev44} H=${c.H} rem=${c.rem} resid=${resid}`);
    base = c;   /* resid is per-tick delta — must be EXACTLY 0 */
  }
  console.log(JSON.stringify({
    arm: 'ledger', wg: WG, spent: [spent0, spent1],
    maxResid: maxResid.toString(), maxNeg: (-maxAbs).toString(),
    verdict: (maxResid === 0n && maxAbs === 0n) ? 'PASS resid==0' : 'FAIL',
  }));
}

/* ============ beamsplit / cold — single-shot two-arm ============ */
if (ARM === 'beamsplit' || ARM === 'cold') {
  const warm = ARM === 'beamsplit';
  boot(warm); endWalls();
  const XBAR = +arg('xbar', 8), XSRC = 4, XDET = +arg('xdet', 14);
  const NU0 = 64, DW = +arg('dw', 8), T0 = +arg('t0', 8);
  const yc = H >> 1;                                   /* 8 */
  /* two slit gaps in the mass=EMASS barrier — gap0 sits ON the ch6
   * launch ray: (4,2,8) hops (+1,+1,0) and crosses x=XBAR at y=6,
   * so a slit must cover y6-7 or the shot dies on solid barrier. */
  const gaps = [[yc - 2, yc], [yc + 2, yc + 4]];       /* y 6-7, 10-11 */
  const inGap = y => gaps.some(([a, b]) => y >= a && y < b);
  for (let y = 1; y < H - 1; y++) for (let z = 1; z < D - 1; z++)
    if (even(XBAR, y, z) && !inGap(y)) q._moore26_mass_set(XBAR, y, z, EMASS);
  /* detector cells: mass=256 -> line = 256>>2 = 64 = NU0. Lower path
   * exits gap0 on ch6 to (14,12); upper path exits gap1 on ch8 to
   * (14,6). The packet takes ONE arm; the wave takes both. */
  const DET = [[XDET, yc + 4, 8], [XDET + 1, yc + 5, 8],
               [XDET, yc - 2, 8], [XDET + 1, yc - 3, 8]];
  for (const [x, y, z] of DET) if (even(x, y, z)) q._moore26_mass_set(x, y, z, 256);
  /* warm bath: heat reservoirs on source + detector + general even
   * cells (the ambient sea the top-up draws from). */
  if (warm) {
    for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++)
      if (even(x, y, z) && q._moore26_mass_get(x, y, z) < VWALL)
        q._moore26_heat_set(x, y, z, +arg('bath', 2000));
    for (const [x, y, z] of DET) q._moore26_heat_set(x, y, z, +arg('bath', 2000));
  }
  /* launch: nu_core=56 packet on ch6 (lower path), wake driven over
   * one T0 cycle via alternating funded kicks on the source cells */
  const SRC = [[XSRC, 2, 8], [XSRC, 3, 8]];
  for (const [x, y, z] of SRC) if (even(x, y, z)) {
    if (warm) q._moore26_heat_set(x, y, z, 2000);
    else q._moore26_heat_set(x, y, z, DW * T0);   /* cold arm still
      * pays the wake from its own reservoir — honest emission */
  }
  q._moore26_packet_set(XSRC, 2, 8, 6, 1);
  q._moore26_packet_nu_set(XSRC, 2, 8, 6, NU0 - DW);
  let spent = 0;
  let base = census(), ok = true;
  for (let t = 0; t <= TICKS; t++) {
    if (t) {
      /* drive the wake: alternating funded kicks, one T0 cycle */
      if (t <= T0) for (const [x, y, z] of SRC) if (even(x, y, z))
        spent += q._moore26_wave_kick_funded(x, y, z, 0, DW,
                  (t % T0) < T0 / 2 ? +1 : -1);
      q._moore26_tick();
    }
    const c = census();
    const resid = c.tot - base.tot;
    if (resid !== 0n) ok = false;
    if (t % 4 === 0 || resid !== 0n || t === TICKS)
      console.log(`  t=${t} Ebox=${c.eb} nuFly=${c.nuFly} exp0=${c.exp0} exp2=${c.exp2} ev44=${c.ev44} | H=${c.H} rem=${c.rem} resid=${resid} | ev88=${q._moore26_events(88)} ev89=${q._moore26_events(89)} ev90=${q._moore26_events(90)}`);
    base = c;
  }
  /* a confirm deposits winding on the ARRIVAL axis pair — ch6 lands
   * on pair 3 (winding[6]/[7]) — so sum pairs 3..8 (winding[6..17])
   * to register any steered channel, not just pair 0. */
  const det = DET.map(([x, y, z]) => {
    let wsum = 0;
    for (let c = 6; c <= 17; c++) wsum += q._moore26_winding_get(x, y, z, c);
    return { p: [x, y, z], w: wsum, inc: q._moore26_incipient_get(x, y, z, 6), h: heat(x, y, z) };
  });
  /* click = a CONFIRM's winding deposit, not the w=1 transit trail
   * the funded toll paves on every cell a packet merely crosses. */
  const clicks = det.filter(d => d.w > 1).length;
  const split = clicks > 1 ? 1 : 0;
  const ev89 = Number(q._moore26_events(89)), ev90 = Number(q._moore26_events(90));
  const pass = ok && (warm ? (clicks === 1 && split === 0 && ev89 > 0)
                           : (clicks === 0 && ev90 > 0));
  console.log(JSON.stringify({
    arm: ARM, wg: WG, nu0: NU0, dw: DW, core: NU0 - DW, spent,
    resid_ok: ok, det, clicks, split,
    ev88: q._moore26_events(88).toString(), ev89: String(ev89),
    ev90: String(ev90),
    verdict: pass ? (warm ? 'PASS: clicks=1 SPLIT=0 ev89>0 resid==0'
                          : 'PASS: clicks=0 ev90>0 resid==0')
                  : 'FAIL',
  }));
}

/* ================== Stage 2 — guided-packet physics arms ============
 * guardrails:
 *  1. rand_site decorrelation — moore26_init resets qTick=0, so
 *     identical launches replay one hash stream. Each trial k advances
 *     k*37 empty ticks BEFORE seeding (nProc==0 -> ~free).
 *  2. T0=4 drive (+,+,-,-) — qWaveGuide's 2 substeps double c_vac to
 *     ~sqrt(2), keeping lambda~5.4 cells (fringe ~8 on d=8,L=12);
 *     the packet launches DELAY=3 ticks into the wake so the core
 *     rides inside the envelope, not ahead of its front.
 *  3. D=32 + z0=16 launch + openbox=0 — the 7-edge forward hemisphere
 *     decomposes +x Poynting across xy (ch6/8) and xz (ch10/12) edges
 *     -> a zero-mean z-walk that would clip z=0/15 on a narrow box.
 *  4. qEmBath=0 primary — heat lives only on detector cells (top-up
 *     draw); guidance physics isolated from thermal kick noise.
 *   dials: --dials=2ff,3ff,a00 = pure-Poynting | hybrid | ballistic */
if (S2) {
  const N = +arg('shots', 200);
  const DIALS = arg('dials', '2ff,3ff,a00').split(',').map(s => parseInt(s, 16));
  const DELAY = +arg('delay', 8), T0S = +arg('t0', 4);
  const AMP2 = +arg('amp', 2000), NU = +arg('nu', 64);
  const FLY = +arg('fly', 0);           /* 0 = auto per det distance */
  const z0 = D >> 1, yc = H >> 1;
  const XSRC2 = +arg('xsrc', 4), XBAR2 = +arg('xbar', 12), XSCR2 = +arg('xscr', 24);
  /* launch plane: DOWNSTREAM of the driven source — a packet on the
   * src plane itself sits inside the bilateral standing wave the
   * plane radiates (S flips -x on half-cycles -> source trapping at
   * high p_steer). --lx=XBAR2 launches inside a slit gap instead. */
  const XL = +arg('lx', XSRC2 + 2);
  /* bath heat for the embath sweep: seed on every massless even cell
   * (Phase-1d kicks gate on heat>0 — without this, embath=16/64 jobs
   * test velocity drag only, zero thermal noise). */
  const BATH = +arg('bath', 0);
  /* detector wall: mass=128 -> line=32 confirms the near-intact
   * arrival band: the flight toll is ~-0.1/hop so nu lands ~60-64,
   * and nu%32 >= 24 (deficit <= 8 = line/4) covers nu in [56,64].
   * heat funds the top-up draw. */
  const DETM = +arg('detm', 128), DETH = +arg('deth', 2000);

  function boot2(wg) {
    initM26(q, W, H, D);
    q._moore26_vac_wave_set(VWALL);
    q._moore26_vac_pol_set(VS);
    q._moore26_vac_rate_set(0);
    q._moore26_momentum_set(0);
    q._moore26_vac_flight_set(1);
    q._moore26_openbox_set(+arg('openbox', 0));  /* CLOSED box: the
      * y/z torus is load-bearing — ch6/ch8 diagonal aims span the
      * full H=32 over ~20 hops and must WRAP, not rim-export.
      * (openbox=1 measured: prism/knot ballistic aims exit at y=31
      * before reaching the det plane — and the p=255 diffusion
      * persisted anyway, so the x=0 echo wasn't the operative
      * confound.) --openbox=1 kept for future axis-safe runs. */
    q._moore26_arm_burst_set(64);
    q._moore26_incip_ttl_set(+arg('ttl', 40));  /* offer must outlive
      * the flight: incipBorn=packetBorn means it arrives ~FLY-old */
    q._moore26_embath_set(+arg('embath', 0));
    if (EM) q._moore26_maxwell_set(0x10 | 0x40);   /* Stage 3: real
      * curl-coupled E/B wave + steering weight reads vector S=E x B
      * instead of the scalar -Sum(v.df) gradient. qWaveGuide stays
      * live for the p_steer gate — 0x40 swaps only the weight. */
    if (EM && DIEL) q._moore26_dielectric_set(DIEL); /* bound-charge
      * permittivity on charged edges — the EM prism's real medium */
    q._moore26_wave_guide_set(wg);
    endWalls();                         /* x mirrors bound the wave;
      * y/z stay periodic (torus) for diagonal trajectories */
  }
  function detWall(x) {
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (even(x, y, z)) { q._moore26_mass_set(x, y, z, DETM); q._moore26_heat_set(x, y, z, DETH); }
  }
  function clicksAt(x) {
    const out = [];
    for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
      let wsum = 0;
      for (let c = 6; c <= 17; c++) wsum += q._moore26_winding_get(x, y, z, c);
      if (wsum > 1) out.push([y, z, wsum]);    /* w>1 = confirm, not
        * the w=1 transit toll a mere crossing leaves behind */
    }
    return out;
  }
  /* src drive: axis-0 fluxv kicks (scalar arm) or z-axis J current
   * (EM arm — J_z on the source plane radiates E_z/B_y, S ~ +-x),
   * square wave (+,+,-,-) over T0S ticks — the imposed wave
   * amplitude; u-agnostic booking keeps the external fluxV write
   * ledger-clean (physics arms don't track resid) */
  function driveSrc(sc, t) {
    const t0 = sc.t0 || T0S;
    const s = (t % t0) < t0 / 2 ? 1 : -1;
    for (const [x, y, z] of sc.cells) EM
      ? q._moore26_maxwell_J_add(x, y, z, 2, s * AMP2)
      : q._moore26_fluxv_set(x, y, z, 0, s * AMP2);
  }
  const plane = (x0, ylo, yhi, zlo, zhi) => {
    const c = [];
    for (let y = ylo; y < yhi; y++) for (let z = zlo; z < zhi; z++)
      if (even(x0, y, z)) c.push([x0, y, z]);
    return c;
  };
  /* one trial: boot -> k*37 empty-tick decorrelate -> paint -> drive
   * burst + delayed launch -> fly -> read clicks. paint() runs after
   * the advance so rand draws differ per trial. */
  function shot(wg, k, paint, srcs, launches, detX, fly) {
    boot2(wg);
    /* per-trial decorrelation via the seed salt — replaces the k*37
     * dead idle ticks that dominated wall-clock cost at late k */
    q._moore26_qseed_set((k + 1) * 2654435761 >>> 0);
    paint();
    if (BATH > 0) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
      if (even(x, y, z) && !q._moore26_mass_get(x, y, z)) q._moore26_heat_set(x, y, z, BATH);
    const e0 = Number(q._moore26_events(88));
    for (let t = 0; t < fly; t++) {
      /* continuous drive for the whole shot — a T0S-tick burst's
       * front (c=sqrt2) outruns the 1-cell/tick packet and leaves it
       * steering-free; a persistent train keeps it inside the field */
      for (const sc of srcs) driveSrc(sc, t);
      if (t === DELAY) for (const [x, y, z, c, nu] of launches) {
        q._moore26_packet_set(x, y, z, c, 1);
        q._moore26_packet_nu_set(x, y, z, c, nu);
      }
      q._moore26_tick();
      /* early exit: packet gone AND no standing incipient (a caught
       * offer may still confirm next tick) -> nothing left to land */
      if (t > DELAY && !q._moore26_packet_total() && !q._moore26_incip_total()) break;
    }
    return { cl: clicksAt(detX), steers: Number(q._moore26_events(88)) - e0 };
  }
  function runArm(wg, paint, srcsRaw, launches, classify, detX = XSCR2) {
    const srcs = srcsRaw.map(s => s.cells ? s : { cells: s });
    /* hops to det = detX - XL; the packet launches at DELAY — give
     * 6 ticks of confirm margin past ballistic arrival */
    const fly = FLY || DELAY + (detX - XL) + 6;
    const hist = new Float64Array(H);
    let nclk = 0, nsplit = 0, nlost = 0, st = 0;
    const thetas = [];
    for (let k = 0; k < N; k++) {
      const { cl, steers } = shot(wg, k, paint, srcs, launches, detX, fly);
      st += steers;
      if (cl.length === 0) nlost++;
      else if (cl.length > 1) nsplit++;
      for (const [y, z, w] of cl) { hist[y]++; nclk++; }
      if (classify) for (const [y, z] of cl) thetas.push(classify(y, z));
    }
    return { wg: '0x' + wg.toString(16), shots: N, clicks: nclk, split: nsplit, lost: nlost,
             ev88: st, hist: [...hist].map(v => +v.toFixed(0)), extra: thetas };
  }

  /* ----- slits: 1 vs 2 slit contrast, fringe histogram over shots ---- */
  if (ARM === 'slits') {
    const NS = +arg('ns', 2), SLW = +arg('slitw', 4), SLD = +arg('slitd', 8);
    /* cl2: close gap1 but keep gap0 at its 2-slit position — the
     * matched 1-slit control that isolates the empty slit's wave */
    const CL2 = +arg('cl2', 0);
    const gaps = CL2
      ? [[yc - SLD / 2 - SLW / 2, yc - SLD / 2 + SLW / 2]]
      : NS === 2
      ? [[yc - SLD / 2 - SLW / 2, yc - SLD / 2 + SLW / 2], [yc + SLD / 2 - SLW / 2, yc + SLD / 2 + SLW / 2]]
      : [[yc - SLW / 2, yc + SLW / 2]];
    const inGap = y => gaps.some(([a, b]) => y >= a && y < b);
    /* --srcgaps=1 (EM arm): two coherent J dipoles AT the slit-gap
     * midpoints instead of a driven plane — the true Young's analog.
     * The material slit wall is a qVacWave obstacle the scalar wave
     * sees but maxE ignores; two point sources produce real EM
     * interference with no barrier needed (or wanted — the barrier
     * would just eat steered packets in a geometry the EM field
     * doesn't share). */
    const SRCG = +arg('srcgaps', 0);
    /* Huygens placement: the J dipoles sit AT the slit plane (x=XBAR2)
     * — secondary sources, not upstream radiators. Launch downstream
     * (--lx=XBAR2+2) so the packet crosses the established fringe
     * field instead of orbiting a source's near-zone vortex. */
    const src = SRCG
      ? { cells: gaps.map(([a, b]) => [XBAR2, (a + b) >> 1, z0]) }
      : plane(XSRC2, 0, H, 0, D);
    /* ch6 carries +y: launch so the ray lands mid-gap0 at the barrier */
    const yT = (gaps[0][0] + gaps[0][1]) >> 1;
    let y0 = yT - (XBAR2 - XL);
    while (((XL + y0 + z0) & 1) || y0 < 0) y0--;
    const paint = () => {
      if (!SRCG) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
        if (even(XBAR2, y, z) && !inGap(y)) q._moore26_mass_set(XBAR2, y, z, EMASS);
      detWall(XSCR2);
    };
    const launches = [[XL, y0, z0, 6, NU]];
    const out = {};
    for (const wg of DIALS) out['0x' + wg.toString(16)] = runArm(wg, paint, [src], launches);
    console.log(JSON.stringify({ arm: 'slits', ns: NS, gaps, y0, t0: T0S, delay: DELAY, out }));
  }

  /* ----- splitter: Andersen-Bohr long central wall ---------------- */
  if (ARM === 'splitter') {
    const XW = +arg('xw', 18);          /* central wall runs x=12..XW */
    const src = plane(XSRC2, 0, H, 0, D);
    /* SAME 2-slit mask as the slits arm — the fringe-contrast drop vs
     * a bare slit pair is the Andersen-Bohr observable */
    const SG = +arg('cl2', 0)
      ? [[yc - 6, yc - 2]]    /* gap0 only — matched 1-slit control */
      : [[yc - 6, yc - 2], [yc + 2, yc + 6]];
    const inGap2 = y => SG.some(([a, b]) => y >= a && y < b);
    let y0 = ((SG[0][0] + SG[0][1]) >> 1) - (XBAR2 - XL);  /* aims mid-gap0 */
    while (((XL + y0 + z0) & 1) || y0 < 0) y0--;
    const paint = () => {
      for (let y = 0; y < H; y++) for (let z = 0; z < D; z++)
        if (even(XBAR2, y, z) && !inGap2(y)) q._moore26_mass_set(XBAR2, y, z, EMASS);
      for (let x = XBAR2; x <= XW; x++) for (let z = 0; z < D; z++)
        if (even(x, yc, z)) q._moore26_mass_set(x, yc, z, EMASS);
      detWall(XSCR2);
    };
    const launches = [[XL, y0, z0, 6, NU]];
    const arms = { low: 0, high: 0 };
    const classify = (y) => { arms[y < yc ? 'low' : 'high']++; return y < yc ? 0 : 1; };
    const out = {};
    for (const wg of DIALS) { arms.low = arms.high = 0; const r = runArm(wg, paint, [src], launches, classify); r.arms = { ...arms }; out[r.wg] = r; }
    console.log(JSON.stringify({ arm: 'splitter', xw: XW, y0, out }));
  }

  /* ----- knot: guided scattering off the A.15 composite ------------- */
  if (ARM === 'knot') {
    const RC = +arg('rc', 2), RH = +arg('rh', 4), KMASS = +arg('kmass', 500), WW = +arg('ww', 64);
    const KC = [W >> 1, yc, z0];
    /* b = SIGNED impact param: the ch6 ray passes the knot at y=yc+b
     * (reachable band b in [-4..+12]; |b|>RH=4 clears the opaque
     * committed-winding halo — a smaller |b| measures absorption) */
    const B = +arg('b', 6);
    const XDET2 = +arg('xdet', 28);
    const src = plane(XSRC2, 0, H, 0, D);
    let y0 = yc + B - (KC[0] - XL);
    if (y0 < 0) y0 = 0;
    if ((XL + y0 + z0) & 1) y0--;
    /* bare (no-knot) vs knot at every dial — the bare centroid is
     * the confound control: a guided packet on the empty +x wave
     * already leaves the 45deg line, so scattering must be read
     * knot-minus-bare, not theta-vs-yBall alone */
    const paint = (bare) => () => {
      if (!bare) for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
        const dx = x - KC[0], dy = y - KC[1], dz = z - KC[2];
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (r <= RC && !even(x, y, z)) q._moore26_mass_set(x, y, z, KMASS);
        if (r <= RH && even(x, y, z)) for (let c = 6; c < 18; c++) q._moore26_winding_set(x, y, z, c, WW);
      }
      detWall(XDET2);
    };
    const launches = [[XL, y0, z0, 6, NU]];
    /* ballistic landing point for ch6: (y0 + XDET2 - XL, z0) */
    const yB = (y0 + XDET2 - XL) % H;   /* y wraps the lattice torus */
    const classify = (y, z) => {
      /* torus-wrapped dy: unwrapped y-yB across the seam reads the
       * launch-angle offset as a phantom large-angle scatter */
      let dy = y - yB, dz = z - z0;
      if (dy > H / 2) dy -= H; else if (dy < -H / 2) dy += H;
      if (dz > D / 2) dz -= D; else if (dz < -D / 2) dz += D;
      const dx = XDET2 - KC[0];
      return +(Math.atan2(Math.sqrt(dy * dy + dz * dz), dx) * 180 / Math.PI).toFixed(1);
    };
    const out = {};
    for (const bare of [false, true]) {
      const sub = {};
      for (const wg of DIALS) sub['0x' + wg.toString(16)] = runArm(wg, paint(bare), [src], launches, classify, XDET2);
      for (const kk of Object.keys(sub)) { sub[kk].thetaDeg = sub[kk].extra; delete sub[kk].extra; }
      out[bare ? 'bare' : 'knot'] = sub;
    }
    console.log(JSON.stringify({ arm: 'knot', rc: RC, rh: RH, b: B, y0, yBall: yB, out }));
  }

  /* ----- prism: guided beam through the n=sqrt2 winding wedge ------ */
  if (ARM === 'prism') {
    const X0 = +arg('x0', 14), WW = +arg('ww', 64), CQ = +arg('cq', 64);
    const src = plane(XSRC2, yc - 6, yc + 6, 0, D);   /* collimated band */
    /* launch INSIDE the beam at (lx,yc,z0): the +x wave carries the
     * packet into the wedge (bare centroid ~yc vs +y Snell wedge) */
    let y0 = yc; while (((XL + y0 + z0) & 1) || y0 < 0) y0--;
    const wedge = (wg, withWedge) => {
      const paint = () => {
        if (withWedge) for (let x = X0; x < X0 + 12; x++) for (let y = 0; y < H; y++) for (let z = 0; z < D; z++) {
          /* cap x <= XSCR2-2: the wedge's high-y tail must not paint
           * committed winding ONTO the detector wall (phantom clicks) */
          if (x > XSCR2 - 2 || !(x < X0 + Math.max(0, (y - 8) / 2))) continue;
          if (DIEL) {
            /* EM dielectric wedge: bound charge on ODD cells (the
             * dual of the winding paint). No mass — carriers never
             * hop, permittivity is the whole coupling. eps =
             * 1 + 64>>DIEL per edge; alternating rows keep the sheet
             * neutral (dipole, no net static field). */
            if (!even(x, y, z))
              q._moore26_charge_set(x, y, z, ((x + z) & 2 ? 1 : -1) * CQ);
          } else if (even(x, y, z))
            for (let c = 6; c < 18; c++) q._moore26_winding_set(x, y, z, c, WW);
        }
        detWall(XSCR2);
      };
      return paint;
    };
    const yB = y0 + XSCR2 - XL;
    const out = {};
    for (const w of [false, true]) {
      const tag = w ? 'wedge' : 'bare';
      out[tag] = {};
      for (const wg of DIALS) out[tag]['0x' + wg.toString(16)] = runArm(wg, wedge(wg, w), [src], [[XL, y0, z0, 6, NU]]);
      /* centroid of click ys */
      for (const k of Object.keys(out[tag])) {
        const h = out[tag][k].hist; let s = 0, m = 0;
        for (let y = 0; y < H; y++) { s += h[y] * y; m += h[y]; }
        out[tag][k].yCentroid = m ? +(s / m).toFixed(2) : null;
      }
    }
    console.log(JSON.stringify({ arm: 'prism', x0: X0, y0, yBall: yB, out }));
  }

  /* ----- cross: two guided beams crossing at 90 deg ----------------- */
  if (ARM === 'cross') {
    const T0B = +arg('t0b', 6);         /* mismatched wake period */
    const MODE = arg('mode', 'cross');  /* cross | loneA | loneB */
    const YA = 6, YB = 26;              /* launch rows (ch6 +y, ch8 -y) */
    const srcA = plane(XSRC2, YA - 2, YA + 3, z0 - 2, z0 + 3);
    const srcB = plane(XSRC2, YB - 2, YB + 3, z0 - 2, z0 + 3);
    const srcsMatch = MODE === 'cross'
      ? [{ cells: srcA }, { cells: srcB }]
      : MODE === 'loneA' ? [{ cells: srcA }] : [{ cells: srcB }];
    /* per-source drive periods for the mismatched run */
    const srcsMis = MODE === 'cross'
      ? [{ cells: srcA, t0: T0S }, { cells: srcB, t0: T0B }]
      : srcsMatch;
    const launches = MODE === 'cross'
      ? [[XL, YA, z0, 6, NU], [XL, YB, z0, 8, NU]]
      : MODE === 'loneA' ? [[XL, YA, z0, 6, NU]] : [[XL, YB, z0, 8, NU]];
    const paint = () => detWall(XSCR2);
    const out = {};
    for (const tg of ['match', 'mismatch']) {
      const ss = tg === 'match' ? srcsMatch : srcsMis;
      out[tg] = {};
      for (const wg of DIALS) out[tg]['0x' + wg.toString(16)] = runArm(wg, paint, ss, launches);
      for (const k of Object.keys(out[tg])) {
        const h = out[tg][k].hist; const cl = [];
        for (let y = 0; y < H; y++) if (h[y]) cl.push(y);
        out[tg][k].landed = cl;
      }
    }
    console.log(JSON.stringify({ arm: 'cross', mode: MODE, t0: T0S, t0b: T0B, out }));
  }
}

