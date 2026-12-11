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
const W = +arg('w', 32), H = +arg('h', 16), D = +arg('d', 16);
const VS = +arg('vs', 3), VWALL = +arg('vwall', 16), EMASS = +arg('emass', 24);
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
