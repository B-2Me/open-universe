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
2. ~~The 4π period~~ — **measured** (`holonomy`, below): one vison
   lap flips the sheet, two restore it.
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

## Measured: `holonomy` — the substrate's Rauch–Werner

`script/rellink/holonomy.mjs` (wasm rev 6c4ea9f). A massless probe
(1 hop/tick, steered `dir`) carried around a closed triangular
plaquette; `PAR(F)` read per landing:

| arm | result |
|---|---|
| clean plaquette, 1 lap | 0 flips — sheet held |
| vison plaquette, 1 lap | 1 flip — `F_end == F_clean·PE` **exactly**; the vison inserts the center element |
| vison plaquette, 2 laps | 2 flips → sheet restored — **the 4π period** |
| reversed loop | still flips (Z2 is achiral) |
| out-and-back on painted edge | even — can't fake a vison |

The verdict the video leaves structural, the substrate makes
dynamical: traversing a π-flux **is** the −1 of a full rotation —
one lap flips the sheet, two restore it. The frame lift is the
connection matter actually reads, not decoration.
