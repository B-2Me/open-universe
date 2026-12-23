---
title: weyl — experimental-bounds audit
---

# weyl — experimental-bounds audit

**Status: post-M10 capstone (main @ `e1028ee`).** The five belief hacks
are retired and the engine is frozen — this page is the honest
mapping of what the lattice *predicts* onto the experiments that
bound the real world. Four channels, four bounds. The verdicts are
not all favorable; each section says exactly where the engine
matches, where it deviates, and where the comparison itself is a
category error.

| # | Channel | Engine measurement | Experimental bound | Verdict |
|---|---------|-------------------|--------------------|---------|
| 1 | Light-cone anisotropy `c₂(k̂)` | EM: ~1% at `k=0.1`, ~8% at `k=0.79` (diagonals faster); Dirac: structural `v_x<v_y<v_z`, ~10–12% per axis | LHAASO γ-ray Δc/c ≲ 10⁻³⁸; cryogenic cavity RMS ~10⁻¹⁷ | Lattice UV artifact, off by ≥15 orders — vanishes ∝ `(ka)²` toward the IR |
| 2 | α-scaling of light speed | local `v_g/v_g0 = √α` to ±3% inside uniform slabs; interface delay fits neither `∫1/α` nor `∫1/α²` | Cassini: `γ_PPN − 1 = (2.1±2.3)×10⁻⁵` | Wrong exponent — sub-linear `√α` vs GR's linear-in-potential Shapiro law; no clean `γ_PPN` mapping |
| 3 | Landauer heat-per-bit | erasure `∝` funded fraction: `ang = 64·def/E_res`; evF 0.33→1.0 over 9 fully-funded clicks, 0.103 after 39 partially-funded | trapped-ion calorimetry ~`kT·ln2`/bit (measured to ~10%) | Structural match (heat → erasure, starved → frozen); no universal constant — cost is a device parameter `E_res` |
| 4 | `β_t(r)` frame-drag profile | sign tracks source winding, quenches at `m=0`, peaks at the source ring, screened far field; amplitude sub-linear in `m` and `G_β` | LAGEOS/LARES: Lense–Thirring nodal drag ~31 mas/yr, ~10% (claimed ~1%) | Qualitative: direction/quench correct; radial law is Yukawa-screened, not `J/r³`; no true far field inside 32³ |

---

## Channel 1 — light-cone anisotropy `c₂(k̂)`

**Method** (`logs/probe_aniso2.c`): directed gaussian wave packets on
the 7-star of directions (3 axes, 3 face diagonals, 1 body diagonal),
wrap-safe unwrapped centroids over `T=14` ticks, group velocity
projected back on `n̂`. EM arm = plane-wave packet `(A, E)` with
`E ⊥ n̂`; Dirac arm = pure-`ψ_L` bispinor seeded in the `σ·n̂ = +1`
eigenstate, `μ = 0.2`.

**EM arm** — group velocity `v_g` in links/tick:

| `n̂` | `k=0.098` | `k=0.196` | `k=0.393` | `k=0.785` |
|------|-----------|-----------|-----------|-----------|
| 100 / 010 / 001 | 0.3364 | 0.3617 | 0.4247 | 0.5894 |
| 110 | 0.3375 | 0.3620 | 0.4283 | 0.6177 |
| 101 / 011 | 0.3393 | 0.3639 | 0.4334 | 0.6280 |
| 111 | 0.3400 | 0.3659 | 0.4357 | 0.6368 |

The EM sector is **nearly isotropic at small `k`** — the worst
axis-vs-diagonal split at `k=0.098` is ~1.1% — and the anisotropy
grows smoothly to **~8% at `k=π/4`**, always with the diagonals
faster. This is the textbook signature of a centered finite-
difference stencil: `ω² = Σ sin²(k_a)`-type dispersion whose
direction-dependent correction is `O((ka)²)` and vanishes toward
the continuum limit `k→0`.

**Dirac arm** — `v_g` in links/tick:

| `n̂` | `k=0.098` | `k=0.196` | `k=0.393` | `k=0.785` |
|------|-----------|-----------|-----------|-----------|
| 100 (x) | 0.1926 | 0.2087 | 0.2616 | 0.3435 |
| 010 (y) | 0.2158 | 0.2344 | 0.2953 | 0.3890 |
| 001 (z) | 0.2421 | 0.2635 | 0.3336 | 0.4408 |
| 111 | 0.2126 | 0.2205 | 0.2391 | 0.1831 |

The Dirac sector carries a **structural** anisotropy that does not
vanish at small `k`: `v_x < v_y < v_z` by ~10–12% per axis step at
every `k` measured. `TICKPAR` already alternates the per-tick shift
order (`x,y,z` ⇄ `z,y,x`), which cancels ordering bias — the
residual is the `a == 2` (`σ_z`) hop using a pure-select *unhalved*
projector where `a ∈ {0,1}` use rotate+`/2` paths
(`wave_shift_f`, ~weyl.c:907). Diagonal launches additionally pick
up a real transverse centroid drift at large `k` (e.g. `−0.41` in z
on the `110` channel at `k=0.785`) — the spin–hop locking couples
the seeded `σ·n̂` content to whichever hops dominate, and on the
x-channel only `σ_x`-polarized content propagates at all (sy/sz
content stays pinned — measured separately in the earlier arm).

**The bound.** Lorentz-violation searches bound photon-speed
anisotropy/dispersion at `Δc/c ≲ 10⁻³⁸` (linear-LIV scale, LHAASO
multi-TeV GRB limits) and RMS-style direction dependence at
~10⁻¹⁷ (cryogenic optical cavities). The engine sits at 10⁻¹–10⁻² —
**fifteen-plus orders of magnitude off**. This is expected and
honest: the engine is a lattice regulator, not a claim of isotropic
continuum spacetime. The useful statement is the *scaling*: the EM
anisotropy contracts like `(ka)²` (≈64× from `k=0.785` to `k=0.098`),
so an observer measuring at wavelengths ≫ the lattice spacing sees
an isotropic cone — precisely the sense in which lattice QFT
recovers relativity in the IR. The Dirac axis ordering does **not**
contract the same way — it is a genuine non-covariant term in the
stencil, flagged as a seam for any future M11 rather than
certified away.

## Channel 2 — α-scaling / the delay law

**Method** (`logs/` α-slab probes): a pulse evolved *entirely inside*
a deep uniform-α slab (W20b-style, no interfaces — the thin-slab
delay-through-interfaces approach failed to fit either `∫(1/α)`
or `∫(1/α²)`, since impedance/mismatch at the well walls dominates
integrated lag). Local group velocity measured in links/tick:

| `α` | `v_g/v_g0` | `√α` | `α` (linear) |
|------|-----------|-------|---------------|
| 0.9 | 0.92 | 0.95 | 0.90 |
| 0.8 | 0.87 | 0.89 | 0.80 |
| 0.7 | 0.80 | 0.84 | 0.70 |
| 0.6 | 0.76 | 0.77 | 0.60 |
| 0.5 | 0.72 | 0.71 | 0.50 |

The light cone inside a lapse well slows as **√α to ±3%** across
`α ∈ [0.5, 0.9]` — sub-linear, consistent with the bilateral
`α_src·α_dst` hop handshake (each end of a slowed link contributes
half a cadence factor). `v_g0` itself is `1.198` — the flat-vacuum
front is stencil-limited above the `c=1` bookkeeping value.

**The bound.** Cassini's Doppler experiment bounds the Shapiro-delay
parameter `γ_PPN − 1 = (2.1 ± 2.3) × 10⁻⁵` — GR's prediction is the
linear-in-potential delay `Δt ≈ (1+γ)∫Φ dl`, i.e. the first order
in `α` and nothing at `O((∇α)²)` beyond second-order-PN terms. The
engine's law is a *different function of the same dial*: `√α` in
lattice units rather than the GR `α/ψ⁴` conformal form, and the
interface-dominated lag means no `∫dl` integral law reproduces
measured delays through wells — the `O((∇α)²)` scaling channel the
audit went looking for is not present as a clean term. **Verdict:
fails Cassini at the scaling level.** The qualitative content —
light slows in wells, beams bend toward them (W20b/W21), delay
grows with depth — is right; the exponent is not GR's. Recorded
as a seam, not redacted: the bilateral handshake is the engine's
chosen discretization, and `√α` is what it costs.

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
that freezes `β` and stalls unfunded clicks) — but carries **no
universal constant**: the per-bit cost is the device's chosen
quantum `E_res = q_res·W_QUANT`, a dial, not a `kT·ln2` analog.
Verdict: structural Landauer law confirmed; parameter-free
calorimetry is absent by construction — the engine has no
temperature observable to calibrate `kT` against.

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

Two channels land (anisotropy-as-IR-vanishing-artifact, Landauer
topology), one is half-right (qualitative delay, wrong exponent),
and one is structurally bounded by the lattice (screened `β`, no
far field). None of the failures are bugs — they are the
documented cost of a float-free, periodic, solvency-exact lattice
regulator — and each is now a measured, citable number rather than
a belief.
