# Maxwell's Equations — The Propagation Question

*Video transcript (YouTube j1mlHEyvEfA) — plain-English walkthrough
of the four equations. Source archived at
[/library/raw-j1mlHEyvEfA.txt](/library/raw-j1mlHEyvEfA.txt).
The physics content is standard; what matters here
is the mapping audit it provoked.*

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
