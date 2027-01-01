---
title: "Dirac's Zig-Zag — the Two-Halves Bridge"
audio: /audio/dirac-zigzag.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Dirac's Zig-Zag — the Two-Halves Bridge

*Video transcript (YouTube qeOB9PU12Zk, Brian Greene lecture) — spin
from Stern–Gerlach through Dirac's square root to Penrose's zig-zag,
twistors, and chirality. Source archived at
[/library/raw-qeOB9PU12Zk.txt](/library/raw-qeOB9PU12Zk.txt).
Companion to [/refs/electron-spin](/refs/electron-spin).*

::: info Engine era
Primary audit target: `bravais3` (v3.0.0, `8 × int16`); a `weyl`
v5.4 bridge section below covers where that stencil lives now —
Q1.20 `int32` on a cubic lattice with `U(1)` Peierls holonomy and a
dynamical Higgs.
:::

**Status: REVISED after external review.** The first draft of this
page claimed `bondTab`'s C⁴ pair spinor was the substrate's Dirac
"array of four values" and proposed demoting it from Paper III's
axiomatic floor. **Review killed that claim** — the identification
fails on representation theory, and `bondTab` was never demotable
anyway (Paper II's factorizability wall is *why* it exists). What
survives — and what the review located — is that the substrate's
genuine single-particle `C² ⊕ C²` bispinor already lives in the
rel-link-14 gauged wave sector, and the zig-zag cert is real and
buildable there. The prototype below has been run; numbers are
measured.

**Status update (`bravais3` v3.0.0):** the build this page
described as the porting path has since shipped — the `8 × int16`
A2 cubic Dirac kernel carries coherent zig-zag mixing natively,
`localTime ∝ |⟨τ_x⟩ + i⟨τ_y⟩|` (proper time off coherent overlap,
not the work odometer) lands exact discrete `1/γ = 0.9569`, and
the sealed `W_QUANT = 2^20` wave↔matter↔gauge ledger holds
residual zero. See [Bravais3 Findings](/bravais3-findings) and
[Dirac's Belt](/belt3-demo).

## Post-mortem: the failed identification

`bondTab` `psi` is `C²_A ⊗ C²_B` — a **two-particle** Hilbert space.
Under a simultaneous rotation `g ∈ 2O` it transforms as
`U₆(g) ⊗ U₆(g)`, so the central `2π` element `−e` acts as
`(−I₂) ⊗ (−I₂) = +I₄`: every state in `bondTab` is `2π`-periodic —
a **boson** (`Γ₆ ⊗ Γ₆ = Γ₁ ⊕ Γ₄`, spin-0 ⊕ spin-1). A Dirac electron
transforms as `Γ₆ ⊕ Γ₆` — `−I₄` under `2π`, `4π`-periodic fermion.
Matching `2×2 = 2+2 = 4` was numerology.

Consequences, stated plainly:

- The singlet `|Ψ⁻⟩` is a spin-0 scalar (findings Cell B verified
  this to `2.5e-14`) — it is the *two-particle* way of writing
  "one thing," not a one-particle four-component object.
- `√SWAP`/`swap_contact` is isotropic `σ·σ` exchange — diagonal on
  the singlet (−1) and triplet (+1) sectors. It never mixes two
  spin-½ blocks, so it is **not** the Weyl mass operator.
- `bondTab` **stays on Paper III's floor.** Paper II §2.5/§3.2
  proved per-site registers factorize (S ≤ 2); a two-particle
  entangled state cannot be hosted in any per-site `NodeState`
  field. The floor was never attackable from this direction.

## The correct object: the rel-link-14 parity bispinor

`script/rellink/rel-link-14.mjs` promotes each site's wave to

    Psi_x = (psi_g, psi_u) ∈ C² ⊕ C²   — a real-8 bispinor per site

with edge hops `U₆(g_c) ⊗ I₂` on vacuum links and `U₆(g_c) ⊗ τ_x`
on defect cuts. The `τ_x` term is literally the chiral-basis Dirac
mass matrix `γ⁰` — off-diagonal mixing of two `C²` blocks. This is
the single-particle object the synthesis needed, and it was already
instrumented (Cell B: Z₂ seam flux; Cell C: parity-resolved R/T).

## The measured prototype: 1D checkerboard

`script/rellink/dirac-checkerboard.mjs` — sites carry `(L,R) ∈ C²`;
per tick, coin `M(μ) = exp(−iμτ_x)` (the defect operator as uniform
mixing), then `L` hops `x−1`, `R` hops `x+1` at `v=1`. Dispersion
is exact: `cos ω = cos μ cos k`, continuum `ω = ±√(k² + μ²)` —
**mass = mixing rate**, with no `mass` register anywhere.

| test | measured | predicted | verdict |
|---|---|---|---|
| v_g(k,μ) packet drift, 12 points | e.g. `0.9678` at (0.1, 0.4) | `cos μ sin k / sin ω = 0.9684` | PASS (~2–5%) |
| rest-frame clock, FFT of `n_L/n` | `0.1990` / `0.5969` | `2μ` = `0.2000` / `0.6000` | PASS (bin-res.) |
| incoherent control (`p=sin²μ` flips) | `⟨x²⟩/t` ≈ const (7–10) | diffusion | PASS — coherent phase is the carrier |
| coherent spread, same μ | `σ/t` ≈ `0.25` const | ballistic | PASS |
| emergent light cone | `max\|v_g\|` = `cos μ` to 4 decimals | `cos μ` | PASS |

Two physical notes the run surfaced:

- A localized pure-`L` packet shows steady subluminal ballistic
  drift (`v̄(k) = −v_g(k)²`, even in `k`, so the `±k` tails don't
  cancel — pure-`L` carries nonzero initial momentum; measured 57
  sites/600 ticks at `μ=0.1` ≈ `−⟨k²⟩/μ²`). A zero-drift packet
  requires a balanced `L/R` superposition like `(1,1)/√2`.
- The `k=0` uniform state is the exact rest frame:
  `n_L/n = cos²(μt)` identically — the electron's clock built from
  two `v=1` halves exchanging, Penrose's sentence made literal.

## The measured 3D version: FCC Weyl walk

`script/rellink/dirac-fcc.mjs` — the genuine `τ_z ⊗ (n̂·σ)` Weyl hop
on the 12-edge FCC stencil. Per-site `Ψ_x = (ψ_L, ψ_R) ∈ C² ⊕ C²`;
each tick applies the `τ_x` mass coin, then **six sequential edge-axis
substeps** `a = 0..5` over the axes `ê_a` (the 12 edges paired into
axes): `L` hops `±ê_a` under projectors `P_± = (1 ± n̂_a·σ)/2`, `R`
hops the *opposite* directions under the *same* projectors — flip the
hop sign **or** the projector sign between blocks, not both. Bloch
symbol `S_a(k) = exp(−i(k·ê_a) τ_z ⊗ n̂_a·σ)` — first-order
split-step, no leapfrog. Small-k generator: isotropic Dirac,
`ω ≈ √((2√2|k|)² + μ²)`, bare cone speed `2√2` per tick.

| test | measured | predicted | verdict |
|---|---|---|---|
| BZ node census (81³ mesh + refinement) | 750 exact `W=±I` points → **112 distinct** mod reciprocal lattice | nodes at ω=0 and ω=π | PASS — spectrum is BCC-periodic (primitive BZ volume `4π³`, so the cube holds **2** primitive BZs) |
| Nielsen–Ninomiya cert, `χ = sgn det(v_ij)` per node | **56 χ=+1, 56 χ=−1 → total = 0** | total = 0 | **PASS** |
| dispersion vs `√(8k²+μ²)`, 3 directions | `0.171` vs `0.173` (k=0.05, μ=0.1); <1% anisotropy | Dirac law | PASS (1–4% small-k) |
| delta-seeded front expansion | `2.79` (μ=0.3) – `2.91` (μ=0.1) sites/tick | cone `2√2` = `2.828` | PASS (~3%; the 6-substep geometric reach is `√20 ≈ 4.47`/tick and delta seeds excite high-k wraparound modes — the small-k cone is not a hard ceiling) |
| rest clock FFT | `0.6074` | `2μ` = `0.6000` | PASS (bin-res.) |
| **helicity locking** | `b̂_L·k̂ = −0.998`, `b̂_R·k̂ = +0.996` | `∓1` per block, all directions | **PASS — real chirality** |

The headline: `g`/`u` is no longer a parity label. The `L`/`R` blocks
carry *opposite-handed* Weyl structure — the SU(2) rotation axis locks
antiparallel (L) and parallel (R) to momentum — and the chirality is
dynamical, not authored. Nielsen–Ninomiya arrived as predicted, and in
force: **112 Weyl species per primitive BZ**, balanced 56/56.

The 112 splits exactly: **112 = 4 × 28**. The factor of 4 is FCC
sublattice doubling — `W(k)` is invariant under each `(π,0,0)`-type
shift (4 of 6 edge phases `θ_a` pick up `π`, contributing `(−1)⁴=+1`;
verified to `1e-16`), so every node comes in a quartet. The 28 per
quartet-orbit is Floquet quasienergy wraparound: at bare cone speed
`2√2` per tick the SU(2) phase winds past `π` many times across an
octant, hitting `±I` at generic momenta. The `(t,t,t)` diagonal node
has a closed form — the trace hits `−1` at `cos(2t) = 1/3`, the
tetrahedral angle `t = π − arccos(1/3)/2 = 0.80408672π` (matches the
refined census point to 9 decimals).

## The map, revised

| Greene/Penrose object | substrate object | status |
|---|---|---|
| Dirac 4-spinor `= C²_L ⊕ C²_R` | rel-link-14 `Psi_x = (psi_g, psi_u)` per site | **structural** |
| `γ⁰` mass mixing | `τ_x` on defect cuts | **measured** (rel-link-14) |
| massless halves at `v=c` | `L→x−1`, `R→x+1` at `v=1` always | **measured** (checkerboard) |
| mass = coupling flipping zig→zag | `μ` mixing rate → gap `2μ`, cone cap `cos μ` | **measured** (checkerboard) |
| electron's stately progress = flicker avg | `v_g = cos μ sin k/sin ω < 1` | **measured** (checkerboard) |
| electron's clock = its zigzag | `n_L/n = cos²(μt)`, freq `2μ` | **measured** (checkerboard) |
| L/R Weyl chirality | `τ_z ⊗ (n̂·σ)` FCC hop, `b̂·k̂ = ∓1` | **measured** (dirac-fcc) |
| species doubling | 112 Weyl nodes, 56+56 balance | **measured** (dirac-fcc) |
| `bondTab` C⁴ = Dirac 4-array | `C²_A ⊗ C²_B`, bosonic `Γ₁⊕Γ₄` | **FAILED** — post-mortem above |
| bondTab demoted from floor | Paper II wall: per-site S ≤ 2 | **withdrawn** |

## Sparse binary defects: the first demotion of μ (`dirac-defect-mass.mjs`)

μ=0 Weyl walk + sparse binary Z₂ site defects — density ρ_d of sites
get a full `−iτ_x` kick per tick (the μ=π/2 limit of the mass coin,
`det=+1`, zero continuous parameters) — measured against bare `τ_x`
(`det=−1`, pins an ω=0 mode) as the built-in control arm. Question:
does binary defect density open a real Dirac gap `m_eff(ρ_d)`, or
merely dephase/localize?

| cell | test | measured | verdict |
|---|---|---|---|
| A | one defect per `L³` supercell, exact Bloch eigenphases over folded BZ (both ω=0 and π sectors) | min edge-gap = **0.0000** at every ρ, both defect types; L=2 shows a flat impurity band at ω=π/2 | **No gap** — a periodic defect rearranges Weyl nodes, never gaps them (nodes only gap pairwise) |
| B | quenched disordered bath, uniform k=0 pure-L seed, FFT of `n_L(t)` | coherent peak at **ω = πρ_d** — ρ=0.02→0.0628 (pred 0.062), 0.05→0.141–0.157 (pred 0.157), 0.10→0.299 (pred 0.311); ρ=0.20 peak present at 0.644 but out-powered by the equilibration envelope | **m_eff = (π/2)·ρ_d exactly** — binary kicks accumulate Poisson-additively (`π/2·ρ`, *not* `asin ρ`), and the bath realizes a genuine effective-medium mass term |
| B-ctrl | bare `τ_x` bath, same realizations | rings at frequencies that do **not** collapse onto the πρ_d law (0.157, 0.267, 0.377 for ρ=0.02/0.05/0.10) | control confirms the law is specific to the SU(2) defect |
| C | packet shell/core profile through the bath, pre-wrap window (D=64) | bath retains P_core ≈ 0.10 at t=13 (all uniform-μ rows ≤0.04) with core L/R → 0.5; σ_x suppressed to ~60% of clean — but uniform μ=π/2 does **not** reproduce the profile (core evacuates like μ=0, coreL bangs 1↔0) | bath **traps** — disorder physics beyond a clean mass term; not uniform subluminal-ballistic transport |
| D | Z₂ **sign** gauge on links (the actual bravais vison field; scalar −1 commutes through projectors) | n_L flat at 1.000 — sign flips cannot mix chirality | predicted negative control **confirmed** |

One measured falsification worth recording: a **chirality flip on a
single link is non-unitary in the vertex formulation** — `M₊†M₋ =
iτ_x ≠ I` breaks the `P/Pm` completeness cancellation, norm explodes
×1.1/tick. Link-resident mass defects need edge-state scattering;
the scalar Z₂ link gauge is unitary but chirality-blind.

Why Cell A stayed gapless is rank deficiency, not unpaired nodes:
every node already carries an `L`/`R` Dirac pair (uniform `−iτ_x`
gaps all 112 at once), but folding the 4-fold `(π,0,0)`-degenerate
Γ quartet onto supercell `k=0` leaves a dark subspace
(`Ψ(site 0) = 0`) that never touches the defect — and at `L=2`,
`x+e_a ≡ x−e_a (mod 2)` collapses all 6 substeps to identity at Γ,
pinning 12 bulk states at `ω=0`. Cell B's clock and Cell C's
trapping are likewise one object: the dilute-defect `T`-matrix
`T = Δ(I−g₀Δ)⁻¹` (with `g₀ ≈ −0.24` the 3D return amplitude) has
imaginary part `≈ (π/2)ρ_d` = the measured `m_eff`, and a nonzero
real part = an intrinsic dephasing rate ∝ `ρ_d` — which is why the
equilibration envelope buries the clock at `ρ=0.20` and the core
traps and mixes to `L/R → 0.5`.

The verdict refines the open item: a binary defect bath *does*
demote μ in the effective-medium sense — `m_eff` falls out of ρ_d
with a clean linear law and no authored parameter — but it is mass
as a **medium** (coherent rest-frame clock + trapping residue), not
mass as a **gap** (no band opens; packets trap rather than fly
subluminally). A coherent gap still needs either a uniform
coupling mechanism or pairwise node annihilation.

## The discrete 1/γ clock + integer coherence floor (`dirac-clock-int.mjs`)

| cell | test | measured | verdict |
|---|---|---|---|
| A1 | `\|⟨τ_x⟩+i⟨τ_y⟩\|` on 1D eigenpackets vs `sin μ/sin ω`, μ∈{0.1,0.3,0.6}, k∈{0.05..0.6} | worst deviation **2.7e-2**; `\|coh\|` tracks `√(1−v_g²)` point-for-point (e.g. v=0.947→0.322 vs 0.322) | **PASS — exact discrete Lorentz identity**: proper time `Δτ/Δt = 1/γ` on a 1-hop/tick lattice, no continuum limit taken |
| A2 | same on 3D FCC `W4` eigenpackets (eigenvectors extracted via `(W−e^{+iω})` projection of the Hermitian eigenspace, `‖Wv−e^{-iω}v‖ ~ 1e-15`) | lowest band at each k: t=0 `\|coh\|` = 0.903/0.902, 0.591/0.584, 0.387/0.373 vs `sin μ/sin ω`; higher bands deviate (different internal spinor structure); t→4 decay = packet dispersion | identity transports to 3D on the light-cone band |
| B | fixed-point sweep B=6..16, `S=2^{B−2}`, trunc-to-zero division + `c_fp²+s_fp²≤S²` contraction guard | `minDE=0`, `resid=0` at every B; uniform rest-clock locks `2μ` down to **B=10**; spreading eigenpackets need **B=14** (thin tails fall under the LSB); failure channel is **energy drain** (heat/E0→1), never frequency error | floor: **B≈10** (bound clock), **B≈14** (free packets) |
| B-ctrl | same walk with floor-shift `>> (B−2)` | norm mints on ~45% of ticks at every B; artificial clock survives at B=6–8 on minted energy | `trunc-to-0` division is load-bearing — `>>` mints norm |
| C | 3D FCC int16 (`D=32`, `S=16384`, symmetric quantized projectors `P+Pm=S·I`, wide accumulate + single trunc-to-0 division per component, saturating clamp) | `resid=0`, **0 minting ticks** — uniform clock (0/200), delta seed (0/8), random ±HI noise state (0/20); clock `0.5969` vs `2μ=0.6`, front within geometric reach | int16 sustains 3D Dirac mass with zero float math, exact ledger — and the single-division accumulate cut heat drain ~8× |

The bill of materials this lands: a coherent Dirac site needs
**8 × int16** (16 B — 4 complex `Vec2` arrows) fixed-point registers,
trunc-to-zero rescaling,
saturating accumulation, and a contraction-guarded coefficient pair —
with every truncated remainder booked to `heat` so the ledger reads
`resid == 0` bit-exact. `localTime` in any unified kernel should be
the L↔R mixing density `|⟨τ_x⟩+i⟨τ_y⟩|` — it *is* `1/γ` exactly on
the lattice — not a work odometer or hop tax.

## The doubling census is set by the stencil, not the scheduler (`dirac-minimal.mjs`)

Three 1-hop/tick architectures, one census:

| arm | stencil | nodes (χ) | causal ceiling | frame | small-k Dirac |
|---|---|---|---|---|---|
| A1 | FCC 6-axis cycle | **112 (56/56)** — bit-identical to the 1-tick census | 1 link/tick | centered | ω_cyc = 6μ at Γ, tracks `√(8k²+36μ²)` (cone is `2√2`/tick) |
| A2 | bipartite cubic face-hop (odd↔even, `S_a^L = e^{−ik_aσ_a}`) | **16 (8/8)** — `{0,±π}³` and `{±π/2}³`, split 8/8 over ω=0/π | 1 hop/tick | centered (drift ~0) | ω_cyc tracks `√(k²+9μ²)` (~1.5%) — **isotropic** |
| A3 | half-step stay-or-hop (`S_a^L = e^{−ik_a/2}e^{−i(k_a/2)σ_a}`) | **2 (1/1)** — Γ χ=−1 at ω=0, R=(π,π,π) χ=+1 at ω=π/2 | 1 hop/tick | **(0.5,0.5,0.552)/cycle measured** | drift-stripped ω tracks `√(k²/4+9μ²)` (~0.4%) |

Two structural facts fell out. First, why A1 keeps all 112 nodes:
at `μ=0` the 6-tick Floquet monodromy is *bit-identical* to the
1-tick product — cycling moves the causal ceiling, never the
spectrum; Floquet wraparound is a property of total step angle per
cycle, not ordering. Second, A3's frame drift lives in the
spectrum as a common scalar phase `e^{−i(kx+ky+kz)/2}` — the
eigenphases literally shift `−k/2` (measured: `0.9−k/2` to 3 s.f.),
which is also why the R node lands at `ω=π/2` (`−iI`): the census
must use the **complex** trace modulus `1−|tr/2|`, not the real
part — a real-part search misses half the N-N pair.

The 112→16→2 collapse answers the open item: species count is set
by the stencil geometry (which axes, what step angle), and the
moore26-native bipartite face-hop stencil (A2) already sits at 16
nodes with perfect isotropy — while the absolute Nielsen–Ninomiya
floor (A3, 2 nodes) costs a tilted reference frame drifting half a
lattice site per axis.

**int16 spot-check (Cell I) — A2 is a zero-multiply kernel.** On the
cartesian face axes the chiral projectors are exact powers of two:
the x-step is `(u±w)/2` (add/sub + one trunc-to-0 halving), the
y-step the same with `(re,im)` swapped for `±i`, and the z-step a
**pure select — zero arithmetic, zero rounding, zero heat**. Every
intermediate sum fits int32 (max ~131k, no int64 needed). Measured
at `B=16, S=16384, D=32, μ=0.3` over 200 ticks: `resid=0`,
`minDE=0`, **0 minting ticks** on uniform clock, delta seed, and
random `±HI` noise; clock `0.5969` vs `2μ=0.6`; heat drain
`0.0256` of `E0` — parity with the hardened FCC int16 accumulate
but with no multiplies in the shift at all (the only multiply left
in the tick is the 2×2 mass coin). One caveat: a delta seed shows
~0.30/tick cycle-order drift along the *last* axis (z) — a
non-eigenstate artifact, not the ~zero eigenpacket drift. For the
unified kernel this is the engineering jackpot: the 3D Dirac shift
is adds, halves, and one memory copy per tick.

## What remains open

- **μ is half-demoted.** The coin `exp(−iμτ_x)` stays a parameter
  in the clean walk — but `dirac-defect-mass.mjs` measured that a
  zero-parameter binary defect bath reproduces it as
  `m_eff = (π/2)ρ_d` for the *clock* sector while failing to gap
  the band or free the transport. What remains is a mass medium
  without granularity — the bath traps what a uniform mass would
  carry.
- **Chirality is now measured.** The `τ_z ⊗ (n̂·σ)` hop is built
  and certified above (helicity `∓0.99`, N–N balance `56/56`).
  What remains open is *porting* it — the rel-link-14 `g`/`u`
  sector still carries parity, not the Weyl hop (ported into
  `bravais3` and `weyl` — see the status update at top); the FCC
  walk is where chirality currently lives.
- **The 112-species question — answered.** `dirac-minimal.mjs`
  ran the decisive arms: cycling the 6 FCC axes over 6 ticks keeps
  all 112 nodes (monodromy-identical), the bipartite face-hop
  stencil gives 16 with perfect isotropy, and the half-step walk
  hits the absolute floor of 2. The count is set by stencil
  geometry — and the moore26-native stencil is already minimal-
  doubling-capable at the 1-hop/tick ceiling.
- **Paper III stands.** `bondTab` keeps its floor status; the
  authored `C⁴` pair spinor is untouched by everything above.

## v5.4 bridge — the walk graduated to `weyl`

Everything this page asked the moore26/bravais3-era engines for now
lives in Engine v4. The same zero-multiply cubic Dirac stencil
(A2's descendant) runs as a Q1.20 `int32` chiral bispinor on a
6-neighbor lattice with continuous `U(1)` Peierls holonomy (W2/W3
instead of binary visons), Higgs-mediated mass restoring gauge
invariance to unequal chiral coins (W15 — the dynamical answer to
"μ is half-demoted"), and `α`-lapse proper-time dilation on the
zigzag clock itself (W5g/W20a). The relic "mass medium without
granularity" gap is exactly what `H[4]`/`PiH[4]` fills. See
[/weyl-findings](/weyl-findings) and [/field-guide](/field-guide).

## Substrate mappings (moore26)

The revised path back is *through the wave sector, not the bond
sector* — and it's cleaner than the original claim: the Dirac
bispinor is a **single-particle per-site register**, exactly the
kind of object a bipartite `NodeState` can host. The odd/even map
(odd = being registers, even = doing/transaction records) can carry
`(psi_g, psi_u)` on the being sublattice while the doing lattice
carries the exchange transactions — where Paper II's wall blocked
`bondTab` forever, the bispinor passes. The flicker-as-clock line
also survives: a bound, internally-exchanging site is where
`localTime` should accumulate — provided `localTime` is upgraded
from work-odometer to zig-zag counter.
