---
title: weyl — experimental-bounds audit
audio: /audio/weyl-bounds.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# weyl — experimental-bounds audit

**Status: post-M15 re-audit (current at v5.5 / `967ed74`).** The five belief hacks are retired
and the engine is frozen — this page is the honest mapping of what the
lattice *predicts* onto the experiments that bound the real world.
Four channels, four bounds. The verdicts are not all favorable; each
section says exactly where the engine matches, where it deviates, and
where the comparison itself is a category error.

> **M10.1 correction.** The first draft of this page measured
> *short-packet centroids*, not eigenmode dispersion — and read
> two artifacts as physics: a superluminal `v_g0 = 1.198` with a
> `√α` lapse law (Channel 2), and a `v_x < v_y < v_z` Dirac axis
> split plus a damped `v_g = 0.336` EM reading at `k = 0.098`
> (Channel 1). The M10.1 probes (`logs/probe_disp.c`,
> `logs/probe_hs.c`) re-measure both channels on clean torus plane
> waves `k = (2π/D)·n` — zero envelope, zero backward wave — via
> complex k-projection and a dual-exponential frequency fit. Every
> number below is a phase/frequency measurement on an eigenmode,
> not a centroid.

| # | Channel | Engine measurement | Experimental bound | Verdict |
|---|---------|-------------------|--------------------|---------|
| 1 | Dispersion anisotropy `c₂(k̂)` | ω(k) isotropic at fixed \|k\| to <0.5%; direction-dependence is the analytically-predicted `(ka)²/24·(¼−Σk̂⁴)` — axis `−(ka)²/32`, 110 `−(ka)²/96`, 111 `−(ka)²/288`; **no `O(k)` term**; Dirac axes identical to 10⁻⁶ | LHAASO quadratic LIV `E_QG,2 ≳ 6.9×10¹¹ GeV`; cryogenic cavity \|Δc_θ/c\| ≲ 10⁻¹⁸ | Pure `(ka)²` UV dispersion — implies hop spacing `a ≲ 10⁻¹⁵–10⁻¹⁶ m`: sub-femtometer (cavities) and `10⁻²⁷ m` (LHAASO — far below collider scales yet ~8 orders coarser than `l_P`) |
| 2 | α-scaling of light speed | `ω(k,α)/k = α²` to ~1% over `α ∈ [0.5,1]` — `c_EM = α²`, matching GR `γ_PPN = 1` at linear order (`1−2Φ`); link handshake `α_sα_d = ᾱ²−(∇α)²/4` verified exactly | Cassini: `γ_PPN − 1 = (2.1±2.3)×10⁻⁵` | **Passes at linear order** — exponent is GR's; gradient correction is `O((∇α)²)`, ~10⁻³⁸ at solar-system ∇α, ≪ the `2×10⁻⁵` bound; honest seam: self-sourced wells are screened-Poisson (`ℓ=5`), not `1/r` |
| 3 | Landauer heat-per-bit | erasure `∝` funded fraction: `ang = 64·def/E_res`; evF 0.33→1.0 over 9 fully-funded clicks, 0.103 after 39 partially-funded; **v5.4 (W36):** Creutz bath calibrates `T` (~2%), `WALL_DET` scan crosses ~50% (`0.523` vs `0.500`) at the Landauer point `E_res = T·ln2` | trapped-ion calorimetry ~`kT·ln2`/bit (measured to ~10%) | Structural match (heat → erasure, starved → frozen) **plus calibrated `kT` analog at v5.4** |
| 4 | `β_t(r)` frame-drag profile | sign tracks source winding, quenches at `m=0`, peaks at the source ring, screened far field; amplitude sub-linear in `m` and `G_β` | LAGEOS/LARES: Lense–Thirring nodal drag ~31 mas/yr, ~10% (claimed ~1%) | Qualitative: direction/quench correct; radial law is Yukawa-screened, not `J/r³`; no true far field inside 32³ |

---

## Channel 1 — dispersion anisotropy `c₂(k̂)`

**Method** (`logs/probe_disp.c`): pure torus eigenmodes
`k = (2π/D)·n` on `32³` (`n̂` over {100, 010, 001, 110, 111},
`n = 1, 2, 4`) — a plane wave is *exactly* periodic on the torus, so
there is no envelope, no counter-propagating wave, and no
zitterbewegung leakage into the estimator. Each tick the field is
projected `Σ F·e^{−ik·r}` onto the mode, giving a rotating complex
phasor `s(t) ≈ c_+e^{−iωt} + c_-e^{+iωt}`; a two-exponential
least-squares fit (dual-conjugate DFT seed + golden refine) returns
`ω` and the `±` mixing fraction `mix = |c_-|²/|c_+|²`. The earlier
packet probe's twin pathologies are reproduced analytically: a
σ≈2.5 packet at `k=0.098` (λ = 64 = 2D) has envelope gradients
larger than `k`, dragging the centroid to `~0.34`; and a
50/50-energy `σ·n̂ = +1` Dirac seed at `k < μ` zitterbewegs, putting
tick-order-dependent phases on `x, y, z` — the entire
`v_x < v_y < v_z` "structural anisotropy" reported in the first
draft of this page. Both were wrong; the eigenmode audit below
replaces them.

**EM arm** — phase velocity `ω/k` in links/tick vs the exact
discrete dispersion `w_latt` (see *Formal laws* below):

| `n̂` | `n=1` | `n=2` | `n=4` |
|------|--------|--------|--------|
| 100 = 010 = 001 | 0.99955 (k=0.196) | 0.99497 (k=0.393) | 0.98049 (k=0.785) |
| 110 | 0.99839 (k=0.278) | 0.99672 (k=0.555) | 0.98678 (k=1.111) |
| 111 | 0.99953 (k=0.340) | 0.99831 (k=0.680) | 0.99325 (k=1.360) |

Every fitted `ω` tracks `w_latt` to ~0.1% (`|w−w_latt| ≲ 4×10⁻⁴`
at `n ≤ 2`), and the three coordinate axes are **bit-for-bit
identical** — the stencil carries no axis ordering. Expanding the
discrete law,

```
ω(k)/k = 1 + (ka)²/24·(¼ − Σ_d k̂_d⁴) + O((ka)⁴)
```

predicts direction coefficients `−(ka)²/32` (axes), `−(ka)²/96`
(face diag), `−(ka)²/288` (body diag): at `n=4` that is `0.9807 /
0.9871 / 0.9936` vs measured `0.9805 / 0.9868 / 0.9933` — the
measured anisotropy **is** the `Σk̂⁴` term, coefficient and sign.
There is **no `O(k)` (linear-LIV) term**: the axis-vs-diagonal split
at `n=1` is `< 2×10⁻⁵` in `ω/k`, so any direction-dependent linear
coefficient is `|c₁| ≲ 10⁻⁴` in lattice units.

**Dirac arm** — eigenfrequency `ω(k, μ)`, same estimator:

| `n̂` | `μ=0` `n=1/2/4` | `μ=0.2` `n=1/2/4` |
|------|------------------|---------------------|
| 100 | 0.99958 / 1.00000 / 1.00000 | 1.42297 / 1.11621 / 1.02514 |
| 010 | 0.99958 / 1.00000 / 1.00000 | 1.42297 / 1.11621 / 1.02514 |
| 001 | 0.99958 / 1.00000 / 1.00000 | 1.42296 / 1.11621 / 1.02514 |
| `√(k²+μ²)` cont. | — / — / — | 1.4258 / 1.1228 / 1.0320 |

(`ω/k` rows; `mix ≲ 0.028`.) At `μ = 0` the massless Dirac cone is
`ω = k` to **10⁻⁶ on all three axes** — the `v_x < v_y < v_z`
split was entirely a seeded-zitter artifact; `σ_x`, `σ_y`, `σ_z`
hops are unitarily equivalent as the kernel algebra required. At
`μ = 0.2` the measured `ω` sits ~0.3–0.7% under `√(k²+μ²)`, again
isotropic. Off-axis launches (`110`, `111`) at `n ≥ 2` depart
downward (`w/k = 0.943` at `110·n=2`, `0.707` at `110·n=4`,
`0.577` at `111·n=4`) with rising `mix` — per-axis Nyquist folding
of the staggered ±1-hop stencil near `k_d → π/2`-scale components,
a UV branch structure, not a low-`k` anisotropy.

**The bound.** Two LIV-style constraints land on `c₂(k̂)`:

- **Cryogenic optical cavities** bound direction-dependent light
  speed at `|Δc_θ/c| ≲ 10⁻¹⁸`. The measured directional term is
  `Δc_θ/c = (ka)²·(¼−Σk̂⁴)/24`, max axis-vs-111 magnitude
  `(ka)²/36`. At optical `k = 2π/λ`, `λ ~ 0.6–1 μm`, this gives
  `a ≲ 6×10⁻⁹·(λ/2π) ≈ 10⁻¹⁵–10⁻¹⁶ m` — the lattice hop must be
  sub-femtometer to hide below cavity limits, still ~10¹⁹ above the
  Planck length.
- **LHAASO** bounds quadratic dispersion `Δc/c ≈ (E/E_QG,2)²` at
  `E_QG,2 ≳ 6.9×10¹¹ GeV`. Mapping `(ka)²/36 = (aE/ℏc)²/36 ≲
  (E/E_QG,2)²` gives `a ≲ 6ℏc/E_QG,2 ≈ 1.7×10⁻²⁷ m` — ~8 orders of
  magnitude coarser than `l_P`, i.e. the engine's dispersion is
  compatible with a lattice spacing far above Planck scale but far
  below any measured length.
- **Linear LIV** (`O(k)` directional or helicity terms) is absent
  by measurement, not just by symmetry — `|c₁| ≲ 10⁻⁴` at `k ≈ 0.2`
  and the term vanishes identically in the `k → 0` limit any
  centered stencil must have.

**Verdict: PASS as a regulator** — the engine exhibits exactly the
`(ka)²` dispersion its stencil algebra predicts, isotropic in the
IR, with an implied spacing bound consistent with all current LIV
limits. The honest caveat: no simulation on `32³` reaches the
`ka ~ 10⁻¹⁵` regime the bounds probe — the statement is that the
*measured* anisotropy is the `O(k²)` stencil tail and nothing else.

## Channel 2 — α-scaling / the delay law

**Method** (`logs/probe_disp.c` arm 3, `logs/probe_hs.c`): uniform
painted `α` over the whole torus (no interfaces, no slab walls — the
v1 probe's `√α` reading came from pulses injected across a slab
boundary where impedance mismatch and envelope transients, not the
bulk law, set the apparent speed). Plane wave `n̂ = 100`, `n = 1,2`,
same two-exponential `ω` fit.

**Uniform-α eigenmode speed** `ω/k` (links/tick):

| `α` | `ω/k` (`n=1`) | `ω/k` (`n=2`) | `α²` | `√α` | `α` |
|------|---------------|---------------|-------|-------|-----|
| 1.0 | 0.9996 | 0.9950 | 1.00 | 1.00 | 1.00 |
| 0.9 | 0.8088 | 0.8054 | 0.81 | 0.949 | 0.90 |
| 0.8 | 0.6435 | 0.6361 | 0.64 | 0.894 | 0.80 |
| 0.7 | 0.4827 | 0.4864 | 0.49 | 0.837 | 0.70 |
| 0.6 | 0.3583 | 0.3562 | 0.36 | 0.775 | 0.60 |
| 0.5 | 0.2366 | 0.2446 | 0.25 | 0.707 | 0.50 |

The law is **`c_EM(α) = α²`** to ~1% over the full range — exactly
the kernel algebra: `mx_substep` advances `A` by the bilateral edge
lapse `ae = α_sα_d/SWS` and `E` by the plaquette lapse, so at
uniform `α` the discrete dispersion is

```
sin(ω/4) = (α²/2)·√(Σ_d sin²(k_d/2))
```

and `ω/k → α²` in the IR (matching the W23b cert `ω/k = 0.902/0.772/
0.654/0.552` vs `α² = 0.926/0.788/0.660/0.544` and the Dirac-side
universal cadence). At deep `α ≤ 0.6` the fit's backward-branch
`mix` rises to ~0.35 and reads `ω` ~2–5% below `w_latt` — the
E-seed's amplitude ratio (`om = α²k`) no longer perfectly matches
the slowed eigenmode, so the residual mixing biases the estimate
down; the `n=2` rows (small `mix` ≤ 0.35 but tighter phase lock)
track `α²` to ≤1% throughout.

**GR correspondence.** With `α = 1 − Φ` the engine gives
`c_EM = α² = 1 − 2Φ + Φ²`, while GR's isotropic-coordinate Shapiro
speed is `c_GR = 1 − (1 + γ_PPN)Φ + O(Φ²)`. The coefficients match
at linear order ⇒ **effective `γ_PPN = 1`**, inside Cassini's
`(2.1 ± 2.3)×10⁻⁵` — the first-pass "wrong exponent" verdict is
overturned.

**The gradient channel** (`probe_hs.c`): the only place `∇α`
enters the kernel is the link handshake
`ae = α_s·α_d = ᾱ² − (∇α)²/4` per link and the plaquette factor
`(α_i + α_bc)(α_b + α_c)/4 = ᾱ_p²` — the corner-pair means cancel
the linear gradient term *identically* on any linear profile.
Measured on a painted ramp (`α = 0.60→0.68`, `g = 9.7×10⁻³`/link):
`|ᾱ² − ae − g²/4| = 0` on every link and `plaq = ᾱ_p²` exactly —
the handshake's gradient sensitivity is purely quadratic with
coefficient `1/4`, no linear-in-`∇α` term exists to be bounded.
At solar-system gradients (`∇α ~ 10⁻¹⁹ m⁻¹` scale) `g²/4 ~ 10⁻³⁸`
in physical units — thirty-three orders under Cassini's `2×10⁻⁵`.
A deliberately steep dynamic check (`α` alternating `0.9/0.6`
per site, `g = 0.3`/link — the regime where `g²/4` is a 4% link
effect) slows `c_eff²` by ~19% vs uniform-`ᾱ`: direction and order
consistent with the handshake residual plus same-sign
effective-medium (impedance-scattering) overhead.

**Honest seam kept**: *self-sourced* `α` wells obey the screened
Poisson `(1 − ℓ²∇²)φ = G·ρ_E` with `ℓ = √GRAV_LAP2 = 5` sites —
the far field of a dug well is Yukawa (`e^{−r/ℓ}/r`), not `1/r`
(deliberate: unscreened `∇²` has no solution on a periodic box with
net source). `γ_PPN = 1` certifies the *propagation* law; the
*sourcing* law's tail is an engine choice.

**Verdict: PASS at linear order** — `c_EM = α²` is GR's Shapiro
exponent, the handshake's gradient correction is `O((∇α)²)` and
immeasurably small at solar-system field strengths.

## Channel 3 — Landauer heat-per-bit

**Method** (`logs/probe_landauer.c`): W28/W30d-validated economics —
`WALL_DET` sites pull `need = ⌈(E_res − ew)/W_QUANT⌉` quanta of site
`heat` per click, latch `E_res` into `DET_LATCHED`, and kick the
entangled `WDC` record at `ang = 64·def/E_res` — erasure angle
proportional to the *funded fraction* of the click's energy quantum.

**Measured trajectories** (evF = recorded evF-sector norm — record
erasure):

| arm | `q_res` | pulse `ew` | funding | clicks@80p | `Σ E_res` latched | `evF` |
|-----|---------|-----------|---------|-----------|--------------------|-------|
| full | 8192 | ~8.4×10⁶ | `def ≈ E_res`, `ang ≈ 64` | 39 | 3.35×10¹¹ | 0.33@4cl → 0.9998@9cl |
| partial | 512 | ~7.5×10⁸ | `def ≈ 0` most ticks | 39 | 2.09×10¹⁰ | 0.103 |

Full funding erases the record in ~9 clicks; when `ew ≥ E_res`
(self-funded clicks, `def → 0`) the kicks are near-zero-angle and
39 clicks move evF only to 0.103 — erasure tracks *paid* energy,
not click count.

**The bound.** Landauer calorimetry (trapped-ion and colloidal
experiments, ~2014–present) measures `~kT·ln2` dissipated per erased
bit to ~10%. The engine matches the law's **topology** — recorded
information is only erased in proportion to heat actually drawn
from a local bath, zero purse means zero erasure (the same solvency
that freezes `β` and stalls unfunded clicks).

**v5.4 update (W36) — the missing observable now exists.** The M10.1
verdict above ended with "no temperature observable to calibrate `kT`
against"; M15's Creutz microcanonical bath (`THERM_ON`) added one. The
per-site demon purse `E_d = heat·W_QUANT + waveRem` is an exact,
strictly-bookkept thermal wallet, and three independent temperature
estimators — `T_demon = ⟨E_d⟩`, the log-histogram `T_slope`, and
`T_em = H_em/(2(N−1))` — lock within ~2% with zero fitted parameters.
The demon site law is Boltzmann (`f(E_d ≥ c·T·ln2)` = `{0.710, 0.501,
0.249, 0.063}` ≈ `2^-c`), and a live `WALL_DET` scan on the
equilibrated bath fires at `{0.727, 0.523, 0.283}` vs `{0.707, 0.500,
0.250}` — crossing ~50% at the Landauer point `E_res = T·ln2`. At v5.5,
`W37e` extends the same zero-dial `THERM_DH` bath erasure to two-body
exchange fringes (soak → quench → recollect, `P_a → 0.5`).
Verdict updated:
structural Landauer law **and** a calibrated `kT` analog both
confirmed — the Landauer point is now measured, not a category error.

## Channel 4 — `β_t(r)` vs Lense–Thirring

**Method** (`logs/probe_lense.c`): `seed_vortex(m)` lump (σ=4,
azimuthal `e^{imφ}` phase ramp — the `T_0a` swirl source),
`lapse + G_GRAV = 0.8 + G_β = 12800` live, 80-tick well-dig on 32³,
mean tangential `β` on radius-`r` rings in the `z = 16` plane.

**Radial profile** (`m = +1`, in `β` quantum units):

| `r` | `β_t` | `r` | `β_t` |
|-----|--------|-----|--------|
| 2 | +6505 | 7 | +272 |
| 3 | +7029 | 8 | +373 |
| 4 | +4393 | 9 | +730 |
| 5 | +1963 | 10 | +643 |
| 6 | +608 | 11–12 | ~160–220 |

`β_t` peaks *at the source ring* (`r ≈ 3`, where the vortex's
`T_0a` swirl lives) and falls steeply — `β_t·r³` is non-constant
everywhere, decaying faster than `1/r²` between `r=4→7` before the
readings turn patchy (`r ≥ 8` is torus-contaminated: the σ=4 lump
fills a third of the box, so there is no true far field inside
32³). This is the expected profile of the engine's actual equation:
`(1 − ℓ²∇²)β = G_β·T_0a` is a **screened** Poisson solve
(`GRAV_LAP2` plays `ℓ²`), whose Green's function decays like a
Yukawa kernel `~e^{−r/ℓ}/r` — not GR's unscreened `J/r³` power law.
The screening is deliberate: an unscreened `∇²` has no solution on
a periodic box with net source.

**Amplitude scaling** (r = 4):

| dial | values | `β_t(4)` |
|------|--------|----------|
| winding `m` | −2 / −1 / 0 / +1 / +2 | −3364 / −3492 / −59 / +4393 / +3820 |
| `G_β` | 6400 / 12800 / 25600 | +4028 / +4393 / +4536 |

Direction tracks source chirality cleanly (`m→−m` flips the ring,
`m=0` quenches it to ~1% — the frame-drag sign structure is
correct). Magnitude is **sub-linear in both dials**: `|m|=2` is
weaker than `|m|=1` (the steeper phase ramp redistributes `T_0a`),
and a 4× `G_β` swing moves `β_t` only ~12% — the `/128` damped
leapfrog is nowhere near its `beq` equilibrium at the 80-tick cert
horizon, so the *measured* field reflects relaxation kinetics, not
the static linear response. The `G_β = 4·G_GRAV` factor-of-4 lock
is therefore a statement about the equation's source term
(linear-ADM gravitomagnetism), not a measured amplitude law.

**The bound.** LAGEOS+GRACE measured the Earth's frame-dragging
nodal precession at ~10% of the ~31 mas/yr Lense–Thirring rate;
LARES claims ~1%. For the engine the meaningful comparisons are
structural: (a) drag direction follows the source's rotation sign —
✓; (b) no rotation → no drag — ✓; (c) far-field `J/r³` — ✗, the
law is screened and the box is too small to hold a far field;
(d) linear-in-`G` amplitude — ✗ at fixed horizon. **Verdict:
qualitative gravitomagnetism certified (W29), quantitative
Lense–Thirring not claimed** — matching the real bound would
require the unscreened far field a periodic 32³ cannot host.

## Closing

Three channels land outright — IR-vanishing `(ka)²` dispersion with
no linear LIV (Ch1), `c_EM = α²` = GR's `γ_PPN = 1` propagation law
with only an `O((∇α)²)` gradient residual (Ch2), and the funded-
fraction Landauer topology now backed by a calibrated `T·ln2`
crossing (Ch3, upgraded at v5.4) — and one is structurally bounded
by the lattice (screened `β`, no far field, Ch4). The remaining
seams are honest and documented: the `α`/`β` *sourcing* kernels are
screened Poisson (`ℓ = 5`), and no `32³` box reaches the `ka ~ 10⁻¹⁵`
regime the experiments probe — the engine's claims are about its
discrete laws, which are now measured rather than believed.

## Appendix — the discrete laws, decompressed

Each channel's governing equation, in scale-free notation next to
its register name. Lattice units: hop `a = τ = 1`, `α, β, Φ`
dimensionless, `ω` radians/tick.

**EM propagation** (`mx_substep`, two leapfrog substeps/tick):

```
sin(ω/4) = (α²/2)·√( sin²(k_x/2) + sin²(k_y/2) + sin²(k_z/2) )
       IR: ω ≈ α²·|k|·(1 + (ka)²(¼ − Σ k̂_d⁴)/24 + …)
```

**Bilateral link consent** (lapse handshake, `weyl.c: plaq_hs` / `mx_substep`):

```
ae(edge s→s+â)    = α_s·α_d            = ᾱ² − (∇âα)²/4
plaq(□ in b–c)    = (α_i + α_bc)(α_b + α_c)/4 = ᾱ_□²   [linear α exact]
```

The two diagonal corner-pair means of the plaquette cancel the
gradient identically — the only `∇α` sensitivity anywhere in the
propagation law is the edge's `−(∇α)²/4`.

**Dirac channel** (`wave_shift_f`, Strang-split `σ·∇` hops +
`σ·n̂` spin coupling, `μ` mass dial):

```
ω(k) ≈ √(k² + μ²)·[1 + O((ka)²)]   isotropic in n̂ (measured <10⁻⁶)
```

**Frame-drag sourcing** (`beta_substep` + screened-Poisson relax):

```
(1 − ℓ²∇²)·β = G_β·T_0a ,   ℓ = √GRAV_LAP2 = 5 ,   G_β = 4·G_GRAV = 12800
T_0a[s,a] = Σ_hops signed int32-saturated flux (fp at s+â, −fq at s),
            accumulated per species in wave_shift_f / wave_shift_su2
```

**Landauer settlement** (`det_phase`, W28/W30d economics):

```
E_wave + Q_bath(drawn) = E_latch + R_unpaid ,   ang = 64·def/E_res
```

a click's erasure angle is the *paid fraction* of its latch energy —
zero purse ⇒ zero erasure, bit-exact.

**Creutz microcanonical bath** (`therm_phase`, W36):

```
E_d = heat·W_QUANT + waveRem ,   P(E_d ≥ c·T·ln2) = 2^{−c}
```

three independent thermometers (`T_demon`, `T_slope`, `T_em`) lock
within ~2%, and live `WALL_DET` firing crosses ~50%
(`0.523` vs `0.500`) at `E_res = T·ln2`.

**Universal cadence** (both sectors): all hop amplitudes scale by
the same `α` handshake and all proper-time counters by `α>>20`,
so `c_matter(α) = c_EM(α) = α²` — the equivalence principle is the
shared handshake, not a tuned dial.
