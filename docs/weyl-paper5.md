---
title: Paper V — The 384-Byte Counterexample
---

# The 384-Byte Counterexample

*Weak-Field Gravity, Electromagnetism, and Funded Quantum
Measurement on a Float-Free Integer Lattice — One Bilateral Link
Handshake Forces γ_PPN = 1, and Collapse Is a Purchase Settled in
Local Heat*

**[Download PDF](/preprints/paper5-weyl.pdf)**

**Status: published preprint** — `v4.6.0` (`b3538be`), three
measured figures (`script/figs/paper5.py`), consistent with the
frozen kernel. Every number below is commit-anchored in
`src/weyl.c`, `src/test_weyl.c`, and `script/verify-weyl.mjs`. The
frozen kernel is `b3538be` (tag `v4.6.0`); the live interactive
companion is [Wilson's Flux](/flux-demo) — try the `quantum
eraser` scenario. One-command re-verification:
`node script/verify-weyl.mjs`.

---

## §1 · The Charter — What Was Claimed Impossible

The claim under test is a familiar one: that relativistic field
dynamics, gauge structure, and quantum measurement require
*infinitely divisible* space and *authored* interaction laws —
that a discrete, integer-only, strictly local substrate must fall
back on fitted force terms, credit, or bookkeeping cheat codes
somewhere before it can reproduce even weak-field physics.

This paper reports the constructive counterexample: `weyl.c`
(Engine v4), a float-free `384 B`-per-site integer lattice in
which every interaction — Coulomb, cyclotron, Shapiro delay,
frame dragging, detector clicks, and collapse — emerges from
three local rules and **zero authored force laws** (there is no
`q(E + v×B)` push anywhere in the source). By the end of the
campaign the engine had retired **five belief hacks** — places
where an earlier version had secretly asked the reader to believe
a dial instead of measuring a mechanism:

| hack retired | what it did | what replaced it |
|---|---|---|
| `weyl_lapse_ppn` | a `γ` dial scaling link hops by hand | bilateral `α_src·α_dst` consent — `γ_PPN = 1` becomes forced (M8) |
| `DET_KICK_ANG` | a fixed collapse angle per click | `ang = def·64/E_res` — erasure tracks the funded fraction of the latch (M8, M8.1) |
| `waveRem` credit | the lapse relaxer could overdraw the energy bank | ordering-causal solvency + whole-update freeze (`remmin = 0` exactly) |
| `DET_MASK` | detectors saw an authored ψ-window | detectors see only local `\|ψ\|²` — fringes are rebuilt spatially (W26) |
| pinned `desc` table | entanglement records sat at fixed coordinates, clocked by an external `weyl_desc_tick` | carriers ride the per-species `T_0a` flux inside `weyl_tick` (M10) |

The result, certified end-to-end on the frozen build: **32
certification groups (W0–W31), all passing natively (gcc) and
bit-identically on the WASM build** — `hash8 =
9712397341367763785` — inside a `_Static_assert`-pinned `384 B`
`NodeState`. The full monograph lives in
[weyl — findings](/weyl-findings); this paper keeps only what the
thesis needs.

## §2 · The Engine in One Ledger

Each lattice site carries a `384 B` `NodeState` (static-asserted):
two `8 × int32` Q1.20 chiral bispinors (`psi`, `psi1`), a
canonical `int64 A[3]` U(1) link holonomy with conjugate
`int32 E[3]`/`J[3]` on the same edges, an `SU(2)_L` quaternion-link
sector with site Higgs, a clock/lapse sector (`alpha`, half-angle
coin caches, `phiVel`), a gravitomagnetic `beta[3]` ADM shift, an
instrument bitmask (`wall`), and the bookkeeping banks (`waveRem`,
`rhoDamp`, `jRem`, `heat`, `localTime`). Two accounting rules do
all the physics:

- **One quantum.** Every wave↔matter↔gauge exchange settles in
  `W_QUANT = 2^20` units; sub-quantum remainders live in explicit
  banks and can never silently mint (`wave_mints == 0` is a gated
  invariant in every cert).
- **Solvency, not credit.** Under `strict_thermo` a site with an
  empty `heat` purse refuses work: unfunded antennas starve
  (`refused_j`), unfunded detectors count `DET_STARVED`, unfunded
  lapse commits count `GRAV_STARVED`, and `resid_total == 0` stays
  bit-exact on every ledger.

Everything else — the speeds, the bends, the clicks, the
collapses — is downstream of those two rules plus the link
handshake of §3.

## §3 · The 2×2 Link-Handshake Mirror

The paper's mathematical punchline is that both electromagnetism
and weak-field gravity reduce to **two local link properties** —
*cadence* (how fast a link fires; universal, everything pays it)
and *phase* (how a hop twists the carrier; charge-signed) — each
of which can be symmetric or one-way directional:

| | **two-way symmetric** | **one-way directional** |
|---|---|---|
| **cadence** | lapse `α`: clocks slow near mass, `c_EM = α²`, everything falls together, light bends | shift `±β`: spinning flux sources drag light and matter alike at `v ≈ β` |
| **phase** | `E = −dA/dt`: uniform phase drift accelerates ± charges oppositely (W5) | closed `A` loops: directional phase steers movers into cyclotron orbits (W4), AB fringes (W3) |

Two consequences are forced, not fit:

- **`γ_PPN = 1` with no dial.** Every link transfer is a bilateral
  handshake `ae = α_s·α_d`, so a link's cost at uniform lapse is
  `α²`. The eigenmode audit (§5) measures `ω/k = α²` to ~1% over
  `α ∈ [0.5, 1]` — the GR isotropic-coordinate Shapiro law
  `1 − (1+γ)Φ` at linear order. In the kernel the same handshake
  yields W21a's `+5`-tick Shapiro delay through an
  `α_min = 0.65` well, W21b/c's inward beam bend (`dy = −3.19`
  at `b = +4`, decisively in the GR band after diffraction
  subtraction), and W21d/W22's mass-blind free fall
  (`|dv|/|v₀| = 0.087 < 0.15` between `μ = 0.25` and `μ = 0.50`
  packets — the α-gradient pulls both species through the *shared*
  coin geometry, so the equivalence principle is structural).
  `α = 0` freezes the local Hamiltonian outright (W20e) — a
  horizon seam, not a dial.

![light-speed law](/img/p5-figA-alpha2.svg)

***Figure 1 — The lapse law is α², forced.*** *Torus-eigenmode
frequencies on uniform painted `α` (two-exponential `ω` fit,
`logs/probe_disp.c`): `ω/k` tracks `α²` to ~1% over
`α ∈ [0.5, 1]`, not `α` or `√α` — the bilateral handshake
`α_s·α_d` *is* the `1 − 2Φ` Shapiro factor, giving `γ_PPN = 1`
with no PPN dial anywhere in the source.*

- **`±β` completes the mirror.** A purely multiplicative consent
  cannot drag anything; the directional cadence cell needed a
  signed link bias sourced by the charge-blind `T_0a` flux.
  Painted `β_x = ±1/16` drags Dirac packets, `C(ψ)` twins, and EM
  eigenmodes sign-symmetrically at `v ≈ β` (W29a); a self-sourced
  `m = ±1` vortex grows a sign-flipping `β_t` ring at the locked
  `G_BETA = 4·G_GRAV` linearized-GR ratio (W29b); a cold vortex
  starves all commits (`GRAV_STARVED = 455,913`, `β_t ≡ 0`,
  W29c). §5 says honestly where the `β(r)` profile fails the
  LAGEOS comparison.

## §4 · Measurement as a Locally Paid Transaction

The second pillar is the paper's quantum-foundations content:
because the instruments — funded click detectors (`WALL_DET`),
non-absorbing which-path sensors (`WALL_WP`), beat counters, a
Dirac clock transmitter, and the `desc_clean` entanglement
records — live inside the *same* solvency ledger as the fields,
the entire fringe→which-path→eraser chain derives from one rule:
**a record is a purchase whose receipt is settled in local
`heat`.**

- **Operational readouts, zero external analysis.** W26's
  bath-funded detectors click the AB XOR port pair directly
  (`Φ = 0` bright at `(9,6,13)`, `π` bright at `(1,6,13)`,
  `gauss_err == 0` site-by-site) — the fringe is measured by
  instruments, not by the test harness. W27a measures the
  gravitational redshift `tx/ref = 0.622 ≈ α` with integer
  counters only; W27b's two-plane fall is downhill-biased
  (`45/8`, `27/11` vs flat `30/30`) with click-clock `η = 0`.
- **Collapse follows the paid fraction (W28).** On the same pulse
  train: cold vacuum `0` clicks, `S = 2.828`; self-funded clicks
  (`def = 0`) fire `39×` yet leave `evF = 0`, `S = 2.828` — a
  click the bath didn't pay for cannot touch the record; partial
  funding `evF = 0.103`, `S = 2.067`; full bath funding `evF → 1`,
  `S = 0.000`. `S` falls monotone in `def/E_res` — Landauer
  topology, inside the same integer ledger.
- **Mobile carriers + the eraser (W30–W31).** Desc records ride
  the species `T_0a` rails at `L∞ ≤ 1`/tick, swap only on real
  site/link collisions (all four herald sectors
  `S_cond = 2.8284`, `S_uncond = 0`, wings `memcmp`-untouched),
  and split into branch-tagged siblings that enclose a painted
  `A_x` holonomy: port weights `(1 ± V·cos Φ)/2` track
  `1.000/0.854/0.500/0.000` exactly across the flux sweep (W31a).
  A funded `WALL_WP` on one arm sweeps Englert complementarity by
  *funding alone* — `V = 1.00 → 0.573 → 0.001` against
  `D² = 0 → 0.671 → 1.000`, `V²+D² = 1.000` on every arm — while
  the spin record stays Bell-intact (`S > 2.80`); a single-site
  funded `WALL_DET` collapses `S = 0.000` via `argmax(WDC_KICK)`.
  W31c is the delayed-choice finish: a local `dc_cnot` to a fresh
  ancilla *mid-flight* kills the merge fringe itself
  (`V = 0.000`, ports `0.500/0.500`); a post-merge
  `dc_hadamard` restores `V_cond(±1) = ±1.000` — unless the
  ancilla paid the bath first (`0.000/0.000`, irreversible).

![recombination ports](/img/p5-figC-ports.svg)

***Figure 2 — Port weights track the holonomy exactly.*** *W31a:
sibling path records on counter-propagating species rails enclose
the painted `A_x` ring and merge at first contact —
`port0 = (1 + V·cos Φ)/2` reads `1.000/0.854/0.500/0.000` across
`Φ ∈ {0, π/4, π/2, π}` with `V = 1.000` on a cold run — the
bookkeeping fringe of indistinguishable branch histories, the
complement of W26b's raw `|ψ|²` port.*

![Englert complementarity](/img/p5-figB-englert.svg)

***Figure 3 — Complementarity is swept by funding, not by
decoherence strength.*** *W31b: the same non-absorbing `WALL_WP`
sensor, four funding levels. `V` falls `1.00 → 0.001` while the
measured path-record distinctness `D²` rises `0 → 1.000`, with
`V²+D² = 1.000` on every arm — and the self-funded arm proves the
ledger's point: `39` clicks at `def = 0` leave `V = 1.000`,
`D² = 0` — unpaid sensing cannot mark the path.*

Nothing in this chain is simulated by reference to "measurement"
— every step is a funded local transaction on the surviving
records, which is exactly why it is useful: it shows the *cost
accounting* of complementarity and erasure explicitly, in integer
units, under one ledger.

## §5 · Confronting the Real Bounds

The counterexample earns its keep by risking falsification. The
post-M10.1 eigenmode audit measures each channel on clean torus
plane waves (`k = (2π/D)·n`, two-exponential `ω` fits — *not*
packet centroids, after the v1 centroid probes were publicly
retracted):

| channel | engine measurement | bound | verdict |
|---|---|---|---|
| dispersion `c₂(k̂)` | exactly `(ka)²(¼−Σk̂⁴)/24` — axis `−(ka)²/32`, 110 `−(ka)²/96`, 111 `−(ka)²/288`; isotropic in the IR, **no `O(k)` term**; massless Dirac `ω = k` to `10⁻⁶` | cavity `\|Δc_θ/c\| ≲ 10⁻¹⁸`, LHAASO `E_QG,2 ≳ 6.9×10¹¹ GeV` | **PASS** — pure `(ka)²` UV tail; implies `a ≲ 10⁻¹⁵–10⁻¹⁶ m` (cavities) / `10⁻²⁷ m` (LHAASO) — far below collider scales, ~8 orders above `l_P` |
| `α`-scaling | `ω/k = α²` to ~1% over `α ∈ [0.5,1]`; handshake `α_sα_d = ᾱ² − (∇α)²/4` verified exactly | Cassini `γ−1 = (2.1±2.3)×10⁻⁵` | **PASS at linear order** — `γ_PPN = 1`; gradient residual `O((∇α)²)` ~`10⁻³⁸` at solar-system gradients |
| Landauer | erasure `∝` funded fraction (`evF` 0.33→1.0 at full, 0.103 partial, 0 self-funded) | trapped-ion `~kT·ln2`/bit | **structural match** — topology confirmed; no `kT` observable exists to fix the constant |
| `β_t(r)` | sign tracks winding, `m = 0` quenches, peak at source ring, screened far field | LAGEOS ~31 mas/yr | **qualitative only** — the sourcing law is Yukawa-screened (`ℓ = 5`), not `J/r³`; no far field fits in 32³ |

The honest seams are kept in the main body, not the footnotes:
the `α`/`β` *sourcing* kernels are screened Poisson (deliberate —
unscreened `∇²` has no solution on a periodic box with net
source); the Landauer sector has no temperature observable; and
no `32³` box reaches the `ka ~ 10⁻¹⁵` regime the bounds probe.
The claim is about *measured discrete laws*, and the two published
retractions (superluminal `v_g0 = 1.198`, the `v_x < v_y < v_z`
axis split — both centroid artifacts) stay on the record.

## §6 · Architectural Generality — One Ledger, More Physics

The integer-ledger ontology is not tuned to electromagnetism +
gravity; the same site budget already carries, with bit-exact
seals: compact-Wilson `U(1)` monopoles (a `1.2P` fractional-flux
plaquette relaxes into a quantized DeGrand–Toussaint `−1/+1`
pair, `divB == 0` throughout — W9c); chiral `SU(2)_L` Yang–Mills
with `Q8`-exact dynamical gauge invariance (`0/45,056` mismatched
fields — W12/W17), emergent maximal parity violation (`L` bends
`∓2.450`, `R` dead straight — W13), `e_L ↔ ν_L` flavor rotation
at `48%` (W14), a Higgs-restored gauge-invariant mass sector
(W15), non-Abelian self-sourcing (`τ₁×τ₂ → EW_{τ₃}` — W16), an
emergent `m_W` screening gap (`2·m_W = 1.218`/site — W18), and
fermion `j_W → EW` backreaction (W24). These are deliberately
compressed here — they demonstrate that the ledger scales to
non-Abelian structure, not that the paper claims a complete weak
sector (Weinberg mixing, hypercharge anomalies, and flavor
generations are all absent).

## §7 · What Remains Stipulated

The counterexample is bounded; the stipulated items are listed so
they can be falsified in turn:

- **Static stencil.** `α`/`β` are damped screened-Poisson fields
  on a fixed grid — there is no dynamical metric, no tensor
  gravitational wave, no `+`/`×` polarization. The handshake gives
  the isotropic-coordinate `1/α²` spatial factor only. Radiating
  `φ`/`β` (or a per-axis link metric) is the open Engine v5 wall.
- **No pair production.** `psi`/`psi1` are single-particle waves;
  nothing yet tears a real `+q/−q` pair from a strong field.
  Schwinger production needs a funded, strictly local
  vacuum-breakdown channel — the second open wall.
- **The descriptor algebra is emergent bookkeeping, not an
  amplitude.** `desc_clean` records track Pauli/word structure
  contractively under `dc_*` gates and funded kicks; the Born
  rule enters only through the engineered `|ψ|²`-weighted click
  probabilities on `WALL_DET` sites.
- **`weyl_decoh_clock` survives on the ledger** — as an honest
  authored coupling dial for the warm-bath aging channel, kept
  deliberately (its removal is future work, not hidden debt).
- **Lattice spacing is unmeasured.** The `a ≲ 10⁻¹⁵–10⁻²⁷ m`
  bounds of §5 bound the regulator, not the substrate.

## §8 · Reproducibility

```bash
node script/verify-weyl.mjs
```

runs the native `W0–W31` cert suite (gcc, ~10 min), the 8-leg
native↔WASM parity seal (legs 1–7 bit-identical to the recorded
references, `hash8 = 9712397341367763785` on both sides), and the
provenance gate (`weyl_gitrev` baked into `wasm/flux/flux.js`
must equal `git log -1 -- src/weyl.c` = `b3538be`). The live demo
at [planckfield.site/flux-demo](/flux-demo) runs the identical
artifact — the `quantum eraser` preset is §4's W31 chain with all
seven sensor modes exposed.

### Appendix A — certification manifest

| certs | surface sealed |
|---|---|
| W0–W2 | plumbing, chunk-skip parity, Maxwell/Dirac algebra, unified `c = 1.00` |
| W3–W9 | AB sweep, emergent cyclotron, boost + `1/γ`, Gauss + continuity, radiation, Rutherford, compact `U(1)` + monopoles |
| W10–W11 | local desc entanglement swap (4 herald sectors at Tsirelson), `1/γ` Bell crossing `1.940 ↔ 2.129` |
| W12–W19 | chiral `SU(2)_L` + `Q8` gauge, parity violation, flavor, Higgs restoration, dynamical YM, `m_W` gap, Gauss seals |
| W20–W24 | lapse mechanics, dial-free `γ_PPN = 1` bend + Shapiro, WEP, self-sourced wells + `α²` drift, `j_W` backreaction |
| W25–W28 | strict solvency + entropy, funded AB port clicks, in-situ comparators + `η = 0`, heat→collapse funding law |
| W29–W31 | `±β` frame dragging, flux-guided carriers + collision swap, branch-tag interferometry + Englert + delayed-choice eraser |
| parity ×8 | native↔WASM bit-seal of every sector, on one accumulated grid state |

---

*Engine:* `src/weyl.c` + `src/desc_clean.c` (float-free, no
external deps). *Certs:* `src/test_weyl.c`. *Parity:*
`script/weyl/parity.{c,mjs}`. *Provenance:* `weyl_gitrev` =
`b3538be`. *Interactive:* `docs/.vitepress/flux/`.
