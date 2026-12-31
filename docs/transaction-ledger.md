---
title: The Transaction Ledger
audio: /audio/transaction-ledger.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Transaction Ledger: Mechanics of the moore26 Vacuum

::: info Engine era: `moore26` transaction rules (Engine v1)
This is the `moore26` ledger formalization. The same offer-confirm
ontology carried forward into `weyl` v5.4: measurement as a paid
transaction ([Field Guide](/field-guide) ch. 2 & 7; W3/W26b AB
fringes, W28 funded collapse, W31 which-path & port interference,
W36b Landauer firing threshold).
:::

This document formalizes the transaction rules (`chain_share`, `dir_bias`, and the surplus toll) governing the `moore26` engine. These rules dictate how transient kinetic flux weaves stable topological matter, illustrating how local routing protocols scale into quantum field mechanics. The following analysis strictly separates measured integer data from physical interpretations.

## I. The Master Switch: Asymmetric Deposition (`dir_bias`)

**The Mechanic** — The `dir_bias` parameter defines how incoming linear momentum (`nu`) is transduced into bound rotational circulation (`dd`). When a packet is absorbed, this rule determines whether the deposited energy distributes symmetrically or biases toward a specific channel.

**The Physical Proof** — The parameter map cleanly isolates `dir_bias` as the primary driver of bound circulation. At `dir_bias = 0` (symmetric deposition), the test knot failed to retain circulation, yielding `dd = 12`. At `dir_bias = ±256` (maximum asymmetry), the knot successfully built and held a circulation of `dd ≈ 245`.

**The Verdict** — Without a strictly asymmetric deposition rule, the lattice cannot convert linear momentum into bound circulation. `dir_bias` functions as the master switch for the existence of matter on the substrate; without it, topological structures cannot form or persist.

## II. The Chained Relay: Volumetric Routing (`chain_share`)

**The Mechanic** — When a node confirms a transaction, `chain_share` dictates that it forwards a fraction of its flux along the dominant `dd` channel. This mechanism allows signals to propagate node-to-node through dense structure, following established topological rails rather than radiating blindly.

**The Physical Proof (Orthogonal Independence)** — In the interlocked Hopfion probe, two perpendicular `{111}` rings were linked through shared intersection nodes. Both rings survived essentially at their seed values (Ring A: `dd=1436`, Ring B: `dd=1439`). Furthermore, in an anti-parallel intersection test, counter-rotating streams coexisted on the exact same edge pair without canceling, establishing a high-balanced occupancy (a ≈ b).

**The Verdict** — The `chain_share` routing proves that chains negotiate by channel member (axis) rather than by a scalar node bucket. This defines the substrate as a fully directional tensor. It provides the literal structural origin for linear superposition: orthogonal waves can occupy the exact same spatial coordinates without collision, and anti-parallel exchanges can share an edge seamlessly.

## III. The Surplus Toll: Topological Protection & Conservation

**The Mechanic** — To prevent chained routing from acting as a perpetual-motion spin-drive, the engine exacts a toll on `chain_share`. This toll deducts `cnu` exclusively from the winding above the committed pair floor (`min(a,b)`).

**The Physical Proof** — Under legacy pre-conservation rules (no toll), chained re-offers acted as an unbounded pump, driving a knot's `dd` to 7.7 million. A naïve "full toll" overcorrected by consuming the bond itself, collapsing a dimer's circulation to `dd = 3`. The "surplus toll" resolved this entirely: by deducting only from the uncommitted margin, the dimer established a perfectly stable `dd = 519` plateau.

**The Verdict** — The surplus toll formally partitions the discrete ledger into two physical regimes: a protected structural track (the locked, committed bond) and a consumable signal margin (the transient flux). This rule ensures that propagating signals pay their required thermodynamic friction costs exclusively from ambient noise, preventing them from eroding the foundational structure they ride on.

## IV. The Resonant Dimer: Virtual Particle Exchange

**The Mechanic** — The simplest possible bound state is tested by isolating a two-node system, seeding it with balanced, anti-parallel `dd` pointing directly at each other, and injecting a kinetic packet to trigger the `chain_share` routing.

**The Physical Proof** — When 10 packets (1,000 `nu`) were injected into the isolated dimer, the energy did not dissipate into a free-packet orbit. Instead, the two nodes entered a continuous offer-confirm exchange, accreting the packet energy into a self-reinforcing topological bond. This binding energy plateaued at exactly `+219` `dd`.

**The Verdict** — This establishes that a quantum bound state on the `moore26` substrate is not a static geometric shape, but a continuous, active transactional exchange. What continuous perturbation theory abbreviates as "virtual particle exchange" is here a standing two-way offer-confirm handshake: the dimer dynamically ratchets ambient kinetic energy into finite, stable topological tension.

## V. The Vacuum's Price: Measurement as Transaction

**The Mechanic** — Transport is not free. Every hop, the conduit answers a lottery: a flat ~1/8 stochastic floor (`rand & 7 == 0 -> decay=1`) can reclaim one unit of uncommitted flux to `heat`. The answer is history-dependent: a lane's own `winding` record — the ledger of prior transits — grades the odds (wear >= 16/64/256 shifts the drip to 1/16, 1/32, 1/64). The offer that survives arming is escrowed (`incip`), not deposited; it stands an arbitration window (`incipTtl`, default 6 ticks) and either confirms all-or-nothing or thermalizes. The vacuum is not a stage: it is a counterparty with a price list. *(Bounded since: `qVacFlight = 1` (Campaign 3) runs open-vacuum flight lossless — `0.000 nu/link` — and `qWaveGuide` (Campaign 5) balances the coupled ledger to `resid == 0` under `W_QUANT = 2^20`, `SPLIT = 0`; the drip is an occupied-medium tax, not a universal transit tax.)*

**The Physical Proof** — Single-quantum ensemble (120 parallel lanes, one count-1 packet each): survival decayed geometrically to zero inside ~14 hops; captures (winding deposits) landed in 25/120 trials, *all* within 5 cells of the source — a ~4-cell mean free path for unit-level excitations, while count-40 swarms lose only ~2.5%/hop under the same law. The collective "photon" is a statistical object; the unit excitation is microscopic and short-ranged. Mutual exclusivity is mechanical, not statistical: every capture deposited the full `nu` at exactly one site (SPLIT=0 across all trials). An arbitration-window sweep (`incipTtl` 6/8/12: 15/15/20 captures, one outlier at depth 10) showed the binding constraint on reach is flight survival, not negotiation time — the drip, not the expiry.

**The Verdict** — In this substrate, "collapse" is not a primitive: it is the name for a transaction completing. The apparatus boundary problem does not arise because there is no boundary — an absorber is a knot of the same medium, and interacting with it is the same class of event as a quantum crossing a conduit. Decoherence has a mechanism, not just statistics: the environment *is* the counterparty taxing uncommitted transport, hop by hop, from its own records. The open item is the deepest one: whether products of a single scar hold a correlation that survives separation — the Bell-class test a causal substrate can actually run and Copenhagen must hand-wave. *(Update, Campaign 4: answered — boundary-carried `desc[]` records on `oddFrame` sheets hit `S = 2.8281` through lattice-path holonomy, plus heralded swap and reversible erasure; see the [desc-contact archive](/interference/archive/moore26-findings-desc-contact).)*

## VI. Phase as Arbitration: the Standing Field Compares Histories

**The Mechanic** — Every offer carries a born-phase signature `op = nu·age mod 256` — its internal clock advanced by path length, a wavelength `λ = 256/nu` hops. At the absorber the transaction model gained one authored term: at a mass-bearing node (`mass >= qMergeMin`), an offer arming while incipients stand is admitted only if its *frozen* arrival phase (`incipOp`) is within `qMergeGate` of a standing member — otherwise the offer thermalizes (heat, ledger sealed). Phase is compared where the decision is made: arbitration, not clock dynamics. The standing cloud is the offer field; the gate is the absorber's answer.

**The Physical Proof** — On the toroidal two-arm interferometer (12 vs 20 hops, `dphi = nu·8`): in-phase rows are bit-identical to the law-off baseline (six nu, P(B) unchanged); anti-phase rows collapse to total exclusion (0.72→0.00, joint occupancy exactly 0.00 while each arm lives alone). Refusal is purely relational — B-solo flows at 0.65 with zero declines; the same stream is refused only when an anti-phase cloud stands. The knee is a razor step at the authored boundary, smeared only by path jitter (λ vs σ_age); the edge is bistable — phase-opposed clouds never stand simultaneously even while both arms feed.

**The Verdict** — The substrate now has a superposition register: the first place where two transaction histories combine into an outcome that is more than their sum. Honest flags: the merge term is *authored*, not emergent; it is binary and winner-take-cloud, not amplitude arithmetic; and off-route wanderers (the sidescatter halo) arrive carrying real in-phase signatures and are correctly admitted — arbitration reads actual path history, not channel labels. The remaining distance to nature's version: whether products of one scar can carry a shared phase into two separated absorbers — the Bell-class question, now with a phase register to ask it in. *(Update, Campaign 2: answered — `bell-arms.mjs`/`bell-suiteA`/`B` ran separated-absorber phase correlations: `S = 2.000` spacelike, `3.373` along the timelike Jacobi phase wire, severed by a `3³` cut. The shared-phase channel exists but is wire-borne, not action at a distance.)*
