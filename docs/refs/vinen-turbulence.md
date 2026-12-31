---
title: "Vinen Turbulence — Decay of a Vortex-Line Network"
audio: /audio/vinen-turbulence.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Vinen Turbulence — Decay of a Vortex-Line Network

*Morris, Gazo, Fischer, Zhang, Ho, Cooper, Eigen, Hadzibabic —
"Observation of Vinen Turbulence during Far-from-Equilibrium
Bose-Einstein Condensation", Phys. Rev. Lett. **137**, 193403 (2026).
Cavendish Laboratory, Cambridge. DOI: 10.1103/lywd-gjg9.
[PDF](/library/vinen-turbulence_lywd-gjg9.pdf) ·
[Extracted text](/library/lywd-gjg9-extracted.txt)*

::: info Engine era
Primary audit target: `moore26` (vortex-tangle decay campaigns);
`weyl` v5.4 compact-`U(1)` note appended at the tail.
:::

## What was measured

A homogeneous ³⁹K Bose gas in an optical box trap is driven
far-from-equilibrium (interactions turned on at t=0 against an
incoherent initial state), then left to relax. The gas develops a
random tangle of quantized vortex lines which decays. They measure
the vortex-line-length density **𝓛** — total line length per unit
volume — directly, via magnified slice imaging.

| result | value | reading |
|---|---|---|
| Vinen decay law | `d𝓛/dt = −B·𝓛²` | quadratic — decay is a *two-body* process (vortex-vortex reconnection rate ∝ 𝓛²) |
| decay coefficient | `B = 1.0(2)·ℏ/m` | **universal** — independent of scattering length `a`, and the same value as strongly-interacting superfluid ⁴He |
| boundary term | `τ = 300(50) ms` | at low 𝓛, one-body exponential — individual lines annihilate on the walls |
| combined law | `d𝓛/dt = −B𝓛² − 𝓛/τ` | bulk-interaction term + boundary term, cleanly separable |
| coarsening | `d𝒞²/dt ≈ 3.4ℏ/m`, 𝒞 ∝ 𝓛^−½ | coherence length grows linearly in 𝒞² while the tangle thins |
| ordering | vortices well-defined only for t ≳ 80 ms | coherent structure *emerges* from early incoherent fluctuations — formation precedes decay |

## How it was measured

- The instrument sees a **2D slice**, not the 3D tangle. The 3D
  line density is recovered by stereology: for an isotropic random
  line tangle, `𝓛 = 4·Nᵢ/S` — count line crossings Nᵢ on an
  area S. Line-length density inferred from *intersection counts*.
- Imprints defined by a density cutoff `n_s < 0.5⟨n_s⟩` — a
  threshold on the record, not a detection of the line itself.
- Universality test protocol: same initial state, three different
  `a`; all 𝓛(t) collapse onto one curve when shifted by an
  `a`-dependent t\* — the *rate* forgets the microscopics, only
  the *onset time* remembers them.
- One body vs two body separation: fit the *derivative* `d𝓛/dt`
  against 𝓛 — slope gives B, intercept gives 1/τ. Regimes
  separated in rate-space, not by eyeballing the curve.

## Substrate mappings (moore26)

This paper is the closest external anchor yet to the network
ontology — it is a measurement of a *decaying network of quantized
circulation* at equilibrium distance from its microscopics.

- **𝓛 = committed-network edge density.** The substrate's direct
  analog: total balanced winding `Σ min(a,b)` over held pairs
  (times √2 link length) per volume — measurable exactly, no
  stereology needed. A seeded tangle's 𝓛(t) is a first-class
  experiment.
- **The −𝓛² term is the discriminating test.** Nature's tangle
  decays *by interaction*: denser network → faster reconnection.
  Our substrate currently predicts the opposite sign — dense
  committed structure is congestion-metered (ev28), so our bulk
  decay should be *slower* per-edge, boundary-limited like the
  one-body tail. If a seeded winding tangle decays `∝ −𝓛`
  (independent erosion to the pinning floor) with no −𝓛² regime,
  that is a measured deviation naming a missing mechanic:
  **edge reconnection** — two committed pairs sharing a node
  exchanging partners, the network-topology move our erosion
  doesn't perform.
- **`B ≈ ℏ/m` universality is the license for the whole program.**
  The coefficient is set by the circulation quantum alone —
  5 orders of magnitude of microscopic difference (weakly-
  interacting dilute gas vs dense helium) and the decay rate is
  identical. This is nature demonstrating that the macroscale
  law forgets the grain when the conserved quantum is right —
  the direct answer to "our 0.1 fm is pseudo-bulk": the testable
  version is whether *our* decay coefficient is invariant under
  `commit_min`/`catch_gate`/seed-depth knob changes.
- **Eq. (3) is the decomposition template we already use.**
  `−B𝓛² − 𝓛/τ` separates bulk-interaction from boundary loss —
  formally identical to our layered-meter result: interior
  equilibration (bulk) vs surface mint/erosion balance
  (boundary leakage). Nature separates the regimes in
  rate-space; our registers separate them in space. Same
  accounting.
- **Formation precedes decay.** Their vortices only become
  well-defined at t ≳ 80 ms — after universal coarsening begins.
  Our seeded clumps skip the formation stage entirely. A
  substrate tangle experiment should start *incoherent* (random
  small winding, no commits) and let the network self-organize —
  measuring the onset time t\* as a function of knobs is the
  substrate's version of the `a`-dependence collapse.
- **𝒞 ∝ 𝓛^−½** — coherence length = mean line separation. The
  committed network's mean edge spacing is a directly measurable
  coarsening observable: does 𝒞² grow linearly (constant-rate
  coarsening, `d𝒞²/dt` invariant) in the substrate?
- **Effective incompressibility at scale.** Their highly
  compressible gas is incompressible at scales ≫ ξ. Our version:
  discrete ledger, but the measured behavior at scales ≫ node
  spacing (equilibrium ratios, penetration fronts) was
  continuous-looking. The grain is forgotten if the local
  conservation structure is right — now an external citation,
  not just our hope.

## Proposed experiment (tangle-decay)

Seed a box with random uncommitted winding (no commits — the
incoherent initial state analog), let the committed network
self-organize, then measure:

1. `𝓛(t) = Σ balanced winding / V` — fit `−B𝓛² − 𝓛/τ`;
   presence or absence of the −𝓛² regime is the reconnection
   diagnostic.
2. Same tangle under varied `catch_gate`/`commit_min` — does the
   coefficient collapse (universality) or track the knob
   (authored)?
3. Mean committed-edge separation 𝒞(t) — test `d𝒞²/dt = const`.
4. Depth-resolved as in skdepth: is bulk decay interior-metered
   (our prediction) or interaction-limited (Vinen)?

## Measured verdict — does not apply (retargeted)

**Ran, answered, logged** in
[moore26-findings-legacy](/interference/archive/moore26-findings-legacy)
(the `qRecon`/`qSwap`/`mutfric` tangle campaigns). The seeded
winding tangle does **not** follow Vinen's quadratic law:

- **Decay law:** `−d𝓛/dt ∝ (𝓛 − 𝓛∞)` — log-log slope `1.12`,
  first-order exponential relaxation to a reinvestment floor
  (`𝓛∞ ~ 18.2k`), not the two-body `−B·𝓛²`. Friction is a
  per-lane process; the substrate's tangle is a dilute
  independent-lane gas, and `qSwap` only permutes pairs without
  dissipating — enabling it cannot restore the `𝓛²` regime.
  For true Vinen scaling the dissipative element would have to
  live *at* the reconnection event itself.
- **Dissipative reconnection is real but self-limiting:**
  `qSwap` paying `+4` heat per reconnection produces a genuine
  burst (`ev78 = 1470` at `swap=128`) — then freezes at
  `t ~ 1400` once pairs sort. Geometry changes; energetics
  don't.
- **The floor is a phase boundary, not a residual:** `capgate`
  sweeps move `𝓛∞` (`14.6k → 63.7k`), so the asymptote is the
  friction-vs-band-reinvestment balance in the `(mf, capgate)`
  plane — plus Vinen's `𝓛 → 0` is unreachable anyway since the
  deepest committed pair is route-protected and settle-product
  mass reinvests into structure.

Retargeted interpretation: the substrate's tangle behaves less
like a superfluid vortex gas and more like a QCD string/glue
network — first-order relaxation with a reinvestment floor is
the analog of string tension eating its own decay products.

**v5.4 note:** the "topology forgetting the grain" point — `B ≈ ħ/m`
identical across dilute `³⁹K` gas and dense `⁴He` — now has a
gauge-sector cousin in `weyl`: compact-`U(1)` fractional flux
quantizes into DeGrand–Toussaint `−1/+1` monopole pairs whose flux
relaxes radially under local rules (W9c), alongside this page's
`moore26` QCD-string retargeting.
