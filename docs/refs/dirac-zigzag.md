# Dirac's Zig-Zag — the Two-Halves Bridge

*Video transcript (YouTube qeOB9PU12Zk, Brian Greene lecture) — spin
from Stern–Gerlach through Dirac's square root to Penrose's zig-zag,
twistors, and chirality. Source archived at
[/library/raw-qeOB9PU12Zk.txt](/library/raw-qeOB9PU12Zk.txt).
Companion to [/refs/electron-spin](/refs/electron-spin).*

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
| emergent light cone | `max|v_g|` = `cos μ` to 4 decimals | `cos μ` | PASS |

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

The verdict refines the open item: a binary defect bath *does*
demote μ in the effective-medium sense — `m_eff` falls out of ρ_d
with a clean linear law and no authored parameter — but it is mass
as a **medium** (coherent rest-frame clock + trapping residue), not
mass as a **gap** (no band opens; packets trap rather than fly
subluminally). A coherent gap still needs either a uniform
coupling mechanism or pairwise node annihilation.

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
  sector still carries parity, not the Weyl hop; the FCC walk is
  where chirality currently lives.
- **The 112-species question — first arm run.** Substep permutations
  can't collapse the count (the `(π,0,0)` 4-fold invariance and the
  `2√2` wraparound speed are permutation-immune). The `--sub=3` arm
  (3-substep primitive-basis walk) drops the census to **16 nodes,
  8/8 balanced** — 4-fold orbits of a `χ=+1` and a `χ=−1` family in
  *each* quasienergy sector, tetrahedral wraparound node still
  present. So the count is set by step angle per tick, not ordering;
  minimal doubling (8) needs a lower-speed walk (single-edge chiral
  coin — which would also restore the 1-hop/tick causal ceiling).
- **Paper III stands.** `bondTab` keeps its floor status; the
  authored `C⁴` pair spinor is untouched by everything above.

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
