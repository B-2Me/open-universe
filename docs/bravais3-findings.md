---
title: bravais3 — the Engine v3 findings monograph
audio: /audio/bravais3-findings.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# bravais3 — the Engine v3 findings monograph

**Status: FROZEN at `v3.0.0` (`d34434b`) — Paper IV's kernel; the
live engine is `weyl` v5.4** ([weyl Findings](/weyl-findings)). The
measured record of `src/bravais3.c`: a float-free `8 × int16` chiral
bispinor per site (36 B `NodeState`), cubic bipartite stencil,
dynamic Z2 gauge field, and a sealed wave↔matter↔gauge energy
ledger. Everything below is commit-anchored and gated by
`node script/verify-v3.mjs` (13 native certs + WASM bit-parity +
measurement harnesses, ~15 min). The Engine v2 campaign
(`src/bravais.c`, the O_h^D frame register) is recorded in
[bravais Findings](/bravais-findings); the live interactive
companion is [Dirac's Belt · Engine v3](/belt3-demo), and the
register/tick spec sheet is [bravais3 rules](/ref/bravais3-rules.html).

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

## The certification suite (all 13 PASS, native + WASM bit-identical)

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
| 12 | `desc_clean` descriptor sector | `DCREC[NWKMAX][256]` side-table records on walkers: minted singlet `contract = −12` **invariant through 20 hops of non-involution frame transport**, native `S = 2.8284` CHSH (2O setting scan + RY2 `π/4`), density-bath decoherence cliff `−10 → −3` with `ev87 = 1.07e9`, heralded `dc_swap` re-pairs remote wings into the herald's Bell state — `bondTab` silent (see the remote-herald-proxy caveat below) |
| 13 | Descriptor measurements | collapse law native: `S_rev = √2(2 − fF)` to `resid ≤ 0.021` (eraser arm, `fF = evF/(2/3‖q0‖²)`), stable-facts cliff `S_rev = 1.79` at `N = 16`; relativistic decoherence: contract-vs-kick-count **velocity-invariant** (`max |Δc| ≤ 1` across `v ≈ 0.51` / `v = 0.80` movers; parked wing in the fixed-tag coherent-kick regime) — per-interaction decoherence, no `1/γ` clock |

*The Weyl-doubling census (`112 → 16 → 2` nodes across the three stencil
arms) lives in `script/rellink/dirac-minimal.mjs`, not this suite: Arm 3
hits the 2-node Nielsen–Ninomiya floor at the cost of a drifting frame;
bravais3's chosen Arm-2 bipartite cubic stencil lands at 16 isotropic
Weyl nodes — species count set by stencil geometry, not substep
scheduling.*

### The descriptor sector (`e279415`, `DESC_MODE` bitfield)

The standalone-certified `src/desc_clean.[ch]` relational record
(`contractive-descriptor.md`) rides walkers via a 256 B side-table —
`Walker`/`NodeState` untouched. Records live in each carrier's **local
frame**; `F>>1` is the 2O conjugation element everywhere the API wants
a frame (the parity bit is invisible to axial conjugation). Two
convention catches the standalone cert never reached (its frames were
all π-rotation involutions): **store is `conj(rec, INV[f])`, not
`conj(rec, f)`** — the pull map only self-inverts on involutions —
and **frame advances re-express the record** (`dc_frame_rotate` lift
by `f_old`, store by `INV[f_new]`) or the world-frame correlation
tumbles with the carrier. `desc_phase` drives `dc_kick_nbr` from SC
face-neighbor occupancy (`mass | heat | link_visons`); evicted
norm² banks to `DCEV87` as pure entropy — never the `resid == 0`
energy seal. `DESC_MODE & 2` swaps `bondTab`'s contact mint/swap for
`DSPAIR` + `dc_contract`-based singlets and BSM heralds (float
`bondTab` remains as the A/B control).

**Honest caveat — `dc_swap` is a remote-herald proxy, not a local
BSM.** Independent pairs carry disjoint birth tags, so the (B,C)
joint correlator reads `E ≈ 0`, the herald `k` is sampled ~uniformly
regardless of input quality, and the remote wings receive a *fresh
minted* singlet conjugated by the herald — the same idealization as
the float kernel's `psi = BELLK[k]`, but with an uninformative herald
for unrelated pairs. Cert 12d verifies the re-pairing protocol and
the heralded Bell bookkeeping, **not** a measured entanglement swap;
a true local swap needs a CNOT+Hadamard descriptor gate on the
meeting pair, which is not in the certified `desc_clean` API.
*(Resolved in `weyl` W10: local `dc_cnot`/`dc_hadamard` gates give
the heralded swap at exact `S = 2.8284`.)*
`vison` occupancy in `desc_phase` reads the canonical defect bit at
the link's source site on even channels (`(c&1)?ni:s`).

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

- Emergent (unseeded) 3-way shared-past correlation — Phase 1 ran (`bell-v5-emerge.mjs`, below): spanning-probe transport works but is traversal-by-construction (PR-class), while *disjoint* emergence fails on every channel (`arm4 ~ 0`, `arm5 = 0.001`) — the conservation ledger forbids silent bit-copying, the same wall that killed it in rel-link-2 and moore26. What remains open is a genuinely disjoint emergence channel; unseeded 3-way synergy is not observed on any channel yet. *(Paper V landed — see [Paper V](/weyl-paper5); the decoherence arc continued in `weyl` W11/W30b/W36c.)*
- Two-particle sector synthesis from local rules — the `bondTab` floor is documented (`S ≤ 2` per-site ceiling); pushing past it is a research program.
- `bravais3_rg_refresh` packed-RGBA8 export for `64³` volume rendering — deferred to keep `d34434b` frozen; the demo packs JS-side at `16³` instead.

## Reproduction

`node script/verify-v3.mjs` gates the whole record; harness map and
the `wave_axis` trap are in [Build & Validation](/interference/reproduce).

## Post-v3.0.0 — Paper V Phase 1 (`bell-v5-emerge.mjs`)

Unseeded 3-way shared-past parity on the frozen kernel (`bondTab`
off, `COUPLE_MODE=1`).  Gate: `Syn(Q;A,B) = I(Q:(A,B)) − I(Q:A) −
I(Q:B) ≥ 0.05` bits with `I(A:B), I(Q:A), I(Q:B) < 0.01`, flat
`P(A,B)`, trial-shuffled bias subtraction.

**Measured map.** Driven corridor (`seedShell` marchers +
throttled wave driver, `ke ∈ [32,48)`, single-write band):

| config | Syn net | I(A:B) | I(Q:A) | I(Q:B) | ε/Φ_E | verdict |
|---|---|---|---|---|---|---|
| arm1 homogeneous soup | 0.010 | 0.000 | 0.066 | 0.062 | 0.020 | FAIL — starved/pairwise |
| arm2 fireball | ≤0.044 | ~0 | 0.06–0.10 | 0.08–0.11 | 0.12–0.15 | FAIL — pairwise |
| arm3 spanning probe, R=2, N=2000 | **0.658** | 0.0001 | 0.0044 | 0.0020 | 0.063 | **PASS** |
| arm3 spanning probe, R=4 | 0.652 | 0.000 | 0.024 | 0.002 | 0.060 | marginal (pairwise gate) |
| arm4 disjoint downstream (x≥7 links) | ~0 | 0.004 | 0.000 | 0.001 | — | FAIL — carrier severed |
| arm5 disjoint box faces (13-face Φ_E) | 0.001 | 0.0001 | 0.002 | 0.006 | 0.480 | FAIL — surface randomizes |

**What it proves.** Arm 3 is a *spanning* probe — its
interferometer physically traverses the A/B dial links, so
`Syn ≈` XOR-channel capacity by construction (see
[engineering-patterns §2](/engineering-patterns)).  The honest
positive: **write-depletion self-gaps the bulk.**  Writes cost
`4·E_v=32`; heals are unconditional.  A walker in the single-write
band writes its lane edge once and arrives at every E leg below
threshold — the gap is *per-crossing and mobile*, which is why
`ε ≈ 0.06` is R-independent (R=2,4 both 0.06).  Over-funding
(`ke ≫ 64` via wave sipping) re-opens E.

**The cross-engine wall.** Disjoint emergence fails in v3 for the
same structural reason it failed in rel-link-2 and moore26: the
conservation ledger forbids silent bit-copying.  Crossing a
defect link either debits `4E_v` (write → depleted) or collects
`+4E_v` (heal → erases the source) — the same mechanism that
self-gaps the bulk severs walker-carried parity to disjoint
detectors (`I(Q:(A,B)) = 0.002` at x≥7).  Campaign map to date:
transport works (`s1,s2` carrier, spanning probe — both
PR-class), unseeded disjoint 3-way synergy: **not observed on any
channel**.

**Instrument audit trail** (all fixed and re-verified): `R ≥ 4`
probe degeneracy (delta paths need `R/2` y-ticks to overlap —
earlier R=4 numbers were void), probe-window simultaneity
(~1.3%/window drift), `--base` for independent engine-seed
replicates, `--tab` now ports the real `TAB[Q]` dashboard
(wing outcomes via fresh `r,u`, `S = |E00+E01+E10−E11|`).
