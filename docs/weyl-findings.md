---
title: weyl — the Engine v4 findings monograph
---

# weyl — the Engine v4 findings monograph

**Status: LIVE — frozen at `v4.1.0` (`3c05714`, Milestone 4).** The
measured record of `src/weyl.c`: a float-free `264 B` `NodeState`
carrying two `8 × int32` (Q1.20) chiral bispinors, a canonical `int64`
U(1) link holonomy with conjugate `int32` electric field and current,
a chiral `SU(2)_L` quaternion-link sector `W[3][4]` (Q1.20) acting on
the left-handed `(psi, psi1)` flavor doublet, a site Higgs quaternion
`H[4]` mediating gauge-covariant mass, and a sealed EM↔matter
bookkeeping sector. A symmetric Strang-split Dirac evolution with
Peierls link phases, temporal-gauge Yee Maxwell at a unified
`c = 1.00` (2 substeps/tick), an optional compact-Wilson `B_sin`
Ampère branch, an exact integer Gauss law via `rhoDamp`/`jRem`
remainder banks, and a `desc_clean` bridge carrying contractive
descriptor records on lattice sites under a proper-time decoherence
clock. Everything below is commit-anchored and gated by
`node script/verify-weyl.mjs` (native W0–W19 certs + WASM bit-parity +
numeric gates on the headline numbers).

## What fits in 320 bytes

`NodeState[N]` (320 B, static-asserted): `8 × int32` bispinor
(L0 L1 R0 R1 × re/im, `S = 2^20` unit norm, clamp `WHI = 2^21−1`) +
`int64 A[3]` U(1) link phases + `int32 E[3]`/`J[3]` on the same edges
+ `waveRem` sub-quantum EM bank + `mass`, `heat`,
`uint64 localTime` (the `|<t>|` proper-time density accumulator,
1/γ exact) + species-1 `psi1[8]` + `rhoDamp[2]` per-species
doubled-norm ledger + `jRem[3]`/`rhoRem0`/`rhoExt` Gauss bookkeeping +
**M4 sector**: `int32 W[3][4]` outbound `SU(2)_L` link quaternions
(`{S,0,0,0}` = identity) + `int32 H[4]` site Higgs quaternion +
**M5 sector**: `int32 EW[3][3]` pure-imaginary `su(2)` chromoelectric
field (source-site adjoint, `PHASE_P` angle units) + `int32 PiH[4]`
Higgs conjugate momentum (`|H|` free up to `WHI` — a genuine radial
Higgs mode around the `V = λ(|H|²−v²)²` Mexican hat).
Chunked vacuum-skip (8³ macro-chunks + 1-chunk halo +
phantom-resurrection seal, ported from moore26) keeps the 320 B/site
AoS fast on 32³..128³. The claim, measured: continuum-looking
relativistic QED + chiral weak sector — cyclotron orbits, dipole
radiation, Rutherford scattering, compact monopoles, local Bell
swapping, 1/γ decoherence, maximal parity violation, `e_L ↔ ν_L`
flavor transitions, Higgs-restored gauge invariance, and dynamical
`SU(2)_L` Yang–Mills with an emergent `m_W` mass gap — runs inside
strictly local integer arithmetic with **zero authored force laws**
(no `q(E + v×B)` push anywhere).

## The certification suite (all 20 cert groups PASS, native + WASM bit-identical)

| Cert | Claim | Headline number |
|---|---|---|
| W0 | Plumbing, chunk-skip parity, dual seal | `proc_count < nchunks`, chunk-on == chunk-off **bit-for-bit** on psi+E+A, `resid_wave == resid_EM == 0`, `wave_mints == 0`, unreachable-corner seal |
| W1 | Gauge & Maxwell algebra | `divB == 0` identically; static + dynamical coboundary leaves B, E, `|psi|²`, `localTime` **bit-exact**; random-χ `|psi|²` drop booked to `WHEAT` exactly; E-blob front `c = 1.08/1.08` fwd/bwd through wrap (within the ±0.10 gate of the `c = 1` light cone); dipole polar null `0.075` + `sin²θ` mid-lat `0.408` |
| W2 | Dirac wave, unified `c = 1.00` | rest clock FFT `ω = 0.5969 ≈ 2μ`; causal cone `L∞ ≤ 12` at 12t (1 site/axis/tick); random-noise seal; Q1.20 packet coherent past r = 24; `k = 2π/16` mover time-dilates and advances |
| W3 | Continuous Aharonov–Bohm sweep | fringe `∝ cos(Φ)`: `1.00` at 0, `0.71` at π/4, `~0` at π/2, `−1.00` at π, `~0` at 3π/2 — pure gauge phase, no force |
| W4 | Emergent cyclotron orbit (zero `v×B` code) | transverse deflection `|dy| > 0.3` with no Lorentz-force routine; `−B` arm mirrors to `< 0.001`; **`C(ψ)` in +B == −B trajectory bit-exact** (`\|ψᶜ\|²` diff = 0); curvature `a(512)/a(256) = 1.78` (∝ B) |
| W5 | Electric boost + live 1/γ dilation | `\|coh\|` envelope declines under uniform E (resid == 0, mints == 0); **W5g sub-Schwinger adiabatic boost**: `\|coh\|` tracks the discrete `sin μ / sin ω` 1/γ identity pointwise, worst deviation `< 0.08` over the full sweep |
| W6 | Exact continuity, Gauss law, self-force | `gauss_err == 0` at **every site** post-dress and after 20t; **`Σ rhoDamp[0] == 2·WHEAT` bit-exact**; released charge self-accelerates bounded (`vx ∈ (0.05, 1)`) with both residuals sealed |
| W7 | Radiation from acceleration | 3-arm design isolates dipole radiation: driven `q=1` `B²_shell = 81,156`, `q=0` control `< 5%`, **undriven `q=1` ringdown = 73,776** — 91% of the raw signal was trapped Dirac-string transient; honest differential `+7,380` still clears the gate; `gauss = 0`, `divB = 0`, `resid_EM = 0` all arms |
| W8 | Two-species relativistic Rutherford | heavy `q=+1` target + light projectile at impact `b = 6`: `dy_rep − dy_ctrl > 0.15`, `dy_att − dy_ctrl < −0.15`, neutral `|dy| < 0.35`; `gauss_bad = 0`, `resid = 0`, `mints = 0` on **all three arms** |
| W9 | Compact Wilson U(1) + monopoles | `B_sin`/`H_mag` integer LUTs: weak-field front and `ΣB²` match linear exactly; strong-field Ampère softens (`E²` ratio 0.502); **W9c-i** pure 2π link-gauge invisibility — a `±P` plaquette ring has `divB_compact == 0` everywhere and `ψ` crosses it bit-exact; **W9c-ii/iii** 1.2P fractional-flux plaquette → quantized DeGrand–Toussaint `−1/+1` monopole pair (total charge 0), flux spreads radially under relaxation, `resid_compact == 0` throughout |
| W10 | True local `desc_clean` entanglement swap | `dc_cnot(B,C); dc_hadamard(B)` touches only the meeting records — A, D `memcmp`-verified byte-identical; all 4 herald sectors hit **`S_cond = 2.8284` exactly** (Horodecki T-matrix bound `2√(u₁+u₂)`); `S_uncond < 0.05`; separable input → `≤ 2.001 ×4`; decohered-B control: `0` kicks → `2.8284` (non-vacuous sanity), `40` kicks → `0.0000` |
| W11 | Unified 1/γ relativistic decoherence | proper-time clock from the live bispinor `\|coh\|` density: `evF rest = 0.494 > boost = 0.400`; **real Bell crossing** `S(A,B) rest = 1.940 < 2 < boost = 2.129` — the boosted twin still violates CHSH while the rested twin has crossed below the classical bound; lab-clock twins bit-identical |
| W12 | Chiral `SU(2)_L` transport + `Q8` gauge | `mints == 0`, `resid == 0` on random unit-quaternion links; **Q8 dynamical gauge invariance bit-exact** (0/24576 fields: L doublet norm, R densities, plaquette `Re P`); continuous-G norm drop booked to `WHEAT` exactly; `[W_x,W_y] ≠ 0` commutator curvature `Re P₂ = 524286` (uniform potential — impossible in Abelian `U(1)`) |
| W13 | Emergent maximal parity violation | uniform `τ₃` weak-B patch: `L₀` bends `dy = −2.450`, `L₁` mirrors `+2.450` (bit-exact `\|dy\|`), `R` singlet flies **dead straight `dy = 0.000`** — 100% left-handed coupling with zero authored bias |
| W14 | Flavor transitions + hypercharge Gauss | `e_L → ν_L` via off-diagonal `W^±` links: `E₁/(E₀+E₁) = 0.482` (species-1 rises past 40% from a pure-`e_L` seed), R control stays `0.000` bit-exact; `qsign[0] == qsign[1]` keeps `gauss_err == 0` at every site through live flavor rotation |
| W15 | Bare mass breaks `SU(2)_L`; Higgs restores it | `μ₀ = 0, μ₁ = 0.3` bare coin diverges at **4096/4096** sites under `Q8` gauge; `higgs_on` with same unequal masses + nontrivial `H(s)` restores **0-mismatch bit-exact** invariance; species-1 oscillates at its `2μ₁` Dirac clock while massless species-0 stays chiral |
| W16 | Dynamical `SU(2)_L` Yang–Mills | `EW` pulse front `reach = 11` after 8t (causal `≤ 2/tick`); **`τ₁ × τ₂` seeds self-generate `EW_{τ₃}`** (`\|EW_{τ₃}\|² = 2223`) while a same-color control stays bit-exact `0` — non-Abelian self-charge, impossible in `U(1)`; `em_inv + H_ym` ledger invariant exact through 16t |
| W17 | Dynamical `Q8` gauge invariance, live YM+Higgs | **0 / 45,056 mismatched fields** (ψ norms, `\|EW_a\|²`, `Re P_a`, `\|H\|²`, `\|PiH\|²`) through 8 evolved ticks at `κ = 0.3, λ = 0.2, v = 0.8` — the `EW` adjoint + `PiH` right-action covariances hold bit-exact |
| W18 | Higgs VEV screening `1/r² → e^{−m_W r}` | `EW²` shell log-slope steepens with `κ`: `−0.739` (κ=0) → `−1.144` (0.25) → `−1.654` (1.0); the `ln(sh₀/sh_κ)` log-ratio is linear in `r` with slope **`2·m_W = 1.218`/site** — an emergent Proca mass gap, no authored mass term |
| W19 | Non-Abelian Gauss seal (pure YM, `κ=0`) | `D⁻·EW` drift bounded by O(1) truncation: `max\|dG\| = 17` (continuous links), `= 19` (`Q8`) over 4t — the LUT-`exp` truncation class, not a conservation break |

### The `SU(2)_L` quaternion convention (M4)

Links store a quaternion `q = (q₀,q₁,q₂,q₃)` mapping to the matrix
`M(q) = [[q₀+iq₃, q₂+iq₁], [−q₂+iq₁, q₀−iq₃]]/S` — which is
**anti-homomorphic** under Hamilton product (`M(x·y) = M(y)·M(x)`).
The transport `su2_mv` applies `M(W)` directly, so gauge covariance
requires the *stored* chain `W'_{x,a} = G(x)†·W·G(x+a)` (Hamilton) —
its matrix is the standard `G(x+a)·W·G(x)†`. The plaquette is the
forward-loop Hamilton product `W_b W_c W_b† W_c†`, where `G`'s
telescope and `Re P = Tr M(P)/2` stays invariant. `Q8 = {±1,±i,±j,±k}`
multiplies with zero truncation through `/S`, making the W12b/W15b
dynamical gauge certs bit-exact rather than approximate. Single-link
probes cannot detect a wrong convention — `G†·I·G'` degenerates on
identity links — the break only appears with ≥2 non-commuting `G`'s
on the same link.

### Descriptor sector notes (`desc_clean`, W10/W11)

W10 retires bravais3's remote-herald caveat: cert 12 there re-paired
wings with a *fresh minted* singlet because `desc_clean` had no local
two-pair gate. `dc_cnot`/`dc_hadamard` (built on `dc_poly_mul`'s
birth-tag union + Pauli-product conjugation) close that hole — the
post-gate joint record carries `M1 = X_B X_C` and `M2 = Z_B Z_C`
directly, and `dc_eval_4body` conditions each herald's full 3×3
correlator matrix on the pair. Single-Pauli measurement settings
provably cap at `S = 2`; the Horodecki bound reaches `2.8284`.

Two M3.1 audit fixes now certified: `dc_dict_union_into` merges
**birth tags first** (tag `< DC_BATH`) across all input records, then
bath tags — bath tags can no longer crowd birth tags out of the
`DC_NDICT = 16` dictionary; and `dc_remap_rec` **drops** any term
carrying a non-identity Pauli on an unmapped tag, so dictionary
overflow is strictly contractive (no silent `X→I` collapse erasing
remote correlations). W10e's stale-tag arm was made non-vacuous: it
unpacks the freshly minted wing records, so a 0-kick run must hit
`2.8284` before the 40-kick decoherence arm is allowed to pass at 0.

W11's `weyl_decoh_clock` drives `dc_kick_nbr` once per tick per
carrier, gated by the site's own `|<t>|` density — the same 1/γ
accumulator that clocks `localTime`, so decoherence literally rides
proper time. `evF` (evicted norm² fraction, Q1.14) is the monotone
observable; the printed `S(A,B)` is a real Horodecki CHSH readout on
the surviving wing pair.

## Measured constants of the campaign

- **Unified `c = 1.00`**: the EM front speed (`mx_substep` ×2), the
  Dirac cone (`L∞ ≤ 1/tick`), and the AB fringe all share one lattice
  light cone — no separate wave/field units anywhere.
- **`Σ rhoDamp[s] == 2·WHEAT`** — bit-exact integer identity between
  dressed-charge norm loss and banked EM work; the Gauss-law seam
  that would leak double-counted energy is sealed.
- **91% W7 ringdown confound** — an undriven dressed charge on a
  periodic box keeps `B²_shell = 73,776` of trapped relaxation
  transient; only the driven-minus-undriven `+7,380` is radiation.
  The third arm is now permanent.
- **`S_cond = 2.8284` ×4** — all four herald sectors land on the
  Tsirelson bound, not near it; separable `2.000`, decohered `0.000`,
  unconditional `0.000`.
- **`S: 1.940 ↔ 2.129`** — the proper-time Bell crossing at `ang = 2`,
  `T = 150` ticks (S crosses 2 at `K ≈ 135` rest kicks).
- **100% parity violation** — `τ₃` weak-B patch bends `L` doublets
  `∓2.450` (I₃ = ±½ mirror pair, bit-exact) while `R` singlets fly
  `dy = 0.000` dead straight.
- **`e_L ↔ ν_L` at 48%** — off-diagonal `W^±` links rotate a pure
  `e_L` packet to `E₁/(E₀+E₁) = 0.482`; R control is `0.000` bit-exact.
- **`Re P₂ = 524286`** — nonzero `SU(2)` commutator curvature on a
  spatially *uniform* potential (`identity = 1048576`).
- **Parity hash `15891703299408377090`, heat `−43593395`** — native
  and WASM agree bit-for-bit through `compact_u1` + `spec2` +
  `gauge_psi_s` + `dress_gauss` + the proper-time desc bridge
  (`script/weyl/parity.mjs`). A second leg adds **`hash2 =
  17014624337146270622`, `heat2 = −20371644`** sealing the M4 surface
  (`wave_shift_su2`, `wave_coin_higgs`, `W_set`/`set_angle`,
  `su2_gauge_site` Q8 + continuous, `H` field) under the same
  bit-exact native↔WASM seal. A third leg adds **`hash3 =
  2384395769006590448`, `heat3 = −3205394`** sealing the M5 surface
  (`ym_on`/`ym_couple`, `EW`/`PiH` seeds, `EW`-adjoint gauge
  transforms, live `ym_substep` ticks).
- **`2·m_W = 1.218`/site** — the κ = 1, v = 1 log-ratio mass gap
  (continuum estimate `m_W = √(κv²) = 1` — lattice-renormalized,
  same order), measured from the linear `ln(EW²_κ=0/EW²_κ)` tail.

## Honest seams

- **Fixed `ni` is not decoherence.** `dc_kick_nbr` re-using the same
  bath identity each tick toggles `X_bath` on/off — a finite-bath
  recurrence that random-walks the contract instead of decaying it.
  W11 mints a fresh `ni = 17 + t` per tick; the earlier
  constant-`ni` numbers in the campaign were measuring bath
  periodicity, not decoherence.
- **A `±P` link string is gauge, not a Dirac string.** Its plaquette
  ring is endpoint-free by construction, so `divB_compact == 0`
  everywhere is guaranteed — W9c-i is a 2π link-gauge invisibility
  cert, not monopole detection. The quantized `±1` pair comes from the
  1.2P fractional-flux plaquette (W9c-ii), where the pairing argument
  genuinely breaks.
- **Single-Pauli settings cap at `S = 2`.** The pre-M3.1 W10 scan
  over axis settings could never violate CHSH; the cert's `S_cond`
  is the Horodecki `2√(u₁+u₂)` bound on the measured 3×3 correlator
  matrix — exact for Bell-type T, and honest (it returns 2.000 for
  separable and ~0 for decohered inputs on the same machinery).
- **`dc_*` internals stay unexported** from the wasm bundle by
  convention (matches bravais3): harnesses reach descriptor state
  through `weyl_desc_ptr` raw memory + `weyl_desc_tick`, and the
  parity probe hashes record bytes, not decoded correlators.
- **`weyl_em_get` cases 11/12** (`COMPACT_U1`, `DECOH_CLOCK`) were
  added in M3.1; cases 13/14 (`SU2_ON`, `HIGGS_ON`) in M4 — earlier
  revs silently report 0 for those dials.
- **The anti-homomorphic quaternion map was a real bug-class.** An
  earlier draft stored links as the literal Hamilton product
  `G(ni)·W·G(s)†`; on matrices that is `G(s)†·W·G(ni)` — gauge factors
  on the wrong ends. Single-`G` probes passed (identity links hide the
  swap); the failure scaled with seed density and showed as arm-1
  density fields being flavor+spin *site permutations* of arm-0. The
  fix stores `G(s)†·W·G(ni)` (Hamilton) = the correct matrix rule.
- **`wave_coin_f` is not `SU(2)_L`-covariant** — it mixes `L ↔ R` per
  species while `L` transforms under `G(s)` and `R` does not. It is
  exact at `μ = 0` (CF = SWS identity), which is why W12b passes, but
  any bare mass diverges (W15a's 4096/4096). `wave_coin_higgs` wraps
  the coin in `H†·(·)`/`H·(·)` so the coin sees the gauge-invariant
  `Φ`-rotated basis — the only mass path that is `SU(2)_L`-safe.
- **`q_deflate` must break ties symmetrically.** The bulk-step
  deflater (M5 perf fix: `PiH` kicks can push `|H|` past `S` toward
  `WHI`, and a 1-LSB-per-iteration crawl hangs for millions of
  steps) originally resolved `|q_i| = |q_j|` ties to the lowest
  index — under a `Q8` component permutation that picks a *different
  physical component*, and W17's 40-field mismatch was exactly this.
  Decrementing all tied maxima together restores bit-exact
  permutation covariance (verified: 0/45056 fields, `λ = 0` and
  `λ = 0.2` alike).
- **The bare `PiH` link force needed its `−6H(x)` counterterm.**
  `κΣ_a(H(x+a)·W_a† + H(x−a)·W_{x−a,a})` alone is not a covariant
  Laplacian — uniform `H = v, W = I` saw a nonzero `+6κv` kick and
  `|H|` ran away (E_ym → 3×10¹⁷). The hopping-parameter form adds
  `−2H` per axis (with the matching `+κ|H|²` completion in
  `hym_site`): positive-definite, zero at coherent transport.
- **Fermion `j_W` backreaction is deferred.** Unlike Abelian `U(1)`,
  non-Abelian transport rotates flavor mid-hop, so a site-exact
  integer remainder bank does not factor across links — `EW` does
  not yet feel the doublet current.
- **W19 measures `D⁻·EW`, not the full coupled constraint.** The
  Higgs Noether charge `ρ_k = Re(PiH†·H·e_k)` does not close
  `D⁻·EW = ρ` on this leapfrog (`resid/sgg ≈ 0.97`) — the
  link-coupled scalar's conserved lattice generator needs the
  transported-current form. `weyl_ym_charge` stays exported as the
  diagnostic; W19 certifies the pure-YM operator's bounded drift.
  Same documented-seam status as `j_W`.

## Milestones

- **M1** (`86467f4`) — contractive Q1.20 Dirac wave, U(1) Peierls
  holonomy, temporal-gauge Maxwell, `C(ψ)` involution, W0–W5.
- **M2** (`86a2961`) — `J_Dirac → E` backreaction, exact integer
  Gauss law (`rhoDamp`/`jRem` banks), species-1 `psi1`, W6–W8.
- **M2.5** — W7 drive=0 ringdown arm, `gauge_psi_s` species-aware
  `rhoDamp` booking, W8 in-loop audits.
- **M3** — compact Wilson U(1) (W9), local desc swap at Tsirelson
  (W10), proper-time decoherence (W11) — `d6eb394`.
- **M3.1** — birth-first dict union + contractive drop, non-vacuous
  W10e, real Bell `S(A,B)` in W11, `weyl_em_get` 11/12 — `4a240e3`.
- **v4.0.1** — live-descriptor parity hash (`15891703299408377090`),
  `packrel` adaptive-window viz, `weyl-tour.md`, Wilson's Flux
  browser demo — `945ff14` + `4a65eb9`.
- **M4** — chiral `SU(2)_L` quaternion links + site Higgs bidoublet,
  anti-homomorphic storage convention, W12–W15: `Q8` bit-exact
  dynamical gauge, maximal parity violation, `e_L ↔ ν_L` flavor
  rotation + exact hypercharge Gauss, bare-mass obstruction and
  Higgs restoration — `3c05714`.
- **M5** — dynamical Yang–Mills + Higgs screening: `EW[3][3]`
  adjoint chromoelectric field + `PiH[4]` Higgs momentum on a
  Kogut–Susskind leapfrog (`W' = exp(EW)·W`, `EW −= Σ Im(staples)`,
  `PiH −= κ·D_aH + V'`), W16–W19: `c = 1` YM propagation, non-Abelian
  self-charge, `Q8` bit-exact *live* gauge invariance, emergent
  `m_W` mass gap — (this commit).
