---
title: rel-link-1 — Local Baseline Checkpoint
---

# rel-link-1 — Local Baseline Checkpoint

**Status: FROZEN at `be2de9a`.** Harness:
`script/rellink/rel-link-1.mjs` (plain JS, self-contained, ~500
lines). This is the measured record of the strictly-local toy
substrate specced in Paper 1 §7 — a 16³ FCC lattice where
excitations carry a **2O frame** (the 48-element binary
octahedral group, a finite subgroup of SU(2)) instead of scalar
parity bits, and every register stays local: per-site frames,
per-link trail records, no pair tables, no non-factorizable
books.

The question the baseline was built to answer: *how far does
strictly local tracking go, and what exactly stops at the
boundary?* Every claim below is measured, not assumed — the
file's own output is the evidence.

## The machine as built

- **2O frame register** `F ∈ 2O` per excitation: 24 FCC
  orientations × 2 sheets. The 48×48 Cayley table and inverse
  table are precomputed at init from exact quaternion units —
  every frame update is an O(1) integer lookup.
- **Edge-π gauge**: each of the 12 FCC edge directions carries
  its own 180°-rotation lift — direction `(1,1,0)` ↔ quaternion
  `(i+j)/√2`, a pure-imaginary unit element. Opposite
  directions are automatically inverses, so backtracking
  restores F for free.
- **Carrier split** (the design fact that resolved the spec's
  internal contradiction): order-2 and order-4 structure land
  on *different* carriers — square plaquettes carry the
  double-cover flush (`[q_a,q_b] = −e`: one circuit flips the
  sheet, a second restores it; 360°→−1, 720°→+1), while
  anticommutation lives on 2-hop corner orderings (`a→b` vs
  `b→a` to the same site differ by −e — conjugate sheets are
  literally the two ways around a vertex) and on {111}
  triangular plaquettes (order-4 holonomies — real
  geometry-dependent gauge curvature). An order-2 central
  element commutes with everything, so no single loop could
  have carried both jobs.
- **Contact exclusion** — group center, not a flag: at
  co-location, `ΔF = F₁⁻¹F₂`; `ΔF=+e` blocks (identical
  state), `ΔF=−e` admits (conjugate sheet → co-occupy),
  other ΔF admits (distinguishable orientation).
- **Link trail state**: each directed edge record holds the
  last traversal's group element + wear age; records decay.
  This is the conduit register the bond test rides on.
- **Tick-budget dilation**: internal cycle rate
  `max(0, B − h·hop)/B` — motion taxes the internal clock,
  authored-linear.
- **Networking ontology**: mechanics described as lanes,
  slots, port contention, conduit state; 2O/spinor vocabulary
  used only where it names a falsifiable group-theoretic
  claim (circuit flip, anticommutation, center-sameness).

## Measured results

### Litmus #6 — cross-axis anticommutation (VERIFIED)

Table identity: `i²=j²=k²=−e`, `ij=−ji`, `ik=−ki`, `jk=−kj`;
order spectrum confirmed — π-face lifts order 4, `(1+i)/√2`
lifts order 8, diagonal lifts split 8×ord-6 + 8×ord-3 (the
double-lift structure {r,−r}). On the lattice, the order-4
carrier is corner path-order: two orderings to the same
endpoint land in conjugate sheets.

### Contact exclusion & shell capacity (MEASURED)

- Scripted arrivals `e, −e, i, −e, e` admit `+ + + − −`
  exactly as the center rule dictates.
- Random-frame arrivals at one site saturate at **exactly 48
  states = 24 orientations × 2 sheets** (t≈184, consistent
  with coupon-collector), all {F,−F} doublets present.
- Live lattice (64 same-parity walkers, 400 ticks): ~500
  denied hops; dominant emergent loop = 6-hop/−e holonomy;
  multi-occupant sites all conjugate-sheet or distinguishable.

### Tick-budget dilation (MEASURED)

Age ratio of fast (30) vs still (32) walker populations:
**0.751** vs theory 0.750 at B=16, h=4 — linear authored
dilation, the CA-honest version.

### Conduit-carried bonds — local Litmus #5 (MEASURED)

A non-central bond `ΔF₀=k` minted at contact (central `−e`
is conjugation-invariant — a pure sheet bond survives any
transport trivially; orientation is the measurable content).
Members separate along a corridor writing trail records; the
relative frame is computed **strictly** by multiplying stored
transporters along the physical chain:

`ΔF_cov = F₁⁻¹ · (Π u_link) · F₂`

- While the conduit lives, transport is **exact** — the
  product matched `g_B⁻¹·g_A` every coherent tick; `ΔF_cov =
  g_A⁻¹·k·g_A`, diverging from the inert non-local ruler
  `F₁⁻¹F₂` (logged as control, never used in dynamics).
- Decoherence is conduit failure, not fidelity loss. Two
  channels: **decay gaps** (low traffic can't re-wear the
  tail; first break ~sep 18 at τ=15) and **scrambling**
  (heavy traffic's reverse-crossings overwrite transporters;
  break ~sep 26 at 64 roamers).
- Traffic is double-edged: at τ=15, raising roamers 8→64
  *extended* coherence 50→129 ticks by refreshing the
  corridor even as scrambles grew 0→88.
- **`L_coh` = conduit lifetime vs separation rate.** The bond
  survives separation only while a maintained physical
  channel connects the members; beyond it, "the pair's
  relative frame" is undefined locally. The shared invariant
  is channel-borne — the local answer to the separation fork.

### Fill-order probe (HONEST NEGATIVE)

Trap-site + attractor, 5 seeds: median {F,−F} arrival spacing
~15±4 vs uniform ~16; ΔF=−e channel at exactly the uniform
~2%; flat ΔF spectrum. **Uniform coupon-collector filling —
no mode ordering.** The frame + contact rule cannot produce
shell structure: capacity lives in the eigenmode basis, not
the element basis — which motivated the wave-mode test.

### Wave-mode spectrum — the {2,2,4} ladder (MEASURED)

The decisive test: a quaternion spinor `ψ_x ∈ ℍ ≅ ℂ²` per site
on the 12-vertex cuboctahedral shell (its perimeter edges ARE
FCC edges — no invented geometry), hopping transported by the
edge-π gauge via left-multiplication. Pure-imaginary U gives
Hermiticity for free (operator asymmetry exactly 0); the real
48×48 operator is exactly the 24-mode complex rep doubled.

- **Scalar control (U=1)**: degeneracies {2,6,6,10} —
  ordinary-irrep multiplicities (contrast baseline).
- **2O-gauged, 12-site shell**: six levels, **all at complex
  multiplicity exactly 4** (24 = 6×4) — Γ8-class spinor
  multiplets, zero levels at ordinary-irrep multiplicity.
  Eigenvalues {1.268, 2, 3.268, 4.732, 6, 6.732} =
  {3−√3, 2, 5−√3, 3+√3, 6, 5+√3}. Mirror-symmetric about
  λ=4 (exact chiral symmetry: inversion negates every
  pure-imaginary transporter, `PAU P⁻¹ = −AU`); ground state
  gapped (λ_min = 3−√3 — {111} holonomy flux lifts the
  constant mode the scalar control has at λ=0).
- **13-site FCC ball** (core vertex + radial edge-π bonds,
  w=2 — a core spinor is pure Γ6 by Schur, so radial coupling
  probes only Γ6 shell modes): the Γ6⊕Γ7 accidental
  degeneracies split into the full ladder —
  **3Γ6 + 2Γ7 + 4Γ8 = 5 dim-2 doublets + 4 dim-4 quartets =
  26 modes**. Γ7 doublets pinned at 4+w±2 = {4.0, 8.0}; all
  four Γ8 quartets matched 4+w±(1±√3) to 4 decimals; the
  three Γ6 doublets {2.587, 7.035, 26.378} sum to the exact
  trace 36.000.
- **Dynamics**: the local wave update
  `ψ(t+1)=2ψ(t)−ψ(t−1)−αLψ` reproduces every spectral line —
  all 6 shell lines and all 9 ball lines via FFT of the tick
  series (<1% off `acos(1−αλ/2)`), including the
  core-dominated mode once probed at the center.

**Verdict**: shell capacities `{2,2,4}` are a *spectral*
property of the gauged wave operator — realized exactly, with
no authored shell table — and are invisible to element-basis
walkers. The negative and positive results close the same
question from both sides.

## Coverage ledger — the four spinor jobs

| job | status |
|---|---|
| (i) Z₂ double cover | covered mechanically — frame, not tag |
| (ii) two-per-mode pairing | covered via group-center exclusion + spinor multiplets |
| (iii) continuous SU(2) rotation | partial — 24 discrete non-commuting orientations, not the Bloch sphere |
| (iv) chirality/boosts | uncovered — no Lorentz mixing on this substrate class |

## Arm B — books vs bounds (MEASURED, rel-link-2)

The deferred item ran: `rel_parity ∈ 2O` bond books and every
readout style the substrate offers, against the Bell/CHSH bound
under strict isolation. Harness: `script/rellink/rel-link-2.mjs`,
sharing the frozen tables via `script/rellink/lib/rlcore.mjs`.
Design constraint from the review: **where a joint record
physically resides decides the outcome a priori** — an
endpoint-resident book is shared classical randomness (LHV,
S≤2 regardless of 48 states), a conduit-resident book is a
carrier (bounded by L_coh). The falsification matrix measured
each branch plus the sequential-read arms.

**Cell A — the LHV orbit optimum (exact).** Joint record
`F_B = R·F_A`, detector = compose a setting element then bin by
a balanced 12+/12− orientation partition (body-diagonal z-sign).
`E(δ) = mean_F out(F)·out(δ·F)` exact over all 48 frames:
masked reads give a **trit-valued correlator {+1,−1,0}** on the
24-orientation orbit (4+4 classes nonzero); live-sheet reads
distinguish conjugate lifts maximally
(`max|E(δ)−E(−δ)| = 2.0` — the discrete spinor signature).
Exhaustive 48⁴ search: **S_max = 2.0000 for every bond and
partition** — the LHV bound saturates but never exceeds.
48-state local data changes nothing, as predicted.

**Cell B — transport decorrelates the book.** Minted pairs
delivered S=2.0000 at T=0 (sanity), S=0.175 after T=10
independent walks (mean sep 6.1 links): each wing's frame picks
up its own path holonomy, so the delivered joint statistics
decohere — the endpoint book is unusable past mint unless a
conduit tracks it (the L_coh point again, from the book side).

**Cell C — the conduit book is a signal channel.** Outcome-
parity stamps (`gA·i` if +, `gA·e` if −) injected at A's tip
walk the maintained corridor at 1 link/tick. Sweeping B's read
delay: **S = 2.0000 for every pre-arrival dt, then S = 4.0000 —
the algebraic PR-box corner — the tick the stamp arrives**
(argmax over the signal correlator `f(a,b)=½[out(b·u·a·i)−out(b·u·a)]`
found a perfect corner at settings `[0,4,0,13]`). Marginals stay
flat (dNS ≈ 0.05, noise) — an outcome-only signal, the same
signature as moore26's remnant collar — and a severed conduit
restores S = 2.0000. Latency = conduit length, carrier = the
trail record itself.

**Cell D — sequential element reads.** Exact over all 48 frames:
order-sensitivity exists iff the commutator is non-central;
**a −e commutator flips 0/48 masked reads but 48/48 live-sheet
reads** — the carrier-split result echoing at the measurement
layer (order-2 structure invisible at orientation level).
Non-central commutators flip masked reads 48/48.

**Cell E — the first non-commuting measurement pair.** Site
projectors × multiplet projectors on the 13-site ball's {2,2,4}
alphabet: `max‖[P_i,S_x]‖_F = 1.054`, sequential orders are not
interchangeable (`|P·S ψ|²=0.0128` vs `|S·P ψ|²=0`), and an
unrecorded site read dephases the multiplet alphabet to the
dimension-weighted uniform {1/13, 2/13} (L1 shift 1.538).
Projective mechanics exists — spectrally, exactly where the
{2,2,4} capacities live.

**Verdict.** The capability map: Z₂ sign → nothing; 48-state
orientable frame → non-commutation (cell D/E) but no nonlocal
book; conduit record → a carrier-borne PR box with flat
marginals. The missing ingredient stands as predicted: a
non-factorizable record with unbounded reach cannot live on a
strictly local zero-storage substrate — that is the finding,
not a defect. And a mechanical bonus for the EOS work: cell A's
readout (compose setting → bin ΔF class) IS the decision
function a group-valued membrane needs — a ΔF-class-gated wall
is now a built primitive, not a sketch.

Also recorded: `moore26`'s `phase`/`bondPar`/`scarPar`
fragments are shards of the missing full frame — the
consolidated register is **2Oh** (orientation × sheet ×
handedness, 96 states) for a future engine-side build.
Convention note for that build: adjoining inversion to 2O
gives the crystallographic double group **O_h^D = 2O × C2**
when P commutes with rotations and P²=+1 (splitting
{Γ6,Γ7,Γ8} into even/odd g/u parity pairs); relativistic
Pin±(3) lifts instead choose reflections squaring to ±1 —
name the choice up front so the 2Oh Cayley table is
unambiguous.

**CONVENTION LOCKED (pre-bravais): O_h^D = 2O × C2.**  P is
central, P²=+1, orientation/sheet/parity independently
gateable — the ΔF-membrane work showed class-membership is
the operative gating register, and the separable shard
structure mirrors moore26's bondPar/scarPar.  Pin± remains a
possible later group-map swap if reflection-squared=−1 is
ever earned by the ledger; it is not the fork's baseline.
Two cautions carried into bravais: (a) 96 states/site is
still a CLASSICAL bit budget — joint states stay Cartesian
products, spacelike CHSH on local registers stays ≤2
(Cell A bound is architectural, not alphabetic); (b) latch
rules on 2Oh must be restricted to covariant group/coset
operations — arbitrary 96-element indicator subsets encode
the audit-proof 3-bit counterfeit trivially.

## Arm C: the ΔF membrane — orientation-selective boundaries measured (rel-link-3.mjs)

The contact rule (ΔF = +e blocks, else admit) makes painted frames
a SET-MEMBERSHIP filter: a pinned occupant F_w blocks exactly the
arrivals landing on F_w.  A wall painted with set P is a notch
filter in frame space — the primitive the group-valued EOS
membrane needs.  Fixture: two painted planes (x=4,12; 256 even
sites) sealing a 7-plane slab on the 16^3 torus; 64 roamers,
rel-link-1 trail-wear dynamics, 400 ticks.

Exact permeability spectrum (no dynamics needed — blocked
channels are a coset intersection): mean block/attempt = |P|/48
uniformly; but the PER-FRAME structure is quantized —
{0:36,1:12} for |P|=1 (36 frames never blocked, 12 have exactly
one blocked channel), {0:24,4:24} for Q8, flat 6/12 for the
+sheet band, flat 12/12 for all-48.

Live results:

  paint    | escaped | wall entries | entry -sheet share | wall-adj pileup
  none     |   36/64 |    1607      |   0.490            |   6.2
  doublet  |   47/64 |    1708      |   0.504            |  19.5
  Q8       |   45/64 |    1576      |   0.520            |  20.2
  sheetP   |   30/64 |     166      |   1.000 EXACT      |  12.2
  speckle  |   45/64 |     542      |   0.476            |   4.7
  seal48   |    0/64 |       0      |     —              |  13.2

Three measured design rules for the EOS membrane:

1. SELECTIVITY IS EXACT.  sheetP admitted ONLY -sheet arrivals —
   166/166 entries, zero leakage of the painted band.  A
   frame-painted wall physically separates the two sheets: a
   working analog of a chirality-selective domain wall, sharper
   than moore26's Z2 bondPar membrane (which only sorts signs).
2. PARTIAL MEMBRANES PILE UP, THEN LEAK HARDER.  Blocking even
   2/48 of arrivals triples wall-adjacent density (19.5 vs 6.2);
   the piled crowd retries channels until one lands outside P —
   the pressure front RAISES the attempt rate, so escapes go UP
   under partial paint (47 vs 36).  Membrane resistance is not a
   flux divisor; it's a compressible queue that pays back in
   throughput.
3. DISORDER DEFEATS SELECTIVITY.  Speckle paint (random frame
   per site) blocks the same mean fraction but leaks 3x the
   entries of uniform paint — per-site notches don't cohere.
   For the EOS wall: membrane selectivity wants a UNIFORM
   painted class, not a statistically-mixed soil.

## Arm D: the Γ⊗Γ benchmark — the alphabet is Bell-complete (rel-link-4.mjs)

Question: granting a bipartite joint state Ψ ∈ Γa ⊗ Γb of two
multiplet systems, does the substrate's NATIVE observable alphabet
reach Tsirelson?  Method (exact, no state search): for dichotomic
axis observables O_n = sign(J_n) built from the irreps' own spin
generators (Γ6/Γ7 = spin-1/2, Γ8 = spin-3/2), the CHSH operator
B = A0(B0+B1) + A1(B0-B1) obeys B² = 4I − [A0,A1]⊗[B0,B1], so
||B|| = sqrt(4 + α_A·α_B) with α = commutator spectral norm —
the norm depends only on each wing's own axis pair.  The 13 FCC
axes were scanned per wing per irrep (realified reps, Jacobi
eigendecomp, max|O²−I| ≤ 1.4e-15 verified).

Measured commutator angle laws (QM spin-1/2 reference 2sin θ):

  Γ6/Γ7:  α(θ) = 2sinθ EXACTLY at every binned angle
          (45deg: 1.4142/1.4142; 90deg: 2.0000/2.0000; n=78 pairs)
          max α = 2.0000 at face-vs-edge (e.g. z, xy+), 90deg.
  Γ8:     INVERTED law — α peaks at 45deg/135deg (1.9961),
          1.86-1.95 across the diagonals, and FALLS to 1.0000 at
          90deg.  max α = 1.9961 at [y, xy-] (135deg).

Max CHSH (supremum over all bipartite states):

  Γ6⊗Γ6   2.8284  = 2√2 exactly  — BELL-COMPLETE
  Γ7⊗Γ7   2.8284  = 2√2 (Γ7 is Γ6's operator family + sign twist)
  Γ6⊗Γ8   2.8270  deficit 0.0014
  Γ8⊗Γ8   2.8257  deficit 0.0028  (α_max=1.9961 < 2 caps it)

Verdict: the {2,2,4} spectral sector reproduces quantum-strength
correlation EXACTLY on the spin-1/2 multiplets — the FCC
face-vs-edge axes natively contain the optimal 90deg commutator
config.  Combined with rel-link-2's factorized bound (S≤2 on
local registers), this pins the entire gap between the substrate
and QM at ONE coordinate: joint-state factorizability.  Not
projective structure (present, exact), not observable angle law
(present, exact), not conditioning strength (measured, 3.73 on
moore26) — only the tensor product itself.  "Shared knowledge"
that lives in neither wing is precisely a non-product state; no
per-site register — 48, 96, or a full local wave — can hold it.
For bravais: do not re-measure spacelike CHSH on local 2Oh
registers — it stays ≤2 by architecture, not by alphabet.

## Arm E: bravais-1 — the O_h^D register and its covariant latch census (rel-link-5.mjs, bvcore.mjs)

The fork's substrate: 96 elements (g,p) with g in 2O, p in {0,1},
product (g,p)(h,q) = (gh, p xor q) — P=(e,1) verified central,
P²=+e.  Order census: o1:1 o2:3 o3:8 o4:36 o6:24 o8:24; 113
subgroups (|2|:3 |3|:4 |4|:19 |6|:12 |8|:31 |12|:12 |16|:19
|24|:5 |32|:3 |48|:3); 16 element conjugacy classes
(1x4, 6x6, 8x4, 12x2).  g/u split: every 2O irrep doubles into
(Γk, s=±1) with P -> s·I — parity gating independent of
orientation and sheet, as designed.

The covariant latch census (subgroup cosets + parity + sheet +
conjugacy classes — the restricted family Gemini's criterion
mandates, since arbitrary 96-element subsets encode the audit-
proof 3-bit counterfeit trivially):

  index-2 subgroups: EXACTLY 3 binary coset partitions —
    {2T x C2 / chi-kernel lift, 2O x {0} (parity-even), chi-p
    diagonal} — and all three pairs are mutually INDEPENDENT.
  index-8 subgroups: 12 order-12 subgroups each partition the
    register into 8 equal cosets — 3 clean bits in ONE covariant
    readout.
  joint refinement: 12 triples of covariant partitions reach
    exactly 8 equal cells of 12 elements.

Verdict — the restriction does NOT remove the capacity: the
(s1,s2,s3) bit budget exists inside the covariant family (two
independent constructions).  The moore26 lesson relocates one
level deeper: register expressibility != dynamical realizability.
The remaining physical question is whether local pair-minting
under covariant update rules can deliver correlated coset
memberships to both wings — that is the bravais experiment
proper, and the census gives its exact latch alphabet.

### Cell B addendum — WHO is the winning state?  (the conservation-singlet test)

Rebuilt the optimal Γ6⊗Γ6 CHSH operator (A=B={z, xy+}) as a
complex 4x4, extracted the +2√2 eigenvector psi*, and tested the
g⊗g-invariance hypothesis (that the maximizer IS the unique
2O-singlet — conservation enforced jointly on the pair).

Measured: psi* is NOT the canonical |psi-> in the raw basis, but
it is maximally entangled (rho_A = I/2 exactly, Tr rho²=0.5), and
extracting the local gauge u (psi* = (u x I)|psi->, u unitary to
1e-14) gives:

  |<singlet|(u+ x I) psi*>|^2 = 1.000000
  max_g ||(u g u+ x U_g) psi* - psi*|| = 2.5e-14  over all 48 g

So the winning state IS the singlet up to an independent local
unitary on one wing — in its own frame it is exactly the state
invariant under simultaneous conjugated rotation of both wings.
This confirms the conservation-symmetry engine reading: 2sqrt2 is
the correlator of a conservation law enforced JOINTLY on the pair
across non-commuting axes, where a classical per-wing committed
axis caps at S<=2.  The irreducible difference from the local
lattice is not hidden steps — it is that the joint singlet never
commits to a per-wing vector.  (Leggett-Garg / temporal-CHSH arm:
sequential non-commuting projector reads on ONE register — the
rel-link-2 Cell D machinery — is the other physical route to the
same number; it needs no tensor product at all.)

## Arm F: the temporal arm — 2sqrt2 on ONE local register (rel-link-6.mjs)

The conservation-symmetry engine splits into two physical
mechanisms, and this arm measures the temporal one: LG4 (4-time
Leggett-Garg / temporal CHSH) — sequential dichotomic reads
sign(J_n) on a SINGLE multiplet wave, collapse update between
reads.  Sequence z -> xz+ -> x -> xz- (45/45/45/135 deg), 40k
trials per ordered pair.

  A. algebra: E_ij = a_i·a_j exactly -> LG4 = 2.8284 (prediction)
  B. Gamma6 wave, simulated projective sequence:
     E = [0.7116, 0.7069, 0.7098, -0.7089] -> LG4 = 2.8373
     — the projective 2sqrt2 REPRODUCED on one local register.
  C. classical control (non-invasive reads of a pre-existing
     frame): LG4 = 2.0000 mean, per-sample max = 2 — the
     macrorealist bound holds exactly.
  D. invasiveness audit: mean |P(A3|read A2) - P(A3|no read)|
     = 0.2652 != 0 — the intervening read genuinely mutates the
     register; the violation mechanism is the mutation itself.
  E. Gamma8 (spin-3/2, sign(J_n) on a 4-dim wave):
     E ~ +-0.53 -> LG4 = 2.1215 — above macrorealism, below
     Tsirelson (the sign read on j=3/2 is not a clean 2-level cut).

Verdict: S = 2sqrt2 IS reproducible with purely local data and
local rules — but only in the TEMPORAL reading: the conserved
register interrogated at non-commuting times.  It is
contextuality (Leggett-Garg violation via projective
invasiveness), not nonlocality — cell D's nonzero mutation is the
quantitative fingerprint distinguishing it from a spatial Bell
test.  The two mechanisms partition cleanly:

  temporal: joint conservation over TIME on one register —
            present natively in the multiplet sector (2.84 ~ 2sqrt2)
  spatial:  joint conservation across WINGS (the g x g singlet) —
            needs the tensor product; unreachable by local rules
            (factorizability bound S <= 2, rel-link-2 Cell A)

## Arm G: bravais-2 — the entangling-gate census + mint/separate/audit (rel-link-7.mjs)

The time->space conversion theorem tested end-to-end: temporal
correlator -> spatial correlator costs exactly one non-factorizable
two-site gate plus coherent transport.

GATE CENSUS on Gamma6 x Gamma6 (C^4 pair space):

  Class I [V, U_g x U_g]=0: the commutant span{I,SWAP} =
    span{P_singlet, P_triplet} contains the unitary family
    V(phi)=cos(phi/2)I+i sin(phi/2)SWAP — Heisenberg exchange /
    sqrt-SWAP.  Measured: covariance err 0.00e+0 on all 48 g,
    unitarity exact, C(phi)=|sin phi| on |01> reaching C=1.0000 at
    phi=pi/2.  (Corrects the earlier claim: only the REAL commutant
    basis {+-I,+-SWAP} is non-entangling; the full unitary family
    contains the single most natural strictly-covariant entangler.)
  Class II classical-frame control: separable by construction
    (every component a product -> cq mixture, C=0).  Entangles only
    if the frame itself is a coherent wave.
  Class III projector-conditioned (P_z-split on A x {e,j}-lift on
    B): C sweeps 0 -> 1.0000 as the A-wing input tilts to theta=90deg
    — entangles whenever the projector split is balanced and the
    lifts are orthogonal.

MINT -> SEPARATE -> DELIVER (pair-level joint wave Psi_AB in C^4,
transported by local hop operators U(g_c)xI / IxU(g_c) along
independent lane walks; TR=2000, T=0..32):

  per-path concurrence = 1.0000 at every T (local unitaries cannot
    untangle)
  S_fixed (13-axis readout): 2.8284 INVARIANT at every T — the
    transport holonomies live in 2O, and 2O conjugation permutes
    WITHIN the 13-axis alphabet (O is exactly its symmetry group),
    so the optimal quadruple always lands back on a measurable
    axis.  Gauge scrambling is confined to the alphabet's own
    symmetry — a substrate-specific shield, better than predicted.
  S_tracked (holonomy-compensated readout): 2.8284 exact,
    inverse-construction residual ~1e-15.
  S_ensemble (orbit-mixed): collapses to ~0.08-0.36 by T=1 —
    rho_bar -> I/4; the decoherence is real at ensemble level.
  audit: delivered marginals |2P(A_z+)-1| max = 2.66e-15 —
    EXACTLY flat; for the first time an S>2 pair passes the
    dashboard legitimately, because the state genuinely is not
    factorizable.

VERDICT — the conversion works: the substrate's covariant gate
family contains real entanglers (sqrt-SWAP at C=1; Class-III
projector lifts at C=1), and lane transport delivers an
audit-clean Tsirelson pair at any T — either by path tracking or
(for this alphabet) by the axis set's own 2O-covariance.  The
CS trade denominated: one non-factorizable two-site gate +
coherent transport = the joint state.  What remains outside every
measured mechanism: minting the pair WITHOUT a gate — i.e.
emergence of the joint state from vacuum dynamics rather than an
applied isometry.

## Arm H: the emergence test — dynamics mints the pair (rel-link-8.mjs)

Class I's sqrt-SWAP is not an authored gate: V(phi) =
exp(i(phi/2)(SWAP-I)) is continuous-time Heisenberg exchange, the
UNIQUE 2O-covariant nearest-neighbor interaction (sigma_i·sigma_j
= 2 SWAP - I).  This arm tests whether the emergence gap is
dynamical or representational.

A. exchange collision |01> under H=sigma.sigma for contact time tau:
   U(tau)=e^{it}(cos2t I - i sin2t SWAP); measured C(tau)=|sin 4tau|
   exactly -> C=1.0000 at tau=pi/8.  The singlet is minted by a
   single collision, unauthored.

B. the representation boundary — identical collision, two engines:
   per-site registers (project to marginals): S_proj <= 1.9142
   (drops to 0.0000 at C=1 — the marginal of a maximally-entangled
   state is I/2, leaving NO joint information per site);
   joint-sector bond kept: S_joint reaches 2.8284 at tau=pi/8.
   The boundary between S<=2 and S=2sqrt2 is representational,
   not dynamical — measured, not argued.

C. corridor arm — blind S_ensemble vs transport structure
   (independent spatial paths, engineered vs random holonomy,
   TR=2000, canonical-singlet mint):
   matched corridor u_A=u_B: S_ensemble = 2.8284 AT EVERY T
   (mean sep 0 -> 7.9 links) — the singlet's u x u invariance
   delivers blind, untracked Tsirelson across arbitrary separation
   on parallel-transport lanes.
   disordered corridor: S_ensemble collapses to 0.06-0.39 —
   ensemble mixing is real when holonomies differ.

EMERGENCE VERDICT: the substrate needs exactly two things it does
not currently have — (1) a collision event that triggers exchange
   (the 2O-covariant 2-body term exists uniquely; the engine has
   no Γ6-wave collision channel yet), and (2) a data structure
   that keeps the joint sector alive afterward (a sparse pair-bond
   ledger, not per-site NodeState).  Everything else — the
   alphabet, the corridors, the readout — is measured working.

rel-link-8 audit (post-commit): all math claims independently
re-verified — exchange eigen-form == closed form, C(tau)=|sin4tau|
exact; Eab readout correct (singlet E_zz=-1, E_45deg=-0.7071,
optimal CHSH=2.8284); u x u invariance on gauge elements 2.2e-16.
Hygiene fixes: unused eigVec import + dead lambda in exch() +
usage comment now matches actual RL_TR/RL_SEED env interface
(same fixes applied to rel-link-7). Full rerun reproduced all
tables after cleanup.

rel-link-8 addendum (Gemini's catch, verified): the raw exchange
mint produces a 50/50 singlet-triplet superposition — |01> =
(|Psi+>+|Psi->)/sqrt2 and H=sigma.sigma conserves S^2, so unitary
exchange CANNOT mint a pure S=0 state from a product state.
Verified: minted |Psi> decomposes |triplet|^2 = |singlet|^2 =
0.500000 exactly.  Dynamical consequence measured in Cell C: the
raw minted state breaks the blind-corridor shield (u x u rotates
the triplet component, S_ensemble ~1.0); only after a local gauge
to the canonical singlet does matched-lane delivery hold 2.8284.
So: unitary exchange supplies the C=1 entanglement; spin-0 sector
selection (AFM ground-state relaxation or a conserved S=0
fracture) supplies the u x u invariance.  Two different
mechanisms, two different absences in the engine.

rel-link-9 (bravais-3): ΔF membranes on O_h^D = 2O x C2 (96 els).
PORT CONVENTION: BVG[c] = (GAUGE[c], c&1) — the 12 FCC channels
are 6 inversion pairs, the reversed edge is P-conjugate, so odd
channels carry ungerade transport; out-and-back along one edge
nets holonomy P.  g/u parity is a Z2 transport-winding variable,
not a painted label.  GAUGE elements sit on alternating sheets
(even c +sheet, odd c -sheet) — two quadrants reachable per hop.

A2 orthogonality certs (exact, 96F x 12c, no dynamics):
  sheetM : (+,g)=0.000 (+,u)=0.000 | (-,g)=1.000 (-,u)=1.000
  parityU: (+,g)=0.000 (+,u)=1.000 | (-,g)=0.000 (-,u)=1.000
  classF : 0.042 in all four quadrants (rotation-class only)
  joint quadrants each hit their own cell 1.000, others 0.000
  — zero cross-talk between the three gate axes, exact.

B live lattice (T=400, K=64, sealed two-wall slab):
  regression lock: sheetM entry census [96,98,0,0] — 100%
  painted-band rejection; parityU [45,0,65,0] — zero ungerade
  transmission.  speckle96 leaks uniformly [330,314,296,317] —
  uniform-vs-disordered contrast holds on both new gates.
  escapes/64: none 38, classF 49, sheetM 25, parityU 22,
  quadrants 28-36, speckle 43, seal96 0.

C EOS pileup (wall-adjacent / mid-slab density):
  none 4.2/4.7 (flat), classF 11.0/1.7 (4-el notch: retry churn),
  sheetM 7.0/10.6 (mid-heavy — re-channels state not walker),
  parityU 12.5/13.1, Qsm_g 12.7/5.4, Qsp_u 13.3/6.3,
  Qsm_u 13.0/8.6, speckle 8.5/9.8, seal96 14.0/3.5.
  The three 24-el quadrants sustain near-identical back-pressure
  (12.7-13.3 adj) — same-size paint, same EOS mechanics,
  independent of which quantum number is gated.

rel-link-9 BVG A/B (Gemini's reversibility catch — confirmed):
link reversibility U(-v)=U(v)^-1 requires paired FCC edges to
share the parity bit; BVG[c]=(GAUGE[c],c&1) gave paired edges
OPPOSITE parity -> out-and-back nets P, not e (cert: BROKEN
12/12 edges).  --bvg flag added; both uniform lifts are exact.
  c1   : parity ratchet (b9a2999 table, kept for reproduction)
  allp : (GAUGE[c],1) — Z2 flux vacuum, hop always flips g/u
  flat : (GAUGE[c],0) — flat vacuum, parity conserved (NEW DEFAULT)

Fingerprints and verdicts:
  * Cell A: parityU spectrum goes granular {6:96} under c1 to
    binary {0:48,12:48} under both uniform lifts — same 0.500
    mean, all-or-nothing per frame under uniform parity.
  * sheetM's mid-heavy profile is GENUINE wall geometry, not
    ratchet artifact: persists under allp (mid 10.2).  It inverts
    under flat (adj 20.7) — the parity law reaches the sheet
    sector only through the walker-walker contact term (96-el
    equality), so single-particle sheet blocking is parity-blind
    while many-body pileup is convention-sensitive.
  * Under flat, parityU becomes a permanent-exclusion species
    filter: ungerade walkers can NEVER enter (entries [567,0,
    580,0] all gerade) and pile to adj=32.7 — the strongest EOS
    back-pressure of any wall tested, exceeding seal96's 13.6.
    Matches O_h physics (Gamma_g/u conserved in open vacuum,
    flipped only at defects) -> flat is the baseline; allp kept
    as the Z2-flux-vacuum alternative.
  * Even the paint-free control shifts with parity law (mid/adj
    4.7/4.2 vs 9.0/5.0 vs 8.3/6.0) — the convention is a
    vacuum-physics decision, not just a wall detail.

rel-link-10: the pair-bond ledger — executable spec for the
engine-side joint-sector data structure (the second absence from
the rel-link-8 emergence verdict).  lib/wave2.mjs lifts the
Gamma6/C4 algebra shared by the harnesses.

THE LEDGER: waveTab (site -> C^2, sparse free waves) + bondTab
(id -> {psi:C^4, wA, wB, born}).  mint on co-located waves
(psi=exch(psiA x psiB, tau=pi/8)); wing hops apply u6(g_c) to its
side only (local unitary, C conserved); strictly 2-body cap;
dissolve on measurement.  Engine port: bondTab is a side
allocation keyed by node pair — NodeState needs only a handle.

Measured (TR=2000, canonical sector mint + A-gauge diag(1,-i)):
  canonical+matched   : S_ensemble=2.8284 AT EVERY T (sep->7.8),
                        C/path=1.0000, max|marginal|<=2.2e-16
  canonical+disordered: decays 0.10-0.28 (I/4 mixing)
  RAW mint + matched  : suppressed — only the singlet half is
                        u x u-invariant; the triplet half mixes
                        toward E_trip=(a.b)/3 (observed 0.1-0.36
                        and climbing — the sector-selection
                        footnote running inside the ledger)
  Cell D: same bonds -> joint-sector S=2.8284, per-site-marginal
          readout S_proj=0.0000.  44,002 mints/dissolves, zero
          resident — O(#bonds) memory, not O(sites).

The boundary is now stated inside the data structure: S>2 happens
exactly where the joint sector has an address.  What the ledger
still needs from the engine to be NATIVE rather than simulated:
(a) a wave register per carrier (the Gamma6 spinor — moore26's
phase register is U(1), not C^2), and (b) a collision event that
routes through the exchange term (packet coalescence is the
candidate trigger).

spinor-map (moore26 -> Gamma6 mapping study, first pass):
Gemini's kinematic correction applied — the C2 manifold is a bound
lump's (w-hat in S2, gamma in 720deg cover), NOT per-site
phase x parity x sheet (abelian bits can't rotate continuously).

Extraction: w = L/|L| over lump cells (L = sum (r-rbar) x v_cell,
v_cell = net winding directedness); g = mass-weighted circular
mean of phase[] (0-511).  Seed: vortex-textured R=3 ball (mass
256, directed winding on the edge channel nearest axis x r).

A. extraction VALIDATED: vortex lump holds w=(0,0,1.000) exactly,
   |L|=53760 stable 120t, |V|=0 (pure circulation).  gamma needs
   qPhaseAdv on (default off — the bound clock is dormant): with
   phase_adv=4, g advances (-0.49 -> -0.39/20t quiet).

B. transport gate — NEGATIVE for this carrier: under face/edge
   kicks w translates RIGIDLY (1-w.w' <= 0.001, disp ~0.4-0.5/60t);
   gamma advances by internal clock, not holonomy (dg advances
   even at disp=0).  No spinor-transport signature: the lump's
   internal frame does not respond to translation direction.

C. collision gate — BLOCKED: adjacent vortex pairs (sep 8,
   aligned AND anti-aligned) are completely inert for 100t —
   masses frozen, axes frozen, no merge/annihilate/exchange.
   Pure bound lumps have no active collision channel; moore26
   interaction runs through the packet/incipient layer, which
   these bodies don't source.  Gate B needs either a mobile
   species carrier or packet-mediated overlap.

Reading: the kinematic map works; both dynamical gates are
closed on the vortex-lump carrier — w is a rigid vector under
transport, and bound lumps don't collide.  The next probe is a
MOBILE wound species (walker/glide) or lump+packet-bath overlap.

---

## rel-link-11 : entity-anchored pair bonds (the category fix)

Harness `script/rellink/rel-link-11.mjs` (RL_TR=2000, canonical mint).

THE ANCHOR FIX: every prior harness keyed the bond on coordinates
`(siteA, siteB)` — but sites don't move and winding can't hop.
moore26's own architecture names the alternative: the walker triad
is "a relation, not a transported object" — composite identity
persists while cells turn over.  So `bondTab : (entityA, entityB)
-> {psi, born}`; the record NEVER moves — the entities move
themselves and the wings stay referenced by handle.

THE MINT — adjacency, not co-location: exchange is nearest-neighbor.
Two wave-bearing members on ADJACENT sites bond; wings are born
already-separated on parallel lanes.  This also gives the corridor
its clean physical form: two entities on parallel rails hopping the
SAME channel accrue u_A = u_B exactly every hop — the matched
corridor is literally two momentum seeds on parallel lanes, no
engineering.

A. mobility cert: triad walks a 32-hop rail in lockstep — member
   span invariant 2.83, range 11.3 links, identity persistent.

B. delivery (sep | S_ensemble):
   parallel rails (matched u_A=u_B per hop):  2.8284 at every T
     (sep frozen at the 1.4 lane offset — wings travel together).
   diverging rails (fixed ch6 vs ch10): sep -> 11.4 ballistically,
     S = 2.8284 at every T — but NOTE this is a DETERMINISTIC gauge
     mismatch: every trial yields the same (u^t x v^t)|Psi-> — a
     pure rotated maximally-entangled state the axis-optimised
     readout always recovers (2O permutes the axis alphabet).
     Fixed mismatch is readout-compensable; random is not.
   disordered walks (independent random channels): S collapses
     0.49 -> 0.07 -> ~0.2 as the one-sided unitary orbit mixes;
     sep grows diffusively to 10.4.

C. the representational boundary, entity-anchored edition:
   T=16 parallel rails: joint-sector S = 2.8284; SAME bonds read
   by per-site marginals: S_proj = 0.0000.  Marginals flat to
   ~1e-16 — no per-site leakage.  44,000 mint/dissolve cycles,
   zero resident — O(#bonds).

Reading: the ledger's remaining hard requirement is entity
IDENTITY surviving hops — mass in NodeState is fungible (no ID
register; allegiance is provenance only).  Options: a lightweight
provenance field (packetGen-style causality tag) or wings that are
composites whose identity IS the maintained relation — the second
is native to the engine's ontology.  The corridor mechanism is now
fully mechanised: parallel momentum rails ARE the matched corridor.

### rel-link-11 addendum — fixed-quadruple audit + the opposing-rails corridor (Gemini's discriminators)

wave2.mjs gains argCHSH (score + argmax quadruple) and chshOn
(fixed-quadruple evaluator).  rel-link-11 adds an OPPOSING arm
(ch6 vs ch7, head-on +v/-v) and a S_fix column: the T=0 optimal
quadruple held fixed across all T — the true blind-detector test.

GAUGE TABLE CERT (independent): all 12 reverse-edge pairs satisfy
g_{c^1} = g_c^-1 = -g_c, every gauge element order 4 — Gemini's
bonus symmetry premise verified on the whole table, not one pair.

RESULTS (quad0 = [0,1,3,4] canonical throughout):
  parallel rails : S_fix 2.8284 every T (u_A=u_B each hop).
  opposing rails : S_fix 2.8284 every T — sep ballistic to 12.1
    (torus saturation), wings at MAX separation rate, canonical
    detectors permanently valid.  Mechanism: (U(g) x U(-g))|Psi->
    = -(U x U)|Psi-> = -|Psi-> — the order-4 lift gives the blind
    shield for free, no parallel-lane engineering needed.  The
    FASTEST separation is also the BEST-SHIELDED corridor.
  diverging rails: S_max 2.8284 flat (readout tracking recovers),
    S_fix OSCILLATES — 0.0000 at T=1, back to 2.8284 at T>=2.
    Deterministic mismatch h(T)=g6^T g10^-T is a fixed rotation:
    readout-compensable, NOT invariant.  S_fix vs S_max cleanly
    separates the two.
  disordered     : both columns collapse (~0.01-0.5) — true mixing.

Reading: the corridor requirement resolves into three regimes —
MATCHED (canonical singlet preserved), FIXED-KNOWN mismatch
(a single compensable basis rotation), RANDOM (unrecoverable
ensemble mixing).  Opposing rails turn the lattice's order-4 lift
structure into free shielding: head-on ballistic separation needs
no detector tracking at all.

### rel-link-11 addendum 2 — the period-2 structure + LIVE-ENGINE verification

PERIOD-2 (Gemini's catch, verified): every FCC edge gauge is order
4 (g_c^2 = -e, acting as -I in Gamma6), so ANY pair of straight
deterministic rails snaps back to the canonical singlet on every
EVEN tick and reproduces the T=1 rotation on every ODD tick.
Extended T-sample on diverging rails: S_fix = 0.0000 at ALL odd
T (1,3,5,7), 2.8284 at all even T (0,2,4,8,16,32) — the original
powers-of-two sample had hidden the oscillation behind one odd
point.

LIVE SIDE-CAR — script/cascade/live-bond.mjs: the entity-anchored
ledger driven by REAL moore26 locomotion.  Two walker triads (3
odd masses + 2 committed conduits, drift+bond_share+vol_route),
post-collision mint in a JS-side bondTab; hop channels measured
off live triad centroids feed u6(g_c) per wing per tick.

  opposing arm (A +{1,1,0}=ch0, B -{1,1,0}=ch1 — the order-4
  reverse pair g36/g39): 30 ticks of PERFECT hop lockstep,
  dn=0, S_fix = 2.8284 every tick while separation grew 3.6 -> 78
  real cells.  Channels: A={0:33}, B={1:30} pure, zero anomalies.
  At t=31 B hit the boundary wall -> dn 1,2,3 -> S_fix flipped
  1.4142 (odd dn, one-sided rotation) <-> 2.8284 (even dn) —
  the engine's real noise producing EXACTLY the predicted
  hop-parity dephasing signature.
  parallel arm (both +{1,1,0}): 20/20 lockstep, S_fix 2.8284
  every tick, sep frozen 10.0.
  drag arm (B parked): early ticks show the live parity
  oscillation (dn 1->2->3, S_fix 1.4142/2.8284/1.4142) before the
  bodies closed to <8 cells and centroid windows cross-assigned —
  the honest limit of windowed tracking for non-separating pairs.

MEASURED NEGATIVE from the same harness: member-ADJACENT birth
scrambles the entities — neighbouring triad members coalesce
mid-walk (395-mass fused cells, stranded debris, swapped
allegiance) before opposite kicks can separate them.  The mint
must therefore be a post-collision record on ALREADY-SEPARATED
bodies — which is consistent: exchange is the missing collision
channel, not something the ledger can borrow from member contact.

Reading: the abstract corridor physics survives live transport
intact — u6(g_c) fed by real hops, hop-parity is the ENTIRE
dephasing spectrum, and the order-4 shield held 2.8284 across
~80 cells of genuine separation.  Remaining engine items:
identity robustness under close encounters (the scramble), and
the mint channel itself.

### live-bond addendum — member-provenance tracker + the incipient-layer probe (incip-probe.mjs)

TRACKER UPGRADE (windowed centroids -> per-member provenance):
the drag arm's scrambled numbers were a TRACKER ARTIFACT, not
physics.  Each member can only sit still or move exactly one
edge per tick, so follow the argmax-mass cell over {last} u
{last+edge}; wing hop = majority vote of member deltas.
Under it the drag arm reads cleanly: B parked (0 hops, mass
exactly 600 — no momentum => no shedding), A walks pure ch0,
sep grows smoothly, and the one-sided u^dn rotation produces
a PERFECT parity oscillation: S_fix alternates 1.4142/2.8284
on every single tick as dn ticks 1..20, zero misses.
opp arm reproduces identically (30-tick lockstep, wall stall).
par arm: 16/16 lockstep, both wings pure ch0.

NEGATIVE on conduit-graph tracking: seeded conduits carry
bondPar=0 — the register marks CONFIRMED bonds only (they are
created by the negotiation layer, not by winding seeds), so
bond-graph identity is unavailable at seed time.

INCIPIENT PROBE (script/cascade/incip-probe.mjs — three
geometries, per-member tracking + field census):
  Census result on every geometry: incipient traffic is
  STRICTLY SELF-negotiation — each walker projects exactly 6
  forward offers on the move channel (one per member, c6),
  armed and consumed inside the tick: incipOp=0 always
  (op = nu*age; nothing ages => no phase signature to read).
  pack=0 throughout — cruising walkers shed mass, not packets.
  ZERO bridging offers between wings in any geometry.
  apart/pass: zero interaction — adjacent-lane passes go
  through each other's region like ghosts (t=6-8 crossing,
  masses unaffected, no stragglers).
  headon: symmetric member-pair fusion at contact (193+193 ->
  384 frozen cells), momenta cancel, composite dies — the
  collision channel for walkers is coalescence, not exchange.

VERDICT (both observables negative for the walker-driven case):
the mint trigger cannot piggyback cruising locomotion — the
negotiation layer mediates each body's OWN moves only.  A
bridging incipient needs ambient offers sourced at the other
body — i.e. a PACKET BATH, which is the next probe.

The live-engine picture is now: transport law verified (u6(g_c)
on real hops, order-4 shield, hop-parity dephasing spectrum);
entity identity via member provenance works while bodies stay
unfused; the mint still needs a sourced interaction channel.

### chiral-collide.mjs + live-bond bath arms — the contact channel and the decoherence map

CHIRAL COLLISION (script/cascade/chiral-collide.mjs, parcore ON,
members bondpar_set):
  headon par=0:    fusion reproduces (1152-mass brick).
  headon same-sign: STILL FUSES — ev76=0.  The exclusion only
    refuses a hop landing on an OCCUPIED same-sign cell; head-on
    members co-land on cells that are empty at decision time
    (simultaneous arrival beats the occupancy check).
  headon opposite:  range-2 face-axis annihilation fires — both
    triads burn to m=0 (matter/antimatter scar channel).
  PARKED TARGET (A driven into stationary B, same-sign): THE
    NON-DESTRUCTIVE CHANNEL — 5 ev76 refusals reshape the
    interface, then sep locks at 2.1 and the pair CO-MOVES: two
    intact triads in sustained contact, momentum transferred
    through the refusal interface (A pushes B), masses shedding
    gently 588/594 -> 561/567.  A persistent two-body contact
    state — exactly the site a mint could fire from.

DECOHERENCE ARMS on the bonded opposing pair (live-bond):
  packet bath (t=0 seed): evaporates in 1 tick — packets are
    1-hop offers (144e7b6), nothing survives to interact.
  heat bath 200 slab (sustained, ~40 pack/tick re-emission in
    corridor): ZERO deflection — identical 24/24 lockstep table.
  mutfric=128 / batheq=4 couplings on: identical again — no
    ambient coupling reaches a locked-in hop or the momentum
    reservoir.  Ambient medium is TRANSPARENT to bonded walkers.
  LUMP obstacle (R3 m256 w96 committed lump centered on A's
    diagonal): CAPTURE — A's bondPar=0 members merge freely into
    the lump (mass balloons to 1874), wing stalls at 7 hops,
    dn runs to -23 while B cruises — and S_fix ticks a perfect
    1.4142/2.8284 parity clock every step.  Structural
    decoherence exists but as absorption, not scattering.
    (parcore + same-sign bondPar on the lump is the follow-on:
    exclusion should turn capture into deflection.)

READING: the engine's two-body contact menu is complete —
fuse (bondPar=0 or simultaneous co-landing), annihilate
(opposite sign), exclude+co-move (same-sign sequential
occupancy), or ghost (grazing lanes).  Only the excluded
contact state is both non-destructive AND interactive.  The
decoherence spectrum for transport: hop-parity stalls at
structural events only; ambient traffic contributes nothing.

### chiral-collide parity arms + chiral-lump flyby — contact menu completed

ODD-GAP HEAD-ON (chiral-collide --bsh=N, B shifted along the
diagonal to flip initial-gap parity):
  gap closes 2 cells/tick, so:
  EVEN initial gap (bsh=+2): fusion reproduces — 1146-mass brick,
    ev76=0.  Both wings aim at the same EMPTY midpoint cell;
    destination occupancy reads 0 at decision time.
  ODD initial gap (bsh=±1): MUTUAL EXCLUSION STANDOFF — at contact
    each wing aims at the other's OCCUPIED same-sign cell, ev76
    fires ~6 refusals EVERY tick in perpetuity (160 total over
    24t), sep locks at 1.4, masses frozen 579/579.  No bounce, no
    deflection, no fusion: two intact triads deadlocked a cell
    apart, pressing into the refusal interface forever.  The
    standoff is a second sustained-contact state (alongside
    moving->parked co-move) — but symmetric and self-perpetuating,
    so head-on cannot complete a mint->separate loop either.
GLANCING ARM (--geo=glance, B on momentum pair 4 = {-1,1,0}):
  unresolved negative — pair-4 momentum_at_set never launched B
  (dissolved in place ~9/tick).  The walker seed recipe is
  axis-specific (x-elongated triad + conduit pair); an angled
  launcher needs a re-oriented triad geometry, not just a
  different pair index.

CHIRAL LUMP FLYBY (live-bond --lump=33,38 --lpar=1: bondPar+1 on
lump AND walkers, parcore on — the proposed scattering arm):
  NOT scattering.  lpar-probe.mjs member dump: A's leading members
  land on lump surface cells (m=256) at t=6, ev76 climbs to 160,
  all three members converge onto lump cells and mass ACCRETES
  507->753 while the wing stays parked on the surface.  Verdict:
  refusal-mediated capture — slower and under continuous exclusion
  pressure vs the clean par=0 absorb (no ev76), but still capture.
  qParCore on an obstacle does not produce channel-bending
  deflection; the walker sticks.

CONTACT MENU (final): fuse (bondPar=0, or even-parity co-landing),
annihilate (opposite sign, range-2 face-axis), co-move contact
(same-sign sequential occupancy), standoff (same-sign odd-gap
mutual refusal), ghost (grazing lanes).  The two non-destructive
contact states (co-move, standoff) are both perpetual — no
native mechanism separates the wings afterward.  A mint can fire
from either interface as a CONTACT trigger; a full
mint->separate->audit cycle needs an externally supplied recoil
or a different launch geometry that deflects (angled-launch
launcher remains the open seed problem).

### chiral-collide --geo=cross — the perpendicular crossing + native ev76 mint

SUBLATTICE RULE (new engine mechanics): walker members must sit
on the ODD x+y+z FCC sublattice — edge connectivity lives on one
parity.  Members on even-sum sites never launch (parked drain
~11/tick).  With C=32 even: cx+cy must be odd.  (18,18) and
bsh=±1 (cx=17/19 for a y-elongated triad) all parked — the rule
confirmed on three independent broken seeds.

ROTATED SEED: a y-elongated triad (members cx,cy-2/0/+2, conduits
cy±1) DOES cruise on momentum pair 4 — the perpendicular axis.
Pair-4 dir=+1 moves the body toward the crossing as designed.
The earlier glance failure was the unrotated x-triad on pair 4.

CROSS RESULTS (par=same, parcore on; A pair3 +{1,1,0} from
(18,19), B pair4 y-elongated, timed crossing ~t=13):
  bsh=0:  ev76 x3 transient (t=13-15), MINT at t=13.  B escapes
    CLEANLY on its perpendicular lane (17/17 post-contact hops);
    A stalls — only 3 hops in 17 ticks, members tangled on
    co-landed crossing debris (tracker mA inflates on merged
    cells).  sep regrows 2.1 -> 19.3.  Partial separation:
    one intact receding wing, one degraded.
  bsh=2:  ev76 x1, MINT at t=13, then BOUND COMPOSITE — the two
    triads co-land into a fused 6-member body that CO-MOVES
    (sep locked 0.9, combined mass ~1070, both "moving" every
    tick).  A new contact state: fuse-cruise, not fuse-freeze.
  bsh=-2: ev76=0 — tangled pass-through.  sep dips to 1.1 then
    regrows to 9.1; co-landing at the crossing scrambles member
    provenance without firing the refusal.
  Mint trigger verified: in every arm where both wings launch
    and refusal fires, mint lands at first ev76 tick; post-mint
    S_max = 2.8284 held through the entire window — the joint
    sector survives real contact.  S_fix shows the expected
    parity/channel structure under one-sided transport.

VERDICT: the ev76-triggered native mint is PROVEN — a real
engine contact event can fire the ledger allocation.  But the
clean 1-tick transient -> intact-separation scenario does not
materialize: two 5-cell-wide triads crossing at 90deg always
tangle (co-landed debris stall, bound composite, or zero-refusal
tangled pass).  Mint -> separate -> audit is mechanically closed
on the trigger side; WING INTEGRITY post-crossing is the open
problem — thinner bodies or a gap-aligned pass geometry are the
next candidates.  Contact menu adds a sixth state: the bound
composite (perpendicular co-landing of same-sign triads).

### decay-mint.mjs — the parent-decay Bell pair (native mint closed)

PHASE-7 STRING-BREAK (moore26.c 5576+): a >=12-node saturated
edge tube (winding[e]==winding[e^1]>=qSat, contiguous, head =
unsaturated upstream) fractures once: drains <=64/dir/node,
endMass=(drain-128)/2 at BOTH endpoints.  Two recoil arms by
head sublattice:
  EVEN head: recoil rides massFlight — quanta propagate
    ballistically outward on +/-{1,1,0} but the endpoint mass
    stays parked (radiation carries the recoil, bodies don't).
  ODD head + qBreakKick: momentum[e] -=/+=(endMass>>bk) JETS,
    opposite charge +-8, conjugate bondPar +127/-127 — the
    engine's own q-qbar chiral pair minted as a bond record
    ("the minted endpoint is a bond record" — moore26.c:5664).
    bk=1 gives rk=384: daughters creep ~0.4-0.5 cell/tick.
Odd tube = x-y=1 diagonal (all sites odd-sum); even = x=y.

DECAY-MINT RUN (--odd=1 --bk=1 --ticks=48):
  t=1: ev6 fires, tube fractures.  Endpoints minted conjugate:
    768 mass each, p=-384/+384, c=+8/-8, b=+127/-127.  Side
    ledger mints the canonical singlet at the same tick.
  47 ticks of real recession on the +/-{1,1,0} rails: head
    -6 -> -28 (22 hops, PURE ch1), tail +6 -> +23 (17 hops,
    PURE ch0).  Zero anomalies.  sep 17 -> 72 cells.
  S_max = 2.8284 EVERY tick — the joint sector stays maximally
    entangled through fracture + creep.
  S_fix ticks a clean 1.4142/2.8284 hop-parity clock: the
    daughters creep at different rates (A 22 vs B 17 hops) so
    dn drifts — real engine noise producing the predicted
    u^dn (x) I one-sided rotation on a NATIVELY BORN pair.

VERDICT: the full physical Bell analog is closed — parent decay
-> engine-native conjugate mint (charge + bondPar records are
real engine registers, not side-car fiction; the ledger only
carries the Gamma6 state) -> opposing-rails recession -> audit.
Same dephasing law as bb40ff1 (S_fix canonical iff dn even);
the fracture pair just exercises it because the creep is
asymmetric.  This skips the crossing-shear problem entirely:
the pair is BORN separated on the optimal shield geometry.

### rel-link-12 (bravais-4): g<->u defect walls + parityU composites

NEW MECHANISM — the defect site.  rel-link-9 membranes are pure
exclusion (paint match blocks the arrival frame); a DEFECT site
TRANSFORMS it: on landing, newF -> newF * PE where PE = (e,u) is
the C2 inversion element (index 1) — a pure g<->u flip that leaves
the 2O part untouched.  PE is self-inverse, so recrossing the
same defect undoes the flip; reversibility stays exact.  Under
--bvg=flat parity is conserved in open vacuum and flipped ONLY at
defects — matching O_h physics where Gamma_g/Gamma_u irreps are
conserved except at defect structure.

A exact certs (no dynamics):
  defect map F->F*PE: bijection on all 96 frames, 96/96 g<->u
    flips, P^2=e verified.
  Directional permeability of 2-layer composites (transit fraction
  by output species, 1152 (F,c) arrivals each way):
    [U|D]: L->R u-only (0.500) | R->L g-only (0.500) — SPECIES DIODE
    [D|U]: L->R g-only         | R->L u-only         — mirror
    [U|U]: g-only both ways (symmetric species filter)
    [D|D]: transparent both ways (0.500/0.500)
  A composite transmits exactly one species per direction and
  CONVERTS it — the wall is a species valve, not a mass valve.

B live diode (composite [U x=4 | D x=5] + seal96 x=12, pure-g
seed 64, 600t): L chamber holds g ONLY (32g/0u — u never exists
left of the wall, exact); R accumulates the converted u output
(17g/10u) plus u residents parked on the defect plane.  Mirror
[D|U] gives the reflected picture: R=21g/0u, u exported to L
(7u).  The diode signature is species rectification: ungerade
matter exists exclusively on the defect side of the membrane.

C1 exact trap (bare parityU cavity, walls x=4 and x=12, 24g+24u
seeded inside, 600t): inside-u pinned at 24/24 for the ENTIRE run
— outside-u stays 0.  Permanent exclusion works as CONFINEMENT:
the same paint that piles u outside a wall also forbids inside-u
from ever landing on it.  inside-g drains slowly at wall-crossing
rate (19 -> 14; equal-volume chambers equilibrate slowly), so the
cavity is a one-way species membrane: transparent to g, a perfect
trap for u.

C2 species converter ([D|U]...[U|D] cavity + interior defect x=8,
48u seeded outside): the composite admits ONLY outside-u
(delivered inside as g), emits only inside-g (as u).  With the
interior defect the inside population equilibrates ~1:1 g/u at
low occupancy (~2 walkers inside steady state) — the cavity
CONVERTS species but does not accumulate: any defect reachable by
trapped-u also frees it (u->g->exit), so enrichment is a steady
state, not a ratchet.  Net: outside-u depletes (45->22), inside
carries a small mixed population.  Conservative exchange, honest
negative on irreversible pumping.

D osmotic differential (parityU partition x=8 between chambers
{5..7}|{9..11}, seal96 ends, 48g left + 48u right, 600t):
  face pileup g-side 2.0 vs u-side 21.3 — ~10x asymmetric
    back-pressure across ONE membrane.
  partition entries gerade=132 ungerade=0 — exact selectivity.
  end populations L=27 R=69: g permeates and piles with u on the
    confined side; u stays confined.

READING: the wall vocabulary is now complete — exclusion (paint)
+ transform (defect) compose into species electronics: diodes
(one species per direction), traps (bare U cavity = perfect
ungerade confinement), and osmotic membranes (asymmetric species
populations -> asymmetric face pressure).  The one thing the
family CANNOT build is an irreversible species ratchet: PE defects
are reciprocal by construction (P^2=e), so any defect that traps
also frees.  A true one-way parity pump needs a non-reciprocal
element — the natural candidate is a parity-flipping defect
embedded in a directed field (drive bias or trail-wear
asymmetry), which is the next arm if wanted.


---

## rel-link-13 — the ACTIVE non-reciprocal parity pump (bravais-5)

`script/rellink/rel-link-13.mjs` (`--trials` `--cell=ABCD` `RL_SEED`)

bravais-4 proved no PASSIVE composite can ratchet species (PE defects
are reciprocal, P^2=e).  bravais-5 supplies the missing ingredient —
a NON-RECIPROCAL element — and in doing so upgrades the defect
mechanism itself.

### The defect fix: sites -> links

The rel-link-12 site-defect applied PE on LANDING on a defect plane.
That convention was subtly broken in two ways: (i) an out-and-back
hop (vacuum -> defect-plane -> vacuum) nets F·PE, not F — the defect
fired on only one leg, so link reversibility failed on ALL 1152
(F,c) pairs; (ii) the 4 in-plane channels (dx=0) landing on the
defect plane flipped parity every hop, turning the plane into an
unintended species mixer.

rel-link-13 promotes defects to LINKS: a defect lives on the cut
between adjacent x-planes (the x+0.5 interface) and applies PE on
ANY crossing in either direction.  Out-and-back now crosses the cut
twice and nets P^2=e EXACTLY — 0/1152 failures on all frames x
channels — and in-plane hops never touch the cut.  The cut is a
true Z2 domain wall in the O_h^D = 2O x C_2 gauge sector.

### The pump: a gated cut = Z2 Maxwell demon

Break detailed balance by gating the cut on pre-flip species:
gate='g' permits g walkers to cross (flipping to u) and REFUSES u
walkers (probability `deny`).  g->u conversion then has no reverse
channel at that link — irreversible by construction.  The demon is
a single-link Maxwell demon in the parity sector.

Apparatus — the bravais-4 u-trap cavity rebuilt on link-defects:

    cut@4.5 | U@5 | inside {6..10} | U@11 | cut@11.5
    interior gated cut @ 7.5  (zone {8,9,10} = trap side)

Outside-u enters only as inside-g (entry cuts admit u->g; g and u
admission are unchanged from bravais-4).  Inside-u can never leave
(inner U faces block it, gated cut refuses it).  So the demon's
output species is EXACTLY the trapped species.

### Results (600t, N=16 torus, outside seeded 48u / cavity empty)

| cell | result |
|---|---|
| A | exact certs: link-defect out-and-back 0/1152 failures; in-plane hops preserve parity exactly |
| B (zero-drive) | ungated interior cut -> mixing equilibrium ~13g/5u inside — bravais-4 detailed balance reproduced on the new convention |
| C (deny=1) | inside saturates 4g/20u by t~100 — ~83-86% u enrichment; every inside-u is demon-made (g->u events = inside-u count exactly); demon then IDLES (denied-count plateaus) — pump saturates when convertible fuel is exhausted |
| D(a) (no interior cut) | inside 6g/0u — admitted u->g stays g forever: conversion is necessary for any inside-u |
| D(b) (deny sweep) | rho_in(u) climbs 0.647 -> 0.864 with demon strength; ln(rho_in/rho_out) -0.13 -> +0.59; partial deny adds a back-leak channel and enrichment degrades smoothly |

### Reading

- The species-accumulation channel in bravais-4's C2 "converter not
  accumulator" verdict was closed by exactly one missing term:
  a non-reciprocal link.  Adding it converts the same cavity from
  equilibrator to pump.
- Work accounting is literal: `g->u` events are conversion work,
  `denied` counts demon interventions.  At full strength the demon
  does ~20 conversions then goes quiet — the fuel supply (outside-u
  -> inside-g through the entry cuts), not the demon's appetite,
  sets the steady-state.
- deny=0 equilibrium is 50/50 g:u by PHASE-SPACE VOLUME — uniform
  measure over reachable (site,frame) states: outside holds u-only
  (48 frames/site), wall planes g-only (48), inside holds both
  (96).  The measured 0.647 is finite-time lag on a ~17-walker
  inside population (600t is mid-transient; conversion needs a hop
  across the single interior cut).  The demon signal is the
  deny-MONOTONICITY, not the absolute level.
- At deny=1 inside-u is ABSORBING everywhere (interior cut refuses
  it, U faces block it) — the 86% figure is a fuel-limited
  absorbing state, not an equilibrium.
- Caveat (funding): the deny=1 demon is isothermal and UNFUNDED —
  interventions are metered (g->u, denied counts) but not debited
  against any energy/heat reservoir.  Wiring the demon's refusals
  to a heat ledger (moore26-style) is the honest completion of
  the thermodynamic picture.
- Honest limit: inside-u enrichment is bounded by fuel; run long
  enough and outside-u drains through admission until supply and
  trap-fraction balance.  This is a finite-reservoir pump, not a
  perpetual accumulator.

### Prediction

Scaling the cavity volume or the outside-u reservoir should raise
the saturated inside-u count linearly until wall-crossing losses
matter — the demon's conversion rate is fuel-limited, not
capacity-limited.  Sweeping interior-cut deny against seeded
outside-u concentration gives the full work->concentration curve
in the same harness.


---

## rel-link-14 — O_h^D spectral defect scattering (bravais-6)

`script/rellink/rel-link-14.mjs` (`--cell=ABCD` `--trials` `RL_SEED`)

The gauged wave sector promoted to the full parity group: each site
carries a parity bispinor Psi_x = (psi_g, psi_u) in C^2 x C^2
(real-8).  Vacuum edges transport U_6(g_c) (x) I_2; defect CUT edges
(the rel-link-13 x+0.5 convention) transport U_6(g_c) (x) tau_x —
a parity swap on crossing.

### The gauge caveat (verified, drives the design)

In the psi_± = (psi_g ± psi_u)/sqrt2 basis every edge is +1 on
psi_+ and ±1 on psi_-, so a cut-set that is a COBOUNDARY is pure
gauge (flip psi_- sign on one side).  Physical content needs:
(a) odd seams around a closed cycle — genuine Z2 holonomy; or
(b) a NON-COMMUTING barrier V·|u><u| ([tau_x, |u><u|] != 0): the
sign-flip that gauges the cut away maps V_u -> V_g on one side —
a different operator, so cut-vs-barrier ORDER is physical.

### Results

A. Shell + 13-site ball (real-8, exact eig):
   flat: rel-link-1's gauged ladder doubled exactly (each complex
   degeneracy x2 — the g/u copy).
   hemisphere coboundary cut: spectrum IDENTICAL, max|d|=0.00e+0
   on both shell and ball — the gauge-away claim verified bitwise.
   +V_u=2 on the x<0 hemisphere ALSO gauges away (pot sits fully
   on one side; verified cut+V == flat+V at 0.00e+0 — its 48/96
   mode split was the barrier's own effect, not defect physics).
   The STRADDLING configuration is the real one: V_u on the y<0
   hemisphere exists on both sides of the x>0 cut, so the u-swap
   gauge maps V_u -> V_g on one side — a different operator.
   flat+V vs cut+V now differ by max|d_spec| = 0.731 — genuinely
   non-gaugeable [tau_x, P_u] != 0 defect physics.

B. Thin torus (8x2x2 even-sublattice, 128 real dims):
   0 vs 1 seam: max|d_spec| = 2.165 — Z2 flux is REAL.
   0 vs 2 seams: max|d_spec| = 0.00e+0 — P^2=e restored.
   Strong cert: spec(L8, 1 seam) = spec(L_+) u spec(L_-twisted)
   to 5.2e-14 — the +-sector decomposition is exact.

C. Slab scattering (16x4x4, drain boundaries, T=1500).
   Unitarity cert (honest one): the leapfrog update conserves the
   SYMPLECTIC energy E = ||Psi_t-Psi_{t-1}||^2 + a<Psi_t,L Psi_{t-1}>
   — E_T/E_0 = 1.000000 on a 2000t periodic control.  (The earlier
   R+T+res=1 was algebra, not a cert.)
   Normalization: the cur@3/prev@4 launch splits the packet ~half
   backward into the x=0 drain (flat R=0.49) — raw R is the
   backward launch, not reflection.  All figures below are
   fractions of the RIGHT-MOVING pulse (channels / flat T).
   Blocked-species transmission vs barrier height:
     V_u=2   T_blocked=0.887   (barrier is 1/6 of site bandwidth)
     V_u=12  T_blocked=0.170
     V_u=48  T_blocked=0.010   — hard-diode limit approached
   Allowed direction stays ~0.76-1.01 transmitted with the species
   CONVERTED at the cut (g-in -> T_u, u-in -> T_g for [V|cut];
   mirrored for [cut|V]): the walker diode in wave language.
   Bare cut converts with flat-identical reflection — gaugeable,
   not a scatterer.

D. Cavity probe (u-component FFT at interior x=8): the {4.5,11.5}
   cuts originally placed are a coboundary on the open slab — pure
   gauge, equivalent to bare [V_u@5..V_u@11].  The genuine DEFECT
   cavity puts the cut INSIDE the walls (seam 8.5): gauging maps
   V_u@11 -> V_g@11 = an asymmetric [V_u|V_g] cavity.
   open control: 14 peaks | V_u walls only: 10 peaks |
   defect cavity: 5 peaks (1.264, 1.350, 1.460, 1.669, 1.878) —
   the parity-asymmetric cavity admits a much sparser discrete
   spectrum.

### Reading

- The wave sector confirms the walker mechanics at the level of
  unitary scattering: species diodes are real but SOFT at finite
  barrier height (blocked-species T = 0.887 at V_u=2, 0.170 at
  V_u=12, 0.010 at V_u=48 — the walker's hard exclusion is the
  V -> infinity limit).
- bravais-4's "[U|D] transmits g->u, blocks u" maps exactly:
  [V_u|cut] transmits incident-g as output-u at the flat rate
  while incident-u output is ~all converted g (T_u ~0 at
  V_u=48).
- A bare PE cut is a converter, not a scatterer — reflection
  changes only when the cut is stacked with the non-commuting
  barrier or closes a loop (Z2 flux).  Consistent with the
  walker picture where P^2=e makes isolated defects
  thermodynamically invisible.
