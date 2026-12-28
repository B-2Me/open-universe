---
title: Paper IV — The Closed 36-Byte Loop
audio: /audio/bravais-paper4.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Closed 36-Byte Loop

*Single-Particle Relativistic Fermionic Physics on an Integer
Lattice — Chirality, Emergent Mass, Discrete Proper Time, a Dynamic
Z₂ Gauge Field, and Sealed Wave↔Matter Exchange in 36 Bytes per
Site*

**[Download PDF](/preprints/paper4-closed-loop.pdf)**

**Status: published preprint** — `v3.0.0` (`d34434b`), three
measured figures (`script/figs/paper4.py`), consistent with the
frozen kernel.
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
lattice field — no floating-point anywhere in the wave, proper-time,
gauge, or wave↔matter exchange dynamics — in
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
| `localTime` | 4 | proper-time accumulator `∝ \|coh\|` |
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
`bondTab` floor — a `C^4` pair-sector store (`float` spinors,
channel-agnostic, carried verbatim from `bravais.c`) that certs 5, 6, 7, and 9
exercise directly — authored and flagged. The 36-byte kernel and the
authored floor coexist without pretending to be one mechanism, and
that separation is part of the result. (Two smaller seams share the
same honesty rule: `hop_rate()` uses `double`/`sqrt`, and the
`rf()` uniform is a `double` — both flagged in §7.)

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
measured way: flooring toward `−∞` rounds negative odd values *away
from zero* (`−3 >> 1 = −2`), minting `|v|²` on roughly half of all
sign-asymmetric components. Run with it, the "clock" state survives
at `B = 6`–`8` bits where the same truncation should have killed it —
a zombie clock kept alive by the minting itself, with
energy-creation events on roughly 45% of ticks. That is the
negative control: a simulation that looks stable *because* its
ledger is lying.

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

Measured (`test_bravais3.c` certs 2a–2d and the audit column): on
the rest clock, on delta-seeded packets, on sparse-defect fields,
and under adversarial random full-range `[−HI, +HI]` state
vectors —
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

| arm | stencil | Weyl nodes (χ ±) | causal ceiling | frame |
|---|---|---|---|---|
| A1 | FCC 6-axis cycle | 112 (56/56) | ≤ 1 link/tick | centered |
| A2 | bipartite cubic face-hop | **16 (8/8)** | ≤ 1 link/tick | centered |
| A3 | half-step stay-or-hop | **2 (1/1)** | ≤ 1 link/tick | drifts `(0.5, 0.5, 0.542)`/cycle |

All three arms share the same hard ceiling — one link per tick —
but their small-`k` Dirac cones differ: `2√2/6 ≈ 0.471` links/tick
for A1's 6-step FCC cycle vs `1/3 ≈ 0.333` links/tick for A2's
3-tick bipartite cycle (measured cumulative `r_max` grows
`0 → 8.7` sites over 5 cycles — `√3 ≈ 1.73` sites/cycle — on both
A2 and A3).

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

![stencil census](/img/bravais-p4-census.svg)

***Figure 1 — Stencil census.*** *Weyl-node count per arm from the cycle-monodromy census on a 41³ k-mesh (`dirac-minimal.mjs`, cell A). A1's FCC cycle preserves all 112 nodes (χ 56/56) — scheduling cannot remove them. A3 reaches the Nielsen–Ninomiya floor of 2 only with a `(0.5, 0.5, 0.542)`/cycle frame drift; bravais3's A2 bipartite cubic lands 16 isotropic nodes (8/8) on a strict 1-link/tick ceiling with a centered frame.*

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
bracket). The bare `τ_x` (`det = −1`) control rings too —
`w ≈ 0.157, 0.267, 0.377` at `ρ_d = 0.02, 0.05, 0.10` — but those
frequencies do *not* collapse onto `2·m_eff = πρ_d`; the linear
law is specific to the unitary `−iτ_x` (`det = +1`) kick, and the
defect's chirality is what makes the mass coherent. And the same bath traps a
*moving* packet in a way a renormalized mass term does not:
against a uniform coin tuned to the same `m_eff`, the `-iτ_x` bath
confines tighter (`σ_x` 11.9 vs 13.9 at `ρ_d = 0.05`; 8.7 vs 13.6
at `ρ_d = 0.2` — the massless baseline spreads identically to the
uniform coin) and scrambles the retained core's chirality
(`coreL ≈ 0.73` vs `0.96` uniform at `ρ_d = 0.05`), the T-matrix
dephasing signature — the medium is not merely a mass gap.

![mass-as-medium linearity](/img/bravais-p4-mass.svg)

***Figure 2 — Mass-as-medium linearity.*** *FFT clock peak of the L-occupation oscillation vs `−iτ_x` site-defect density (`dirac-defect-mass.mjs`, cell B): the unitary `det = +1` kick tracks `w = 2·m_eff = πρ_d` (green dots on the dashed line; at `ρ_d = 0.2` the true frequency sits in the top-3 bracket, `0.597` vs `0.622` predicted). The bare `τ_x` (`det = −1`) control rings but misses the law entirely (red). The supercell control opens no gap at all — `min edge-gap = 0.0000`, a rank-deficient dark subspace.*

Two structural exclusions close
the mass menu: scalar Z₂ link-sign flips are chirality-blind
(`n_L` flat, the predicted negative control), and single-link
chirality flips are provably non-unitary in the vertex formulation
(`M_+†M_- = iτ_x ≠ I`; `×1.1`/tick norm blowup — no legal local
rule produces a single-link chirality flip in that formulation;
onsite `−iτ_x` flips, by contrast, are unitary and are exactly what
the bath uses).

**Pointwise discrete 1/γ.** Proper time in this kernel is
`localTime`, which accumulates the internal L↔R coherence density
`|coh| = |⟨τ_x⟩ + i⟨τ_y⟩|` — the chiral-rotation-invariant modulus
of the L·R overlap (`2|ψ_L†ψ_R|`, i.e. `√((ψ̄ψ)² + (ψ̄iγ⁵ψ)²)`,
reducing to `|ψ̄ψ|` on `⟨τ_y⟩ = 0` states), not a beat.
The Dirac dispersion then *forces* dilation: at momentum `k`,
`|coh| = sin μ / sin ω = √(1 − v_g²)` — exact on the 1D
single-shift walk, and carried onto the 3D light-cone band where
`3μ` enters the `M² S_x(k) M` cycle dispersion — the exact discrete
`1/γ`, measured on the lattice with no continuum limit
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
bilinear (`lt_accum` returns `isqrt64(ar² + ai²)` — the integer
square root of the *squared modulus* of the `2ψ_L†ψ_R` cross-term,
i.e. `|2ψ_L†ψ_R|/S` — not a quadratic weight), reproduces this
cycle tick by
tick: `64.19/67.07 = 0.957` on the boundary tick, `60.00/67.07 =
0.895` on the off-ticks, and a cycle-average rate of `61.40M/t`
against the rest clock's `67.069M/t` — ratio `0.9153` measured vs
`0.9154` predicted from the cycle average. In the live demo the
rest and moving clocks run side by side: `|coh|` `1.0000` vs
`0.9568`, proper time accumulating ~8.5% slower on the moving
packet (the browser's smoothed HUD reads ~9%; the exact WASM
cycle-average is `61.40/67.069 = 0.9153`).

![pointwise discrete 1/gamma](/img/bravais-p4-ltgamma.svg)

***Figure 3 — Pointwise discrete 1/γ.*** *WASM measurement on the `k = 2π/D` cycle-eigenpacket. Left: `|coh|` steps through the 3-tick split-step cycle — `0.9569` at the stroboscopic boundary (`t ≡ 1 mod 3`, the exact discrete `1/γ`), `0.8947` on the two off-ticks where `M` keeps rotating `τ_y, τ_z`. Right: the `localTime` accumulator tracks it tick-by-tick — `64.19/67.07 = 0.957` on the boundary tick, `60.00/67.07 = 0.895` on the off-ticks — linear in `|coh|`, with the cycle-average rate ratio `0.9153` measured vs `0.9154` predicted.*

Relativistic time dilation, read as two ledger counters diverging
at exactly the rate the dispersion predicts.

---

## §5 · The Unified 36-Byte Kernel & Closed-Loop Exchange

**Canonical gauge on a cubic lattice.** The Z₂ defect field is a
3-bit `defect` register per site — bits `0..2` flag the `+x, +y, +z`
outbound links, so each link's state exists in exactly one place
(the source site); mirror-desync between the two endpoints is
impossible by construction. Cert 1 exercises it hard: `0/576`
out-and-back failures transporting the `PE` parity across random
defect fields. The link holonomy is the cubic cardinal subset of
the binary octahedral group — `GAUGE6 = {±i, ±j, ±k}` with
`g_c · g_{c⁻¹} = +e`, `g_c² = −e`, a square plaquette returning
`−e` at `360°` and `+e` only at `720°`. Each link touches four
square plaquettes, giving the `v_b → 4 − v_b` valence symmetry, a
vanishing coboundary (`ΔV = 0`), and the measured exchange law
`μ_eff = |4 − 2v_b|·E_v` — the energy a link exchanges on a toggle,
which sets the derived Zeeman splitting in the walker/bond sector
(certs 1, 3, 4, 8). The wave itself never reads `v_b`: `wave_shift`
sees only the 1-bit Z₂ link sign `±1` — flux steers propagation
through sign holonomy alone, and the toggle cost is what the
matter ledger pays.

**The gauge-invariant Aharonov–Bohm bridge (certs 10, 10b).** Cert
10 shows a walker-written double defect ring flipping a spinor's
sign (`psi → −psi`) — real, but gauge-dependent at a single site.
Cert 10b is the gauge-invariant reading: a two-path `x → y`
plaquette interferometer where one written vison rotates power
between quadrature channels — `rePow 112.8M ↔ imPow 21.4M` — while
`|ψ|² = 134.2M` stays bit-identical, and the swap restores exactly
when a trailing walker heals the ring. Both `ΣRe²` and `ΣIm²` are
strictly Z₂-gauge-invariant: the flux's physical content is an
interference rotation, not a bookkeeping convention.

**Two-way exchange (`couple_phase`, certs 11a–c).** The closed loop
runs on a single exchange quantum, `W_QUANT = 2^20 = 1,048,576` —
chosen so a unit-norm site (`S² = 2^28`) maps to exactly `256`
thermo quanta. The audited invariant is one ledger in wave units:
`E_total = E_wave + wave_heat + W_QUANT·(8M + H + D + K + E_g +
E_int)`. Both directions are measured:

- **Wave → matter (11a).** `wave_phase` propagates the packet
  *before* `couple_phase` attenuates it, so absorption is gradual —
  a parked `ke = 0` walker sips a passing Dirac packet across
  successive passes (`ke` stepping `89 → 178`), and the harvested
  kinetic energy funds a vison-ring write that cert 10b's probe can
  read.
- **Matter → wave (11b).** A walker sitting on a hot site emits
  causal Dirac shells via `isqrt64` (`actual_dE ≤ budget`, the
  `WHI` clamp refunds over-spend into the ledger) until the site
  cools — `wave_E = 29,957,608` transduced from heat. Bare thermal
  vacuum stays dark: emission is walker-*mediated*, so `heat` on an
  unoccupied site does not radiate.

Through the 200-tick coupled gas (11c) the combined ledger stays
sealed — `resid_total == 0`, `mints == 0`, telemetry bit-identical
between native C and WASM (`2522023000 / 2081570728 / 64`).
Wave funds matter, matter pays for gauge structure, gauge
structure steers the wave — the whole loop inside the same 36
bytes.

## §6 · The Bell Floor & Topological Parity Transport

**The permanent floor.** Nothing in this paper moves the entangled
sector off `bondTab`. Per-site `NodeState[N]` with independent
settings factorizes — the `S ≤ 2` wall is measured, not argued —
so forward-tick spacelike `2√2` stays on the axiomatic `C^4`
pair-sector store (`float` spinors, flagged in §1 and §7) that
certs 5, 6, 7, and 9 exercise: the live Bell corridor (`S_fix = 2.8284` over
20 ticks, wall stall booking `dheat = 32` and dephasing), the
contact exchange mint (6a–6e — 6e caught a real `p2i` sign bug on
imaginary frames), the heralded swap (`S_max = 2.8284`,
herald-blind `S_uncond ≤ 0.25`), and the coherent `C^8` record
(fringe `V > 0.9`, `π` inversion, conditioned singlet). The cubic
geometry sharpens the analyzers: cardinal directions give
`E(xx)² + E(xy)² = 1.000` with no 60° arm required, and the
shared-plaquette dead-record rule (`v_b = 2 → sgMu = 0`) survives
from Paper III.

**The `s1,s2` XOR baseline.** `bell-s1s2-baseline.mjs` studies the
minimum measurement dependence a Bell experiment needs: shared-past
bits `(s1, s2)` correlated with the settings. Pure XOR
(`q = a ^ b`) beats alternatives like `¬a ∧ b` for two reasons —
zero pairwise dial leak (`I(q̃:a) = I(q̃:b) = 0`) and native Z₂
arithmetic — and its attenuation is closed-form: `S(ε) = 4(1 − ε)`,
putting Tsirelson's `2√2` at `ε* = 1 − 1/√2 ≈ 0.2929`, where
`I(q̃:(a,b)) = 1 − H₂(ε*) ≈ 0.128` bits of joint-setting parity.

**The bravais3 hardware-XOR carrier.** `bell-bravais3-carrier.mjs`
asks whether the lattice itself can *transport* that parity —
`bondTab` off, defect bits only. The geometry is a `1×2` plaquette
rectangle: the two write sites share zero plaquettes, killing
write-cost crosstalk by construction, and cert 10b's quadrature
probe performs the XOR physically (the interference *is* the
addition; no JS-side `a ^ b`). Three arms:

| arm | regime | result |
|---|---|---|
| 1 | clean vacuum, `ε = 0` | `S = 4.0000` — PR-box overshoot, channel silent |
| 2 | ergodic bath (`nB=10, dwell=80, N=800`) | `ε = 0.301`, `S = 2.827`, `I(a:b) = 0.0008`, `I(q̃:(a,b)) = 0.133` bits — all 6 gates |
| 3 | sub-threshold (`ke = 24 < 4·E_v = 32`) | `0/86` vacuum spoofs vs `14/86` at `ke = 64`; downhill `dE < 0` heals persist — topological asymmetry |

The caveats are the paper's, stated here rather than footnoted:
this is topological **carrier fidelity** — `(s1, s2)` are pre-minted,
and nothing shows the lattice *produces* the shared-past
correlation from unseeded chaos (the frontier in §7); `ε = 0`
overshoots Tsirelson into a PR box, stronger than QM; and the
correlator is algebraic CHSH `(+,+,+,−)` — the `s1,s2` XOR truth-table
law mapping the transported bit to outcomes — not `−cos(Δθ)`, and
not a quantum clone.

## §7 · Verification Bundle, Provenance & Honest Seams

**Reproducibility.** One command re-runs every claim:
`node script/verify-v3.mjs` (~15 min full, ~2.5 min `--fast`).
The gate set: all 11 native certs compiled and run under `gcc:13`;
native↔WASM bit-identity via `bravais3-parity.mjs`; provenance
`bravais3_gitrev() == d34434b` stamped at build time
(`BRAVAIS3_REV` tracks the last commit touching `bravais3.c`);
the three carrier arms; the `ε* = 0.2929` baseline dashboard; and
numeric gates on the `dirac-*` spec harnesses (`1/γ` worst
deviation `< 0.05`, the `B = 10` clock floor, the `112/16/2`
census, `resid = 0` seals, the `2·m_eff` top-3 bracket). A weekly
GitHub Actions job runs the `--fast` suite so drift fails loudly,
not at deploy time. Frozen kernel: `d34434b`, tag `v3.0.0`; live
companion: `/belt3-demo`.

**Seams & open frontier.** What remains authored, floating-point,
or unproven — kept visible per the program's honesty conditions:

- `hop_rate()` and `rf()` are `double`; `bondTab` stores `float`
  spinors. The wave/gauge/exchange dynamics are integer; these
  seams are not.
- Thermal radiation is walker-mediated — bare `heat` on an empty
  site stays dark; a carrier antenna is required.
- `bravais3_wave_axis(a)` sets `AXC_FORCED` *persistently* —
  harnesses must release it with `wave_axis(-1)` or the ambient
  wave locks to the forced axis.
- Emergent (unseeded) 3-way shared-past correlation — whether
  lattice dynamics can *produce* `(s1, s2)`-type parity rather than
  transport it — is the superdeterminism experiment the Z₂ gap was
  built for; `moore26`'s dissipative packets washed out
  (`I → 0.00004` by t=400). Paper V territory.
- `bondTab` itself: synthesizing the pair sector from local rules
  is the deepest open question. Bell's theorem forbids any
  per-site local rule with independent settings and single
  classical outcomes from crossing `S ≤ 2`, so removing `bondTab`
  requires dropping one of those assumptions explicitly — either
  emergent shared-past measurement dependence (the Z₂
  superdeterminism experiment above) or a departure from
  forward-tick classical outcomes (non-commuting local
  descriptors, or two-boundary spacetime constraints).
- `bravais3_rg_refresh` packed-RGBA8 export for `64³` volume
  rendering — deferred deliberately to keep `d34434b` frozen; the
  demo packs JS-side at `16³`.
