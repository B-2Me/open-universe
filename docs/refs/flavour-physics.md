---
title: "Flavour Physics Primer — Species, Mixing, and the One Phase"
audio: /audio/flavour-physics.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Flavour Physics Primer — Species, Mixing, and the One Phase

*J. Zupan — "Introduction to flavour physics", CERN-2019-006
(2018 European School of HEP lectures). DOI: 10.23730/CYRSP-2019-006.181.
[PDF](/library/flavour-physics-zupan-2019.pdf) ·
[Extracted text](/library/flavour-physics-zupan-2019.txt)*

::: info Engine era
Primary audit target: `moore26`; `weyl` v5.4's live `e_L ↔ ν_L`
flavor conversion (W14) and unequal Higgs masses (W15) noted below.
:::

## What it teaches, measurement-first

| structure | measured form | substrate-ontology reading |
|---|---|---|
| **three generations** | fermion types come in exactly 3 copies; hierarchy spans ~13 orders of magnitude in mass (u ~ MeV to t ~ 173 GeV) | the species question — nature's stable bound objects come in *families*, not a continuum; our settled-ratio spectrum is the same kind of taxonomy object |
| **CKM mixing** | species interconversion is a unitary rotation: hierarchical off-diagonal elements \|Vus\|≈0.22, \|Vcb\|≈0.04, \|Vub\|≈0.004 | species transitions are *metered* by a structured law, not free — our transition-selector open item |
| **meson oscillation** | B0-Bbar0 converts back and forth at frequency Δm (mass splitting); Δm_d ≈ 0.5 /ps, Δm_s ≈ 17.7 /ps | a bound object oscillating between two identities = two basin attractors sharing one composite; a measurable beat |
| **CP violation** | one physical phase in the CKM; requires ≥3 generations; J ≈ 3e-5 | handedness in the *transition structure*, not the objects — our packetPar/deviation-audit item lives in the same slot |
| **LFU anomalies** | R(K), R(K*), R(D*) ~10-20% below SM lepton-universality | "the same transition should cost the same for all lepton species" — a conservation-of-metering statement |

## Substrate mappings (moore26)

- **Generations**: nature's species come in families at
  hierarchical masses — our settled-ratio spectrum (r=4 point,
  ~5 pair, 4.33 chain, two-zone clump) is the same class of
  signature. The open question mirrors theirs: is there a
  *family structure* (repeated patterns at different scales)
  or just a size spectrum?
- **Mixing = transition metering**: CKM says species
  interconversion happens at structured, hierarchical rates —
  a bound object can *become* a different bound object at a
  metered price. Our transition-selector gap: can one substrate
  composite convert to another (chain→pair, clump→smaller
  clump), and is the rate structured? The CKM hierarchy
  (each step "further" in generation costs ~lambda^2) suggests
  transition rate ~ (topological distance)^-k.
- **Oscillation = shared attractors**: B mixing is a single
  bound system visiting two identity basins at frequency Δm.
  Substrate version: a composite sitting at a saddle between
  two settled-ratio attractors would oscillate — measurable
  as periodic ev29/ev42 alternation. Not yet observed.
- **CPV = transition handedness — measured (Campaign 2)**: nature's one phase says
  left-handed and right-handed transitions have different
  rates — an asymmetry in the *mixing*, not in the objects.
  `packetPar`/`qParAsym` turned out to be that register:
  `recap-cpv.mjs` measured mirror-exact CPV
  (`R+(a) = R-(256-a)`) with the violation living in the mixing
  channel exactly as the framing predicts. Honest ceiling: one
  real mixing dial — no three generations, no complex
  `δ_CP` phase.
- **LFU = metering conservation**: the anomalies say "same
  transition, different species" should have equal rates —
  a statement that the meter doesn't care which lepton
  arrives. Our version: does a given capacitor/settlement
  move cost the same regardless of the species receiving it?
  The ev28/mint meters are species-blind by construction —
  the first place to look for an anomaly analog is
  species-dependent catch gates.

## Substrate mappings (weyl)

- **Mixing = `W^±` channel rotation, measured** — off-diagonal
  `W^±` link quaternions (`W[3][4]`) rotate active amplitude
  between the two components of the `(psi, psi1)` left-handed
  doublet: live `e_L ↔ ν_L` conversion at `48.2%` (W14). The moore26
  "transition-selector gap" has its first live substrate
  mechanism — the meter is a link handshake, not an object swap.
- **Chiral metering** — maximal parity violation falls out of
  `SU(2)_L` geometry: the left-handed channel couples, the
  right-handed one doesn't (W13), and Higgs-covariant masses
  (`μ_ν = 0`, `μ_e = 0.3`) keep the mixing sector gauge-exact
  (W15). Still one doublet — three generations and a complex
  `δ_CP` phase remain open.
