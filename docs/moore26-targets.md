---
title: moore26 Target Observables
audio: /audio/moore26-targets.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# moore26 target observables — the 0.1–10 fm measurement contract

::: info Engine era: `moore26` contract (Engine v1, frozen at `c3344a6`)
This table is the `moore26` measurement contract; the live engine
is `weyl` v5.4. Where `weyl` has since closed a target below, the
row says so; the current frontier tables live in [weyl
Findings](/weyl-findings) and [weyl Bounds](/weyl-bounds).
:::

What nature actually measures at this scale, and what the substrate
must reproduce to claim it. Native units stay native (ticks, links,
nu, winding, counts); the fm mapping is aspirational until the scale
is over-constrained by independent measurements. Status legend:
**done** = measured and documented; **partial** = measured once,
needs curve/systematics; **open** = not yet attempted.

## A. Structure observables (what the bound object IS)

| nature observable | how nature measures it | substrate analog | status |
|---|---|---|---|
| charge/mass radius (~0.84 fm proton) | elastic e-p form factor slope | bound-object radial profile (packet cloud + committed skeleton) | **done (improved)**: committed shells to r~6–13 (banded by parity), rms ~2.9–4.1 links ≈0.29–0.41 fm under w800 driven + catch4 — extent is recruitment-tunable, mechanism = radiative self-seeding |
| form factor F(q²), diffraction minima | angular distribution of elastic scattering | probe scattering vs momentum transfer q (b ↔ q via uncertainty) | **done (radius consistency; diffraction arm measured-null)**: elastic dσ/dΩ ≡ 0 across all 12 channels incl. 180° backscatter (reflect∈{0,255} arms, detector-fixed) — quanta surf committed conduits, no channel-change scattering; σ(b) interaction disk edge R_cap≈1.4 links (nu=34, dressed core, n=24) inside the 3D F(q) bracket R_F≈1.2–1.7 (sphere 4.49/q*, shell π/q*, q*≈2.7) — form-factor ↔ capture-radius consistency. Probe λ=256/nu hops ≫ object at working nu. **Wave-sector arm (closes A.15):** `wave-optics --arm=knot` measured real far-field structure — forward shadow cone + `68–83°` dielectric-halo lensing rings off a `1 fm` core; Campaign 5 added bare-subtracted packet knot absorption/redistribution |
| constituent count (3 quarks) | DIS, baryon counting | bound-cloud clump census | **done (null)**: congestion artifact, no fixed count |
| constituent composition | parton distribution functions | nu-inventory of bound cloud | **done**: mixed-nu inventory persists 60+t |
| mass:structure ratio (binding) | mass defect | loop_winding/mass equilibrium in the 4m–8m capacitor band | **done (measured equilibrium)**: capgate=2 composite-band — bound pair converges r=0.23→4.12 in <250t, frozen through t2000; ~76% of rest mass invests into bonds — the mass-defect direction runs as measured relaxation |
| internal angular momentum (spin ½) | polarization, sum rules | bound-ring net L (persistent circulation) | **done**: L_z≈−3900 sustained; isotropy→coherent L |

## B. Spectral observables (what the object radiates)

| nature observable | nature's method | substrate analog | status |
|---|---|---|---|
| gamma line energies | Ge detectors | emitted packetNu = geo_gap | **done**: prediction-verified line=structure |
| level scheme (multi-line) | cascade coincidences | multi-rung spectrum on one object | **done**: per-channel ladders line2=(m+w/4)/4 — 3 resolved lines + 3-photon coincidences (up to 4 lines/tick); rung cascade emits each ladder's line as off-shell modes descend rung-by-rung |
| spectral species ID | isotope identification by lines | two-source resolved lines | **done**: 36–40 + 48 resolved |
| evaporation spectrum (T) | neutron spectra from hot nuclei | soft emitted tail at low excitation | **done**: h=1000 → nu~4–5 tail |
| characteristic emission | gamma lines vs excitation | line-dominated emission at high drive | **done**: h=3000 → nu=16–18 line |
| absorption spectrum | transmission dips | resonant capture vs off-resonant | **done**: nu=line captures whole |

## C. Reaction observables (what objects DO to each other)

| nature observable | nature's method | substrate analog | status |
|---|---|---|---|
| total cross-section σ_tot | transmission vs target thickness | interaction probability vs impact parameter b | **done**: `xsec --scan=b --vf=1` closed the bound-object σ(b) sweep — capture disk on bare mass plus the dressed-object interaction profile |
| elastic σ / dσ/dΩ | scattering at fixed E | probe survives, deflected — channel-resolved | **done — folded into the detector-fixed dσ/dΩ row below** (elastic σ ≡ 0; capture/arming carries the cross-section) |
| absorption σ_abs | transmission loss | probe deposits into structure (resonant whole-capture) | **done** once: nu=34 → 100% capture |
| inelastic/fragmentation σ | shower products, missing energy | above-gap shattering → soft shower | **done** once: nu=150 → ~119×nu≈5 |
| excitation function σ(E) | beam-energy sweep, resonances | σ(nu) sweep → absorption peak at nu=line | **done (sharp delta falsified)**: `spectro-xsec.mjs` — no delta-absorption lines: ground state arrests at `tv ≤ 512` with a broad geometric shoulder + energy-dependent capture tail at `ν = 80`; excited state shows no `P_int` peak at `ν = 50`, only grazing `b = 1.41` band-broadened stimulated clones at `geo_gap ± 8` |
| threshold behavior | σ onset vs E | capture vs shatter vs transmit boundary in nu | partial — qualitative only |
| multiplicity ⟨n⟩ vs E | shower counting | emitted-shower quanta per absorbed probe | partial — one point (150→119) |
| fusion/merge σ | compound-nucleus formation | two bound objects at overlapping wells → merger | **done (contact menu + relativistic matrix)**: `chiral-collide.mjs` mapped the six-state two-body contact table — fuse, annihilate, co-move, standoff, ghost, bound-composite; Campaign 3 added the `~0.9c` two-composite `collide` matrix — fusion vs Pauli jam vs `83%` annihilation, `release = 0`; `qFuseGamma` then closed the radiation channel — fusion flash emitted as a real propagating packet (`exp[0] → 11094`) |
| elastic differential dσ/dΩ | angular scans | outgoing channel/angle vs b | **done (measured-null, detector-fixed)**: b-differential channel map on dressed object (nu=34/96 × b=0..5.66, n=16, reflect∈{255 mirror→ch7, 0 freest-deflect} — all 12 channels watched incl. 180°) — every survivor exits 0°, scat=0 at every b in all four arms; dσ/dΩ(θ>0) ≡ 0. Pure absorptive interaction, no elastic angular channel |

## D. Medium/transport observables (what flight THROUGH matter does)

| nature observable | nature's method | substrate analog | status |
|---|---|---|---|
| nuclear attenuation length | beam dump depth | beam survival vs penetration depth | **done**: capture disk + density-tax profiles |
| stopping power dE/dx | energy loss per length | packet nu decrement per hop through structure | **done (Bethe-Bloch inversion, lone-quantum)**: -1.000 nu/link paving toll on virgin lanes, 0.000 on worn lanes (w>=qWornGate), mass contributes exactly zero TO THE nu-LOSS CHANNEL at any v — swarms DO attenuate in mass via the count channel: v=64 → −2.0..−2.5 quanta/link unpaved (opacity tax (v·live)>>8 truncates to 0 only at v=1). **Update:** `qVacFlight = 1` restores right-side-up Bethe–Bloch — bare vacuum is now lossless (`0.000 nu/link`, `drip = 0`) and the `−1.000 nu/link` paving toll applies only in occupied media (`mass > 0` or `heat > 0`) |
| refraction/lensing | phase shifts | qLens deflection vs b | **done** post-fix: 273 bends, sign-correct. **Update (Campaign 5):** `qVacWave`/`qWaveGuide` measured genuine Snell refraction on the wave register — `qLens` was the packet-sector precursor |
| Cherenkov/wake | radiation at superluminal passage | packet faster than local v_g? | **done (measured on medium)**: packet front on bare vacuum/carved lanes = exactly 1 edge-hop/tick (v_g=1 is the causal cone) — BUT `strain-cherenkov` measured a real Mach cone on a `qVacPol` sheet (~30° vs arcsin(0.43)=25.5° at c=0.43), and `qPhaseSync` carries a ~5–6c Jacobi phase wire (`bell-suiteA`). `qMaxwell` added the EM-wake arm: a superluminal charge drags a real `2.70×` asymmetric wake with `1.86×` field excess and zero recoil on the driver. The effective speed bound is medium-dependent, not universal |

## E. String/confinement observables (the flux-tube sector)

| nature observable | nature's method | substrate analog | status |
|---|---|---|---|
| linear potential V(r)=σ·r | static q-q̄ energy vs separation | strain bank vs tube reach | **done**: rising-linear slope confirmed, not harmonic |
| string tension σ | lattice QCD force between color sources | drag on a tethered moving knot | **done (null at c)**: no emergent tension in the record layer; σ is authored-only and sub-luminal |
| string breaking | jets/hadronization | tube fracture → endpoint mass | **done**: ≥12-cell threshold; endpoint mass ∝ tube length (+127/cell) |
| fragmentation function | hadron multiplicity vs string length | serial fractures + endpoint spectrum | **done (emergent multiplicity)**: L=48→3 pairs, spectrum ~3840→2964→1983; grain = authored 16-cell trace window |
| remnant survival | sub-threshold strings persist | <12-cell tubes | **done**: never fracture, persist intact |
| defect-network decay law | tangle relaxation | 𝓛(t) of quenched lane gas | **done**: first-order (𝓛−𝓛∞), NOT Vinen — flux-quantum gas, not a filament network |
| mutual friction | bath-coupled vortex decay | qMutFric lane erosion | **done**: rate ∝ gate, positive heat feedback, floor = friction vs capacitor reinvestment |
| species/chirality selection | parity asymmetry in products | lane parity census + product bondPar census | **done (resolved + P-symmetric)**: drift was the untagged-scar production bug (see findings); deeper census: corr(dir×bondPar)=±1.000 exactly across 150 productions mirroring parent ordering — production replays chirality, zero lattice-handedness (bondpar-census.mjs) |
| flux quantum content | vortex/flux-tube carries fixed quantum (h/2e, σ/length) | committed-lane depth distribution | **done (measured)**: native lanes quantize EXISTENCE not content — depth is an unpinned tally (peaks = seed-dependent unwind staircase). Authored fix measured: qBathEq bath exchange converges lanes to w̄=heat>>shift — seed-independent, bath-dependent, 1:1 conserved (batheq-test). κ is now available as an AUTHORED dial, not an emergent constant |

## F. Coupled-carrier & electrodynamic observables (Campaigns 4–6)

| nature observable | nature's method | substrate analog | status |
|---|---|---|---|
| wave–particle duality (interferes AND clicks) | double-slit + photon counting | coupled packet ↔ `fluxV` carriers | **done**: `qWaveGuide` speed-matched both carriers (`~√2` cells/tick) and coupled them — `70%` single-click fringes, `SPLIT = 0` |
| Maxwell electrodynamics | Gauss / Ampère / Faraday laws, EM waves | staggered Yee lattice registers | **done**: `qMaxwell` — exact `Q/(4π)` Gauss law to `0.2%`, dipole radiation, closed `r_0` threshold across two octaves, vector-Poynting `E×B` capture (`94%` in `y∈[14,18]`); Stage-4 `qDielectric` prism — driven-`Ez` refraction `+5.6` (eps 2) / `+10` (eps 3), total internal reflection at eps 5, uncharged winding bit-identical |
| measurement back-action / decoherence | pointer-basis records, bath kicks | description-channel force + decoherence | **done**: `qDescForce`/`qDescDecoh` — material occupancy drives Pauli-bath kicks on `desc[]` records (evicted norm² → `ev87`, exact decoherence-free subspace for shared baths); `qDescForce` splits triplet repulsion vs `3×` singlet attraction (`dot = −12`, `184 nu` exported) |

## G. What success looks like (the contract)

1. **σ(nu) resonance curve**: absorption probability vs probe nu
   shows a peak at nu≈line — the substrate's Δ-resonance analog.
   Width Γ from the curve = the object's natural linewidth.
2. **σ(b) profile**: interaction probability vs impact parameter —
   gives effective σ_eff = ∫P(b)2πb db and an interaction radius
   comparable to the cloud radius (~3–4 links), not the skeleton.
3. **Channel decomposition**: elastic / capture / shatter
   fractions vs (nu, b) — the reaction matrix, not just totals.
4. **Multiplicity curve**: ⟨shower quanta⟩ vs nu — should scale
   ~linearly above the shatter threshold (deep-inelastic analog).
5. **Conservation**: every event closes — energy in = survivor +
   shower + Δmass + Δwinding + Δheat.

Cross-section unit: native σ in links² (per-node probability×area).
At the aspirational scale, 1 link² = 0.01 fm² = 100 mb — the same
order as nucleon-nucleon σ_tot (~40 mb). The match is suggestive,
not claimed.
