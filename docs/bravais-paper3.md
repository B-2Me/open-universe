---
title: Paper III — The Measurement Floor
audio: /audio/bravais-paper3.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Measurement Floor

*Spinor Holonomy, Stern–Gerlach Readout, a Forced Coupling,
Deterministic Microstate Statistics, Record-in-Field, Deferred
Conformance, and a Coherent C⁸ Record — the Measured Arc from a
Classical Register to an Interference Fringe*

**[Download PDF](/preprints/paper3-measurement.pdf)**

**Status: complete working draft** — abstract + §1–§4 + manifest.
Every number below is commit-anchored in `script/rellink/`,
`docs/bravais-findings.md`, `src/bravais.c`, and
`src/test_bravais.c` (+ `script/rellink/bravais-cert.mjs`).
Papers I and II are frozen at the `m1-m5` tag (`54c9646`) for
external review; this paper covers the M6–M9 measurement
decomposition that followed.

---

## Abstract

*This paper asks which parts of quantum measurement a
deterministic substrate can produce on its own — and which parts
still have to be authored.* Paper II closed with a sealed engine —
`bravais.c`, a lattice of
$O_h^D$ frames with a Z₂ defect field, an exact six-column ledger,
and Bell-complete correlations that are mechanically real but
*read out* through an oracle: the stochastic roll, the collapse,
and the record all lived in code rather than in the field. This
paper reports the third campaign: dismantling that oracle, one
authored piece at a time, and measuring what each removal earns.

The measured ladder, in order — the first four rungs decompose
the *readout*. (i) The substrate already contains
the spinor: a massless probe encircling a single vison returns
with its frame flipped by `PE` — the parity center of $O_h^D$ —
and two laps restore the sheet: the $4\pi$ period is transport,
not tagging. (ii) A defected link is a
Stern–Gerlach analyzer whose axis is its own transport axis; the
readout is projective ($\lvert\pm n\rangle$ exactly, maxErr
$9{\times}10^{-8}$), has memory (same-axis repeat = 1.000), and
obeys the conditional law $\cos^2(\theta/2)$ (60° arm: 0.775).
(iii) The coupling scale is *forced*, not chosen: of three
candidate measures only $\mu_{\text{eff}} = \lvert 4 - 2v_b\rvert
E_v$ respects the field's own $v_b \leftrightarrow 4-v_b$ Z₂
symmetry — and it is literally the energy the link exchanges on a
toggle, the same channel the measurement books through. (iv) The
Born rule survives removal of the RNG: making the outcome a
deterministic hash of the crossing microstate turns Born
statistics into a *measure over microstates* — verified
empirically when a fixed site produced a constant roll — and the
conditional law converges toward Born as the hidden-variable
ensemble grows richer (0.510 → 0.760 on the 60° arm).

The last three rungs turn the *record* into physics. (v) The
record lives in the field: the post-crossing defect bit *is* the
outcome, a second particle reads it 200/200, and destroying it
between analyzers restores fresh statistics — a quantum eraser.
(vi) Collapse defers to consultation: at the crossing psi is
untouched ($|E|^2 = 3.00$, still coherent); the conforming
projection materializes only when a later analyzer consults the
stored bit. (vii) The record itself is a state: replacing the bit
with a sparse $\mathbb{C}^8$ bond⊗link vector — sampled by branch
norm, so the Born weight is the Schmidt mass of stored branches —
produces an interference fringe at visibility **V = 1.00**, an
exact $\Delta\delta = \pi$ inversion from one transport hop, a
conditioned singlet that stays maximally entangled under a
$\theta = \pi/2$ waveplate, and a flat readout whenever a
bystander resolves the record first. All eight gate certs pass on
both native C and WASM.

What remains authored at the end of the walk: the von Neumann
coupling form ($P_+ \to \lvert 0\rangle$, $P_- \to \lvert
1\rangle$), the apparatus hash function, and the axiomatic
$\mathbb{C}^4$ spinor. Everything between psi and the readout —
Born weight, collapse, record, erasure, fringe — is substrate.

---

## 1. Setup — what the substrate already guarantees

This paper builds on three invariants established in Paper II and
the findings record; they are cited here, not re-derived.

**Transport is the spinor connection.** Every hop conjugates a
bond wing's $\mathbb{C}^4$ pair state by
$u_6(\text{GAUGE}[c])$ — the π-rotation about the edge's own axis
in the $2O$ lift — and right-multiplies the frame register `F` by
the edge gauge element plus a `PE` insertion per defected
link crossed — `PE` being the central $C_2$ parity element of
$O_h^D$ ($P^2 = e$, index 1). `precession.mjs` measured this law rep-exact:
$\langle E_{ab}\rangle$ tracks $-(R^n a)\cdot b$ to ~$3\times10^{-7}$
over dressed and bare rails alike, with $U^2 = -I$ at two hops and
$U^4 = +I$ at four.

**Defect links carry physical state.** Each link holds a vison
count $v_b \in \{0..4\}$; the mandatory backreaction toggles every
crossed link and books $\Delta E = (4-2v_b)E_v$ against the
carrier — the $v_b \leftrightarrow 4-v_b$ exchange is the field's
own Z₂ symmetry, and it is what will force the coupling form in
§2. The coboundary audit (cert7b) counts visons at exactly zero on
every closed cycle: the Z₂ field is consistent.

**The ledger seals.** Six columns — `mass·8, heat, drained, ke,
gauge_E, internal` — net to `resid = 0` over 1000-tick audits
including random bidirectional conversions, contact swaps, and
every measurement event in this paper. No expectation value ever
enters the integer ledger; only realized branches book.

**Holonomy is already spinorial** (`holonomy.mjs`, `GAUGE_MODE=0`).
A massless probe taken once around a single vison plaquette
returns with `F → F·PE` — the $O_h^D$ parity center transported
into the frame. Two laps restore the sheet; the reverse sense
flips identically (Z₂ achiral); an out-and-back cannot fake it.
(The $-1$ a neutron picks up under one full rotation is a
different element — $-e$, the $2O$ spinor-sheet center — and it
shows up in the transport law itself: $U^2 = -I$ at two hops,
$U^4 = +I$ at four.) The substrate's frame
*is* a spinor under transport — the campaign's job was to make
matter's internal state, and then measurement itself, live in
that same structure.

---

## 2. The ladder — seven rungs from oracle to fringe

Each rung below removes one authored piece of the measurement
process. The figure data are the live measured values, not
illustrations.

### 2.1 Defected links are analyzers (`GAUGE_MODE=3`)

A defected link's field direction is its own transport axis
$n(c)$ — the axis $u_6(\text{GAUGE}[c])$ itself precesses about, so
the readout projector commutes with transport. On a crossing, a
bonded wing's slot is projectively read on $n(c)$: the Born weight
picks the outcome, `psi` collapses to the rank-1 product
$\lvert\pm n\rangle\lvert\mp n\rangle$, and an unaffordable
anti-aligned outcome refuses the hop — the field-gradient force
on the actual spinor.

Measured: post-readout $E_{ab} = -(a\cdot n)(b\cdot n)$ over all
169 axis pairs (maxErr $9.1\times10^{-8}$); same-axis repeat
**1.000**; orthogonal **0.512**; 60° **0.775** vs $\cos^2 30° =
0.75$; bounces leave the bond uncollapsed 110/110. Collapse,
Born statistics, analyzer memory, and the conditional law — the
full projective package — from transport plus the Z₂ field.

### 2.2 The coupling is forced (`GAUGE_MODE=4/5/6`)

The only field energy a crossing ever sees is the link's own flip
cost, so the gap rides on it: $\mu_{\text{eff}} = \lvert 4-2v_b
\rvert E_v$, read live. Three candidate measures were implemented
and measured side-by-side — $\lvert 4-2v_b\rvert$ (m4), $v_b$ (m5),
$4-v_b$ (m6), all $\times E_v$:

![forced coupling and Born convergence](/img/bravais-p3-coupling.svg)

The discriminating arm is the Z₂ equivalence: the field's own
backreaction maps $v_b \leftrightarrow 4-v_b$ on every crossing, so
$v_b{=}1$ and $v_b{=}3$ are the *same* field strength in two
representations. Only m4 reads them equal (16/16); m5 gives 8/24
and m6 gives 24/8 — asymmetric measures break the defect field's
own symmetry. Two further signs single m4 out: its dead band sits
at $v_b{=}2$, the neutral frustration point (dead means "no net
field to read"), where m5 absurdly kills the most-committed
defect and m6 kills the link that is the entire local flux; and
$\lvert dE\rvert$ is literally the quantum the link exchanges —
the same channel the measurement books through. Clean reframe:
$\lvert 4-2v_b\rvert/4 = \lvert 1 - v_b/2\rvert$ — field strength
is distance from half-filling.

A new predicate fell out for free: a zero-strength field can't
resolve a spin, so $v_b{=}2$ links skip the readout entirely —
no collapse, free passage. *Measurement requires the field to
hold energy.*

### 2.3 The roll is a measure, not an oracle (`GAUGE_MODE=7`)

Mode 7 removes `rf()` from the eval. The outcome is a
deterministic `fmix64`-style hash of everything physically
present at the crossing: the defect words of the endpoint sites,
the record link, and the writer's microstate registers. The
quantum state enters only through the threshold $s$ — the roll
must *not* mix psi bytes (doing so leaked the conformed
eigenstate into the next roll and biased the bare ensemble:
0.450/0.837 before the fix). Born statistics become a falsifiable
claim about the apparatus: the measure of microstates hashing
below the threshold.

It measures like one. The site-only ensemble reads 0.510 vs 0.5;
adding apparatus diversity — pair-flips on the analyzer's
triangles that preserve $v_b$ (and so $\mu$) while changing the
hashed defect words — holds 0.510 while the 60° conditional arm
converges to **0.760** vs Born 0.75. And the strongest single
confirmation came from a bug: holding the scenario site constant
froze the hash inputs, so all 128 trials committed the same
branch. A constant roll on a fixed microstate is *correct*
determinism — the ensemble IS the hidden-variable space, and
varying the site is what samples it.

### 2.4 The record lives in the field (`GAUGE_MODE=7`, cont.)

The post-crossing defect bit *is* the outcome: aligned clears it
(the analyzer is consumed, $\Delta E$ books through normal
backreaction); anti keeps it (the analyzer survives, carrying the
which-way record). A second particle then literally reads the
first's outcome off the field — after wing 1's anti outcome,
wing 2's readout on the same link fires 200/200; after aligned it
finds no analyzer at all. Correlation is no longer stored in the
joint state alone; the field holds a readable record.

### 2.5 Collapse defers to consultation (`GAUGE_MODE=8`)

Mode 8 removes the synchronous projection: at the crossing the
field writes the record bit but psi is untouched — the bond stays
coherent ($|E|^2 = 3.00$ vs mode 7's collapsed 1.00). Collapse
materializes only when a later analyzer *consults* the record:
intact bit → the slot conforms to the stored eigenstate;
destroyed bit → the measurement un-happened. The eraser arm is
the signature the deferred model earns that a stipulated
projector never could: same-axis memory is 1.000 with the record
intact and 0.430 (~fresh Born) when the bit was toggled between
analyzers. Whether a measurement *happened* is a fact about what
the field still contains — not about the crossing event.

### 2.6 The record is a state (`GAUGE_MODE=9`, cert8)

Mode 9 replaces the classical bit with a sparse joint state: each
pending measurement stores `psi8[16]`, the $\mathbb{C}^8$
bond⊗link vector — branch0 $= P_+\,\psi \otimes \lvert0\rangle$
(aligned, defect clears), branch1 $= P_-\,\psi \otimes
\lvert1\rangle$ (anti, defect kept). Consult (`resolve_rec`)
samples the branch by its *norm* — the Born weight is now the
Schmidt mass of the stored entangled state; the last authored
expression, `(1+s)/2`, is gone from the measurement path. The
winning branch renormalizes into psi and the ledger books the
realized branch atomically — all six columns sealed,
`resid = 0` at every tick.

Two dynamical additions, both derived: u6 transport acts on *both*
branches every hop, and since $u_6 = i(\hat m\cdot\sigma)$ has
eigenvalues $\pm i$ on the record axis, each hop contributes
exactly π of relative phase — the substrate's own algebra supplies
the phase register a classical bit structurally lacks. And
`bravais_link_rotate(bi, θ, φ)` implements a waveplate on the
(branch0, branch1) pair: θ = 0 leaves the which-way record in the
computational basis; θ = π/2 reads the coherent branches on an
equatorial basis, restoring interference.

![coherent eraser](/img/bravais-p3-eraser.svg)

The verification matrix (native + wasm cert8, both PASS):

| arm | result |
|---|---|
| F1 mode-8 regression | θ=0 reproduces m8 exactly: same-axis 1.000, orthog 0.500, 60° 0.750, resid=0 |
| F2 fringe | θ=π/2 conditioned readout: `y\|bit0 = −cos φ` sweeping **−1.000 → 0 → +1.000 → 0**, `y\|bit1` the complement — **V = 1.00**; unconditioned flat |
| F3 transport phase | one clean c₀ hop *before* the waveplate inverts the fringe exactly (−1.000 → +1.000) — Δδ = π supplied by transport, not by the apparatus |
| F4 singlet cert | θ=0: ⟨E00²+E08²⟩ = 0.000 (product records); θ=π/2: **1.000** (conditioned substates stay maximally entangled); single-wing marginal flat 0.000 — no-signaling cert |
| F5 decoherence | a massless bystander crossing the record link *before* the rotation resolves it (`recOn` 2→0, 32/32 native, 120/120 wasm, asserted) → readout flat 0.000 at φ=0, where the intact fringe sits at \|y\|=1 |

F5 is the control that proves the fringe is coherence, not
bookkeeping: the early consult collapses psi onto $n_0$, and
$n_0 \perp n_2$ — a dead readout for a physical reason.

### 2.7 What the ladder earns

- **Born weight** → Schmidt mass of stored branches, sampled by
  norm. No formula.
- **Collapse** → conditioning on the sampled branch.
  Mathematically unique.
- **Record** → a physical which-way structure in the field,
  readable by other particles, corruptible by the environment.
- **Erasure** → destroying the record restores statistics.
- **Fringe** → a real interference pattern no classical record
  can produce — killed exactly when an environmental consult
  removes the coherence.

---

## 3. The authored/derived ledger

The point of the campaign is the boundary itself. Current state:

**Derived by the substrate (was authored in earlier modes):**

| object | mechanism |
|---|---|
| Coupling scale | $\mu_{\text{eff}} = \lvert 4-2v_b\rvert E_v$ — forced by the field's Z₂ symmetry; the link's own exchange quantum |
| Dead analyzer | $v_b{=}2$ neutral frustration → no readout (derived predicate) |
| Outcome selection | deterministic apparatus hash — Born weight = measure over microstates |
| Born weight | Schmidt branch mass $p_0/(p_0+p_1)$ of the stored joint state |
| Collapse | conditioning at first record-consult — deferred, corruptible, erasable |
| Which-way record | the link's post-crossing defect state — readable by third parties |
| Fringe phase | u6 transport — exactly π per hop on the record axis |
| Decoherence | environmental crossings resolve the record — live dynamics, not metaphor |
| Ledger seal | atomic branch booking — `resid = 0` at every event, no expectation values |

**Still stipulated (the measurement floor):**

| object | status |
|---|---|
| $\mathbb{C}^4$ pair spinor (`bondTab`) | axiomatic — the joint sector's existence and state space are postulated, not derived from site registers |
| von Neumann coupling form | $P_+ \to \lvert0\rangle$, $P_- \to \lvert1\rangle$ — though its record semantics are constrained by the toggle physics (aligned *must* clear to book ΔE consistently) |
| `bravais_link_rotate` | the waveplate is an instrument, not a derived object — it stands in for a derived beam-splitter/basis-changer |
| `fmix64` apparatus hash | the *weights* are derived branch norms; the uniform [0,1) threshold draw over defect/site/frame microstates is still a hash — not chaotic lattice thermalization |

**Architectural scope limits (stated so the claim stays honest):**

- `psi8[16]` is a *sparse product ansatz*: one pending link-record
  per bond. There is no link–link entanglement between distinct
  analyzers — the field records are independent branches, not a
  joint field state.
- `resolve_rec` at a downstream analyzer consults the bond's joint
  handle *directly* — no physical back-signal propagates to the
  record link L₁. The bookkeeping is correct and sealed, but the
  consultation channel is a pointer, not a process.

---

## 4. Failure-mode appendix — six escapes, all caught empirically

The most instructive section for anyone building on this. Each of
these was a real escape where the machinery produced plausible
numbers for the wrong reason; each was caught by a control or an
audit, not by inspection. (Pattern tags reference
`docs/engineering-patterns.md`.)

1. **Odd-sublattice vison blindspot** (`align-audit.mjs`)
   — *Pattern 3, broken reference population.* `bravais_visons()`
   scanned even-parity sites only — but
   parity(x+y+z) is hop-invariant, so the lattice is *two
   disconnected FCC sublattices*. Odd-sublattice visons were
   invisible to `gauge_E` and leaked −128 of resid. The dynamics
   were conserved; the *counter* was blind. Fixed by scanning
   both sublattices.

2. **GF(2)-linear xorshift stratification** (`zeeman-sg.mjs`,
   `cert6b`) — *Pattern 3 (cataloged).* xorshift64 is GF(2)-linear — an ensemble re-seeded
   with consecutive seeds sees each draw position take ~256
   distinct values, which distorted the 60° arm (0.53 vs 0.75)
   while every degenerate arm passed. The same artifact had
   *artificially stratified* cert6b's BSM bins (χ² = 0.04,
   S_uncond = 0.0283) — the `fmix64` seed finalizer exposed
   genuine multinomial noise (≈0.25 at TR=200 for the
   13⁴-argmax statistic). Fixed by `fmix64` in `bravais_init` +
   TR=200→800 (now 0.0955, a >3σ gate at the same threshold).

3. **Quantum-state leakage into the hidden-variable hash** (M7/M8)
   — *Pattern 2, correlation by construction.*
   Mixing psi bytes into the apparatus hash let the conformed
   eigenstate leak into the next roll — correlated sequential
   outcomes on a two-psi ensemble, Born reading 0.450/0.837.
   The fix is a factorization: the roll is purely the apparatus
   hidden variable; psi enters only through the threshold.

4. **Live partner-wing back-cross contamination** (M9 F2)
   — *Pattern 4, uncontrolled dynamics raced the consult.*
   An unparked wing B minted a defect at t=2, then on the t=3
   ergodic roll (~1/12) stepped back across its own fresh link —
   resolving the brand-new joint record before the L₂ consult
   and clipping ~10% of fringe visibility. Parking wing B
   inertially (`ke=0 → hop_rate==0`) snapped the fringe to
   exact ±1.000. Related early bug: the affordability guard
   fired on *any* bonded wing's mint — it must trigger only on
   the record writer's own crossings (`wi == recWi`).

5. **Fixed-site constant roll** (M9 cert8a)
   — *Pattern 2, degenerate ensemble forces the outcome.*
   Identical hash
   inputs → identical branch, forever — all 128 trials committed
   the same outcome. Not a bug: *the* empirical signature that
   the roll is a measure over real microstates rather than a
   disguised RNG. The cert cycles sites to build the ensemble.

6. **Double false positive in the decoherence control** (M9 F5 /
   cert8d) — *Patterns 2, 3, 4: zero-crossing tautology, a control
   that never fired, and a bystander that lost the race.*
   The arm originally ran at φ = π/2 — the fringe's own
   zero-crossing — *and* the decay-minted bystander had
   `hop_rate = 43450 < 65536`, so it never crossed the record
   link in time: the arm printed ~0.000 while resolving
   nothing. Don't evaluate a control where the intact signal is
   already zero, and assert the mechanism fired. Rewritten: φ=0,
   parked wing A, massless bystander, `recOn==0` asserted before
   the waveplate — resolved 32/32 native, 120/120 wasm, readout
   flat for a physical reason ($n_0 \perp n_2$).

---

## Appendix A — Reproducibility Manifest

| artifact | location | role |
|---|---|---|
| engine | `src/bravais.c` (`GAUGE_MODE` 0–9) | all arms |
| native gate | `src/test_bravais.c` | certs 1–8, `resid=0` audits |
| wasm gate | `script/rellink/bravais-cert.mjs` | certs 1–8 (wasm rev) |
| holonomy | `script/rellink/holonomy.mjs` | §2 setup (4π vison loop) |
| alignment recoil | `script/rellink/align-audit.mjs` | internal column, sublattice fix |
| transport law | `script/rellink/precession.mjs` | rep-exact u6, dressing-is-kinematic |
| S-G readout | `script/rellink/zeeman-sg.mjs` | mode 3 projective package |
| derived coupling | `script/rellink/zeeman-derived.mjs` | mode 4, live μ_eff |
| measure selection | `script/rellink/zeeman-measure.mjs` | m4 vs m5 vs m6 — the forcing argument |
| record/roll | `script/rellink/zeeman-record.mjs` | mode 7 hash + field record |
| deferred eraser | `script/rellink/zeeman-record.mjs` | mode 8 arms E0–E3 (same file) |
| coherent record | `script/rellink/zeeman-coherent.mjs` | mode 9 arms F1–F5 |
| figures | `script/figs/paper3.py` | regenerates both SVGs |
| narrative record | `docs/bravais-findings.md` | commit-anchored values |

Build/run notes: wasm via `src/build.sh` in Docker
(`emscripten/emsdk:3.1.61`); native certs via
`gcc -O2 -Wall bravais.c test_bravais.c -lm`. Trajectories are
bit-identical native↔wasm by the deterministic accumulator; every
probability in this paper is a fraction over a stated trial count,
with `resid` audited at `0` on every arm.
