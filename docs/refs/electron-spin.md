# Electron Spin — The Angular-Momentum Question

*Video transcript (YouTube B0JzlbPL7EE) — the measured route from
Einstein–de Haas (1915) to Dirac's square root (1928), closing on the
Bellinfante/Ohanian picture of spin as circulating wave momentum.
Source archived at [/library/raw-B0JzlbPL7EE.txt](/library/raw-B0JzlbPL7EE.txt).
What matters here: every experiment in the video falsifies a model,
and the substrate has a candidate register for nearly every verdict.*

## The five measured falsifications → substrate registers

| experiment | measured verdict | substrate analog | status |
|---|---|---|---|
| Einstein–de Haas 1915 + Barnett | magnetizing a rod makes it rotate; AM conserved; moment per unit L is 2× the orbital ratio | the 5-column ledger (mass·8 + heat + drained + ke + gauge_E) closes at resid = 0 — but no AM column | ledger exists; AM bookkeeping unmeasured |
| Stern–Gerlach 1922 | beam splits into exactly 2 lines — a two-valuedness, not a smear | `PAR(f)=f&1` splits the 96-state frame into two sheets; walker species g/u (gerade/ungerade); the demon's species-gated cut at x=7.5 is a working S–G analog — admits g, refuses u | by construction; turnstile scenario demonstrates it live |
| Anomalous Zeeman / Landé g / sodium doublet | level shifts ∝ m_j·g; g composes from constituents (4/3, 2/3, 2) | gauge_E ledger + EDGE_TRI plaquette coupling: a frame state in a vison field should shift energy by its orientation — no g measured | unmeasured — the spectral probes (vacspec/spectro-xsec) exist on the moore26 side |
| Thomas precession ½ | geometric phase: orbiting the nucleus retro-precesses the spin at half the field rate | wing hops conjugate the joint state by `u6(g_c)` — gauge transport on a curved path accumulates holonomy | mechanism exists; rate unmeasured |
| Rauch–Werner 1975–78 | spinor period is 4π: counts repeat at 716.8°±3.8, not 360° | the frame group IS a double cover — O_h^D = 2O × C2; a spatial 2π lifts to a non-identity element, only 4π closes | structural; the −1 sheet-flip itself unmeasured (proposed experiment below) |

## The lift that the algebra demands

The video's hinge: Dirac's square root of p² can't close over ordinary
numbers — the cross terms only cancel with Pauli matrices, which forces
a two-component wave. Spin isn't added; the algebra demands it.

The substrate has the same scar. Site-resident parity-exchange defects
**failed all 1152 pairs**; exact P²=e was only recoverable by moving
the defect onto links (x+0.5 cuts) — and the group that closed was
the *doubled* one, 2O × C2, 96 states. The single cover never worked.
Different failure, same pressure: you cannot get the physics with the
un-lifted frame.

## Where the half lives

Bellinfante (1939) / Ohanian (1986), the video's close: the electron's
angular momentum is circulating field momentum — strongest where the
spin density changes, at the wave's edge — with no rigid body anywhere.
That's why the speed-of-light objection dies: there's no lump whose
rim must move.

The substrate's analog is the winding lane: `dd` circulation around a
knot carries `momentum[]` without any rotating object — mass sits on
sites, but the circulation is a property of the surrounding field, not
of a body. Whether a stationary knot's internal circulation sums to a
half-quantized AM is exactly the unmeasured version of the Bellinfante
integral.

## What the transcript exposes as unmeasured

1. **The AM column.** Einstein–de Haas is a bookkeeping experiment:
   align the spins, the bulk counter-rotates. Our ledger has no
   angular-momentum channel — a coherent frame-alignment pulse would
   have to park its recoil in `ke`/`heat`, and nothing currently
   audits that transfer.
2. **The 4π period.** `PAR(f)` gives the substrate its two sheets;
   no experiment has yet carried a frame around a vison loop and
   checked which sheet it lands on.
3. **The g analog.** g = 2.00231930436 is measured to 13 digits —
   the 0.1% excess is self-field dressing (Schwinger α/2π). A walker
   is dressed by its own incipient/heat cloud in the same spirit; no
   effective gyromagnetic ratio has been computed, so there's nothing
   to compare.

## Substrate mappings (bravais + moore26)

- **Two-valuedness** → the C2 sheet of 2O × C2 (`PAR(f)=f&1`); g/u
  species are parity eigenstates.
- **Stern–Gerlach apparatus** → the species-gated demon cut: a
  position-dependent splitter that passes g and refuses u — the
  turnstile scenario runs it live.
- **720° / −1 per 2π** → vison holonomy: a plaquette of π-flux is
  the Z2 center element; transporting a frame once around it should
  flip the sheet, twice should restore.
- **Thomas half** → `u6(g_c)` wing-hop conjugation — frame transport
  on closed paths accumulates the geometric piece automatically.
- **Bellinfante circulation** → `winding`/`dd` lanes + `momentum[]`
  around a knot — AM without a rotor.
- **Pauli exclusion** → group-center contact exclusion (dF=+e blocks):
  two walkers cannot share the contact state.
- **Einstein–de Haas recoil** → `ke`/`heat` channels — the ledger
  closes but has no dedicated AM register (open).

## Proposed experiment: `holonomy`

The substrate's Rauch–Werner. Seed a probe walker and drive it on a
closed loop around a plaquette, reading `PAR(f)` at return:

1. Loop around **vacuum**: expect no sheet flip.
2. Loop around a **seeded vison**: expect a flip — the π-flux is the
   double-cover center; one lap = one −1.
3. Loop around the same vison **twice**: expect no net flip — the 4π
   period measured, if the gauge transport composition is honest.

Controls: loop sense (reversed holonomy should still flip — Z2 has no
inverse distinction), off-plaquette detours, and an unseeded plaquette
threaded by the same walk count (rules out path-length effects). If
lap 2 flips the wrong way, the u6(g_c) transport doesn't compose
faithfully around the defect and the frame lift is decoration, not
structure.
