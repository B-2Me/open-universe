---
title: Moore26 Calibration — Units, Ratios, and the 0.1fm Question
audio: /audio/moore26-calibration.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Units, Ratios, and the 0.1fm Question

::: info Engine era: `moore26` scale bookkeeping (Engine v1, frozen at `c3344a6`)
The fm mapping discussed here belongs to the `moore26` contract;
the live engine is `weyl` v5.4 — see [weyl
Findings](/weyl-findings) and [weyl Bounds](/weyl-bounds).
:::

*The honest bookkeeping behind "what does one cell mean in nature's
units" — which constants are real structure, which are conventions,
and what would have to be true for the aspirational scale to stop
being aspirational.*

Companion to the [substrate overview](moore26-substrate), the
[plain-language tour](moore26-tour), and the
[constants catalog](moore26-constants).

## The unit ledger

Everything the engine measures is in four substrate-native
denominations: **links** (cell spacing), **ticks** (update rounds),
**register units** (mass `m`, heat `h`, charge `q`, packet quantum
`nu`, winding `w`, momentum `p`, strain `fluxV`), and pure
**counts** (channels, phases mod 256). There is no fifth currency
and no outside meter stick — instruments are themselves substrate.

The one already-fixed dimensional relation:

```
c = 1 link / tick          (measured, exact, all packets)
```

That pins the space–time ratio. One equation, two unknowns —
link length and tick duration remain jointly free until a second
independent measurement lands. `0.1 fm/link` is the aspirational
guess, not a derived value.

## The substrate's action quantum — hiding in plain sight

The offer-phase law is measured exactly (interferometer harness):

```
op = nu · age   (mod 256)        →  λ = 256/nu links
```

Rearranged: `E · λ = 256 nu·link`. In nature, `E·λ = hc`. So the
substrate already possesses a measured action constant — not
authored, read off an interference law:

```
h_sub · c = 256 nu·links         →  h_sub = 256 nu·ticks
ħ_sub     = 256/2π ≈ 40.74 nu·ticks
```

This is the substrate's Planck constant in the *packet* sector, and
it is the single most important number on this page: every other
calibration hangs off it.

## If link = 0.1fm, everything else follows — with one input

Assume the aspirational scale and watch what falls out:

```
hc = 2π·ℏc = 1239.8 MeV·fm = 12398 MeV·link
→ 1 nu ≈ 48.4 MeV         (256 nu·link = 12398 MeV·link)
→ proton rest energy (938 MeV) ≈ 19.4 nu
```

(The match is against `hc`, not `ℏc` — the substrate's phase law
`op = nu·age (mod 256)` counts the FULL cycle, so `E·λ = 256 nu·link`
corresponds to `E·λ = hc`. An earlier draft of this section matched
against `ℏc` and underreported the nu scale by 2π.)

A proton is a ~19-nu packet — comfortably inside the `nu ≤ 255`
register. The tick: `0.1 fm/c ≈ 3.3×10⁻²⁵ s`. These are
*consequences of one guess*, not independent confirmations. The
point of writing them down: **one clean dimensionless match would
make all of them real at once.**

**The over-constraint, measured.** Two anchors already exist and
they disagree — a clean quantitative answer to the scale question
before any new experiment. The string-break anchor
(`σ = 64 u/link` drained over `r_break = 12` links) against the
action anchor gives a unit-free ratio:

```
substrate:  σ·r_break² / (h_sub·c) = 64·12² / 256 = 36
nature:     σ·r² / (hc) ≈ (0.9 GeV/fm)·(1.2 fm)² / (1.24 GeV·fm) ≈ 1.05
```

The substrate's strings carry ~34× more tension-energy relative to
their action quantum than QCD's — a real structural mismatch, not
a unit error: the sealed ledger prices fracture work at order-`h_sub`
per link-pair, while nature prices it near one quantum of action.
Any single-constant scale match must therefore pick which anchor
to believe; a two-anchor match is ruled out at current constants.

## Temperature at wavelength scale — resolved three ways

The worry: "how can temperature mean anything when size is measured
in wavelengths?" Three answers, each measured, not asserted.

**1. The Kelvin test — already passed.** Absolute temperature is
*defined* by the Carnot relation: T is whatever variable makes
`η = 1 − Tc/Th` true for the best possible engine. The substrate's
heat pump computed `η = 1 − hc/hp` **exactly** from locally-read
registers and stalled when the sink filled — the heat register `h`
passes the defining test of thermodynamic temperature. Temperature
is real in this universe; what remains open is its *size*.

**2. The substrate already has a thermal wavelength — it IS the
size.** Vacuum re-emission mints `nu = h>>3` packets (authored
rule), and the phase law converts `nu` to wavelength. Composite:

```
λ_emit = 256/(h>>3) ≈ 2048/h links
```

A hot cell emits quanta whose wavelength *is set by its
temperature*. "Size in wavelengths" is not a problem here — it is
the mechanism. The Wien product `λ·T ≈ 2048` is a genuine constant
of this substrate.

**3. The honest mismatch.** Nature's blackbody peaks where photon
energy ≈ 2.8·kT — on the *hard* side of kT (λ ≈ 0.36·hc/kT). The
substrate mints `nu = h/8` — emitted quanta carry **T/8**, on the
*soft* side. In dimensionless form:

```
nature:    E_peak/(k_B·T) ≈ 2.82        λ_peak ≈ 0.3·λ_T
substrate: E_emit/(k_B·T) = 0.125       λ_emit = 8·λ_T
```

The substrate's emitter behaves like a classical antenna radiating
*below* the thermal energy, not a quantum blackbody. The `>>3`
authored shift *is* this number — it is the single most
nature-addressable authored constant in the engine. Related gap:
radiated power is `P ∝ T` (mint rate constant, quantum ∝ h),
not `σT⁴`. The Wien displacement direction is right; the power law
and peak position are not — both live in one shift and one rate.

*Update — the `qVacSpec` spectral arms now exist:* `spec&15=15`
replaces the authored shift with a derived floor-coupling
(`odds (h−vacFloor)/h`, zero new constants); bit 4 adds the
`(1+n)` bunching factor (the Bose final-state term); bit 5 sums
3 independent walks — the `ν²` mode-density factor that IS the
three spatial dimensions (Planck photon-count shape, dilute
limit). The point-map diagnosis above remains the default-mode
record; the spectral mode turns the "one shift, one rate" gap
into measurable pieces — see `spectral-forget.mjs` and the
`cavity-bunch.mjs` 4× self-organized condensate.

## Structural ratios — the only honest comparisons

Dimensionless, measured, and therefore comparable across unit
systems without assuming the scale. Ranked by how load-bearing a
match would be.

### Tier 1 — matches already on the record

| ratio | substrate | nature | status |
|---|---|---|---|
| Carnot bound | η = 1−Tc/Th exact | identical | measured (rule is authored; the stall dynamics are emergent) |
| Kirchhoff Y-split | t = 2/3 exactly (50/50 split, amp 0.66) | 2/3 | **emergent** |
| Bennett pinch | force ∝ I², log-log slope 2.00 | I² | **emergent** |
| Ohm's law | I ∝ V to <0.5%, R ∝ L exact | linear | **emergent** |
| Cherenkov angle | ~30° vs arcsin(v/c)=25.5° | arcsin law | analog, ~18% lattice inflation |
| HBT comb spacing | multiples of λ = 256/nu | source-size relation | analog, measured |
| slipstream capacity | **exactly 2** counter-rotating lanes | spin-½ degeneracy | structural echo |

These prove the substrate reproduces *relationships*, not just
shapes. None yet pins the scale — they are all self-ratios.

### Tier 2 — measurable now, would carry real weight

**Knot compactness `R·m` — MEASURED (knot-radius.mjs).** Nature's
sharpest dimensionless statement about a proton: `R·m ≈ 4.2`
(ℏ=c=1); bulk nuclear matter: `R ∝ m^(1/3)`. Result: the substrate
shows **only the packed branch** — two density phases (accretion
haze ~10/cell, bulk ~60000/cell), both `R∝M^⅓`, and **no
Compton-like `R·m = const` structure**. Mass doesn't carry its
size in its Compton wavelength — confinement economics (`E∝1/R`
cost of squeezing) has no analog in the mass distribution. But
the size-energy tie DOES exist in the bond: `geo_gap` emits
`nu = (bm>>2)·2/L²` → **`nu·L² = const`** — a particle-in-box
level spacing (`E ∝ 1/L²`, not QCD's linear confinement). That
is the real structural constant to compare, not `R·m`.

**Dimensionless charge coupling `α_sub`.** At 1-link range the
charge force delivers impulse `≈ min|q|>>4`. Define
`α_sub(q) = F·L²/(h_sub·c) = (q>>4)/256` — the coupling *runs with
charge magnitude* (linearly, not q² as in nature). Setting
`α_sub = 1/137` lands at `q ≈ 31` — a candidate "elementary
charge" calibration point *if* the substrate's charge sector ever
maps to electromagnetism. **Update (Campaigns 3 & 6):** the force
law now exists at both registers — `elec` verified a static `1/r²`
free-space law, and `qMaxwell` closed the continuum version:
`E_y·r_eff² ≈ Q/(4π) = 5215` (`0.2%` at `r_eff = 11`) with a closed
two-octave self-radius threshold (`q = 8` at `push_sh = 10`,
`q = 16` at `push_sh = 12`). `α_sub` is load-bearing against a real
law now — the running-with-q form still wants revisiting under the
Yee lattice's conventions.

**Emission-spectrum location `E_peak/k_BT`.** 0.125 (authored)
vs nature's ~2.8 — see above. Tunable; a match here plus a T⁴
power law would give the substrate a real blackbody law.

### Tier 3 — internal consistency checks (no nature needed)

**The two-action test — RESOLVED.** Packet sector: `ħ_sub = 40.7
nu·tick` (`ω = nu` per tick). Mass sector: `localTime` accrues
`free_·adv` per tick, `free_ = m·cap/16 − armed − txnWork`. Measured
(debroglie.mjs, uniform mass lattice): `dτ/dt = m` **exactly**
(r/m = 1.0000, m=8..128) — at `cap·adv = 16` the mass clock runs at
`ω = E` in the *same phase units* as packets. The actions unify at
the register level, and the phase gate arbitrates absorption by
that clock exactly (`|φ_S − nu·age| ≤ g` verified to the unit).
**But** the coherent phase layer decoheres under load — mass has a
clock, not yet a wave (matches the documented `phase_sync` = 0.09%
overhead). The remaining gap is dynamical coherence, not the
action itself.

**Binding fraction.** String-break mints endpoint mass ∝ tube
length (+127/cell, serial fractures); scar→pair production yields
62.5–64% of scar→mass. Nature's nuclear
binding is ~0.1–1% of rest mass (deuteron 0.12%). If substrate
bound states hold ~10³× deeper fractional binding, that's a real
structural difference to document, not hide.

## What would actually pin 0.1fm

Ordered by evidential weight if it landed:

1. ~~`R·m ≈ 4`~~ — **measured, negative for the Compton branch**:
   mass clouds are density-set (`R∝M^⅓` at haze ~10 or packed
   ~60000/cell). The size-energy tie lives in the bond:
   `nu·L² = const` — a real bound-state spectrum constant
   (box-like, not confinement-like). Its dimensionless value vs
   nature's is the live comparison.
2. ~~**A force law measured at range**~~ — **DONE (`elec`,
   Campaign 3):** unscreened `1/r²` static law + Newton-III +
   Rutherford deflection verified. The dimensionless coupling
   comparison (`α_sub`) now has a real force law to hang on.
   **Update (Campaign 6):** `qMaxwell` closed the retarded piece too —
   dipole radiation measured, and the self-wake runaway bounded by a
   closed `r_0` threshold stable across two octaves (`q = 8` at
   `push_sh = 10`, `q = 16` at `push_sh = 12`).
3. **The action ladder — MEASURED (action-ladder.mjs).** Ring
   cavity mode selection: `nu·C ≡ 0` rows absorb 76–202 of a
   300-packet train vs 29–54 off-ladder — the 256-ring appears in
   survival statistics, a dynamical observable. What remains
   load-bearing: a *bound oscillation* whose measured period is
   `E·T = 256` without a gate imposing it — a knot that ticks at
   its own Compton rate.
4. **A mass ratio between two stable species** — the substrate's
   m_p/m_e equivalent. Species candidates now exist: the shelter
   hierarchy gives two stability classes (1-route = decays under
   the baryon rule, 3-family = stable under both), and the
   composite band sets each object's rest mass where its ratio
   closes. A two-species mass ratio is now measurable.
5. **The T⁴ blackbody law emerging** from mint statistics rather
   than an authored rate.

Any *one* landing is interesting; any *two agreeing on the same
link length* is the moment the scale stops being aspirational.

## What's contextual (and stays labeled that way)

| constant | nature of it |
|---|---|
| 65535 mass/cell page | register width — sets exclusion scale, not physics |
| 256 phase ring | byte arithmetic — sets ħ_sub |
| `h>>3` mint shift | **is** `E_peak/T = 0.125` — authored, tunable |
| `h>>7` drain | entropy-export rate convention |
| all `>>shift` rates | authored timescales |
| 26-stencil, 12 transport | lattice topology — real structure (FCC kissing number *is* 12), but chosen |
| 1/128, 1/64 floors | authored rates |
| 47:161 accretion | measured but mechanism-specific |
| ~92% exclusion density | geometric consequence of page cap |

The rule the whole table obeys: **shifts and register widths are
unit conventions; ratios between measured outputs are physics.**

## Next measurements, ranked

| # | measurement | harness cost | payoff |
|---|---|---|---|
| ~~1~~ | ~~knot R(m) curve~~ — **DONE** (knot-radius.mjs): packed branch only, `R∝M^⅓`; no Compton `R·m=const` — the size-energy tie lives in the bond (`nu·L² = const`) | — | negative for the Compton branch; redirected to bond spectrum |
| ~~2~~ | ~~mass-sector de Broglie~~ — **DONE** (debroglie.mjs): `dτ/dt = m` exactly — actions unify at register level; coherence under load remains open | — | two-action test resolved |
| ~~3~~ | ~~emission P(h) power law + spectrum shape~~ — **DONE** (`vacspec-power.mjs`): `P(h) ~ h^{0.78–1.01}`, no `T⁴`; Wien ratio `0.02–0.03` vs nature's `2.82` — the blackbody gap is characterized, not bridged | — | blackbody gap measured, not closed |
| ~~4~~ | ~~charge force vs separation at L>1~~ — **DONE** (`elec`, Campaign 3): `1/r²` static law + Newton-III + Rutherford | — | first 1/L² law landed |
| 5 | second stable species mass ratio | large (needs spectroscopy first) | m_p/m_e analog |

*Written after the qPackPress / Carnot / gravRad arc (rev ~2123426); updated inline through Campaign 6 (`elec`, `knot-radius`, `debroglie`, `action-ladder`, `vacspec-power`, `qMaxwell`).
Every number traced to `docs/moore26-constants.md`; every claim is
labeled measured, authored, emergent, contextual, or open.*
