---
title: "Electron Spin — The Angular-Momentum Question"
audio: /audio/electron-spin.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Electron Spin — The Angular-Momentum Question

*Video transcript (YouTube B0JzlbPL7EE) — the measured route from
Einstein–de Haas (1915) to Dirac's square root (1928), closing on the
Bellinfante/Ohanian picture of spin as circulating wave momentum.
Source archived at [/library/raw-B0JzlbPL7EE.txt](/library/raw-B0JzlbPL7EE.txt).
What matters here: every experiment in the video falsifies a model,
and the substrate has a candidate register for nearly every verdict.*

::: info Engine era
Primary audit target: `bravais` (`GAUGE_MODE=4`, `Z_2` visons) +
`moore26`; `weyl` v5.4 notes appended at the tail — continuous `U(1)`
phases replace binary visons there.
:::

## The five measured falsifications → substrate registers

| experiment | measured verdict | substrate analog | status |
|---|---|---|---|
| Einstein–de Haas 1915 + Barnett | magnetizing a rod makes it rotate; AM conserved; moment per unit L is 2× the orbital ratio | no AM column exists because there is no separate AM observable: an internal flip IS a gauge operation — crossing a defected link PE-flips the frame AND toggles the link, booking `dE=(4−2vb)·E_VISON` into ke (inertial) or landing-site heat (ergodic — the "rod" absorbing recoil) | **measured** (`align-audit`): 12-flip batch, Δke=+384 / Δgauge_E=−384, resid=0 |
| Stern–Gerlach 1922 | beam splits into exactly 2 lines — a two-valuedness, not a smear | `PAR(f)=f&1` splits the 96-state frame into two sheets; walker species g/u (gerade/ungerade); the demon's species-gated cut at x=7.5 is a working S–G analog — admits g, refuses u | by construction; turnstile scenario demonstrates it live |
| Anomalous Zeeman / Landé g / sodium doublet | level shifts ∝ m_j·g; g composes from constituents (4/3, 2/3, 2) | species-gap channel added (`GAUGE_MODE=2`, `MU`): g/u crossing energy splits by ±MU — a two-level Zeeman term with a sixth `internal` ledger column; refusal at ke<MU is the energetic S–G force | **measured** (`zeeman` + `zeeman-sg` + `zeeman-derived` + `zeeman-measure`) — σ·B coupling now *derived*: unique Z2-symmetric form `\|4 − 2vb\|` with scale `\|dE\|` read off the field |
| Thomas precession ½ | geometric phase: orbiting the nucleus retro-precesses the spin at half the field rate | wing hops conjugate the joint state by `u6(g_c)` — gauge transport on a curved path accumulates holonomy | **measured** (`precession`): π spinor rotation per hop, rep-exact to 3e-7 |
| Rauch–Werner 1975–78 | spinor period is 4π: counts repeat at 716.8°±3.8, not 360° | the frame group IS a double cover — O_h^D = 2O × C2; a spatial 2π lifts to a non-identity element, only 4π closes | **measured** (`holonomy`, below): one vison lap flips the sheet (`F_end == F_clean·PE`), two restore it |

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

1. ~~The AM column~~ — **measured** (`align-audit`, below): an
   internal flip is already a gauge operation; the recoil books
   exactly into `ke↔gauge_E` (inertial) or `heat↔gauge_E` (ergodic —
   the rod's share). No sixth column needed — the audit even caught
   the counter missing the odd-sublattice gauge field (fixed).
2. ~~The 4π period~~ — **measured** (`holonomy`, below): one vison
   lap flips the sheet, two restore it.
3. ~~The g analog~~ — **partially measured** (`precession` +
   `zeeman`, below): the kinematic half is rep-exact — the bond
   spinor transports by exactly u6(GAUGE[c]) per hop (π per link,
   all 169 Eab pairs to 3e-7). The dynamical half now has a channel:
   `GAUGE_MODE=2` adds the species gap MU — a two-level Zeeman term
   where g/u crossing energies split by ±MU, refusal at ke<MU is the
   energetic S–G force, and a sixth `internal` ledger column keeps
   the books honest. And the remaining gap closed too: `zeeman-sg`
   built the plaquette-holonomy coupling (`σ·B` on the bond's own
   axis), `zeeman-derived` read the splitting scale `|dE|` off the
   field rather than the parameter, and `zeeman-measure` confirmed
   the unique Z2-symmetric form `|4 − 2vb|` — the coupling is now
   derived, not inserted.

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
- **Einstein–de Haas recoil** → `ke↔gauge_E` (inertial) /
  `heat↔gauge_E` (ergodic) — internal flips are gauge operations;
  the recoil is the vison ledger itself (measured, resid=0).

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

## Measured: `align-audit` — the Einstein–de Haas ledger

`script/rellink/align-audit.mjs` (wasm rev c26b619-visfix).
A batch of internal flips driven coherently: 4 massless probes
crossed painted defect corridors in GAUGE_MODE=1 — each crossing
PE-flips the frame AND heals the crossed link (vb=4 → −32 gauge_E,
+32 ke):

| arm | result |
|---|---|
| A read-only control | 12 flips, ledger untouched — flips are free when the field can't write back |
| B inertial batch | 12 flips → Δke **+384** / Δgauge_E **−384** exactly, resid=0 — the recoil is gauge-booked 1:1 |
| C spend-back | harvested +96 then re-minted −96 on the clean rail beyond — nets to zero, resid=0 |
| D ergodic | wanderer heals book +32 to landing-site **heat** — the rod's share of the recoil — while mints debit ke; resid=0 |

The E-dH answer: the substrate has no AM column *because it doesn't
need one* — the internal state change is not a rotor, it's a gauge
transition, and its recoil is the vison rest-energy ledger. Ergodic
matter (the "bulk") absorbs it as local heat; inertial matter absorbs
it as acceleration. Both columns audited closed.

**Caught a real audit bug**: the first arm-D run showed resid=−128 —
the probe traced it to `bravais_visons()` scanning only even-parity
sites. Every EDGES vector has even coordinate-sum, so hops preserve
x+y+z parity: the lattice is **two disconnected FCC sublattices** and
every triangle lives in one of them. Painted links and walkers on the
odd sublattice had a gauge field the ledger's gauge_E column couldn't
see — the dynamics were conserved, the counter was blind. Fixed (the
/6 incidence count is correct over all sites); wasm rev
`c26b619-visfix`.

## Measured: `precession` — spinor transport rate (the g-analog)

`script/rellink/precession.mjs` (wasm rev c26b619-visfix).
`GAUGE[c]` is the π-rotation about each edge's own axis in the 2O
lift (u6 maps quaternion `(q3,q2,q1)→(x,y,z)`). A lone riding wing
(parked partner) conjugates the bond by u6(GAUGE[c]) per hop; Eab
tomography over all 13×13 axis pairs vs `−(Rⁿa)·b`:

| arm | result |
|---|---|
| P1 bare, c0 | maxErr ~3e-7 for 8 hops — **rep-exact, zero anomalous term**; axis (0,1,1)/√2 pinned (E(7,7)=−1); U²=−I at 2 hops, U⁴=+I at 4 |
| P2 lockstep | symmetric wings: pinned to 3e-7 — (U⊗−U)\|singlet⟩=−\|singlet⟩, phase only |
| P3 direction | c4 rotates about (1,0,1)/√2 — the connection is direction-dependent, not universal |
| P4 dressed | backreaction on: heals accelerate the massive wing (ke 32→128, schedule shifts) but Eab-vs-hop-count stays 3e-7 — **dressing perturbs the trajectory, not the transport law**; resid=0 |

The g-factor translation: what the substrate *has* is the kinematic
half of Dirac's result — the two-component wave and its exact
transport law. The bond spinor rotates π per link crossed (the −1
after two hops is a global phase on the bond — correctly invisible
to Eab; the discrete sheet flip lives on F, measured in `holonomy`).
Backreaction plays the Schwinger-dressing role but books into
kinematics (ke, schedule), leaving the law rep-exact.

## Measured: `zeeman` — the two-level field term

`script/rellink/zeeman.mjs` (`GAUGE_MODE=2`, wasm rev cf09a81-mu).
The missing ingredient was a field *direction*; the minimal version
is a species gap: on a defected-link crossing, `g→u` buys `+MU` of
internal energy from ke (refused outright below the threshold — the
energetic Stern–Gerlach force) and `u→g` releases it. A sixth ledger
column `internal = MU·#u` keeps it conserved.

- **Threshold sharp at MU**: ke=8 crosses (parks, heal→heat+32); ke=7 refused
- **Alternating corridor**: ke 32→56→96→120 with int 0→8→0→8, resid=0 per tick
- **Magnetization pulse**: 16 u ergodic → 9 conversions in 60t; internal −72, gE −176, heat+drained +248 exactly — u→g is a ratchet (release goes to heat, never re-affords), so the defected region aligns the gas and pays the Zeeman energy into the bulk — *the E-dH magnetization step with the alignment energy explicit*

Honest status: MU is an inserted parameter, not a derived constant.
The substrate now supports the channel; the earned version needs the
plaquette-holonomy direction coupling (`σ·B` on the bond's own axis)
before calling the ratio "gyromagnetic."

## Measured: `zeeman-sg` — the σ·B version, analyzers and the Born law

`script/rellink/zeeman-sg.mjs` (`GAUGE_MODE=3`, wasm rev sg-rngfix).
The directional coupling the mode-2 status called for: a defected
link's field axis is its own transport axis `n̂(c) = (q3,q2,q1)` of
`EL[GAUGE[c]]` — the same axis `u6(GAUGE[c])` precesses about, so
readout commutes with transport. A crossing bonded wing gets its
slot projectively read on `n̂(c)`: Born weight `(1±⟨σ_n⟩)/2`, the
bond's `zE` register takes ∓MU (booked into `internal`), ψ collapses
to the rank-1 product, and an unaffordable anti-aligned outcome
refuses the hop — the full S–G apparatus, on the bond's own C⁴
spinor rather than a species label.

- **Collapse exact**: post-readout Eab = `−(a·n̂)(b·n̂)` over all 169
  axis pairs, maxErr 9e-8
- **Born rule**: 0.47 on singlets (s=0 → 50/50)
- **Analyzer memory**: same-axis repeat = 1.000; orthogonal = 0.512
- **The cos²(θ/2) law**: 60° sequential arm repeats at 0.775
  (want ~0.75) — conditional Born statistics on the bond's spinor
- **Field-gradient force**: ke=4<MU=8 anti-aligned rolls bounce; the
  bond is left uncollapsed on every bounce — measurement happens
  *on* the crossing, not before the go/no-go

Along the way the run caught a real substrate bug: xorshift64 is
GF(2)-linear, so ensemble harnesses re-initialized with consecutive
seeds see correlated/quantized draw streams at late positions —
the 0.53 anomaly was the harness, not the physics. Fixed by hashing
the seed through fmix64 in `bravais_init`.

## Measured: `zeeman-derived` — the coupling falls out of the field

`script/rellink/zeeman-derived.mjs` (`GAUGE_MODE=4`, rev sg-derived).
The remaining "inserted parameter" answer: the only field energy a
crossing sees is the link's own flip cost `dE = (4−2vb)·E_VISON`, so
`GAUGE_MODE=4` derives the gap as `mu_eff = |dE|` — read live per
crossing. The Zeeman splitting is proportional to local field
strength, and a new predicate follows for free: a vb=2
(energetically neutral) link **can't resolve a spin at all** — the
readout is skipped, the singlet passes through transported but
unmeasured (|E|²=3, full rank). Measurement requires the field to
hold energy. All statistics unchanged (Born 0.48, memory 1.0,
cos²30° ≈ 0.775) — probabilities don't see the scale.

The last authored pieces: the functional form `|4−2vb|` (a choice
among field-strength measures) and the readout mechanism itself —
the energy scale is no longer a free number.

## Measured: `zeeman-measure` — the functional form is forced too

`script/rellink/zeeman-measure.mjs` (modes 4/5/6).  Tested the
remaining authored choice — which field-strength measure sets the
gap — by running all three candidate profiles (`|4−2vb|`, `vb`,
`4−vb`) live across vb=0..4.  The flip-pair arm decides it: vb=1
and vb=3 are Z2-equivalent (the backreaction maps vb↔4−vb on every
crossing), and only `|4−2vb|` gives them equal gap — the monotone
measures break the defect field's own symmetry and put dead bands
on physically loaded configurations (vb=0 kills the most committed
link; vb=4 kills the link that *is* the stored flux).  The dead
analyzer lands at vb=2 — neutral frustration, the one cell where
"no field" is true.  The gap is now fully derived: scale = the
link's own flip cost, form = the only Z2-symmetric profile.

## v5.4 bridge — the vison grew into a gauge field

The `bravais`-era record above ends at `GAUGE_MODE=4` — binary
`Z2` visons carrying a derived Zeeman gap. `weyl` (Engine v4)
replaces the binary defect with a continuous `U(1)` link phase
`A[a]`: Peierls holonomy that steers charges into real cyclotron
arcs (W3/W4), and `C(ψ)` conjugation flips matter/antimatter
bit-exact (W4). Measurement also moved up an era: instead of
vison-link flip costs, collapse is a bath-funded Landauer
settlement — a `WALL_DET` click needs a solvent thermal purse, and
on the calibrated Creutz bath its firing rate crosses ~50%
(`0.523` vs `0.500`) at the Landauer threshold `E_res = T·ln2`
(W28/W31/W36b). The
720° double-cover tether this page establishes still stands —
`weyl`'s chiral bispinor is its carrier.
