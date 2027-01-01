---
title: weyl — the Engine v4 findings monograph
audio: /audio/weyl-findings.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# weyl — the Engine v4 findings monograph

**Status: LIVE — `v5.5` (main @ `967ed74`, M16 — Milestone 16 adds
local `ℤ₂` link parity + two-body exchange statistics [W37], on
M15's exact Creutz microcanonical bath: a calibrated temperature
for Landauer calorimetry and zero-dial thermal carrier aging
[W36]), on top of M14's
funded inverse-Schwinger channel (local pair annihilation →
back-to-back transverse E loops [W34]), M13's
momentum bookkeeping and M12's
funded Schwinger pair production: a supercritical link collapses by
one flux quantum into a C-conjugate `+q/−q` rest pair, the rate
keyed on the Lorentz-invariant `E_eff` [W32]; M11 landed
branch-tagged spatial splitting of `WDC` carriers: sibling branches
ride the sp0/sp1 `T_0a` rails on disjoint arms, accrue causal Peierls
phases `Σ q·A` per hop, and recombine at first contact into the
`(1 ± V·cos ΔΦ)/2` port readout of indistinguishable path histories;
a non-absorbing funded `WALL_WP` which-path sensor sweeps Englert
`V²+D² ≤ 1` purely by bath funding while the spin record stays
Bell-intact, and a local `cnot`+`hadamard` ancilla performs a
funded-or-reversible quantum eraser on the surviving path records;
M13 closes the momentum books: relativistic `rho_e` gravitation
(Newton's 3rd law at unequal μ), an exact `DET_RECOIL` absorption
ledger, and Schwinger injection proven momentum-neutral [W33];
M14 closes the matter→EM return leg: matched ±q cancellation
funds divergence-free 4-edge E loops — the PET signature —
under a `0 < dH ≤ dE_wave` solvency gate that keeps
`resid_total` bit-exact through 140k events [W34];
M15 calibrates a temperature from pure integer arithmetic: a
per-site Creutz demon `E_d = heat·W_QUANT + waveRem` funds
sign-symmetric transverse-E-loop proposals (pure
`schw_hash32(s,{7,8},TICK)`, never `xr()`, never local state —
exact detailed balance `g(+dE) = g(−dE)`), accepting iff the
h_em3-telescoped `dH` fits the signed purse — `T_demon`,
`T_slope` and `T_em` lock within a few percent with zero fitted
parameters, the demon site law is Boltzmann (`P(E_d≥E_res) =
2^{-c}` at `E_res = c·T·ln2`), and a live `WALL_DET` fires at
the same rate, crossing `0.50` at the Landauer point; the same
`THERM_DH` ledger ages riding `WDC` carriers with **zero
decoherence dial** (`DESC_BATH_SH = 0`) — cold stays `2.828`,
`T = 300` rest crosses below `S = 2` (`1.401`) while the boosted
twin survives (`2.169`) [W36]).**
The
measured record of `src/weyl.c`: a float-free `384 B` `NodeState`
carrying two `8 × int32` (Q1.20) chiral bispinors, a canonical `int64`
U(1) link holonomy with conjugate `int32` electric field and current,
a chiral `SU(2)_L` quaternion-link sector `W[3][4]` (Q1.20) acting on
the left-handed `(psi, psi1)` flavor doublet, a site Higgs quaternion
`H[4]` mediating gauge-covariant mass, a dynamical `EW`/`PiH`
Yang–Mills sector, a sealed EM↔matter bookkeeping sector, and a
**clock/lapse sector**: a per-site Q1.20 lapse `alpha` with its
coin-coefficient cache `alphaC/alphaS` and relaxation velocity
`phiVel` — a scalar-clock field that slows local dynamics, delays
light, bends beams, free-falls both mass sectors identically, and is
self-sourced by the matter it governs. A symmetric Strang-split Dirac
evolution with Peierls link phases, temporal-gauge Yee Maxwell at a
unified `c = 1.00` (2 substeps/tick), an optional compact-Wilson
`B_sin` Ampère branch, an exact integer Gauss law via
`rhoDamp`/`jRem` remainder banks, and a `desc_clean` bridge carrying
contractive descriptor records on lattice sites under a proper-time
decoherence clock, and a **measurement sector**: site-local click
detectors, beat counters and a Dirac clock transmitter on the
`wall` bitmask, every recorded bit paid for in local `heat` under
`strict_thermo`. Everything below is commit-anchored and gated by
`node script/verify-weyl.mjs` (native W0–W37 certs + WASM bit-parity +
numeric gates on the headline numbers).

## What fits in 384 bytes

`NodeState[N]` (384 B, static-asserted): `8 × int32` bispinor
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
Higgs mode around the `V = λ(|H|²−v²)²` Mexican hat) +
**M6 sector**: `int32 alpha` Q1.20 lapse (`S` = flat spacetime) +
`int32 alphaC`/`int32 alphaS` deflate-guarded half-angle coin
coefficients for `θ = acos(α)` + `int32 phiVel` relaxation velocity
for the `grav_couple` Poisson substep +
**M7 instrument sector**: `uint32 detClicks`/`detFirstTick` click
record, `uint16 detDead` refractory countdown, `uint16 clkBeats`
beat counter, `int32 clkPrev`/`txPrev` sample+FIR state, and the
repurposed `uint8 wall` bitmask (`0x01` `WALL_DET` bath-funded
click detector, `0x02` `WALL_CLK_DIRAC`/`0x04` `WALL_CLK_EM` beat
counters, `0x08` `WALL_TX_DIRAC` clock transmitter, `0x10`
`WALL_WP` non-absorbing funded which-path sensor) +
**M9 sector**: `int32 beta[3]` ADM shift (gravitomagnetic link
bias, charge-blind `T_0a` flux source) + `int32 betaVel[3]`
relaxation velocity for the `beta_couple` screened-Poisson
substep
Chunked vacuum-skip (8³ macro-chunks + 1-chunk halo +
phantom-resurrection seal, ported from moore26) keeps the 384 B/site
AoS fast on 32³..128³. The claim, measured: continuum-looking
relativistic QED + chiral weak sector — cyclotron orbits, dipole
radiation, Rutherford scattering, compact monopoles, local Bell
swapping, 1/γ decoherence, maximal parity violation, `e_L ↔ ν_L`
flavor transitions, Higgs-restored gauge invariance, dynamical
`SU(2)_L` Yang–Mills with an emergent `m_W` mass gap, and a
**scalar-clock gravity sector** (α-coin local time `w = α·2μ`,
α-Maxwell `c_EM(x) = α²(x)`, mass-blind free fall, self-sourced
two-body attraction, secular clock drift) — runs inside strictly
local integer arithmetic with **zero authored force laws**
(no `q(E + v×B)` push anywhere).

## The certification suite (all 38 cert groups PASS, native + WASM bit-identical)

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
| W19b | Coupled Gauss `G = D⁻·EW − ρ_H` | **closes to the literal O(1) truncation bound** once the `Q2.40 → Q1.20` conversion (`rho2ew`, `>>40`) replaces the `>>20` typo: `max\|dG_coupled\| = 12 < 64` vs `max\|dQ\| = 2.21×10⁹` over 4t at `κ = 0.3, λ = 0.2, v = 0.8` — the earlier "99.0% partial closure" *was* `1 − ANGRAD/SWS` exactly (M6.2 audit) |
| W20 | Lapse mechanics | **W20a** α-coin rest clock `w = α·2μ`: `0.5969` flat → `0.3142` at `α = 0.5`; **W20b** uniform-α lethargy: mover `dx = 3.647` flat vs `2.054` in `α = 0.5` (ratio 0.56 — the coin rescale lowers the whole local Hamiltonian, `v_g → ≈α·v_g`); **W20c** the full seal set survives `lapse_on` — `gauss_err == 0` site-by-site, `resid_EM == resid_wave == 0`, `mints == 0` through a nonuniform well + random `psi`/`A` under `j_couple` ; **W20d** Pound–Rebka cadence — a `J_z` antenna driven at `w_well = 0.36` inside `α = 0.60` is read at `w_arrive = 0.3534` by an `α = 1.00` probe (< 0.05: zero coordinate stretching in flight, the redshift is 100% clock ratio); **W20e** `α = 0` horizon freeze — a packet inside a `θ = π/2` slab (`x ∈ [8,24)`) drifts **0.0000** sites in 2 ticks (`mints == 0`) |
| W21 | Shapiro delay + inward light bending + **dial-free γ_PPN = 1** | **W21a** unidirectional EM pulse through `α(r) = 1 − 0.35·e^{−r²/18}`: post-well detector first-arrival `t = 30` flat vs `t = 36` in the well — **a 6-tick Shapiro delay**, `resid_EM == 0`, `divB == 0`; **W21b** beam grazing at `b = ±4` bends *toward* the well: `dy = −3.10` / `+2.37` (mirror residual `0.73` — the forward-difference curl is not y-reflection exact, documented ~30% seam); **W21c** (M8) `weyl_lapse_ppn` **deleted** — every link transfer is a bilateral handshake (`α_src·α_dst/SWS`), so the hop cost is `α²` with **no dial**: in the shallow transmissive well `α = 1 − 0.25·e^{−r²/72}` the diffraction-subtracted bend residual reads `−3.930/−3.013` at `t = 42/50`, decisively in the GR band (`rB₅₀ < −0.9` rules out the `γ = 0` half-strength reading); arm0's deep-well run is bit-identical to W21b `dy(+4)` (one law); **W21d** the W22 two-mass drop under the handshake: quasi-steady drift `v₀ = −0.076`, `v₁ = −0.069`, universality `0.088 < 0.15` — WEP survives `γ_PPN = 1` |
| W22 | Weak equivalence principle | linear ramp `α = 0.55→0.95` over `x ∈ [8,24]`: both mass sectors free-fall to smaller α — `dx₀ = −2.473` (`μ = 0.25`), `dx₁ = −1.614` (`μ = 0.50`), quasi-steady drift `v₀ = −0.0758`, `v₁ = −0.0692`, Galileo `|dv|/|v₀| = 0.088 < 0.15` (drift velocity, not displacement ratio — the heavier packet samples a different ramp section); flat control `dx = 0.000`, `mints == 0` |
| W23 | Self-sourced gravity + secular clock drift | **W23a** two resting packets at `x = 12, 20` dig `α_min = 0.652` wells under `grav_couple(9143, 0.4)` (250t matter-frozen relax — `G` rescaled `1/μ` under v5.2 energy-density `ρ_E` sourcing), Poisson `φ'' = G·ρ_E`); released, the lump **peak separation `3.50`** vs the `G = 0` control's `15.25` (lobe-sep `8.21` vs `15.99`); **W23b** (M8) under a slow global ramp `α = 1.0 → 0.74`, per-window `w/k = 0.902, 0.772, 0.654, 0.552` — tracks `α(t)²·k` live (the handshake squares the link cost: measured vs `α²` `0.926/0.788/0.660/0.544`) |
| W24 | Electroweak closure — fermion `j_W → EW` backreaction | **W24a** a moving `L0`-only doublet sources `|EW|² = 5,736,394`, all in the τ3 Lie component; `su2_on=0` control bit-exact `0`; **W24b** the site weak charge `ρ_W` tightened the Gauss residual `65,587 → 49,165` over 4t while the wrong-sign control `82,009` drifts *worse* — real tracking, not noise (site-exact closure impossible in principle, see seams); **W24c** Q8 covariance **0/45,056** with `j_W` live; **W24d** `JW`/`EW` bit-exact `0` at `ym_on=0` or `su2_on=0` |
| W25 | Strict local funding + closed damping + monotone entropy | **W25a** exact antisymmetric Jacobi conduction: `Σ heat` bit-exact constant, thermal variance falls, `ENT_COND > 0` every tick with zero clamps; **W25b** a `J_z` antenna in cold vacuum is refused (`refused_j > 0`, radiated `Σ\|E\| = 0`) while a warm site funds it (`refused_j = 0`, `heat` drops to pay); **W25c** `grav_substep` damping books through `waveRem` — `em_inv + H_ym + H_grav + DET_LATCHED + wave_inv` stays `resid_total == 0`, `ENT_GRAV > 0`; **W25d** (M8) lapse-field **solvency** — the ordering-causal booking charges each committed `alpha`/`phiVel` move against the *live* neighbor field, and under `strict_thermo` an unfunded site freezes its whole update instead of overdrafting: cold arm `H_grav = 0`, `α = SWS`, `starved > 0`; funded arm `waveRem` minimum **`remmin = 0`** (never overdrawn) |
| W26 | Embedded bath-funded click detectors — operational Aharonov–Bohm | (M8) `DET_MASK` **deleted** — detectors see only local `\|ψ\|²`. The W3 two-source geometry recombines 12 ticks downstream into a genuine spatial fringe on the `z = 13` plane: an **XOR port pair** — `(9,6,13)` is `Φ = 0`-bright (`14112→7200→288` per flash) and `(1,6,13)` is `π`-bright (`288→7200→14112`), `π/4`/`3π/4` click exactly one port each, `π/2` both. **W26a** cold vacuum starves (`clicks = 0`, `det_starved > 0`); **W26b** the 5-flux sweep gives the textbook XOR table with `gauss_err == 0` site-by-site and `resid_total == 0` across the sweep |
| W27 | In-situ clock comparators + operational WEP — zero external FFT/centroid | **W27a** (M8) two-clock Pound–Rebka: a `σ = 4` pure-L Dirac clock (`μ = 0.45`) in `α = 0.60` broadcasts its zitter beat via `WALL_TX_DIRAC` (`J_z ∝ xi2`, 2-tap FIR antenna); integer counters alone give `tx/ref = 0.622`, `rx/tx = 1.016`, `rx/ref = 0.633` over a `400t` window — the α-ratio measured entirely in-situ (the slower `α²` ramp transit lengthens the arrival transient; the CLK_EM receiver sits at `x = 24` past the settled front and the rx counter's jitter accrual carries a documented ±15% band); **W27b** (M7.1) two-plane `WALL_DET` directional fall — downhill `x = 12` vs uphill `x = 20` straddling the drop: flat control `30 / 30` exactly symmetric, ramp `45/8` and `27/11` decisively downhill, downhill click-clock `t₁₀ = 4` both masses (`η = 0`), cold baths `0` clicks |
| W28 | Thermodynamic cost of a stable fact | `WALL_DET` clicks feeding `dc_kick_nbr` descriptor kicks on a minted `\|Ψ−⟩` pair — (M8.1) `DET_KICK_ANG` **deleted**: the kick angle is `def·64/E_res`, the funded fraction mapped onto the monotone `[0,π/2]` leg (the M8 half-turn map was inverted: `ang = 128` is π where `sin = 0`, so full funding erased *nothing*). Four arms sweep the funding ratio on the same pulse train: cold `0` clicks `S = 2.828`; **self-funded** (`def = 0`, `ew ≥ E_res`) `39` clicks `evF = 0`, `S = 2.828` — a click the bath didn't pay for cannot touch the record; partial funding `evF = 0.103`, `S = 2.067`; bath-funded `evF → 1`, **`S ≈ 0 < 2`** — `S` monotone-decreasing and `evF` monotone-increasing in `def/E_res`, `resid == 0` all arms |
| W29 | ±β_a gravitomagnetic frame dragging | **W29a** painted uniform `β_x = ±SWS/16` on a 32³ torus, `α = 1`: a static packet drifts sign-symmetric (`±2×10¹¹` ρ units vs control), `C(ψ)` twin identical, moving `kx = ±0.4` packets both share the β-sign drift (`±0.39` links at `t = 8`), and an `M = 2` EM eigenmode's phase advances `±βk·t` (measured `±0.048` at `t = 2` vs `βk·2 = 0.049`) — **v_drag ≈ β for both Maxwell and Dirac, both signs**. **W29b** self-sourced `m = ±1` vortex at `G_BETA = 4·G_GRAV = 12800` (the linearized-GR factor of 4, locked — not a dial): `β_t(r = 4) = +4392/−3492` sign-flips with winding, `m = 0` quenched (`−59`); EM beam lanes `±4` off-axis show coherent drag `DD = +0.87` links; `C(ψ)` twin probe tracks the same field (`dc = +0.195` retard under counter-flow); `wave_mints == 0`. **W29c** cold `strict_thermo` vortex: `GRAV_STARVED = 455,911` refused commits and the M10 zero-purse freeze holds `β_t == 0` literally (pre-guard the `>>10` dead-zone leaked `216` ≈ 2% of the funded `9673`), `remmin == 0` |
| W30 | Flux-guided mobile `WDC` carriers — the static side-table retires | (M10) `DESC_MOBILE` rides the per-species `T_0a` rail: a Q1.20 sub-hop accumulator (`WDC_REM`) moves each carrier `L∞ ≤ 1` site/tick along its species' centered link flux, plus stored `β` when live; `T0A` is now `T0A[sp·NSITES+s][a]` and `beta_substep` sums both rails. **W30a** a minted pair's `B` wing rides a `kx = π/8` packet for 30 ticks — causal `L_inf ≤ 1` every tick, tracks the centroid within `2.5` sites, `S = 2.828` and `evF = 0` with zero external `weyl_desc_tick` calls; a frozen painted `β_x = ±SWS/16` rail drags the carrier differentially (`pos(+β) − pos(−β) ≥ 2`). **W30b** internal proper-time aging: parked carriers accrue the site's own `\|coh\|` (`×α>>20` under lapse) and fire `dc_kick_nbr` per `SWS` accrued — `heat = 2048`, `bath_sh = 10` gives flat-twin `S = 1.738 < 2.0` at `t = 50` while the `α = 0.60` well twin (`2.112`) and boosted riding twin (`> 2.0`) stay above; cold control `S > 2.80`, `evF = 0`. **W30c** two armed carriers on head-on movers (`B` on sp0 `+x`, `C` on sp1 `−x`) meet at `x = 16`: exactly `swaps = 1` local `dc_cnot + dc_hadamard`, wings `memcmp`-untouched, all 4 herald sectors at `S_cond = 2.8284`, `S_uncond = 0`; offset-lane miss control `swaps = 0`. **W30d** a riding carrier lands on a funded `WALL_DET` slab inside the same-tick `det_phase` kick loop: cold plane `0` clicks/`DET_STARVED > 0`/`S = 2.828`, warm plane funds clicks that kick the carrier — `S` drops below the cold arm, `resid_total == 0`, `wave_mints == 0` |
| W31 | Branch-tag interferometry, complementarity, funded quantum eraser | (M11) `weyl_desc_split` puts sibling slots of **one** carrier on the sp0/sp1 rails with shared-tag `dc_commit_z` path records; hops accrue `WDC_PHASE += QSIGN·A[s_old]` (`−` on back-hops, `EMCS`-rescaled at readout), and a first-contact scan (site coincidence or head-on link exchange, `AGE ≥ 1` and `PREV`-diverged so tick-0 co-location can't fire) computes `v = dc_corr_blk(P0,0,P1,0)` — `DC_Q14`-normalized so contractive decay is never divided out — and `port0/1 = (Q14 ± v·LUT_C[idx]/SWS)/2`. **W31a** counter-propagating `kx = ±π/8` packets enclose the painted `A_x` torus holonomy: ports `1.000/0.854/0.500/0.000` track `(1+cosΦ)/2` exactly across `Φ ∈ {0,π/4,π/2,π}`, `V = 1.00`, a cold `WALL_WP` starves `88×` without touching the wave, `S(A,B_merged) = 2.828`. **W31b** `WALL_WP` (`0x10`, non-absorbing spin-blind sensor — latches `need·W_QUANT`, no `book_wave_dh`, kicks `WDC_PATH` at `def·64/E_res`) sweeps complementarity **purely by bath funding**: `V = 1.00/1.00/0.573/0.001` vs `D² = 0/0/0.671/1.000` on cold/starved/self/partial/full arms — `V²+D² = 1.000` on every arm, `S > 2.80` throughout (the path record is a *bookkeeping* observable, not a fringe intensity); a single-site funded `WALL_DET` control lets the rail diffract through, merges, and `argmax(WDC_KICK)` (`ev + ang` — a kept-bath `ev = 0` collapse still wins) propagates the spin collapse — `S = 0.000`. **W31c** delayed-choice eraser: branch 1 is `dc_cnot`-entangled to a fresh ancilla **mid-flight** at `x = 8`, so the merge itself reads the erased fringe (`V = 0.000`, ports `0.50/0.50`); post-merge `dc_hadamard(M)` on the surviving `WDC_PATH` records is then a genuine delayed choice restoring `V_cond(+1) = +1.000`/`V_cond(−1) = −1.000`; a bath-kicked ancilla makes it irreversible (`0.000/0.000`) |
| W32 | Schwinger vacuum breakdown (funded pair production) | (M12) `schwinger_phase()` scans every link for `E_eff² = √(F²+G²) − F > Q_EFF_MIN` (Lorentz-invariant — a boostable-away crossed `|B|>|E|` field is silent); a firing link collapses by one flux quantum, funding a C-conjugate `+q/−q` rest pair straddling it at `2×μ` cost each, with `gauss_err == 0` and `resid_total == 0` through the boil. **W32a** `pairs=4306 starved=996470 resid=0`; **W32b** pure-B (`0` pairs), sub-critical `E=100000` (`0`), crossed `B>E` (`0 pairs / starved=262144` — every link refuses); **W32c** steep monotone E-scaling `2211→9801` pairs over `300k→600k` and falling μ-scaling `8805→616` over `μ: 0.10→0.45`; **W32d** slab discharge: `pairs=1656`, `H_em` drops `2.54e9 ≥ pairs·Q`, `+q` centroid `16.23` downstream of `−q` `15.71` |
| W33 | Momentum conservation + detector recoil | (M13) three momentum channels sealed after a full-sector probe (`logs/probe_momentum.c`): **W33a** closed EM action–reaction on the W8 opposite-charge pair — species exchange opposite resolved momentum (`ΔP0 = +0.0535`/`ΔP1 = −0.0921`) and the coupled closure stays under `0.45` of the exchange (measured `0.2389` on the exact-sum `weyl_pmat`; the honest floor is trunc drain — the uncoupled control loses *more*, `−0.075` vs `−0.035`, and `κ·P_EM` recovers field momentum); **W33b** unequal-mass self-sourced gravity — `rho_e = Σ√(μ²|ψ|⁴+p_Peierls²)` makes active mass `∝ μ`, so the `μ0.25/μ0.50` pair's well-depth ratio reads `>1.4`, both lumps attract, and the Stage-1 `48%` third-law leak collapses to `<0.20` in the unsaturated regime (`~0.13` measured); **W33c** `WALL_DET` radiation-pressure recoil — `DET_RECOIL[a]` banks the exact incident-link Peierls momentum zeroed `psi` removed, so `P_mat(post) + DET_RECOIL` telescopes to the cold-wall control within `5%`; **W33d** Schwinger injection is momentum-neutral — asymmetric-`μ` slab pairs separate `+q/−q` oppositely with `|P_tot| < 10%` in the resolved (`QSHIFT=24`) regime, measured above the `1/SWS` floor on the exact-sum `weyl_pmat` readout (v5.2.1) |
| W34 | Funded pair annihilation (M14) | `annih_phase` is the local inverse of M12's Schwinger channel: where `+q`/`−q` species overlap, matched charge cancels pairwise (contractive `√((qHi−qLo)/qHi)` rescale) and the freed wave norm funds a divergence-free 4-edge transverse-E loop — `apply_eloop` telescopes `h_em3` exactly over ≤8 axis/winding-rehashed iterations, `annih_hash32(s,tag,TICK)` keeps `CHUNK_ON` parity bit-exact, and unpayable remainder refunds through `book_wave_dh` onto the site + plaquette corners. **W34a** rest pair: `1737` events drain the wave sector below 5% at `conv = 1.000`, opposing slabs see signed back-to-back flux (`asym = 0.034` on the corrected face-averaged stencil), `4|Pem|/H_em = 0.0027`, `gauss = divB = resid = 0`; **W34b** nulls — same-charge and disjoint packets fire exactly `0`; **W34c** head-on vs offset lanes in a `D = 64` box (transverse dispersal crosses a sep-32 lane pair by `t ≈ 12`, so the miss window `T = 10` is physical, not padded): `8203` events head-on, `0`/`0` controls, `P_mat/|P0| = 0.004`; **W34d** the closed round trip — a uniform `E = 300000` slab boils `2211` Schwinger pairs which re-annihilate (`140551` events), the wave sector drains `124×` vs the `annih = 0` control, transverse `B²` rises `192×` where the uniform-E control had none, `resid = 0` — the `E = 400000` predecessor's `resid = −1` was a double-precision *readout* artifact (`H_em ≈ 1.05×10¹⁶ > 2⁵³`), not a ledger drift (v5.3) |
| W35 | Charge-selected bound orbit + radiative annihilation (positronium arc) | A hydrogen-limit pair on `D = 64`, `openbox = 6`, `qshift = 26` (α_eff = 0.5), `μ₁ = 1.48`/`SAMP = 1.5` nucleus at `(32,32,32)` + `μ₀ = 1.30`/`SAMP = 0.25` electron at `(32,42,32)` (r₀ = 10) — the SAMP asymmetry suppresses electron self-repulsion 36× relative to the nuclear pull, and the exact positive-energy `(μ,kx)` spinor seed (`n_z = sin k/sin ω`) kills the negative-energy backward ghost (24% at kx = 1.0). The `50t` Coulomb pre-relax integrates a temporal-gauge `A = −E·50` kick (`−0.56` rad at the electron site — comparable to `kx`); `zeroA()` + `weyl_seal_reset()` removes it while `gauss_err == 0` stays bit-exact. **W35a** three-way discrimination on the same packet/geometry: `attract (−1,+1)` peak-winds `wmax > +3.0 rad` (measured ~+3.2 / ~185° mid-window; the orbit librates, endpoint ~+2.8) at bounded `r_max < 16` (early overshoot to ~14 before settling r ≈ 7–9); `neutral (0,+1)` escapes on the tangent (`r_max > 24`, ~30 measured); `repel (+1,+1)` at `kx = 0.75` holds a charge standoff (`r_end > 7`, `|wind| < 1.5` — a repelling projectile at the orbital `kx = 0.90` fragments chaotically rather than standing off, so the control runs below orbital speed where the park is clean). **W35b** `weyl_annih(1,0.5)` on the bound arm: `annih_em/(2·E0_i) > 0.30` (measured ~0.49 of matched pair energy into `H_em`), `E0(200) < 0.70×` the annih-off control, `gauss_err == 0` + `resid_total == r0` bit-exact + `wave_mints == 0` on all four arms (v5.3) |
| W36 | Creutz microcanonical bath: calibrated `T`, Boltzmann demon law + zero-dial thermal aging | **W36a** `heat = 30`/`120` (400t): `T_demon = ⟨heat·WQ + waveRem⟩`, log-histogram `T_slope`, and `T_em = H_em/(2(N−1))` lock within a few percent (`|T_em/T_demon − 1| < 0.08`, `|std/mean − 1| < 0.10`, `|H_E/H_B − 1| < 0.10`, `remmin > −W_QUANT`, `resid_total == r0` + `gauss = divB = wave_mints = 0`); memoryless — `heat = 60` (400t) vs pure EM-mode init `E_x(y) = A sin(2πy/D)` (4000t) converge to the same `T` within 10%; `CHUNK_ON` drained-boundary hot-patch parity bit-exact (`0` state diffs, `acc`/`rej` identical). **W36b** demon site law is Boltzmann: `f(E_d ≥ c·T·ln2) = {0.710,0.501,0.249,0.063}` matches `2^-c` within ±0.05 at `c ∈ {½,1,2,4}`; live `WALL_DET` scan on the equilibrated bath (`strict_thermo`, probe `psi = 4` ⇒ `ew = 16≪W_QUANT`, `q_res = c·T·ln2/WQ`, per-c reinit on 512-site grid) fires at `{0.727,0.523,0.283}` vs `{0.707,0.500,0.250}` — crossing 0.50 at the Landauer point `E_res = T·ln2`. **W36c** zero-dial (`DESC_BATH_SH = 0`) thermal carrier aging via the 4-corner `THERM_DH` ledger: `S_cold > 2.80` (measured 2.828 bit-exact), `S_low(T=30) > 2.50` (2.797), `S_high_rest(T=300) < 2` (1.401 — classical crossing), `S_high_boost > 2` (2.169 — proper-time protection), `resid_total == r0` + `wave_mints == 0` every arm (v5.4) |
| W37 | Local ℤ₂ link parity + two-body exchange statistics | (M16) `Z2L[]` 1 B/site canonical parity plane (bits 0–2 = outbound `+x,+y,+z`) — carrier hops accrue crossed-link bits into `WDC_Z2`, collisions anticommute on `z2_hop_parity`, traversed links commit to `Z2L`. **W37a** port algebra: `30/30` shared-vertex + `3/3` head-on anticommutations, site coboundary (all 6 incident links flipped at one vertex) cancels flat (`0`) on all `12` adjacent plaquettes, `3`-plane `4π` two-lap restores the vacuum. **W37b** HOM/Pauli: `P_bunch = 1.000` bosons, `P_anti = 1.000` aligned fermions at separations 8 and 9. **W37c** splits: Pauli antibunch `P_anti = 1.000`, spin-uncorrelated `0.500`, partial `0.750`, spin singlet `P_bunch = 1.000`. **W37d** transmutation: authored vison link + enclosed `π`-flux both flip fermion→boson. **W37e** `WALL_WP` funding sweep + zero-dial `THERM_ON` soak → quench → recollect erases the exchange fringe to `0.5`; `CHUNK_ON` 0/1 bit-exact (v5.5) |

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
  3515208864582994043`, `heat2 = −20584089`** sealing the M4 surface
  (`wave_shift_su2`, `wave_coin_higgs`, `W_set`/`set_angle`,
  `su2_gauge_site` Q8 + continuous, `H` field) under the same
  bit-exact native↔WASM seal. A third leg adds **`hash3 =
  6996295082516666452`, `heat3 = −7298835`** sealing the M5 surface
  (`ym_on`/`ym_couple`, `EW`/`PiH` seeds, `EW`-adjoint gauge
  transforms, live `ym_substep` ticks). A fourth leg adds **`hash4 =
  15412955476320581074`, `heat4 = −32988`** sealing the M6/M8 surface
  (`lapse_on` + `grav_couple` + a nonuniform `alpha` well on the
  live su2+em+ym state — the C_perp sandwich, α-Maxwell, coin LUTs,
  α-scaled `lt_accum`, the bilateral `α_src·α_dst` handshake and
  `grav_substep` all in the hash). A fifth
  leg adds **`hash5 = 4932534549117135396`, `heat5 = 0`** sealing
  the M7/M8 surface (`strict_thermo` + `heat_cond`, `WALL_DET` /
  `CLK_DIRAC` / `CLK_EM` / `TX_DIRAC` instrument sites on the live
  accumulated state — psi + `detClicks` + `clkBeats` +
  `det_latched` + `ENT_*` in the hash). A sixth leg adds **`hash6 =
6701173074272133140`, `heat6 = 0`** sealing the M9 surface
(`beta_couple` + authored `beta_set` swirl on the live
accumulated state — `T_0a` accumulation, `beta_substep`, the
ADM shift folds in `mx_substep` and `wave_advect_beta` all in
the hash). Leg 6 drops
`strict_thermo` and sources through `beta_couple(12800)` — the
high-G regime past the `2^31/SWS` `lrint` range — giving
`hash6 = 997237147843249983` and sealing the wasm32
`long`-overflow class that once sign-flipped sourced `β`
(legs 1–5 unchanged). A seventh leg adds **`hash7 =
10298456935335219537`** sealing the M10
surface (`desc_mobile(1,10)` — per-species `T0A` rails,
`WDC_REM` sub-hop hops, armed collision swap and warm-bath
aging counters + positions in the hash). An eighth leg adds
**`hash8 = 9712397341367763785`, `heat8 = 0`** sealing the M11
surface (`weyl_desc_split` + painted `A_x` ring `WDC_PHASE`
accrual + a funded `WALL_WP` site + the first-contact merge,
`vis`/`port`/`overlap`/`dist2`/`path` telemetry in the hash —
inert on legs 1–7 while `WDC_SIB` stays `−1`). A ninth leg adds
**`hash9 = 436176258156850542`**, sealing the v5.1 Schwinger surface (`weyl_schwinger`
boil on the live leg-8 state — `pairs`/`starved` counters in the
hash — exercising the odd-`QSHIFT` 4-component injection branch
the even-`QSHIFT` W32 certs don't reach); v5.2 additionally hashes
`det_recoil(0..2)` into leg 5, putting the absorption-recoil
ledger itself under the bit-parity seal. Leg 10 adds **`hash10 =
5763784002413311561`, `heat10 = 15957240876`** sealing the v5.3
annihilation surface (`weyl_annih(1,0.5)` + 8 ticks on the live
accumulated state — `annih_events`/`annih_blocked`/`annih_em` in
the hash, legs 1–9 bit-identical). Leg 11 adds **`hash11 =
10352933377747824700`, `heat11 = 17947442830`** sealing the v5.4
thermal-demon surface (`weyl_annih(0,0)` + `weyl_therm_on(1)` +
8 ticks — `therm_acc`/`therm_rej` and strided `E`/`heat`/`waveRem`
samples in the hash, legs 1–10 bit-identical). Leg 12 adds **`hash12 =
18057296516656669512`, `heat12 = −14338422195909`** sealing the
v5.5 exchange surface (`weyl_exch_on(1)` + two fermionic carriers
(`desc_stat(0,−1)` + `desc_stat(1,−1)`) + one authored `z2_flip` vison + 12 ticks —
`Z2L`/`WDC_Z2`/`WDC_EX_*`/`weyl_exch_events`/`weyl_exch_z2_flips`
in the hash, legs 1–11 bit-identical).
- **`2·m_W = 1.218`/site** — the κ = 1, v = 1 log-ratio mass gap
  (continuum estimate `m_W = √(κv²) = 1` — lattice-renormalized,
  same order), measured from the linear `ln(EW²_κ=0/EW²_κ)` tail.
- **`w = α·2μ` rest clock; `v_g → ≈0.56·v_g` at α = 0.5** — the
  per-site coin rescale `θ_coin → acos(α)` is the engine's local
  rate of time: internal oscillation slows exactly ∝ α (W20a), and
  a mover's group velocity halves (W20b).
- **Shapiro delay `+6` ticks** — the α-Maxwell leapfrog (edge-lapse
  on `A_t`, plaquette-mean lapse on `B_t`) gives `c_EM(x) = α²(x)`:
  an EM pulse through a `α_min = 0.65` well arrives 6 ticks behind
  the flat control (W21a).
- **Galileo universality `0.088`** — two mass sectors (`μ = 0.25`
  vs `0.50`) free-fall down an α ramp within 8.8% of each other
  (W22) — the α-gradient force is mass-blind because it enters
  through the shared coin geometry, not a coupling constant.
- **Self-sourced wells `α_min = 0.650`, peak separation `8 → 3.50`**
  — `grav_couple(G = 9143, damp = 0.4)` relaxes the lapse by the
  Poisson form `φ'' = G·ρ_E` with the relativistic energy density
  `ρ_E = Σ√(μ²|ψ|⁴ + p²)` as source (v5.2 — `G` rescaled `1/μ` to
  hold the calibrated well depth); two released lumps coalesce
  while the G = 0 control disperses (W23a). `mints == 0` throughout.

## Honest seams

<a id="open-frontiers"></a>

::: warning Open Physics Frontiers (above v5.5)
Before the implementation seams below: the four physics
requirements the engine does **not** yet meet, stated plainly.

1. **Dynamical tensor metric / gravitational waves.** `alpha` is a
   scalar clock field + `±β` shift on a fixed causal stencil — no
   `g_ij` dynamics, no horizon, no tensor radiation.
2. **Unscreened far-field gravity.** The periodic-box Poisson
   relaxer gives Yukawa-screened `α` wells, not a `1/r` Newtonian
   tail or `J/r³` Lense–Thirring field — far-field comparison with
   Cassini/LLR awaits a bigger box or non-periodic boundaries.
3. **Many-body fermionic exchange / Spin-Statistics.** Stage 1
   (`W37`, M16) is built — a local `Z2L` link-parity plane gives
   the `±1` exchange sign from shared-vertex collisions: HOM
   bunching, Pauli antibunching, spin-singlet bunching,
   vison/`π`-flux transmutation, funded + thermal erasure to
   `0.5`. **Stage 2** remains open: coupling `Z2L` back into
   many-body Dirac wave evolution — `N`-body determinants,
   atomic shells, Fermi seas, degeneracy pressure.
4. **Three-phase `SU(3)` confinement.** The gauge stack reaches
   non-Abelian `SU(2)_L`; color, flux tubes, and confinement-scale
   mass generation remain beyond the lattice.
:::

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
- **W19 certifies the pure-YM `D⁻·EW` drift; W19b covers the
  coupled `G = D⁻·EW − ρ_H`.** M6.2 found the "99.0% closure"
  reported through M6 was a `>>20` scaling typo — `weyl_ym_charge`
  returns `Q2.40` while `EW` is `Q1.20`-angle, and the correct
  conversion (`rho2ew`, `>>40`, the helper W24b already used) drops
  `max|dG_coupled|` from `2.20×10⁷` to the O(1) truncation class.
  `1 − ANGRAD/SWS = 99.005%` was the entire "99.0%" — the coupled
  Gauss law genuinely closes.
- **`alpha` rescales the local Hamiltonian, not the geometry.**
  The lapse enters through the Dirac coin (`θ_coin → acos(α)`) and
  the EM leapfrog amplitudes — there is no spatial metric, and the
  lattice's causal stencil is untouched (the chunk/halo shift still
  moves amplitude at the raw hop rate). Consequences: rest clocks
  and *local rates* slow ∝ α exactly, a Dirac mover's `v_g` drops
  to ≈ α·v_g (W20b), and the α-Maxwell `E/B` source terms give
  `c_EM(x) = α²(x)` (W21a); but a massless front's *leading edge*
  is still stencil-limited, so Shapiro appears as a bulk-pulse
  delay, not a front lag. In a *static* lapse well the coordinate
  cadence of a wave in flight is invariant (W20d — nothing is
  stretched); the gravitational redshift `w_arrive/w_obs =
  α_well/α_obs` is entirely a clock-*ratio* reading — phase accrual
  is uniform, only the local mixing rate changes.
- **W21b's mirror arm is ~30%-accurate, not bit-exact.** The
  plaquette forward-difference curl breaks y-reflection symmetry
  (the same seam noted under W9c): `dy(+4) = −3.10` vs `dy(−4) =
  +2.37`. The cert gates `|resid| < 0.35·|dy|`.
- **The lapse is a bilateral link handshake — the PPN dial is
  gone (M8).** Every link transfer pays the *sender's* cadence
  times the *receiver's*: `c_hop = α_src·α_dst/SWS` (the site coin
  uses the mean link consent over its 6 neighbors; the plaquette
  `Bt` factor `(α₀+α_bc)(α_b+α_c)/(4·SWS)` is exactly the mean of
  the 4 edge handshakes; the Faraday edge pays `α_s·α_d/SWS`).
  Two-ended locality yields `≈α²` automatically — `γ_PPN = 1` is
  forced, not selected. `alpha_commit` refreshes the neighbor
  coins because their link consents changed. (M8.1) the flat-site
  early return in `alpha_coeffs` skipped the neighbor sum, so
  `α = 1` sites bordering a well ran at full `c_hop = SWS` —
  silently one-ended at every boundary. The shortcut now only
  fires when the whole neighborhood is flat (`na ≥ 6·SWS`), and
  `node_live` counts `alphaS ≠ 0` as live.
- **W21c's bend metric needed geometric optics.** In the deep
  W21b well the `α²` impedance step *reflects* the beam and the
  transmitted flux skirts the high-α periphery, and ~90% of the
  raw centroid is symmetric *diffraction* of the spreading
  top-hat beam (flat-α control `dy ≈ −3.6` vs `−4.6` in the well).
  The cert therefore measures the **diffraction-subtracted bend
  residual** — packet `y`-centroid minus the lapse-off arm's
  centroid at `t = 42` and `t = 50` — and gates the GR band
  (`rB₅₀ < −0.9`, ruling out the `γ = 0` half-strength reading):
  `−3.930`/`−3.013`.
- **The `α`-rest/`α²`-kinetic handshake over-pulls ~15–37% per
  species (Stage-3c).** Splitting the W33b force ledger per
  species (`logs/probe_grav_mom.c`, `c3313f1`): against the
  source-side `−Σρ_E·∇φ` the applied impulse reads
  `dP/F = 1.253/1.183` (μ = 0.25/0.50) in the damped arm,
  `1.366/1.024` undamped, and `1.188/1.139` in the **frozen-`α`
  control** — the excess is a static property of the handshake,
  not `φ̇` ringing or `grav_substep` bookkeeping (the field-side
  `dPgrav/F_field` ledger is exact at `0.998–1.004` pre-clamp,
  the `φ < 0` floor only a ~7% leak). Rest energy couples `α`
  once through the `μ·⟨τ_x⟩` coin channel (`xr/|ψ|² ≈ 0.25` vs
  `0.55` — the light packet is kinetic-dominated and overshoots
  most) while dispersing energy rides the bilateral
  `α_s·α_d ≈ α²` link cost — the same asymmetry that forces
  `γ_PPN = 1` (W21c). W33b's `mat/field = 0.994` closure was
  *differential cancellation* between the two species'
  opposite-direction overshoots, not reciprocity; undamped
  ringing breaks the cancellation and exposes the `0.105`
  overshoot.
- **`weyl_pem` counts lattice hidden momentum, not just
  propagating flux.** The staggered `E×B` stencil integrates
  static field momentum of the annihilation-deposited E-loops:
  a mirror-flipped W34c collision keeps `pem ≈ +x` (the sign
  does not follow the geometry), so the `KAPPA27·pem` term was
  dropped from the W34c momentum gate — matter momentum is
  certified on `weyl_pmat` alone, and radiated flux is read
  through the face-averaged `slab_Sx` stencil. Single-edge `E`
  sampling misreads the Nyquist-scale ± structure of deposited
  loops coherently on all three axes at once (`ΣS ≈ −2.7×10⁸`
  while `weyl_pem ≈ 0` — impossible as real momentum); the
  `weyl_pem` discretization (4-parallel-edge face-averaged `E`,
  2-face `B` centered +1 along B's own axis) is the correct one.
- **`resid_total()` has a `2^53` double-precision readout
  floor.** `weyl_H_em()` returns `double`; a uniform `E = 400000`
  slab puts `H_em ≈ 1.05×10¹⁶ > 2⁵³`, where the last ulp jitters
  ±1–2 through `resid_total()` even though the int64 kernel-side
  invariant is rock-constant. W34d seeds `E = 300000`
  (`H_em ≈ 5.9×10¹⁵`, 35% margin) — pairs still boil
  (`2211`), `140551` annihilation events, `resid = 0` both arms.
- **W21d gates drift velocity, not displacement.** Under the
  `α²` link cost the heavier packet's slower transient and the
  two trajectories' sampling of different ramp sections make the
  raw displacement ratio `~0.35` even though local accelerations
  agree — a real α²-regime effect, not a bug. The quasi-steady
  drift window `t ∈ [10,20]` gives `|v₁−v₀|/|v₀| = 0.088`.
- **`grav_substep` books solvency ordering-causally (M8).** A
  site's lapse-field energy delta is charged against the *live*
  neighbor `alpha`/`phiVel` — the prediction literally is the
  charge (`(a₁−b₁)² − (a₀−b₀)²` telescopes regardless of commit
  order, and quadratic link terms split exactly between endpoint
  moves). Under `strict_thermo` a site whose purse
  (`heat·W_QUANT + max(waveRem,0)`) can't cover the charge freezes
  its whole update (`GRAV_STARVED++`) instead of running
  `waveRem` negative — `remmin = 0` on both the cold and the
  funded arm. Snapshot-based predictions leaked: an
  already-processed neighbor's move changes a frozen site's
  share of the shared link term.
- **`j_couple` without `em_evolve` silently destroys the charge
  ledger (M8 audit catch).** The `jRem → J` quantization runs
  whenever `j_couple` is on, but `J` is wiped every tick
  (`!EM_COIL`) — so a quantized transported charge vanishes from
  `div⁻(jRem)` and `gauss_err` leaks by exactly the cleared
  amount. With `j_couple` off, the sub-quantum remainder tracks
  *all* moved charge and the ledger closes bit-exact. W26 runs
  `j_couple = 0` for this reason; the pre-M8 cert had masked the
  leak entirely — `int gmax` wrapped the `2⁴¹` residual to `0`,
  so the old `gauss_err == 0` check was vacuous.
- **The W3 Aharonov–Bohm fringe is component-split at recombination,
  spatial downstream — no detector mask needed (M8).** The two
  paths land at the recombination site in *different* spinor
  components, so single-site `\|ψ\|²` is flux-blind; ~12 ticks of
  free propagation rotate the components together and the fringe
  surfaces in raw `\|ψ\|²` on the `z = 13` plane as an XOR port
  pair `(9,6,13)`/`(1,6,13)` — a real two-channel readout, no
  projector. `DET_MASK`/`weyl_det_mask` are deleted; `WALL_DET`
  reads all 8 components.
- **`kick_ang` is derived, not dialed (M8.1).** Each click's
  descriptor kick angle is `def·64/E_res` — the funded fraction
  of a *quarter*-turn, the monotone leg of `sin θ`. The M8
  half-turn mapping was inverted: `ang = 128` is π where
  `sin = 0`, so W28's `def/E_res ≈ 0.95` landed at `≈122` — the
  back slope coincidentally mimicking `kick_ang = 6`, while a
  fully bath-funded click would have kicked by a whole π and
  erased *nothing* (the thermodynamic arrow reversed above 50%
  funding). W28 now gates the funding→collapse law directly:
  `S` falls and `evF` rises strictly with `def/E_res`, including
  the self-funded endpoint (`def = 0` → `evF = 0`, `S = 2.828`)
  that pins `0` funding to zero record cost.
- **W23a's separation metric is peak-based.** The released lumps
  disperse *and* coalesce — a global centroid is polluted by the
  outward tails (it oscillates ~8–10 while the peaks actually
  merge). The cert tracks the per-lobe argmax positions, averaged
  over the last 4 release windows; the split-lobe centroid is
  reported alongside as the secondary check (`8.59` vs `15.99`
  control).
- **`grav_substep` is a damped relaxation, not Hamiltonian φ
  dynamics.** `phiVel` accumulates `G·ρ_E − ∇²φ` with damping
  `DAMP_G` toward the Poisson equilibrium — wells are dug by the
  matter distribution, not sourced instantaneously. Stability
  needs the `GRAV_LAP2` coefficient at ≥ shift-6 scaling; the
  under-damped `(1+6·25)/2⁴ ≈ 9.4` overshoots and never digs.
- **`j_W` is a transported-flux current, not the point-split
  Noether form.** The literal pairing
  `Im[c(s)†·τ_k·(W†U*c(ni))]` *worsened* the Gauss residual (its
  divergence is `cos(k)`-weighted; this engine's transport is
  ballistic). The shipped form `j_k(s,a) = iso_k(p(s)) −
  iso_k(W†·U*·q(ni))` — an isospin bilinear of the hop endpoints,
  the non-Abelian twin of `jRem`'s `q(fp−fq)` — closes ~25% of the
  residual (W24b) and is Q8 signed-permutation exact.
- **Site-exact fermion-Gauss conjugacy stays impossible in
  principle.** Non-Abelian link transport rotates isospin mid-hop
  between site frames — the same obstruction that leaves the last
  ~1% of W19b's coupled residual open. Both wait on the
  transported link-current generator; `weyl_jw_get` and
  `weyl_ym_charge` are the exported diagnostics.
- **Bilinear rep seam (invisible on Q8):** `iso_k` components
  transform under `Ad_G†` while `EW` uses `Ad_G` — identical for
  the order-2 signed permutations of Q8 (all W24c covers), a real
  difference only under continuous gauge. Same class noted at
  `weyl_ym_charge`.
- **W23b drives the ramp through `weyl_alpha_set`,** exercising
  the same `alpha_coeffs` half-angle path as `alpha_commit` — the
  LUT-indexed coin sites and the `lt_accum` α-scaling see the
  *committed* coefficients, so `w(t) = α(t)·k` is measured, not
  assumed.
- **A seeded flux link cannot survive a live Maxwell sector.**
  `weyl_ae_set` plants a *static* holonomy, but under
  `em_evolve = 1` that link's curl sources `E`, which drains `A`
  (`A −= E/2` per substep) — the flux radiates into the lattice
  within a tick and the AB fringe is *correctly* erased. W26b
  therefore runs `em_evolve = 0` (quasi-static holonomy, same
  regime as W3) — and (M8.1) `j_couple = 0`, because the
  `jRem → J` quantization feeds a J register wiped every tick
  when Maxwell is off, destroying tracked charge (see the M8
  audit catch seam above).
- **The Dirac clock broadcast is band-limited by construction.**
  `J_z ∝ xi2` is derivative-coupled: raw, it amplifies tick-scale
  integer jitter into a dominant ω ≈ π mode at the receiver (FFT
  diagnosis). Both the `WALL_TX_DIRAC` antenna and `WALL_CLK_EM`
  receiver use a 2-tap FIR `(x(t) + x(t−1))/2` — a notch exactly
  at ω = π — sharing `txPrev`/`clkPrev` state. Brighter TX
  amplitude buys receiver SNR at the price of radiative
  back-action on the TX's own beat; the `σ = 4` packet at `2.5×`
  norm is the measured sweet spot (`tx/ref = 0.659`, `rx/tx = 0.966`
  — M7.1, reference clock moved out of the TX dipole lobe).
- **W27b (M7.1) is now a *directional* fall, not a spreading
  delay.** The original floor-plane cert read the ballistic
  spread edge (`α < 1` retards spreading, so flat actually
  clicked *earlier* — `t = 9` vs `14–15`). M7.1 replaced it with
  two symmetric `WALL_DET` planes straddling the drop — `x = 12`
  downhill (`α = 0.65`) vs `x = 20` uphill (`α = 0.85`), a `σ = 2.5`
  packet hard-truncated at `r² ≤ 15` so seed tails never pre-fire
  the planes. Result: flat-α control clicks *exactly* symmetric
  (`30 / 30`), ramp arms bias decisively downhill (`34 vs 15` and
  `38 vs 11`), the downhill click-clock is mass-blind
  (`t₁₀ = 3` for both masses → `η = 0`), and cold baths record
  zero clicks. The old `t < t_well` observation is preserved here
  as a historical seam note — the retarded-spreading tail is
  real physics, just not directional fall.
- **The W35 bound orbit is transient, and the probes that found
  it had to beat three confounds.** (1) The discrete dispersion
  `cos ω = cos μ cos k` gives `m_eff = tan μ` and
  `τ_spread = tan(μ)·σ₀²` — early probes' light/tight packets
  (μ ≤ 1.0, σ ≤ 2.5) dispersed inside `τ ≈ 3–7` ticks *and* sat
  within `a₀ = 2/(tan μ·α_eff)` ≈ 31 sites at `qshift = 27`, so
  every early "merge" was wave-dispersion sloshing inside the
  Bohr radius, not charge binding (the neutral control merged
  identically). The non-dispersing bound regime is `μ ≈ 1.3–1.5`,
  `σ = 3.0`, `qshift = 26` (α_eff = 0.5 → a₀ ≈ 0.7 sites).
  (2) `weyl_dress_gauss` lays ±x Dirac strings along each
  charge's `(y,z)` row and parks `rhoExt` image charges at the
  x-walls *on that row* — a y-separated ±q pair gets wall-pinned
  to its launch rows (probe 6's persistent `r = 5.67` dipole was
  ~half this artifact; the x-separated control reads `4.15`,
  `rhoExt ≡ 0` identically). W35's pair separates along y but the
  orbit certifies *relative* winding, which the shared-geometry
  neutral/repel controls cannot fake. (3) The `50t`
  `dirac_evolve = 0` Coulomb relax integrates a temporal-gauge
  `A = −E·50` (≈ `−0.56` rad at the electron site) that would
  otherwise pitch the electron into the core at release —
  `zeroA()` before `dirac_evolve(1)` removes it with
  `gauss_err == 0` intact. Two residual seams stay open: the
  `SAMP = 0.25` electron's `|ψ|²` norm drains to ~0 by `t ≈ 450`
  from contractive trunc-to-0 dilution (`WHEAT`) as the cloud
  spreads into small integers — `openbox` sponges `E` only, not
  `ψ`, so the orbit is a *transient* bound state and the cert
  stops at `T = 325` while `E0` is alive; and the
  bound-vs-flyby annihilation contrast is weak (`aEM/2E0i =
  0.49` bound vs `0.46` on a `kx = 1.50` unbound flyby) because
  early spreading-tail overlap burns in both geometries before
  the trajectories diverge — W35b therefore gates
  annih-on-vs-annih-off on the bound arm, not bound-vs-flyby.
- **Boundary physics at 32³ vs 64³ (probe_boundary.c /
  probe_boundary2.c).** `openbox` sponges `E` only, not `ψ` — on
  a periodic box all 8 corners form one wrap-adjacent cluster, so
  unabsorbed `ψ` tails bleed across every corner in ~40–60t at
  32³ (diagonal-corner occupancy ≈ `5.7e-4`; ~4× slower and ~30×
  weaker at 64³), and `weyl_dress_gauss` additionally parks
  `rhoExt` image charges on the `x = 0/D−1` faces that read as
  lit edges in any projected view. A zero-edit absorber fixes it:
  flagging the 1-cell outer shell `WALL_DET` with
  `weyl_det_cfg(0,0,0)` severs the seam bit-exactly (diagonal
  corner `5.7e-4 → 3.3e-8`, ~4 orders) while `gerr_int == 0`
  holds on `[ob, D−ob)`, `resid_total == 0`, `mints == 0` — the
  only nonzero Gauss residual (`~1.5e11` at `ob = 2`) lives
  strictly inside the `openbox` `E`-damping band (damped `E`
  links at `x ∈ {1, D−2}`). Caveat for viewers: `det_cfg`'s
  qres/qtrig/dead are global statics — a `det_cfg(0,0,0)` rim is
  only safe on presets with no interior `WALL_DET`/`WALL_WP`
  instruments. Box-size floor: sustained multi-quadrant orbits
  (W35's `183°` at `r = 7–10`) need `D ≥ 64`; at `32³`
  (`ob = 2` + `WALL_DET` rim, `qshift = 26`, `r0 = 7`,
  `kx = 0.60` — the circular-speed band, not the +20%
  overshoot the r = 10 orbit wanted) the pair achieves a tight
  `168°` co-rotating capture (`wmax = +2.93`) that unwinds after
  ~60t — the `/flux-demo` `orbit` preset ships exactly this
  configuration.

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
  `m_W` mass gap — `3d05ac4`.
- **M5.1** — numeric hardening for the lapse sector: `qmul_raw`
  (deflate-free quaternion product) for the non-unit `H`/`PiH`/`EW`
  chains at `hym_site`/`ym_substep`/`su2_gauge_site`/`ym_gauss`,
  deflate-guarded half-angle coefficients, normalized `h_hat` in
  `wave_coin_higgs`, per-species lapse-coin LUTs
  (`MCF`/`MSF`, 1025-entry index `alpha>>10`), `plaq_alpha`
  4-corner means for the α-Maxwell `B_t`, `HEM0`-snapshot `dH`
  ledger in `mx_substep`, `alpha`-scaled `lt_accum`, and the
  `C_perp` sandwich through `shift_dispatch`/`shift_dispatch_su2`.
  NodeState 320 → 336 B. Parity leg-2/3 hashes re-generated.
- **M6** — the clock/lapse gravity sector (`W20–W23`): per-site
  `alpha` lapse + `alphaC`/`alphaS`/`phiVel` fields; dials
  `weyl_lapse_on`, `weyl_grav_couple(G, damp)`,
  `weyl_alpha_set`/`get`; α-coin rest clock `w = α·2μ`, uniform-α
  lethargy, α-Maxwell Shapiro delay `+6` ticks, inward light
  bending at `b = ±4`, mass-blind free fall (universality 0.088),
  self-sourced Poisson wells (`φ'' = G·ρ_E`, damped `phiVel`
  relaxation) driving two-body coalescence, and secular clock
  drift `w(t) = α(t)·k` under a live ramp; parity leg 4 seals the
  whole surface (`hash4 = 13775067273424695276`, M6.2: ALP0 Jacobi + `lapse_ppn(2)` in seal). Worktree
  `m6-clocklapse`.
- **M6.1** — the falsifiable PPN fork (`W21c`/`W21d`): dial
  `weyl_lapse_ppn(p)` + `em_get(17)`; hop cost `c_hop = α`
  (`γ_PPN = 0`) vs `α²` (`γ_PPN = 1`, `g_xx = 1/α²`) while the site
  clock always pays `α`; diffraction-subtracted bend residual
  doubles (`ratio 2.41`/`2.14` at `t = 42`/`50` — the GR factor of
  2 in `θ ∝ ∫∇ ln c dx/c`); WEP drift universality `0.088` at
  `p = 2`. p = 1 is bit-identical to the M6 baseline, so parity
  leg 4 is untouched.

- **M6a** — electroweak closure (`W24`, merge `a891008`):
  link-resident weak isospin current
  `j_k(s,a) = iso_k(p) − iso_k(W†·U*·q)` accumulated inside
  `wave_shift_su2` (zero extra `su2_mv` — endpoints already in
  registers) and applied in `ym_substep`'s Ampère kick; scratch
  `JW` bank (not `NodeState`), `weyl_jw_get` export. Certs:
  τ3-colored `EW` excitation on a moving weak doublet, strict
  charge-inclusive Gauss improvement, Q8 bit-exact `0/45,056`,
  idle bit-identity. The fermion side of the Yang–Mills loop is
  closed; site-exact conjugacy deferred to the transported
  link-current generator (seam shared with W19b).

- **M6.2** — audit polish: the W19b `>>20` scaling typo fixed to
  `rho2ew` (`>>40`) — the coupled YM+Higgs Gauss law *genuinely
  closes* (`max|dG_coupled| = 12`, the "99.0%" was
  `1 − ANGRAD/SWS`); `grav_substep` double-buffered (`ALP0`
  snapshot — Jacobi relaxation, reflection-symmetric); new cert
  arms **W20d** (Pound–Rebka cadence: `J_z` driven at `w = 0.36`
  in `α = 0.60` arrives at `0.3534` at an `α = 1.0` probe — zero
  in-flight stretching) and **W20e** (`α = 0` horizon freeze);
  parity leg 4 now seals `lapse_ppn(2)`; `rg_refresh` folds the
  lapse depth `(SWS − α)²` into the violet channel when
  `LAPSE_ON && !SU2_ON` so the `gravity` preset's well is visible.

- **M7** — strict thermodynamic closure + embedded instruments
  (`W25–W28`, NodeState 336 → 360 B): the reserved `wall` byte
  becomes a site-local instrument bitmask (`WALL_DET` bath-funded
  click detector, `WALL_CLK_DIRAC`/`WALL_CLK_EM` beat counters,
  `WALL_TX_DIRAC` clock transmitter); `strict_thermo` enforces
  local funding refusal inside `mx_substep` (cold vacuum cannot
  drive `J` on credit — `weyl_refused_j` counts); `heat_cond`
  runs exact antisymmetric Jacobi conduction with a bit-exact
  `Σ heat` and a per-tick `ENT_COND ≥ 0` ledger; `grav_substep`'s
  damping books through `H_grav`/`waveRem` (`ENT_GRAV ≥ 0`);
  `det_phase` settles each click as `ew + need·W_QUANT = rem_credit
  + E_res` identically (books absorbed norm into `rhoDamp`, latch
  into `DET_LATCHED`, starvation into `DET_STARVED`); `clk_phase`
  counts upward zero-crossings on embedded `xi2`/`E_z` signals
  through 2-tap FIR band-limited antennas. W26's two-port
  detector reads the W3 AB fringe *operationally* (re/im masks
  XOR across Φ), W27 measures redshift + WEP with integer
  counters only (no external FFT/centroid), and W28 shows the
  Bell bound survives only where the record went unpaid. Parity
  leg 5 seals the whole instrument surface; all W0–W29 stay
  bit-identical with every M7 dial at `0`.

- **M7.1** (`9aa4fff`) — audit polish: `txPrev` 64→32-bit
  truncation fixed (the FIR now stores the post-shift tap — genuine
  2-tap band-limit on both antennas, no `>>1` negative-floor bias);
  `weyl_setwall` marks instrument chunks + `node_off` gains case
  27; W28 arm-0 is non-vacuous (the same 80 `SWS/64` pulses at
  `ew < E_res` starve against `heat = 0` — `0` clicks, `S = 2.828`
  intact, `starved` sampled per-arm); W27b became a *directional*
  fall (two `WALL_DET` planes at `x = 12`/`x = 20`, `r² ≤ 15`
  truncated seed — flat exactly `30/30`, ramp `34/15` + `38/11`
  downhill, click-clock `η = 0`); W25c adds a positive-damping
  ringdown phase (`H_grav` falls `131072000 → 71165` while
  `em_inv` gains the exact same integer); W27a's reference clock
  moved out of the TX dipole lobe (`0.659/0.966/0.636`);
  `weyl_phivel_set` exported; `M1-M7`/`360 B` banners synced.

- **M8** (`fb51154`) — the dial-deletion campaign: four per-phenomenon belief
  hacks removed so certified measurements emerge from local
  mechanics alone (a constructive counterexample to the
  requirement of infinitely divisible empty space — the lattice
  risks falsification instead of holding knobs).
  `weyl_lapse_ppn` **deleted**: every link transfer is a
  bilateral `α_src·α_dst/SWS` handshake, so `γ_PPN = 1` is forced
  by two-ended locality — W21c's GR-band bend (`−3.930/−3.013`)
  and W23b's `w = α²k` drift emerge with no dial, and W22's WEP
  now gates drift velocity. `DET_KICK_ANG` **deleted**: the
  descriptor kick angle is derived per click as `def·128/E_res`
  (funded fraction of a half-turn); W28's heat→collapse curve is
  unchanged. `waveRem` credit **closed**: ordering-causal
  solvency booking in `grav_substep` + a whole-update freeze
  gate — `remmin = 0` exactly, `GRAV_STARVED` counts refused
  digs. `DET_MASK` **deleted**: `WALL_DET` sees only local
  `\|ψ\|²`; the AB fringe is read on a real spatial-recombination
  XOR port pair `(9,6,13)`/`(1,6,13)`, `gauss_err == 0`
  site-by-site (the old check was vacuous — `int` wrapped the
  `2⁴¹` residual to 0; fixed `int64_t` and `j_couple = 0`
  so `div⁻(jRem)` tracks all moved charge). Parity leg 4's hash
  shifted under the handshake (`hash4 = 15412955476320581074`);
  the flux demo loses its PPN dial — the label is now static
  "γ = 1 forced".

- **M8.1** (`4b6079f`) — the audit polish: three real bugs found by
  reviewing the merged M8 code, plus doc sync. **Inverted kick
  angle**: `def·128/E_res` mapped funding onto the half-turn, but
  `ang = 128` is π where `sin = 0` — W28's `≈0.95` funding landed
  at `≈122`, the back side of `sin θ` accidentally mimicking the
  old `kick_ang = 6`, and 100% bath funding would have erased
  *nothing*. Now `def·64/E_res` — the monotone `[0,π/2]` leg —
  and W28 re-armed as the funding→collapse law with a new
  certifiable endpoint: the **self-funded click** (`def = 0`,
  `evF = 0`, `S = 2.828`), proving a click the bath didn't pay
  for cannot touch the record. **Boundary handshake**:
  `alpha_coeffs` short-circuited `a ≥ SWS` sites before summing
  neighbors, so a flat site bordering a well kept `c_hop = SWS`,
  silently breaking two-ended locality at every well edge; now
  `na` is summed first and the shortcut only fires when the
  neighborhood is uniformly flat, and `node_live` treats
  `alphaS ≠ 0` as live. **CI banner gate**: `verify-weyl.mjs`
  still demanded `M1-M7`. W27a's receiver moved deeper into flat
  space (`x = 24`, `400t`) where the post-boundary-fix transient
  has settled.
- **M9** — gravitomagnetic frame dragging `±β_a`: +24 B
  `NodeState` (`beta[3]` ADM shift + `betaVel[3]` relaxer state →
  384 B) completes the **2×2 link-handshake mirror** — lapse α
  runs the universal cadence handshake, shift β runs the same
  handshake's transverse bias, and both EM (`mx_substep` Faraday
  `β×B0` kick + Ampère `β×E0` fold, donor-cell upwind per β sign
  after the centered-coupling anti-dissipation catch) and Dirac
  (`wave_advect_beta`, donor-cell with `S_in` deflate guard and
  `rhoDamp`/`jRem` bit-exact closure) ride the *same* stored
  field — `v_drag ≈ β` for both sectors, both signs, both packet
  directions, matter and `C(ψ)` alike. `β` is sourced
  charge-blind by `T_0a` accumulated per tick inside
  `wave_shift_f`/`wave_shift_su2` (`T0A` zeroed at tick top, the
  Dirac shift depositing each hop's signed link flux), relaxed
  by a screened-Poisson substep that mirrors `grav_substep`'s
  ordering-causal solvency (purse-frozen commits count
  `GRAV_STARVED`, never overdraw). `G_BETA = 4·G_GRAV = 12800` is
  locked to the linearized-GR factor of 4. Probe archaeology for
  the record: openbox sponge asymmetry, torus wraparound on
  linear centroids, `x > 8` windowed-centroid order inversion,
  and β-discontinuity carving all masqueraded as sign bugs
  before circular/unwrapped centroids + wrap-free windows proved
  the transport symmetric. W29a/b/c certified; parity leg 6
  (`hash6 = 997237147843249983`, the `beta_couple`-sourced
  configuration) seals the sector.

- **M10** — flux-guided `WDC` mobilization: the **5th and final
  belief hack retires** — the 16-slot `desc_clean` side-table
  is no longer pinned at fixed coordinates with an external
  `weyl_desc_tick` orchestrator. `T0A` becomes per-species
  (`T0A[sp·NSITES+s][a]`, summed inside `beta_substep`); the new
  `desc_hop_phase` runs inside `weyl_tick` after the Dirac
  shifts + `wave_advect_beta` and before `det_phase`, so a
  carrier hopping onto a `WALL_DET` site is present for the
  same-tick funded click. Each carrier rides its species'
  centered link flux via a Q1.20 sub-hop accumulator
  (`WDC_REM`, strictly `L∞ ≤ 1` site/tick, +`grid.beta` when
  lapse+live), stalls in empty vacuum (`ρ = 0`), executes
  collision-gated `dc_cnot`/`dc_hadamard` only on site
  coincidence or head-on link exchange (armed, one-shot via
  `WDC_SWAPPED`), and ages internally: `WDC_ACC` accrues the
  site's own `|coh|` (`×α>>20` under lapse — internal `1/γ`
  *and* gravitational proper-time slowing) firing
  `dc_kick_nbr` per `SWS` at `ang = min(64, heat>>(bath_sh-1))`
  — zero kicks in cold vacuum, `resid_total == 0` bit-exact.
  The `>>10` sub-quantum dead-zone in `beta_substep` is closed
  by a zero-purse freeze (`purse == 0 && changed → GRAV_STARVED`)
  so cold vacuum holds literal `β == 0`. New API:
  `weyl_desc_mobile`/`_attach_s`/`_arm`/`_pos`/`_swaps`/`_hops`,
  `weyl_em_get(23)`; `WDC_SP`/`WDC_REM`/`WDC_SWAPPED`/`WDC_ARM`
 /`WDC_PREV` side-table columns; NodeState frozen at 384 B.
  W30a–d certified; parity leg 7 seals the surface.

- **M11** — branch-tag interferometry closes the measurement
  charter: `weyl_desc_split` mints sibling branches of a `WDC`
  carrier onto the two species rails with shared-tag path
  records (`dc_commit_z` on `l_path`), `desc_hop_phase` accrues
  the causal Peierls phase `Σ q·A[a]` per hop into `WDC_PHASE`,
  and a first-contact merge scan (coincidence or head-on,
  `WDC_AGE ≥ 1` + `WDC_PREV`-diverged guards) publishes
  `port0/port1 = (1 ± V·cos ΔΦ)/2` — the bookkeeping port-
  probability readout of indistinguishable branch histories,
  the complement of W26b's raw `|ψ|²` fringe. `WALL_WP = 0x10`
  is a non-absorbing, spin-blind, funded which-path sensor:
  same `detDead`/`E_trig`/`STRICT_THERMO` gate as `WALL_DET`,
  but `psi` survives and the ledger is `heat −= need;
  DET_LATCHED += need·W_QUANT` with no `book_wave_dh`; the kick
  lands on `WDC_PATH` at `def·64/E_res`. `D²` is measured, not
  assumed: `(bath_norm2_all + WDC_PATH_EV)·Q14/(3·Q14²)` over
  the bath-tagged terms of all three blocks — giving Englert
  `V²+D² = 1.000` on the whole funding sweep while `S > 2.80`
  survives (and a single-site `WALL_DET` control propagates a
  real collapse via `argmax(WDC_KICK)` — kicks score `ev + ang`
  so a kept-bath `ev = 0` collapse still wins the merge). The
  quantum eraser is pure public-API `desc_clean` algebra:
  `dc_cnot(P1,M)` mid-flight → `V_uncond = 0` at the merge,
  post-merge `dc_hadamard(M)` → `V_cond(±1) = ±Q14` via
  `dc_poly_mul(P1,0,M,2)` + `dc_corr_blk` (delayed choice); a
  bath-kicked ancilla is irreversible. New columns:
  `WDC_SIB`/`WDC_PHASE`/`WDC_PATH`/`WDC_PATH_EV`/`WDC_KICK`/
  `WDC_AGE`/`WDC_MERGED`; new API `weyl_desc_split`/`_path_ptr`/
  `_overlap`/`_overlap_cond`/`_dist2`/`_merges`/`_vis`/`_port` plus
  the thin `weyl_desc_path_gate` wrapper (`64d42c5`) exporting the
  four local path-ancilla ops (mint/cnot/hadamard/bath kick) to WASM;
  `weyl_setwall` wake mask `0x0F → 0x1F`; `NodeState` still
  384 B, legs 1–7 bit-identical. W31a–c certified; parity leg
  8 seals the surface.
- **M12** (`5f1b81b`, v5.1.1) — funded Schwinger vacuum breakdown:
  `schwinger_phase()` walks every link under `SCHW_ON` and, when the
  Lorentz-invariant `E_eff² = √(F²+G²) − F` exceeds `Q_EFF_MIN`
  (cell-centered `curlA` faces, `isqrt64`-only), collapses the link
  by one flux quantum and mints a C-conjugate `+q/−q` rest pair
  straddling it (`2·μ` each, `SPEC2_ON && QSIGN[0]·QSIGN[1]==−1`
  precondition, `on_shell` skip); the Q16.16 prefactor
  `(p64>>16)·(r16²>>16)` keeps the yield smooth in `E`. The
  `jRem` refund is `J_COUPLE`-gated so uncoupled refused antenna
  writes no longer bank phantom Dirac charge. W32a–d certified;
  parity leg 9 seals the surface.
- **M13** — momentum conservation + detector recoil (W33): a
  full-sector probe (`logs/probe_momentum.c`) found equal-mass
  gravity bit-exact but unequal-mass gravity leaking ~48% — root
  cause `rho_e_site` sourced raw `|ψ|²` norm, so active mass ≠
  passive mass. `rho_e` is now the relativistic energy density
  `Σ_sp √(μ_sp²·|ψ_sp|⁴ + p_Peierls²)` (gauge-invariant
  `peierls_link_mom` via `LUT_C/LUT_S`, `isqrt64`-only), making the
  heavy lump dig the ∝μ deeper well; the leak collapses to ~13%
  in the unsaturated regime (`peq` clamp at `SWS−1` masks μ when
  `G·μ·nq ≥ SWS` — the honest floor is the damped-lapse momentum
  sink). `DET_RECOIL[3]` banks the exact incident-link Peierls
  momentum every `WALL_DET` absorption zeroes — `P_mat(post) +
  DET_RECOIL == P_mat(pre)` telescopes bit-exact regardless of
  sweep order. New APIs `weyl_pmat`/`weyl_pem`/`weyl_det_recoil`;
  `grav_couple` call sites rescaled `1/μ` to preserve well depth
  (`3200→9143` at μ=0.35, `0.8→3.2` at μ=0.25). W33a–d certified;
  parity leg 5 now hashes `det_recoil(0..2)`.
- **M14** — funded local pair annihilation (W34), the inverse
  Schwinger channel: `annih_phase` runs between `det_phase` and
  `mx_substep`, selecting co-located `+q`/`−q` norm via
  `annih_hash32(s,tag,TICK)` (CHUNK_ON-parity bit-exact), applying
  the contractive `√((qHi−qLo)/qHi)` rescale, then spending the
  freed wave energy on a divergence-free transverse E loop —
  `apply_eloop` telescopes `h_em3` exactly over up to 8 rehashed
  iterations (`mag = isqrt(R/8)` per pass), with `ANNIH_SAT`
  distinguishing saturated trials from negative-dH trials (the
  earlier `if(h<0)continue` conflation was a ~79M-unit
  phantom-write leak — committed claims now equal the real
  `ΔH_em` bit-exact). Unpayable remainder refunds through
  `book_wave_dh` onto the event site + plaquette corners;
  `rhoDamp` books the √-trunc charge residue. Solvency gate
  `0 < dH ≤ dE_wave` ⇒ `resid_total == 0` bit-exact across all
  four arms and `wave_mints == 0`. New APIs `weyl_annih`,
  `weyl_annih_events`, `weyl_annih_blocked`, `weyl_annih_em`
  (`em_get(25)`); parity leg 10 seals the surface
  (`hash10 = 5763784002413311561`, legs 1–9 bit-identical).
  W34a–d certified.
- **M15** — the Creutz microcanonical thermal bath (W36), an exact
  temperature from pure integer arithmetic: each site's demon
  energy `E_d = heat·W_QUANT + waveRem` funds sign-symmetric
  transverse-E-loop proposals drawn by pure
  `schw_hash32(s,{7,8},TICK)` (log-uniform `dE`, never `xr()`,
  never local state — exact detailed balance
  `g(+dE) = g(−dE)`), accepted iff the h_em3-telescoped
  `dH` fits the signed purse `purse = heat·W_QUANT + waveRem`
  (deliberately stricter than strict_thermo's `max(waveRem,0)` —
  sites repay O(E) truncation debt before spending). `therm_phase`
  scans all `NSITES` linearly (dead-chunk sites can only reject:
  `purse == 0` ⇒ `dH = 8·dE² > 0` on vacuum), keeping decisions,
  counters and the full `(E,A,heat,waveRem)` state bit-identical
  between `CHUNK_ON = 0/1`; a `node_live()` waveRem gate stops
  `rescan_live` from folding a live demon purse into `WREMHOLD`.
  Under `mx_substep` the `THERM_ON` branch books a globally
  telescoping zero-slosh `dH_trunc` decomposition
  (`Σ dH_trunc = ΔH_em` bit-exact, differing from the default
  branch by a globally zero-sum Poynting flux — flat-linear
  regime only, `LAPSE_ON = COMPACT_U1 = 0`). Measured: heat-init
  equilibrates in ~400t (pure EM-mode init ~4000t — the
  heat→demon channel is ~10× faster than field→demon), then
  `T_demon = ⟨E_d⟩`, the log-histogram `T_slope`, and
  `T_em = H_em/(2(N−1))` lock within a few percent at both `heat = 30`
  and `heat = 120` (`T_demon/T_em` within 2%, `H_E/H_B ≈ 1`,
  demon share of `U` ≈ 1/3); the demon site law is Boltzmann —
  `f(E_d ≥ c·T·ln2) = {0.710,0.501,0.249,0.063}` vs
  `2^-c = {0.707,0.500,0.250,0.063}`, and a live `WALL_DET`
  bath-funded probe fires at the same fractions, crossing `0.50`
  at the Landauer point `E_res = T·ln2`. The same bath ages
  riding `WDC` carriers through a 4-corner `THERM_DH` ledger with
  **zero decoherence dial** (`DESC_BATH_SH = 0`): cold twin stays
  `S = 2.828`, `heat = 300` rest crosses below the Bell bound
  (`S = 1.401 < 2`) while the `kx = π/4` boosted twin survives
  (`S = 2.169`) — proper-time protection from bath temperature
  alone. New APIs `weyl_therm_on`, `weyl_therm_acc`,
  `weyl_therm_rej`, `weyl_demon_mean`, `weyl_waverem_get`
  (`em_get(26)`); parity leg 11 seals the surface
  (`hash11 = 10352933377747824700`, legs 1–10 bit-identical).
  W36a–c certified.
- **M16** — local `ℤ₂` link parity + two-body exchange
  statistics (W37): `Z2L[]` 1 B/site canonical parity plane
  (bits 0–2 = outbound `+x,+y,+z`), sealed by `node_live`
  (`EXCH_ON && Z2L[s]`); `desc_hop_phase` runs three sub-passes
  under `EXCH_ON` — Sub-pass A accrues the raw crossed-link bit
  `z2_port_get` into `WDC_Z2[i]` (path holonomy, kept out of the
  vertex anticommutator), Sub-pass B runs the
  slot-order-independent `ex_pair_parity` commutator
  (`z2_hop_parity` lower-port XOR + `dc_corr_blk` SWAP
  expectation + `dc_clean_amp_z`), Sub-pass C commits the
  traversed links into `Z2L` (diagonal-safe stepped `c3` copy)
  and `THERM_DH` ages `WDC`/`WDC_PATH` with zero dial
  (`DESC_BATH_SH = 0`). W37a–e certified: `30/30` + `3/3`
  anticommutations, HOM `P_b = 1` / Pauli `P_a = 1`, the
  `0.5`/`0.75`/singlet splits, vison + `π`-flux transmutation,
  funded-`WALL_WP` + `THERM` soak erasure to `0.5`, `CHUNK`
  bit-parity. New APIs `weyl_exch_on`, `weyl_desc_stat`,
  `weyl_z2_flip`, `weyl_z2_get`, `weyl_desc_ex_bunch`,
  `weyl_desc_ex_anti`, `weyl_desc_z2`, `weyl_exch_events`,
  `weyl_exch_z2_flips` (`em_get(27)`; `weyl_z2_hop_parity`
  native-only); `NodeState` still `384 B`. Parity leg 12 seals
  the surface (`hash12 = 18057296516656669512`, legs 1–11
  bit-identical). (`43170f0` / `967ed74`)
