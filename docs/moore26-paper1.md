---
title: Paper I — The Lattice Ledger
---

# The Lattice Ledger

*Emergent Thermodynamics, Conducted Fields, Optical Coherence, and
Structural Locality Bounds in a Strictly Local Discrete Substrate*

**Status: complete working draft** — abstract + §1–§7. Every
number below is commit-anchored in `results/` +
`docs/moore26-findings.md` against `src/moore26.c`.

---

## Abstract

A single-file C cellular automaton — `moore26`, a memoryless,
integer-only 26-channel Moore/FCC lattice updated by local
offer→incipient→confirm transactions — reproduces a wider set of
constitutive physical laws than any single-author discrete substrate
in the literature: a conservation ledger sealed to >99.9% with
measured drain attribution, an exact Carnot bound enforced by a
cold-side entropy-rejection rule, Ohm's law and Kirchhoff current
division on committed conduits, Ampère force, Bennett pinch
($F \propto I^2$, slope 2.00), Faraday induction with Lenz sign,
stimulated optical coherence with ~20% emergent ensemble linewidth,
HBT two-particle correlation combs, and two-zone bound orbital
rings with persistent angular momentum. The same campaign then
measured the substrate's structural walls: spacelike Bell
correlations lock at $S = 2.000$ while a bulk phase wire reaches
$S = 3.373$ timelike with full no-signaling violation — bracketing
the carrier as a classical 1-cell live halo; the declared "720°
double-cover" phase register is transactionally invisible (every
gate masks `phase & 255`); the vacuum supports ballistic packets
but no modal Casimir structure; and the bound body's clock is
a work-odometer — it advances under transaction work, not
velocity (uniform drift is free). The result is a falsification-grade
account of how far a per-site local lattice can go — and exactly
where `NodeState[N]` architectures stop.

---

## 1. Introduction & Methodological Discipline

### 1.1 The wind-tunnel premise

`moore26` is not an attempt at cosmic simulation at native scale.
It is a wind tunnel: a finite-bandwidth discrete substrate from
which constitutive laws and structural selection rules can be
*extracted* the way aerodynamic laws are extracted from a scaled
model — provided the model's failure modes are measured as
carefully as its successes. The substrate sits at an aspirational
0.1 fm per link; that scale is a bookkeeping convention, not a
claim, until two independent dimensionless ratios over-constrain
it (§7). What transfers between the lattice and reality is not
the meterage but the *algebra of constraints*: what a sealed
ledger, a local transaction rule, and an integer state space
jointly force and forbid.

The design wager: if a strictly local, memoryless, integer-only
update rule can be pushed far enough to reproduce thermodynamic,
electromagnetic, and optical phenomenology from one mechanism,
then its measured failure surfaces map the minimal extra
structure a real substrate must carry. Both directions are
publishable results — the emergent laws because they are
control-verified, the failures because they are architectural,
not parametric.

### 1.2 The three-tier honesty ledger

Every reported behavior is classified into exactly one tier:

- **Emergent** — control-verified: the behavior appears under
  the base transaction law, survives ablation (disabling the
  candidate mechanism kills it), and reproduces across seeds
  and grid geometries. Examples: conduction $D = 9.3 \cdot
  2^{-\text{shift}}$, the Z-pinch $I^2$ law, the 9/16
  inclusive-gate marginal curve.
- **Flag-gated (authored)** — mechanics that exist because a
  declared knob enables them: `qPhaseSync` Jacobi relaxation,
  `qVacPol` polarization waves, `qMergeGate`, `qOfferTorque`,
  `qPackPress`. Authored mechanics are instruments, not
  findings — they are reported as *what the substrate can
  express when driven*, never as emergent law.
- **Measured nulls & retractions** — the campaign keeps its
  failed results. The Casimir null (×2), the spacelike Bell
  plateau, the $S$-attenuating hash replay, the dead uncommitted
  vacuum, and the corrected engine defects (`qTick` reset, the
  cross-buffer `incipBorn`/`INU` torque read — fixed commit
  `1a2fd7d`) are part of the record, not appendix material.

The tier discipline is what makes the negative results
headline-grade: a null is only worth publishing if the positive
results sharing the binary are control-verified. The same
harness discipline that produced a 0.5% Ohm's law produced the
$S = 2.000$ plateau; they stand or fall together.

### 1.3 Provenance and replay hygiene

All measurements are headless Node harnesses
(`script/cascade/*.mjs`) against a single engine source
(`src/moore26.c`), compiled to wasm and native with identical
tick semantics. Deterministic site PRNG (`rand_site`,
`SplitMix64` keyed by site + tick) makes runs replayable;
`qTick` bookkeeping makes them auditable. Two replay traps were
measured and documented: `moore26_clear` resets `qTick`, so any
dt0 jitter ticks must run *after* the clear or born-stamps are
offset by up to 63; and the engine is OpenMP-nondeterministic,
so native regression deltas are only meaningful above
run-to-run jitter. Every number in this paper traces to a
committed harness + a committed log.

---

## 2. Architecture & the Sealed Conservation Ledger

### 2.1 Geometry

Each node addresses a 26-neighbor Moore stencil, split by
parity into two functional classes. The 12 even-parity cells
(`ch6–17`) are the FCC transport edges: packets hop one edge
per tick along the diagonal directions — dispersion-free
ballistic transport at v = 1 hop/tick, the substrate's only
unconditional speed. The 14 odd-parity cells (`ch0–5` face
axes, `ch18–25` corners) are structure-only: they carry
winding, conduit scars, and provenance registers rather than
transport. This parity split is what makes FCC projection
possible — the AXP table projects each face axis onto its four
containing edge pairs, so face-channel records (scars, pair
production, parity books) read out onto the transport lattice
without a collimated-axis cheat.

### 2.2 The transaction pipeline

All transport is negotiated, never ballistic-by-decree. An
offer stands in the incipient register for a bounded lifetime
(`incipTtl` ≈ 6 ticks) and transfers energy only when the
absorber confirms — a retarded offer→incipient→confirm round
trip, no advanced waves. Three authored routing terms shape
the flow: `dir_bias` (transduction bias), `chain_share`
(volumetric routing across channels), and the surplus toll
(conserving excess-energy charge on oversubscribed hops).
Because every hop is a two-ended settlement, "the field" and
"the medium" are the same object: a standing offer cloud is
literally a density of unsettled transactions, which is what
makes the phase-torque wire of §6 physically meaningful — the
field's coherent sum exerts torque on absorber clocks.

### 2.3 Sealing the ledger

The conservation claim is measured, not asserted. The engine's
event counters (ev-series) attribute every register delta to a
named mechanism: `ev44` tracks the −1/128-per-tick local heat
drain explicitly rather than letting it vanish into clamps,
and `ev51`/`ev52` close the flux↔heat exchange books. Across
the audit harness the ledger seals to >99.9% with zero
unattributed residual; where earlier engine versions silently
clamped integer overflow (a leak, not a law), clamps were
replaced by conserving back-pressure — the toll, the decline
path, or an explicit ledger entry — so that a failed
transaction leaves a named record instead of a lost joule.
The seal matters beyond bookkeeping hygiene: it is the
precondition for calling anything else in this paper
"emergent." An unsealed substrate can counterfeit conservation
laws; a sealed one can only produce them honestly.

## 3. Thermodynamics, Rheology & Equation of State

### 3.1 Heat transport and the Second Law

Heat is a per-node integer with a −1/128-per-tick local drain
(`ev44`-tracked). Conduction is antisymmetric pairwise
exchange across the stencil — measured diffusion constant
D = 9.3·2^(−shift) cells²/tick with linear σ²(t) growth, a
genuine diffusive channel rather than ballistic smearing.

The authored heat-pump knob (`qPumpCarnot`) enforces the
Carnot bound as a *cold-side entropy-rejection rule*: the pump
must dump rejected entropy on the cold leg, and measured
efficiency lands on η = 1 − Tc/Th exactly. The falsifying
control: an isothermal "perpetual-motion demon" configuration
is killed by the same rule — the substrate does not permit
work extraction without a temperature gradient, so the Second
Law holds as an admission constraint on transactions rather
than a statistical tendency.

### 3.2 Dissipative matter & elastic degeneracy

Open-box mass equilibrium: injected flux settles to a plateau
M ≈ flux × 2^shift — a degeneracy-pressure analog where the
count of available hop slots sets the equilibrium density.
Binary exclusion equilibrium saturates near 92% density (the
discrete page-limit analog: occupied slots exclude, free slots
accept). `qPackPress` adds elastic rebound from banked conduit
strain (`fluxV`): compressed structure pushes back
elastically, giving the EOS a repulsive core channel beyond
the exclusion plateau.

### 3.3 Mode statistics

`qModeLedger` + `qRungShift` cascades convert authored source
combs into temperature-tracking geometric occupation tails —
the substrate's route from discrete emission rungs to a
thermal distribution. The tails track the bath temperature
rather than the source shape, the discrete-lattice version of
mode thermalization.

### 3.4 The measured EOS boundary

Two independent compression protocols failed in instructive
ways (`eos-sweep.mjs`, `eos-well.mjs`). Momentum-kick crush
splashes instead of squeezing (ρ collapses 256→24 while volume
grows). An eikonal confining well leaves free-mass density
flat at ρ ≈ 27–28 across an 8× depth sweep and across unload
— the dilute phase is hop-slot-equilibrium-pinned with no
density lever, while committed structure holds ρ = 256/site.
The dilute↔committed gap is a *phase boundary*, not a
polytropic ramp. And `fluxV` under `qPackPress` is a
*strain-odometer*, not an elastic pressure variable: banking
rises with confining potential at fixed ρ and *increased*
3.47M→4.94M on unload — one-way collision memory on these
timescales, same odometer pattern as §6.4's clock. True
degeneracy P(ρ) needs a packed committed core against a hard
committed wall — a Paper-2 apparatus.

## 4. Conducted Electrodynamics & Waveguide Media

The substrate's circuits live on committed conduits — worn
lattice where winding ≥ `qCommitMin` — so every result below
is a statement about transport through structure, not vacuum.

### 4.1 Circuits

Ohm's law is exact within measurement error: conduit
resistance is linear in length, R = 2L, and current tracks
applied potential to <0.5% — the transaction toll acting as a
resistive element. Kirchhoff parallel current division holds:
current splits across parallel branches in inverse proportion
to branch resistance. `bondPar` polarization acts as a diode —
the chirality record admits one parity of flow and blocks the
other. A heat pump can drive current (funded EMF): thermal
energy converts to directed transport, closing the
thermodynamic circuit with §3.

### 4.2 Magnetism & induction

Conducted Ampère force: current-bearing conduits exert force
on each other, both in direct contact and at range. The
Bennett Z-pinch law is exact — compressive force on a
current bundle scales F ∝ I², log-log slope 2.00, the
self-magnetic pinch of a conducted current. Faraday induction
runs with Lenz sign: a changing flux induces an opposing
current, and `qIndLoad` produces reflected transformer
impedance — a loaded secondary draws down the primary,
matching coupled-circuit bookkeeping.

### 4.3 Polarization waves (`qVacPol`)

The committed medium carries a second wave register
(flux/fluxV, discrete Laplacian wave with conjugate momentum).
Its measured behavior is graph-blind: a 90° bend in a
committed wire leaves the propagation bit-identical
(BENT-WIRE) — the Laplacian reads connectivity, not Euclidean
angle. Y-junctions split at t = 2/3 Kirchhoff-faithfully,
waves superpose linearly, cavities support standing modes at
2L/c, supersonic disturbances throw Cherenkov Mach cones, and
int16 saturation produces yield-strain shocks. Every property
of a conducted electromagnetic medium except one: it cannot
exist where structure hasn't been committed — the medium is
the wire.

## 5. Optical Coherence, Spectroscopy & Bound Trajectories

### 5.1 The action quantum

Packets carry `nu` and a birth stamp; the offer phase that
gates transactions is op = nu·age mod 256 — a discrete
oscillator with wavelength λ = 256/nu and an action quantum
h_sub = 256 nu·ticks. The bound-state mass sector runs the
same clock exactly: proper-time advance per tick equals mass,
dτ/dt = m. One register does double duty — the bound cycle's
clock state IS the transaction filter, which is why §6.2's
finding (the upper bit is masked at every gate) reads as a
structural bound rather than a detail: the phase register
performs real work, but only within a 256-cycle.

### 5.2 Coherence & femtoscopy

`qMergeGate` produces interference fringes between coherent
arrivals — an authored gate whose fringe structure is measured
rather than assumed. Stimulated emission is resonant at
nu == geo_gap: a cavity mode clone-boosts matching arrivals
~3×, emitting epoch-locked clones — the substrate's laser
analog, gain included. Ensembles show ~20% emergent linewidth
from decay drift, not authored spread. Two-particle HBT
correlation produces real combs with source-size inversion —
the femtoscopy observable carried through intact.

### 5.3 Bound trajectories & provenance

An eikonal linear well plus a repulsive hard core (`qCore`)
produces two-zone stable orbits: azimuth-filling rings with
persistent angular momentum Lz — the substrate's first
geometric bound states that aren't static. `bondTick`
stratigraphy gives provenance: formation timestamps let a
bound body's assembly history be reconstructed from the record
alone, without a thing-table — identity as ledger artifact.

## 6. Structural Boundaries & Falsification Audits

The substrate's positive results are only as meaningful as its
measured walls. Each audit below was run on the same binary,
under the same harness discipline, as the laws of §2–§5 — and
each bounds the architecture rather than a parameter.

### 6.1 Bell-class carrier attribution (6-arm campaign)

A six-arm campaign measured correlations on fracture-minted
pairs under forced-outcome inclusive binning — every detector
event counted, no postselection loophole. Results, all on one
unmodified engine:

- **Spacelike plateau (LHV)**: with timing gate off, the
  correlation curve is a linear sawtooth, S = 2.066 (Arm 1)
  with marginals ~0.5 — the bit-exact dt=0 arm gives the
  discrete 9/16 inclusive-gate curve, pA = pB = 0.5625,
  S_rot = 2.000. A local hidden-variable substrate, exactly as
  constructed.
- **Deterministic replay attenuates (Arm 2)**: hash-replay of
  the emission history does not lift the ceiling — it
  *attenuates* (S = 1.603). Deterministic shared origin is
  not enough: chaotic mixing scrambles the shared past faster
  than it correlates the present.
- **Timelike bulk wire (Arms 4–5)**: arming the phase-Jacobi
  channel (`qPhaseSync`) + offer-field torque (`qOfferTorque`)
  opens a classical bulk signaling channel through the remnant
  conduit. Flat at S = 2.000 for dt ≤ 4; S = 3.373 at dt = 8
  — +10.5σ over the Bell bound, +4.2σ over Tsirelson — with
  no-signaling violation ΔNS = 0.686 and the identity
  S = 2 + 2q holding exactly. The rotated-frame fingerprint is
  a tilted asymmetric sawtooth (asym = +0.313, dPB = +0.156),
  not −cos θ.
- **Cut ladder (Arm 6)**: a 2-cell midpoint wipe leaves a
  partial leak (ΔNS = 0.143 — a 1-cell halo detour); a 3³
  thick slab returns the curve to S = 2.000, ΔNS = 0 exactly.
  The carrier is a phase-Jacobi field through live winding,
  bracketed to a 1-cell collar. The lift is torque-gated:
  tq = 0 flatlines at S = 2.000.

Verdict: the conduit is a *classical bulk signaling wire* —
spacelike Bell locality holds at S = 2.000 with zero
no-signaling violation, and every violation observed is
timelike, attributable, and severable by cutting the medium.

### 6.2 The 720° audit — the sheet bit does no work

`phase` is declared 0–511 "double-cover," but every
interaction gate masks `phase & 255` — bit 8 is dropped at the
acceptance check sitting directly under the comment claiming
the spinor register works. The `& 511` wrap lives only in the
Jacobi relaxation, where it makes the "upper sheet" antipodal
(phase 256 vs 0 pulls maximally opposite) rather than a
same-state sign flip. Face channels carry a 3-axis chirality
book (`scarPar` bit-per-axis + `bondPar` ±127, AXP-projected
onto 4-edge acceptance cones) — a vector record, not a
two-valued oriented frame. No gate, confirm, or merge rule
discriminates sheets; no 2π→sign-flip mechanic exists.

### 6.3 Casimir null & the idle-medium bound

The uncommitted vacuum is dead: zero ambient modes,
`casimir.mjs` null twice — packets are ballistic, not modal,
and volumetric refill erases any boundary shadow. Committed
structure is a different matter: `qVacPol` runs a genuine
discrete wave (`fluxV += Lap(flux)>>shift`) on worn cells —
oscillatory ringing ~0.25 cells/tick, ~1.6%/tick resistive
loss, endpoint reflection, seeded modes coherent ~20–30 ticks:
a heavily damped resonator, strictly commitment-gated. The
medium is earned, not ambient — a live modal medium exists,
but only where structure committed it.

### 6.4 Speed–structure exclusion & the work-keyed clock

Bare mass hops at c with zero clock tax; wound structure is
site-anchored (hopping strips winding, dwelling erodes launch
mass). `localTime` diverges 22× under congestion load — but
the transport probe (`path-probe.mjs`) sharpened what that
means: a bound body's phase clock is *frozen* at rest
(~0.04/tick) and advances ~15–25× under kick load, tracking
injected work, not distance (0.68 cells → Δφ = 22.8 vs 8.6
cells → Δφ = 15.3). The clock coupling accelerates under work
rather than dilating under velocity — and `bondPar` is
transport-invariant (127 → 127 across 10+ cells and a diagonal
detour), with the body itself re-minted by handoffs
downstream. A single-kick glide probe (`glide-probe.mjs`)
closed the last channel: during 300 unpowered ticks of true
coast the phase rate returns to the ±0.03/tick stationary
floor — uniform drift is *free*. The phase register is a
*work-odometer*, not a velocity meter: it counts work done on
the body, and its only coupling runs the wrong direction for
Lorentz. No path record, no holonomy: registers are
endpoint- and activity-determined.

## 7. Discussion: The `NodeState[N]` Wall & Paper 2 Handoff

The negative results of §6 are not four unrelated nulls — they
are four faces of one architectural fact. A substrate built as
`NodeState[N]` — an array of per-site structs updated by local
rules, driven by an external harness that can paint arbitrary
configurations — has two structural ceilings that no local
rule can escape. First, storage: every register belongs to one
address, so a non-factorizable relational invariant (sA + sB =
0 as a single book, not two tallies) has nowhere to live —
which is why the spacelike plateau sits at S = 2.000 rather
than being a parameter failure. Second, legality: a free
`main()` can paint any joint (source, dial-A, dial-B)
configuration, so a global sparse-ledger constraint — "some
joint states are illegal, full stop" — cannot even be written
down; every painted state is legal by construction. The 4π
single-particle double-cover and the Bell ceiling are
therefore different problems requiring different machinery,
and the audits show which one each mechanism lacks.

The transport probe sharpens the same point dynamically:
registers survive transport (bondPar 127 → 127 across a
detour) but carry no path record — the substrate re-mints the
pattern downstream and forgets the route. Locality in this
architecture is not just spatial; it is *memoryless along the
path dimension too*.

Emergent regimes are earned, not inherited from the tick
rate. Even with a unit-hop micro-step and deep
coarse-graining, `moore26` demonstrates that a causal cone
cannot simply be assumed at scale: packet transport runs at
one hop per tick while committed winding conduits support a
~6-cell/tick phase-Jacobi channel — observed directly in the
S = 3.373 Bell campaign and extinguished by the cut ladder —
making the effective speed bound *medium-dependent* rather
than an unconditional spacetime limit. Conversely,
`vacuum-isotropy.mjs` (spread = 0 across all twelve FCC
directions) shows that raw transport can be isotropic even
where couplings (AXP face projections and diagonal-vs-face
momentum pairs) remain anisotropic. Finally, coarse-graining
unresolved micro-states yields classical statistical mechanics
and single-particle wave-like behavior (via `vacpol` modes,
phase Jacobi, and HBT combs), not multi-body quantum
entanglement: distributions over per-site `NodeState[N]`
registers factorize, so cross-subsystem interference requires
a non-factorizable degree of freedom rather than scale alone.

- Calibration status: 0.1 fm/link remains aspirational until
  two independent dimensionless ratios over-constrain the
  scale; $R \propto M^{1/3}$ packed branch measured, no
  Compton branch yet.
- Paper 2: co-moving bound structure, velocity-keyed dilation,
  degeneracy EOS $P(\rho)$ — now informed by the transport and
  glide probes: the bound body's clock is a work-odometer
  (frozen at rest and in uniform coast, advanced only under
  kick/brake work), and `bondPar` is transport-invariant. A
  velocity-keyed dilation would need a *new* channel — the
  `phase` clock carries no motion coupling (work-odometer,
  velocity-blind).  One authored channel does exist with
  the right sign: `qPropTime`/`spent` gates internal decay
  on the hop flag — a kicked bare cell decays at 0.915× a
  still cell (15% hop fraction, linear not Lorentzian) —
  a declared lever on decay rates, not a velocity law.
- Paper 3 spec — `rel-link-1` (locked): a standalone edge-first
  toy substrate (plain JS/Python, 16³–24³, moore26 untouched as
  baseline) carrying three new register classes:
  - *Link trail state* (`trail_phase`, `trail_age`, `strain` on
    `e_ij`): transport modifies the medium locally; trails relax.
  - *Sheet register* (`s ∈ {±1}`): a twist-buffer, not a tag —
    flips on completing a signed circuit around a vertex's
    link neighborhood (square plaquettes: −e per circuit,
    order-2 carrier; triangles are a different holonomy
    class — order-4, geometry-dependent); a second circuit
    flushes the buffer (Z2, never a counter — the anyon
    failure mode is an accumulating winding tally). Sheet
    identity is relative-by-construction:
    "in buffer A" means only "same buffer as the partner" —
    which is why rel_parity is the physical observable, not s.
    Authored holonomy by rule; the falsifiable content is
    whether s survives dynamics and drives `(+,−)` co-occupancy
    vs `(+,+)` rejection + filling ladders. Interactions MUST
    read buffer identity (same-buffer clashes, cross-buffer
    pairs) or the buffer is bit-8 again. No −1 exchange-sign
    claim: the buffer gives the Z2 label; the −1 is a
    composition law over histories — a second ingredient no
    site/link register holds.
  - *Relational bond* (`rel_parity = s_i·s_j ∈ {±1}` on `(i,j)`):
    the first pair-property register in the architecture —
    falls out of buffer semantics for free ("do these two
    histories share a buffer?"). Opposite-sheet co-occupies
    without neutralization; same-sheet contends/deflects.
  - *Axis structure*: axis-indexed LOADING, one SHARED sheet
    buffer — a circuit in the xy plane loads via the z
    generator, xz via y, yz via x, and every generator squares
    to the same −1 (quaternionic i²=j²=k²=−1).  Independent
    per-axis buffers give (Z2)³ = scarPar's chirality book —
    the wrong group, a vector record not a double cover.
  - *Mechanism — the 48-state frame, edge-π gauge (built)*:
    F ∈ 2O = (24 FCC orientations)×Z2, a finite subgroup of
    SU(2) containing i,j,k.  Each of the 12 edge directions
    carries its own 180°-rotation lift (dir (1,1,0) →
    (i+j)/√2) — opposite directions are automatically
    inverses, so backtracking restores F for free and a hop
    is one O(1) Cayley lookup.  The two period structures
    land on DIFFERENT carriers — they cannot share a loop:
    square plaquettes are order-2 carriers (commutator
    [q_a,q_b] = −e — one circuit flips the sheet, a second
    flushes; 360°→−1, 720°→+1, the physically right spinor
    map), while order-4 anticommutation lives on 2-hop
    corner orderings (a→b vs b→a to the same endpoint
    differ by −e — conjugate sheets are literally the two
    ways around a vertex) and on {111} triangular
    plaquettes (edge-π holonomies — a geometry-dependent
    gauge curvature, not a uniform rule).  An order-2
    central element commutes with everything, so asking a
    single plaquette for both flip AND anticommutation was
    an algebraic impossibility — the gauge assigns each
    property to its actual carrier.  Single-particle 4π
    spinor structure achieved; still per-site, still not
    the multi-body book.
  - *Coverage ledger — the four spinor jobs*: (i) Z2 double-
    cover: covered mechanically (frame, not tag); (ii) two-per-
    mode pairing: covered via group-center exclusion —
    volumetric capacity, not exchange interference; (iii)
    continuous SU(2) rotation: partial — 24 discrete non-
    commuting orientations, not the Bloch sphere; (iv)
    chirality/boosts: uncovered — no Lorentz mixing on this
    substrate class (see tick-budget lever below).
  - *Shell ladder = irrep dimensions*: 2O has 3 spinor irreps
    (Γ6,Γ7 = 2D; Γ8 = 4D) — bound modes organized by irrep get
    capacities {2,2,4} = a period-8 fermionic block WITHOUT an
    authored shell table (Γ8 = the real j=3/2 cubic quartet).
  - *Exclusion = group center, not a flag*: on meeting, compute
    relative frame ΔF = F1^{-1}·F2; ΔF=+e -> identical state ->
    blocked; ΔF=-e -> antipodal sheet -> co-occupy.  The
    group's own center defines sameness — derived, not declared.
  - *Naming convention*: mechanics in networking ontology —
    links carry trail/wear state, lanes/slots contend, routing
    is circuit composition.  2O/spinor vocabulary ONLY where
    it names a falsifiable claim (period-2 circuit flip,
    cross-plane anticommutation, group-center sameness) —
    the group theory is the prediction, not a picture.
  - *Scope — strictly local baseline*: the build carries NO
    relational register.  Frames live on excitations/nodes;
    exclusion computes ΔF = F1^{-1}F2 at the contact point
    with zero pair bookkeeping.  Litmus #6 (anticommutation)
    is a Cayley-table identity — needs nothing relational.
    Arm B (deferred): put F on the BOND — rel_parity ∈ 2O
    (48-valued joint orientation) is the first group-valued
    non-factorizable book — run only after the local
    baseline lands, so its measured delta IS the answer to
    "what does a relational register add?": litmus #5's
    separation fork belongs to Arm B.
  - *Build checks*: (a) DONE — 48×48 Cayley table + inv[48]
    precomputed from quaternion units; every tick is an O(1)
    integer lookup, litmus #6 verified as table identity;
    (b) LOCAL arm measured — litmus #5 via conduit-carried
    covariant frame: a non-central bond ΔF=k minted at contact,
    members separating along a worn trail of live link records
    (last-traversal element + decay).  Relative frame computed
    STRICTLY by multiplying stored transporters along the
    physical chain F1^{-1}·(Πu_link)·F2 — while the conduit
    lives the product is exact (matched g_B^{-1}·g_A every
    coherent tick; ΔF_cov = g_A^{-1}·k·g_A, diverging from the
    inert non-local ruler F1^{-1}F2 as frames evolve).
    Decoherence = conduit failure, not fidelity loss — two
    channels: decay gaps (low traffic can't re-wear the tail;
    first break ~sep 18 at τ=15) vs scrambling (heavy traffic
    overwrites transporters ~every reverse crossing; sep 26 at
    64 roamers).  Traffic is double-edged: at τ=15 raising
    roamers 8→64 EXTENDED coherence 50→129 ticks by refreshing
    the corridor even as scrambles grew.  L_coh = conduit
    lifetime vs separation rate; bond persistence beyond it is
    undefined locally.  Arm B (relational rel_parity ∈ 2O book)
    remains deferred — its measured delta is now "what a pair
    register adds beyond a maintained conduit";
    (c) measured — capacity rule ΔF=+e repels / ΔF=−e pairs
    fills a site to exactly 48 = 24 orientations × 2 sheets;
    trap fill-order probe (5 seeds): arrival spacing uniform
    (medGap ~15±4 vs ~16 uniform; ΔF=−e channel at exactly
    the uniform ~2%) — NO mode-ordering signature.  The
    {2,2,4} irrep ladder provably needs a bound-mode
    spectrum (energy/orbit labels), not just the frame +
    contact rule; (d) MEASURED — the bound-mode spectrum
    test on the 12-vertex cuboctahedral shell (perimeter
    edges ARE FCC edges): a quaternion spinor psi_x ~ C^2
    per site, hopping transports by the edge-pi gauge via
    left-mult (pure-imaginary U => Hermiticity free,
    asymmetry exactly 0).  Scalar control: degeneracies
    {2,6,6,10} = ordinary-irrep multiplicities.  2O-gauged:
    SIX levels ALL at complex multiplicity exactly 4
    (24 = 6x4 — Gamma8-class spinor multiplets, none at
    ordinary-irrep multiplicity); eigenvalues split the
    scalar {0,2,4,6} ladder into 4+-2sqrt3-type twisted
    values {1.268, 2, 3.268, 4.732, 6, 6.732}.  Dynamics
    check: the local wave update on the shell resolves all
    six lines — FFT peaks match acos(1-a*lam/2) predictions
    within bin width.  13-site refinement (core vertex +
    radial edge-pi bonds, w=2 — a core spinor is pure
    Gamma6 by Schur, so radial coupling probes only the
    shell's Gamma6 modes): the accidental Gamma6+Gamma7
    degeneracies split — measured 3 doublets (Gamma6) +
    2 pinned doublets (Gamma7 at 4+w+-2 = {4,8}) + 4
    quartets (Gamma8 at 4+w+-(1+sqrt3), 4+w+-(sqrt3-1) —
    all matched to 4 decimals).  26 = 3x2+2x2+4x4: the
    full {2,2,4} ladder resolved, all 9 spectral lines
    recovered from local tick evolution (FFT <1%).  The
    {2,4}-capacity structure IS realized once modes are
    defined wave-mechanically — capacity lives in the
    eigenmode basis, not the element basis (why the
    fill-order probe was blind).
  - *Tick-budget coupling* (the velocity-dilation lever): if a
    body's per-tick slot budget B is shared between spatial
    hops (cost h each) and internal frame cycling, internal
    rate ~ max(0, B − h·hop_rate) — motion taxes the clock,
    the honest CA version of dilation.  moore26's glide probe
    measured the opposite regime (drift free, phase a work-
    odometer); rel-link-1 can choose shared bandwidth by
    design.  Watch the floor: hop_rate ≥ B/h stalls or freezes
    the packet — decide which before building.
  - *Decay at the string-break scale*: moore26's Phase-7
    fracture already fires at len ≥ 12 nodes ≈ 1.2 fm — the
    physical QCD string-breaking band — with conserved
    endpoint mass (drain−128)/2, recoil, and the q/qbar
    charge signature.  Attribution check (resolved):
    len>=12 is a literal inside a 16-step trace cap
    (moore26.c:5599) — a tuned macro-threshold, not derived
    from incipient reach or offer lifetime; the physics
    (integrated saturated winding = macro-tension) is real
    but the number is chosen.  For rel-link-1 the twist-
    buffer analog is phase-lock rupture: a tube whose
    round-trip buffer sync exceeds coherence time sheds
    twist by nucleating an opposite-sheet pair mid-tube —
    threshold string-break, not memoryless half-life
    (exponential decay needs foam-kick metastability);
    daughter ejection along the tube axis falls out free.
  - *Register consolidation*: phase bit-8 + scarPar + bondPar
    were fragments of one missing frame — the full register is
    2Oh (orientation x sheet x handedness, 96 states).
  - *Litmus #5 — bond fate under separation* (the locality
    boundary): dies → strictly local CA, LHV; copies/migrates
    to members → factorizable, still LHV; persists across
    distance → explicit non-local bookkeeping — labeled as
    such, no longer a local CA.  LOCAL arm measured (conduit
    version): the bond survives separation ONLY while a
    physical link-trail conduit connects the members — the
    shared invariant is channel-borne, and its reach L_coh is
    a conduit-lifetime question (decay vs traffic), not a
    transport-fidelity one (product exact while intact).
  - *Litmus #6 — cross-axis composition* (the group test —
    VERIFIED): frame generators anticommute by the shared
    −1 — i·j = (−e)j·i for all plane pairs — a Cayley-table
    identity, all checks PASS at build.  On the lattice the
    order-4 carrier is path ORDER around a vertex: a→b vs
    b→a arrive at the same site in conjugate sheets
    (ΔF = −e) — co-occupancy emerges where same-order
    arrivals contend.  Full circuits are order-2 carriers
    (square = −e, commutes trivially) and cannot express
    anticommutation; commuting would mean independent
    parity bits = scarPar again.
  Precedent: the charge-sign admission law already implements
  same-label-decline/opposite-admit — shells need
  opposite-sheet *co-occupancy* without neutralization.
- Bell closing arm — `bell-internal-switch.mjs` (CLOSED):
  internally generated settings — chaotic quasar zones latch
  (i,j) inside the lattice; shared-past thermalization sweep
  T_past ∈ {0,60,180,400}; zero external dials.  All gates
  passed: signalLeak = 0/300 exact (replay seal), biases
  ~2–3%, I(i:j) ≤ 0.007, zero misfires across ~3800 trials.
  Chaos-decay ledger (heat tap, N=500/cell): I(i:j) =
  0.0000 → 0.0068 → 0.0037 → 0.00004 across T_past — open-
  boundary transport builds inter-zone correlation at cone-
  crossing (~60t) then it self-erases; S ≤ 2.034 everywhere;
  I(source:*) never exceeded the ~0.0014 estimator floor on
  any tap.  Butterfly classification: heat = the lone
  chaotic tap (0.61 flip); mass/phase/flux/pack stable.
  Verdict: the substrate forgets shared past faster than it
  can leak a Bell violation — 't Hooft door closed in-engine.
