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

## Open boundary — Arm B (parked)

The single deferred item: `rel_parity ∈ 2O` on the bond — a
48-valued joint orientation, the first group-valued
non-factorizable book. Its question is now precise: *what does
an authored pair register add beyond (a) a maintained conduit
(L_coh-bounded, exact while alive) and (b) the spinor-mode
spectrum?* For correlation read-back it would add reach past
L_coh; for mechanics, both local arms already cover it. It
belongs to a dedicated relational arm — the local baseline it
would be measured against is now fully characterized.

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
