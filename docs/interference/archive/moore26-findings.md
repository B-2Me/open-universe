---
title: Moore26 Findings (technical)
audio: /audio/moore26-findings.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Moore26 Findings


*This is the terse technical record. The readable main page —
the same findings in plain language — is the
[Moore26 Tour](/moore26-tour).*

This is the measured record of the current engine — `moore26`, a
Moore/FCC lattice substrate at `0.1 fm` per node where every node
carries `26` registers. Everything below is headless-harness output
against `src/moore26.c`, measured, including retractions. The
concluded campaign arcs live in the archive:
[campaign 1](/interference/archive/moore26-findings-legacy)
(transport foundations → thermal/bunching),
[campaign 2](/interference/archive/moore26-findings-chirality-bell)
(chirality & discrete symmetries → Bell/desc corridors → EOS →
carrier lifecycle), and
[campaign 3](/interference/archive/moore26-findings-scattering-spin)
(mass-spectrum audit → form-factor/cross-section chases →
live-vacuum wave optics → collisions → free-space Coulomb →
spin→energy splitting), and
[campaign 4](/interference/archive/moore26-findings-desc-contact)
(widened `desc[]` + entanglement-active contact →
density-driven decoherence). This page carries the standing
scoreboard — the deviations table, the architectural walls, and
the open-items queue — plus any campaign in flight.

<!-- Convention: this page carries the **current** campaign only. When
an arc concludes, its sections move to the campaign archive — don't
keep appending legacy in place. If the page outgrows a single
campaign, it becomes an overview with per-campaign sections. -->

## Campaign 5 — `qWaveGuide` (two-layer wave–particle coupling)

Campaign 5 asked whether the engine's two disjoint radiation layers —
discrete `packet[]` quanta and the continuous `flux/fluxV` lattice
wave — can be coupled locally under one exact energy ledger without
losing single-shot click exclusivity. The coupling is `qWaveGuide`:
the wave runs two sub-steps per tick (front speed `~sqrt2` cells/tick,
matching the packet's FCC edge-hop rate), and each tick a flight
packet draws its hop channel from the local wave field. Dial packing:
bits 0-7 set the per-hop steering probability `p_steer/255` (`0` =
unsteered), bit 8 switches pure-Poynting to intensity-weighted hybrid
(`0x2ff` vs `0x3ff`), bit 9 enables on-shell bath top-up, bit 10 is
the wake-split staging, and bit 11 is the wave-only sentinel —
`0xa00` (`0x800|0x200`) is the ballistic control because `p_steer = 0`
while the two-substep wave stays live. Every wave-energy change — rounding dissipation, boundary
damping, thermal kicks — is booked at `W_QUANT = 2^20` wave-energy
units per lattice unit into a per-site remainder bank that settles to
heat, keeping `matter + packets + waves + remainders + exports`
bit-exact (`resid == 0` every tick). Trials decorrelate via a
per-trial `qSeedSalt` folded into `rand_site` (replacing `k*37` idle
ticks — shot cost `~150s -> ~7s`).

**Stage 1 — single-shot beamsplitter and the ambient floor.** A lone
quantum launched with a funded wave wake at a two-arm barrier clicks
exactly once (zero multi-detector coincidences, `SPLIT = 0`). When the
packet arrives below the detector's resonant line because part of its
launch energy went into the wake, an on-shell settlement draws the
difference from the local ambient bath: warm bath `-> ev89 = 13`
thermal units top-up, `w = 61` deposited; the identical shot in cold
zero-heat vacuum starves (`0` clicks, `ev90 = 6` refused confirmations).
A mutually conserving two-layer model requires a persistent non-empty
ambient floor.

**Apparatus separation.** Three confounds were isolated and fixed
before production: massless committed winding is a lossless `n =
sqrt(2)` dielectric for waves but was packet-opaque — opacity and
bare-site capture now gate on `(!qWaveGuide || mass > 0)`; the
detector screen sat at `mass = 128 >= VWALL = 16`, making it both a
Dirichlet wave mirror and a `dx = +1` steering repeller — Stage 2 uses
the ladder `DETM = 128 < VWALL = 200 < EMASS = 240` so the screen is
wave-transparent, steerable-onto, and still resonantly absorbing;
and knot `thetaDeg` read unwrapped torus deltas plus had no bare
control — `dy`/`dz` now wrap `+-H/2`/`+-D/2` and every knot dial runs
a `bare` (no-composite) arm (`0x2ff` slits went `0/10 -> 9/10` clicks
on the fixed ladder).

**Stage 2 measured results.** *Prism:* full-strength steered quanta
refract through the transparent wedge — `0x2ff` shifts the landing
centroid `+2.72 +- 0.68` cells (`4.0` SE, `theta ~ 15.2deg +- 3.6deg`),
`0x3ff` `+1.67 +- 0.65` (`2.6` SE, `~9.5deg +- 3.6deg`), bracketing
the `12.7deg` Snell target; `0xa00` is exactly `0.00` and `0x23f` is
null (`-0.82 +- 0.89`) once unsteered wrapped arrivals are excluded.
*Double slit:* `0x3ff` resolves two fringes (`5.3`/`5.6` clicks/bin
satellite+central) split by a sharp `y = 9-11` null (`1.0`/bin,
`y = 10` zero) — `70%` visibility (`0x2ff`: `44%`); the Andersen-Bohr
central wall fills the null `3x` (`3 -> 9` clicks, both dials) and
collapses visibility to `17%` (`0x3ff`; `0x2ff` reads `-15%`). The
matched empty-slit control
(`--cl2`, gap1 closed with launch fixed — a slit the packet never
enters) cuts survival `78-88% -> 52-53%`, drains the central ridge
(`72% -> 29%` at `0x2ff`, `78% -> 42%` at `0x3ff`), and floods the
`y = 18-21` null (`4% -> 23%`, `2% -> 21%`) — the closed slit's wave
measurably steers clicks it never carries. *Knot (bare-subtracted):*
raw `thetaDeg` retires (`39-46deg` appears on bare — plane-wave
launch alignment); what survives is real absorption (`0.24-0.83x`
bare survival), shadow-edge redistribution (`L1 = 0.38-0.79`; `0x3ff`
at `b = 2` clears `y = 11-17` from `16` clicks to `0`, `Dy_circ =
-7.4`), and the predicted horizontal-lock inversion (`0x2ff`/`0x3ff`
at `b = 6` graze the `r = 4` halo rim -> `0.24-0.29x` survival vs
`0.74-0.83x` at `b = 2`). *Cross:* matched dual beams show no
survival penalty vs their own guided lone-beam controls (`65%` vs
`61%` at `0x2ff`; `57%` vs `61%` at `0x23f`) — 3D wake crosstalk is
bounded at `~0-10%`, not a wall; the `mismatch` row stays flagged
(lone controls ran at base `t0` only). *Embath:* survival declines
monotonically with bath noise (`52.7% -> 47.5% -> 42.5% -> 35.0%`),
the central fringe flattening entirely (`max bin = 1`) at `SNR ~ 20:1`.

**Honest ceilings.** Guided packets launched through the lower slit
never cross the central destructive null into the upper satellite
(`0` clicks at `y >= 22` under full-strength steering) — pilot-wave
streamline non-crossing, not full Born-rule sampling. The knot shows
absorption + redistribution but no far-field elastic `d sigma/d Omega`
rings in the packet sector. Steering requires a non-empty ambient
bath for sub-resonant settlement. And the two carriers remain distinct
registers — the wave steers the packet; they are not one quantum.

## Campaign 6 — `qMaxwell` (discrete Yee-lattice Maxwell sector)

Campaign 6 adds the gauge/vector field Wall 2 was missing: a
staggered `E`/`B` Yee lattice living in new scratch registers
(`maxE`/`maxB`, edge-staggered `E`, face-centered `B`), run as two
pre-shifted sub-steps per tick — Faraday (`B -= curl E`) then
Ampère-Maxwell (`E += curl B - J`) — with an ohmic sponge on the
openbox shell and every field-energy change booked to the same
`W_QUANT = 2^20` remainder bank. Charge motion hooks J on **every**
charge-write path (`add_edge_J` applies immediately with Ampère
booking; harness `J_add` keeps the physical antenna lag), and
every point mint/destroy of charge carries a symmetric two-ray
Dirac string (`mx_mint`) so the field arrives *with* the charge —
`divE - Q·(charge + chargeFlight) - rho - divJ_pending == 0` holds
bit-exact while the ambient bath sheds, transports, and lands
charge quanta. Harness: `script/cascade/maxwell.mjs` (5 arms);
native smoke `test_m26max` (7-arm matrix).

**Ledger sealing.** `inv() = H_EM + rem + W_QUANT·(heat + mass +
packetNu + strainBank + ev44 + qKickSink + exports[0,1,2])` is
bit-exact for
200 ticks on all 7 native arms and both wasm openbox arms —
`dI = 0`, `divB = 0`, `divE = 0`, including a moving carrier
crossing the openbox shell. Sealing it required four real engine
fixes: in-flight `nu = 0` packets count `nu||1` (matching the
export booking); the odd-mass export's funded-wear toll is paid by
`qExport[1]` when the destination stays empty; funded momentum
kicks credit `qKickSink` (split off `ev44` in Stage 2 — kinematics
is a one-way sink, `|momentum|` itself is excluded from L, and
`ev44` stays a pure heat drain); and `qExport[3]` (charge export) is
excluded from the energy invariant entirely — charge was never
energy in the trimmed ledger. Charge terms (`|charge|`,
`|chargeFlight|`) are likewise excluded: mints are funded by
`mx_mint`'s booked string energy, not by a charge-energy term.

**Stage-1 arms.** *invariants:* exact (above). *dipole:* a `PER = 8`
driven z-dipole on 64³ radiates — time-averaged radial Poynting
flux `S_r` is outward at `r = 16 = 2λ` (`+1344` eq vs `−247`
pole → polar null ratio `0.075`), `mid/eq = 0.40` vs ideal
`sin²45° = 0.5`, `Ez²/E² = 0.70` z-polarized, exact `x↔y`
mirror symmetry; `⟨|E|²⟩` was rejected as the angular observable
(the pole carries strong reactive `E∥z` at zero flux — the flux
gate is the honest one). *coulomb:* 6/6 directional — same-sign
probe pushed `+y`, opposite-sign `−y`, C-symmetric; `F·r²`
lands `8–30k`, flat within the known profile wobble (hop
quantization noise). *lorentz:* neutral carrier ballistic
`(16,16,0)`, exact `q↔−B` trajectory symmetry, sign-sensitive
curvature. *selfwake:* `q = 0, ±1` carriers fully bounded
(`pmax = 80`, zero growth) — the push does not self-fire.

**Stage-2 remediation.** A second audit pass closed one
cross-campaign regression plus three of the four runaway causes:

- *Regression sealed:* funded confirm-kicks now credit a dedicated
  `qKickSink` (inside `ledger_get`/`ledger_part`, `ledger_part(11)`)
  instead of `qEvents[44]` — `ev44` is restored to a pure
  heat-drain counter. Campaign 5 verified intact: `wave-guide.mjs`
  `--arm=ledger/cold/beamsplit` all `resid == 0`,
  `heat-conduct.mjs` `deficit == ev44` to `0.002%`.
- *Dirac-string chunk marking:* `mx_mint_do` marks every chunk
  along the string, not just the source vertex — vacuum-skip no
  longer freezes outer string segments on tick 1.
- *Stale-site push:* the Lorentz push previously ran before the
  Yee substeps reading `grid_current[si]` *after* Phase 1c had
  moved the carrier to `ni` — the kick landed on the vacated
  cell while `ni` felt nothing. It now runs after the substeps on
  post-hop `grid_next`.
- *Harness:* `boot()` sets `vac_rate(0)` — `qVacRate = 64` was
  boiling the Dirac string's `~1e5` relaxation-heat units into
  `nu = 255` noise packets that armed, confirmed, and kicked the
  carrier (`ev44 = 105768` with no external drive). `armSelfwake`
  now dresses and relaxes the field `80t` push-off before
  injecting `p0 = 80`; `armCoulomb` re-boots per radius
  (`relax = 120`) and reads raw `E_y·r²` plus the conserved
  grid-wide signed `p_y` — the probe still hops (the odd-cell
  ledger-clearing relay is always on, `qmom` gates a different
  path), but momentum follows the moved mass fraction
  proportionally, so the lattice total is the integrated impulse.

*Stage-2 arm results:* `armCoulomb` is now clean —
`E_y·r² = 3600, 3744, 4032, 4300, 6696, 4214` (flat within ±8%;
the r=12 bump is a sponge standing-mode, the earlier ±40% wobble
was pure harness artifact: vac_rate boiling + grid reuse +
mid-measurement probe hops). Better still — the parity bump that
places probes on odd cells means the *true* distance is
`r_eff = r + 1`: re-scaled by `r_eff²` the field hits the exact
continuum Gauss coefficient `Q/(4π) = 256·256/(4π) = 5215` to
`~2%` across `r_eff = 7..11` (`5096, 5103, 5203` — `0.2%` at
`r_eff = 11`), falling off only in the near-field lattice grain
(`+7.9%` at `r_eff = 5`) and at the rim (`−7.2%` at `r_eff = 15`).
Local integer curls + a 1D Dirac string recover the `1/(4πr²)`
coefficient with no Poisson solver. Direction `6/6` at `+q` and
`5/6` at `−q` (at `r = 4` the attracted probe physically falls
through the source — the pinned test-charge idealization, not a
sign violation). New `--arm=poynting`: a `nu = 64` packet launched on
ch6 `(+1,+1,0)` into the dipole's equatorial wavetrain steers off
the vector `S = E×B` hook (`qMaxwell 0x40`) — `ev88 = 13` steer
events, lateral drift `17 → 6` vs unsteered ballistic. *selfwake
`r₀` sweep* (`push_sh` rescales the classical self-radius
`r₀ ~ 4·q²·MQ_SCALE / (4π·2^push_sh·m)`):

| `push_sh` | `q = 8` `pmax` | `q = 16` `pmax` | `r₀(q=8)` | `r₀(q=16)` |
|---|---|---|---|---|
| 4  | 326 runaway | 1940 runaway | 1.3 cells | 5.1 cells |
| 6  | 182 runaway | 306 runaway  | 0.33 | 1.3 |
| 8  | 182 runaway | 186 runaway  | 0.08 | 0.33 |
| 10 | **80 bounded** | 186 runaway | 0.02 | 0.08 |
| 12 | **80 bounded** | **80 bounded** | 0.005 | 0.02 |

At `push_sh = 10`, `q = 8` goes fully bounded (`pmax = 80`, zero
growth) — the `r₀ < 1` cell threshold is the dominant instability
knob, matching the classical Abraham-Lorentz scaling
`r₀ ∝ q²/(m·2^push_sh)`. The mechanism is the kick's integer
truncation: `sshift64(Fe, push_sh)` drops residual self-field
kicks `|q·Ec_self| < 2^push_sh` to zero — `q = 8` clears the
`2^10` floor while `q = 16` (4× the `Fe`) still crept
(`80 → ~274` over 60 ticks). The `q²` prediction closed across
two octaves: **`push_sh = 12` bounds `q = 16` cleanly**
(`pmax = 80`) — the weak-coupling limit is stable by
construction. Comparisons: the local 1-site stencil (dial
`0x100`) never stabilizes even at `push_sh = 10` (`q = 8`: 180,
`q = 16`: 374 — the 19-point dilution is load-bearing, not
cosmetic); 3 Yee substeps (dial `0x200`, `c_EM = 1.5 > √2` puts
saturated FCC hops inside the light cone) are bit-identical —
the residual is not a superluminal-hop Cherenkov shock.

**Remaining open item:** only the moderate-coupling band
(`|q| >= 8` at `push_sh <= 8`) still exhibits the runaway —
a bounded instability window whose upper edge is now a measured
constant, not a mystery. `RUNAWAY-KNOWN` remains the harness
verdict at default `push_sh = 4`.

**Stage 3 — vector-Poynting slit test (Wall-1/Wall-2
unification).** Does steering on a *real* `S = E×B` field
(curl-coupled Yee sector, `qMaxwell 0x40`) beat Campaign 5's
scalar-gradient steering? `wave-guide.mjs` gained `--em=1`
(`driveSrc` swaps `fluxv_set` for `maxwell_J_add`, z-axis square
wave `T0 = 4` → `λ = 4`; `boot2` arms `qMaxwell = 0x10|0x40`),
`--srcgaps=1` (two coherent J dipoles AT the slit-gap positions
`{XBAR2,12,16}`/`{XBAR2,20,16}` — the true Young analog; the mass
barrier is a `qVacWave` obstacle `maxE` ignores anyway), and
downstream launch `--lx=14` (a packet launched upstream of driven
point sources orbits the near-zone `S` vortex and never lands).
A field probe (period-averaged cell-centered `E×B` at the det
plane) confirms the wave carries genuine fringe structure:
`S_x` maxima at `y ≈ 16` (central, `~1.1e3`), `~8.5`, `~23.5`
vs near-zero minima at `y = 12, 20, 28` — fringe spacing
`Δy ≈ 7.5` vs continuum `λL/d = 4·11/8 = 5.5` — and `S_y`
converges toward each maximum band (the steering funnel).

*Results* (200 shots each, dial `0x2ff` vs `0xa00` unsteered):

| config | clicks | lost | landing histogram |
|---|---|---|---|
| EM 2-source steered | 129 | 71 | **unimodal at `y = 16`** — the central `S` max (94% in `y∈[14,18]`, peak 35) |
| EM 1-source steered | 76 | 124 | broad diffuse `y ∈ [7,23]` — no focus |
| EM unsteered | 194 | 6 | ballistic `y = 24` |
| scalar slit steered | 103 | 97 | broad noisy multi-modal `y ∈ [0,20]` |
| scalar unsteered | 191 | 9 | ballistic `y = 24` |

*Findings:* (i) packets land where `S` is maximal — and the
single-source control proves it is *interference* steering, not
attraction toward a source: one dipole's radial `S` only
antiguides (62% loss, diffuse spread) while the two-dipole
interference minimum funnels into the central maximum (36% loss,
tight focus). (ii) Vector-`S` capture is sharper than scalar:
unimodal `σ ≈ 1.5` cells vs the scalar arm's broad multi-modal
scatter — `E×B` gradients scale as field² and keep one outward
sign per wave half-period, where `-Σv·df` wobbles. (iii) The
load-bearing dial bit under EM is bit 9 (`0x200` bath top-up),
NOT bit 8 (`0x100` hybrid weight): `p_steer`-only dials
(`0x7f/0xbf/0xff`) lose 100% because steered arrivals land on
unworn det-wall channels, pay the `−1` paving toll, and arrive
at `nu = 63` — failing Phase 3's exact-line `geo_gap` resonance
(`nu % line != 0 → starved`, ev90); top-up covers deficits
`≤ line/4` from wall heat (ev89) and restores landings at every
rate — `0x27f/0x2bf/0x2ff` = `31/38/39` clicks of 60 with the
focusing sharpening monotonically (`0x27f` diffuse `y∈[9,26]`
→ `0x2ff` tight `y∈[14,18]` peak 16). The hybrid bit is a no-op
under `--em=1` anyway: its `√U` builds from `flux[]`/`fluxV[]`,
which are identically zero when `J_add` drives (`U ≡ 1` — a
uniform `w>>7` rescale the proportional draw can't feel).
(iv) Pathology: driven-sheet near zones (full `x = XSRC2` plane,
the prism's collimated band) trap steered packets in orbits —
the fringe test needs point sources at the slit plane and a
downstream launch. (v) **EM prism is a clean null**: `bare` ≡
`wedge` bit-identical (`ev88 = 232` both, centroid 14.5) —
committed winding is not an EM dielectric. `qMaxwell` needs its
own matter coupling (charged sheets as mirror/dielectric) before
a Snell test means anything. **[Closed Dec-18: `qDielectric`
bound-charge permittivity refracts the EM beam — see the open
items queue; `+5.6` cells at `eps=2`, TIR at `eps=5`.]**

*Apples-to-apples:* the EM run launched post-slit (`--lx=14`,
10 hops to screen); Campaign 5's matched post-slit scalar run
(`slits-gap`, `--lx=12 --delay=6`, dial `0x2ff`) gives the fair
baseline — `78–88%` survival, `72%` of clicks in the central
ridge `y∈[13,17]` — vs EM `64.5%` survival, **`94%` of clicks
in `y∈[14,18]`** (73% within ±1 of `y = 16`). Tighter capture,
comparable survival.

## Pre-Campaign-7 baseline — three characterization harnesses

Before Campaign 7 alters moving-composite and dimer mechanics, three
self-asserting harnesses froze the `0.1–409.6 fm` physical baseline
on the Campaign-6 engine (`rev=d3853cd`, zero `moore26.c` changes):
`script/cascade/disp-aniso-3d.mjs`, `cherenkov-wake.mjs`,
`string-break-thermo.mjs` — each writing machine-readable JSON with
gates under `results/pre-c7/`, each with a `--fault=` planted-fault
control that must exit 1 (all four verified).

**Exp 1 — dispersion & anisotropy (`disp-aniso-3d`).** 64³ periodic
box, three rays `[001]/[110]/[111]`, standing-wave projection +
leapfrog/Prony ω extraction. *qWaveGuide* (`vac_pol=3, wave_guide=2048`):
`c0 = 1.4142±0.001` on all rays (predicted `√2`); `b = {−0.0432,
−0.0593, −0.0702}` vs analytic `b_FCC = {−1/24, −1/16, −5/72}` —
inside 10%, strictly ordered `[001]>[110]>[111]` ([111] slowest).
*qMaxwell* (`0x10`): `c0 = 0.9998`; `b = {−0.0641, −0.0223, −0.0076}`
vs `b_Yee = {−1/16, −1/48, −1/144}` — the **opposite** ordering
`[111]>[110]>[001]` ([111] fastest), matching the theoretical
sector-mirror prediction. LCP/RCP degenerate — `ω_f` bit-exact
across `h = ±1` on all 12 modes (now a real measurement:
travelling-wave `B = k̂×E` seed on a torus-periodic carrier,
fixed phasor normal equations; the original test was vacuous —
non-periodic `[110]`/`[111]` seed phase, sign-flipped `<p1|p2>`
and `<p2|M>` terms, no divergence gate). `resid = 0` and
`divB` preserved bit-exact on every run (rounded seeds keep
their t=0 residue); `divE ≤ 8` (integer-rounding floor on
multi-axis polarizations, amplitude ~4000). *One
documented shortfall plus one resolved:* (i) the `409.6 fm`
corridor exposes a **wave-sector quantization
floor**: `wave_step` freezes any mode with `|lap| < eps = 8`
(integer `lap/eps` step), and a plane wave's `|lap|max = 4Ak²`
puts `k_floor = √(2/A)` — `λ_max ≈ 240 cells` at `A = 3000`, and
even at the int16 ceiling `A = 32767` only `~800 cells ≈ 80 fm`.
The waveguide simply cannot carry a `4096`-cell mode — the solo
`m=1` probe reads `frozen: true` (an earlier `c = 0.186` report
was a golden-section bracket escape, now clamped and flagged
`pegged:lo`); the
`qMaxwell` corridor *does* resolve it — `c(m=1) = 0.999885`,
`0.012%` off `c = 1.0` at full `409.6 fm` wavelength.
(ii) the `a1` linear-LIV coefficient is **fit-spec-dependent at
the extraction floor, not a signal**: a `{k²,k³,k⁴,k⁶}`
diagnostic fit shows the bare 3-param `a1` was absorbing the
missing even-order tail — `mx[110]` `+1.11e-3 → −2.8e-4` and
`mx[001]` `+1.51e-3 → −5.9e-4` once `k⁶` is modeled, while the
waveguide's `a1` swings the other way (`wg[001]` `+5.3e-4 →
−3.2e-3`) on collinear `k³`/`k⁶` regressors. The gate now
requires a robust nonzero `a1` in **both** specs before it
fails — none survives.

**Exp 2 — Cherenkov wake (`cherenkov-wake`).** Single odd carrier,
`mass = 200, q = 8`, `p3 ∈ {0..400}` × 8 seeds on 64³, `T = 40`.
Neutral arm tracks `v = √2·min(1, p3/200)` within Bernoulli σ.
Superluminal `v = 1.414` (arm A, `c_EM = 1.0`) vs subluminal (arm B,
`0x210`, `c_EM = 1.5`): dress-relaxation-subtracted `ΔH_EM`
ratio `= 1.86` — a real but *sub-threshold* excess (gate `>2`;
arm B sits only 6% under its own light cone, so it radiates
near-threshold itself). The directional signature is decisive:
**trailing wake `B/A = 2.70×`** energy asymmetry — the conical
Cherenkov wake is unambiguous even though the total-energy ratio
is diluted by per-hop `J` deposits (~equal in both arms). (The
`17.26×` originally recorded was inflated — `fieldScan`'s
ahead/behind split wasn't torus-wrap-aware and misbinned the
near field across the seam.)
**Radiative drag is structurally inert**: `Δp3 = 0` at every
setting — `ev91/ev92/ev93 = 0` always; the 19-point self-wake
stencil averages the carrier's own field to ~0 at its position,
so the Lorentz push never engages (confirmed identical at
`push_sh = 0` and `= 10`, and `energy_mass = 1` parity row
matches arm A bit-for-bit: `ΔH = 227.4M` at `p3 ≥ 200`).
Historical: arm B once recorded `dP3 = +1` at `p3 = 400` — raw
`p/m` velocity (`2.0c`) fed `q(v×B)` while the hop scheduler
saturates at `√2`; `Fe+Fb ≥ 2^push_sh` deposited `ka = +1`
while `ke = kb = 0` hid it. `|vel|` now clamps at `√2` and
`ev93` counts total impulse directly (rev ≥ c3344a6).
**Discrete-hop bremsstrahlung cutoff**: arm B's `ΔH_EM` rises
`68.7M → 184.5M` through `p3 = 170` (`v = 1.20`, hop duty
`~0.87` — jittery start-stop hops radiate), then **drops to a
flat `173.5M` for all `p3 ≥ 200`** (`v = √2`, duty `= 1.00` —
uniform 1-hop/tick motion emits nothing). Arm A's
`190.6M → 227.4M` rise over the same window isolates the pure
Cherenkov excess.

**Exp 3 — string break & thermal melting (`string-break-thermo`).**
Static `{1,1,0}` saturated tubes, `L ∈ {6..20}` × `qSat ∈
{96,128,160}`: `ev6` fires iff `len ≥ 12` — the Phase-7 head-detector
**hard gate**, identical across all three saturation gauges — the
break length is structural, not energetic (`R_break` audit records
`L·σ/(2E_end)` accordingly). Fracture ledger exact:
`2·endMass + 128 = wDrain`. **L = 13 ledger anomaly — FIXED
(rev ≥ 0269877)**: the odd-length fracture `+128` mint
(`resid = 2^27`) was the offer-decline path thermalizing
`nu → heat (+127)` plus a stray `+2` winding vs `−1` packet nu
under the `nu||1` convention; the conservation sprint closed it
and `resid = 0` at `L=13` on all three `qSat` gauges. Arm 3B:
`qBathEq` does *not* cleanly melt — `ev79` erosion at low `T0`
inverts to `ev80` investment at `T0 ≥ 1024` (bath pulls lanes
toward `w̄ = T0>>batheq`), and `ev6` fires at `T0 = 4096` on the
closed `batheq2/3` arms from inflation-driven saturation.
**`T_melt ≈ 1093` retracted (harness artifact)**: the planckbath
`wBulk` order parameter summed all 26 winding channels while the
compare arm counted only the tube's own ch 6/7 — bath-invested
winding on unrelated channels fake-crossed the 10% threshold.
With `wBulk` restricted to ch 6/7 the open arm shows NO crossing
in 200t (`min dW = 61.2` of `240` at `T0 = 4096`); the tube core
erodes (`dW 226 → 61` over `T0 = 1024 → 4096`) but does not melt.
`resid == 0` now gates every arm including `vac_spec = 47`
(`92/92` pass, rev ≥ bfe5d43) — the earlier "resid growth is
telemetry" remark was stale: vac emission is heat-funded. Lattice
`T_melt` unmeasured; LQCD `~0.629` comparison withdrawn.

**Gate score:** `disp 76/76` (LCP `divE ≤ 8` + `divB`-preservation
gates added; the `a1` gate now requires a spec-robust nonzero
coefficient, and the corridor `m=1` gate asserts the frozen-floor
reading instead of a phantom `c`),
`cherenkov 131/135`, `string-break 92/92` — every remaining
cherenkov failure is a documented finding above (sub-threshold
ratio, inert drag).
Fault controls: `aniso_flip` fails the flipped ordering,
`bad_div` fails `divE = 0` on all three rays, `zero_charge` fails
the superluminal ratio + wake gates, `no_bath_coupling` fails
melting (tube frozen at `dW = 240`) — all exit 1.

## Decoherence-vs-CHSH cliff — `desc-cliff` (Verification Arm (b) baseline)

The clean-room descriptor spec
([contractive-descriptor](/contractive-descriptor)) gets its
decoherence-vs-CHSH cliff measured on the CURRENT engine first —
`desc-cliff.mjs` rides the `path-bell` holonomy corridor
(`S = 2.8281` vacuum baseline reproduced, `ev87 = 0`) with a
controlled native bath: `ρ` parked heat cells adjacent to wing A's
start cell (`heat > 0` counts as `qDescDecoh` occupancy without the
mass-merge lump risk), held `L` ticks before momentum arms —
`N = ρ·L` kick-exposures, identical across `A0`/`A1`. Wing B parks
the same ticks in vacuum (zero kicks, det timing preserved).

**Slab arm (`S_direct`, `ang = 8`, trials=4–6/cell):** a parked
slab is `ρ` fixed bath modes kicked `L` times *coherently*
(`U^L = exp(−i Lθ_eff/2 · P X_e)`, `θ_eff = atan(49/251) = 0.1929`
from the engine's Q8.8 `c8/s8`). Mode-1 tracks
`√2(1+cos^ρ(L·θ_eff))` to ~1% everywhere — the `0.475` at
`ρ=1,L=12` is `cos(12θ_eff) = −0.68 < 0` and the `2.04` "recurrence"
at `ρ=2,L=12` is `cos²(12θ_eff) = +0.46` — coherent rotation of a
few fixed modes, NOT faster-than-unitary truncation decay (that
interpretation, and its "Q8.8 truncation-floor" mechanism label,
were wrong). `--fresh` cycles `ρ` cells through a 15-cell pool each
tick → `ρ·L` independent modes → `S` tracks the independent-mode
`cos^N(θ_eff)` curve instead (`2.62` at `N=8`, `2.36` at `N=16`,
`ρ=2`). Mode-2 isotropic (3 shared-etag kicks/exposure) still
depolarizes to `S ≈ 0` by `N ≥ 32` at `ρ = 8`. Caveat: `ev87`'s
`amp²>>8` banking is blind to `|amp| ≤ 15`, so light capacity
pruning fires invisibly — the spec now banks unshifted `amp²` in
`u64`.

**Eraser arm (`S_rev`):** same exposure, second `L` ticks at
`ang' = 256−ang` (`fsin8` folds give `s' = −s`, `c' = c` bit-exact —
true `U†` on the same etags): `S_rev = 2.78/2.77/2.71` at
`N = 8/16/32` parked where `S_direct ≈ 2.4/1.8/1.4` — the forward
decay is ~93% *reversible* entanglement dilution. The **`--fresh`
grid (independent modes) pins the stable-facts threshold**
(`S_rev < 2`): mode-1 `ang=8` does NOT cross by `N=15`
(`S_rev = 2.61`, `ev87 = 0` — pruned `s^k` tails too small to
matter); mode-1 `ang=16` crosses between `N = 12` (`2.099`) and
`N = 15` (`1.917`) with `ev87` climbing `0 → 166`/tr and `nt`
hitting the `16`-tag dict cap; mode-2 `ang=8` crosses between
`N = 8` (`2.005`) and `N = 10` (`1.740`); mode-2 `ang=16`
crosses between `N = 2` (`2.59`) and `N = 4` (`1.679`) and
reaches `S = 0.0000` at `N = 15` (`ev87 = 275`/tr). Thresholds
`(mode, ang) → N_c`: `(1,16) → ~14`, `(2,8) → ~9`,
`(2,16) → ~3`. Caveats: the mode-2 eraser isn't an exact `U†`
(within-tick kick order `X,Y,Z` isn't reversed on the return
leg), so its `S_rev` mixes true irreversibility with imperfect
inversion; and `ev87` under-reports (`amp²>>8` is blind below
`|amp|=16`, where pruned tails live). These are the moore26
baseline numbers the clean-room Q1.14 descriptor's Arm (b) run
compares against.

**DFS arm — VERIFIED (earlier "no protection" run was a triple
harness bug):** on the true three-block `|Ψ−⟩` singlet
(`⟨XX⟩=⟨YY⟩=⟨ZZ⟩=−1`, `Y = iXZ` populated on both wings), both
wings dwelling on the same shared bath cells (identical `etag`s,
mode 1): `S = 2.80–2.82` at `ρ=1` through `N = 6`, and
`2.74/2.72/2.63` at `ρ=4` through `N = 16/32/48` shared kicks —
`(Z_A+Z_B)|Ψ−⟩ = 0` is exact under same-`etag` kicks, and the
`s²⟨Y_A Y_B⟩ = −s²` term supplies the cancellation. A parked
slab's term count saturates at `2^(ρ+1)+1` (`X_e²=I` + `Dst`
merging), so `ρ=4` holds `33 ≤ 38` terms forever and the DFS
never hits capacity. The earlier `S = 1.35` run minted `|Φ+⟩`
(`+1,−1,+1` — super-decohering at `cos 2θ` under a shared Z
bath), left `Y` empty (no cancellation term), and applied Bob's
`π/4` analyzer rotation pre-dwell (leaving the `m_z = 0`
subspace); a second false-negative (`2.27` at `ρ=4,L=4`) came
from repacking the `RY2`-rotated `50`-term record into the
`38`-slot cap — `RY2` now applies pre-holonomy in memory at
benchB (probed `M26ROT[g]` conjugation), so no >38-term record
is ever stored. The `k ≥ 5` DFS capacity wall needs `> 4` mutual
neighbors — only 4 cells are adjacent to both starts, so that
wall is out of this corridor's reach (a one-sided `ρ ≥ 5` parked
slab does hit `2^6+1 = 65 > 38`; see slab `ρ = 8` rows where
`terms = 38` saturates and `ev87 = 3`/tr fires).

**Razor arm:** local scalar commit at benchA — sample `±1`, write
a definite Z-eigenword on the SAME shared tag — severs the joint
contraction: `S = 0.0000` exactly (`29` meets). The corridor
contracts Z-blocks only, so merely dropping `X`/`Y` leaves the
shared-tag `Z` words untouched and `S` stays `2.8281` — a commit
must scalarize the shared word itself, and once it does there is
no residual classical correlation (the committed wing's
contraction with B's off-diagonal words vanishes). The
outcome-label invariant is the load-bearing piece.

Data: `results/cliff-m1-a8.json`, `results/cliff-m2-a8.json`,
`results/cliff-eraser.json`, `results/cliff-dfs2.json`,
`results/cliff-razor2.json`, `results/cliff-fresh-m{1,2}-a{8,16}.json`,
`results/cliff-fresh-eraser-m{1,2}-a{8,16}.json` (rows: `{arm,
mode, ang, rho, L, N, S, Spred, ev87/tr, ntMax, termsMax, met,
drops}`).

## Clean-room descriptor — `desc_clean` (Q1.14 spec implemented + certified)

`src/desc_clean.[ch]` implements
[contractive-descriptor](/contractive-descriptor) as a standalone
float-free module: 256 B record (`8B header + 16×u16 dict +
36×{i16 Q1.14 amp, u32 word}`), period-`102912 = 402×256` Q1.14
sine table with coin guard (`c14²+s14² ≤ 16384²`, deflate-only),
unshifted-i64 numerator merge-before-prune with a single
`sshift(·,14)` per merged term, `W = 8` bath-weight cap before the
top-`|amp|` prune, tag GC (free-slot reuse), unshifted `u64 ev87`,
`(ni, world_ax)` 15-bit bath hashing, and exact-`U†` mode-2
inverse legs (reversed `world_ax` order when `ang > 128`).
`src/test_desc_clean.c` is the self-asserting verification suite
covering all three §7 arms (`gcc -O2 -Wall desc_clean.c
test_desc_clean.c -o dct -lm`; `./dct --arm=all`). `src/moore26.c`
stays frozen at `c3344a6` — this is the bravais3 reference, not an
engine patch.

**Arm (a) algebra & tag cert:** `10,000` random kicks over `84`
generated records (dict-full, colliding-word `Parseval` stress,
GC-reuse) — `Δ‖q‖² ≤ 0` bit-exact on **every** kick; the
merge-in-i64-then-single-shift pipeline makes contraction
unconditional (the spec §4 colliding-word case that minted `+371`
norm² under termwise truncation now banks correctly). Swap cert:
`64` pairs on 15-bit `(site⊕counter)` birth tags — `0` unintended
collisions, `contract = −12` on all `64` (moore26's `11.9%` 8-bit
floor is gone).

**Arm (b) cliff:** fresh-mode slab tracks `√2(1+cos^N θ14)` to
`≤ 0.0004` absolute (`th14 = ang·402` is exact — no `ang = 16`
half-integer rounding asymmetry). Exact-`U†` eraser `S_rev < 2`
thresholds: `(1,16)` `2.0896 → 1.8589` between `N = 12 → 15`;
`(2,8)` `2.0929 → 1.7859` between `N = 8 → 10`; `(2,16)`
`2.8042 → 1.9880` between `N = 2 → 4`; `(1,8)` does not cross
(`2.64` at `N = 15`). Same windows as the moore26 baseline but
with **stronger** mode-2 revival (`(2,16)` `N = 4`: `1.988` vs
`1.679`) — the reversed-axis-order return leg removed moore26's
imperfect-inversion component. `ev87` banks true evicted norm²
unshifted; `f = (evF+evR)/‖q0‖² ≤ 1` everywhere (max measured
`0.9942` at `(2,16), N = 15` — contractivity forbids `f > 1`).
**The revival obeys an exact parameter-free projection law:**
with `fF = evF / ‖q0_active‖²` the forward-leg evicted fraction
of the kicked blocks (`2/3·‖q0‖²` mode 1, `‖q0‖²` mode 2), all
`32` eraser rows collapse onto `S_rev = √2(2 − fF)` (mode 1) /
`S_rev = 2√2(1 − fF)` (mode 2) with `|resid| ≤ 0.05` (most
`≤ 0.02`) — e.g. `(1,16) N=12`: `fF = 0.521 → 2.091` vs `2.0896`;
`(2,8) N=10`: `fF = 0.367 → 1.789` vs `1.7859`; `(2,16) N=8`:
`fF = 0.786 → 0.605` vs `0.5989`. Fresh mode-2 slab tracks
`2√2·cos^{2N}(θ14)` to 4 decimals (`2.4142/1.5010/0.7964` pred
vs `2.4138/1.5002/0.7954` obs) — `(ni, world_ax)` hashing killed
moore26's artificial `X_e·X_e` recoherence completely.
`--wcap=0` vs `8` identical on the `ρ = 1` fresh grid — the
weight cap never fires there (words stay under `9` bath
positions); it only binds under heavier multi-tag pressure.

**Post-`f4025cd` audit fixes:** `DC_ROT[48]` had only `47`
initializers — dropped `{2,3,1}` at index `35` shifted the edge
π-rotations and left `DC_ROT[47] = {0,0,0}` (would index axis
`−1`); restored and verified row-for-row against
`build_frames()` + a startup signed-permutation assert.
`dc_birth_tag` masked `0x7FFE` (odd-only, 14-bit — collided `n`
with `n^1`) → now full 15-bit `1..32767`. `dc_store` now zeroes
tail bytes past `nT` terms. The earlier `f = 5.965` reading was
a `6×` reporting bug (`evF+evR` over trials ÷ per-trial norm) —
`f_tot = 0.9942` corrected, and the "f can exceed 1" caveat is
retracted: it can't.

**DFS across frames — refinement of the spec's claim:** kicks hit
local block `|ROT[f][2]|−1` with amplitude sign `sgn(ROT[f][2])`,
so in *stored* coordinates the joint generator is
`exp(−iθ/2·(Z_A + sgn_A·sgn_B·Z_B)·X_e)` — **dark iff
`ROT[fA][2] == ROT[fB][2]` (signed)**. `(ni, world_ax)` hashing
makes the bath *tag* shared across carriers, but darkness also
needs the signed world→local map to match. Measured: dark pairs
`(0,0)`, `(17,17)`, `(0,17)`, `(2,2)` hold `S = 2.8148` at `48`
shared kicks with `ev87 = 0` and `termsB = 33` (the `2^(ρ+1)+1`
ceiling; `−0.0135` drift is Q1.14 truncation); boundary pairs
`(0,38)` (sign-flipped Z-map → `Z_A−Z_B`, not dark) and `(0,8)`
(world-Z maps to B's local `Y`) decohere genuinely to `1.41` /
`0.50` — matching moore26's algebra exactly (its dfs arms ran
corridor frames that happened to be sign-compatible).

**Arm (c) razor:** scalar commit → `S = 0.0000 ≤ 2.0000`
strictly.

Data: `results/desc-clean-all.json` (rows: `{arm, mode, ang, N,
S, Spred, evF, evR, f, fF, nt, terms, met}`).

## Moving-composite integrity — `qVolRoute` lockstep rate draw

**Bug → fix.** The mid-band shear (scattering-spin regime map:
`wO -> 0.09-0.31`, `rms -> 9-12` at `v ~ 0.15-0.4c`) was a
*draw-decoherence* artifact, not a structural instability.
`qVolRoute` already drew the hop CHANNEL coherently
(`momentum-hash ^ qTick` — "cells sharing a reservoir draw
identically"), but the RATE gate still pulled `rand_site(si,88)`
per cell: members of one reservoir passed/failed independently,
so at fractional `|p|/m` the ball's cells fired on different
ticks and sheared lengthwise faster than handoff + bond-share
could re-cohere. Extending the same shared hash to the rate gate
(`(coh*0x9E3779B97F4A7C15)>>29`) makes the whole reservoir
pass/fail in lockstep — the composite hops as a unit. Mean hop
rate is unchanged (`pr = 255|p|/m` per cell); only the variance
went correlated. Legacy argmax (`qVolRoute = 0`) keeps
site-salted draws bit-identical — the shear remains available as
the decoherent baseline.

**Result** (`mass-audit --arm=ball`, `R=3`, `em=1`, `vf=1`,
`skel=6`, `bs=4`, `64^3`):

| drive | before | after (vr=1) |
|---|---|---|
| `p=800` `dir=x`, 60t | `wO -> 0.25`-class shear (vr=0 diag) | `wO = 1.00` flat, `rms = 2.5`, `cells 68->68`, `v = 2.4` |
| `p=800` `dir=diag`, 60t | `wO -> 0.25`, `rms -> 12.1`, `cells -> 35` | `wO = 1.00` flat, `rms = 2.5`, `cells = 68`, `v = 5.4` |
| `p=1700` `dir=x`, 60t | `wO -> 0.09`, `rms -> 9.2`, `cells -> 24` | `wO = 1.00` flat, `rms = 2.5`, `cells = 68`, `v = 6.2` |
| `p=170` `dir=x`, 60t | `wO ~ 0.92` (vr=0 intact) | `wO = 1.00`, `rms = 2.5`, `cells = 68`, `v = 0.8` |
| `p=800` `dir=x`, 150t | — | `wO = 1.00` all 150t, `m = 17408 -> 17440` (trace accretion only) |

`rms = 2.5` is the geometric floor of the `R=3` mask — the ball
is now RIGID, not merely bound. `p=1700` `dir=diag` reached the
grid wall (`x ~ 62` of `DIM = 64`; `wO = 0.79`, `rms = 2.2`
there) — boundary interaction, not shear. `skel = 0` control:
the mass ball stays rigid (`cells = 68`, `rms = 3.1`) while
`wO -> 0.00` — skeleton lag remains the separate
`qSkeletonShift` dial's physics. Side measurements: the skeleton
carries most of the energy (`E ~ 96k` at `skel=6` vs `~17k` at
`skel=0`) and acts as drag (`v = 5.4` wound vs `7.9` bare at
`p=800 diag`).

Physics reading: independent site-salted draws *are*
environmental decoherence — a shared reservoir-hash draw is the
bound state's collective motion (a Galilean boost of a shared-
momentum region hops rigidly). Mid-band integrity isn't a new
mechanism: it's `qVolRoute`'s documented "zigzag in lockstep"
semantics completed on the last per-site draw in the hop path.

## Fusion gamma — `qFuseGamma` (`n + p -> d + gamma`)

**The defect.** Mid-band fusion baseline (`collide` arm A under
the lockstep fix): two intact `R=3` wound balls merge head-on at
`v ~ 0.3c`, mass pools fully mid-band (`34848`), remnant
`iCells=31`, `iWo=0.73` — and `exp = 0,0,0,0`. The probe shows
why: merger pools both parents' mass onto ~31 shared cells
(`mass` to `2560`, `~10x` the relaxed `256`/cell), leaving them
at `lw/m ~ 2.0-3.9` — below the capacitor's `4m` band. The
normal relief (evaporation: mass -> winding mint) is *exempt for
held cells* under `capGate = 1` — the whole disequilibrium is
frozen, and surplus that cannot relieve itself cannot radiate.

**The channel.** `qFuseGamma` (shift dial, default off): a HELD
cell stuck over-massed (`bl < bm*4`, `sur = mass - bl/4 > 0`)
discharges `sur >> qFuseGamma` per tick as a transporting
packet — born on the thinnest of the 6 even face conduits (the
transport graph — packets seeded on odd structure cells can't
propagate), `nu = shed`, `ev95` books the total. The gamma
exempts the density refusal — radiation is not congestion-
metered capacitor work. Shed asymptotes to `m = lw/4` per cell
(the band edge): the remnant keeps only the mass its skeleton
binds; the compression surplus is the released binding energy.
Conserved by construction: `-s mass`, `+s` packet nu, exit via
`qExport[0]` under `openbox`/`vacflight`.

**Measured** (`collide` arm A, `p=800`, `skel=6 bs=4 oddw=1
em=1 vf=1 volroute=1 fg=4`, `64^3`, `250t`): merger at `t~30`,
prompt cascade `pknu -> 4223`, `exp[0] -> 11094` and still
trailing; remnant `mass 34840 -> 15599` decaying toward the
band; `iE 191488 -> 180005` — `E_rest` drops 1:1 with escaping
nu. `boxW +4870` (partial self-absorption deepens the remnant
skeleton — conserved recapture), `boxH +2861` thermalized,
`exp[1] = 38` trace mass-flight. Ledger:
`dM = 19145 ~ exp0 11094 + exp1 38 + pknu 272 + boxH 2861 +
dBoxW 4870 = 19135`. Remnant bound throughout (`iCells = 30`,
`iWo = 0.71`).

**Controls**: `parCore` hard-core jam — `exp = 0` through `120t`
(pile cells sit in-band, never over-massed); lone relaxed ball —
`ev95 = 0`, `exp = 0` (`lw/m = 4.5`, in-band); `fg = 0` —
`release = 0` baseline unchanged. The release fraction is large
(`~55%` asymptotic — substrate "binding" is the pooled
compression itself, not a MeV-scale defect), but the channel is
real, local, conserved, and fusion-triggered.

## Bound-state retention — `qSpinCouple` AFM order + `qParCore`

**The defect (composite-scale reproduction).** Harness
`script/cascade/composite-dimer.mjs`: two `R=3` lumps
(`mass=256`/site) or flat `6x6x4` slabs, committed skeleton
(`wsite`), seeded interface conduit slab, per-tick component +
distance-2-pair bond census. At `wsite < qCommitMin` the lump
interior carries NO committed conduits — it is kinematically
coherent only (uniform `p` moves it; any member given
differential `p` leaves freely). A lone pole-pair bond
(`spheres`, `dx=8`) extracts exactly its two bonded cells
(`sc=4`: `|p|` saturates `m` in ~4 ticks, poles tear out and
wander the gap, `bonds -> 0` by `t~8-24`) — the 2-cell
de-bond verbatim, one scale up. With `wsite >= 32` the interior
commits (`264` internal pairs on two `144c` slabs) — but a
UNIFORM-frame composite puts `dot=+4` repulsion on every
interior pair and detonates: `n -> ~200` single-cell fragments
by `t=60` under `sc=4..8`, updn and upup alike.

**The retention recipe.** Three engine dials already existed;
the missing piece was the FRAME ORDER. Painting `oddFrame` as
the odd-sublattice checkerboard `f = ((x+y+z-1)/2)&1 in {0,1}`
makes every `+-2` face neighbor opposite-sheet — EVERY interior
pair reads `dot=-4` (attract): the hyperfine force that binds
the dimer is the composite's own cohesion. Then
`qBondShare` spreads each bonded cell's impulse through the
committed conduit graph ("momentum acts on the whole bound
structure, not the surface cell the field touched") and
`qParCore` (same-`bondPar` co-occupancy refusal) supplies the
repulsive core that stops the collapse from squeezing members
out.

**Measured** (`slabs`, `sc=8 wsite=40 bs=8 pc=1 bp=1`, `64^3`):
the two `144c` slabs merge at `t~16` into ONE `288c` body at
`~273` sustained bonds — `mass 73661 -> 73600` flat through
`150t` (one stray `1c` fragment recaptured as a `x30`-bonded
satellite). `spheres`: two `123c` balls locked at `sep=8.0` by
the seeded cross-bond — `117` internal bonds each, bit-stable
`100t`. `lonechk` (single AFM slab): `132` internal bonds,
bit-stable `150t` — the AFM composite is self-bound, not just
interface-bound. The defect channel fires during formation:
`exp0 -> 800` (slabs, `dE=-800` closing the ledger) / `25`
(spheres, one seeded conduit) — then quenches at the
`GF-16|dot|` floor. `sc=10` WITHOUT the core: merged `272c`
retains `~85%` at `100t` (slow surface boil-off — no core, no
equilibrium). Controls: `updn`/`upup`/`orth` all fragment
under identical `pc` (the attraction, not the core, is the
glue); `off` bit-frozen.

**Honest caveats**: `qParCore` jams translation — a packed
same-`bondPar` composite cannot hop onto occupied sites, so
the bound state is STATIC (a `kick=170` dimer creeps inward,
does not fly; mass wave needs unoccupied landing sites). The
AFM recipe also needs the interior skeleton pre-committed
(`wsite >= 32` painted; `wsite=6` interiors never commit —
held over-massed cells are exempt from the evaporation that
would grow them). A moving bound state still needs a
non-refusing core (momentum dissipation or partial-transfer
exclusion).

## Flying molecule — `qParCore=2` vacancy-aware core

The jam decomposed into three layers, all now closed with the
bound state still conserving (`resid = 0` over `60t`):

1. **`qParCore` reads pre-tick occupancy** (`grid_current`): a
   packed same-`bondPar` body cannot translate because every
   forward hop lands on a member that has not yet vacated *in
   scan order*. Mode 2 runs a `qVacMap` PRE-SWEEP inside phase
   1c that re-makes each odd cell's relay decision with the
   same deterministic draws (bit-exact for the relay path) —
   a like-handed destination whose own relay fires this tick
   is a vacancy-in-flight, not occupancy. Exclusion binds only
   what stays. (`moore26.c` pre-sweep + `qVacMap`; `ev76`
   still counts refusals.)
2. **Bonds are lattice-anchored**: the committed conduit
   midpoint is a transit record on a STATIC even cell — a
   translating pair leaves its `mn>=32` skeleton behind, so
   `bonds -> 0` and cohesion dies mid-flight. Mode 2 relaxes
   the `qSpinCouple` pair gate: a like-`bondPar` distance-2
   pair interacts as a CONTACT bond (the parity record both
   members carry is the shared history), and `qBondShare`
   equilibrates across the same contact pairs — the bond
   graph rides the members. The share is a symmetric
   difference transfer `sshift64(p_si - p_ni2, bs)`: the pair
   loop visits each (si,ni2) once (`ni2<=si` skips reverse),
   so the first-pass `p_si>>bs` form was a one-way conveyor
   draining the trailing half into the lead — that pump is
   what shredded the dimer at `bs=2`, not "violent mixing".
   Committed-conduit pairs (`mn>=qCommitMin`) are excluded —
   the JUNCTION share already runs both directions there.
3. **The lockstep draw decorrelates**: `coh` hashed the full
   momentum vector, so internal force deposits desynced
   members' picks -> decorrelated fire -> shear. Mode 2 keys
   the drumbeat on the dominant heading `(be,dir,tick)` —
   the contact-bonded body's shared reservoir — and rides the
   dominant channel outright.

Plus a substrate requirement measured on the way: mass on
EVEN cells never relays (the transport graph is odd-only),
so a both-parity painted composite is `45%` static scaffold —
`--oddonly` paints mass/momentum only on the odd sublattice.

Measured (`composite-dimer`, 64^3, `sc=8 wsite=40 bs=8
bondpar=1 oddonly=1 volroute=1 slabw=120 mass=256`):

| run | outcome |
|---|---|
| `checker pc=2 kick=170` | two `R=3` balls fly `+x,+y` and MERGE into one `123c` body (`~91%` mass) translating `~0.5` cells/tick coherent `~40t`, then sprays at box edge; `ev76 <= 130`, `resid = 0` exact |
| `checker pc=1 kick=170` (control) | jams: `ev76 -> 455`, `53` frags, centroid frozen |
| `checker pc=2 kick=0` | static bound state holds: `sep=7.9`, mass flat, `~104` bonds |
| `off pc=2 kick=170` | unbound ball flies intact (`68/68` cells, `+6.5,+6.5` per `20t`, `resid=0`) |

Honest remaining gap: the flying molecule slowly sprays
surface cells (`n -> 26` frags by `60t` — internal vibration
accumulates on sub-dominant channels until picks flip); the
committed-conduit census reads `bonds -> 0` because the
skeleton still does not migrate — contact bonds carry the
cohesion instead, invisible to that metric. (One real bug
found post-landing: the first contact share deposited
`p_si>>bs` one-way — a conveyor draining trailing->lead,
which is what shredded the dimer at `bs=2`. Now symmetric
`sshift64(p_si-p_ni2,bs)`; committed pairs excluded.)

## Deviations from nature — observational domains only


Deliberately not model-comparisons (no GR, no QM formalism) —
each row is a measured/observable difference. Left column =
what the observed phenomenology requires of any adequate
description (not a claim about nature's internal ontology):

Reassessed post-`e9e11f6` (the original 8-row list predated
frame-rw, desc[]/path-bell/desc-eraser, mass-audit/qEnergyMass,
eos-wall, vacspec-power, spectro-xsec, volcasimir/freecavity,
qVacWave, qVacFlight, wave-optics, and wireless).

**Scale filter (added post-e9e11f6):** at `0.1 fm/node` a 32-64^3
grid spans 3.2-6.4 fm and 1 tick ~ 3.3e-25 s. A `gamma=100`
collider proton Lorentz-contracts to 0.01 fm — a tenth of a
single node — so demanding high-gamma boosts from this substrate
is a resolution mismatch, not a physics failure. Every item
splits by whether it lives in the native `0.1-5 fm` window or is
a macro/continuum scale-up check:

| Scale | Phenomena | Role |
|---|---|---|
| **Macro / continuum scale-up** | double-slit fringes, Snell refraction, wireless Faraday radio, Casimir plates (1/L, 1/L^2, 1/L^3), Stefan-Boltzmann `T^4`, bulk Bethe-Bloch `dE/dx`, `1/r^2` gravity, `gamma >> 3` boosts | validates 0.1fm local laws converge to known large-scale behavior as boxes/wavelengths grow — mostly checked (wave-optics, wireless, freecavity, dedx, vacspec-power) |
| **Native 0.1-5 fm** | intact moving hadrons at nuclear collision speeds (`v ~ 0.3-0.7c`), binding-energy photon on fusion (`n+p -> d+gamma`), short-range `1/r` Coulomb between separated nuclei (1-5 fm), spin-dependent mass splittings (Delta-N, rho-pi), single-probe diffractive + recoiling scattering off a 1 fm composite | direct measurements inside the box — where the real open gaps sit |

Rows tagged `[N]` = native window, `[M]` = macro scale-up,
`[N+M]` = mixed.

| Observational domain | What observations require | moore26 measured reality (post-e9e11f6) | Status |
|---|---|---|---|
| **Vacuum & wave optics** `[N+M]` | Lossless propagation at c, diffraction, refraction, dispersionless EM waves | `qVacWave=16` delivers a live 3D wave vacuum (`c_vac = 0.681`, `n = 1.38 -> sqrt2` lossless winding dielectric), double-slit fringes (`Delta_y ~8.0` vs `8.1`, `97%` nulls, `4.4x` peak), exact Snell prism refraction (`13deg` vs `12.7deg`), and wireless 3D Faraday induction across 16 cells of bare vacuum (`t = 25` vs `~21` causal floor, all 4 controls silent). Campaign 5's `qWaveGuide` couples the layers directly: the wave at 2 sub-steps/tick runs at the packet's edge-hop rate, steered quanta refract through the `n = sqrt(2)` wedge (`+2.72 +- 0.68` / `+1.67 +- 0.65` cells at full steering, bracketing `12.7deg` Snell), single-click double-slit fringes resolve at `70%` visibility, and closing an unentered slit measurably redistributes clicks — all under `SPLIT = 0` and a bit-exact `W_QUANT = 2^20` remainder ledger. Campaign 6's `qMaxwell` adds the missing curl coupling: a staggered `E`/`B` Yee lattice (2 pre-shifted sub-steps/tick) radiates a driven dipole with the `sin²θ` pattern, polar null `0.075`, z-polarization `Ez²/E² = 0.70`, under bit-exact `divE`/`divB`/`dI` for 200 ticks (`maxwell.mjs`). **Gaps:** the `flux[0..2]` scalar sector remains uncoupled alongside `qMaxwell`'s curl sector (two field layers); free-space signed Coulomb verified to the unscreened `1/r^2` law + Newton-III + Rutherford, and the `qMaxwell` sector reproduces the signed 1/r² law at the exact continuum coefficient (`E·r_eff² ≈ Q/4π` to ~2%, `0.2%` at `r_eff=11`) — and the dressed-charge self-force follows the classical `r₀ ∝ q²/(m·2^push_sh)` threshold to a full closeout: `q ≤ 8` bounded at `push_sh = 10`, `q = 16` bounded at `push_sh = 12`; guided packets show pilot-wave streamline confinement (no null-crossing into upper fringes on single-slit launch), not full Born-rule sampling; wave/particle carriers remain *two distinct registers* — coupled, not unified. Campaign 6 Stage 3 ran the unification probe — `qWaveGuide` steering reading true vector `S = E×B` (`0x40`) on a real Yee wave: two coherent `J_add` dipoles at the slit plane produce a genuine interference pattern in `S` itself (`S_x` maxima at the axis + side lobes, near-zero minima, `S_y` converging on maxima), and steered packets land in a tight unimodal cluster on the central maximum (`129/200` clicks, `σ ≈ 1.5` cells) vs the scalar arm's broad multi-modal scatter — the single-dipole control (diffuse, `62%` loss) proves the focusing is interference, not source attraction. EM-sector prism now refracts: `qDielectric` bound-charge edges (`eps = 1+(|q0|+|q1|)>>N`) deflect the driven beam `+5.6` cells at `eps=2` and totally internally reflect at `eps=5` (critical angle 26.5deg vs the wedge's 26.6deg) — committed winding alone was a clean null | **Substantially narrowed — curl-coupled EM landed; self-force threshold closed; vector-S fringe steering verified; EM dielectric refracts** |
| **Quantum vacuum (Casimir)** `[M]` | Zero-point `T = 0` mode exclusion (`F/A ~ hbar c / L^4`) | Classical thermal (Lifshitz) mode-counting measured across all dimensions: `~1/L` (1D), `~0.87/L^2` (2D), `~0.5/L^3` (`(1-Tn)*L^3 ~ 0.4-0.6`, 3D free-space). **Gaps:** cold vacuum is `0/0` (no `T=0` zero-point energy); 3D `qWavePress` load-cell force at `wp <= 18` is plate-drain cooling (`netfx*L ~ const`), leaving field-level `Tn` as the only clean 3D observable | **Thermal closed; T=0 ceiling** |
| **Stopping power & scattering (A.15, D.51)** `[N+M]` | Lossless vacuum flight, material `dE/dx`, diffractive form factors `F(q^2)` | `qVacFlight=1` restores lossless vacuum (`0.000 nu/link`, `drip = 0`), right-side-up Bethe-Bloch (`-1.000 nu/link` in mass/heat, equalized `v=1/v=64` carry), and clean `sigma(b)` (`P_past = 0.50` at `b=0 -> 0.88-1.00` at `|b|>=1.41`). `wave-optics --arm=knot` closes A.15 in the wave sector: mass-core forward shadow cone (`0.45/0.54/0.85` at `8/23/38deg`) + dielectric-halo lensing (ring deficit `0.42-0.83`, bright ring `1.10-1.14` at `68-83deg`). Campaign 5 `knot` (bare-subtracted) adds the packet side: real core absorption (`0.24-0.83x` bare survival), shadow-edge redistribution (`L1 = 0.38-0.79`, `Dy_circ` to `-7.4`), and the halo-rim impact inversion under horizontal lock (`0.24-0.29x` grazing vs `0.74-0.83x` clear). **Gaps:** no far-field elastic `d sigma/d Omega` rings in the packet sector — guided packets show capture + redistribution, not ring structure (and raw `thetaDeg` retires: `39-46deg` appears on bare space alone) | **Packet flight + wave-sector form factor closed; packet-side knot absorption/redistribution measured — no dσ/dΩ** |
| **Spinors, correlations & Bell** `[N]` | Continuous Bloch-sphere states, `4pi` spinor double cover, `E(theta) = -cos(theta)`, Bell `S = 2sqrt2` with no-signaling | `frame-rw` certifies the 2O double-cover merge gate (`-e` decline vs. `-i`/`+e` admit). Bare-register fracture remnants give `E(theta) ~ cos(1.2 theta)` (`S_max = 2.0000`), and `0/24336` covariant latches counterfeit QM. `desc[]` (`M26_DESC_BYTES = 256`) + `oddFrame` hits `S = 2.8281` via lattice-path holonomy (`path-bell`), heralded swapping (`S_cond = 2.69-2.74`), and reversible erasure through `nb = 10`. The widened format is `{X,Y,Z}`-closed: `desc_apply_frame` is total on `2O` — an `xy+yz` edge path reaches the same CHSH setting (`S = 2.8281`, `--arm=xyp`) that leaked `-1` under the old `{Z,X}` layout. `qDescForce` makes the payload interaction-active: the local `C_AB = <sigma_A . sigma_B>` contraction feeds `qSpinCouple`, giving `dot = +4` for `|uu> = |T_0>` (repel, `exp0 = 0`), `dot = -4` for `|ud>` (`128 nu` shed), and **`dot = -12` for `|Psi->`** — `3x` attraction, `184 nu` exported (all 8 emitted photons escape — `100%` of the paving-toll ceiling), `Etot = 4336` bit-exact. `qDescDecoh` adds density-driven native decoherence: strict vacuum no-op (parked record byte-exact), a shared `Z`-bath leaves the singlet in an exact DFS (`vacdc` ≡ `vac` bit-for-bit), a one-sided slab glides `|Psi->` onto the `|ud>` floor (`dot -12 -> -4`, `exp0 = 103`) or depolarizes it entirely (`dot ~ 0`, `iso`), with evicted norm banked to `ev87` and `Etot` bit-exact. **Gaps:** native holonomy is Clifford-discrete (`+45deg` authored once at prep); `desc[]` still runs vertex-side algebra rather than emerging from bare winding; singlet drain ends early by construction (conduit decommits at `w < qCommitMin` after `4` shed ticks) | **Split: double-cover, DH corridor & entanglement-active force work; bare NodeState[N] stays LHV (S <= 2)** |
| **Mass, gravity & equivalence** `[N+M]` | `m_inert = m_grav = E_rest/c^2`, `1/r^2` long-range gravity, binding-energy radiation, Compton `R*M = const` | Under `qEnergyMass=1`, active and passive `m_grav = E_rest` (`1:1`), radiative mass defect works (`wellmax` drops `3760 -> 2362` as packets escape), and the `qSpinCouple` `Delta -> N + gamma` splitting is conserved: an antiparallel-`oddFrame` dimer sheds `128 nu` as transporting photons, `exp0 = 104` vs `0` controls, `Ebox + nuFly + exp0` bit-exact. `qDescForce` adds Pauli singlet–triplet splitting on the same seam: `|T_0>` repels (`exp0 = 0`) while `|Psi->` attracts `3x` (`dot = -12`, `exp0 = 184`). Fusion now radiates the defect: `qFuseGamma` discharges the merger-pooled over-mass surplus as transporting gammas (`exp[0] -> 11094`, `E_rest` -1:1). Composite-scale bound states retain under `qSpinCouple` when frame-ordered AFM (`dot=-4` on all interior pairs) with `qBondShare` impulse spread + `qParCore` core: `288c` merged body `~273` bonds `150t`, plus exported formation defect (`exp0 = 800`). The bound state FLIES under `qParCore=2` (vacancy-aware core + contact bonds + chirality-domain drumbeat): two kicked `R=3` odd-sublattice balls merge into one `123c` body translating `~0.5` cells/tick intact `~40t` (mass flat, `resid = 0`); `parCore=1` control jams and grinds (`ev76 -> 455`, `53` frags, centroid frozen). **Gaps:** bound state flight is coherent but slowly sprays surface cells at the ~40t+ scale (`resid` stays 0); moving knots abandon their winding skeleton by `t = 15` unless `qSkeletonShift` co-migrates it (reversing `m_inert` back toward bare `mass`); gravity is short-range Yukawa (`lambda ~ 5-7`) or linear eikonal, not `1/r^2`; knots obey `R ~ M^{1/3}` (density-set, no Compton scaling) | **Partial; 1/r^2 missing — bound state retains AND flies** |
| **Spectra & blackbody thermodynamics** `[N+M]` | Multi-line level cascades, Planck spectrum, Stefan-Boltzmann `P ~ T^4`, sharp absorption lines | `linescheme` delivers multi-ladder cascades and simultaneous 3-4 photon coincidences on one cell; `qVacSpec` yields Wien-like energy-peak migration (`nu^2` mode density + Bose bunching). **Gaps:** radiated power stays `P(h) ~ h^{0.78-1.01}` (no `T^4`), `nu_peakE/h ~ 0.02-0.03` vs. `2.82`, hard `nu <= 255` ceiling, and `spectro-xsec` falsified sharp delta-absorption lines in both ground (`tv <= 512` arrested) and excited states | **Level schemes closed; blackbody ceiling** |
| **Hadron structure & nuclear EOS** `[N]` | Confined baryons/mesons, string breaking (~1.2 fm, ~0.9 GeV/fm), stiff rising hard-core `P(rho)` | `qConfineVol` gives 3-plane baryon shelter; string breaking lands untuned on light-baryon scales (`r_break = 12` links, `704-960u ~ 1.0-1.35 GeV`); `eos-wall v7` yields a cohesive self-bound drop (`rho ~ 160-260`). **Gaps:** compressed wall pressure is flat-to-declining (`0.565 -> 0.404` across `7x` compression — surface/drive-set, no stiff bulk `P(rho)` branch before parity-shedding attrition `~50%`/leg) | **Confinement strong; bulk EOS ceiling** |
| **Weak symmetries & flavor** `[N]` | Maximal P & C violation, CP violation, CPT conservation, 3 families / CKM | Contact burn realizes exact P-odd, C-odd, T-even, CP-even, CPT-even; CPV lives in the mixing channel (`qParAsym`, mirror-exact `R+(a) = R-(256-a)`). **Gaps:** one real mixing dial — no 3 generations, no complex `delta_CP` phase, no flavor eigenstates | **Discrete symmetry table closed; flavor minimal** |
| **Lorentz invariance & proper time** `[M]` | No preferred frame, continuous `gamma`, isotropic continuum to `~1e-18`, rigid boosts | Far-field wavefronts circularize (`aniso 1.39` at 6 cells -> `1.03` at 20+ cells), and `qPropTime` slows moving decay (`0.915` at `15%` hops). **Gaps:** global synchronous tick (preferred frame); `phase` runs `15-25x` *faster* under work (wrong sign); `qPropTime` is linear in hop fraction, not Lorentzian `gamma`; `c = 1` link/tick hard cap; moving lumps erode as density waves rather than rigidly translating | **Hard structural ceiling** |
| **Stochasticity** `[N]` | Irreducible outcome randomness | `rand_site` deterministic SplitMix64 hash; `'t Hooft` shared-past leaks closed in-engine (`bell-internal-switch`: `I -> 0.00004`, `S <= 2.04`) and hash replay *attenuates* Bell (`1.603`, `-0.46`) rather than lifting it | **Falsification-clean (no loophole)** |
| **Cross-sector unification** `[N]` | Single medium + single carrier family | 15-dial unified preset holds all Seam B fixtures (`plate`, `anchor`, `conveyor`, `path-bell S = 2.8281`) and cold `freecavity`. **Remaining seam:** under hot `vr = 64` + `qVacFlight=1`, drip-free packets ablate unpinned plates (`holes = 60/42/56`). The `flux/fluxV` vs. `packet[]` register split is narrowed by `qWaveGuide`: matched carrier speeds, wave-steered hops with `SPLIT = 0` exclusivity, resonant sub-threshold settlement off the ambient bath, and a `2^20`-resolution remainder bank — still two registers coupled by steering rather than one carrier. `qMaxwell`'s `0x40` steering couples packets to the true vector `S = E×B` (Stage-3 slit capture `94%` in `y∈[14,18]`), while `flux[0..2]` and `maxE`/`maxB` remain two uncoupled field layers — `qDielectric` now couples `maxE` to bound charge (EM prism refraction + TIR) | **Seam A/A'/B closed; dual-carrier split narrowed (coupled, not unified)** |

### The deeper shift in verdict

The old summary claimed *"every process is present; the gap is
in what the engine can register (continuous vs. discrete), not
in its laws."* Post-`e9e11f6`, the evidence sharpens that into
**four genuine architectural walls** of moore26 — none of which
are simple dial fixes:

1. **Wave-particle split (`flux/fluxV` vs. `packet[]`)**: Campaign 5
   narrowed this wall — `qWaveGuide` matches the two carriers' speeds
   (`~sqrt2` cells/tick each), steers packet hops off the local wave
   field under `SPLIT = 0` single-click exclusivity, settles
   sub-resonant clicks against the ambient bath, and books every
   wave-energy change on a bit-exact `2^20` remainder ledger. What
   remains: the carriers are still **two distinct registers** (the
   wave steers the packet; they are not one quantum), guided packets
   obey pilot-wave streamline confinement (no null-crossing, no full
   Born-rule sampling on single-slit launch), settlement requires a
   nonzero ambient floor, and no multi-body wave entanglement exists
   in the bare registers.
2. **Scalar vs. gauge/vector EM**: `qMaxwell` Stage 1 lands the
   curl-coupled sector — a staggered `E`/`B` Yee lattice with
   Faraday + Ampère-Maxwell sub-steps, dipole radiation
   (`sin²θ` pattern, polar null `0.075`), exact `divE`/`divB`,
   and a sealed `2^20` ledger — so transverse Maxwell
   polarization now exists alongside the still-uncoupled
   `flux[0..2]` scalar layer. Stage 3 then reproduced
   two-source interference *in the Poynting vector itself*:
   `0x40` `S = E×B` steering captured `129/200` packets onto the
   central maximum (`94%` in `y∈[14,18]`, tighter than the
   post-slit scalar arm's `72%` ridge), with the single-dipole
   control diffuse at `62%` loss. The EM prism's
   `bare` ≡ `wedge` null broke under `qDielectric` (bound-charge
   `eps` edges — Snell refraction + TIR, Campaign-6 tail above);
   committed winding alone was the null. What remains open
   inside the wall:
   only the moderate-coupling band (`|q| >= 8` at `push_sh <= 8`)
   still runs away — the self-force maps to the classical
   self-radius `r₀ ∝ q²/(m·2^push_sh)` and both `q = 8` and
   `q = 16` are bounded at `push_sh = 12` — plus a `flux`-layer
   `div.E = 0` constraint that the scalar sector still lacks.
3. **Factorized per-site storage (`NodeState[N]`)**: bare
   registers cannot break `S <= 2` without signaling or
   conditioning; reaching `S = 2.8281` required a side-channel
   operator payload (`desc[]`, now `256 B` with `16` tags / `38`
   slots) whose finite byte budget still caps coherent depth —
   the cliff moved from `nb = 5` to beyond `nb = 10`, it did not
   vanish.
4. **Synchronous preferred frame & non-rigid matter**: global
   tick foliation, linear hop-budget dilation, and density-wave
   lump erosion rule out true Lorentz boosts and high-gamma
   kinematics at the substrate level.

That is the honest stopping boundary for moore26 at `0.1 fm/node`:
everything reachable inside a local AoS `NodeState[N]` architecture
has been pushed to its quantitative limit, and every remaining
deviation maps directly onto an architectural choice rather than
an unbuilt dial.

**Scale caveat on wall 4**: demanding `gamma >> 3` from a
`0.1 fm/node` substrate is a resolution mismatch — a `gamma=100`
proton contracts to 0.01 fm, a tenth of one node — not a physics
failure. The walls that gate *native-window* physics are 1-3.

**Open native-window items** (the engineering queue, by leverage):
~~moving-composite integrity at nuclear speeds~~ **(closed —
`qVolRoute` lockstep rate draw):** the mid-band shear was
site-salted rate-gate draws decohering the reservoir, not a
structural instability; under the shared `momentum^qTick` draw a
kicked `R=3` wound ball now flies rigid (`wO = 1.00`,
`rms = 2.5`, `cells = 68`) for `150t` at `v ~ 0.05-0.9c`;
~~the `release=0` fusion defect photon~~ **(`n+p -> d+gamma`
closed — `qFuseGamma`):** merger-pooled surplus mass was frozen
by the held-cell evaporation exemption; it now discharges as
transporting packets born on the thinnest even face, `exp[0] ->
11094` over `250t` with `E_rest` dropping 1:1 and the parCore
jam + lone ball silent; ~~an EM dielectric coupling for
`qMaxwell`~~ **(closed — `qDielectric` bound-charge
permittivity):** committed winding is invisible to `maxE`/`maxB`
and uncharged mass is equally invisible (`mass=240` slab ≡ bare
bit-identical) — the coupling needed the `charge` register. The
lagged `J_p = chi*dE` deposit ran away (feedback gain > 1 at
`chi >= 1`: `H -> -7e17`); the stable form is implicit division
— edges touching charge update Ampère as
`E1 = E0 + (curlB - J)/eps` with
`eps = 1 + (|q0|+|q1|)>>qDielectric`. `em-dielectric.mjs`
`--arm=wedge` (band `J_z` drive, dipole-row wedge `|q|=64` on
odd cells, sloped exit face at `arctan(1/2) = 26.565deg`): the
transmitted beam centroid deflects `+5.6` cells at `eps=2`
(`diel=6`, Snell predicts `+4.5` over the ~20-cell run) and the
`eps=3` arm (`diel=5`) reads `+3` at `H=32` — a torus-wrap
artifact: at `H=64` the same arm resolves `Delta-y ~= +10`
(Snell predicts `+9.0`). `eps=5` (`diel=4`) shows NO refracted
beam — total internal reflection, `sin(theta_t) = sqrt(5/5) =
1.000`, the critical angle dead-on the 26.565deg face. The
free-carrier alternative (`push_sh > 0` with massed charge) is
a collisionless-plasma runaway — bound charge is the only
stable dielectric. Ledger: **sealed bit-exact** — the conserved
invariant of the implicit-eps scheme is
`H_diel = Sum(2*eps*E^2 + 2*B^2 - B.curlE)`, booked through ONE
shared `mx_eps(x,y,z,a)` expression in the Ampere pass, the dH
ledger pass, `maxwell_H_get`, and the J/mint string bookings —
undriven pulse ringing 200t through the charged slab holds
`resid == 0` (the earlier ~2.7e9 drift report was partly a
probe artifact — the invariant omits the heat register — and
the residual eps-discrepancy is now closed). `divE` reads the
induced bound surface charge as residual — physically correct,
metric indistinguishable;
~~composite-scale bound-state retention under `qSpinCouple`~~
**(closed — AFM frame order + `qBondShare` + `qParCore`):**
uniform-frame composites self-repel on every interior pair;
the `f=((x+y+z-1)/2)&1` sheet checkerboard makes all interior
pairs `dot=-4` attractive — `288c` merged body at `~273` bonds
stable `150t`, `lonechk` `132` bonds bit-stable — and the bound
state FLIES under `qParCore=2` (vacancy-aware core + contact
bonds + heading drumbeat, section above); `desc[]` correlation algebra
still lives in a vertex-side register rather than emerging from
bare winding.
