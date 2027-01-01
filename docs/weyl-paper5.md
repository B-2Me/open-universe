---
title: Paper V — The 384-Byte Counterexample
audio: /audio/weyl-paper5.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The 384-Byte Counterexample

*Weak-Field Gravity, Electromagnetism, and Funded Quantum
Measurement on a Float-Free Integer Lattice — One Bilateral Link
Handshake Forces γ_PPN = 1, and Collapse Is a Purchase Settled in
Local Heat*

**[Download PDF](/preprints/paper5-weyl.pdf)** ·
**New here?** [The Field Guide](/field-guide) teaches the models
first — plain English, live demos, jargon last.

**Status: published preprint** — `v4.6.0` (`b3538be`), content
revised to Engine v5.5 (`967ed74`), three
measured figures (`script/figs/paper5.py`), consistent with the
frozen kernel. Every number below is commit-anchored in
`src/weyl.c`, `src/test_weyl.c`, and `script/verify-weyl.mjs`. The
live interactive companion is [Wilson's Flux](/flux-demo) — try
the `quantum eraser` scenario. One-command re-verification:
`node script/verify-weyl.mjs`.

---

## §1 · The Charter — What Was Claimed Impossible

The claim under test is a familiar one: that relativistic field
dynamics, gauge structure, and quantum measurement require
*infinitely divisible* space and *authored* interaction laws —
that a discrete, integer-only, strictly local substrate must fall
back on fitted force terms, borrowed energy, or bookkeeping cheat
codes somewhere before it can reproduce even weak-field physics.

This paper reports the constructive counterexample: a float-free
integer lattice (Engine v5.5) holding a `384`-byte record per site,
in which every
interaction — Coulomb repulsion, cyclotron orbits, Shapiro delay,
frame dragging, detector clicks, and collapse — emerges from local
accounting rules and **zero authored force laws**. There is no
`q(E + v×B)` push anywhere in the source to audit: what a field
"does" to a particle is read off how the links between sites twist
and throttle the particle's wave.

Reaching that endpoint took five honest retirements — places where
an earlier build had quietly asked the reader to believe a dial
instead of measuring a mechanism:

| shortcut retired | what it assumed | the mechanism that replaced it |
|---|---|---|
| a PPN `γ` dial | link hops could be scaled by hand to tune the light-bending factor | bilateral endpoint consent: the sender throttles at `α_src`, the receiver accepts at `α_dst`, so `γ_PPN = 1` is forced (M8) |
| a fixed collapse angle | every detector click rotated the entanglement record by the same authored amount | the kick angle is the bath-funded *fraction* of the settlement — erasure tracks what was actually paid (M8.1) |
| energy credit | the clock-field relaxer could overdraw the wave bank mid-update | ordering-causal solvency: a site that cannot pay freezes the whole update — the bank floor is exactly `0` |
| an authored detector window | detectors "knew" which wave components carried the fringe | detectors see only local `\|ψ\|²`; the fringe is rebuilt spatially as a two-port intensity split (W26) |
| a pinned record table | entanglement bookkeeping lived at fixed coordinates, clocked by an external driver | records ride the species energy flux inside the same tick as everything else (M10) |

The code symbols behind each row are mapped in
[Appendix B](#appendix-b--implementation-rosetta-stone). The
result, certified end-to-end on the frozen build: **38
certification groups (W0–W37), all passing natively (gcc) and
bit-identically on the WASM build** — `hash12 =
18057296516656669512` — inside a `384`-byte site record whose size is
pinned by a compile-time assertion. The full monograph lives in
[weyl — findings](/weyl-findings); this paper keeps only what the
thesis needs.

## §2 · How the Lattice Works — Geometry and Solvency Instead of Pushes

Each lattice cell holds a fixed `384`-byte integer record: a matter
wave built from two massless left- and right-handed halves trading
places at frequency `μ`; link phases connecting neighbouring
cells; a local rate of time `α`; a directional drag bias `β`;
embedded instrument registers; and explicit sub-quantum energy
banks so that nothing is ever rounded away or borrowed on credit.
Three ideas do nearly all the work.

- **Mass is a handshake frequency.** A "massive particle at rest"
  is two massless chiral halves — call them `L` and `R`, each
  trying to move at light speed in opposite handedness — trading
  places at a rate set by the mass dial `μ`. When the two halves
  coherently point the same direction the packet moves; their
  overlap `⟨L†R⟩` *is* the particle's internal clock amplitude,
  so special-relativistic time dilation is read off how much the
  two halves still agree — `1/γ` falls out of the geometry without
  a single fitted factor.
- **Electromagnetism is link phase, not force.** Each link
  carries an exact integer phase on a `2π`-periodic dial. A wave
  that picks up phase going one way and the opposite phase going
  back is what a magnetic field *means*; a drifting phase is an
  electric field. Cyclotron curvature, Aharonov–Bohm fringes, and
  Rutherford repulsion all fall out of summing phases along paths
  — there is no force routine in the kernel.
- **One quantum, and solvency rather than credit.** Every
  wave↔matter↔field exchange settles in a single indivisible
  quantum (`2^20` integer units); sub-quantum remainders live in
  explicit banks and can never silently mint — the mint counter
  is gated at exactly `0` in every certification. And under the
  strict-solvency rule a cell whose heat purse is empty *refuses*
  work: unfunded antennas starve, unfunded detectors count starved
  firings, unfunded clock-field commits are declined — while the
  total ledger residual stays bit-exact zero.

Everything else — the speeds, the bends, the clicks, the
collapses — is downstream of those rules plus the link handshake
of §3.

## §3 · The 2×2 Link-Handshake Mirror

The paper's mathematical punchline: electromagnetism and
weak-field gravity reduce to **two local link properties** —
*cadence* (how fast a link fires; universal, everything pays it)
and *phase* (how a hop twists the carrier; charge-signed, so
antimatter reads the opposite sign) — each of which can act
symmetrically in both directions or as a one-way directional
bias:

| | **two-way symmetric** | **one-way directional** |
|---|---|---|
| **cadence** | gravity well — clocks slow near mass, `c_EM = α²`, everything falls together, light bends | frame dragging — spinning energy flux sources `±β`, dragging light and matter alike at `v ≈ β` |
| **phase** | electric field — uniform phase drift (`E = −dA/dt`) accelerates ± charges oppositely | magnetism — closed loops of directional phase steer movers into cyclotron orbits and AB fringes |

Two consequences are forced, not fit.

- **`γ_PPN = 1` with no dial.** Every link transfer is a
  *bilateral handshake*: the sender throttles by its local rate of
  time `α_src` and the receiver accepts at `α_dst`, so a link's
  cost is the product `α_src·α_dst` — pure two-ended locality, no
  metric postulated. At uniform lapse that product is `α²`; the
  eigenmode audit of §5 measures the wave speed `ω/k = α²` to ~1%
  over `α ∈ [0.5, 1]` (Fig. 1), which is exactly the GR
  isotropic-coordinate light-speed law `1 − (1+γ)Φ` at `γ = 1`
  when `α ≃ 1 − Φ`. No PPN parameter exists to turn — the bending
  factor is what locality produces.
  The same handshake reproduces the canonical weak-field
  checklist internally: a Shapiro delay of `+6` ticks through an
  `α_min = 0.65` well [W21a] — the **Cassini** conjunction
  channel; inward beam bending of `dy = −3.10` sites at impact
  parameter `b = +4`, decisively in the GR band after the honest
  diffraction subtraction [W21b/c] — the **Eddington/VLBI**
  channel; an embedded clock deep in a well broadcasting at
  `0.622` of its flat-space reference, matching `α` [W27a] — the
  **Pound–Rebka** channel; and two different-mass packets falling
  together to within `|dv|/|v₀| = 0.088` [W21d/W22] — the
  **Galileo/MICROSCOPE** weak-equivalence channel. `α = 0` freezes
  a site's whole local dynamics outright — a horizon seam, not a
  dial.

![light-speed law](/img/p5-figA-alpha2.svg)

***Figure 1 — The lapse law is α², forced.*** *Torus-eigenmode
frequencies on uniform painted `α` (two-exponential `ω` fit):
`ω/k` tracks `α²` to ~1% over `α ∈ [0.5, 1]`, not `α` or `√α` —
the bilateral handshake `α_s·α_d` *is* the `1 − 2Φ` Shapiro
factor, giving `γ_PPN = 1` with no PPN dial anywhere in the
source.*

- **`±β` completes the mirror.** A purely multiplicative consent
  (`α_src·α_dst = α_dst·α_src`) cannot drag anything; the
  directional-cadence cell needed a *signed* link bias `β`
  sourced by the local energy-momentum flux — the cadence-channel
  twin of what link phase already does for magnetism. The crucial
  physical contrast: cadence is *charge-blind*, so `β` drags
  light, matter, and antimatter identically — where a magnetic
  phase mirrors antimatter, a frame drag does not. Painted uniform
  `β_x = ±1/16` drags wave packets, charge-conjugated twins, and
  EM eigenmodes sign-symmetrically at `v ≈ β` [W29a]; a
  self-sourced spinning `m = ±1` vortex grows a sign-flipping
  `β_t` ring at exactly the linearized-GR gravitomagnetic ratio
  `G_β = 4·G_GRAV` [W29b]; and a cold vortex — no heat to pay the
  commits — drags nothing at all (`455,911` declined commits,
  `β_t ≡ 0`) [W29c]. §5 says honestly where the `β(r)` profile
  fails the LAGEOS far-field comparison.

## §4 · Measurement as a Locally Paid Transaction

The paper's second pillar is its quantum-foundations content, and
it rests on one architectural fact: the instruments are made of
the same cells as the fields. Click detectors, a non-absorbing
which-path sensor, beat counters, a radio transmitter driven by a
packet's own internal clock, and the entanglement bookkeeping
records all live inside the same solvency ledger — so the entire
fringe→which-path→eraser chain derives from a single rule: **a
record is a purchase whose receipt is settled in local heat.**

- **The lattice reads itself.** Bath-funded absorber detectors
  click the Aharonov–Bohm port pair directly — `Φ = 0` bright on
  one site, `Φ = π` bright on the other, with the Gauss ledger
  closing site-by-site — so the fringe is read by instruments,
  not by the test harness [W26]. Embedded counters measure
  gravitational redshift (`0.622 ≈ α`) and a two-plane drop that
  falls downhill-biased (`45/8` and `27/11` clicks versus a flat
  `30/30` control) with zero click-clock non-universality
  [W27a/b].
- **Collapse is a purchase.** Take a Bell pair whose CHSH
  correlator sits at the Tsirelson value `S = 2√2 ≈ 2.828` —
  recall that any classical local hidden-variable model caps at
  `S ≤ 2`, so `S` quantifies how non-classical the surviving
  correlation is. Now fire an 80-pulse train at an embedded
  detector on one side [W28]. In cold vacuum the detector cannot
  pay its settlement: it refuses all 80 times, and `S = 2.828`
  survives untouched. A *self-funded* click — the arriving wave's
  own energy covers the whole latch, zero bath deficit —
  registers `39×`, yet still leaves `S = 2.828`: a record the
  environment did not pay for cannot erase correlation.
  Partially funded pulses collapse partially (`S = 2.067` at
  funded fraction `≈0.10`); fully bath-funded pulses erase the
  correlation entirely (`S → 0`). The collapse depth falls
  strictly monotone in the funded fraction of the settlement —
  Landauer's "erasure costs heat" rendered as literal integer
  cost accounting inside one ledger.
- **Complementarity, swept by funding alone.** Split one
  carrier's bookkeeping record into two branch-tagged siblings —
  one shared spin record carried by two path records — riding
  opposite directions around a flux ring until they re-collide
  [W31a]. Each hop accrues the Peierls phase of the enclosed
  holonomy; at first contact the merge publishes port
  probabilities `(1 ± V·cos Φ)/2` that track
  `1.000/0.854/0.500/0.000` exactly (Fig. 2). This is the
  recombination weight of *indistinguishable branch histories* —
  a bookkeeping fringe, deliberately distinct from the raw
  wave-intensity fringe of [W26b]. Now place a non-absorbing
  which-path sensor on one arm: it senses the passing branch
  without swallowing it, and the *more bath heat funds its
  click, the more path-tagging it buys* — visibility falls
  `V = 1.00 → 0.573 → 0.001` while measured path distinctness
  rises `D² = 0 → 0.671 → 1.000`, with Englert's identity
  `V²+D² = 1.000` holding on every arm (Fig. 3) — all while the
  remote Bell pair stays at `S > 2.80`: distinguishability lives
  in the books, not the wave.

![recombination ports](/img/p5-figC-ports.svg)

***Figure 2 — Port weights track the holonomy exactly.*** *W31a:
sibling path records on counter-propagating species rails enclose
the painted `A_x` ring and merge at first contact —
`port0 = (1 + V·cos Φ)/2` reads `1.000/0.854/0.500/0.000` across
`Φ ∈ {0, π/4, π/2, π}` with `V = 1.000` on a cold run — the
bookkeeping fringe of indistinguishable branch histories, the
complement of W26b's raw `|ψ|²` port.*

![Englert complementarity](/img/p5-figB-englert.svg)

***Figure 3 — Complementarity is swept by funding, not by
decoherence strength.*** *W31b: the same non-absorbing which-path
sensor, four funding levels. `V` falls `1.00 → 0.001` while the
measured path-record distinctness `D²` rises `0 → 1.000`, with
`V²+D² = 1.000` on every arm — and the self-funded arm proves the
ledger's point: `88` sensing events, each settled at zero bath
deficit (`def = 0`), leave `V = 1.000` — a mark the bath didn't
pay for cannot tag the path.*

- **The delayed-choice eraser.** If the passing branch instead
  exchanges its path information *reversibly* with a fresh local
  quantum register — a coherent controlled-not coupling, paying
  zero thermal heat — the recombination fringe disappears on
  arrival: `V = 0.000`, ports `0.500/0.500` at the merge itself
  [W31c]. Reading that register in a rotated basis *after*
  recombination — Wheeler's delayed choice — sorts the outcomes
  into two complementary fringes restored at
  `V_cond(±1) = ±1.000`. But if the register first dissipates
  heat to a warm bath, the conditional recovery vanishes
  irreversibly (`0.000/0.000`): erasure is possible exactly to
  the extent that the mark was *not* thermally paid for.

Nothing in this chain is simulated by reference to "measurement"
— every step is a funded local transaction on surviving records,
which is exactly why it is useful: it makes the *cost accounting*
of complementarity and erasure explicit, in integer units, under
one ledger.

**The bath itself, and the price of being indistinguishable.**
The warm reservoir those transactions pay into is now certified
as a microcanonical bath: a uniform purse of site quanta
equilibrates to a temperature three independent thermometers —
demon mean, fluctuation slope, and EM-mode partition — agree on
within a few percent (W36a); the funded click fraction follows
the Boltzmann tail `e^(−E_res/T)` across an `8×` cost range
(`c ∈ {0.5, 1, 2, 4}`), and a live detector crosses at the
Landauer point `E_res = T·ln 2` (W36b). Carriers parked in that
bath age their path records with *no authored aging dial* — the
committed link exchanges that thermalize the field are what
evict coherence, monotone in `T`, at the relativistic `1/γ`
proper rate for a boosted twin (W36c); a quench–recollect
splitter then reads the aged pair's exchange fringe at the
erased `0.5` (W37e). And the exchange sign itself is a local
algebra, not an authored label: carrier hops through a shared
vertex anticommute on a canonical `ℤ₂` link-parity plane, so
aligned fermion pairs antibunch (`P_anti = 1.000`) where bosons
bunch (`P_bunch = 1.000`), a spin singlet bunches bosonically,
and an authored vison — or an enclosed `π` flux — transmutes
fermion to boson cleanly (W37a–d).

## §5 · Confronting the Real Bounds

The counterexample earns its keep by risking falsification. The
audit measures each channel on clean torus plane
waves (`k = (2π/D)·n`, two-exponential `ω` fits — *not* packet
centroids, which drag on their own envelopes),
then puts the result next to the published bound:

- **Dispersion vs. cavities and LHAASO.** Cryogenic optical
  cavities bound directional speed-of-light anisotropy
  (`|Δc_θ/c| ≲ 10⁻¹⁸`), and LHAASO's multi-TeV gamma-ray-burst
  arrival timing bounds energy-dependent light speed
  (`E_QG,2 ≳ 6.9×10¹¹ GeV`). The lattice's dispersion is exactly
  `(ka)²(¼ − Σk̂⁴)/24` — infrared-isotropic, with **no**
  linear-`k` Lorentz-violating term and massless `ω = k` to
  `10⁻⁶` — so only the quadratic tail reaches data: it implies
  lattice-spacing ceilings `a ≲ 10⁻¹⁵–10⁻¹⁶ m` (cavities) and
  `~10⁻²⁷ m` (LHAASO). **PASS.**
- **The `α²` law vs. Cassini.** Cassini's 2002 solar-conjunction
  radio delay measured `γ − 1 = (2.1 ± 2.3)×10⁻⁵`. Here
  `γ_PPN = 1` is forced by the handshake itself, with a checked
  residual of `O((∇α)²) ~ 10⁻³⁸` at solar-system gradients.
  **PASS at linear order.**
- **Erasure vs. Landauer calorimetry.** Trapped-ion and colloidal
  experiments find `~k_B·T·ln 2` per erased bit. The lattice
  matches the *topology* — erasure strictly proportional to the
  funded fraction — and since v5.4 carries a calibrated
  temperature: the Creutz microcanonical bath gives
  `T_demon = ⟨heat·W_QUANT + waveRem⟩` agreeing with the
  log-histogram `T_slope` and the equipartition `T_em = H_em/(2(N−1))`
  within a few percent with zero fitted parameters, and a live
  `WALL_DET` fired through `strict_thermo` tracks the Boltzmann
  factor `2^{−c}` at `E_res = c·T·ln2`, crossing `0.50` at the
  Landauer point (W36b). **Quantitative match on the demon
  law.**
- **Frame dragging vs. LAGEOS.** LAGEOS/LARES measure
  `~31 mas/yr` of `J/r³` nodal precession. The lattice's `β`
  sources through a deliberately *screened* Poisson kernel
  (`ℓ = 5` — unscreened `∇²` has no solution on a periodic box
  with net source), so the far field is Yukawa, not `J/r³`, and
  no `32³` box contains a far field at all. **Qualitative only —
  the honest seam.**

The honest seams stay in the main body rather than the footnotes:
the sourcing kernels are screened by construction, and no box
this size reaches the
`ka ~ 10⁻¹⁵` regime the bounds probe. The claim is about
*measured discrete laws*, and the two corrected first-draft
readings (superluminal `v_g0 = 1.198`, the `v_x < v_y < v_z`
axis split — both centroid artifacts) stay on the record.

## §6 · Architectural Generality — One Ledger, More Physics

The site budget is not tuned to electromagnetism plus gravity; the
same `384` bytes already carry, with bit-exact seals: quantized
flux on the compact phase lattice — a fractional `1.2`-flux
plaquette relaxes into a DeGrand–Toussaint monopole pair [W9c]; a
chiral non-Abelian gauge sector in which only the left-handed
halves of the wave couple — parity violation for free, `L`
bending while `R` stays dead straight [W13]; gauge links that
carry their own charge, so two orthogonal color seeds generate
the third — the non-Abelian self-interaction impossible in any
`U(1)` theory [W16]; a Higgs-like condensate that restores exact
gauge invariance and opens an emergent screening gap
`2·m_W = 1.218` per site [W15/W18]; and left-handed flavor mixing
at `48%` [W14], with fermion current backreacting on the gauge
field [W24]. These certify that the ledger scales to non-Abelian
structure — they do *not* claim a complete weak sector: Weinberg
mixing, hypercharge anomalies, and flavor generations are all
absent.

## §7 · What Remains Stipulated

The counterexample is bounded; the stipulated items are listed so
they can be falsified in turn:

- **Static stencil.** `α` and `β` are damped screened-Poisson
  fields on a fixed neighbourhood graph — there is no dynamical
  metric, no tensor gravitational wave, no `+`/`×` polarization.
  Radiating `φ`/`β` (or a per-axis link metric) is the first open
  Engine v5 wall.
- **Pair channel, narrowly scoped.** A funded Schwinger channel now
  tears real `+q/−q` pairs out of supercritical links (W32), and
  the return path is certified: overlapping `+q/−q` rest pairs
  convert their freed wave energy into symmetric back-to-back EM
  radiation — 99.99% conversion, flux asymmetry 0.034, net EM
  momentum 0.0027 of emitted energy, ledger bit-exact (W34). Each
  pair is still a bookkeeping-level injection onto two fixed
  species registers: no third flavor, no structure beyond the
  rest-mass quantum.
- **Bookkeeping, not amplitudes.** The entanglement records track
  spin and parity structure contractively; the Born rule enters
  only through the engineered `|ψ|²`-weighted click probabilities
  of the funded detectors.
- **Exchange-sector limits.** Exchange statistics are a
  two-body local collision readout — no `N`-body determinant, no
  continuum exchange integral. The last authored aging dial is
  retired: bath records age on the committed exchange ledger
  itself (`DESC_BATH_SH = 0`, the 4-corner `THERM_DH`
  accepted-move ledger — a `T = 300·W_QUANT` bath crosses the
  Bell bound at rest `S = 1.401` while the boosted twin survives
  `S = 2.169`, W36c/W37e); the debug dial remains compiled for
  harness probing only.
- **Lattice spacing unmeasured.** The `a ≲ 10⁻¹⁵–10⁻²⁷ m`
  ceilings of §5 bound the regulator, not the substrate.

## §8 · Reproducibility

```bash
node script/verify-weyl.mjs
```

runs the native `W0–W37` cert suite (gcc, ~35 min), the 12-leg
native↔WASM parity seal (`hash12 = 18057296516656669512` on both
sides), and a provenance gate that refuses to pass unless the
engine revision baked into the shipped WASM artifact equals
`git log -1 -- src/weyl.c` = `967ed74`. The live demo at
[planckfield.site/flux-demo](/flux-demo) runs the identical
artifact — its `quantum eraser` preset is §4's W31 chain with all
seven sensor modes exposed, and its `annihilation` preset is the
W34a rest-pair flash.

### Appendix A — certification manifest

| certs | surface sealed |
|---|---|
| W0–W2 | plumbing, chunk-skip parity, Maxwell/Dirac algebra, unified `c = 1.00` |
| W3–W9 | AB sweep, emergent cyclotron, boost + `1/γ`, Gauss + continuity, radiation, Rutherford, compact `U(1)` + monopoles |
| W10–W11 | local desc entanglement swap (4 herald sectors at Tsirelson), `1/γ` Bell crossing `1.940 ↔ 2.129` |
| W12–W19 | chiral `SU(2)_L` + `Q8` gauge, parity violation, flavor, Higgs restoration, dynamical YM, `m_W` gap, Gauss seals |
| W20–W24 | lapse mechanics, dial-free `γ_PPN = 1` bend + Shapiro, WEP, self-sourced wells + `α²` drift, `j_W` backreaction |
| W25–W28 | strict solvency + entropy, funded AB port clicks, in-situ comparators + `η = 0`, heat→collapse funding law |
| W29–W31 | `±β` frame dragging, flux-guided carriers + collision swap, branch-tag interferometry + Englert + delayed-choice eraser |
| W32 | Schwinger pair production — Lorentz-invariant `E_eff` tunneling, funded `+q/−q` injection, capacitor discharge |
| W33 | momentum conservation + detector recoil — relativistic `ρ_E` gravitation restores Newton's 3rd law at unequal μ, `DET_RECOIL` telescoping seal, neutral pair injection |
| W34 | funded pair annihilation — the EM→matter→EM cycle closes: rest-pair PET flash (`conv=1.000`, asym `0.034`, `4|Pem|/H_em=0.0027`), head-on vs. miss vs. same-q gating on 64³, 2,211-pair boil-off re-annihilation (99.2%), `resid = 0` |
| W35 | charge-selected bound orbit + radiative annihilation — `−q` electron winds ~183° at bounded `r`, neutral escapes on the tangent, `+q` holds standoff; `annih` converts ~49% of matched pair energy into `H_em` |
| W36 | Creutz microcanonical bath — `T_demon`/`T_slope`/`T_em` lock within a few percent, Boltzmann demon law + live `WALL_DET` Landauer crossing at `E_res = T·ln2`, `CHUNK_ON` bit-parity, and zero-dial thermal aging (`DESC_BATH_SH = 0`): `S` 2.828 cold → 1.401 rest → 2.169 boosted at `T = 300` |
| W37 | local ℤ₂ link parity + exchange statistics — 30/30 shared-port anticommutations, HOM `P_b = 1` / `P_a = 1` at both separations, Pauli/50-50/0.75/singlet splits, vison + π-flux transmutation, `WALL_WP` funding sweep + `THERM_ON` soak/quench/recollect erasure to `0.5`, `CHUNK_ON` bit-parity |
| parity ×12 | native↔WASM bit-seal of every sector, on one accumulated grid state |

### Appendix B — Implementation Rosetta Stone

Every physical concept in §§1–7 maps to committed code. This
table is the code-level reviewer's path back: physical term on
the left, the exact struct field, constant, or function in
`src/weyl.c` / `src/desc_clean.c` on the right.

| physics (this paper) | code (`weyl.c` / `desc_clean.c`) |
|---|---|
| **site record and fields** | |
| `384`-byte integer site record | `struct NodeState`, pinned by `_Static_assert(sizeof(NodeState) == 384)` |
| `L`/`R` chiral halves; species doublet | `psi[8]`, `psi1[8]` — `8 × int32` Q1.20 bispinors per species |
| mass dial `μ`; handshake frequency | `weyl_setmu`, `weyl_setmu_s`; chiral coin stride `∝ μ` |
| proper-time clock `⟨L†R⟩` | `coh` / `xi2` registers |
| antimatter mirror `C(ψ)` | charge conjugation — a zero-multiply involution on the bispinor |
| link phase, field momentum, source | `A[3]` (`int64`), `E[3]`, `J[3]` (`int32`); turn quantum `PHASE_P = 2^16` (`ANGRAD = 10430`/radian) |
| energy-momentum flux | `T0a` per-species flux on links |
| local rate of time `α` | `alpha`, `alphaC`, `alphaS`, `phiVel`; screened Poisson `GRAV_LAP2 = 25` (`ℓ = 5`) |
| drag bias `β` | `beta[3]`, `betaVel[3]` (ADM shift); sourcing ratio `G_BETA = 4·G_GRAV` |
| bilateral handshake `α_s·α_d` | link-hop consent product inside the tick kernels (retired dial: `weyl_lapse_ppn`) |
| chiral `SU(2)_L` + Higgs sector | quaternion links `W`, chromoelectric `EW`, site Higgs `H`, `PiH` |
| **ledgers and solvency** | |
| exchange quantum | `W_QUANT = 2^20` |
| sub-quantum banks | `waveRem`, `rhoDamp`, `jRem`, `heat`, `localTime` |
| solvency gate | `STRICT_THERMO` (`weyl_strict_thermo`) |
| refusal counters | `DET_STARVED`, `REFUSED_J`, `GRAV_STARVED` (`weyl_det_starved`, `weyl_refused_j`, `weyl_grav_starved`) |
| bank floor; ledger residual | `weyl_wave_remmin` (`= 0` under `STRICT_THERMO`; `> −W_QUANT` under `THERM_ON`); `resid_total` (`= 0`) |
| entropy channels | `WHEAT`, `ENT_COND`, `ENT_GRAV`, `ENT_DET`, `ENT_DESC` — summed by `weyl_entropy_get(5)` |
| Gauss identity | `Σ rhoDamp[0] = 2·WHEAT`; `gauss_err = 0` site-by-site |
| mint invariant | `weyl_wave_mints = 0` (gated) |
| **instruments and the measurement chain** | |
| instrument bitmask | `wall`: `WALL_DET` (`0x01` absorbing detector), `WALL_WP` (`0x10` non-absorbing which-path sensor), `WALL_CLK_*`, `WALL_TX_DIRAC` |
| click config; click count | `weyl_det_cfg(q_res, q_trig, dead)`; `weyl_det_clicks(x,y,z)`, `weyl_det_latched()` |
| funded fraction of a latch | `def/E_res` — kick angle `ang = def·64/E_res` |
| entanglement records | `desc_clean.c`: `DCRec`, `dc_pack`/`dc_unpack`, `dc_commit_z`, `dc_birth_tag`, `dc_norm2` |
| local record gates | `dc_cnot`, `dc_hadamard`, `dc_kick_nbr` (bath kick at seed) |
| mobile branch carriers | `WDC[]`, `WDC_SITE`, `WDC_SIB`, `WDC_PATH[]`, `WDC_PATH_EV[]`, `WDC_PHASE`, `WDC_KICK`; driver `weyl_desc_mobile`, split `weyl_desc_split` |
| collapse propagation | `WDC_KICK += ev + ang`; recombination keeps `argmax(WDC_KICK)` |
| merge readouts | `weyl_desc_merges`, `weyl_desc_vis`, `weyl_desc_port`, `weyl_desc_dist2`, `weyl_desc_overlap`, `weyl_desc_overlap_cond` |
| ℤ₂ link-parity plane | `Z2L[]`, `z2_link_flip`, `weyl_z2_flip`/`weyl_z2_get`, `z2_hop_parity` (v5.5) |
| exchange ledger | `WDC_STAT`, `WDC_Z2`, `WDC_EX_BUNCH`/`WDC_EX_ANTI`, `weyl_exch_events`, `weyl_exch_z2_flips` (v5.5) |
| bath-exchange aging | `THERM_DH[]` gate `THERM_ON && !DESC_BATH_SH` → `dc_kick_nbr(WDC/WDC_PATH)` (v5.5) |
| WASM-side ancilla ops | `weyl_desc_path_gate` (mint/cnot/hadamard/kick) |
| pair annihilation return path | `weyl_annih`, `annih_phase`, `apply_eloop`; counters `weyl_annih_events`, `weyl_annih_blocked`, `weyl_annih_em` |
| warm-bath record aging | `weyl_decoh_clock` — authored dial, superseded by thermal `THERM_DH` aging at `DESC_BATH_SH = 0` (§7, W36c) |
| microcanonical bath | `weyl_therm_on`, `therm_phase` (linear `NSITES` scan, pure `schw_hash32` proposals, signed purse); counters `weyl_therm_acc`, `weyl_therm_rej`, `weyl_demon_mean`, `weyl_waverem_get` (v5.4) |
| **harnesses and provenance** | |
| native cert suite | `src/test_weyl.c` (W0–W37) |
| parity harness | `script/weyl/parity.{c,mjs}`; `hash12 = 18057296516656669512` |
| one-command gate | `script/verify-weyl.mjs` |
| baked revision | `weyl_gitrev = 967ed74`, baked into `docs/public/wasm/flux/flux.js` (`createFlux`) |
| live instrument | `docs/.vitepress/flux/` → `planckfield.site/flux-demo` |

---

*Engine:* `src/weyl.c` + `src/desc_clean.c` (float-free, no
external deps). *Certs:* `src/test_weyl.c`. *Parity:*
`script/weyl/parity.{c,mjs}`. *Provenance:* `weyl_gitrev` =
`967ed74`. *Interactive:* `docs/.vitepress/flux/`.
