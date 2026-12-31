---
title: moore26 Mechanic Contexts
audio: /audio/moore26-contexts.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Moore26 — Mechanic Context Audit

::: info Engine era: `moore26` audit (Engine v1)
Written during the Campaign-2 mechanic sweep — predates the wave
sector (`flux`/`fluxV`), the Campaign-4 `desc[]` operator layer
(vertex-carried records licensed only on desc-bearing cells), and
Campaigns 5–6 (`qWaveGuide` coupled packet↔wave optics, `qMaxwell`
staggered E/B Yee lattice). The contexts below remain accurate for
the mechanics they cover; the campaign tour is [moore26
Findings](/moore26-tour) and the live engine record is [weyl
Findings](/weyl-findings) (v5.4).
:::

Every mechanic is written as a global rule but is only *licensed* in a
local context. Pathologies measured so far are all the same failure
mode: a rule applied outside its domain. The contexts are not authored
switches — they are emergent attractors set by other mechanics
(the ~190/pair pinning floor redefines every threshold near it).

## Transport & absorption layer

| mechanic | licensed context | inversion (rule out of context) |
|---|---|---|
| packet transport | edge channels on the EVEN sublattice only (IS_EVEN gate; edge hops preserve x+y+z parity) | odd structure cells are dark to direct flux — can't be probed or fed by packets |
| offer arming (catch roll) | arriving quantum × receptive site; lvl from site_level + axial-catch | fully-committed cells refuse via occupancy — the most resonant targets are deaf |
| incip→winding confirm | armed offer | structure grows ONLY by external supply — internal reservoir can't self-invest under gate1 |
| spec_mem (incipNu park) | absorbed quantum becomes stim-eligible offer | parks dominate in the EMITTER's own halo — self-recapture; coupling to a partner ~0 |

## Structure layer

| mechanic | licensed context | inversion |
|---|---|---|
| commit (min pair ≥ 32) | bidirectional accumulated traffic | ≥3 pairs = resonant body; 1-2 pairs = lane (no stim, no body physics) |
| site_unwind (shed weakest pair) | ANY cell — but product differs: even→packet radiation, odd→conserved rewinding | same unwind is RADIATION on one lattice, redistribution on the other — parity splits the meaning |
| capacitor (mass⇄winding band) | mint must persist (structure lattice) AND outpace distributed erosion | pump on even (mint→emission); on odd it's maintenance funding — the lw=4·mass band was unreachable under the per-cell gate (erosion dilutes all pairs while mint lands on one); **resolved by capgate=2** — composite-neighborhood evaluation, see pattern #4 |
| mass tax (ev43, radiative) | bare unsheltered mass | confine > pinning floor (~190) → never engages → treated-as-bare by accident |
| ground floor (tv≥512) | protects committed volume | pins de-excitation mid-ladder; 3-pair objects equilibrate ~1022 (≈2×floor) |
| erosion/dress dilution | every wound cell sheds weakest pair → balanced min drifts to ~170-190 | the pinning floor is the effective threshold — every authored gate ≥190 is silently dead |

## Dynamics layer

| mechanic | licensed context | inversion |
|---|---|---|
| momentum/recoil | booked per-pair on the RECEIVING cell | ~~recoil on even conduits can't become motion~~ **closed** — `qCatchRecoil = 1` (`route_catch_recoil`) forwards confirm/reflect/deflect/catch kicks to the adjacent odd mass cell |
| mass hops (eff_dd) | mass follows winding gradient | sealed mass parks → ring/lane degeneracy (route closure no longer differentiates). Update: inertial `v = p/m` locomotion now exists alongside gradient hops — cruising composite walkers (momentum[]-driven triads) are the measured counter-example to 'sealed mass only parks' |
| stim (nu==gap→clone+recoil) | resonator (≥3 pairs) + armed in-band offer + spec_mem + funding (released≥nu) | lane: no stim; range: contact-only (quanta thermalize ~2-8 cells); under-funded: transmits, no gain (population-inversion analog) |
| string tension | stretched committed tube | bank drains via restoration kicks — force exists only while bank is funded |
| occupation repartition | crowded channels redistribute nu | driven/precipitating medium — not yet the equilibrium Boltzmann analog *(the `2^-c` Boltzmann demon law arrived in `weyl` W36b)* |
| scar→pair production | conduit face-channel record that annihilation WROTE (`scarPar&0x40`) | untagged deep winding — wear wakes, committed conduits, seeded records — was consumed as stored annihilation energy: a boundary pair fountain that rebuilt whole populations (fixed: depth is not a type; the tag is) |

## The pattern

1. **Context predicates already exist in the architecture** — parity,
   commitment depth, resonator size, funding. The fix is never a new
   global knob; it's wiring the rule to the predicate that licenses it.
   (capgate=2 does this for the capacitor: conversion where product
   persists.)

2. **Thresholds interact with attractors.** Any gate measured against
   an emergent floor (pinning ~190, ground floor 512, commit 32) must
   be calibrated against the attractor's actual value, not the nominal
   one — confine=200 was dead doctrine until set to 128.

3. **Inversions are sign flips at context boundaries**: stim recoil
   pulls toward source where radiation pushes away; the capacitor is a
   battery where product persists and a drain where it doesn't; unwind
   is radiation on even, redistribution on odd. Same register, opposite
   physics — the sign is set by the sublattice/state, not the rule.

4. **Resolved — the composite is the unit of equilibrium.**
   capgate=2 evaluates the mass<->structure ratio over the bound
   neighborhood (self + committed partners) and mints at a
   deficit-proportional rate (deficit>>4): a bound pair converged
   r=0.23 -> 4.12 in <250t and HELD through t2000 — the first
   self-equilibrating bound state. Two context lessons inside it:
   (a) the per-cell premise failed because erosion is distributed
   while the mint was point-local — the neighborhood evaluation
   matches the bookkeeping to where the drain actually lives;
   (b) the equilibrium timescale is set by a third context —
   congestion refusal (ev28) gates interior cells out of the mass
   block, so dense composites breathe slowly through their surface.
   That last one is a feature to verify, not a bug: interiors
   *should* be inert while crowded.
