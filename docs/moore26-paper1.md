---
title: Paper I — The Lattice Ledger
---

# The Lattice Ledger

*Emergent Thermodynamics, Conducted Fields, Optical Coherence, and
Structural Locality Bounds in a Strictly Local Discrete Substrate*

**Status: working draft.** Every number below is commit-anchored in
`results/` + `docs/moore26-findings.md` against `src/moore26.c`.
Section stubs carry the measured claims; prose lands as sections
are drafted.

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
but no modal Casimir structure; and proper time dilates under
congestion load, not velocity. The result is a falsification-grade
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

## 3. Thermodynamics, Rheology & Equation of State *(stub)*

- Antisymmetric pairwise conduction: $D = 9.3 \cdot
  2^{-\text{shift}}$ cells²/tick, linear $\sigma^2(t)$.
- `qPumpCarnot` cold-side entropy rejection: $\eta = 1 - T_c/T_h$
  exact; isothermal perpetual-motion demon killed.
- Open-box mass plateau $M \approx \text{flux}\times 2^\text{shift}$;
  ~92% binary exclusion equilibrium; `qPackPress` elastic
  rebound from banked strain (`fluxV`).
- `qModeLedger`/`qRungShift`: source combs → geometric
  occupation tails (temperature-tracking).

## 4. Conducted Electrodynamics & Waveguide Media *(stub)*

- Ohm $R = 2L$, $I \propto V$ to <0.5%; Kirchhoff parallel
  division; `bondPar` diodes; funded EMF heat pump.
- Ampère force (direct + ranged); Bennett pinch $F \propto I^2$
  (log-log 2.00); Faraday + Lenz; `qIndLoad` reflected impedance.
- `qVacPol` waves: geometry-blind on committed graphs
  (BENT-WIRE), Y-split t = 2/3, superposition, cavity standing
  waves 2L/c, Mach cones, int16 yield-shocks.

## 5. Optical Coherence, Spectroscopy & Bound Trajectories *(stub)*

- Action quantum: `op = nu·age mod 256`, $\lambda = 256/\nu$,
  $h_{\text{sub}} = 256$ nu·ticks; mass-sector clock
  $d\tau/dt = m$ exact.
- `qMergeGate` fringes; resonant stimulated emission
  (nu = geo_gap, ~3× gain, epoch-locked clones); ~20% emergent
  linewidth; HBT combs + source-size inversion.
- Eikonal well + `qCore` repulsion → azimuth rings, persistent
  $L_z$; `bondTick` stratigraphy provenance.

## 6. Structural Boundaries & Falsification Audits *(stub — core negative results)*

- Bell campaign: spacelike $S = 2.000$, $\Delta_{\text{NS}} = 0$;
  timelike wire $S = 3.373$ ($+4.2\sigma$ over Tsirelson),
  $\Delta_{\text{NS}} = 0.686$, Regime-B tilted sawtooth; 3³
  slab cut → $S = 2.000$ (1-cell halo carrier); Arm 2 replay
  attenuates; 9/16 inclusive-gate marginal.
- 720° audit: `scarPar`/`bondPar` = 3-axis chirality book;
  `phase & 255` drops bit 8 at every gate; 511-ring makes the
  "upper sheet" antipodal, not a sign-flip cover.
- Casimir null ×2 (ballistic packets, dead uncommitted vacuum);
  `qVacPol` rings only on committed structure (~0.25c, damped).
- Speed–structure exclusion: bare mass hops at c, zero clock
  tax; wound structure site-anchored; `localTime` dilates 22×
  under congestion load, not velocity.

## 7. Discussion: The `NodeState[N]` Wall & Paper 2 Handoff *(stub)*

- Per-site structs + external setting injection are
  structurally confined to $S \le 2$: 4π single-particle
  double-cover ≠ non-factorizable relational invariant; a free
  `main()` can paint any joint (source, dial-A, dial-B)
  configuration, so global sparse-ledger legality is
  inexpressible.
- Calibration: 0.1 fm/link aspirational until a second
  dimensionless ratio lands; $R \propto M^{1/3}$ packed branch
  measured, no Compton branch.
- Paper 2: co-moving bound structure, velocity-keyed dilation,
  degeneracy EOS $P(\rho)$ — now informed by the transport probe
  (`path-probe.mjs`): the bound body's phase clock is work-keyed
  (frozen at rest, ~15–25× under kick load, distance-uncorrelated)
  and `bondPar` is transport-invariant. A velocity-keyed dilation
  would need a *new* channel — transport work is the only clock
  coupling measured.
- Paper 3 spec (scoped): authored sheet register + slot-indexed
  modes + dissipative cascades → emergent shell filling/pairing
  phenomenology (the chemistry of shells). Precedent exists: the
  charge-sign admission law already implements same-label-decline/
  opposite-admit — shells need opposite-sheet *co-occupancy*
  without neutralization. Explicitly NOT claimed: the topological
  −1 exchange sign, which is path-holonomic and out of
  `NodeState[N]` reach — the transport probe found no path record
  for any register to ride.
