---
title: bravais3 — the Engine v3 findings monograph
---

# bravais3 — the Engine v3 findings monograph

**Status: LIVE — frozen at `v3.0.0` (`d34434b`) for Paper IV.** The
measured record of `src/bravais3.c`: a float-free `8 × int16` chiral
bispinor per site (36 B `NodeState`), cubic bipartite stencil,
dynamic Z2 gauge field, and a sealed wave↔matter↔gauge energy
ledger. Everything below is commit-anchored and gated by
`node script/verify-v3.mjs` (11 native certs + WASM bit-parity +
measurement harnesses, ~15 min). The Engine v2 campaign
(`src/bravais.c`, the O_h^D frame register) is recorded in
[bravais Findings](/bravais-findings); the live interactive
companion is [Dirac's Belt · Engine v3](/belt3-demo).

## What fits in 36 bytes

`NodeState[N]` (36 B, static-asserted): `8 × int16` bispinor
(L0 L1 R0 R1 × re/im, `S = 2^14` unit norm) + `mass`, `heat`,
`localTime`, `head` (walker list), `defect` (canonical 3-bit Z2
outbound-link store), `wall`. Visons are *derived* from defect
plaquette XORs, not stored. The claim, measured: single-particle
relativistic fermionic physics — chirality, emergent Dirac mass,
proper time, gauge backreaction, closed-loop exchange — fits
inside strictly local integer arithmetic; spacelike Bell
correlations stay on the explicit `bondTab` floor.

## The certification suite (all 11 PASS, native + WASM bit-identical)

| Cert | Claim | Headline number |
|---|---|---|
| 1 | Cubic 2O + Z2 gauge geometry | `0/576` out-and-back failures, canonical defect store, `4π` square plaquette, coboundary, `v_b → 4 − v_b` valence |
| 2 (2a–2f) | Contractive `int16` A2 Dirac wave | rest clock at `2μ`; causal cone + isotropy; `±HI` noise seal (`resid == 0`, `0` mints); sparse Z2 clock; `|coh| = 1` at rest, `0.9569` on the `k = 2π/D` moving eigenpacket (exact discrete `1/γ`) |
| 3 | Sealed 6-column thermo ledger | `resid == 0` over 1200 mixed ticks, `ke` thermalized to 0 |
| 4 | Thermodynamic demon | finite bath pumps `u` past seed, then fails open; isothermal control does zero work |
| 5 | Live Bell corridor | `S_fix = 2.8284` across 20 ticks; wall stall books `dheat = 32` and dephases |
| 6 (6a–6e) | Contact exchange mint | spin-0, raw, perpendicular crossing, `ΔF = −e` separable control, imaginary-frame unitarity |
| 7 | Heralded entanglement swap | uniform 4-way BSM, `S_max = 2.8284`, herald-blind `S_uncond ≤ 0.25`, separable control, post-swap stall |
| 8 | Dynamic Z2 backreaction | `0/576` live out-and-back, coboundary star, `ke` ring write + trailing heal, 200t sealed audit |
| 9 | Coherent `C^8` record | joint fringe `V > 0.9`, `+1` x-hop `π` inversion, cardinal singlet `E(xx)² + E(xy)² = 1.000`, bystander decoherence kill |
| 10 / 10b | Unified bridge | walker ring read as exact `psi = −control` sign flip; gauge-invariant `rePow ↔ imPow` quadrature swap (`112.8M ↔ 21.4M`) at bit-identical `|ψ|² = 134.2M` |
| 11 | Closed-loop `couple_phase` | `W_QUANT = 2^20`: wave→walker→vison→10b probe, `isqrt64` emission + `WHI` clamp refund, 200t coupled gas; `resid_total == 0`, `mints == 0` across all certs (`keMax = 178`, `wave_E = 29957608`, gas `2522023000/2081570728/64`) |

*The Weyl-doubling census (`112 → 16 → 2` nodes across the three stencil
arms) lives in `script/rellink/dirac-minimal.mjs`, not this suite: Arm 3
hits the 2-node Nielsen–Ninomiya floor at the cost of a drifting frame;
bravais3's chosen Arm-2 bipartite cubic stencil lands at 16 isotropic
Weyl nodes — species count set by stencil geometry, not substep
scheduling.*

## Measured constants of the campaign

- **Coherence floors** (`dirac-clock-int.mjs`, `dirac-defect-mass.mjs`): `B = 10` for bound clocks vs `B = 14` for spreading packets — int16 quantization kills amplitude, never frequency. The norm-minting trap it avoided: `>>` arithmetic shift minted energy on ~45% of ticks (zombie 6-bit clock).
- **`m_eff = (π/2)ρ_d`** — binary `−iτ_x` site defects reproduce the rest clock linearly (Poisson-additive) without opening a band gap; mass-as-medium vs mass-as-gap falsified by moving-packet trapping via T-matrix dephasing. Single-link chirality flips are provably non-unitary in the vertex formulation.
- **`ltRate = |coh|·restRate` pointwise** — the proper-time accumulator is *linear* in `|coh|`: `64.19/67.07 = 0.957` on the stroboscopic boundary tick, `60.00/67.07 = 0.895` on the two off-ticks (`M` commutes with `τ_x` but rotates `τ_y/τ_z` by `2μ`), cycle average `0.9154` vs measured `0.9153`. Rest `|coh| = 1.0000`, `ltRate = 67.069M/t` vs moving `|coh| = 0.9569` boundary-tick, `61.40M/t` cycle-average WASM rate — proper time running ~8.5% slower on the moving packet.
- **Bell carrier** (`bell-bravais3-carrier.mjs`): the Z2-defect channel transports the `s1,s2` shared-past carrier — `S = 4(1−ε)` matches the `bell-s1s2-baseline` dashboard (`I ≈ 0.128` bits at `ε* = 0.2929`); `S = 2.827` passes all 6 gates at `ε ≈ 0.29`; `0/86` vacuum spoofs below the `4·E_v` write gap with downhill erasure asymmetry. Scoped as topological carrier fidelity — `(s1,s2)` are pre-minted, not emergent.
- **Milestones**: M1 contractive wave + stencil census; M2 gauge field + backreaction + certs 7–10; M3 two-way exchange (`W_QUANT`, harvest/emission, cert 11) closing the loop in `d34434b`.

## Honest seams

- Emission is walker-mediated: `couple_phase` radiates `heat → psi` only on occupied sites (a hot site needs a carrier antenna; bare thermal vacuum stays dark). Deliberate physics choice — stalled walkers dump `ke → heat` and wander, so heat-on-site is the sustained radiator, but the antenna is still a walker.
- `bravais3_wave_axis(a)` sets `AXC_FORCED` **persistently** — release with `wave_axis(-1)` after a forced tick or the ambient wave locks to that axis.
- The combined ledger is audited in wave units: `E_wave + wave_heat + W_QUANT·(8M + H + D + K + E_g + E_int)` — `resid_total` mixes scales by design (`W_QUANT` is the exact exchange rate).

## What's open

- Emergent (unseeded) 3-way shared-past correlation — the superdeterminism experiment; moore26's dissipative packets washed out (`I → 0.00004` by t=400); the Z2 gap is the first medium with a real shot. Paper V territory.
- Two-particle sector synthesis from local rules — the `bondTab` floor is documented (`S ≤ 2` per-site ceiling); pushing past it is a research program.
- `bravais3_rg_refresh` packed-RGBA8 export for `64³` volume rendering — deferred to keep `d34434b` frozen; the demo packs JS-side at `16³` instead.

## Reproduction

`node script/verify-v3.mjs` gates the whole record; harness map and
the `wave_axis` trap are in [Build & Validation](/interference/reproduce).
