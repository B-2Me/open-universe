---
title: Paper IV — The Closed 36-Byte Loop
---

# The Closed 36-Byte Loop

*Single-Particle Relativistic Fermionic Physics on an Integer
Lattice — Chirality, Emergent Mass, Discrete Proper Time, a Dynamic
Z₂ Gauge Field, and Sealed Wave↔Matter Exchange in 36 Bytes per
Site*

**Status: outline scaffold** — section structure + claim→cert
anchors. Every number below is commit-anchored in `src/bravais3.c`,
`src/test_bravais3.c`, `script/cascade/*.mjs`, and
`script/rellink/dirac-*.mjs`. The frozen kernel is `d34434b`
(tag `v3.0.0`); the live interactive companion is
[Dirac's Belt · Engine v3](/belt3-demo). One-command
re-verification: `node script/verify-v3.mjs`.

---

## §1 · Scope & Core Result — What Fits in 36 Bytes/Site

Thesis up front: single-particle relativistic fermionic physics —
chirality, emergent Dirac mass, exact discrete 1/γ proper time,
dynamic Z₂ gauge backreaction, and closed-loop wave↔matter energy
exchange — fits inside a strictly local, float-free 36-byte
`NodeState[N]` array, while spacelike Bell violations remain
separated on the explicit `bondTab` floor (the boundary stays
honest, not hidden).

## §2 · Float-Free Contractive int16 Dirac Dynamics

- `8 × int16` chiral bispinor, `S = 2^14` fixed point.
- The `>>` norm-minting trap: arithmetic shift resurrects sign bits —
  ~45% of ticks minted energy, zombie 6-bit clock (measured).
- Three structural contraction seals: `cf² + sf² ≤ S²`, symmetric
  projectors + single wide accumulate, `trunc-to-0` with the
  `wave_heat` int64 ledger — `resid == 0`, `0` mints on adversarial
  `±HI` noise.
- Measured coherence floors: `B = 10` bound clocks vs `B = 14`
  spreading packets — quantization kills amplitude, never frequency.

## §3 · Stencil Geometry, Doubling Collapse, Zero-Multiply Shift

- `112 → 16 → 2` Weyl node census: species count is set by stencil
  geometry, not substep scheduling.
  - Arm 1 FCC 6-axis cycle: all 112 nodes preserved (control).
  - Arm 3: hits the 2-node Nielsen–Ninomiya floor at the cost of a
    drifting `(0.5, 0.5, 0.5)` frame.
  - Arm 2 bipartite cubic face-hop: 16 isotropic nodes + strict
    1 hop/tick causal ceiling — the bravais3 choice.
- Integer payoff: power-of-two face projectors cut shift multiplies
  to zero (`int32` intermediates, pure-copy `z`-step, `0.0254–0.0256`
  drain over 200 ticks).

## §4 · Mass Boundaries & Pointwise Discrete 1/γ Proper Time

- *Mass-as-medium vs. mass-as-gap:* binary `−iτ_x` site defects
  reproduce the rest clock linearly — `m_eff = (π/2)ρ_d`,
  Poisson-additive — without opening a band gap (rank-deficient dark
  subspace), while trapping moving packets via T-matrix dephasing.
  Single-link chirality flips provably non-unitary in the vertex
  formulation.
- *Exact discrete 1/γ:* `|⟨τ_x⟩ + i⟨τ_y⟩| = sin μ / sin ω = √(1 − v_g²)`
  holds on the discrete lattice — no continuum limit taken.
- `localTime` accumulator tracks `ltRate = |coh| · restRate`
  **pointwise** across the 3-tick split-step cycle: `0.957` on the
  stroboscopic boundary tick, `0.895` on the two off-ticks, `0.9154`
  cycle average vs `0.9153` measured. The stroboscopic `|coh| = 0.9569`
  is the exact discrete 1/γ; the every-tick accumulator integrates
  the linear cycle average — linear in `|coh|`, not quadratic
  (`lt_accum` is an isqrt of the L·R bilinear).

## §5 · The Unified 36-Byte Kernel & Closed-Loop Exchange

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

## §6 · The Bell Floor & Topological Parity Transport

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

## §7 · Verification Bundle & Provenance

- 11 native certs (`test_bravais3.c`), bit-identical native/WASM
  parity (`bravais3-parity.mjs`), the carrier arms, the baseline
  dashboard, and the dirac-* spec harnesses — all re-runnable via
  `node script/verify-v3.mjs`.
- Frozen kernel `d34434b` / tag `v3.0.0`; live WASM demo at
  `/belt3-demo`.
