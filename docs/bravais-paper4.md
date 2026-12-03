---
title: Paper IV — The Closed 36-Byte Loop
---

# The Closed 36-Byte Loop

*Single-Particle Relativistic Fermionic Physics on an Integer
Lattice — Chirality, Emergent Mass, Discrete Proper Time, a Dynamic
Z₂ Gauge Field, and Sealed Wave↔Matter Exchange in 36 Bytes per
Site*

**Status: working draft** — §1–§4 prose, §5–§7 outline scaffold.
Every number below is commit-anchored in `src/bravais3.c`,
`src/test_bravais3.c`, `script/cascade/*.mjs`, and
`script/rellink/dirac-*.mjs`. The frozen kernel is `d34434b`
(tag `v3.0.0`); the live interactive companion is
[Dirac's Belt · Engine v3](/belt3-demo). One-command
re-verification: `node script/verify-v3.mjs`.

---

## §1 · Scope & Core Result — What Fits in 36 Bytes/Site

The substrate described here does one thing Papers I–III could not:
it carries a *relativistic wave*. `bravais3.c` is a fixed-point
lattice field — no floating-point anywhere in the dynamics — in
which each site holds an eight-component chiral bispinor in signed
16-bit integers, a small matter/heat ledger, and three bits of
topological defect. Everything the wave does — propagate, disperse,
rotate under a gauge field, feed energy to matter and draw it back —
happens inside this array:

| field | bytes | role |
|---|---|---|
| `psi[8]` | 16 | A2 chiral bispinor `[L0 L1 R0 R1]×[re,im]`, `S = 2^14` unit norm |
| `mass` | 4 | parked integer matter |
| `heat` | 4 | thermodynamic bath (feeds the demon, cert 4) |
| `localTime` | 4 | proper-time accumulator `∝ |coh|` |
| `head` | 4 | occupant walker list (−1 empty) |
| `defect` | 1 | canonical 3-bit Z₂ outbound-link store |
| `wall` | 1 | parity-U / seal marker |
| `pad` | 2 | alignment |
| **total** | **36** | `_Static_assert`-verified |

The claim is not that this is a quantum simulator — it is not, and
§6 keeps that boundary visible. The measured claim is narrower and
stranger: *single-particle relativistic kinematics, gauge
backreaction, and a sealed energy economy all fit inside 36 bytes of
integer state per site.* Chirality is the bispinor's own left/right
split; mass is a mixing rate between the chiral halves; proper time
is the coherence of that mixing; the Z₂ defect field backreacts on
propagation and can be written and healed by matter; and a single
exchange quantum `W_QUANT = 2^20` lets wave, matter, and gauge
settle accounts in one ledger whose residual is exactly zero.

What stays outside: two-particle entanglement. Per-site physics with
independent measurement settings factorizes and therefore cannot
pass `S ≤ 2` — the measured wall, not a conjecture. Spacelike Bell
violations remain where Paper III put them: on the explicit
`bondTab` floor, authored and flagged. The 36-byte kernel and the
authored floor coexist without pretending to be one mechanism, and
that separation is part of the result.

Anchors: frozen kernel `d34434b` (tag `v3.0.0`), native cert suite
`src/test_bravais3.c` (11 certs), WASM build under
`docs/public/wasm/belt/` powering the live scenes at
`/belt3-demo`, full re-verification via `node
script/verify-v3.mjs`.

## §2 · Float-Free Contractive int16 Dirac Dynamics

A Dirac wave on a lattice must rotate a spinor every tick without
ever gaining or losing norm. In floating point this is free; in
`int16` it is the entire engineering problem. The naive fix —
arithmetic right-shift `>>` to rescale — fails in a specific,
measured way: sign-extension *mints* amplitude on negative
components. Run with it, the "clock" state survives at `B = 6`–`8`
bits where the same truncation should have killed it — a zombie
clock kept alive by the minting itself, with energy-creation events
on roughly 45% of ticks. That is the negative control: a simulation
that looks stable *because* its ledger is lying.

Three structural seals make the wave contractive instead:

1. **Coin guard.** The mass coin's coefficients satisfy
   `cf² + sf² ≤ S²` (`S = 2^14`), so the rotation itself can never
   overshoot the norm.
2. **Symmetric projectors, single wide accumulate.** Each
   chiral-half update is formed in `int32` (powers of two, exact)
   and reduced once, so rounding happens at one boundary, not per
   term.
3. **Trunc-toward-zero + `wave_heat`.** Every scaling division
   truncates and books its exact remainder into a 64-bit
   `wave_heat` counter. Truncation can only *drain* energy, never
   create it — and the drain is on the ledger.

Measured (`test_bravais3.c` cert 2c/2d and the audit column): on
the rest clock, on delta-seeded packets, on sparse-defect fields,
and under adversarial random `±HI`-magnitude state vectors —
`resid == 0` and **zero** minting ticks in every run. The same seal
holds on the coupled gas (cert 11c, 200 ticks): `resid_total == 0`,
`mints == 0`.

The honest cost of fixed-point is a coherence floor, and it is
measured rather than assumed. Sweeping the storage width `B` in
`dirac-clock-int.mjs`: a bound rest clock survives down to
`B = 10` bits; a spreading free packet needs `B = 14`. The failure
mode is the important part — when `B` is too small the packet's
amplitude drains into `wave_heat` and the clock's *frequency* stays
exactly `2μ` while its envelope collapses. Quantization in this
kernel kills amplitude, never frequency: the relativistic
oscillator is frequency-protected by construction.

## §3 · Stencil Geometry, Doubling Collapse, and the Zero-Multiply Shift

Which stencil a 3D Dirac walk uses decides how many fermion species
it simulates — Nielsen–Ninomiya doublers are not optional, only
relocatable. `dirac-minimal.mjs` ran three one-hop-per-tick
architectures through the same cycle-monodromy census (41³ k-mesh)
and the same real-space transport test:

| arm | stencil | Weyl nodes (χ ±) | cone | frame |
|---|---|---|---|---|
| A1 | FCC 6-axis cycle | 112 (56/56) | 4.5 sites/cycle | centered |
| A2 | bipartite cubic face-hop | **16 (8/8)** | ≤ 1 hop/tick | centered |
| A3 | half-step stay-or-hop | **2 (1/1)** | ≤ 1 hop/tick | drifts `(0.5, 0.5, 0.542)`/cycle |

The control is A1: the FCC cycle preserves all 112 nodes —
scheduling cannot remove them. A3 does reach the absolute
Nielsen–Ninomiya floor of two nodes, but pays for it with a
diagonal frame drift of roughly half a cell per cycle (measured
`(0.500, 0.500, 0.542)`), and its spectrum needs the drift stripped
out (`drift-stripped` column) to even compare against the Dirac
law. A2 — the bipartite cubic face-hop, the `bravais3` choice —
lands at 16 isotropic nodes with a strict 1-hop-per-tick causal
ceiling and a centered frame. Species count is set by stencil
geometry, not by how the update is scheduled.

A2 carries a second payoff, and it is pure integer engineering.
The bipartite face projectors are powers of two, so the 3D shift
contains *no multiplies at all*: x/y hops are add/subtract plus a
trunc-to-zero divide-by-2 in `int32`, and the z-hop is a pure
select (with a `±1` factor from the defect sign). Only the coin
still multiplies. The measured cost: `wave_heat` drain of
`0.0254`–`0.0256` of `E₀` over 200 ticks — matching the hardened
FCC baseline — with `resid = 0`, and the delta-seed drift check
reads `~0` once the seed is spin-balanced (`L0 + L1`; an unbalanced
single-component seed drifts by spin polarization, a diagnosis
worth stating since it looks like stencil anisotropy and is not).

## §4 · Mass Boundaries & Pointwise Discrete 1/γ Proper Time

**Mass-as-medium vs. mass-as-gap.** There are two ways a lattice
defect could produce mass-like behavior: open a band gap, or make
the medium itself the scatterer. The falsification is direct. A
periodic supercell of `−iτ_x` site defects (`dirac-defect-mass.mjs`
cell A) opens *no* gap — `min edge-gap = 0.0000` at every `L`,
because the defect lattice keeps a rank-deficient dark subspace.
The disordered bath is where mass lives: a uniform `k = 0` pure-L
seed inside a random `−iτ_x` bath oscillates its L-occupation at a
peak that tracks `2·m_eff` with `m_eff = (π/2)ρ_d` — linear in
defect density, Poisson-additive, across `ρ_d = 0.02…0.1` (at
`ρ_d = 0.2` the true frequency still sits in the top-3 FFT
bracket). The bare `τ_x` control predicts `m_eff` and delivers a
broadband spectrum with no clean clock — the chirality of the
defect is what makes the mass coherent. And the same bath traps a
*moving* packet in a way a renormalized mass term does not:
against a uniform coin tuned to the same `m_eff`, the `-iτ_x` bath
confines tighter (`σ_x` 11.9 vs 13.9 at `ρ_d = 0.05`; 8.7 vs 13.6
at `ρ_d = 0.2` — the massless baseline spreads identically to the
uniform coin) and scrambles the retained core's chirality
(`coreL ≈ 0.73` vs `0.96` uniform at `ρ_d = 0.05`), the T-matrix
dephasing signature — the medium is not merely a mass gap. Two structural exclusions close
the mass menu: scalar Z₂ link-sign flips are chirality-blind
(`n_L` flat, the predicted negative control), and single-link
chirality flips are provably non-unitary in the vertex formulation
(`×1.1`/tick norm blowup — no legal local rule produces an onsite
flip).

**Pointwise discrete 1/γ.** Proper time in this kernel is
`localTime`, which accumulates the internal L↔R coherence density
`|coh| = |⟨τ_x⟩ + i⟨τ_y⟩|` — the mixing overlap `ψ̄ψ`, not a beat.
The Dirac dispersion then *forces* dilation: at momentum `k`,
`|coh| = sin μ / sin ω = √(1 − v_g²)` — the exact discrete `1/γ`,
measured on the lattice with no continuum limit
(`dirac-clock-int.mjs`: worst deviation `2.66e-2` across the 1D
eigenpacket table; the Bloch identity `|coh|² + ⟨τ_z⟩² = 1` closes
the bookkeeping — coherence lost to momentum, not to noise).

The precision statement is pointwise, not averaged. On the moving
cycle-eigenpacket `v = M²u` of `M² S_x(k) M` at `k = 2π/D`
(cert 2f), `|coh|` steps through the 3-tick split-step cycle:
`0.9569` on the stroboscopic boundary tick (`t ≡ 1 mod 3`, where
`3μ` enters through `M²`), and `0.8947` on the two off-ticks where
`S_y`, `S_z` act as identity but `M` still rotates `τ_y, τ_z` by
`2μ`. The `localTime` accumulator, being *linear* in the `|coh|`
bilinear (`lt_accum` takes `isqrt` of the `2ψ_L†ψ_R`
cross-term — not a quadratic weight), reproduces this cycle tick by
tick: `64.19/67.07 = 0.957` on the boundary tick, `60.00/67.07 =
0.895` on the off-ticks, and a cycle-average rate of `61.40M/t`
against the rest clock's `67.069M/t` — ratio `0.9153` measured vs
`0.9154` predicted from the cycle average. In the live demo the
rest and moving clocks run side by side: `|coh|` `1.0000` vs
`0.9568`, proper time accumulating ~9% slower on the moving packet.
Relativistic time dilation, read as two ledger counters diverging
at exactly the rate the dispersion predicts.

---

## §5 · The Unified 36-Byte Kernel & Closed-Loop Exchange *(outline)*

- `NodeState` layout, static-asserted 36 B; canonical 3-bit Z₂ defect
  store (desync impossible); cubic 2O cardinal link holonomy
  (`±i, ±j, ±k`, 4π square plaquette, `|4 − 2v_b|` valence).
- Cert 10b gauge-invariant Aharonov–Bohm quadrature swap:
  `rePow ↔ imPow` (`112.8M ↔ 21.4M`) at bit-identical
  `|ψ|² = 134.2M` — flux rotates interference between the real and
  imaginary channels; both powers Z₂-gauge-invariant.
- Milestone 3 `couple_phase`: `W_QUANT = 2^20`, asynchronous
  wave-sipping into walker `ke` (pass-by-pass, `89 → 178 …`),
  matter-mediated `isqrt64` thermal radiation with `WHI` clamp
  refunds, unified `resid_total == 0` — wave funds matter, matter
  pays gauge structure, gauge steers wave.

## §6 · The Bell Floor & Topological Parity Transport *(outline)*

- Per-site `NodeState[N]` + independent settings caps at `S ≤ 2`
  (measured wall); `bondTab` stays on the axiomatic floor for
  forward-tick spacelike `2√2`. Cubic M9's cleaner cardinal
  analyzers: `E(xx)² + E(xy)² = 1.000`.
- `s1,s2` XOR measurement-dependence study: `S(ε) = 4(1 − ε)`,
  `I(q̃:(a,b)) ≈ 0.128` bits at `ε* = 0.2929`.
- bravais3 hardware-XOR rectangle carrier: `S = 2.827` passing all
  six gates on lattice-transported bits; `0/86` vacuum spoofing
  below the `4·E_v` write gap vs. persistent downhill erasure —
  the topological asymmetry.
- Caveats stated up front: `ε = 0` is PR-box overshoot (stronger
  than QM), sign pattern is algebraic CHSH, not `−cos Δθ`.

## §7 · Verification Bundle & Provenance *(outline)*

- 11 native certs (`test_bravais3.c`), bit-identical native/WASM
  parity (`bravais3-parity.mjs`), the carrier arms, the baseline
  dashboard, and the dirac-* spec harnesses — all re-runnable via
  `node script/verify-v3.mjs`.
- Frozen kernel `d34434b` / tag `v3.0.0`; live WASM demo at
  `/belt3-demo`.
