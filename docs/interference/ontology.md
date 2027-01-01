---
title: Substrate Ontology
audio: /audio/interference-ontology.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Substrate Ontology

*What the engine mechanically expresses — measured, not asserted.*

This is the Map (what exists) and the Compass (which way the loops
run) for the `moore26` engine (Engine v1, frozen `c3344a6`),
distilled from the measured record in [Moore26
Findings](/moore26-tour). Every claim below traces to a harness
measurement; nothing is an authored force unless flagged. The live
engine's map is the [Field Guide](/field-guide) (`weyl` v5.5).
*(The meso3i engine's map is preserved in the
[archive](/interference/archive/ontology).)*

## The Map — what exists

**The vacuum is a ledger, not a void.** "Empty" is a defined state
(zero registers), not an absence — measured null: inert cells show
0 fluctuations, bare mass is silent. Deviations from this state are
the substrate's only persisting ledger state.

**Deviation = winding.** A signed, per-channel circulation count —
the record of departure from empty. It comes in grades that
magnitude alone hides: *wear* (traffic residue, no provenance),
*committed bonds* (timestamped structure — `bondTick`), and *scar
memory* (annihilation residue, provenance-tagged by `scarPar`'s
validity bit). The deviation-age spectrum discriminates grown from
authored structure; the tag discriminates scar from wear. The
measured rule — learned the expensive way, twice — is that
**record type is provenance, and depth cannot carry it**: when
the pair-production gate read bare face-channel depth as a scar,
every committed conduit at a dense boundary became a mass fountain
(the parity drift was this bug's signature). The same confusion
once let ledger-only incipients (`incipNu==0`) masquerade as real
offers. Type needs a register, not a threshold.

**Quanta = packets.** `{count, nu, parity, born}` riding the 12 edge
channels of the even sublattice. `nu` is one register carrying both
energy and clock-rate (the substrate's h=1): free frequency, energy
in flight, *no address* — the photon-like case.

**The lattice is the energy — events are read-only broadcasts.**
There is no energy-stuff traveling between cells. The committed
registers (winding, mass, charge — and the live field registers
`flux`/`fluxV`, `maxE`/`maxB`, `waveRem`) *are* the conserved
ledger content; a
packet is a message about a local change, consumed into a claim at
arming — `{nu, par, born}` are message attributes, not cargo. Every
receiver interprets the broadcast and elects its own conserved
transition: confirm (deposit + chirality accrual + an ack that paves
track home) or decline (a counter-parity recoil walking the offer's
own trail back). The ledger closes because each message-pair
coordinates two balanced local transforms — never because a quantity
was carried intact. Energy is a property of lattice configurations;
events carry only enough information for others to reproduce the
transition locally.

**Bound structure = mass + winding on the matter lattice.** Odd
cells are the sustained state — mass is the parked condensation
register; committed winding is deviation trapped into circulation.
The two parities split the ontology: even cells transport and
record transactions; odd cells *are*.

**Mass = confined frequency.** Not a separate scalar, and not
interchangeable with energy — the photon counterexample holds
here too (packets have rate but no bound cycle). The structure's
characteristic frequency `geo_gap` is its mass readout, measurable
only through what it re-emits — the same operational content as
nature's decay-product mass reconstruction. *Mass is energy with
an address: nu bound into a cycle that cannot leave.* The
`qEnergyMass = 1` toggle widens the account — by default inertia
and gravity read `o->mass` only (weighing winding at `0.000`); with
it, non-mass energy weighs too (exact active/passive equivalence,
radiated mass loss `3760 → 2362`, `qSkeletonShift` co-migration).

**Time is granular.** `qTick` is the drumbeat (ballistic period
exactly 3 on rail rings, bath-immune — no dilation exists for
transport). `localTime` is a proper-time accumulator — quiet vs
congested twins diverge 22×; under `qMassCap`, heavier structure
ticks *faster* (mass = accelerated time; mass=0 → no proper time
at all).

**Stochasticity lives at the tick.** Every gate is a per-tick
Bernoulli roll (`rand % qCatchGate >= lvl`). Deterministic
transport + per-instant chance = the ensemble distributions we
measure — the granularity is the sampling substrate that produces
probability, not a defect of it.

**History is a register, not a narrative.** `bondTick` (first-
confirm birthday), `workAge` (transaction effort), `bondPar`
(chirality record), `bondDist` (bonded reach). Provenance is
local grid state — which is what makes it *visual*: a moving
mass's trajectory is literally written as a trail of birthdays.

**Identity is not stored — it is reconstructed.** Relocation is a
complete handoff (odd→odd through the even conduit, 1 cell/tick);
every vacated site writes `m=1` + a fresh birthday. No register
says "the same thing passed here" — we (and any future reader)
connect the timestamped sites and call it a trajectory. Same
object as a bubble-chamber track.

## The Compass — which way the loops run

- **Transaction**: offer → incipient → confirm, every tick. An
  offer arms on *arrival* (seeding on-cell skips arming), the
  catch gate rolls per tick, confirms deposit winding + write
  birthdays.
- **Emission**: `site_unwind` sheds a rung; the packet carries
  `nu = shed/2` (conserving) or `nu = geo_gap` under `qResEmit`
  (the spectral line).
- **Stimulated branch**: an offer at `nu == geo_gap` flags the
  incipient; the stimulator *transmits*, the clone exits
  collimated at the line, phase-locked to the offer's epoch —
  funded by exactly `line` of committed winding. Gain ~3×
  measured.
- **Decay**: winding erodes via spontaneous emission; the
  weakest committed pair drifts `geo_gap` — the drift IS the
  ensemble linewidth (~20%, measured comb).
- **Accretion**: feed → wear → confirm → committed + birthday.
  Grown structure is stratified (birthdays spread over the feed
  window, surviving decay); authored `winding_set` structure is
  ageless — detectably different in kind.
- **Motion**: bare mass relays under momentum (complete handoff).
  The old speed-structure exclusion (a wound knot can't dwell to
  form AND can't move while wound) was bounded by Campaign 3:
  `qSkeletonShift = 6` lets wound composites co-migrate *intact*
  at `~0.035c` and transiently at `~0.9c` (`wO = 0.88`), shearing
  specifically in the `0.15–0.4c` mid-band — the Campaign-7
  Stage-1 target. *(Closed in Campaign 7 by `qVolRoute` lockstep
  routing: `wO = 1.00` rigid flight across `v ~ 0.05–0.9c` for
  150 ticks.)*
- **Annihilation ↔ production**: opposite-`bondPar` masses sharing
  a conduit cancel; the burn lands as a *tagged* scar on the
  conduit's face channel with the chirality recorded per direction.
  A tagged scar ≥64 with empty odd neighbors re-splits into a
  mirrored pair — the parity record is replayed exactly once, then
  spent. Untagged deep records are ledger, not stored energy.
- **Quantized existence, unpinned content**: the quenched defect
  gas is a population of singleton committed lanes — each exists
  or doesn't (topological), while its depth is a pure history
  tally. There is **no content attractor at all**: the apparent
  depth plateaus are the multiplicative unwind staircase
  (`(a−1)>>2` per shed — a geometric decay to zero, seeded at
  whatever depth formation left) plus two boundary conventions
  (qSat bleed clamp, commit floor). Compare nature, where
  continuous strength is always identical units (n·hν),
  coherent large-n, or extent × one fixed density (σ·L): our
  strands carry the extent × density *form* but the density is
  unquantized memory. A bound-sector quantum would need a new
  law — either convergence to a single κ or unit-quantized
  deposits; the current decay converges to zero, not to a
  constant.

## What the substrate does not have (honest list)

- ~~**No complex-amplitude register**~~ — **resolved twice over.**
  `flux`/`fluxV` is now a literal propagating wave register
  (`qVacWave`: lossless 3D wave vacuum, double-slit fringes at
  `97%` nulls, Snell refraction, knot diffraction rings), and
  `desc[]` carries a packed Pauli-word amplitude ensemble (8-38
  `int16` Q8.8 terms). The older honest version — the
  standing-offer cloud as a statistical amplitude (`qMergeGate`
  prunes it phase-coherently; ~90% modulation, fringes.mjs) —
  still stands for the *packet* layer; the complex number is
  bookkeeping compression either way.
- ~~**No far-field scattering**~~ — **resolved in the wave
  sector.** `wave-optics --arm=knot` produces real diffraction
  structure off a `1 fm` core (forward shadow cone +
  `68-83deg` lensing rings). In the *packet* sector (Campaign 5,
  bare-subtracted) a composite target now produces real core
  absorption and shadow-edge redistribution — but still no
  elastic ring differential; residual interactions there are
  capture + re-emission.
- ~~**No rotated measurement bases**~~ — **resolved by `desc[]`.**
  The 256 B descriptor carries `{X,Y,Z}` Pauli blocks under a
  48-element `2O` `oddFrame` — orientable spinor states with
  rotated bases, `desc_apply_frame` total on `2O`, and `S =
  2.8281` through lattice-path holonomy (path-bell, incl. an
  `xy+yz` frame the old `{Z,X}` format Y-leaked). The older
  bare-register record below stays true for `NodeState` minus
  `desc[]`: internal flags are binary Z2 (`bondPar`), the
  born-correlated endpoint pair (epr-pair.mjs) is a
  singlet-look with inspectable common cause, bare-register
  E(theta) is a tilted sawtooth (`S_max = 2.000`), and the
  remnant-mediated backaction is a ~5-6c classical Jacobi
  wire (S=3.373, dNS=0.686 — bulk signaling, not collapse).
  The desc corridor sits beside that record, not over it —
  vertex-carried records, not bare registers.
- ~~**No electrodynamic field sector**~~ — **resolved by `qMaxwell`
  (Campaign 6).** A staggered, curl-coupled `E`/`B` Yee lattice:
  exact `Q/(4π)` Gauss closure to `0.2%`, dipole radiation, a
  closed `r_0` self-force threshold stable across two octaves, and
  two-dipole `E×B` vector-Poynting capture (`94%` in `y∈[14,18]`).
- **No bare-register spacelike Bell violation** — static
  adjacency locks bare `NodeState` separation to S <= 2 (flat
  through the full plateau); timelike correlation is bulk
  Jacobi signaling violating no-signaling (proven by midpoint
  severance). The desc/oddFrame corridor escapes *that* bound
  honestly — the correlation lives in shared birth-tag records
  riding the conduit, not in any spacelike signal.
- **No Lorentz invariance** — transport is absolute (no frame
  covariance), though both engines now carry real dilation
  channels: `qPropTime`'s linear hop-tax on moore26 and
  `bravais3`'s coherent-phase `1/γ` (exact discrete, `|coh|`
  overlap).
- **No per-species lifetimes** — decay is structure-dependent
  drift, not an exponential constant.
- **No thing-table** — and that is the point, not the gap.
- **No record-layer tension** — a committed strand exerts zero
  drag on a knot moving at c (tethered trajectory bitwise identical
  to free). Strand ends have no retraction channel, so the linear
  potential lives only in the authored `qString` law, which reaches
  sub-luminal separations only.
- **No wave-particle unity** — `flux/fluxV` (the wave) and
  `packet[]` (the click) are still two disjoint registers, but
  the seam is narrowed (Campaign 5, `qWaveGuide`): two wave
  sub-steps per tick matched the speeds (`sqrt2` both), the
  combined energy ledger is bit-exact, and the wave steers each
  click (refraction, fringes, empty-slit influence, knot
  absorption/redistribution). Nature's photon is still one
  carrier that does both.
