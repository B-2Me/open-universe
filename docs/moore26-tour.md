---
title: The Substrate So Far — A Plain-Language Tour
audio: /audio/moore26-tour.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Substrate So Far — A Plain-Language Tour

::: info Engine era: `moore26` measured record (Engine v1, frozen at `c3344a6`)
Six closed campaigns, archived. The live engine is `weyl` v5.4 —
its plain-language tour is [weyl Tour](/weyl-tour) and its
measured record is [weyl Findings](/weyl-findings).
:::

*This is the main Moore26 findings page — the same measured record
as the [technical findings sheet](/interference/archive/moore26-findings)
(register names, hex dials, event counters) and the
[Constants catalog](moore26-constants) (the exact numbers), written
in plain language. It walks all six measurement campaigns in order,
then gives an honest accounting of where the substrate matches
nature, where it doesn't, and what's next. Companion to
[Substrate](moore26-substrate) (the formal abstract). For the
narrative version of this record, see the three-part essay
[From Theory to Wind Tunnel](/interference/essays/theory-to-wind-tunnel-1).
**Engine era:** this is the Engine v1 record — several walls it
documents have since fallen in `bravais3` and `weyl` v5.4; the live
record is the [Field Guide](/field-guide) and [weyl
Tour](/weyl-tour).*

## What this thing actually is

Imagine a vast three-dimensional checkerboard. Every cell is a
ledger — a small set of integer registers, each of finite size.
There are no particles flying through an empty arena and no
equations being solved. Each tick, every cell looks only at its 26
nearest neighbors and runs a handful of local rules: hand off some
mass, absorb a packet, record some wear, refuse a write that won't
fit. Nothing can see farther than one cell. Nothing acts at a
distance. Everything that happens anywhere is the sum of those
local transactions — that is the entire machine.

The checkerboard is two interleaved lattices:

- **Odd-parity cells** hold *persisting ledger state*: mass,
  charge, winding, heat, age, pressure history. Matter lives here.
- **Even-parity cells** are the *medium*: the exchange desks every
  transaction clears through, plus the field registers (`flux`,
  `fluxV`) that store polarization and elastic strain. Force,
  in this substrate, is what the medium's registers do back.

Two slogans carry the ontology:

- **"Energy is not what a thing has — it's what the ledger can't
  lose."** There is no energy variable. Conservation is not a
  constraint we check afterward; it is the mechanical fact that
  every debit has a matching credit, so the books always close.
- **"The substrate's grain is history, not geometry."** The
  registers are mostly *records*: winding is transit history,
  creep is failed-pressure history, `bondTick` is a birthday.
  A cell's present is the residue of its transactions.

## The one rule underneath everything

Every register is finite — a page can only hold so much. The
rule that organized this whole campaign:

> **A register that cannot accept a write refuses it, and the
> refused value stays real.**

Clamping was, at one point, what the code did when a destination
was full — and clamping silently *deletes* the excess. The audit
found five places that quietly destroyed ledger value this way
(charge relocation, charge-flight minting, the bond handshake, the
heat pump, and the mass tear — the last one ate ~18,000 mass in a
single compression run). Each is now converted to *back-pressure*:
the transaction pays only what fits and the remainder stays with
the source. In this substrate a clamp is not an error to hide —
it is the beginning of a physical law: *full things push back*.

## The cast, in plain terms

| register | what it is | plain meaning |
|---|---|---|
| `mass` | bound structure | how much of the cell is bound ledger state |
| `winding` | committed circulation | the record of transits — both structure and rail |
| `momentum` | directional press | which way the cell is pushing |
| `heat` | disorder | the local temperature — where refused/lost work lands |
| `charge` | signed record | +q/−q bookkeeping, moves with its body |
| `flux`/`fluxV` | field state | the medium's polarization and stored elastic strain |
| `creep` | failure count | pushed-and-failed history — pressure that didn't win |
| `bondTick`/`workAge` | birthdays | how old the structure is — stratigraphy |

## Campaign 1 — transport foundations & thermal mechanics

*The first campaign established the machine itself: packet transport,
pair production and annihilation, the knot regime (the nucleon
candidate), the clock/history stack, radiation, and a conservation
audit sealed to ~0.1%.
([technical record](/interference/archive/moore26-findings-legacy))
Its headline findings in plain terms:*

### 1. Heat had bookkeeping but no physics

Heat already had a complete lifecycle: minted by irreversibility
(denied transactions, packet decay, annihilation burns), drained
locally at a fixed tithe, radiated back as packets, and pumped
into charge by a heat engine. But it could not *move*. Two cells
— one burning, one frozen — never equilibrated. A cell that
couldn't shed heat to neighbors could only saturate.

**Fix**: conduction — every pair of neighbors swaps a fraction
`(ha−hb)>>shift` of their heat difference once per tick. The
transfers are antisymmetric by construction, so heat is conserved
*exactly*, even under parallel threads.

**Measured**: thermal diffusivity `D = 9.3·2^−shift cells²/tick`,
halving cleanly per shift step; the spread `σ²(t)` grows strictly
linear — a textbook diffusion law, emergent. Every unit the grid
lost matched the drain counter to <0.01%: *transport and entropy
export are now separately measurable channels.*

### 2. The engine that shouldn't work — and the Carnot fix

The heat pump converted heat → charge at 1:1, up to a rate cap.
The falsification test: one uniform-temperature bath. A Carnot
engine needs a gradient; ours converted heat to work
*isothermally* — a perpetual-motion machine of the second kind.

The structural flaw: it *deleted* the heat it spent. In nature an
engine cannot destroy heat — it must reject it, colder, and that
forced rejection is exactly where `1 − Tc/Th` comes from.

**Fix** (`qPumpCarnot`): for each unit of work `w`, the pump must
reject `r` heat onto its cold-side partner such that
`η = w/(w+r) = 1 − hc/hp` — computed from the *locally read*
temperature registers. Not a cap on top of physics; the
rejection rule itself generates the bound.

**Measured**: strict isothermal bath → `ev61=0, ev65=0` for 120
ticks — the demon is dead. Pinned gradient → work at bounded η
tracking the local Carnot ratio (4.1% measured vs 3.8% bound).
The beautiful part: rejected heat piles onto the cold cell until
`hc ≥ hp` and the engine *stalls*, waits for conduction to clear
the sink, fires again. A real engine fighting a warming cold
reservoir — the second law working in real time.

### 3. Gravity is routing, not radiation

Does heavier mass emit more packets? Tracing the actual paths:
- **Thermal re-emission** is mass-blind — pure heat physics.
- **Mass-driven launch** is proportional but conditional — needs
  a winding asymmetry and a bare trailing edge; it's propulsion,
  not gravitation.
- **Gravity in the engine** is a *routing field*: heavy cells
  write field toward themselves, ambient flow bends toward them.
  Mass doesn't radiate more — it recruits more of what flows past.

The prototype that *did* get built (`qGravRad`): evaporation drive
scaled by the local mass gradient — the well's local slope.
**Measured**: a blob's interior was immune exactly while the skin
bled — corner > face > core, a clean surface-exposure ordering.
And a lone emitter self-quenched: its own exhaust congested the
unwound vent — radiation stalls by back-pressure. Emergent, not
authored.

### 4. The equation of state — holding is free, compressing costs

- **Holding** 64,800 mass in one cell: completely inert for 200
  ticks. Localization costs nothing once achieved.
- **Compressing** two full-density blocks in a sustained vice:
  ~50 heat/tick rattled at the interface — *magnitude-blind*
  (identical at 4× kick strength). The blocks never merge; the
  work dissipates as rattle heat.
- **Sweeping initial density** gave the EOS shape: mergeable
  blocks compress to a hard exclusion equilibrium (~92% page
  density) then lock — compression is nearly free until the page
  limit looms, then effectively infinite. A wall, not a curve.
  Nature's degeneracy pressure diverges *gradually* (P ∝ ρ^5/3);
  ours was binary — the honest gap.

### 5. The spring — elastic degeneracy pressure

The piston probe exposed *ghost momentum*: the relay paid the
destination the **entire** momentum vector even when the mass was
refused — a saturated wall inherited every kick and walked off on
it. Charge and proper-time hand off the moved fraction `k/m`;
momentum alone went all-or-nothing (deliberately — fractional
bleed deadlocked walkers, so the default stays untouched).

**Fix** (`qPackPress`, off by default): momentum hands off
proportionally too, and the refused share splits — part banks on
the shared conduit's strain register as counter-strain (the field
pushes back — elastic), the rest stays with the carrier
(retained back-pressure). Every unit of impulse is accounted:
destination + field + source, with the strain register's own
capacity throttling the bank.

**Measured** (pusher vs committed wall): `pp=0` → the pusher
dissolves through the wall entirely. `pp=8` → ~100K strain
banked, partial recoil. `pp=15` → ~200K banked, wall holds, and
on release **the pusher rebounded 21.6 → ~8 cells** while the
field spent its banked strain back down to ~4K. Monotone in the
knob — a real elastic coefficient. Mass conserved exactly in all
arms.

**Fixture lesson that became physics**: the mass⇄winding
capacitor means a cell holding *both* mass and winding can
convert one into the other — a real exchange that reads exactly
like a leak in a mass-only audit. The exchange is now a true
two-way equilibrium: evaluated over the bound neighborhood and
driven at a deficit-proportional rate (capgate=2), a mass-rich
composite invests into binding structure until the ratio closes
(~76% of rest mass → bonds, r→4.12, then silence) — the
substrate's mass-defect mechanism, measured. Winding still only
*persists* as structure on the odd lattice — even cells unwind
it into radiation — so the conversion is parity-gated: the
sublattice separation isn't bookkeeping pedantry, it's what
decides whether a minted bond is structure or a photon.

## Campaign 2 — chirality, discrete symmetries & the Bell corridor

*([technical record](/interference/archive/moore26-findings-chirality-bell))*

The second campaign asked whether the substrate's discrete world
carries the same symmetry structure nature does — parity violation,
charge conjugation, and whether two cells can correlate the way
entangled quantum pairs do.

- **The annihilation rule is maximally parity-violating.** When
  particle and antiparticle merge, the burn channels distinguish
  mirror images exactly the way the weak force does: mirror-flipped
  setups give mirror-flipped outcomes, charge-conjugated setups
  likewise, and the combined CP mirror is preserved. The substrate's
  symmetry table matches nature's five entries.
- **A classical wire hiding in the Bell test.** Early Bell-style
  measurements on remnant conduits looked tempting but audited down
  to a perfectly classical bulk wire — the apparent correlation was
  shared history, not entanglement. The 't Hooft shared-past
  loophole was then closed *inside the engine*: an internal-switch
  variant confirmed there is no hidden channel for the conspiracy
  to travel through.
- **A side-channel record that does correlate.** The widened
  descriptor register (`desc[]`) can carry a two-qubit payload along
  lattice paths whose winding gives it real holonomy: a
  path-authored singlet reaches the Tsirelson bound `S = 2.8281`,
  and the correlation survives heralded swapping and reversible
  erasure. It works because the payload is an authored operator
  record riding the lattice — not because bare cell registers
  entangle. That distinction is the honest ceiling (see the walls,
  below).
- **The clock is an odometer of work, not a metronome.** Uniform
  drift is free; only hops against resistance tax a cell's internal
  clock — dilation lives in the forward gradient, and a moving
  "object" is really a wave of advancing transactions, not a rigid
  thing.
- **The equation-of-state surprise:** free mass has no density
  lever at all, but a *committed handed core* is genuinely
  self-bound — the first emergent bound state, held by its own
  winding rather than a wall.

## Campaign 3 — mass spectrum, form factors & the live vacuum

*([technical record](/interference/archive/moore26-findings-scattering-spin))*

The third campaign turned the instruments outward: weigh the
bound-state spectrum, shoot at a composite, and ask whether empty
space itself can carry a wave.

- **Mass is not rest energy here.** Auditing inertial mass against
  stored energy found a genuine `m_inert ≠ E_rest` spectrum —
  moving structure costs differently than it stores, the substrate's
  honest answer to mass defects.
- **The elastic channel is empty — honestly measured.** Shooting
  single probes at a 1-fm composite found only a forward spike: no
  diffractive ring structure in the discrete-packet channel. The
  angular structure lives in the wave sector instead, where the
  same knot shows a textbook forward shadow cone plus dielectric
  halo lensing.
- **Empty space became a medium.** `qVacWave` inverts the old
  assumption that vacuum is inert: bare cells now carry a living
  wave field that propagates at a measured `0.68` cells/tick,
  refracts through committed winding as a lossless `n → √2`
  dielectric, produces double-slit fringes matching the predicted
  spacing, bends through a prism at the measured Snell angle, and
  carries a 3D Faraday-style radio signal across 16 cells of truly
  empty space.
- **Collisions at ~0.9c.** Two composites fired head-on either fuse
  (98–100% of mass lands mid-band with a small ejecta fragment) or
  — when built on conjugate parity cores — jam like colliding
  hard spheres or annihilate almost entirely into heat. Composite
  Pauli exclusion is real and energy-robust.
- **A signed, static `1/r²` field.** The `elec` register gives an
  unscreened inverse-square electrostatic field with Newton's
  third law to under a percent and sign-separated Rutherford
  deflection — but any *moving* charge surfs its own lagging field
  hill in a runaway self-boost. Statics landed; dynamics are the
  open gap.
- **A hyperfine-like force between bound pairs.** Two descriptor-
  carrying cells exchange a force set by their relative spin
  alignment — anti-aligned pairs attract three times harder than
  aligned pairs repel, and the mass difference escapes as real
  photons. The substrate's Δ→N+γ splitting, measured end-to-end.

## Campaign 4 — widened descriptors & entanglement-active contact

*([technical record](/interference/archive/moore26-findings-desc-contact))*

A focused upgrade: the side-channel record grew from 32 to 256
bytes, its rotation algebra became total on all 48 frame
transformations, and two new dials turned the record from passive
cargo into live physics.

- **Contact interactions read the record.** With `qDescForce` on,
  the force between a bound pair is computed from a local
  Heisenberg-style contraction of the two descriptors: triplet
  repels, singlet attracts three times harder, and the emitted
  photons escape losslessly — `184` exported, exactly 100% of the
  paving-toll ceiling, books closed bit-exact.
- **Density drives decoherence.** With `qDescDecoh` on, material
  surroundings kick the record like a bath: a singlet parked in
  true vacuum stays pristine, a shared bath leaves it protected
  in an exact decoherence-free subspace, and a one-sided slab
  either rotates it onto the product-state floor or depolarizes
  it entirely. The substrate's first native decoherence model.
  *(The shared-bath DFS is now measured, not just algebraic:
  `desc-cliff --arm=dfs` on the true `|Ψ−⟩` three-block singlet
  holds `S = 2.80–2.82` flat through `N = 6` shared kicks where an
  independent-mode bath would decay to `1.98` — `(Z_A+Z_B)|Ψ−⟩ = 0`
  is exact under same-`etag` kicks. An earlier `desc-cliff` dfs run
  that reported "no protection" (`S = 1.35`) was a harness bug: it
  minted `|Φ+⟩` — super-decohering under a shared Z bath — with an
  empty Y block and a pre-dwell analyzer rotation, all three of
  which independently break the DFS.)*

## Campaign 5 — the two carriers learn to couple

*([technical record](/interference/archive/moore26-findings) ·
[constants](/moore26-constants) ·
[raw results](https://github.com/B-2Me/open-universe/tree/main/results/m26run))*

Every result above kept the substrate's two radiation channels
strictly separate: continuous waves living in the field registers,
discrete quanta flying through their own packet registers, at
different speeds, touching only through occupancy. Nature's photon
is one thing that both interferes and clicks. The fifth campaign
coupled them — carefully, under the same exact ledger.

- **One speed, one book.** The wave now runs two sub-steps per
  tick, bringing its front speed up to the packet's hop rate, and
  every wave-energy change — rounding losses, boundary damping,
  thermal kicks — is booked at a million-fold resolution
  (2²⁰ wave-energy units per ledger unit) into a per-site remainder
  bank that can only ever pay *into* heat. Total energy: bit-exact,
  zero residual, every tick.
- **Single clicks that settle honestly.** A lone quantum with a
  funded wave wake still clicks exactly once on a two-arm detector
  — zero coincidences ever. If the packet arrives slightly under
  the detector's resonant line because part of its energy went
  into the wake, an on-shell settlement draws the difference from
  the local ambient bath. In a warm vacuum it settles cleanly; the
  identical shot in a cold, empty vacuum starves outright. A
  conserving wave-particle model needs a non-empty ambient floor —
  measured, not assumed.
- **Refraction that carries a quantum.** Steered by the wave's
  energy flux, single packets bend through a transparent `n = √2`
  wedge: `+2.72 ± 0.68` cells under pure flux steering
  (~15° ± 3.6°) and `+1.67 ± 0.65` under intensity weighting
  (~9.5° ± 3.6°), bracketing the exact 12.7° Snell target. The
  unsteered control shifts by exactly zero.
- **Interference one click at a time.** Shot by shot, steered
  quanta land in real fringe bands — a sharp dark minimum between
  two bright peaks at 70% visibility — while never producing more
  than one click per shot. A divider wall between the slits fills
  the dark band threefold and collapses the contrast. And closing
  the slit the packet *didn't* travel through — same launch, same
  open slit — measurably changes where it lands: the empty slit's
  wave still shapes the flight. The honest ceiling: guided packets
  never cross the central null into the far fringe band — they
  follow the wave's streamlines like tracers, which is the
  pilot-wave picture's signature, not the full Born rule's.
- **A knot that absorbs rather than rings.** Against an empty-space
  control, the composite knot measurably captures guided packets
  (24–83% survival depending on aim) and redistributes the
  survivors around its shadow edge — but still shows no far-field
  elastic ring pattern in the packet channel.
- **Two beams cross almost cleanly.** Matched dual-beam flights
  lose nothing to each other — survival matches two independent
  beams within a few percent — so the three-dimensional wave wake
  leaves crosstalk bounded near zero.
- **Heat washes the fringes.** Raising the ambient thermal noise
  against the same wave drive erodes survival monotonically and,
  at the strongest tested noise, flattens the fringe pattern to
  uniform.

## Campaign 6 — real electromagnetic fields

*([technical record](/interference/archive/moore26-findings) ·
[constants](/moore26-constants))*

Until now "electromagnetism" in the substrate meant a signed
electric field with a measured 1/r² law and three uncoupled
scalar waves — no magnetic side, no radiation. The sixth
campaign laid an actual Maxwell lattice on the engine: electric
field on the edges of each cell, magnetic field on its faces,
updating by the same curl rules nature uses, twice per tick —
with the same million-fold exact energy book as everything else.

- **A book that stays sealed with charge flying around.** The
  ambient bath constantly sheds, transports, and lands charge
  quanta — every one of those motions now deposits the matching
  current into the field the instant it happens, and every
  charge mint carries its own field with it (a symmetric pair of
  "Dirac string" rays, so a newborn charge doesn't kick itself).
  Result: energy conserved *and* Gauss's law satisfied, both
  bit-exact, for 200 ticks — even while a charged carrier flies
  out through the boundary of the box.
- **A real antenna.** Driving a current back and forth launches
  an outward-flowing wave with the dipole's characteristic
  doughnut pattern: strong at the equator, a clean null at the
  pole (`7.5%`), polarized along the drive axis — measured in
  the Poynting flux, the same observable a radio engineer would
  use.
- **Charges push each other the right way.** Same-sign probes
  are pushed away, opposite-sign probes toward the source —
  six for six — and a charged carrier in a magnetic field
  curves, with the trajectory flipping exactly when either the
  charge or the field is reversed. A neutral carrier flies
  straight.
- **Stage 2 — the runaway, decoded.** A second audit found the
  `|q| ≥ 8` self-acceleration is mostly fixable machinery, not
  an irreducible mystery: a kick credited to the wrong ledger
  counter (fixed — Campaign 5 re-verified clean), a force that
  read the site the carrier had just left instead of the one it
  landed on (fixed), and a thermal bath boiling the newborn
  field's settling energy into noise (fixed in the harness).
  What remains is real physics: the classical self-radius
  `r₀ ∝ q²/(m·2^push)` — the radius where a charge's field
  energy rivals its rest mass. Weakening the kick
  (`push_sh = 10`) shrinks `r₀` below one cell and `q = 8`
  goes fully stable, exactly where the scaling says it should —
  and `push_sh = 12` bounds `q = 16` as cleanly. Two octaves
  of `q²` scaling, both predicted and confirmed: the runaway is
  now a measured threshold, not an open mystery.
- **A free bonus: surfing the wave.** Pointing the packet
  steering dial at the field's Poynting vector — the direction
  energy actually flows — makes a quantum riding the dipole's
  wavetrain visibly bend its path along the energy current
  (13 steering events, lateral drift cut from 17 cells to 6).
- **Stage 3 — the electromagnetic double slit.** The real test
  of the new field: does true `S = E×B` steering reproduce what
  Campaign 5's scalar wave did at the slits? The field itself
  answers first — two coherent current dipoles driven where the
  slits would be paint a genuine interference pattern *in the
  energy flow*: bright forward-flux bands where the two waves
  add, dark bands where they cancel, and a transverse component
  that funnels toward every maximum. Then the packet answers:
  launch a quantum into that field and it lands on the central
  bright band — 129 of 200 shots in a tight unimodal cluster
  (σ ≈ 1.5 cells) exactly on the `S` maximum, versus the
  unsteered ballistic line at a dark band eight cells off. The
  single-source control proves it's interference: one dipole
  alone only pushes quanta *away* from its axis (62% lost,
  diffuse landings) — it takes the second source's interference
  to *capture*. Against the apples-to-apples post-slit *scalar*
  baseline (`slits-gap --lx=12 --delay=6`: `72%` of clicks in
  the central ridge), the `E×B` arm is measurably tighter —
  `94%` of clicks inside `y∈[14,18]`, `73%` within one cell of
  center. The steering-rate sweep (`0x27f / 0x2bf / 0x2ff` →
  `31 / 38 / 39` of 60 clicks converging on `y=16`) confirms a
  smooth focusing curve — the earlier all-lost run was starved
  paving-toll arrivals, not a steering failure. The
  electromagnetic prism has since closed: `qDielectric` gives
  edges touching bound charge a real permittivity
  (`eps = 1 + (|q0|+|q1|)>>N`, implicit in the Ampère update —
  the lagged `J_p ∝ dE` deposit diverged, and massed free
  carriers run away as a collisionless plasma). A dipole-row
  wedge (`|q| = 64` on odd cells, `arctan(1/2) = 26.565°` exit
  face) now deflects the driven `Ez` beam `+5.6` cells at
  `eps = 2` and `+10` at `eps = 3` (Snell predicts `+4.5` and
  `+9.0` — the `H = 32` run's `+3` was torus wraparound,
  resolved at `H = 64`), and at `eps = 5` shows *no* refracted
  beam at all — total internal reflection, `sin(θ_t) = 1.000`
  dead-on the face angle (`em-dielectric.mjs --arm=wedge`).
  Uncharged mass is a bit-identical control — the wave only
  feels charge. The books close too: the conserved invariant
  `H_diel = Σ(2εE² + 2B² − B·curlE)` is booked through one
  shared `mx_eps` expression (Ampère, dH ledger, `H_get`, and
  the J/mint strings), and an undriven pulse ringing 200 ticks
  through the charged slab holds `resid == 0` bit-exact.

## Pre-Campaign-7 — the baseline, pinned down

Before the next campaign touches how composites move and bind,
three harnesses froze a calibration record against the
Campaign-6 engine — each one self-asserting (writes a JSON of
gates, exits nonzero on failure) and each shipped with a
planted-fault control that must fail on exactly the gate it
targets. All four faults trip correctly; every baseline
failure below is a real engine finding, not a script bug.

**Dispersion.** On a 64³ torus, both wave sectors were asked
the same question: how fast does a wave of wavevector `k`
actually travel, along three different lattice directions?
The scalar waveguide carrier runs at `c0 = 1.4142` — the
predicted `√2` hop speed — and slows with `k` by almost
exactly the analytic FCC stencil factors (`−1/24`, `−1/16`,
`−5/72` along `[001]/[110]/[111]`, all within 10%). The Yee
`E`/`B` sector runs at `c0 = 0.9998` with the *mirror-image*
anisotropy — fastest along `[111]`, slowest along `[001]` —
exactly the Yee-stencil prediction. Circular polarization is
exactly degenerate: a travelling `+k` seed (E plus its
`k̂×E` magnetic partner, launched on a torus-periodic
carrier) returns the identical forward-branch frequency for
both handednesses on all three rays — no birefringence.
(The first version of that test was vacuous: a
non-torus-periodic phase on `[110]`/`[111]`, a sign-broken
two-phasor least-squares, and no divergence gate meant the
fit read the same standing-wave residue for both `h` and
called it a match.)
There is no linear-in-`k` speed shift — the small residual
terms that remain change sign from ray to ray and shrink at
low `k`, which is the fingerprint of fitting noise, not of
Lorentz violation. And on the long baseline the Maxwell wave
keeps its promise: a pulse stretched across a 4096-cell
corridor (`409.6 fm`) travels at `0.999885c` — one
hundredth of a percent off.

That corridor run surfaced a real engine limit: the scalar
wave sector has a *quantization floor*. Its field update only
moves when the local curvature exceeds `8` integer units, so
any wave longer than roughly 240 cells (24 fm) — 800 cells
even at the absolute int16 amplitude ceiling — simply
freezes. The waveguide physically cannot carry the
409.6-fm mode; the Maxwell sector can. That's now a recorded
boundary of what the engine can reach, not a bug to fix for
this campaign.

**Cherenkov.** A charged carrier driven to `v = 1.414` —
faster than its own light cone at `c_EM = 1.0` — leaves an
unmistakable conical wake: the far-field energy behind it
outweighs the field ahead by **2.7×** (the `17×` first
reported was inflated — the wake split didn't wrap around
the torus seam and dumped near-field into "behind"). Total
emitted energy beats the subluminal control by 1.86× — real
Cherenkov excess, though under the 2× gate because the
control arm sits just 6% below *its* light speed and
radiates nearly as much. Two honest negatives: the
back-reaction never fires — the new `ev93` total-impulse
counter confirms the Lorentz push deposits nothing anywhere
(the old `dP3 = +1` at `p3 = 400` was a real bug, now
fixed: unclamped `vel = 2.0c` in `q(v×B)` pushed `Fe+Fb`
just over the `2^push_sh` deposit threshold while each
component alone stayed under — `ev91 = ev92 = 0` hid a
nonzero `ka`; `|vel|` is now saturated at the `√2` lattice
ceiling), and a neutral carrier obeys the free-flight law
`v = √2·min(1, p3/200)` exactly — mechanics confirmed,
recoil absent.

**String breaking & melting.** A saturated flux tube snaps
if and only if it is at least 12 cells long — the same
threshold at three different saturation gauges, so the break
is *structural* (the Phase-7 head detector) rather than
energetic. Each break's energy books exactly
(`2·endMass + 128 = drain`) — and since the conservation
sprint, `resid = 0` on every arm, including the once-leaky
`L = 13` odd-length fracture. Heating the tube doesn't melt
it the way hot matter should: a uniform heat bath first
erodes the winding, then *inverts* and starts investing
winding back in past `T0 ≈ 1024`. The one reported crossing
(`T_melt ≈ 1093`, Planck-bath arm) turned out to be a
harness artifact — the bulk winding probe counted all 26
channels, and bath-invested winding on unrelated channels
fake-crossed the threshold. Measured properly (tube
channels only), the core erodes to 25% at `T0 = 4096` but
never melts in 200 ticks.

Score: `76/76`, `131/135`, `92/92` gates green — disp-aniso-3d
is now fully clean (spec-robust `a1` null test, frozen-floor
corridor gate, `divB`-preservation checks), string-break
passes everything including `resid = 0` on the open
Planck-bath arm, and every remaining cherenkov failure is one
of the documented findings above. The
baseline is now strict enough that if Campaign 7 moves any of
these numbers, the harnesses will say so.

## Emergent vs authored — the honesty table

Everything the substrate does falls into three categories, and
the project lives or dies on keeping them sorted:

| kind | examples | status |
|---|---|---|
| **Emergent** — fell out of the rules, had to be measured not assumed | c = 1 hop/tick; diffusion's linear σ²(t); Carnot bound from the rejection rule; exclusion equilibrium ~92% density; corner>face>core radiation; self-quench by exhaust congestion; anisotropy-free deflection | **real results** |
| **Measured substrate constants** — properties of this medium | diffusivity 9.3·2^-shift; compression rattle ~50 heat/t; knot 47:161 mass:bond ratio; stall-fatigue laws | real, but native units only |
| **Authored** — knobs we chose, default off | conduction, Carnot pump, pack-press, grav-rad, heat pump, wall catch | declared mechanism, not discovery |

The discipline: an authored coupling is never reported as a
discovery, and an emergent behavior is never claimed without the
control arm showing it's real (pp=0 dissolving wall vs pp=15
rebounding — same fixture, one knob).

## Considered but untried — and whether still relevant

| idea | status | still worth it? |
|---|---|---|
| **Emission-law measurement** — run the thermal re-emitter over a sweep of `h` and record power-vs-h and the packet-nu spectrum | **Done** — `thermal-spectrum.mjs`; `spectral-forget.mjs` measured a log-linear ν envelope identical to ~0.1% across 3 input spectra | The emitted envelope is measured — the open piece is a T⁴-style power law from mint statistics (see Planck grounding row). |
| **Planck/Stefan-Boltzmann grounding** — does any T⁴-like law or ν³/(e^{ν/T}−1) spectrum emerge? | Partially built — `qVacSpec` bits 4/5 add the `(1+n)` bunching factor and the ν² mode-density factor (3 independent walks); `cavity-bunch.mjs` measured a 4× self-organized condensate | The spectral pieces now exist as authored arms; the open question is whether the *envelope* lands Planck-shaped. At 0.1fm/node the relevant temperatures are GeV-scale — quark-gluon territory — a defensible regime, but the spectrum must be measured, not asserted. |
| **Entropy audit** — running ledger of total entropy production (drain + conduction irreversibility), verify ≥0 every tick | Not built | **Yes — cheap and deep.** Would promote the second law from "enforced at the pump" to "measured invariant of the whole tick". |
| **Unpinned engine round-trip** — finite hot block, Joule return, drain tithe per cycle: real closed-loop efficiency | Not built | Yes — the pinned-bath runs bleed ~250K/tick sideways through raw stencil conduction (no insulation exists). A closed loop measures round-trip η honestly. |
| **Thermal insulation fixture** — a cell type or flag that refuses heat transfer | Not built | Useful plumbing for all the above: the bath leak is currently bigger than the engine's draw. |
| **Melting** — heat above a threshold damages winding/mass | Considered, not tried | The phase-transition version of the heat clamp; relevant if any scenario approaches 65535 heat. Conduction already made saturation rare. |
| **Degeneracy EOS curve P(ρ)** — banked strain vs compression depth | **Done** — `eos-sweep` / `eos-well` / `eos-wall` ran the compression sweep (eos-wall arm series) | Measured; the curve's functional form is in the record. |
| **Hawking-style spectrum** — emitted-packet energies vs surface gravity (qGravRad) | Radiation exists; spectrum unmeasured | Same order of business: measure the spectrum before naming it. |
| **1/r² force law** — charge-kick or gravity-routing strength vs distance | **Done (free-space arm)** — `elec` verified an unscreened `1/r²` static law + Newton-III + Rutherford deflection (conducted Coulomb and `qWellMode` eikonal wells were the earlier channels); `qMaxwell` adds the curl-coupled `E`/`B` sector with dipole radiation | The *law* is landed — `E·r_eff² ≈ Q/4π` to ~2% (0.2% at `r_eff=11`), and the self-force threshold closed: `q ≤ 8` stable at `push_sh = 10`, `q = 16` at `push_sh = 12`. |
| **Relay-level degeneracy hook** — density-dependent refusal inside the mass relay itself | Attempted twice, reverted twice | Superseded by qPackPress — the strain-bank route works and is better physics. Closed, unless the EOS curve demands more. |

## What could this predict, if the mechanics are right?

Within the substrate, the laws already make falsifiable
predictions — and they've been tested that way:

- `D = 9.3·2^−shift` — a definite scaling, verified at four
  shifts.
- Isothermal pump → exactly zero work (verified — demon dead).
- Recoil ∝ banked strain, monotone in `pp` (verified 0/8/15).
- Exclusion equilibrium ~92% of page density (measured at two
  densities).
- `ev65/(ev61+ev65) = Tc/Th` — internal consistency check any
  run can audit.

For nature, the honest claim is *structural*, not numerical: the
substrate says that if a ledger is local and finite, you should
expect back-pressure everywhere, entropy that must be rejected
somewhere, a surface that radiates and an interior that doesn't,
and compression that stores before it dissipates. Those are the
shapes nature also has — which is either meaningful or a shared
consequence of locality + conservation + finite registers. The
experiment program exists to find out which.

## How far is it from known measurement?

**The honest answer: far in units, close in structure.**

- **Every number is in ticks, links, and register units.** No SI
  calibration exists. The instruments are made of the same
  substrate — there is no outside meter stick.
- **0.1 fm/node is aspirational**, and stays so until *two*
  independent constants over-constrain the scale. `c = 1 hop/tick`
  pins the space-time ratio only — one equation, two unknowns
  (cell size, tick duration). A second independently-matched
  constant closes it: the mass↔proper-time rate (a Compton
  relation), a fine-structure-like coupling strength, or a
  structural ratio matching a measured nature ratio — all read
  in register units until one lands against `c`.
- **What does not yet resemble nature**: the radiation spectrum is
  only partially assembled (the `(1+n)` bunching, ν² mode-density,
  and a measured log-linear power envelope exist — but no
  Planck-shaped law yet); the moderate-coupling self-force band
  (`push_sh ≤ 8`) still runs away — only the `r₀` threshold is
  closed, not a bounded moving charge; temperature is a register,
  not a Boltzmann average — there is no microscopic statistics,
  so no `S = k ln Ω` entropy, and the second law is enforced
  structurally rather than emergent statistically; degeneracy
  pressure is a page-limit wall plus an authored elastic knob,
  not an emergent ρ^5/3.
- **What does resemble**: conservation to `resid == 0` (bit-exact);
  c emergent; diffusion exact; Carnot bound emergent with the
  right *form* (`1 − Tc/Th` read off native registers); a static
  `1/r²` Coulomb law in both registers (`elec` — unscreened,
  Newton-III, sign-separated Rutherford deflection; `qMaxwell`
  reproduces it on the curl lattice at the exact continuum
  coefficient `E·r_eff² ≈ Q/4π` within ~2%) with the
  self-acceleration mapped to the classical self-radius
  `r₀ ∝ q²/(m·2^push)` — `q ≤ 8` bounded at `push_sh = 10`,
  `q = 16` bounded at `push_sh = 12`; an exclusion
  equilibrium; elastic recoil from stored compression;
  surface-ordered radiation.

The distance is not a failure state — it's the measurement
program. Every untried item above is a specific, runnable
experiment — and the two that used to head this list (the
emission-law sweep and a distance-resolved force law) already
landed in register units. The remaining second-constant
candidates are a Compton-like mass↔time rate or a
fine-structure-like coupling from the unified field sector. If
one lands and agrees with `c`, the aspirational scale becomes a
measured one.

## The standing scoreboard — where the substrate matches nature

Each row is an *observational* domain — not a model comparison —
with what the measurements actually showed. Two scale regimes
matter: the **native window** (the box spans a few femtometers,
where nuclear physics should live) and the **macro scale-up**
(whether the local laws converge to familiar large-scale behavior).

| Domain | What nature does | What the substrate measured | Verdict |
|---|---|---|---|
| **Vacuum & wave optics** | lossless waves at *c*: diffraction, refraction, interference | Living wave vacuum with measured speed, lossless `√2` dielectric, double-slit fringes at predicted spacing, prism refraction at the Snell angle, and a 3D radio link across bare vacuum. Campaign 5 then *coupled* the two carrier layers: steered quanta refract, interfere at 70% visibility single-click-at-a-time, and are measurably influenced by a slit they never pass through. Campaign 6 adds the curl-coupled `E`/`B` sector: a driven dipole radiates the `sin²θ` doughnut with a real polar null under a bit-exact ledger, and bound-charge `qDielectric` edges refract the beam through a wedge — Snell deflection plus total internal reflection at the computed critical angle. | substantially narrowed — carriers coupled; curl-coupled EM landed, self-force mapped to its r₀ threshold, EM dielectric refracts |
| **Zero-point vacuum (Casimir)** | `T = 0` mode exclusion pressure | The measured cavity force is classical *thermal* mode-counting and matches in 1D/2D/3D — but a `T = 0` vacuum is exactly empty; there is no quantum zero-point floor. | thermal closed; `T=0` ceiling |
| **Stopping power & scattering** | `dE/dx`, diffractive form factors | Lossless ballistic flight plus a right-side-up Bethe-Bloch stopping law and a clean impact-parameter capture curve; wave-sector knot scattering shows shadow cone + halo lensing; packet-side knot now measured too — real absorption and shadow-edge redistribution, but still **no elastic ring differential** in the discrete channel. | flight + wave-sector closed; packet `dσ/dΩ` still absent |
| **Spinors, correlations & Bell** | continuous spin states, `S = 2√2` with no signaling | The double-cover merge gate is certified; bare registers cap at the classical bound `S ≤ 2`; the authored descriptor payload reaches `S = 2.8281` with swapping and erasure — correlation is real but carried by a side-channel operator record, not bare entanglement. | split: double-cover & corridor work; bare registers stay classical |
| **Mass, gravity & equivalence** | `m_inert = m_grav = E/c²`, `1/r²` gravity, fusion photons | Active and passive gravitational mass equal rest energy exactly; mass-defect radiation works; spin-pair splitting radiates real photons; fusion emits the defect as a real gamma cascade (`qFuseGamma`, `exp0 → 11094`); AFM-ordered composites bind (`~273` bonds, `150t`) and, under the vacancy-aware core, translate intact in flight. Gravity is short-range (Yukawa-like) or linear-eikonal, not `1/r²`. | partial; `1/r²` gravity missing |
| **Spectra & blackbody** | level cascades, Planck spectrum, `T⁴` | Multi-line cascades and multi-photon coincidences work; a Wien-like energy-peak migration emerges — but radiated power refuses the `T⁴` law, the peak frequency sits far off the blackbody ratio, and sharp absorption lines were falsified. | level schemes closed; blackbody ceiling |
| **Hadron structure & EOS** | confinement, string breaking, stiff `P(ρ)` | Three-plane baryon shelter, string breaking landing on light-baryon scales untuned, a cohesive self-bound drop — but bulk pressure stays flat-to-declining under compression; no stiff rising EOS branch. | confinement strong; bulk EOS ceiling |
| **Weak symmetries** | maximal P, C violation; CPT held | The contact burn realizes the exact pattern — P-odd, C-odd, T-even, CP-even, CPT-even — with CP violation living in a mixing channel. One mixing dial only: no three generations, no CP phase. | discrete table closed; flavor minimal |
| **Lorentz invariance** | no preferred frame, continuous γ | Wavefronts circularize with distance; a hop-tax lever (`qPropTime`) slows decay under hop load `0.915×` — while the `phase` work-odometer runs *faster* under kicks — but there is a global synchronous tick (a real preferred frame), dilation is linear not Lorentzian, and moving lumps erode as density waves rather than riding rigidly. | hard structural ceiling |
| **Stochasticity** | irreducible randomness | The substrate is a deterministic hash — and the Bell loopholes that determinism could leak through were tested and found closed; hash replay *weakens* correlations rather than faking them. | falsification-clean |
| **Cross-sector unity** | one medium, one carrier family | All the fixture families coexist under one 15-dial preset, and the wave-packet seam is now coupled under an exact ledger — but they remain *two registers*, bridged by steering rather than one object. | seams closed; carrier split narrowed |

## The four walls — where the architecture itself is the limit

The measured record converged on four boundaries that are
**architectural**, not tuning problems:

1. **Two carriers, not one.** The wave field and the discrete
   packets now share a speed, a ledger, and a steering handshake —
   single quanta refract, interfere, and click one at a time. What
   remains: they are still two registers (the wave steers the
   packet; they are not one object), guided packets follow
   streamlines and never cross a dark fringe (pilot-wave
   confinement, not Born-rule sampling), settlement needs a
   non-empty ambient bath, and bare registers carry no multi-body
   wave entanglement.
2. **Curl coupling landed — self-force threshold closed.**
   Campaign 6's `qMaxwell` sector adds the staggered `E`/`B`
   Yee lattice: transverse dipole radiation, exact `divE`/`divB`,
   sealed ledger. What remains: the older `flux[0..2]` scalar
   layer is still uncoupled — while the dressed-charge self-wake
   mapped onto the classical self-radius `r₀ ∝ q²/(m·2^push)`
   to a full closeout: `q ≤ 8` stable at `push_sh = 10`,
   `q = 16` stable at `push_sh = 12`.
3. **Factorized per-site storage.** Everything a cell knows fits
   in its own registers — which is exactly why bare registers
   cannot beat the classical Bell bound. The authored `desc[]`
   payload reaches `S = 2.8281` but caps coherent depth by its
   byte budget; the cliff moved outward, it did not vanish.
4. **Synchronous preferred frame & non-rigid matter.** A global
   tick, linear (not Lorentzian) dilation, and density-wave
   erosion of moving lumps rule out true boosts at the substrate
   level. *(Caveat: demanding `γ ≫ 3` from a 0.1 fm/node substrate
   is a resolution mismatch, not a physics failure — the walls
   that gate native-window physics are 1–3.)*

## Process ontology & cosmological stance

A few commitments this engine makes explicit, because every number
above reads differently depending on them:

**Things are transactions, not substances.** There is no conserved
*stuff* in this substrate — no particles, fluids, or fields carried
as primitives. What a cell holds is *active ledger state*: the
persisting structure of transactions it has not yet cleared. Mass
is bound circulation, winding is a transit record, heat is where
refused work lands, and a moving object is a wave of advancing
transactions, not a rigid thing. Wherever older docs say "stuff"
or "substance," read "persisting transaction structure."

**The ledger is closed — per site and in total.** Every register
is finite, every write has a counterparty, and overflow must book
somewhere or it mints. That is why a residual of −208 quanta on a
single tick proved a leaking register instead of calling for a
"dark deficit." Local bookkeeping that dumps its imbalance into
the background is not conservation — it hides the missing
counterparty. This is the sharpest split from frameworks that can
absorb any surprise by dialing in another unbooked fluid.

**Finite registers, edgeless substrate.** Every node and every
finite causal neighborhood is strictly finite — capacity bounds
force overwriting, and overwriting is what gives the arrow of
time. The substrate itself is unbounded: not "infinitely large"
(a number no interior process could ever write down) but edgeless
— there is no boundary condition for a wall to be. The closed box
in these tests is a finite-window artifact, nothing more.

**No metric expansion — redshift is a clocks/medium/kinematics
question.** A static medium cannot stretch the gap between two
pulses. The only conserved, non-expanding exits for cosmic
cadence-shift are evolving matter clocks, secular change in the
routing medium, or kinematics — and whichever is real lives ~42
orders of magnitude below this engine's resolution: a ~4 Gly
signal path is ~10^42 links at 0.1 fm, so a z~1 shift is
~10^-42 nu/hop, forty-two orders under the 1-quantum floor.
Lossless vacuum flight (`qVacFlight`) is therefore *correct* at
engine scale: `dedx` measures occupied-medium stopping power,
not cosmological redshift, and no engine result can confirm or
falsify the cosmic mechanism. The "CMB-like floor" in the
thermalization code is local heat re-radiation — not a cooling
remnant of expansion.

## What comes next — the engineering queue by leverage

1. ~~**Moving-composite integrity at nuclear speeds.**~~
   **(closed — `qVolRoute` lockstep rate draw.)** The mid-band
   shear was per-cell site-salted rate-gate draws letting
   reservoir members fire independently — draw decoherence, not
   a structural instability. Extending `qVolRoute`'s shared
   `momentum^qTick` hash to the `|p|/m` rate gate makes the whole
   composite pass/fail in lockstep: the kicked `R=3` wound ball
   now flies rigid (`wO = 1.00`, `rms = 2.5` mask floor,
   `cells = 68`, mass exact) for 150 ticks across `v ~ 0.05–0.9c`.
   Intact moving targets exist — the gate is open for item 2.
2. ~~**The missing fusion photon.**~~ **(closed — `qFuseGamma`.)**
   Two intact mid-band composites fusing head-on pooled ~10×
   mass onto shared cells — an over-massed disequilibrium the
   held-cell exemption froze (`release = 0`). The new dial
   discharges `mass − lw/4` surplus as transporting packets born
   on the thinnest even face: `exp[0] → 11094` over 250t,
   `E_rest` drops 1:1, remnant stays bound, `parCore` jam and
   lone ball emit `exp = 0`. Binding-energy radiation exists.
3. ~~Dressed-charge self-force~~ **(closed, Stage 2).** The
   static `1/r²` field lands at the exact continuum coefficient
   (`E·r_eff² ≈ Q/4π`, `0.2%` at `r_eff = 11`), and the runaway
   mapped onto the classical self-radius `r₀ ∝ q²/(m·2^push)` —
   `q ≤ 8` stable at `push_sh = 10`, `q = 16` stable at
   `push_sh = 12`. Electromagnetism's dynamical side is closed
   in the weak-coupling band.
4. ~~Bound-state retention under the contact force~~ **(closed —
   AFM frame order).** The de-bond mapped cleanly at composite
   scale (`composite-dimer.mjs`): an uncommitted lump interior
   has *zero* bonds (kinematic cohesion only — any member given
   differential momentum leaves), and a committed *uniform-frame*
   composite detonates on `dot=+4` repulsion across every
   interior pair. The glue is the same hyperfine force, applied
   to an antiferromagnetic sheet order — `oddFrame` painted as
   the `((x+y+z−1)/2)&1` checkerboard makes *every* interior
   pair `dot=−4` attractive. With `qBondShare` spreading impulse
   through the conduit graph and `qParCore` as the repulsive
   core: two `144c` slabs merge into one `288c` body holding
   `~273` bonds flat through `150t` (formation defect exported,
   `exp0 → 800`), two `R=3` balls lock as a molecule at `sep=8`
   (`117` internal bonds each, `100t` bit-stable), and a lone
   AFM slab is self-bound (`132` bonds, `150t` exact). The
   molecule also *flies* now: `qParCore=2` (vacancy-aware core
   + contact bonds carrying a symmetric `(Δp)>>bs` transfer —
   the one-pass pair loop had made a naive share a one-way
   conveyor — + a chirality-domain drumbeat keyed on the
   body's dominant heading, all behind the mode value, default
   unchanged) lets two `R=3` odd-sublattice balls merge into
   one `123c` body translating `~0.5` cells/tick intact for
   `~40t`, `resid = 0` — where `parCore=1` jams and grinds
   (`ev76 → 455`, `53` fragments, centroid frozen). Mass must
   live on the odd sublattice to fly — painted even-mass is a
   static scaffold the skeleton shears off. Honest boundary:
   the flyer still sprays surface cells at `t ≳ 40` and the
   committed-conduit skeleton never migrates (contact bonds
   carry the cohesion instead).
5. **Emerging the correlation record.** `desc[]` still lives in a
   vertex-side register rather than growing out of bare winding —
   the difference between an authored payload and a native qubit.
   The decoherence-vs-CHSH cliff is now mapped on this register
   (`desc-cliff`, the clean-room descriptor spec's Verification
   Arm (b) baseline): a parked slab of `ρ` bath cells held `L`
   ticks kicks each of `ρ` fixed modes coherently — mode-1 `S`
   tracks `√2(1+cos^ρ(L·θ_eff))` to ~1% (the `0.48` at `N = 12`
   is `cos(12θ_eff) < 0`, not faster-than-unitary decay, and the
   "recurrence" to `2.04` is `cos²(12θ_eff) > 0`). Fresh-mode
   exposure (`--fresh`, cycling distinct neighbor cells each tick)
   tracks the independent-mode `cos^N` curve; the shared-bath DFS
   holds `S = 2.63–2.82` through `N = 48` same-`etag` kicks; and
   the return-leg uncompute pins the **stable-facts
   irreversibility threshold** where `ev87` kills the revival:
   `S_rev < 2` first at `N ≈ 14` distinct bath modes (mode-1,
   `ang = 16`), `N ≈ 9` (mode-2, `ang = 8`), `N ≈ 3` (mode-2,
   `ang = 16`) — while mode-1 `ang = 8` still revives at `2.61`
   out to `N = 15`, because the pruned `s^k` tails carry too
   little norm to matter. `ev87`'s `amp²>>8` bookkeeping is blind
   below `|amp| = 16`, so the spec now accumulates unshifted
   `amp²` in `u64`. **The spec is now implemented and certified:**
   `src/desc_clean.[ch]` is a standalone float-free Q1.14 module
   (`src/test_desc_clean.c`, `gcc -O2 … && ./dct --arm=all`) —
   `Δ‖q‖² ≤ 0` bit-exact on all `10,000` fuzz kicks, `0` tag
   collisions across `64` minted pairs, the same `S_rev < 2`
   windows (`N = 12→15`, `8→10`, `2→4`) but with *stronger*
   mode-2 revival (`1.988` vs `1.679` at `N = 4` — the
   reversed-axis `U†` leg removed imperfect inversion), and a
   refinement of the DFS story: darkness is a *stored-coords*
   condition — the joint bath kicks are
   `exp(−iθ/2·(Z_A ± Z_B)X_e)` under `(ni, world_ax)` hashing, dark
   iff `ROT[fA][2] == ROT[fB][2]` signed (matching-sign carrier
   pairs hold `2.815` at `48` kicks, `ev87 = 0`; sign-flipped or
   axis-mismatched carriers decohere genuinely).

---

*Where this record continues: `bravais3` (Engine v3) picked up the
chiral-clock and descriptor threads, and `weyl` v5.4 carries the live
record — lapse+shift gravity, Peierls-holonomy electromagnetism, a
dynamical Higgs, sealed momentum ledgers, and a calibrated Creutz
bath. Start at the [Field Guide](/field-guide) or the [weyl
Tour](/weyl-tour).*
