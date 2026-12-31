---
title: Engine v4 — A Plain-Language Tour of weyl
audio: /audio/weyl-tour.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Engine v4 — A Plain-Language Tour of weyl

*This is the companion tour to the [weyl findings monograph](/weyl-findings)
(register names, cert tables, exact numbers) — the same measured
record, written for a human reader. The live instrument is
[Wilson's Flux](/flux-demo). Everything below is gated by
`node script/verify-weyl.mjs`.*

## Why v4 exists — geometry instead of pushes

Each earlier engine smuggled in one authored shortcut and then
spent a campaign finding out what it cost:

- **moore26** (Cartan's Cascade) writes the Lorentz force in by
  hand — literal `q(E + v×B)` kicks applied to knots on a
  synchronous preferred frame. Great wind tunnel, but the force
  is *assumed*, never earned.
- **bravais3** (Dirac's Belt v3) compresses a relativistic fermion
  into 36 bytes and gets real Bell physics — but its magnetism is
  binary (`0` or `π` flux), its light cone runs at a third of the
  hop rate, and its celebrated entanglement swap secretly re-mints
  fresh singlets at a distance.

**weyl** is the version with the shortcuts removed. Electricity and
magnetism are not force laws — they are *phases on the links
between sites*, exact integers on a 2π-periodic dial. A particle
that picks up a phase going one way and the opposite phase going
back *is* what a magnetic field means; there is no `v×B` routine
anywhere in the kernel to audit, and the wave, the field, and the
clock all share one light cone at `c = 1` link/tick.

## What a chiral bispinor is, in plain terms

Each site holds two massless half-particles, `L` and `R`, each
trying to move at light speed in opposite handedness. A "massive
particle at rest" is the two halves *trading places* at a rate set
by the mass dial `μ` — mass is the handshake frequency. When the
pair coherently points the same direction it moves; the overlap
`⟨L†R⟩` is literally the particle's internal clock amplitude, so
time dilation is not fitted — it is read off how much the two
halves still agree. That one number, `|coh|`, is the whole of
relativity in this engine.

## Act I — Forces without force laws (W0–W5)

The first question for a field-only engine is whether dynamics
can come from geometry alone. Five measured results say yes:

- **Aharonov–Bohm without forces.** A wave packet's interference
  fringe sweeps as `cos Φ` of an enclosed flux the packet never
  touches — the purest possible proof that the link phases carry
  physics, since no local field exists on the packet's path.
- **Cyclotron orbits from phase alone.** A moving packet in a `B_z`
  patch curves into a genuine orbit (`dy ≈ ±2.3`, `R ≈ 6`), the
  curvature doubles when `B` doubles — and flipping `B` flips the
  arc, all with zero force code.
- **Antimatter is bit-exact.** `C(ψ)` — charge conjugation, a
  zero-multiply involution — produces a trajectory *identical to
  the integer* with the `−B` trajectory. Particle and antiparticle
  mirror each other not approximately but literally.
- **Acceleration dilates the clock.** Under a uniform electric
  field the packet speeds up and `|coh|` drops, tracking the
  discrete `sin μ / sin ω` form of `1/γ` pointwise to within 0.05 —
  sub-Schwinger, so this is kinematic time dilation, not field
  breakdown.

## Act II — Matter writes back (W6–W8)

A one-way coupling is a field theory with the answer half-written
in. Act II closes the loop: moving charge deposits current on the
links, and the links push the field — with an exact integer Gauss
law keeping the books honest (`Σ rhoDamp[0] == 2·WHEAT` to the
digit, `gauss_err == 0` at every site).

- **The 91% ringdown confession.** W7's radiation measurement
  *looked* like `B² = 81,156` of dipole radiation — until the
  undriven control arm revealed `73,776` of it was trapped
  dressing transient ringing on the periodic box. The honest
  differential, `+7,380`, is the real radiation. That control arm
  is now permanent, and the number is quoted with the confound
  attached.
- **Rutherford scattering between strangers.** Two *separate*
  species — a heavy `psi1` target and a light `psi0` projectile —
  repel on `+q/+q`, attract on `−q/+q`, and pass straight on `0`,
  solely through the shared link phases (`dy: +0.716 / −0.573 /
  0.000`). No cross-species force term exists to audit.

## Act III — Circles, local swaps, and relativistic collapse (W9–W11)

- **Compact Wilson U(1).** Making the link phase periodic (the
  Wilson `B_sin` lattice) adds genuine nonlinearity: weak fields
  match linear Maxwell exactly, strong fields soften (`E²` ratio
  `0.502`), and a fractional `1.2P` flux plaquette quantizes into a
  DeGrand–Toussaint `−1/+1` monopole–antimonopole pair.
- **The last non-local shortcut retired.** bravais3's entanglement
  swap quietly minted fresh singlets at a distance. weyl's
  `dc_cnot` + `dc_hadamard` gates act only on the two records that
  meet — the far wings are `memcmp`-proven byte-untouched — and all
  four heralds land on `S = 2.8284`, the Tsirelson bound, exactly.
- **A Bell pair ages relativistically.** Decoherence kicks are
  clocked by each carrier's own `|coh|` — proper time, not lab
  time. After 150 ticks the resting twin's Bell value has fallen
  below the classical bound (`S = 1.940`) while the boosted twin
  still violates it (`S = 2.129`): entanglement literally decays
  slower for the moving clock, by `1/γ`.

## Act IV — The weak force goes dynamical (W12–W19)

The M4 `SU(2)_L` links were a fixed stage — matter rode them, but
the links themselves never moved. M5 makes them dynamical: each
link carries a chromoelectric field `EW` (three pure-imaginary
`sᴜ(2)` vectors, exact integers) that evolves the link by
`W' = exp(EW)·W`, and the link pushes `EW` back through its
plaquette staples. On top sits a live Higgs with its own momentum
`PiH` and a real `V = λ(|H|²−v²)²` Mexican-hat radial mode.

- **The field carries charge.** Two orthogonal color seeds
  (`τ₁ × τ₂`) self-generate the third (`EW_{τ₃} = 2223` from zero)
  — non-Abelian self-interaction, impossible in any `U(1)` theory.
  A same-color control stays bit-exact zero.
- **Gauge invariance survives live dynamics.** Rotate every site
  by a different `Q8` element and evolve 8 ticks of full
  Yang–Mills + Higgs: **45,056 audited fields, zero mismatched** —
  bit-exact, through `EW` adjoint + `PiH` right-action covariance.
- **Screening needs no mass term.** The `EW` tail steepens
  `1/r² → e^{−m_W r}` as the VEV couples (`κ`), and the log-ratio
  slope measures an emergent `2·m_W = 1.218`/site — a real Proca
  gap, lattice-renormalized but the right order.
- **The coupled Gauss closes to truncation.** `D⁻·EW = ρ_H`
  cancels the Higgs-charge excursion to the literal O(1)
  truncation bound (`max|dG| = 12 < 64`) — the earlier "99%
  partial" was a `>>20` typo in the `Q2.40 → Q1.20` conversion,
  fixed in M6.2, not missing physics.

## Act V — A clock field that is gravity (W20–W23)

M6 adds one `int32` per site: `alpha`, the *local rate of time*.
`α = 1` is flat spacetime; smaller means the site's whole update —
its Dirac coin, its Maxwell source terms, its bookkeeping tick —
runs slower. It is not a metric and there is no geometry engine;
it is the simplest thing on the lattice that could act like one.

- **Clocks obey it exactly.** A resting packet's handshake
  frequency reads `w = α·2μ`: at `α = 0.5` the clock runs at
  `0.314` — half of `0.597` — to the FFT's precision.
- **Matter lethargy.** A moving packet in a uniform `α = 0.5`
  world travels at `0.56×` the flat-arm group velocity.
- **Light delays.** The α-scaled Maxwell substeps give
  `c_EM(x) = α²(x)` on uniform lapse (the bilateral handshake) —
  a pulse through an `α_min = 0.65` well arrives
  **5 ticks** behind the flat control. Shapiro delay, measured.
- **Beams bend inward.** A ray grazing the well at `b = ±4`
  deflects `∓3` sites *toward* the mass — gravitational lensing
  with no curvature code.
- **Galileo was right.** Two mass sectors (`μ = 0.25` and `0.50`)
  fall down an α ramp within **9%** of each other — universality,
  because the "force" lives in the shared coin geometry.
- **Mass digs its own well.** With `grav_couple` on, the lapse
  relaxes by the Poisson form `φ'' = G·ρ_E` — two resting packets
  dig `α_min = 0.65` wells, then **coalesce**: peak separation
  `3.50` while the gravity-off control disperses to `15.25`.
- **Time itself drifts.** Under a slow global `α` ramp, the
  measured clock `w` tracks `α(t)²·k` window by window —
  `0.902 → 0.552` — a secular drift in the rate of time.
- **γ_PPN = 1 with no dial (M8).** `weyl_lapse_ppn` is deleted —
  every link transfer is now a *bilateral handshake*: the sender
  throttles by `α_src` and the receiver accepts at `α_dst`, so
  the hop cost is `α_src·α_dst ≈ α²` out of pure two-ended
  locality. In the shallow transmissive well the
  diffraction-subtracted bend
  residual reads `−3.93`/`−3.01` at `t = 42`/`50` — decisively
  past the `γ = 0` half-strength reading — and the two-mass drop
  still falls together (`0.087`). No fork, no dial: the GR
  factor is what locality produces.

## Emergent vs authored — the honesty table

| kind | examples | status |
|---|---|---|
| **Emergent** — fell out of the rules | cyclotron curvature ∝ B; `1/γ` from `|coh|`; AB `cos Φ` fringe; dipole radiation differential; Rutherford sign separation; monopole quantization `−1/+1`; the `1.94 ↔ 2.13` Bell crossing; non-Abelian `EW_{τ₃}` self-charge; the `m_W` screening gap; α-lapse clock/lethargy/Shapiro/bending; **γ_PPN = 1 link bending from the bilateral handshake (no dial)**; mass-blind free fall; self-sourced well digging; detector recoil telescoping `P_mat + DET_RECOIL` (W33c); Schwinger pairs + annihilation closing the EM↔matter cycle (W32/W34); three-way `T_demon/T_slope/T_em` lock + `2^-c` demon law with the `WALL_DET` crossing at `T·ln2` (W36a/b) | **real results** |
| **Authored mechanisms** — knobs we chose | Q1.20 coin + Strang split; compact-Wilson LUT; mobile `desc_clean` carriers; `weyl_decoh_clock` dial (declared but no longer load-bearing — `DESC_BATH_SH = 0` thermal aging crosses the Bell bound, W36c); `C(ψ)` involution; the `alpha` lapse site-field + `grav_couple` Poisson relaxer | declared, gated by certs |
| **Authored confound traps** | W7's third control arm; fresh `ni` per decoherence tick; Horodecki T-matrix for `S`; W21b mirror arm ~30% (curl discretization); W21c raw `dy` is ~90% diffraction — the cert subtracts the flat-arm baseline and needs the shallow transmissive well (deep `α` *reflects*, not refracts); W23a peak-based separation (centroid is tail-polluted) | kept honest |

Two traps earned permanent residency in the ledger: a **fixed
bath index is not decoherence** (reusing `ni` toggles the same
`X_bath` on and off — a finite-bath recurrence that random-walks
instead of decaying), and **single-Pauli measurement settings can
never violate CHSH** (they cap at exactly `S = 2`; the certified
`2.8284` uses the full 3×3 correlator matrix).

## Act VI — The lattice measures itself (W25–W31)

Every claim so far was read by *us*, from outside — FFTs,
centroids, flux sweeps. M7 removes that crutch: the instruments
now live *inside* the lattice, made of the same `NodeState`
bytes, and every recorded bit is paid for in local heat.

- **Nothing runs on credit.** With `strict_thermo` on, a `J_z`
  antenna in cold vacuum simply refuses — `refused_j` counts the
  declined writes, and zero field is radiated. A warm site pays
  for the same broadcast out of its own `heat`. The thermodynamic
  bookkeeping that was post-hoc settlement is now a gate in front
  of the dynamics.
- **Entropy is a ledger, not a slogan.** Jacobi heat conduction
  is exactly antisymmetric — `Σ heat` is bit-exact conserved —
  and every conducted quantum adds a non-negative amount to
  `ENT_COND`, every damped lapse tick to `ENT_GRAV`, every
  detector click to `ENT_DET`. Five channels, all provably `≥ 0`,
  summed by `weyl_entropy_get(5)`.
- **The AB fringe, read by the lattice itself.** `DET_MASK` is
  deleted (M8) — a `WALL_DET` bath-funded absorber sees only
  local `|ψ|²`, all 8 components. The fringe is still read
  bit-exact, but *spatially*: the two W3 paths land in different
  spinor components, and ~12 ticks of free propagation rotate
  them together into a real intensity fringe on the `z = 13`
  plane — an XOR port pair, `(9,6,13)` bright at `Φ = 0` and
  `(1,6,13)` bright at `Φ = π`. `Φ = 0` clicks only the first,
  `Φ = π` only the second, `Φ = π/2` fires both — and the whole
  transaction closes `resid_total == 0` and `gauss_err == 0`
  site-by-site. Cold vacuum starves: `0` clicks.
- **Clocks comparing clocks.** W27a replaces the external
  FFT-based redshift measurement with three embedded counters: a
  pure-L Dirac clock deep in an `α = 0.60` well broadcasts its
  beat through `WALL_TX_DIRAC` (`J_z` driven by the clock's own
  `xi2` — no authored oscillator), an EM receiver counts
  `E_z` crossings mid-flight, and a reference clock counts in
  flat space. Integer beats only: `tx/ref = 0.622`,
  `rx/tx = 1.016` over a `400t` window — cadence invariant in
  flight within the documented ±15% jitter band (the slower `α²`
  ramp transit lengthens the arrival transient; M8.1 moved the
  receiver to `x = 24` past the settled front), ratio equal to
  the α-depth. The 4000-unit antenna is *literally* the clock's
  own heartbeat.
- **Galileo, aimed downhill.** W27b drops two masses toward two
  symmetric `WALL_DET` planes — one downhill at `x = 12`, one
  uphill at `x = 20`. On flat `α` the planes read identical
  (`30/30` clicks, `t₁₀ = 4` both ways); on the `α` ramp the
  downhill plane wins decisively (`45/8` and `27/11`), and the
  downhill click-clock ticks `t₁₀ = 4` for both masses —
  `η = 0`, universal free fall read off click registers, no
  centroids, no fitting.
- **The price of a fact.** W28 is the milestone's point: a Bell
  pair stays alive (`S = 2.828`) as long as the detector bath is
  cold — no payment, no click, no record. A *self-funded* click
  (`def = 0`, the wave energy alone covers the latch) also leaves
  the pair untouched (`evF = 0`, `S = 2.828`) — the bath's share
  of the settlement is the kick angle, and a click the bath
  didn't pay for cannot touch the record. Partially funded
  pulses give a partial measurement (`S = 2.067`, `evF = 0.10`);
  heavily bath-funded pulses push `S` to `0` with `evF → 1`.
  `kick_ang` is gone — each click's kick is `def/E_res` of a
  quarter turn, strictly monotone in funding (M8.1: the
  half-turn map sat on the *back* side of sin θ — 100% funding
  would have erased nothing). Collapse is not a mystery here —
  it is a *purchase*, and the receipt is in heat.
- **The bookkeeping interferes; the carrier does not (M11).**
  W31 splits one `WDC` carrier into sibling *branches* — not
  clones, one spin record shared by two path-coherence records —
  riding the two species rails on opposite directions around the
  torus until they re-collide. Each hop accrues the causal
  Peierls phase `Σ q·A` into a per-branch register; at first
  contact the merge publishes port probabilities
  `(1 ± V·cos ΔΦ)/2` — the recombination weight of
  *indistinguishable path histories*, a complement to W26b's
  raw `|ψ|²` intensity fringe. Cold runs track
  `(1 ± cos Φ)/2` exactly across the flux sweep with `V = 1.00`
  while the remote Bell pair stays at `S = 2.828`. Then the
  which-path lesson, priced in heat: a `WALL_WP` sensor senses
  the passing branch *without absorbing it* — and the more bath
  heat funds its click, the more path-tagging it buys. Englert's
  complementarity `V² + D² = 1.000` holds across the whole
  funding sweep (cold → self → partial → full), while the
  carrier's spin record stays Bell-intact — distinguishability
  lives in the books, not the wave. And the eraser: tangle a
  passing branch to a local ancilla mid-flight (`dc_cnot`) and
  the merge fringe dies on the spot (`V = 0`, ports 50/50);
  hadamard the ancilla afterward — the delayed choice — and the
  two conditioned fringes return at `±100%` visibility —
  *unless* the ancilla already paid the bath, in which case
  nothing comes back.

## Act VII — Matter creation, annihilation, and a calibrated thermometer (W32–W36)

- **Pair creation and annihilation are both live (M12, M14).**
  A funded Schwinger channel tears real `+q/−q` pairs out of
  supercritical links — the field pays each pair's rest quantum and
  the capacitor visibly discharges (W32) — and the return path
  certified at M14: overlapping `+q/−q` rest pairs convert their
  freed wave energy into symmetric back-to-back EM radiation
  (`conv = 1.000`, `asym = 0.034`, `resid = 0`, W34). The
  EM→matter→EM cycle is closed — and the *dynamics* question it
  raised (can a grazing `+q/−q` flyby capture into a bound orbit
  before annihilation claims it?) now has a measured answer: yes.
  A charge-selected pair winds `~183°` around its nucleus at `64³`
  (`wmax = +3.18`, `r_end = 8.9`), and with annihilation armed the
  bound pair converts half its energy into radiation
  (`aEM = 0.487·2E0`, W35). Try the `schwinger`, `annihilation`,
  and `orbit` presets in Wilson's Flux.
- **Momentum and recoil are sealed (M13).** Three momentum channels
  close on the exact-sum `weyl_pmat` readout: EM action–reaction on
  the W8 pair stays under `0.45` of the exchange (`0.2389`
  measured, W33a); self-sourced gravity respects unequal masses —
  `rho_e = Σ√(μ²|ψ|⁴+p_Peierls²)` makes active mass `∝ μ`, and the
  `48%` third-law leak collapses to `~0.13` (W33b); `WALL_DET`
  banks the exact incident-link Peierls momentum into `DET_RECOIL`,
  telescoping to the cold-wall control within `5%` (W33c); and
  Schwinger injection is momentum-neutral (`|P_tot| < 10%`, W33d).
- **The lattice has a thermometer (M15).** The Creutz microcanonical
  bath runs a per-site demon purse `E_d = heat·W_QUANT + waveRem`
  under strict zero-residual bookkeeping. Three independent
  temperature reads — `T_demon = ⟨E_d⟩`, the log-histogram
  `T_slope`, and the equipartition `T_em = H_em/(2(N−1))` — lock
  within a few percent, memoryless across init histories
  (`|T_em/T_demon − 1| < 0.08`, W36a). The demon's site law is
  Boltzmann: `f(E_d ≥ c·T·ln2)` matches `2^-c` within `±0.05` at
  `c ∈ {½,1,2,4}`, and a live `WALL_DET` scan on the equilibrated
  bath fires at `{0.727, 0.523, 0.283}` against the predicted
  `{0.707, 0.500, 0.250}` — crossing 50% at exactly the Landauer
  energy `E_res = T·ln2` (W36b).
- **Thermal aging needs no dial.** With `DESC_BATH_SH = 0`, the same
  bath ages Bell-carrier records through the `THERM_DH` ledger:
  `S_cold = 2.828` bit-exact, `S = 1.401` at `T = 300` at rest —
  the classical crossing — and `2.169` under boost, proper-time
  protection intact (W36c).

## The open walls

What remains below are not errors against a continuum baseline —
no observation in physics ever measures empty space directly, so
"infinitely divisible" was never data. These are **causal
requirements of discrete locality** that must survive direct
comparison against published measurements (LHAASO arrival ratios,
cryogenic cavity isotropy, Cassini, MICROSCOPE, LAGEOS/LARES,
trapped-ion Landauer calorimetry) — and, post-M15, all four cells
of the Maxwell↔gravity handshake, the full
fringe→which-path→eraser measurement chain, a closed
EM↔matter cycle, sealed momentum/recoil ledgers, and a calibrated
temperature are built; what remains is scale and coupling, not
mechanism.

- **`alpha` is a clock field, not a metric.** It slows local
  rates and bends beams, but the lattice's causal stencil never
  deforms — there is no horizon. The bilateral `α_src·α_dst`
  handshake supplies the *isotropic-coordinate* spatial curvature
  `g_xx = 1/α²` — the GR bending factor — but it is still a
  scalar field on a fixed stencil, not a dynamical metric.
  Gravitational waves in `phi` are the next natural question.
- **The link handshake is a complete 2×2 (M9).**
  Everything measured in both electromagnetism and gravity
  reduces to two local rules of a link — *how fast it fires*
  (cadence, universal: everything pays it) and *how it twists
  phase* (charge-signed: antimatter reads the opposite sign,
  neutrals ignore it) — each of which can be symmetric or
  one-way directional:

  | | **two-way symmetric** | **one-way directional** |
  |---|---|---|
  | **cadence** (universal) | gravity well — clocks slow near mass, everything falls together, light bends (γ_PPN = 1 forced, W21c) | **frame dragging — spinning flux sources ±β, making links cheaper with the spin than against: light and matter both drag at v ≈ β (W29a/b)** |
  | **phase** (charge-signed) | electric field — `E = −dA/dt` drift accelerates ± charges oppositely (W5) | magnetism — closed loops of directional phase steer moving charges into cyclotron orbits (W4) |

  A purely multiplicative consent (`α_src·α_dst =
  α_dst·α_src`) cannot drag anything — the last cell needed the
  small signed cadence bias (`±β`) sourced by local `T_0a`
  energy-momentum flux, the cadence-channel twin of what the
  Peierls phase already does for magnetism. M9 landed it: a
  spinning `m = ±1` lump grows a sign-flipping `β_t` ring at
  `G_BETA = 4·G_GRAV`, and light and matter both drag at
  `v ≈ β` for both β signs — the LAGEOS/LARES-looking
  non-contact drag, with zero authored force law. The full
  Maxwell↔gravitoelectromagnet mirror is worked through in
  [Maxwell's Equations — substrate mappings](/refs/maxwell-equations);
  the ledger of every retired belief that got us here lives in
  [Redactions & Retired Beliefs](/interference/archive/redactions).
- **The far field is screened by the box.** The `grav_couple`
  Poisson relaxer runs on a periodic lattice, so every `α` well is
  a Yukawa-screened image sum — exponential decay past the
  screening length, not an unscreened `1/r` Newtonian tail (and no
  `J/r³` Lense–Thirring far field out of `β`). Comparing against
  Cassini/lunar-laser-ranging numbers needs either a much bigger
  box or a non-periodic boundary solver.
- **Exclusion is occupancy, not statistics.** The Schwinger channel
  refuses an occupied site — single-site blocking. But real Pauli
  exclusion is *exchange* antisymmetry: swapping two identical
  fermions flips the state's sign (720° → `±1` on identical-path
  swaps), and that is what builds atomic shells and Fermi
  surfaces. Multi-body fermionic exchange / the Spin-Statistics
  connection is an open frontier — a local `Z_2` link-parity
  register is the candidate mechanism.
- **No `SU(3)` color sector.** The gauge stack reaches non-Abelian
  `SU(2)_L` (W16's `τ₁×τ₂ → EW_τ₃` self-charge) — but three-phase
  color, flux tubes that snap into hadrons, and confinement-scale
  mass are still beyond the lattice.
- **The `desc_clean` carriers are now flux-guided (M10).** The
  last static side-table retired: entanglement records ride their
  species' `T_0a` flux + the `β` field (`L∞ ≤ 1`/tick), swap on
  genuine site/link collisions, and age internally from the warm
  sites they cross — `weyl_desc_tick` is no longer the clock.
  `weyl_decoh_clock` remains an authored coupling dial, but M15's
  microcanonical demon bath supplies the fluctuating neighbors it
  stood in for (zero-dial aging in Act VII). The dial stays
  declared; it no longer does the work.
- **M4 landed.** Chiral `SU(2)_L` runs on the `(psi_L, psi1_L)`
  **flavor** doublet — flavor rotations commute bit-for-bit with the
  shift projectors (putting it on the spin `[L0,L1]` indices would
  break them), giving parity violation and `e_L ↔ ν_L` transitions
  for free. Certs W12–W15: `Q8` bit-exact dynamical gauge, maximal
  parity violation (`L` bends, `R` dead straight), flavor rotation
  with exact hypercharge Gauss, and the two-act Higgs story — a bare
  mass explicitly breaks `SU(2)_L` (all 4096 sites diverge under
  `Q8`), while the site Higgs `Φ` wrapping the coin restores
  bit-exact invariance at *unequal* masses (massless `ν` + massive
  `e`). Try it in Wilson's Flux — the `weak SU(2)` preset shows a
  cyan `e_L` packet turning amber `ν_L` inside a `W^±` slab while
  the `e_R` control beside it stays cyan.

## The one-line version

> A packet curves in a magnetic patch not because anything pushed
> it, but because the links between sites remember a phase — and
> once matter writes phases back, the whole of QED's kinematic
> skeleton (orbits, radiation, scattering, antimatter, proper time,
> even the decay of entanglement) follows with no force law written
> anywhere. Add a per-site clock rate `alpha` that matter digs
> itself, and the same integer lattice falls together, delays
> light, and attracts — no force law there either. And now the
> lattice carries its own instruments: detectors, clocks and
> antennas made of the same bytes as the physics they read, where
> every recorded bit is paid for in heat — collapse included.
