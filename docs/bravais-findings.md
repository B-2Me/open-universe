---
title: bravais — the O_h^D findings monograph
audio: /audio/bravais-findings.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# bravais — the O_h^D findings monograph

**Status: CONCLUDED (checkpoint at `9be61bf`).** The consolidated
measured record of the `O_h^D = 2O x C_2` fork — the parity-
extended frame register and everything built on it: the entangling
alphabet (bravais-1/2), DeltaF membranes and g/u species
electronics (bravais-3/4), the non-reciprocal pump (bravais-5),
the funded demon (bravais-7), and the gauged wave sector
(bravais-6).  Split out of `rel-link-1-findings.md`, which stays
frozen at `be2de9a` (the 2O baseline + Bell arms B-D).
Successor kernels: `bravais3` (Engine v3, frozen at `v3.0.0` — 13
certs) and `weyl` (Engine v4, `v5.4` live — see [weyl
Findings](/weyl-findings)).

*This is the **Engine v2** campaign record (`src/bravais.c`, certs
1–8, the 2O-frame universe). The current-generation kernel is
`bravais3` (Engine v3, `v3.0.0` / `d34434b`) — see
[bravais3 Findings](/bravais3-findings).*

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


---

## rel-link-15 — the FUNDED Maxwell demon (bravais-7)

`script/rellink/rel-link-15.mjs` (`--trials` `--cell=ABC` `RL_SEED`)

Closes the Second-Law loophole rel-link-13 left open: the gated
interior cut carries a FUEL register H — each refusal (u denied
at the g-gate) debits `cost`, and when H < cost the gate FAILS
OPEN, reverting to an ungated link-defect (detailed balance).

### Results (u-trap cavity, outside seeded 48u, T=2000)

| arm | result |
|---|---|
| A cert (H=5, cost=1) | exactly 5 refusals then fail-open — PASS |
| B finite fuel (H=30 < saturation demand ~74) | inside-u spikes to 13u while funded, then the tank empties and inside decays to ~6g/11u mixing — enrichment is FUEL-TRANSIENT, not perpetual |
| C refuel sweep (Hmax=20) | r=0 and r=0.1/tick both decay to rho_in=0.500 — the r=0.1 arm spends 219 tokens for ZERO net gain (marginal funding is pure waste); r>=0.5 sustains the bravais-5 saturated state 4g/20u (ln-ratio +0.55..+0.64).  A critical funding threshold sits between 0.1 and 0.5 denials/tick |

### Reading

- The demon's spend is DEMAND-DRIVEN: it debits only on actual u
  attempts and idles funded once the trap saturates (Cell B's
  earlier H=80 arm froze at H=6 — the tank outlasts the demand
  once saturation hits).  Fuel exhaustion, not demon appetite,
  is what ends pumping.
- A finite tank buys a TRANSIENT enrichment that decays back
  toward the 50/50 phase-space equilibrium — the falsifiable
  Second-Law signature: no funded-ledger violation, no perpetual
  accumulation.
- Work->gain is measurable: ln(rho_in/rho_out) per token spent
  = ~0.006-0.007 in the sustained arms; negative or ~0 when
  funding is marginal — the rel-link answer to a Carnot budget.

### Ergodic control (bias=0) — memory-assisted vs gas confinement

The results above ride on undecaying trail-wear (bias=0.35):
once interior ruts form (trail >= 3 deterministically wins the
edge draw), trapped-u stops finding the cut — demand collapses
after a one-time setup cost.  With bias=0 (true ergodic gas)
the picture is a different, stricter physics:

| arm | bias=0 result |
|---|---|
| B (H=30) | cut traffic never stops — g2u/u2g crossings accumulate LINEARLY forever (~2950 by t=2000); inside sloshes at mixing |
| C r=0.5 | burns 1016 tokens and still can't hold enrichment (rho_in=0.500) — upkeep is PROPORTIONAL to cut bombardment, not a threshold |
| C r=2 | partial: rho_in=0.750 at 3987 tokens |
| C r=inf | inside = 0g/48u — rho_in=1.000: with unlimited funding the demon drains the ENTIRE reservoir (all 48 walkers end trapped-u, 13398 cumulative refusals) |

READING: two confinement regimes, cleanly separated —
memory-assisted (ruts freeze demand after setup; the earlier
"threshold" was a rut-formation boundary, not a thermal one) and
ergodic (continuous Carnot upkeep ~2 denials/tick forever, with
the r=inf arm reaching the true absorbing limit).  The funded-
demon verdict stands in both; only the cost MODEL differs.

---

## Engine v2 — `src/bravais.c` (M2–M9, checkpoint 9be61bf)

The audited JS results above compiled into a sealed C kernel — clean-room,
not a `moore26.c` fork: `NodeState` is four registers (`mass`, `heat`,
`wall`, `head`), each walker carries `x,y,z,F,prevC,dir,mass,ke,acc,bond` (~24 B),
and the group sector lives in procedurally-built `2O`/`O_h^D` Cayley
tables (`BVCAY[96][96]`, flat lift `BVG[c]=GAUGE[c]<<1`).

**Carried invariants:** link-resident `PE` cuts (exact `P²=e`), contact
exclusion (`ΔF=+e` blocks), `parityU` walls, exact-integer thermo core
(`mass*8+heat+drained+ke` sealed), link-local heat-funded demon (Carnot
gradient across the *crossed link's own endpoints* is the fuel register),
inertial kinematics (`dir` channel + sealed `ke` register + 16.16
fractional accumulator — hop rate from exact relativistic
`v = sqrt(ke(ke+2E0))/(ke+E0)`; denials thermalize `ke→heat` 1:1 at
the collision site), `mass↔heat` conversion (ratio 8, debit-clamped),
and native conjugate pair-birth
(`bravais_decay`: site mass ≥ 32 → ΔF=−e doublet on opposing momentum
channels + `bondTab` singlet, mass debited onto the wings).

**Eight gate certs (`src/test_bravais.c`, all green natively + wasm):**

| cert | result |
|---|---|
| sealed ledger | resid **0** over 1000t w/ random bidirectional mass↔heat conversions |
| O_h^D geometry | **0/1152** out-and-back, in-plane parity clean, square→−e, square²→+e (360°/720°) |
| thermo demon | finite bath: 111 refusals, inside-u peak 30, then fail-open to mixing; isothermal: **0** denials |
| Bell corridor | decay-born pair holds **S_fix=2.8284** across 24t incl. torus lap |
| contact exchange | co-occupancy mint (M3): spin-0 **S_fix=2.8284** every tick; raw **S_max=2.8284** w/ S_fix dips; ΔF=−e control **S_max=2.0000** — no counterfeit |
| Bell swap | co-occupancy BSM (M4): 4 outcomes **{207,208,204,181}**/800, every branch **S_max=2.8284**, Ψ⁻ pins **S_fix=2.8284**; herald-blind **S_uncond=0.0955** (TR=800 — post-fmix64 multinomial noise, >3σ gate); antipodal A,D crossings all same-bond (**adMeet=1600, bad=0**) |
| gauge backreaction | dynamic Z2 links (M5): **0/1152** under toggled defects; coboundary → **0 visons** exactly; write/heal A ke 64→32→0 rings, B reads wake (g→u) heals 16→48→80; 200t ergodic+cluster audit resid=0 |
| coherent C⁸ record | deferred collapse \|E\|²=3.00, branch-norm Born (same-axis 1.000 / orthog 0.500 / 60° 0.750), conditioned fringe **±1.000 = −cos φ** (V=1.00, uncond flat), +1 c₀ hop inverts exactly (Δδ=π by u6=±i), singlet conditioned cert **1.000 vs 0.000** product records, bystander decoherence verified resolved→flat (**resid=0** everywhere) |

**M2 physics (sealed kinetic ledger):** `ke` is the primary conserved
register (1:1 heat units) — never recomputed as `p²/2m`, so no integer
truncation leak (Pattern 1).  Mass-defect birth: `bravais_decay` debits
32 site mass (=256 units) into 2×(mass=12→96 rest + ke=32) per wing —
exact 256 closure launching both wings at `v≈0.66c`.  The deterministic
accumulator keeps equal-mass wings on an identical hop schedule
(`dn=0` Bell lockstep at any sub-luminal speed — bit-identical
native↔wasm trajectories), and inelastic denials convert `ke→heat`
with a falsifiable `Δheat==32` wall-heating observable.  cert4's
stall arm measures the live hop-parity clock: sealed-wall stall drops
`S` from 2.8284 to **1.4142** as the free wing continues — the
`S_fix↔2.8284` dephasing signature observed in the JS live-bond
harnesses, now native in C.  cert3 is untouched (ergodic walkers sit
at `ke=0` — zero thermalization contamination).

**M1.1 ABI (wasm-ready):** `bravais_init(uint32_t seed)`, `int64_t`
stat/ledger surface with scalar getters (`bravais_ledger_get`,
`bravais_stat_get`, `bravais_walker_get` — no struct punning crosses
the wasm boundary), `bravais_gitrev()` `-DGIT_REV` provenance stamp,
and `createBravais` wired in `src/build.sh` →
`docs/public/wasm/belt/`.  `cert3a` hardened to `iuPeak>24 &&
iu<iuPeak` (active enrichment above the seed, then fail-open decay)
and `cert1` exercises carried walker mass through a live decay.


**M3 — native contact exchange (`EXCH_MODE`, cert5, 5/5 certs):**
Two unbonded walkers co-occupying a site mint a `bondTab` pair from
the frame-read spinor `|psi(F)> = U6(F>>1)|0>` — `walker_phase` fires
the mint on the *second arriver*; both wings keep `dir`/`ke`/`acc`
and separate shear-free (single-site O_h^D entities — the moore26
triad-shear failure is structurally absent).  Modes: 0=off
(bit-identical legacy), 1=raw `U(tau=pi/8)` Heisenberg exchange
(50/50 sector mix), 2=spin-0 projection (canonical singlet — the
conserved-S^2 selection moore26 got from fracture).  cert5 arms:
head-on orthogonal frames mint at t=6 — spin-0 locks `S_fix=2.8284`
every tick; raw holds `S_max=2.8284` while `S_fix` dips to 0
(triplet half rotates under the corridor's (U_g x U_-g));
perpendicular crossing holds `S_max=2.8284` with deterministic
period-oscillating `S_fix` (the JS diverging-rails signature, now
native).  Anti-counterfeit control: `dF=-e` arrivals carry the SAME
ray (`U6(-g)=-U6(g)`) — product is SWAP-symmetric triplet, exchange
leaves it separable at `S_max=2.0000` exactly — no counterfeit
entanglement minted.  `resid=0` throughout (exchange moves zero
mass/ke).  Bit-identical native<->wasm including mint tick.  New
scalar exports: `bravais_exch_mode`, `bravais_wset`.


**M4-Bell — entanglement swapping (`SWAP_MODE`, cert6, 6/6 certs):**
Two walkers bonded on DIFFERENT pairs co-occupying a site trigger a
Bell-state measurement (BSM): the pair states are read as 2x2 complex
matrices `M[A,B]`, `N[C,D]` (transposed when the meeting wing sits in
the odd slot), contracted against all four Bell projectors
`Psi_AD^(k) = M (K^(k))* N` with branch weights `p_k = ||Psi^(k)||_F^2`.
One herald `k in {Phi+,Phi-,Psi+,Psi-}` is rolled from `{p_k}` via the
engine `rf()`, `Psi^(k)` normalized and stored in a `bondTab` slot
linking the outer wings A,D (which never meet as separate pairs); B,C
return to `bond=-1` and
the two consumed bonds recycle via an `active` flag on `Bond` (slot
reuse — no `MAXBOND` leak).  Same-bond re-collision (wings of one pair
wrapping the torus) is skipped by a `b1 != b2` guard.  Zero energy
moves, so `resid == 0` holds through the swap.

Geometry: pair1 `(A,B)` decays at (4,5,5), pair2 `(C,D)` at (12,13,5),
both `cA=1` — inner wings B,C collide head-on at (8,9,5) at t=6 (the
same deterministic-hop rendezvous as cert5), outer wings A,D recede on
the wrap rail.  Antipodal subtlety (Gemini audit): A,D DO co-occupy —
at (0,1,5) on the swap tick itself (wi=3's move, an instant AFTER
wi=2's B,C swap linked them) and again at (8,9,5) ~t18 — but every
crossing is post-bond and same-bond, so they never meet as separate
pairs.  cert6a counts the crossings (`adMeet>0`, 400 over 200 trials)
and asserts each is guarded (`adMeetBad==0`) — the `b1!=b2` guard is
exercised under live fire, not just assumed.

cert6a (200 trials): swap fires 200/200, outcome counts
`{50,50,49,51}` — `p_k` is exactly 1/4 per branch for two-singlets
input and the sampled distribution matches; EVERY branch lands a
maximally entangled A,D pair (`S_maxMin=2.8284`), and the k=3 (Psi-)
branches pin `S_fix=2.8284` on the canonical quadruple across all
post-swap ticks — entanglement transferred across non-interacting
wings by local contact rules only.  cert6b (Pattern #2 no-signaling
guard): the herald-blind ensemble average `bar(E)_ab` washes to
`S_uncond=0.0283` — without the 2-bit classical herald from the
meeting site the swap carries zero signal (the four Bell-branch
correlators sum to exactly 0, preserved under identical local
transport).  *Chronology note:* the `cert6a/6b` numbers above are the
`TR=200` run (`S_uncond = 0.0283`), superseded post-`fmix64` by
`TR=800` (`S_uncond = 0.0955` — see `cert8d` below).  cert6c
anti-counterfeit: pair1 replaced by a separable
product bond (`bravais_bond_product`, C=0) — every outcome stays
separable `S_maxMax=2.0000`; the BSM projection mints no counterfeit
entanglement from unentangled input.  cert6d wall stall: on a k=3
branch, sealing outer wing A's path post-swap books `dheat=32` and
`S_fix(A,D)` drops `2.8284 -> 1.4142` — the cert4 dephasing signature
reproduced on a swapped pair.

Two instrumentation catches of note: (1) the outcome roll was the
FIRST `rf()` draw in inertial-only scenarios — the xorshift state
leaves small seeds low-entropy on early draws, so every herald read
k=0; `bravais_init` now warms the RNG 10 draws (a latent early-draw
bias fix — any scenario that draws rf() before ergodic mixing was
equally affected).  (2) `MAXBOND` slot accounting: `Bond` gains
`active`/`bsm` fields and all mint paths share `bond_alloc()` so
dissolved slots recycle.

New scalar exports: `bravais_swap_mode`, `bravais_last_bsm`,
`bravais_bsm_get`, `bravais_bond_get`, `bravais_bond_product`.
Bit-identical native<->wasm (same `k` histogram `{50,50,49,51}`).
Wired as the third Dirac's Belt instrument (`swap` scenario): herald
badge reads `Phi+/Phi-/Psi+/Psi-`, sparkline `S_fix(A,D)` jumps
0->2.8284 on Psi- heralds, `fire` redeals the roll, `wall` seals
wing-A's path post-herald.


---

## M5 — dynamic Z2 gauge backreaction: matter writes the gauge field

`src/bravais.c` + `src/test_bravais.c` cert7 + `script/rellink/bravais-cert.mjs`

The one-way arrow closes: link defects are no longer harness-painted
(`CUTS[]`) but a **per-link Z2 gauge field** that walkers write and
read.  `NodeState` gains `uint16_t defect` (bits 0..11, one per FCC
edge); `toggle_link` flips `(u,c)` and `(v,c^1)` together so P^2=e is
an invariant by construction.  Energy lives in **plaquette flux**, not
raw link bits: `EDGE_TRI[12][4][2]` gives each edge's 4 triangular
plaquettes (the 4 common FCC neighbors, EDGES[c]+EDGES[c2]==EDGES[c1]),
each frustrated triangle (W_tri=-1) is a vison carrying E_VISON=8 rest
units.  Toggling a link maps v_before -> 4-v_before, so
dE = (4-2*v_before)*E_VISON in {-4,-2,0,+2,+4}*8 exactly.

Causal crossing order in walker_phase: (1) transit READ — a set bit on
the crossed link applies `newF = BVCAY[newF][PE]` (g<->u parity flip,
same insertion as a painted cut); (2) backreact WRITE after landing —
excitation (dE>0) allowed iff w->ke>=dE, debits ke and parks at ke=0;
neutral flips free; relaxation (dE<0) credits |dE| into walker ke
(inertial) or landing-site heat (ergodic).  Ledger gains column 4:
`mass*8 + heat + drained + ke + n_visons*E_VISON` — resid==0 across
writes, heals, thermalization, and conduction.  Exact count:
`bravais_visons()` sums triangle flux over even sites /6 (3 edges x 2
orientations per triangle).

cert7 results (7/7 native + wasm, identical):

- **cert7a** reversibility: 0/1152 out-and-back failures across a
  randomly toggled defect field — link P^2=e holds under arbitrary
  dynamic configurations.
- **cert7b** coboundary: toggling all 12 links around one site raises
  visons mid-sequence (max=16) and returns to EXACTLY 0 — Z2 gauge
  invariance falls out of the plaquette ledger, not asserted.
- **cert7c** write/heal: A(ke=64,m=12) writes a 4-vison ring per
  crossing (ke 64->32->0, parked dir=-1), visons 4->8; trailing
  B(ke=16) reads A's wake — parity flips g->u on the defected-link
  transit — heals BOTH rings (ke 16->48->80), visons 8->4->0,
  resid==0.  Bonus dynamic observed: B's harvested ke>=32 immediately
  re-excites fresh links — the healed energy writes geometry again.
- **cert7d** sealed audit: 24 ergodic walkers + painted vison cluster
  + heat conduction, 200 ticks, resid==0 across all 5 columns.

New scalar exports: `bravais_gauge_mode`, `bravais_link_flip`,
`bravais_link_get`, `bravais_visons`; `bravais_ledger`/`_ledger_get`
now 5-column (gaugeE at index 4).


---

## M5 phenomenology — Bell-gauge decoupling, wake-surfing, vison annealing

`script/rellink/bravais-gauge.mjs` (wasm, rev 6c4ea9f+)

### ARM A — Bell pair across a defect corridor (wing-A rail, decay mint)

| arm | parFlips | wing-A ke | S_fix range | S_max |
|---|---|---|---|---|
| A1 read-only PE transit (mode 0, 4 painted links) | 4 | 32 (untouched) | **2.8284 – 2.8284** | 2.8284 |
| A2 backreact excite (mode 1, fresh links) | 0 | 32→0 parked @t1 | 2.8284 → **0.0000** | 2.8284 |
| A3 backreact heal (mode 1, 4 painted rings) | 4 | +32/ring then re-spent → 0 @t11 | 2.8284 → **0.0000** | 2.8284 |

- **Prediction confirmed**: PE is central in O_h^D — a read-only
  defect flips species parity on transit with ZERO spinor dephasing
  (A1: 4 parity flips, S_fix pinned 2.8284).  Gauge defects change
  WHAT a walker is (g/u), not what its spinor says.
- **Gauge-recoil dephasing is real and needs no wall**: A2's wing
  parks on its first fresh-link write; the free wing keeps
  transporting and S_fix drifts through 1.4142 all the way to 0 —
  deeper than the wall-stall snapshot because the park is permanent
  and the observation window is longer.  S_max stays 2.8284 in every
  arm: basis drift (lockstep loss), never decoherence.
- **A3 is the closed loop on a Bell pair**: heal-harvest (+32/ring)
  accelerates the wing, breaks dn=0, and the harvested ke re-excites
  fresh links downstream until the tank empties — the matter↔gauge
  exchange loop running on an entangled entity.

### ARM B — wake-surf cross-section (writer ke=64 → 2 rings; surfer ke=16)

| dir / lateral offset | peak ke | parFlips | net |
|---|---|---|---|
| co-prop on-axis (off=0) | **80** | 2 | +64 harvested, then re-spent on fresh links (ke 80→16, 8 new visons) |
| co-prop off=1..3 | 16 | 0 | zero interaction |
| counter-prop on-axis (off=0) | **80** | 2 | identical — healing is direction-blind (mirrored bits) |
| counter-prop off=1..3 | 16 | 0 | zero interaction |

**The wake is exactly one rail wide.**  A vison corridor is a
link-addressable medium: only walkers whose trajectory shares the
defected edges exchange energy/parity; a single (1,-1,0) perpendicular
step is already outside the cross-section.  Direction doesn't matter
— co-prop and counter-prop surfers harvest identically because the
defect bit is mirrored on both endpoints.

### ARM C — ergodic vison annealing (12-flip cluster, v0=28)

| rho (ergodic walkers) | n_v trajectory | t_half |
|---|---|---|
| 0 | 28 forever (frozen — no spontaneous decay) | >300 |
| 8 | 28→24 in 300t | >300 |
| 24 | 28→12, t_half=255 | 255 |
| 48 | 28→16 plateau | >300 |

**The anneal plateaus at a kinetic-selection floor, not a thermal
one.**  Ergodic walkers sit at ke=0, so a link can only toggle when
dE <= 0 — i.e. v_before >= 2 (v=2 is a free flip, v>=3 heals into
site heat).  Defected links stranded at v_before = 1 (cost +16) or
v_before = 0 (+32) are absorbing for the ergodic gas — the residue
(~12-16 visons here) is a **threshold-pinned floor set by the
cluster's local frustration topology**, not Boltzmann
n_v ~ exp(-4E_v/T).  Higher rho anneals FASTER to the floor but
cannot go below it; the v=2 free channel lets the residue slosh
around the floor rather than freeze to a unique state.

**Thermal-excitation arm (honest negative)**: T=32768 bath, zero
walkers, 200 ticks — 0 visons minted.  The heat -> gauge_E channel
is CLOSED: backreaction is matter-keyed (walker ke), and heat alone
cannot write geometry.  The one-way direction is
ke -> vison -> (ke|heat); there is no thermal route back into the
gauge field.

## Holonomy — the substrate's Rauch-Werner (`script/rellink/holonomy.mjs`)

The double cover measured dynamically: a massless probe (v=1, one
hop/tick, steered via `dir`) carries its frame around a closed
triangular plaquette — legs `[c, c2, c1^1]` with
`EDGES[c]+EDGES[c2]=EDGES[c1]`.  `w->F` right-multiplies by `BVG[c]`
per hop plus a central `PE` insertion per defected link crossed, so a
lap accumulates exactly the plaquette's Z2 flux into `PAR(F)`.

| arm | setup | parFlips | F end | verdict |
|---|---|---|---|---|
| A | clean plaquette, 1 lap | 0 | 90 (even) | no sheet flip |
| B | vison (painted leg-1 link), 1 lap | 1 | 91 = 90*PE | **EXACT** — PE central, vison inserts the center element |
| C | vison, 2 laps | 2 | 2 (even) | **4pi period** — one lap flips, two restore |
| D | vison, reversed loop | 1 | 93 | Z2 achiral — both senses flip |
| E | out-and-back on painted edge | 2 | — | even (can't fake a vison); reverse-forbidden skip observed |

**The lift is structure, not decoration.**  `F_B == F_A·PE` exactly —
the vison is the double-cover center element transported into the
frame, the same −1 a neutron picks up under one full rotation.  Two
laps restore the sheet (the 4pi period).  Complements cert7a-c: the
link reversibility and coboundary audits showed the gauge field is
consistent; this shows matter *reads* it as a spinor connection.

Measured: wasm rev 6c4ea9f, N=16, GAUGE_MODE=0 (read-only transport —
fixed background, no backreaction), plaquette u=(8,8,8) legs [0,11,5].

## Alignment recoil audit — the substrate's Einstein-de Haas (`script/rellink/align-audit.mjs`)

The electron-spin analysis left an open bookkeeping question: the
ledger has no angular-momentum column, so where does the recoil of a
coherent internal-state flip land?  Answer: an internal flip IS a
gauge operation.  Crossing a defected link PE-flips the frame AND
toggles the link with `dE=(4-2vb)*E_VISON` booked against the
carrier — the recoil is the vison ledger itself.

| arm | setup | result |
|---|---|---|
| A | mode 0 (read-only), 4 walkers x 3-link corridors | 12 parFlips, dLedger=0 — flips are free when the field can't write back |
| B | mode 1, same corridors | 12 flips -> dke=+384, dgauge_E=-384 exactly (12 heals x 32), resid=0 |
| C | one walker: corridor then clean rail | harvests +96, re-mints -96 as it rides on (3 mints, parks when broke), net dLedger=0, resid=0 |
| D | ergodic wanderer (dir=-1) in a painted forest | heals credit +32 to landing-site HEAT (the rod's share); mints debit ke; resid=0 |

**No sixth column needed.**  There is no separate AM observable at
the lattice level — internal-state changes are gauge transitions
whose recoil is the vison rest-energy ledger: ke<->gauge_E for
inertial matter (it accelerates), heat<->gauge_E for ergodic matter
(the body warms).  The audit caught a REAL counter bug on the first
run: resid=-128 traced to `bravais_visons()` scanning only
even-parity sites — but every EDGES vector has even coordinate-sum,
so parity(x+y+z) is hop-invariant and the lattice is **two
disconnected FCC sublattices**, each holding its own triangles.
Odd-sublattice visons were invisible to gauge_E — the dynamics were
conserved, the counter was blind.  Fixed; wasm rev c26b619-visfix.

## Spinor transport rate — the g-analog (`script/rellink/precession.mjs`)

`GAUGE[c]` is the pi-rotation about each edge's own axis in the 2O
lift (EL[36]=(0,S2,S2,0) for c0; u6 embeds (q3,q2,q1)->(x,y,z)).
A bond wing conjugates psi by u6(GAUGE[c]) per hop — measured by
parking one wing and riding the other, scanning all 169 Eab axis
pairs against `-(R^n a).b`:

| arm | result |
|---|---|
| P1 bare, A rides c0 | maxErr ~3e-7 over 8 hops — rep-exact, **zero anomalous term**.  E(0,0) alternates -1/+1 (pi per hop, SO3 period 2); axis-invariant E(7,7)=-1; U^2=-I at 2 hops, U^4=+I at 4 |
| P2 lockstep control | both wings ride: pinned at 3e-7 — (U x -U)\|singlet> = -\|singlet>, phase only (differential transport, not tick noise) |
| P3 direction | A rides c4 -> axis swaps to (1,0,1)/sqrt2 — the connection, not a universal rotation |
| P4 dressed | mode 1, painted rail: heals accelerate the massive wing (ke 32->128->32, hop schedule shifts 0,1,2,2,3,4,5,6) but Eab-vs-hop-count stays 3e-7 — **the dressing perturbs the trajectory, not the transport law**; resid=0 |

The kinematic half of the g-analog is exact: spinor transport is the
rep, no bare anomaly.  The substrate's dressing (self-field
backreaction) plays the Schwinger-correction role but books into
kinematics — ke and hop schedule — leaving the law untouched.

Honest residual: **no Zeeman term exists** — all 96 frame states are
energy-degenerate (F never enters the ledger), so there is no
orientation-energy for a magnetic moment to act on.  g in the
literal mu/L sense is not measurable in this engine; what's
measurable — the transport law — is rep-exact.

Side observations recorded for harness authors: ergodic walkers
(dir=-1) hop EVERY tick with no accumulator gate — "parked"
(ke=0 -> dir=-1) means diffusive, not frozen; and parity(x+y+z)
never changes under hopping, so even/odd sublattice matter never
mixes (contact exclusion, bonds, exchange all act per-sublattice).

## Zeeman species gap — the two-level field term (`script/rellink/zeeman.mjs`, GAUGE_MODE=2)

The missing Zeeman ingredient was that the defect field carried
magnitude only — no orientation for a frame to align against.  The
minimal term: a species gap MU.  On a defected-link crossing the PE
flip now moves MU between a sixth ledger column `internal`
(= MU * #u-parity walkers — derived state, can't drift) and ke/heat:

- g->u buys +MU from ke; ke < MU -> refused outright (goto denied —
  the unfavored species can't enter the field: the energetic
  Stern-Gerlach force, threshold exactly at ke=MU)
- u->g releases MU — inertial -> ke, ergodic -> landing-site heat

Measured (MU=8, E_VISON=8, N=16):

| arm | result |
|---|---|
| Z1 g ke=3 vs painted link | refused -> thermalized, wanders off still g — field wall repels the unfavored leg |
| Z2 corridor, ke=32 | alternating debit/release lands exactly: ke 32->56->96->120, int ends +8 (u), gE -96, resid=0 per tick |
| Z3 threshold | ke=8 crosses (parks at 0, heal -> heat +32); ke=7 refused — the boundary is sharp at MU |
| Z4 pulse | 16 u ergodic in a 36-link patch -> 9 conversions in 60t: int -72, gE -176 (22 heals), heat+drained +248 = 72+176 exactly, resid=0 |

**The magnetization ratchet**: u->g conversion is monotonic for
ergodic matter — release goes to heat not ke, so a converted walker
can never re-afford the g->u gap.  The defected region aligns the
gas and pays the Zeeman energy into the bulk — the E-dH
magnetization step with the alignment energy now an explicit ledger
column (the missing "AM register" turns out to be exactly this).
Ledger is now 6 columns: mass*8 + heat + drained + ke + gauge_E +
internal.

Honest status: the coupling is still INSERTED (MU is a parameter),
not derived — the substrate now supports a Zeeman channel, but
whether a g-analog ratio falls out of it needs the plaquette-
holonomy direction coupling (the sigma.B version) before the
"gyromagnetic" claim is earned.

## The sigma.B term — defected links as Stern-Gerlach analyzers (`script/rellink/zeeman-sg.mjs`, GAUGE_MODE=3)

The honest Zeeman channel: a defected link's field direction is its
own transport axis n(c) = (q3,q2,q1) of EL[GAUGE[c]] — the axis
u6(GAUGE[c]) itself precesses about, so the readout projector
commutes with transport.  On a defected-link crossing a bonded wing
gets its slot projectively read on n(c): Born weight (1+-<sigma_n>)/2
picks the outcome, the bond's new zE register records +-MU (books
the delta into `internal`), psi collapses to the rank-1 product

|+-n>|−n>, and an unaffordable anti-aligned outcome refuses the hop
— the field-gradient force, now on the actual C4 spinor.

Channel axes: c0->(0,1,1)/sqrt2, c2->(0,-1,1)/sqrt2 (orthogonal),
c4->(1,0,1)/sqrt2 (60 deg) — enough spread for the sequential-
analyzer experiment.

Measured (MU=8, N=16):

| arm | result |
|---|---|
| S1 collapse signature | post-readout Eab = -(a.n)(b.n) over all 169 axis pairs, maxErr 9.1e-8 — exact rank-1 product along the link axis, resid=0 |
| S2 Born on singlets | aligned 189/400 = 0.47 (~0.5), sum_resid=0 |
| S3 same axis (c0->c0) | repeat = 1.000 — the analyzer has memory |
| S3 orthogonal (c0->c2) | repeat = 0.512 (~0.5) |
| S3 60 deg (c0->c4) | repeat = 0.775 (~cos^2 30deg = 0.75), P(al2\|al1)=0.772 — the conditional Born law on the bond's spinor |
| S4 bounce (ke=4<MU=8) | crossed 90/bounced 110; bond left uncollapsed on every bounce (110/110), resid=0 |

This is the strongest spin-structure measurement so far: not just
two-valuedness, but the full projective-measurement package —
collapse, Born statistics, analyzer memory, and the cos^2(theta/2)
conditional law — emergent from transport + the Z2 defect field
acting on the bond's own spinor.  zE is the bond's alignment-energy
register; `internal` now = MU*(#u-parity) + sum(zE).

## The seeding confound — a harness-side RNG trap (fixed in-engine)

The 60-deg arm initially read 0.53 instead of 0.75 while every
per-trial diagnostic was correct.  Root cause: xorshift64 is a
GF(2)-LINEAR map — draw #k is linear in the seed, so an ensemble
re-initialized with consecutive seeds (5000+r, ~8 varying bits)
sees each draw position take only ~256 distinct values across runs.
Draw #12 happened to land bimodal at the extremes (188/24/188 vs
uniform ~100/200/100), quietly distorting every probability except
0.5 and degenerate 0/1 — which is why S2/S3-orthog/same-axis/S4
all passed while the one arm needing a genuine 0.75 failed.

Warmup can't fix it — linearity is exact at every depth.  Fix:
hash the seed through fmix64 (murmur3 finalizer) before seeding
the xorshift state in bravais_init.  Consecutive seeds now give
0.775 on the 60-deg arm, and all other arms are unchanged within
statistics.  LESSON for every ensemble harness in the suite: per-
run re-init with consecutive seeds is only safe post-fmix; any
non-degenerate probability measurement on an older build needs
hashed seeds (r*2654435761) as a workaround.

## The DERIVED coupling — mu_eff = the link's own rest-energy content (`script/rellink/zeeman-derived.mjs`, GAUGE_MODE=4)

Where does a non-authored Zeeman scale live?  The only field energy
a crossing ever sees is the link's own flip cost dE = (4-2*vb)*E_VISON
— so the gap rides on it:  mu_eff = |dE|, read live per crossing.
The Zeeman splitting is now PROPORTIONAL TO LOCAL FIELD STRENGTH —
a frustrated-bath link (vb=2) is a dead analyzer while an isolated
defect (vb=4) splits maximally at 4*E_VISON.  And a NEW predicate
fell out for free: a zero-strength field can't resolve a spin, so
vb=2 links skip the readout entirely (no collapse, no zE, free
passage) — measurement requires the field to hold energy.

Measured (E_VISON=8, N=16):

| arm | result |
|---|---|
| D1 isolated link | vb=4 -> mu_eff=32 derived; zE=+-32, collapse exact (maxErr 9e-8), resid=0 |
| D2 threshold | ke=31 -> crossed 100/200 (aligned rolls only); ke=33 -> 200/200 — the wall sits at the DERIVED 32, not an authored 8 |
| D3 dead analyzer | vb=2 -> no readout: \|E\|^2=3.0 = transported singlet (full-rank, unmeasured), zE=0, passage completely free (dE=0 too) |
| D4 conversion | vb=4 then vb=3 sequential: zE -32 -> +16, delta books (dL=[0,0,0,-64,+16,+48], resid=0 — incl. the OTHER wing's clean-hop mint +32/-4visons, mode>=1 toggles EVERY crossed link) |
| D5 statistics | Born 0.482, memory 1.000, orthog 0.512, 60deg 0.775 — identical to mode 3: probabilities don't see the scale |

What is and isn't derived now: the SCALE is the field's own
(|4-2vb|*E_VISON — no parameter), and its field-strength
proportionality is the right physics shape.  The remaining authored
piece is the functional form (|4-2vb| chosen over e.g. vb*E_VISON)
and the readout mechanism itself (the projector on n(c)) — the
energy scale is no longer a free number.

Process note: the mode>=1 backreaction toggles EVERY crossed link,
not just defected ones — a clean crossing mints 4 visons (-32 ke).
D4's ledger only reconciled once the bystander wing's clean-hop
mint was counted: "uninvolved" matter still writes the field.

## Which field-strength measure — the |4-2vb| form is FORCED (`script/rellink/zeeman-measure.mjs`, GAUGE_MODE=4/5/6)

Three candidate measures for the derived gap, all implemented and
measured side-by-side — mu_eff = |4-2vb| (m4) | vb (m5) | (4-vb)
(m6), all x E_VISON:

| vb | m4 \|4-2v\| | m5 v | m6 4-v |
|---|---|---|---|
| 0 | 32 | dead | 32 |
| 1 | 16 | 8 | 24 |
| 2 | dead | 16 | 16 |
| 3 | 16 | 24 | 8 |
| 4 | 32 | 32 | dead |

Every cell verified live; each mode's dead band shows the
no-readout signature (|E|^2=3, transported singlet).

The discriminating arm (M3): vb=1 and vb=3 are Z2-EQUIVALENT
configurations — the mandatory backreaction maps vb<->4-vb on every
crossing — yet only m4 gives them equal gap (16/16); m5 gives 8/24,
m6 gives 24/8.  Two arguments make |4-2vb| forced rather than
chosen:

1. **Flip invariance**: the field's own dynamics (toggle every
   crossing) exchange vb<->4-vb.  A measure that isn't symmetric
   assigns different field strengths to the same |field| in its two
   Z2 representations — it breaks the defect field's own symmetry.
   |4-2vb| is the unique symmetric profile.
2. **The channel quantum**: |dE| is literally the energy the link
   EXCHANGES on its toggle — the same channel the measurement books
   through.  vb*E is energy stored in adjacent triangles, never the
   quantum the link moves.

The monotone measures' dead bands are also physically absurd: m5
kills vb=0 (the MOST committed defect — removing it mints 4
visons); m6 kills vb=4 (the link that IS the entire local stored
flux).  m4's dead band at vb=2 is the one cell where dead means
something: neutral frustration = no net field to read.

Clean reframe: |4-2vb|/4 = |1 - vb/2| — the field asserts in
proportion to its frustration fraction's DISTANCE FROM HALF-
FILLING.  Neutral means dead, extremal means strong.

## Decomposed measurement — the roll and the record (`script/rellink/zeeman-record.mjs`, GAUGE_MODE=7)

The last authored pieces of the S-G eval were the *stochastic roll*
(rf() at the crossing) and the *invisible record* (the outcome lived
only in zE + collapsed psi).  Mode 7 removes both:

**Deterministic roll.**  No rf() at the eval — the outcome is a
hash (fmix64-style) of everything physically present at the crossing:
the bond's transported spinor (both columns, 20-bit fixed point), the
defect words of the two endpoint sites, k1, and the walker's own
microstate registers (F, prevC).  The outcome is a deterministic
function of (quantum state, apparatus microstate); Born statistics
become the *measure over microstates* rather than an oracle.  R2
measures the signature exactly: with the seed fixed, mode 3 gives 1
distinct outcome over sites (field-blind — the rng doesn't see the
field), mode 7 gives 2 (field-resolved).

**Record-in-field.**  The post-crossing defect bit IS the outcome:
aligned clears it (books dE via normal backreaction — the analyzer is
consumed), anti keeps it (dE=0 — the analyzer survives and carries the
which-way record).  R4 shows the record has dynamics: after wing1's
anti outcome, wing2's readout on the same link fires 200/200 — a
second particle literally reads the first's outcome off the field;
after aligned it finds no analyzer at all (0/200 in mode 4 the defect
is always consumed — mode 7's record makes it outcome-dependent).

**The Born-weight convergence test.**  Under a deterministic roll,
"Born rule" = "the measure of microstates hashing below p" — a
falsifiable claim about the apparatus, not an oracle.  With the
canonical singlet + painted configs the microstate ensemble is coarse
(site index only): 0.510 vs 0.5.  R3c adds quantum-state diversity
(12 approach channels -> u6-rotated psi): 0.667 over n=48,
inconclusive.  R3d adds *apparatus* diversity — pair-flips on the
analyzer's 4 triangles that preserve vb (and so mu) while changing
the defect words that feed the hash — 16 decoration variants per
site: **0.510** (204/400), and the 60-degree conditional arm reads
**0.760** vs Born 0.75.  The weight converges toward Born as the
hidden-variable space gets richer.

Factorization note (found via the mode-8 E3 arm): the roll must NOT
include psi bytes — psi enters through the threshold s only; the
roll is purely the apparatus hidden variable (site + defect words +
walker frame regs).  Mixing psi in let the conformed eigenstate leak
into the next roll (correlated sequential outcomes where the
microstate ensemble had only two psi values) AND biased the bare
ensemble (Born was 0.450/0.837 before the fix).  The roll/predicate
factorization is the right one: hidden variable picks a uniform
threshold; the quantum state sets only where the threshold sits.

What remains authored: the projector itself (the post-landing
collapse to |±n><±n| is still a stipulated matrix), the hash
function, and the record-write convention (aligned->clear).  But the
decomposition changes what's being claimed: no stochastic oracle, no
external record — measurement = deterministic resolution by local
microstate + a physical which-way bit stored in the field.  That is
the structure hidden-variable theories require, and its Born
statistics are now a *measurable property of the defect ensemble*
rather than a postulate.


## Deferred conformance — collapse as record-consultation, and the quantum eraser (GAUGE_MODE=8)

Mode 8 removes the last synchronous piece: at the crossing the field
writes the record bit but psi is NOT touched — the bond stays
coherent (physically: still entangled with the field).  Collapse
materializes only when a later S-G eval CONSULTS the record: intact
bit -> the slot conforms to the stored eigenstate (in the current
transported frame); destroyed bit -> the measurement un-happened.

| arm | result |
|---|---|
| E0 deferred collapse | lone crossing: \|E\|^2 = 3.00 (m8, still coherent) vs 1.00 (m7, collapsed) — the record exists, the collapse hasn't happened |
| E1 intact record | same-axis sequential: repeat = 1.000 — consult conforms psi to the stored bit |
| E2 eraser | record bit toggled between analyzers: repeat = 0.430 (~0.5) — destroying which-way info restores fresh Born statistics |
| E3 orthog | second analyzer on orthogonal axis: repeat = 0.540 — conformed eigenstate, fresh Born on the new axis |

The eraser (E2) is the signature the deferred model earns that the
stipulated projector never could: same-axis memory is 1.0 when the
field holds the record and ~0.5 when the record was destroyed in
between — whether a measurement HAPPENED is a fact about what the
field still contains, not about the crossing event itself.

What remains authored: the conformance projector (still a stipulated
matrix applied at consult), the hash, the bit<->outcome convention.
What's now derived: WHEN collapse occurs (first consultation), WHAT
it conforms to (the physically stored bit, including corruption by
intervening crossings), and THAT it can be undone (erasure).  The
measurement is no longer an event the code performs; it is a state
of affairs the field holds.

## Coherent records — the branch-shadow joint state and the interference fringe (GAUGE_MODE=9)

Mode 9 replaces the classical record bit with a sparse joint state:
each pending measurement stores `psi8[16]` = the C^8 bond⊗link
vector — branch0 = P_+ psi ⊗ |0> (aligned branch, defect clears),
branch1 = P_- psi ⊗ |1> (anti branch, defect kept).  Written at the
crossing; psi itself is untouched.  Consult (`resolve_rec`) samples
the branch by its NORM — `bit = (roll < p0/(p0+p1))` — so the Born
weight is now the Schmidt mass of the stored entangled state, not an
authored `(1+s)/2` formula: the last authored expression in the
measurement path is gone.  The winning branch renormalizes into
`b->psi`; the ledger books the realized branch atomically at consult
(bit0: toggle + dE_v, zE=-mu; bit1: keep link, zE=+mu), keeping all
six columns sealed with resid=0 at every tick — no expectation
values ever enter the integer ledger.

Two dynamical additions, both derived rather than authored:

- **u6 transports both branches.**  Every hop applies
  `apply_u6_psi` to each C^4 half of psi8.  Since
  `u6 = i(m.sigma)` has eigenvalues +-i on the record axis, each hop
  contributes exactly pi of relative phase — the substrate's own
  transport algebra supplies the phase register a classical record
  bit structurally lacks.
- **`bravais_link_rotate(bi,theta,phi)`** — a waveplate on the
  (branch0, branch1) pair: R = [[cos(t/2), e^{-ip}sin(t/2)],
  [e^{ip}sin(t/2), -cos(t/2)]].  theta=0 leaves the which-way
  record in the computational basis; theta=pi/2 mixed reads the
  coherent branches on an equatorial basis, restoring interference.
- **Environmental decoherence is live dynamics**: any crossing of
  the record link, or an external `link_flip` on it, resolves the
  pending bond FIRST — "the environment inspects the bit" is no
  longer a metaphor.  Two bookkeeping holes closed alongside: a
  WRITER denied at a wall/exclusion settles its pending record
  before ke is banked into heat (signed-ke underflow slips past
  resid==0), and `swap_contact` resolves pending records on both
  bonds before freeing the slots.  (Bug found en route: the
  affordability guard initially resolved on ANY wing's mint; it must
  trigger only on the record WRITER's own crossings — the partner
  wing's ke is irrelevant to the writer's booking.)

Verification matrix (`script/rellink/zeeman-coherent.mjs`):

| arm | result |
|---|---|
| F1 mode-8 regression | <E^2>=3.00, recOn==2 200/200; same-axis 1.000, orthog 0.500, 60deg 0.750 — all at theta=0 with resid=0 |
| F2 single-wing fringe | polarized input, theta=pi/2: y\|bit0 sweeps **-1.000 -> 0 -> +1.000 -> 0** over phi = 0..1.5pi (=-cos phi, visibility V=1.00); y\|bit1 the complement (+cos phi); unconditioned flat |
| F3 transport phase | one extra clean c0 hop BEFORE the rotation inverts the conditioned fringe EXACTLY (y\|bit0 -1.000 -> +1.000) — delta += pi from u6 = +-i acting directly on the \|+-n0> computational branches |
| F4 singlet two-wing cert | theta=0: E00^2+E08^2 = 0.000 (product records); theta=pi/2: 1.000 (conditioned states stay maximally entangled); single-wing marginal flat 0.000 at all phi (no-signaling cert) |
| F5 bystander decoherence | a massless unbonded bystander crossing the record link BEFORE the rotation resolves it (recOn 2->0, 120/120 verified) and the conditioned readout sits flat 0.000 at phi=0 — where the intact fringe is at \|y\|=1.  The early consult collapses psi onto n0, and n0 perp n2 |

Two measurement-harness lessons learned getting F2 to V=1.00:

- **A live partner wing contaminates the record.**  Left unparked,
  wing B hopped c1 at t=2, minted a defect, and on the t=3 ergodic
  roll (~1/12) stepped back across its own fresh link — resolving
  the brand-new joint record before the L2 consult and clipping ~10%
  of fringe visibility.  `wset(B, ke=0)` parks it inertially
  (hop_rate==0): the fringe snapped to exact +-1.000.
- **A fixed site gives a constant roll.**  The apparatus-hash hidden
  variable is seeded by (record link, defect words, writer regs) —
  identical scenario, identical roll, identical branch outcome
  FOREVER.  That is correct determinism, not a bug — but it makes
  the Born weight visible only over a SITE ensemble, which is the
  cleanest possible confirmation that the roll is a measure over
  real microstates and not a disguised RNG.  (Early F3 also used a
  c4 hop AFTER rotate — off-axis u6 tilts the already-erased Bloch
  vector instead of adding pure phase; on-axis c0 BEFORE rotate
  gives the exact pi inversion.)

Native + WASM cert8 (`src/test_bravais.c`, `script/rellink/
bravais-cert.mjs`): cert8a joint record + fringe (recOn==2 128/128,
V=1.00, resBad=0), cert8b transport-pi inversion, cert8c singlet
conditioned cert (1.000 vs 0.000), cert8d decoherence kill — all
PASS on both platforms.  The full gate is now **8/8 native + wasm**.

Two review catches closed with cert8d:
- The original F5/cert8d ran at phi=pi/2 — the fringe's own zero
  crossing — and the decay-minted bystander never hopped (mass=12,
  ke=32 -> hop_rate 43450 < 65536): the arm printed ~0.000 while
  resolving NOTHING.  Fixed per the failure-mode catalog (don't
  evaluate a control where the intact signal is already zero): now
  at phi=0 with the bystander-verified resolution asserted.
- cert6b's "pre-existing miss" had a real cause: the M7 fmix64 seed
  finalizer un-stratified the BSM draws — the old GF(2)-linear
  xorshift on consecutive seeds gave chi^2=0.04 artificial
  uniformity (S_uncond=0.0283); genuine multinomial noise at TR=200
  puts the 13^4-argmax tail at ~0.25.  TR=200->800 halves sigma_d
  (now 0.0955 — a clean >3sigma no-signaling gate at the same
  threshold).  Also closed: bravais_ledger writes 6 columns but
  every pre-M9 cert declared int64_t[5] — a latent stack overflow,
  now [6] with the internal column included in every seal sum.

The flat-fringe catch: on a singlet input the single-wing fringe is
IDENTICALLY flat (rho_A = I/2 on each conditioned branch — tracing
out wing B erases the interference).  F2 therefore uses a polarized
input; the singlet is certified through the two-wing conditioned
correlator (F4), where each branch-conditioned substate remains
maximally entangled.

What this earns: the record is now a real entangled joint state —
correlation replaced by superposition, Born weight replaced by
branch norm, collapse replaced by conditioning, and a physical
interference fringe appears that NO classical record can produce
(F5's flat-by-inspection control confirms it is the coherence, not
the bookkeeping, that carries the fringe).  What remains authored:
the von Neumann coupling form itself (P_+-to-|0>, P_-to-|1>), the
hash draw, and the axiomatic C^4 spinor — the same floor as before,
now with nothing but substrate structure between it and the
measurement outcome.
