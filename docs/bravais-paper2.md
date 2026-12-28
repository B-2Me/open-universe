---
title: Paper II — The Second Sheet
audio: /audio/bravais-paper2.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Second Sheet

*Group-Valued Frames, Spectral Shells, Temporal vs. Spatial Correlation,
Species Electronics, and a Sealed Engine v2 — the Measured Arc from the
`NodeState[N]` Wall to `bravais.c`*

**[Download PDF](/preprints/paper2-bravais.pdf)**

**Status: complete working draft** — abstract + §1–§7 + manifest.
Every number below is commit-anchored in `script/rellink/`,
`script/cascade/`, `docs/rel-link-1-findings.md`,
`docs/bravais-findings.md`, and `src/bravais.c` (+`src/test_bravais.c`).

---

## Abstract

Paper I closed with a wall, not a failure: a `NodeState[N]`
substrate — per-site registers updated by strictly local rules —
saturates the classical bound at $S=2.000$ on every spacelike
readout it can express, and its "720° sheet bit" is
transactionally invisible. This paper reports the second
campaign: instead of adding registers to the old engine, we built
a new substrate whose per-site state is a **group element** — a
frame in the binary octahedral group $2O$ (then $O_h^D = 2O
\times C_2$) with edge-parallel-transport — and measured what the
larger state algebra buys and what it provably cannot.

The measured ladder, in order. (i) The group law is exact:
contact exclusion saturates a site at precisely
$48 = 24 \times 2$ states, path-order lands two orderings to the
same endpoint on conjugate sheets, and the $360^\circ/720^\circ$
split is a mechanical property of the frame, not a tag.
(ii) Shell capacity is *spectral*, not bookkeeping: element-basis
walkers fill uniformly (honest negative), while the edge-π-gauged
wave operator on the cuboctahedral shell resolves six levels at
exact multiplicity 4, and the 13-site ball splits into the full
$3\Gamma_6 + 2\Gamma_7 + 4\Gamma_8$ spinor ladder — recovered by
local tick dynamics to <1%. (iii) The observable alphabet is
Bell-complete: $\Gamma_6 \otimes \Gamma_6$ reaches
$S = 2.8284 = 2\sqrt{2}$ exactly, with $\alpha(\theta) =
2\sin\theta$ — the *entire* substrate–QM gap is pinned at one
coordinate, joint-state factorizability. (iv) Temporal
correlation comes free where spatial does not: invasive
sequential reads on one local register give $LG_4 = 2.837$
(Leggett–Garg violation, certified by a 0.2652 invasiveness
audit) while per-site marginals of the same entangled bonds read
$S_{\text{proj}} = 0.0000$ — the $S \le 2$ / $S = 2\sqrt2$
boundary is *representational*, measured, not argued. (v) A
sparse entity-anchored `bondTab` keeps the joint sector alive:
$S_{\text{fix}} = 2.8284$ held across 78 cells of live
walker transport on opposing order-4 rails, then dephased as a
hop-parity clock ($1.4142 \leftrightarrow 2.8284$) at the first
structural event. (vi) The parity sector supports species
electronics — exact g/u diodes, $24/24$ permanent cavity traps,
osmotic pressure asymmetry ~10× — but a funded Maxwell demon
needs a non-reciprocal link *and* a fuel register: the ergodic
demon drains an entire reservoir ($0g/48u$, $\rho_{\rm in}=1.000$)
only at infinite refuel, while marginal funding is pure waste.
(vii) The same mechanics survives at the unitary level: $Z_2$
seam holonomy is real ($\max|\Delta\text{spec}| = 2.165$,
coboundaries gauge away to $0.00\text{e+0}$ bitwise), symplectic
energy conserves to 1.000000, and soft species diodes harden
monotonically ($T_{\rm blocked}: 0.887 \to 0.170 \to 0.010$ as
$V_u: 2 \to 48$).

The arc ends in compiled code: `bravais.c` — a clean-room Engine
v2 (not a `moore26` fork) carrying a sealed
`mass·8 + heat + drained + ke + gauge_E` ledger at `resid = 0`, exact
relativistic kinematics on a deterministic fractional-budget
accumulator, mass-defect pair-birth at $v \approx 0.66c$, and the
live $S_{\text{fix}}: 2.8284 \to 1.4142$ wall-thermalization
clock — bit-identical across native C and WASM, and mounted as
the browser instrument **Dirac's Belt**. What the second sheet
buys is exact symmetry structure; what it still cannot buy is a
tensor product — Paper II's contribution is measuring precisely
where that line sits and building the substrate that stands on it.

---

## 1. Introduction & the Paper I Hand-Off

Paper I's §7 named two ceilings of `NodeState[N]` architectures.
The first is *storage*: every register belongs to one address, so
a relational invariant that lives in neither wing ($s_A + s_B =
0$ as a single book) has nowhere to exist — the spacelike
plateau at $S = 2.000$ is architectural, not parametric. The
second is *legality*: a free `main()` can paint any joint
configuration, so "some joint states are illegal" cannot even be
written down. Both ceilings are measured statements, and this
paper treats them as design constraints rather than verdicts.

The response is a substrate whose state register carries a group
law. In `rel-link` (the edge-first toy) and then `bravais`, a
walker's state is not a scalar bundle but a **frame**
$F \in 2O$ — later $F \in O_h^D = 2O \times C_2$ — transported
across each FCC edge by a stored gauge element. Three things
become expressible that were structurally absent before: a
two-sheeted state space (parity species $g/u$, $Z_2$ link cuts,
$720^\circ$ holonomy), a conjugacy partner ($-e$, which makes
pair-birth definable), and covariant latching (subgroup cosets as
legal readout alphabets). What deliberately stays unchanged:
strict locality, integer/element updates, sealed conservation
ledgers, and the same honesty discipline — every claim below is
tier-classified (emergent / authored / measured null) and the
failure modes of Paper I's catalog are treated as audit
checklists, not history.

*Method note.* Where Paper I warned about tautologies, this
campaign hit them live: a conservation "cert" that divided by its
own total ($R+T+\mathrm{res}=1$ by construction) was replaced by
the symplectic energy cert (§6); a demon enrichment cert that
passed trivially on seeded population was hardened to require
enrichment *above* the seed followed by fail-open decay; and a
backward-launched control packet masquerading as reflection was
renormalized to fractions of the right-moving pulse. The
escapes matter as much as the numbers — they are the falsification
reflex doing its job.

## 2. The $2O$ Local Baseline & the Spectral Shell Ladder

### 2.1 The frame register (rel-link-1)

The baseline substrate places a $2O$ frame per site with
edge-π parallel transport: `i²=j²=k²=−e`, `ij=−ji`, order-4 π-face
lifts, order-8 `(1+i)/√2` lifts, and the double-lift diagonal
structure {r,−r}. The corner path-order carrier is measured, not
assumed: two orderings to the same endpoint land on conjugate
sheets — the lattice's native 720° mechanism.

Contact exclusion ($\Delta F = +e$ blocks) saturates a site at
**exactly 48 = 24 × 2** states (t≈184, coupon-collector
consistent, all {F,−F} doublets present); a live lattice of 64
roamers logs ~500 denied hops per 400 ticks with a dominant
emergent 6-hop/−e holonomy loop. The authored tick-budget dilation
measures **0.751 vs theory 0.750** — the CA-honest clock.

### 2.2 Conduit-carried bonds and $L_{\rm coh}$

A non-central bond $\Delta F_0 = k$ minted at contact is
transported **exactly** while a physical conduit connects the
members: $\Delta F_{\rm cov} = g_A^{-1}\,k\,g_A$ computed by
multiplying stored transporters along the trail chain, matching
the invariant ruler every coherent tick. Decoherence is channel
failure, not fidelity loss — two measured modes: decay gaps
(first break ~sep 18 at low traffic) and scrambling (~sep 26 at
64 roamers). Traffic is double-edged: 8→64 roamers *extended*
coherence 50→129 ticks by refreshing the corridor. The bond
survives separation only while $L_{\rm coh}$ holds — the local
answer to the separation fork.

### 2.3 The honest negative and the spectral ladder

The element-basis fill-order probe is a **measured null**:
{F,−F} arrival spacing ~15±4 vs uniform ~16, flat ΔF spectrum —
no mode ordering; capacity does not live in the element basis.

The wave-mode probe is the positive twin: a quaternion spinor
$\psi_x \in \mathbb{H}$ per site on the 12-vertex cuboctahedral
shell (its perimeter edges *are* FCC edges — no invented
geometry), hopped by the edge-π gauge. Scalar control ($U=1$)
gives ordinary-irrep degeneracies {2,6,6,10}; the gauged operator
gives **six levels at exact complex multiplicity 4** —
$\{3{-}\sqrt3,\, 2,\, 5{-}\sqrt3,\, 3{+}\sqrt3,\, 6,\,
5{+}\sqrt3\}$ — mirror-symmetric about $\lambda=4$ (exact chiral
symmetry), ground state gapped by {111} holonomy flux
($\lambda_{\min} = 3{-}\sqrt3$ where the scalar control has
$\lambda=0$). The 13-site ball resolves the full ladder:
**3Γ6 + 2Γ7 + 4Γ8 = 26 modes**, Γ7 doublets pinned at {4.0, 8.0},
Γ8 quartets matching $4 + w \pm (1 \pm \sqrt3)$ to four decimals,
the three Γ6 doublets summing to exact trace 36.000. And the
*local* wave update $\psi(t{+}1) = 2\psi(t) - \psi(t{-}1) - \alpha
L\psi$ reproduces every line via FFT (<1% off $\arccos(1 -
\alpha\lambda/2)$) — spectral structure generated by tick
dynamics, not diagonalization.

**Verdict:** shell capacity $\{2,2,4\}$ is a spectral property of
the gauged operator — realized exactly, invisible to
element-basis walkers. The negative and positive results close
the same question from both sides.

![**Figure 1 — The {2,2,4} ladder and the species diode.** Left: the 13-site ball spectrum resolves 3Γ6 + 2Γ7 + 4Γ8 = 26 modes (5 doublets + 4 quartets), versus the scalar control's ordinary-irrep degeneracies {2,6,6,10} (`rel-link-1.mjs` wave arm). Right: blocked-species transmission T_blocked collapses 0.887 → 0.170 → 0.010 as V_u runs 2 → 12 → 48 — a soft-to-hard species diode that is open (T=1.000) for the g species (`rel-link-14.mjs`).](/img/bravais-spectrum.svg)

### 2.4 Books vs. bounds (rel-link-2) and the ΔF membrane (rel-link-3)

The falsification matrix on relational books is exact:

- **Endpoint-resident books** are shared classical randomness:
  exhaustive $48^4$ search gives **$S_{\max} = 2.0000$ for every
  bond and partition** — 48-state local data changes nothing.
  The correlator is trit-valued {+1,−1,0} on the orbit;
  live-sheet reads distinguish conjugate lifts maximally
  ($\max|E(\delta) - E(-\delta)| = 2.0$ — the discrete spinor
  signature).
- **Transport decorrelates the book**: $S = 2.0000 \to 0.175$
  after 10 independent walks (each wing's frame picks up its own
  path holonomy).
- **Conduit books are signal channels**: outcome-parity stamps
  ride the maintained corridor at 1 link/tick —
  $S = 2.0000$ pre-arrival, then **$S = 4.0000$ — the algebraic
  PR-box corner — the tick the stamp arrives**, with flat
  marginals (dNS ≈ 0.05). A severed conduit restores 2.0000.
  Carrier = trail record; latency = conduit length.
- **Sequential reads** are order-sensitive iff the commutator is
  non-central: a $-e$ commutator flips **0/48 masked but 48/48
  live-sheet reads** — the sheet split echoing at the measurement
  layer. First non-commuting pair: $\max\|[P_i, S_x]\|_F = 1.054$,
  $|P\!\cdot\!S\,\psi|^2 = 0.0128$ vs $|S\!\cdot\!P\,\psi|^2 = 0$,
  unrecorded reads dephasing the alphabet to {1/13, 2/13}.

The ΔF membrane work (rel-link-3) turned the same exclusion into
wall physics: painted-frame walls are set-membership notch
filters with quantized permeability ({0:36, 1:12} for $|P|{=}1$,
{0:24, 4:24} for Q8). Three measured design rules: selectivity
is **exact** (sheetP admitted 166/166 −-sheet entries, zero
leakage — a working chirality-selective domain wall); partial
membranes pile up then leak *harder* (2/48 paint triples
wall-adjacent density 6.2→19.5 and escapes go *up* 36→47 —
resistance is a compressible queue); and disorder defeats
selectivity (speckle paint blocks the same mean fraction but
leaks ~3× the entries).

### 2.5 Bell-completeness of the alphabet (rel-link-4)

Granting a bipartite $\Psi \in \Gamma_a \otimes \Gamma_b$, does
the native observable alphabet reach Tsirelson? For axis
observables $O_n = \mathrm{sign}(J_n)$, $B^2 = 4I - [A_0,A_1]
\otimes [B_0,B_1]$ so $\|B\| = \sqrt{4 + \alpha_A \alpha_B}$ —
no state search needed. Measured:

- $\Gamma_6/\Gamma_7$: **$\alpha(\theta) = 2\sin\theta$ exactly**
  at every binned angle (78 axis pairs; $\alpha_{\max} = 2.0000$
  at face-vs-edge 90° — the FCC geometry natively contains the
  optimal commutator configuration).
- $\Gamma_8$: inverted law — $\alpha$ peaks at 45°/135° (1.9961)
  and falls to 1.0000 at 90°.

Max CHSH: $\Gamma_6{\otimes}\Gamma_6 = 2.8284$,
$\Gamma_7{\otimes}\Gamma_7 = 2.8284$ **exactly**;
$\Gamma_6{\otimes}\Gamma_8 = 2.8270$, $\Gamma_8{\otimes}\Gamma_8
= 2.8257$ (capped by $\alpha_{\max} < 2$).

**The gap collapses to one coordinate.** Projective structure:
present, exact. Observable angle law: present, exact.
Conditioning strength: measured. Only the tensor product itself
is missing — "shared knowledge" living in neither wing *is* a
non-product state, and no per-site register — 48, 96, or a full
local wave — can hold it. This is the paper's central boundary,
measured from both sides.

## 3. Time vs. Space — the Representation Boundary

### 3.1 The temporal arm (rel-link-6)

The conservation-symmetry engine splits into two mechanisms.
The temporal one — Leggett–Garg sequential dichotomic reads on
**one** local multiplet wave with collapse update — reproduces
the violation natively:

- $\Gamma_6$ projective sequence: $E = [0.7116, 0.7069, 0.7098,
  -0.7089] \Rightarrow \mathbf{LG_4 = 2.8373}$ vs the $2\sqrt2$
  prediction.
- Classical control (non-invasive reads of a pre-existing frame):
  $LG_4 = 2.0000$ mean, per-sample max 2 — the macrorealist
  bound holds exactly.
- Invasiveness audit: $\mathrm{mean}|P(A_3|\mathrm{read}\,A_2) -
  P(A_3|\mathrm{no}\,\mathrm{read})| = 0.2652 \ne 0$ — the
  intervening read genuinely mutates the register; the violation
  mechanism is the mutation itself (contextuality, not
  nonlocality).
- $\Gamma_8$ sign-reads: $LG_4 = 2.1215$ — above macrorealism,
  below Tsirelson; a sign() cut on $j=3/2$ is not a clean
  2-level observable.

### 3.2 Gates and the mint→separate→audit loop (rel-link-7/8)

The time→space conversion theorem needs exactly one
non-factorizable two-site gate plus coherent transport. The gate
census found the unique $2O$-covariant entangler: the commutant
$\mathrm{span}\{I, \mathrm{SWAP}\}$ contains
$V(\phi) = \cos(\phi/2)I + i\sin(\phi/2)\mathrm{SWAP}$ —
Heisenberg exchange / $\sqrt{\mathrm{SWAP}}$, covariance error
**0.00e+0 on all 48 $g$**, concurrence $C = |\sin\phi|$ reaching
$C = 1.0000$ at $\phi = \pi/2$. Class-III projector-conditioned
gates reach $C = 1.0000$ at balanced split.

Emergence is dynamical, not representational: a single exchange
collision under $H = \sigma \cdot \sigma$ mints
$C(\tau) = |\sin 4\tau|$, $C = 1$ at $\tau = \pi/8$ — unauthored.
And the representation boundary is *measured*: the identical
collision read two ways gives $S_{\rm proj} \le 1.9142 \to 0.0000$
on per-site marginals (a maximally-entangled marginal is $I/2$ —
no joint information per site) vs $S_{\rm joint} = 2.8284$ on the
kept joint sector. The line between $S \le 2$ and $S = 2\sqrt2$
is where the joint state has an **address**.

Two honest addenda matter for the physics: the raw exchange mint
produces a 50/50 singlet–triplet superposition
($|\mathrm{triplet}|^2 = |\mathrm{singlet}|^2 = 0.500000$ —
unitary exchange conserves $S^2$, so $S=0$ sector selection must
come from elsewhere: AFM relaxation or a conserved-singlet
fracture); and blind $S_{\rm ensemble}$ collapses to 0.06–0.39
unless corridors are matched — ensemble mixing is real when
holonomies differ.

### 3.3 Entity-anchored bonds and the opposing-rail shield (rel-link-10/11)

The ledger's final form: `bondTab : (entityA, entityB) → {ψ,
born}` — the record never moves; entities do. Minting is
*adjacency*-based (exchange is nearest-neighbor; wings are born
on parallel lanes). Results:

- **Parallel rails**: $S_{\rm fix} = 2.8284$ at every $T$
  ($u_A = u_B$ each hop; sep frozen at the lane offset).
- **Opposing rails** (head-on $+v/{-}v$): $S_{\rm fix} = 2.8284$
  at every $T$ while sep grows ballistically — the fastest
  separation is the best-shielded corridor. Mechanism:
  $(U(g) \otimes U(-g))|\psi^-\rangle = -(U \otimes U)|\psi^-\rangle
  = -|\psi^-\rangle$ — every FCC edge gauge is order 4, so the
  blind shield is free.
- **Diverging rails**: $S_{\rm max} = 2.8284$ flat (readout
  compensates) but $S_{\rm fix}$ **oscillates** — 0.0000 at all
  odd $T$, 2.8284 at all even $T$: every gauge has $g_c^2 = -e$,
  so deterministic rails re-canonicalize on even ticks. The
  period-2 structure was caught by extending the $T$-sample off
  powers of two — the original grid had hidden the oscillation.
- **Disordered walks**: both columns collapse (~0.01–0.5) —
  true one-sided unitary mixing.
- **The boundary, again**: same bonds read by joint sector
  $S = 2.8284$, by per-site marginals $S_{\rm proj} = 0.0000$ —
  flat to ~1e-16. 44,002 mint/dissolve cycles, zero resident —
  O(#bonds), not O(sites).

### 3.4 The live-engine side-car

`live-bond.mjs` drives the ledger with real `moore26` locomotion —
walker triads (3 odd masses + 2 conduits) whose hop channels feed
$u_6(g_c)$ per wing per tick:

- Opposing arm: **30 ticks of perfect lockstep, $dn=0$,
  $S_{\rm fix} = 2.8284$ every tick while sep grew 3.6 → 78 real
  cells** — pure channels {0:33}/{1:30}, zero anomalies.
- At t=31 the wall stall produced the predicted signature live:
  $dn = 1,2,3 \Rightarrow S_{\rm fix}$ flips
  $1.4142 \leftrightarrow 2.8284$ on hop parity.
- The provenance tracker (follow argmax-mass member cells;
  wing hop = majority vote) reads the parked-wing drag arm as a
  **perfect parity oscillation** — $S_{\rm fix}$ alternating
  every tick as $dn$ ticks 1..20, zero misses. The earlier
  "scrambled" numbers were a tracker artifact (Pattern 8), not
  physics.
- Measured negative: member-adjacent birth *scrambles* entities
  (395-mass fused cells, swapped allegiance) — the mint must be a
  post-collision record on already-separated bodies.

## 4. The Live Substrate Bridge

The ledger's remaining asks were two native channels: a collision
that triggers exchange, and entity identity robust under contact.
The live side measured both — mostly as honest negatives that
located the real mechanism.

### 4.1 spinor-map — the vortex-lump negative

Mapping the $\Gamma_6$ manifold onto a bound lump ($\hat{w} \in
S^2$ from mass-weighted circulation, $\gamma$ in the 720° cover
from phase) **validates extraction** — vortex lump holds
$\hat{w} = (0,0,1.000)$ exactly, $|L| = 53760$ stable over 120t —
but **closes both dynamical gates**: $\hat{w}$ translates rigidly
under kicks ($1 - w \cdot w' \le 0.001$; no spinor-transport
signature) and adjacent vortex pairs are completely inert over
100t (no merge/annihilate/exchange — bound lumps have no active
collision channel; moore26 interaction runs through the
packet/incipient layer these bodies don't source). The carrier
must be mobile — honest negative, kept in the record.

### 4.2 The incipient layer and the contact menu

The incipient probe found walkers are **strictly self-negotiating**:
exactly 6 forward offers on the move channel per member, armed and
consumed inside the tick (`incipOp = 0` always; `pack = 0`
throughout) — **zero bridging offers between wings in any
geometry**. Cruising locomotion cannot piggyback a mint trigger;
a bridging offer needs an ambient packet bath.

`chiral-collide.mjs` then enumerated the full two-body contact
menu — six measured states:

| state | mechanism | signature |
|---|---|---|
| fuse | bondPar=0, or even-parity simultaneous co-landing | 1152-mass brick, ev76=0 |
| annihilate | opposite-sign, range-2 face-axis | both triads burn to m=0 |
| co-move | same-sign sequential occupancy | 5 ev76 refusals, sep locks 2.1, masses 588/594→561/567, momentum through the refusal interface |
| standoff | same-sign odd-gap mutual refusal | ~6 ev76/tick in perpetuity (160/24t), sep 1.4, frozen 579/579 |
| ghost | grazing lanes | pass-through, masses unaffected |
| bound composite | perpendicular co-landing | fused 6-member body co-moves, ~1070 mass |

Decoherence arms: ambient medium is **transparent** (packet bath
evaporates in 1t; heat-200 slab zero deflection; mutfric/batheq
couplings identical). Structural events are the only dephasers —
and they arrive as *absorption*, not scattering: the lump
captures wing A (lump mass ~582→1874), the wing stalls at 7 hops,
$dn \to -23$ — while $S_{\rm fix}$ ticks a perfect parity clock
throughout.

The perpendicular-crossing arm proved the **ev76-triggered native
mint**: in every arm where both wings launch and refusal fires,
mint lands at the first ev76 tick and post-mint
$S_{\max} = 2.8284$ holds through the window. But two
5-cell triads crossing at 90° always tangle — wing *integrity*
post-crossing is the open problem, not the trigger.

### 4.3 decay-mint — the parent-decay Bell pair

The closing result skips the crossing problem entirely: the pair
is **born separated on the optimal shield geometry**. Phase-7
string-break (a ≥12-node saturated tube fracturing once) mints
conjugate endpoints: on the odd-sublattice diagonal with
`qBreakKick`, the fracture produces the engine's own $q\bar q$
pair — 768 mass each, $p = -384/+384$, charge $\pm 8$,
bondPar $\pm 127$ — real engine registers, not side-car fiction.

47 ticks of real recession on the ±{1,1,0} rails: head −6→−28
(22 hops, pure ch1), tail +6→+23 (17 hops, pure ch0), zero
anomalies, sep 17→72 cells. $S_{\max} = 2.8284$ **every tick** —
the joint sector stays maximally entangled through fracture and
creep — while $S_{\rm fix}$ ticks the clean
$1.4142/2.8284$ hop-parity clock on the daughters' asymmetric
creep (real engine noise producing the one-sided $u^{dn} \otimes
I$ rotation on a *natively born* pair). The full physical Bell
analog — parent decay → conjugate mint → opposing recession →
audit — is closed on `moore26` itself.

## 5. Species Electronics & the Funded Demon

### 5.1 The $O_h^D$ register (rel-link-5) and the gauge convention (rel-link-9)

Extending to $O_h^D = 2O \times C_2$ (96 elements,
$(g,p)(h,q) = (gh, p \oplus q)$, $P$ central, $P^2 = e$): 113
subgroups, 16 conjugacy classes; exactly 3 mutually independent
index-2 partitions; 12 order-12 subgroups each partitioning into
8 equal cosets — the covariant latch family retains a 3-bit
budget inside the restricted (audit-proof) alphabet.

The port convention is a measured fork, not a detail:
`BVG[c] = (GAUGE[c], c&1)` paired reversed edges with *opposite*
parity — out-and-back netted $P$, not $e$: **broken 12/12
edges**. Both uniform lifts are exact: `allp` (Z₂-flux vacuum,
hop always flips g/u) and `flat` (parity conserved — **the
default**). Under `flat`, `parityU` walls become permanent
species filters: entries [567, 0, 580, 0] all-gerade, wall-adj
pileup 32.7 — the strongest back-pressure measured, exceeding
seal96.

### 5.2 Defect walls and composites (rel-link-12)

rel-link-12 ran the passive suite on *site* defects (PE applied
on landing); rel-link-13 then **promoted defects to links** —
the site convention broke reversibility (the defect fired on
one leg only) and mixed in-plane parity spuriously. On the
$x{+}0.5$ interface a cut applies $PE$ on any crossing;
out-and-back nets $P^2 = e$ **exactly — 0/1152 failures**,
in-plane hops untouched. A true $Z_2$ domain wall.

Composites give species electronics with exact transit spectra:

- **[U|D] diode**: L→R transmits u-only (0.500), R→L g-only —
  one species per direction, *converted* at the wall.
- **Live diode**: L chamber holds 32g/0u exactly (u never exists
  left of the wall); R accumulates converted output.
- **Bare parityU cavity**: inside-u pinned **24/24 for the entire
  run** — permanent exclusion as confinement.
- **Converter cavity**: admits outside-u (delivered as g), emits
  inside-g (as u) — equilibrates ~1:1, a steady state, **not** a
  ratchet.
- **Osmotic partition**: face pileup g-side 2.0 vs u-side 21.3
  (~10× asymmetric back-pressure across one membrane); partition
  entries g=132/u=0 exact.

### 5.3 The pump (rel-link-13) and the funded demon (rel-link-15)

No passive composite ratchets — PE defects are reciprocal by
construction. Adding **one non-reciprocal element** (a gated cut:
admits g→u, refuses u→g with probability `deny`) converts the
equilibrator into a single-link Maxwell demon:

- `deny=1`: inside saturates **4g/20u by t≈100** — ~83–86% u
  enrichment; every inside-u is demon-made; the demon then
  *idles* — fuel exhaustion, not capacity, ends pumping.
- Deny sweep: $\rho_{\rm in}(u)$ climbs 0.647→0.864; the absolute
  level is finite-time lag — the signal is deny-monotonicity.
- Caveat carried honestly: the unfunded demon's interventions are
  metered but not debited — an open Second-Law loophole.

rel-link-15 closes it with a **fuel register**: each refusal
debits `cost`; $H < \mathrm{cost}$ fails the gate open. Results:

- $H=5$, cost 1: exactly 5 refusals then fail-open — PASS.
- $H=30$: transient spike to 13u, then decay to ~6g/11u mixing —
  enrichment is **fuel-transient, never perpetual**; the
  falsifiable Second-Law signature.
- Refuel sweep: $r=0.1$ burns 219 tokens for **zero** net gain;
  $r \ge 0.5$ sustains saturation — a critical funding threshold
  (threshold economics: intermediate funding is pure waste).
- Work→gain is measurable: $\ln(\rho_{\rm in}/\rho_{\rm out})$ per
  token ≈ 0.006–0.007 in sustained arms.

**Two confinement regimes, cleanly separated.** All of the above
rides on undecaying trail-wear (ruts freeze demand after a
one-time setup cost — memory-assisted confinement). At bias=0
(true ergodic gas), cut traffic never stops (~2950 crossings by
t=2000), $r=0.5$ burns 1016 tokens and *still* can't hold
enrichment, and the $r=\infty$ arm reaches the true absorbing
limit: **inside = 0g/48u, $\rho_{\rm in} = 1.000$, 13,398
cumulative refusals** — the demon drains the entire reservoir.
Memory-assisted confinement is capital; ergodic confinement is
continuous Carnot upkeep. The funded-demon verdict stands in
both — only the cost model differs.

![**Figure 2 — The funded demon.** Left: the H=30 fuel transient — inside-u spikes to 13 while funded, the tank empties, and the trap relaxes to ~6g/11u mixing (`rel-link-15.mjs` arm B). Right: sustained ρ_in versus refuel rate r on the two confinement regimes — memory-assisted (bias=0.35, ruts freeze demand) saturates at 4g/20u for r≥0.5 while marginal r=0.1 burns 219 tokens for zero gain; the ergodic arm (bias=0) needs r=∞ to reach the absorbing 0g/48u limit.](/img/bravais-demon.svg)

## 6. Gauged $O_h^D$ Wave Scattering (rel-link-14)

The wave sector at full parity: parity bispinor
$\Psi_x = (\psi_g, \psi_u)$ per site; vacuum edges transport
$U_6(g_c) \otimes I_2$; defect cuts transport
$U_6(g_c) \otimes \tau_x$.

**The gauge caveat, verified and load-bearing:** in the
$\psi_\pm = (\psi_g \pm \psi_u)/\sqrt2$ basis every edge is $+1$
on $\psi_+$ and $\pm1$ on $\psi_-$, so a cut-set that is a
*coboundary* is pure gauge. Physical content needs odd seams
around a closed cycle (genuine $Z_2$ holonomy) or a
**non-commuting barrier** $V_u$: the sign-flip gauge maps
$V_u \to V_g$ on one side — a different operator, so
cut-vs-barrier *order* is physical.

Measured:

- **Coboundary = nothing**: hemisphere cut gives spectrum
  identical to flat, $\max|d| = 0.00\text{e+0}$ **bitwise** on
  shell and ball (and $V_u = 2$ sitting fully on one side gauges
  away too — its "mode split" was the barrier's own effect, not
  defect physics).
- **$Z_2$ holonomy is real**: thin torus, 0 vs 1 seam:
  $\max|d_{\rm spec}| = 2.165$; 0 vs 2 seams: $0.00\text{e+0}$
  ($P^2 = e$ restored); the strong cert —
  $\mathrm{spec}(L_{8,\,1\,\mathrm{seam}}) = \mathrm{spec}(L_+)
  \cup \mathrm{spec}(L_{-,\rm twisted})$ to **5.2e-14**.
- **Straddling is the real configuration**: $V_u$ on both sides
  of the cut → flat+V vs cut+V differ by
  $\max|d_{\rm spec}| = 0.731$ — $[\tau_x, P_u] \neq 0$ defect
  physics, non-gaugeable.
- **Unitarity cert (the honest one)**: the leapfrog update
  conserves symplectic energy
  $E = \|\Psi_t - \Psi_{t-1}\|^2 + a\langle\Psi_t, L\Psi_{t-1}\rangle$ —
  $E_T/E_0 = 1.000000$ on a 2000t control. The earlier
  $R+T+\mathrm{res} = 1$ was algebra, not a cert (Pattern 2,
  caught and replaced).
- **Soft-to-hard diodes**: blocked-species transmission
  $T_{\rm blocked} = 0.887 \to 0.170 \to 0.010$ as
  $V_u: 2 \to 12 \to 48$ — the walker's hard exclusion is the
  $V \to \infty$ limit; the allowed direction stays ~0.76–1.01
  with species **converted** at the cut (g-in → T_u), matching
  the walker diode in wave language. Normalization note: the
  launch splits ~half backward into the drain (flat $R = 0.49$ —
  the control's own confound); all figures are fractions of the
  right-moving pulse.
- **Defect cavity**: cuts *inside* the walls (seam 8.5) gauge to
  an asymmetric $[V_u | V_g]$ cavity: open control 14 peaks →
  walls-only 10 → **defect cavity 5** {1.264, 1.350, 1.460,
  1.669, 1.878} — a much sparser discrete spectrum.

## 7. Engine v2 — `bravais.c` and Dirac's Belt

The audited arc compiles into a sealed kernel. `src/bravais.c` is
clean-room — `NodeState` = {mass, heat, wall, defect, head}, walkers ≈24 B
{`x,y,z,F,prevC,dir,mass,ke,acc,bond`}, group sector in
procedurally-built `BVCAY[96][96]` Cayley tables with the flat
lift `BVG[c] = GAUGE[c]<<1`.

**Sealed physics.** `mass·8 + heat + drained + ke + gauge_E` closes
at `resid = 0` — `ke` is a primary conserved register (never
recomputed as $p^2/2m$: no truncation leak). Inertial kinematics
uses a deterministic 16.16 fractional accumulator
(`acc += rate`, hop at ≥65536) with the exact relativistic rate
$v = \sqrt{ke(ke + 2E_0)}/(ke + E_0)$ — $ke=0$ parks, $m=0$
luminal, smooth $c$-asymptote, zero clamps; and **bit-identical
native↔WASM trajectories**, so equal-mass wings hold the $dn=0$
Bell lockstep at any sub-luminal speed.

**Mass-defect birth.** `bravais_decay` debits 32 site mass (=256
units) into a conjugate $\Delta F = -e$ doublet on opposing
momentum channels — 2×(12 rest + 32 ke), exact 256 closure,
launching both wings at $v \approx 0.66c$ with a `bondTab`
singlet. **Inelastic thermalization** on denial books
$ke \to \mathrm{heat}$ 1:1 at the collision site — the
falsifiable $\Delta\mathrm{heat} = 32$ observable — and parks the
wing ($\mathrm{dir} = -1$) into ergodicity.

**Seven gate certs, green on both architectures** (native
`test_bravais.c` and the Node WASM driver `bravais-cert.mjs` —
trajectories bit-identical):

| cert | result |
|---|---|
| sealed ledger | resid **0** over conversions + live decay + wall thermalization |
| $O_h^D$ geometry | **0/1152** out-and-back; square→−e, square²→+e |
| funded demon | finite bath: 111 refusals, inside-u peak 30, fail-open; isothermal: **0** denials |
| Bell corridor | $S_{\rm fix} = 2.8284$ sub-luminally incl. torus lap; wall stall → $\Delta\mathrm{heat} = 32$, $S \to 1.4142$ |
| contact exchange | co-occupancy mint (M3): spin-0 arm $S_{\rm fix} = 2.8284$ every tick; raw arm $S_{\max} = 2.8284$ w/ $S_{\rm fix}$ dipping to 0; perpendicular arm period-oscillating $S_{\rm fix}$ at constant $S_{\max}$; $\Delta F=-e$ control $S_{\max} = 2.0000$ — no counterfeit |
| Bell swap | co-occupancy BSM (M4): 200/200 swaps, outcomes **{50,50,49,51}**, every branch $S_{\max}=2.8284$, $\Psi^-$ pins $S_{\rm fix}=2.8284$; herald-blind $S_{\rm uncond}=0.0283$; separable input $S_{\max}=2.0000$; antipodal A,D crossings all same-bond (**adMeet=400, bad=0**); post-swap stall $\Delta\mathrm{heat}=32$, $S\to1.4142$ |
| gauge backreaction | dynamic $\mathbb{Z}_2$ links (M5): **0/1152** out-and-back under toggled defects; coboundary returns to **0 visons** exactly; write/heal chain — A $ke\ 64\to32\to0$ writes two 4-vison rings, trailing B reads the wake ($g\to u$), heals both $ke\ 16\to48\to80$; 200t ergodic+cluster audit **resid=0** on the 5-column ledger |

The M3 mint is **triggered, not debited**: an unbonded walker landing
on a site holding another unbonded walker (past the $\Delta F=+e$
exclusion) mints a `bondTab` pair from the product spinor — read
natively off the frames as $|\psi(F)\rangle = U_6(F{\gg}1)|0\rangle$.
Mode 1 applies raw $U(\tau=\pi/8)$ exchange (the measured 50/50
sector mix); mode 2 projects onto the singlet — the conserved-$S^2$
selection that moore26 obtained from fracture. Both wings keep
`dir`/`ke`/`acc` and separate with zero shear — the triad failure
that defeated every moore26 crossing geometry is structural absence
here, because a walker *is* a single-site $O_h^D$ entity. The
$\Delta F=-e$ arm is the anti-counterfeit control: conjugate arrivals
carry the *same ray* up to sign, the product is SWAP-symmetric
(triplet sector), exchange leaves it separable at $S_{\max}=2.0000$
exactly — the channel mints only genuine orthogonal-frame
entanglement.

The M4-Bell extension (`bravais_swap_mode`) is the same trigger,
one level up: two walkers bonded on *different* pairs co-occupying
a site undergo a full four-outcome Bell-state measurement on the
meeting wing pair $(B,C)$. Both pair states are read as $2\times2$
complex matrices $M_{AB}$, $N_{CD}$ (transposed when the meeting
wing sits in the odd slot) and contracted against the Bell
projectors, $\Psi^{(k)}_{AD} = M\,(K^{(k)})^{*}\,N$ with branch
weights $p_k = \lVert\Psi^{(k)}\rVert_F^2$ — one herald $k$ is
rolled by the engine `rf()`, the normalized outer state re-bonds
the never-meet-as-separate-pairs wings $A{\leftrightarrow}D$, and $B,C$ return
to the unbonded pool. Dissolved slots recycle through an
`active`/`bsm`-tagged `bondAlloc()`, a $b_1 \neq b_2$ guard skips
same-bond wrap re-collisions, and zero energy moves so the sealed
ledger is untouched. Over 200 trials every branch lands a
maximally entangled $A,D$ pair with uniform heralds, the
herald-blind mixture washes to $S_{\rm uncond}=0.0283$ — the
no-signaling guard certifies the swap carries nothing without the
classical 2-bit herald — and a separable input stays separable,
certifying the projection mints no counterfeit entanglement.

The M5 extension (`bravais_gauge_mode`) closes the last one-way
arrow: link defects are no longer harness-painted but a **per-link
$\mathbb{Z}_2$ gauge field** that walkers write and read — matter
writes geometry, geometry steers matter. `NodeState` carries a
12-bit `defect` mask mirrored on both endpoints of each link so
$P^2=e$ is an invariant by construction. Energy lives in plaquette
flux, not link bits: every FCC edge borders 4 triangular plaquettes
(`EDGE_TRI`), each frustrated triangle is a vison with
$E_v = 8$ rest units, and a link toggle gives the exact integer law
$\Delta E = (4 - 2 v_{\rm before})\,E_v \in \{-4,-2,0,+2,+4\}E_v$.
Crossings read the field on transit (a set bit applies $PE$: $g
\leftrightarrow u$) and backreact after landing — excitation debits
walker `ke` (parking at 0), relaxation credits it back 1:1.
cert7a–d: **0/1152** out-and-back under arbitrary toggles;
coboundary flips return to **0 visons** exactly (gauge invariance
falls out of the ledger, not asserted); a $ke=64$ writer slows
$64\to32\to0$ minting two 4-vison rings while a trailing $ke=16$
walker reads the wake, flips parity, and heals both for
$16\to48\to80$; and the 200-tick ergodic+cluster audit holds
`resid=0` on the five-column ledger.

The phenomenology campaign `bravais-gauge.mjs` (`51423f4`) then
measured the coupled field dynamically. Bell–gauge decoupling is
exact: since $PE$ is central in $O_h^D$, read-only defect crossings
flip parity four times with $S_{\rm fix}$ pinned at 2.8284, while
kinetic-recoil arms dephase without any wall — a parked wing wanders
off-rail ergodically and $S_{\rm fix}$ drifts to **0.0000** with
$S_{\max}=2.8284$ throughout (basis drift, never decoherence). The
wake is exactly one rail wide and direction-blind: co- and
counter-propagating on-axis surfers harvest the full $+64$ `ke` and
flip parity twice, while one perpendicular $(1,-1,0)$ step falls
outside the cross-section entirely. Ergodic annealing plateaus at
12–16 visons — **zero-temperature Glauber arrest**: `ke=0` walkers
can only flip links bordering $v_{\rm before}\ge2$ triangles, so
defected links at $v_{\rm before}\le1$ are absorbing and the residue
locks into local minima where every link has $\Delta E\ge+16$. The
heat$\to$gauge$_E$ channel is provably closed — a $T=32768$ bath
mints zero visons in 200 ticks; backreaction is matter-only.

![**Figure 3 — Kernel Bell instrumentation, all live engine data.** Left: cert4's stall clock — $S_{\rm fix}$ holds 2.8284 through the torus lap and drops to the dephased 1.4142 level on wall stall ($\Delta$heat=32). Center: cert5's contact-mint arms — spin-0 pins $S_{\rm fix}=2.8284$, raw exchange holds $S_{\max}=2.8284$ with $S_{\rm fix}$ dips to 0, perpendicular transport oscillates at constant $S_{\max}$, and the $\Delta F=-e$ control stays separable at 2.0000. Right: cert6's BSM heralds {50,50,49,51} over 200 trials with herald-blind $S_{\rm uncond}=0.0283$ — no signaling without the classical herald.](/img/bravais-bell.svg)

**Dirac's Belt** mounts the kernel in the browser (WASM,
`createBravais`, scalar-only ABI, `gitrev` provenance stamp): four
live instruments — the turnstile (demon cavity with an ignite/
isothermal/cool bath and metered boundary injections so the HUD's
`resid` stays honest at 0), the belt (fire a pair, drop a seal
wall, watch $S_{\rm fix}$ and the parity clock run live), the
swap (two pairs on one rail, a $\Phi^\pm/\Psi^\pm$ herald badge the
tick the inner wings collide, and $S_{\rm fix}(A,D)$ sparkline
jumping $0 \to 2.8284$ on $\Psi^-$ heralds), and **the wake**
(the dynamic $\mathbb{Z}_2$ field: a $ke=64$ writer sheds rings
and parks, a $ke=16$ surfer reads the wake and harvests
$16\to48\to80$, and a `cluster`/`gas` pair drops vison seeds and
anneals them onto the kinetic floor — with `visons` and
`gauge_E` live in the HUD's five-column `resid=0`).

### Open items carried forward

- **Mint emergence in compiled code** — *closed (M3, cert5)*:
  co-occupancy now triggers exchange natively (`bravais_exch_mode`),
  spin-0 projection supplies the conserved-$S^2$ sector selection,
  and the $\Delta F=-e$ same-ray control certifies no counterfeit
  entanglement. The packet-bath bridging offer stays closed by
  measurement — packets are 1-hop offers, wrong topology for
  coherent A↔B exchange (bravais findings, `dca13c9` arm).
- **Non-local correlation transport** — *closed (M4, cert6)*:
  a four-outcome Bell-state measurement on the meeting wings
  re-bonds the outer wings (which never meet as separate pairs) at $S_{\max}=2.8284$,
  with a live $b_1 \neq b_2$ guard under antipodal torus
  recrossing (adMeet=400, bad=0) and a herald-blind
  $S_{\rm uncond}=0.0283$ no-signaling bound.
- **Entity provenance under contact** — *closed in the C kernel*:
  single-site $O_h^D$ walkers mint and separate shear-free with
  identity by construction (`bondTab` handles). The moore26
  triad-shear tangle that motivated the question is a property of
  multi-cell entities on that substrate, not of the kernel.
- **Calibration**: no dimensionful anchors claimed — the
  kinematics is exact in lattice units; the `E_0 = 8·m` ratio is
  an authored constant awaiting a second independent scale.

---

## Appendix A — Reproducibility Manifest

Every headline number traces to a committed harness. The
fine-grained registers are `docs/rel-link-1-findings.md` (frozen
baseline) and `docs/bravais-findings.md` (the running monograph).

| § | headline number | harness | anchor |
|---|---|---|---|
| 2.1 | 48=24×2 saturation; 0.751 dilation; 720° carrier | `script/rellink/rel-link-1.mjs` | frozen `be2de9a` |
| 2.2 | conduit-exact bonds; $L_{\rm coh}$ two-channel failure | `rel-link-1.mjs` bonds arm | rel-link-1 findings |
| 2.3 | fill-order null; $\{2,2,4\}$ → $3\Gamma_6{+}2\Gamma_7{+}4\Gamma_8$; <1% tick FFT | `rel-link-1.mjs` wave arm | rel-link-1 findings |
| 2.4 | $S_{\max}=2.0000$ exact; PR-corner 4.0000 on arrival; 166/166 selectivity; pileup 6.2→19.5 | `rel-link-2.mjs`, `rel-link-3.mjs` | rel-link-1 findings Arms B/C |
| 2.5 | $\alpha(\theta)=2\sin\theta$; $\Gamma_6{\otimes}\Gamma_6=2.8284$ | `rel-link-4.mjs` | rel-link-1 findings Arm D |
| 3.1 | $LG_4=2.8373$ projective vs 2.0000 classical; invasiveness 0.2652 | `rel-link-6.mjs` | bravais findings Arm F |
| 3.2 | $\sqrt{\mathrm{SWAP}}$ C=1; exchange $C=\lvert\sin4\tau\rvert$; $S_{\rm proj}\to0.0000$; 50/50 sector mix | `rel-link-7.mjs`, `rel-link-8.mjs` | bravais findings Arms G/H |
| 3.3 | entity anchor; opposing-rail shield; period-2 $S_{\rm fix}$ | `rel-link-10.mjs`, `rel-link-11.mjs`, `lib/wave2.mjs` | bravais findings §11 |
| 3.4 | 78-cell live lockstep; hop-parity clock; provenance tracker | `script/cascade/live-bond.mjs` | bravais findings §11 addendum |
| 4.1 | vortex-lump extraction OK, both gates closed | `script/cascade/spinor-map.mjs` | bravais findings §spinor-map |
| 4.2 | self-negotiation census; six-state contact menu; bath transparency | `incip-probe.mjs`, `chiral-collide.mjs`, `live-bond.mjs` bath arms | bravais findings |
| 4.3 | Phase-7 conjugate mint; 47t recession; $S_{\max}=2.8284$ every tick | `decay-mint.mjs`, `src/moore26.c` fracture block | bravais findings §decay-mint |
| 5.1 | BVG c1 broken 12/12; flat/allp exact; parityU permanent filter | `rel-link-9.mjs --bvg` | bravais findings §9 |
| 5.2 | diode spectra; 24/24 trap; osmotic ~10× (site defects); link-defect 0/1152 (rel-link-13) | `rel-link-12.mjs`, `rel-link-13.mjs` | bravais findings §12/§13 |
| 5.3 | gated-cut demon 83–86%; funded fuel-transient; ergodic $r{=}\infty$ → 0g/48u | `rel-link-13.mjs`, `rel-link-15.mjs` | bravais findings §13/§15 |
| 6 | coboundary 0.00e+0; seam 2.165/5.2e-14; straddle 0.731; symplectic 1.000000; $T_{\rm blocked}$ 0.887→0.010 | `rel-link-14.mjs` | bravais findings §14 |
| 7 | resid=0; 0/1152; demon/stall certs; $v\approx0.66c$ birth; contact mint $S_{\max}=2.8284$ / control $2.0000$; BSM swap {50,50,49,51} / $S_{\rm uncond}=0.0283$ / adMeet=400(bad=0); gauge write/heal $ke\ 64\to32\to0$ / $16\to48\to80$ / coboundary 0 visons; gauge phenomenology — Bell–gauge decoupling exact, one-rail wake, Glauber arrest floor, heat channel closed | `src/test_bravais.c` (cert7), `script/rellink/bravais-cert.mjs`, `script/rellink/bravais-gauge.mjs` | commits `fe037d2`, `9e96225`, `91bc666`, `761dca3`, `1928ef2`, `6c4ea9f`, `c26b619`, `51423f4` |

*Build discipline:* `src/bravais.c` compiles to native
(`gcc -O2`, `test_bravais.c`) and WASM (`createBravais` via
`src/build.sh` → `docs/public/wasm/belt/`) with **bit-identical
trajectories** — the deterministic accumulator makes parity a
verification, not a hope. The WASM driver refuses stale artifacts
(mtime guard + `bravais_gitrev()` stamp). The browser instrument
(`docs/.vitepress/belt/main.js`) reads scalars only — no struct
punning crosses the boundary.

*Adjacent record:* the 12-pattern failure-mode taxonomy that this
campaign's escapes produced lives at
[Engineering Patterns](/engineering-patterns) and is the standing
pre-commit audit gate for all harness work in this repo.
