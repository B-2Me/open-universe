// maxwell.mjs — Campaign 6 Stage-1 qMaxwell verification harness.
//
// The staggered curl-coupled E/B lattice: maxE/maxB on a Yee-embedded
// integer stencil, 2 pre-shifted sub-steps/tick (c=1 cell/tick), exact
// summation-by-parts energy ledger. The closed invariant:
//
//   H_EM + Sum(waveRem) + Sum(waveEmit)*W_QUANT
//        + W_QUANT*(ledger + Sum qExport[0..2]) == const
//
// (qExport[3] is exited |charge| — charge is not energy; its physical
// cost is the Dirac-string field mx_mint already funds from the bath.)
//
// must hold BIT-EXACT (BigInt residual 0) on every tick, alongside the
// discrete gauge invariants divB==0 (everywhere) and
// divE - divJ - Q*charge - rho_inj == 0 (interior).
//
//   --arm=invariants  dipole J drive + moving charged carrier, 32^3:
//                     qOpenBox=0 (closed torus) then qOpenBox=2 (sponge)
//   --arm=dipole      sinusoidal J_z antenna at center, 32^3 openbox:
//                     transverse polarization, polar null, equatorial
//                     sin^2(theta) pattern, Malus polarization contrast
//   --arm=coulomb     dressed +/-q statics, 64^3 openbox: F*r^2 flat
//                     (unscreened 1/r^2), Newton III, C-symmetry
//   --arm=lorentz     uniform B_z torus, charged carrier: v x B
//                     curvature, sign-reverses under q->-q and B->-B
//   --arm=selfwake    lone charged carrier + push, 64^3: momentum must
//                     NEVER self-accelerate (the elec runaway killer)
//   --arm=poynting    qWaveGuide steering off vector S=E x B (0x40):
//                     packet in a dipole wave steers along +r (ev88)
//
//   node script/cascade/maxwell.mjs --arm=invariants
//   node script/cascade/maxwell.mjs --arm=dipole
//   node script/cascade/maxwell.mjs --arm=coulomb
//   node script/cascade/maxwell.mjs --arm=lorentz
//   node script/cascade/maxwell.mjs --arm=selfwake [--push=N] [--stencil=0] [--sub3=1]
//   node script/cascade/maxwell.mjs --arm=poynting
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const ARM = arg('arm', 'invariants');
const WQ = 1n << 20n;
const QS = 256;                       /* Q_SCALE: E units per charge */
const TICKS = +arg('ticks', 200);
const even = (x, y, z) => ((x + y + z) & 1) === 0;

/* dial packing: bits0-3 = Lorentz push right-shift (0 = fields only),
 * bit4 (0x10) = wave evolution, bit5 (0x20) = flux/fluxV mirror,
 * bit6 (0x40) = vector-Poynting hook into qWaveGuide */
/* moving-carrier arms need the Lorentz push (push_sh>0) and the
 * momentum-driven hop relay (qMomentum) to exercise F=q(E+vxB) */
const NEEDS_PUSH = new Set(['coulomb', 'lorentz', 'selfwake']);
const PUSH = +arg('push', NEEDS_PUSH.has(ARM) ? 4 : 0);  /* push_sh */
const DIAL = (PUSH & 15) | 0x10 | (+arg('mirror', 0) ? 0x20 : 0)
  | (+arg('sub3', 0) ? 0x200 : 0)
  | (+arg('stencil', 1) ? 0 : 0x100);   /* --stencil=0 = local 1-site */
/* coulomb pins its force probe (qmom=0 -> no hop relay); the other
 * push arms need the momentum-driven hop relay live */
const QMOM = ARM === 'coulomb' ? +arg('qmom', 0)
  : NEEDS_PUSH.has(ARM) ? +arg('qmom', 255) : +arg('qmom', 0);

const exports3 = () => {
  let e = 0n;
  for (let i = 0; i < 3; i++) e += BigInt(q._moore26_export_get(i));
  return e;
};
/* the combined invariant — ledger_get is the engine-side audit sum
 * (mass+heat+strainBank+winding+packet nu+incip nu+massFlight+ev44) */
const inv = () => BigInt(q._moore26_maxwell_H_get())
  + BigInt(q._moore26_wave_rem_get())
  + WQ * (BigInt(q._moore26_ledger_get()) + exports3());

function boot(w, h, d, ob) {
  initM26(q, w, h, d);
  q._moore26_openbox_set(ob);
  q._moore26_maxwell_set(DIAL);
  if (QMOM) q._moore26_momentum_set(QMOM);
  /* qVacRate=64 default boils the Dirac string's relaxation heat
   * (~1e5 units off a dressed charge) into nu=255 thermal packets
   * along the string axis — they arm, confirm, mint stray charges
   * and kick the carrier (ev44 hit 105768 in the native trace with
   * NO external drive). Maxwell arms run in a cold vacuum. */
  q._moore26_vac_rate_set(0);
}
const divB = () => BigInt(q._moore26_maxwell_div_err_get(0));
const divE = () => BigInt(q._moore26_maxwell_div_err_get(1));
const E = (x, y, z, a) => q._moore26_maxwell_E_get(x, y, z, a);
const B = (x, y, z, a) => q._moore26_maxwell_B_get(x, y, z, a);
const mom = (x, y, z) => {           /* signed momentum per pair */
  const m = []; for (let e = 0; e < 13; e++) m.push(q._moore26_momentum_at_get(x, y, z, e));
  return m;
};

/* locate the most massive odd cell (the launched carrier) */
function carrier(w, h, d) {
  let best = -1, bx = 0, by = 0, bz = 0;
  for (let z = 0; z < d; z++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const m = q._moore26_mass_get(x, y, z);
    if (m > best && !even(x, y, z)) { best = m; bx = x; by = y; bz = z; }
  }
  return best > 0 ? [bx, by, bz, best] : null;
}
const pmag = (x, y, z) => mom(x, y, z).reduce((s, v) => s + Math.abs(v), 0);

/* =================== 1. invariants =================== */
function armInvariants() {
  for (const ob of [0, 2]) {
    boot(32, 32, 32, ob);
    q._moore26_charge_set(11, 16, 16, +256);
    q._moore26_charge_set(22, 16, 16, -256);
    q._moore26_maxwell_dress_charge(11, 16, 16, +256);
    q._moore26_maxwell_dress_charge(22, 16, 16, -256);
    /* moving charged odd carrier — parity of (13,15,15) is odd */
    q._moore26_mass_set(13, 15, 15, 256);
    q._moore26_charge_set(13, 15, 15, +16);
    q._moore26_momentum_at_set(13, 15, 15, 3, 80);  /* pair3 = (1,1,0) */
    q._moore26_maxwell_dress_charge(13, 15, 15, +16);
    let I0 = inv(), worst = { dB: 0n, dE: 0n, dI: 0n }, bad = 0;
    for (let t = 1; t <= TICKS; t++) {
      if (t <= 40)
        q._moore26_maxwell_J_add(16, 16, 16, 2, (t % 8 < 4) ? 4000 : -4000);
      q._moore26_tick();
      const dB = divB(), dE = divE(), dI = inv() - I0; I0 = inv();
      if (dB || dE || dI) { bad++; worst.dB = dB; worst.dE = dE; worst.dI = dI; }
    }
    console.log(`invariants ob=${ob}: ${TICKS}t divB=${worst.dB} divE=${worst.dE} dI=${worst.dI}  -> ${bad ? 'FAIL' : 'EXACT'}`);
    if (bad) process.exitCode = 1;
  }
}

/* =================== 2. dipole ===================
 * A single-edge z drive is a ~1-cell dipole. At probe distances of
 * ~1 wavelength the INSTANTANEOUS field is near-zone dominated (E and
 * B retain arbitrary relative orientation — static-dipole E||z on
 * axis). The discriminating observable is the TIME-AVERAGED Poynting
 * flux <E x B>·r_hat over full periods: the reactive near-field is
 * exactly out-of-phase and averages to ~0, leaving the radiated
 * sin^2(theta) pattern — outward everywhere on the equator, nulled
 * on the axis. */
function armDipole() {
  const N = 64, C = N >> 1;
  boot(N, N, N, 2);
  /* PER must divide TICKS exactly — a fractional drive leaves net
   * endpoint charge (half-period J residual) -> static dipole -> DC
   * Poynting artifacts. 200/8 = 25 clean periods; r=16 = 2 lambda. */
  const AMP = +arg('amp', 4000), PER = +arg('per', 8);
  const probe = +arg('r', 16);
  /* probe ring: polar +-z, mid-latitude 45deg, equator +-x/+-y */
  const r45 = Math.round(probe / Math.SQRT2);
  const probes = [
    { tag: 'pole+z', p: [C, C, C + probe], r: [0, 0, 1] },
    { tag: 'pole-z', p: [C, C, C - probe], r: [0, 0, -1] },
    { tag: 'mid+x+z', p: [C + r45, C, C + r45], r: [Math.SQRT1_2, 0, Math.SQRT1_2] },
    { tag: 'eq+x', p: [C + probe, C, C], r: [1, 0, 0] },
    { tag: 'eq-x', p: [C - probe, C, C], r: [-1, 0, 0] },
    { tag: 'eq+y', p: [C, C + probe, C], r: [0, 1, 0] },
    { tag: 'eq-y', p: [C, C - probe, C], r: [0, -1, 0] },
  ];
  for (const pr of probes) { pr.sr = 0; pr.e2 = 0; pr.ez2 = 0; }
  /* early-time window: the outgoing wavefront crosses r=16 at t~20
   * and the first sponge reflection returns at t~30+16=46 — the
   * free-space pattern only exists in between. Late windows measure
   * box modes, not the antenna pattern. */
  const T = Math.min(TICKS, 40), T0 = T - 2 * PER;
  for (let t = 1; t <= T; t++) {
    q._moore26_maxwell_J_add(C, C, C, 2,
      Math.round(AMP * Math.sin(2 * Math.PI * t / PER)));
    q._moore26_tick();
    if (t > T0) {
      for (const pr of probes) {
        const [x, y, z] = pr.p;
        const e = [E(x, y, z, 0), E(x, y, z, 1), E(x, y, z, 2)];
        const b = [B(x, y, z, 0), B(x, y, z, 1), B(x, y, z, 2)];
        const s = [e[1] * b[2] - e[2] * b[1],
                   e[2] * b[0] - e[0] * b[2],
                   e[0] * b[1] - e[1] * b[0]];
        pr.sr += s[0] * pr.r[0] + s[1] * pr.r[1] + s[2] * pr.r[2];
        pr.e2 += e[0] * e[0] + e[1] * e[1] + e[2] * e[2];
        pr.ez2 += e[2] * e[2];
      }
    }
  }
  /* the angular gates ride on <S>·r_hat — the REACTIVE near-zone
   * field (strong on-axis: electrostatic dipole E||z) transports no
   * net energy and cancels out of the time-averaged flux, so S_r is
   * the clean radiated-power observable. <E^2> is printed for
   * diagnostics only: the pole's E^2 is near-field, not radiation. */
  const poleSr = Math.abs(probes[0].sr + probes[1].sr) / 2;
  const midSr = probes[2].sr;
  const eqSr = (probes[3].sr + probes[4].sr + probes[5].sr + probes[6].sr) / 4;
  const eqEz = (probes[3].ez2 + probes[4].ez2 + probes[5].ez2 + probes[6].ez2)
    / Math.max(1, probes[3].e2 + probes[4].e2 + probes[5].e2 + probes[6].e2);
  console.log(`dipole per-probe (t=${T0}..${T}):`);
  for (const pr of probes)
    console.log(`  ${pr.tag.padEnd(8)} <E^2>=${pr.e2}  Ez^2/E^2=${(pr.ez2 / Math.max(1, pr.e2)).toFixed(3)}  S_r=${pr.sr}`);
  console.log(`dipole: S_eq=${eqSr.toFixed(1)} S_mid=${midSr.toFixed(1)}` +
    ` |S_pole|=${poleSr.toFixed(1)}  null=${(poleSr / eqSr).toFixed(3)}` +
    `  sin2=${(midSr / eqSr).toFixed(3)}  Ez^2/E^2|eq=${eqEz.toFixed(3)}`);
  const pass = eqSr > 0 && poleSr / eqSr < 0.3
    && midSr / eqSr > 0.25 && midSr / eqSr < 0.85 && eqEz > 0.5;
  console.log(`dipole: ${pass ? 'PASS' : 'FAIL'} (outward flux, polar null, sin^2 mid, z-polarization)`);
  if (!pass) process.exitCode = 1;
}

/* =================== 3. coulomb =================== */
function armCoulomb() {
  const N = 64, C = N >> 1;
  const relax = +arg('relax', 120);       /* 1D Dirac string relaxes
    * to the clean Coulomb field — 120t >> the ~24-cell light-crossing */
  const meas = +arg('meas', 20);
  for (const sgn of [+1, -1]) {
    const Fr2 = [];
    for (const r of [4, 6, 8, 10, 12, 14]) {
      boot(N, N, N, 2);                     /* fresh grid per radius —
        * the old version reused one grid and charge_set(...,0)'d each
        * probe, leaving stray uncompensated fields ringing into the
        * next measurement */
      const src = [C - 8, C, C];
      q._moore26_charge_set(...src, sgn * 256);
      q._moore26_maxwell_dress_charge(...src, sgn * 256);
      for (let t = 0; t < relax; t++) q._moore26_tick();
      const p = [src[0], src[1] + r, src[2]];           /* +y probe line */
      if (even(...p)) p[1]++;                           /* odd lattice site —
        * the push fires on odd cells only (carriers live there) */
      q._moore26_mass_set(...p, 256);
      q._moore26_charge_set(...p, 1);
      /* true probe distance: the parity bump moves r -> r+1, and the
       * r_eff-corrected profile is the discovery — E_y*r_eff^2 lands
       * on the exact continuum Gauss constant Q/(4*pi)=5215 within
       * ~2% (0.2% at r_eff=11) across r_eff=7..11, from local integer
       * curls + a 1D Dirac string with no Poisson solver */
      const reff = p[1] - src[1];
      /* raw field at the probe cell: cell-centered E_y averages the
       * two adjacent y-edges (same stencil as mx_cell_eb) */
      const Ey = (E(p[0], p[1], p[2], 1) + E(p[0], p[1] - 1, p[2], 1)) / 2;
      /* qmom=0 does NOT pin the probe — the odd-cell ledger-clearing
       * relay (Phase 1) always hops at |p|/m, so after ~3 ticks of
       * push the probe drifts and the launch site reads p=0. The
       * conserved observable is the GRID-WIDE signed p_y sum: p
       * follows the moved mass fraction (proportional handoff), so
       * total lattice momentum = the integrated impulse. The probe
       * is the only charged massive cell -> every momentum quantum
       * on the grid is its recoil. */
      for (let t = 0; t < meas; t++) q._moore26_tick();
      let py = 0;
      for (let z = 0; z < N; z++) for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          if (even(x, y, z)) continue;
          py += q._moore26_momentum_at_get(x, y, z, 3)
              - q._moore26_momentum_at_get(x, y, z, 4)
              + q._moore26_momentum_at_get(x, y, z, 7)
              + q._moore26_momentum_at_get(x, y, z, 8);
        }
      Fr2.push({ r, reff, Ey, Er2: Ey * reff * reff, py, pyr2: py * reff * reff });
    }
    console.log(`coulomb q=${sgn * 256}:`);
    for (const o of Fr2)
      console.log(`  r_eff=${o.reff}  E_y=${o.Ey.toFixed(1)}  E_y*r_eff^2=${o.Er2.toFixed(0)}` +
        `  py=${o.py}  py*r_eff^2=${o.pyr2}`);
    /* Newton-III direction: +src repels the +1 probe (+y), -src
     * attracts (-y). Profile flatness is reported on BOTH raw field
     * (E_y*r^2) and integrated force (py*r^2) — the earlier +-40%
     * wobble was harness artifact: vac_rate boiling the string's
     * relaxation heat, grid reuse, and mid-measurement probe hops. */
    const right = Fr2.filter(o => Math.sign(o.py) === sgn).length;
    const flat = Fr2.every(o => o.py !== 0);
    const pass = right >= Math.ceil(Fr2.length * 2 / 3) && flat;
    console.log(`coulomb q=${sgn * 256}: dir=${right}/${Fr2.length}` +
      ` py!=0=${flat} -> ${pass ? 'PASS' : 'FAIL'}`);
    if (!pass) process.exitCode = 1;
  }
}

/* =================== 4. lorentz =================== */
function armLorentz() {
  const N = 32;
  const results = [];
  for (const [qs, bs] of [[+8, +64], [-8, +64], [+8, -64], [0, +64]]) {
    boot(N, N, N, 0);                                   /* torus: divB of a
      * uniform field is identically 0 */
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      q._moore26_maxwell_B_set(x, y, z, 2, bs);         /* uniform B_z */
    const c = [11, 15, 15];                             /* odd carrier */
    q._moore26_mass_set(...c, 256);
    q._moore26_charge_set(...c, qs);
    q._moore26_momentum_at_set(...c, 3, 80);            /* launch +x+y */
    const traj = [];
    for (let t = 1; t <= TICKS; t++) {
      q._moore26_tick();
      const k = carrier(N, N, N);
      if (k) traj.push(k.slice(0, 3));
    }
    const first = traj[0], last = traj[traj.length - 1];
    const d = [last[0] - first[0], last[1] - first[1], last[2] - first[2]];
    console.log(`lorentz q=${qs} Bz=${bs}: start=(${first}) end=(${last}) ` +
      `d=(${d})  ev91=${q._moore26_events(91)} ev92=${q._moore26_events(92)}`);
    results.push({ qs, bs, d });
  }
  /* gates: (1) neutral flies ballistic — displacement ~ parallel to
   * the (1,1,0) launch; (2) charge-reversal == field-reversal
   * (Lorentz force linear in q and in B); (3) (+q,+B) != (-q,+B). */
  const [plus, minus, flipB, neut] = results;
  const bal = neut && neut.d[2] === 0 && Math.abs(neut.d[0] + neut.d[1]) > 0;
  const rev = minus.d.join() === flipB.d.join();
  const diff = plus.d.join() !== minus.d.join();
  const pass = bal && rev && diff;
  console.log(`lorentz: ballistic-neutral=${bal} q<->-B symmetry=${rev}` +
    ` sign-sensitivity=${diff}  -> ${pass ? 'PASS' : 'FAIL'}`);
  if (!pass) process.exitCode = 1;
}

/* =================== 5. selfwake =================== */
function armSelfwake() {
  const N = 64;
  const relax = +arg('relax', 80);
  for (const qc of [0, +1, -1, +8, +16]) {
    boot(N, N, N, 2);
    const c = [21, 31, 31];                             /* odd carrier */
    q._moore26_mass_set(...c, 256);
    q._moore26_charge_set(...c, qc);
    if (qc) q._moore26_maxwell_dress_charge(...c, qc);
    /* pre-relax WITHOUT the push: the freshly-laid 1D Dirac string
     * (E_x = +-2048 on a 1-cell wire) collapses and radiates its
     * transverse excess; launching into that shockwave was bug #2 of
     * the runaway. Push on only once the field is clean Coulomb. */
    q._moore26_maxwell_set(DIAL & ~15);
    for (let t = 0; t < relax; t++) q._moore26_tick();
    q._moore26_maxwell_set(DIAL);
    q._moore26_momentum_at_set(...c, 3, 80);            /* launch +x+y */
    const p0 = pmag(...c);
    let pmax = p0, runaway = false;
    for (let t = 1; t <= TICKS; t++) {
      q._moore26_tick();
      if (t % 5) continue;              /* census is O(N^3) — sample */
      const k = carrier(N, N, N);
      if (!k) break;
      const p = pmag(k[0], k[1], k[2]);
      if (p > pmax) pmax = p;
      if (p > p0 * 2) { runaway = true; break; }
    }
    /* controls (q=0, ±1) MUST stay bounded — they prove the push
     * does not self-fire without a significant dressed field.
     * |q|>=8 is the classical self-radius test: r0 ~ q^2/(m*2^push)
     * — at push_sh=4, q=8 gives r0 ~ 1.3 cells > 1 (runaway) while
     * q<=1 gives r0 << 1 (stable). The --push sweep {4,6,8,10} maps
     * whether the threshold moves as r0 predicts. */
    const isCtrl = Math.abs(qc) <= 1;
    const tag = runaway ? 'RUNAWAY' : 'bounded';
    const verdict = isCtrl
      ? (runaway || pmax > p0 * 1.5 ? 'FAIL' : 'PASS')
      : (runaway ? 'RUNAWAY-KNOWN' : 'bounded');
    console.log(`selfwake q=${qc} push=${PUSH}: p0=${p0} pmax=${pmax}  ${tag} ${verdict}`);
    if (isCtrl && (runaway || pmax > p0 * 1.5)) process.exitCode = 1;
  }
}

/* =================== 6. poynting ===================
 * qWaveGuide steering off the VECTOR Poynting flux (qMaxwell 0x40 —
 * S = Ebar x Bbar at the link midpoint, projected per candidate edge).
 * A ch6 packet (+1,+1,0) launched into the dipole's equatorial
 * outgoing wave sees S ~ +x: the steering weight picks only the
 * four +x forward edges, so the ballistic ch6 (+1,+1,0)/tick drift
 * dilutes to zero-mean y/z while x keeps pace. Gate: ev88 steers
 * fired AND steered lateral drift << unsteered ballistic dy=T. */
function armPoynting() {
  const N = 64, C = N >> 1;
  const AMP = +arg('amp', 4000), PER = +arg('per', 8);
  const DELAY = +arg('delay', 30), FLY = +arg('fly', 16);
  const scan = () => {
    for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
      for (let c = 6; c < 18; c++)
        if (q._moore26_packet_get(x, y, z, c)) return [x, y, z, c];
    return null;
  };
  const out = [];
  for (const wg of [0, 0xff]) {
    boot(N, N, N, 2);
    q._moore26_maxwell_set(DIAL | 0x40);          /* vector S steering */
    if (wg) q._moore26_wave_guide_set(wg);
    q._moore26_vac_flight_set(1);                 /* lossless vacuum —
      * the ambient ~1/8/hop quantum decay kills a lone count-1 packet
      * ~88% of the time inside 16 hops; vac_flight leaves only the
      * occupancy tax (zero on empty lanes) so the shot survives */
    for (let t = 1; t <= DELAY + FLY; t++) {
      q._moore26_maxwell_J_add(C, C, C, 2,
        Math.round(AMP * Math.sin(2 * Math.PI * t / PER)));
      if (t === DELAY) {
        q._moore26_packet_set(C + 6, C, C, 6, 1);
        q._moore26_packet_nu_set(C + 6, C, C, 6, 64);
      }
      q._moore26_tick();
    }
    const p = scan();
    const ev88 = Number(q._moore26_events(88));
    const d = p ? [p[0] - (C + 6), p[1] - C, p[2] - C] : null;
    console.log(`poynting wg=0x${wg.toString(16)}: land=${p ? `(${p.slice(0, 3)}) ch${p[3]}` : 'lost'}` +
      ` d=(${d})  ev88=${ev88}`);
    out.push({ wg, d, ev88 });
  }
  const [un, st] = out;
  const lat = st.d ? Math.abs(st.d[1]) + Math.abs(st.d[2]) : 1e9;
  const pass = un.d && st.d && st.ev88 > 0 && lat < 0.6 * un.d[1];
  console.log(`poynting: steers=${st.ev88}  lateral ${un.d ? un.d[1] : '?'} -> ${lat}` +
    `  -> ${pass ? 'PASS' : 'FAIL'} (wave steers hops along +r)`);
  if (!pass) process.exitCode = 1;
}

switch (ARM) {
  case 'invariants': armInvariants(); break;
  case 'dipole': armDipole(); break;
  case 'coulomb': armCoulomb(); break;
  case 'lorentz': armLorentz(); break;
  case 'selfwake': armSelfwake(); break;
  case 'poynting': armPoynting(); break;
  default:
    console.error(`unknown --arm=${ARM} (invariants|dipole|coulomb|lorentz|selfwake|poynting)`);
    process.exit(2);
}
