---
title: "Maxwell's Equations — The Propagation Question"
---

# Maxwell's Equations — The Propagation Question

*Video transcript (YouTube j1mlHEyvEfA) — plain-English walkthrough
of the four equations. Source archived at
[/library/raw-j1mlHEyvEfA.txt](/library/raw-j1mlHEyvEfA.txt).
The physics content is standard; what matters here
is the mapping audit it provoked. **This audit is the
pre-Campaign-1 baseline** — every open question below has
since been measured; see the resolution block at the end.*

## The four laws → substrate registers

| law | statement | substrate analog | status |
|---|---|---|---|
| Gauss (∇·E=ρ) | charges are field sources | `charge` register (signed, pair-able) | register exists; no measured field-from-charge law |
| ∇·B=0 | no monopoles, loops only | parity/dd circulation — inherently loop-structured, no monopole expressible | satisfied by construction |
| Faraday (∇×E=−dB/dt) | changing B → swirling E | `qMagInd`: conduit Δflux drives Lenz-signed EMF on charge | authored, exists, funded variant `qIndLoad` |
| Ampère-Maxwell (∇×B=J+dE/dt) | current + changing E → B | `qVacPol`/`qPolProp`: carrier Δflux poles the medium (flux[] on even cells = field orientation) | authored, exists |

## The register that answers "how fast is B changing"

`fluxP[3]` stores last tick's `flux[3]` — `Δflux` IS the time
derivative. The induction layer already reads it (Δ=0 for DC,
matching Faraday's "steady magnet does nothing"). The d/dt
registers exist on BOTH sides of the leapfrog:

- odd cell: Δflux of carried current (the J-side change)
- even cell: Δflux of medium polarization (the field-side change)

The odd→even→odd alternation through the committed conduit
lattice is the substrate's candidate for the E↔B leapfrog —
each half-step driven by a "how fast is it changing" register.

## What the transcript exposes as unmeasured

Propagation was never tested. The induction machinery is
authored work (qIndLoad makes it funded — the primary sags
measurably). Open questions:

1. Does a flux pulse **propagate a front** along a committed
   conduit — measurable velocity, dispersion — or die as local
   back-reaction? (The packet layer propagates at measured
   v_g=1 link/tick; the field layer has no measured v.)
2. Does the medium carry a wave *without* carriers? — even-cell
   flux coupling even→even would be light-through-vacuum;
   odd-mediated would be current-in-wire. Maxwell's point is
   that propagation needs NO wire.
3. Is the leapfrog self-sustaining? For a wave: poling the
   medium must pole the NEXT cell's medium (displacement
   current chaining), not just back-react on the source.

## Proposed experiment: `fluxfront`

Seed a committed conduit line, kick a charge pulse at one end
(qMagInd+qVacPol+qIndLoad armed), sample even-cell flux[] along
the line each tick. Propagating EM wave => a Δflux front moves
down the line at measurable v; local back-reaction => Δflux
decays in place. Controls: conduit vs bare (medium needs the
conduit), funded vs authored (does the primary sag keep books?).

## Resolution — Campaigns 1, 3 & 6 (all three open questions closed)

1. **Field-front propagation — measured.** `wavevac` /
   `strain-wave.mjs` measured conduit front propagation at
   `0.43` links/tick; the field layer has a real velocity.
2. **Wave without carriers — measured.** `qVacWave` +
   `wireless.mjs` proved carrier-free vacuum propagation across
   16 cells of bare vacuum (`t = 25` vs `~21` causal floor, all
   four controls silent). Maxwell's point — no wire needed —
   is verified in-engine.
3. **Self-sustaining leapfrog — built.** Campaign 6's
   `qMaxwell` is exactly the E↔B alternation sketched above,
   made literal: a staggered Yee lattice (edge `E`, face `B`)
   running two pre-shifted sub-steps per tick — Faraday
   (`B -= curl E`) then Ampère-Maxwell (`E += curl B - J`).

The measured record behind those closures: exact `divB = 0`
and `divE` Gauss closure (`divE - Q·(charge + chargeFlight) -
rho - divJ_pending == 0`), the continuum Coulomb coefficient
`E·r_eff² ≈ Q/(4π)` to `0.2%` at `r_eff = 11` (no `1/(4π)`
written into any rule — it falls out of local integer curls),
transverse dipole radiation (`sin²θ` doughnut, polar null
`0.075`, `Ez²/E² = 0.70`), the classical self-radius threshold
`r₀ ∝ q²/(m·2^push_sh)` closed across two octaves of `q²`, and
vector-Poynting (`0x40`, `S = E×B`) slit steering capturing
`94%` of clicks onto the central maximum. Full record:
[Moore26 Tour](/moore26-tour) and
[moore26-findings](/interference/archive/moore26-findings).
The Gauss-law status row above ("no measured field-from-charge
law") is the one line this baseline got wrong — `qMaxwell`'s
curl sector now holds it to the exact continuum coefficient.

## Substrate mappings (moore26)

- `fluxP[3]` (Δflux) survived as the design ancestor of the
  Yee pre-shift: `maxE`/`maxB` shift *before* the curl so
  rounding remainders can't poison the cube faces.
- The `fluxfront` experiment was never run — `qVacWave` and
  `qMaxwell` answered its question directly instead.
- Remaining gap inside the sector: `flux[0..2]` scalar waves
  and `maxE`/`maxB` vector fields are still two uncoupled
  layers, and committed winding is not an EM dielectric
  (prism null, `bare` ≡ `wedge`).
