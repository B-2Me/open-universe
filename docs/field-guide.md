---
title: Field Guide — The Models Behind the Papers
---

# The Field Guide

*A mechanic's handbook to the five preprints: the moving part first,
the live machine second, the textbook word last.*

Physics jargon has a bad habit of burying a dead-simple machine under
a proper noun. *Chiral bispinor*, *Peierls holonomy*,
*Englert complementarity* — these sound like graduate-school
gatekeeping, but the mechanisms underneath them are startlingly
tactile: two halves playing catch, links charging a toll at both
ends, a detector refusing to click when its wallet is empty.

This guide flips the textbook order. Every card runs the same four
beats:

1. **The mental model** — plain English, zero equations, no
   rubber-sheet lies.
2. **See it move** — one click into a live browser demo.
3. **The textbook name** — the jargon, *after* you've watched the
   thing it names.
4. **The real-world benchmark** — where nature actually exhibits
   that mechanism.

No prerequisites beyond patience. Every demo link opens the actual
engine running in your browser — nothing is canned.

---

## 1 · Strict Wallets &amp; Local Grids

### The ledger world

**The picture:** Picture reality as a giant 3D grid of tiny accounting
offices. Each office keeps a fixed-size ledger — never a page more,
never a page less. Energy moves between offices the way money moves
between accounts: every transfer is booked twice, every rounding
scrap lands in a "small change" drawer, and no office may spend
energy it doesn't have on hand. There is no empty stage behind the
offices — the offices *are* the stage. And nothing travels faster
than one office-to-office hop per tick of the master clock.

**Try it live:** [Cartan's Cascade](/cascade-demo) is the flagship —
pick `walker` and watch a knot of stored energy cruise at the hard
speed limit of one cell per tick. [Yarkovsky's Ember](/ember-demo)
shows the thermal layer: heat diffusing cell to cell, booked to the
unit.

**The textbook words:** The grid is a *lattice*; the fixed ledger is
a *state vector*; "every transfer booked twice" is a *conservation
law*; the one-hop speed limit is *causality* (or *locality*); "no
spending what you don't have" is *solvency*; the small-change drawer
is *sub-quantum remainder bookkeeping* — the thing that lets an
integer machine claim *exact* conservation instead of approximate.

**In nature:** Every conservation law you've ever met — energy,
charge, momentum — is the same bookkeeping insistence. The lattice's
novelty isn't the accounting; it's refusing to round.

### The audit reflex

**The picture:** A ledger that never lies still has to be *audited*.
The engine carries live counters that would scream the moment a
single quantum vanished or appeared from nowhere — like a bank that
reconciles every branch every tick, in public.

**Try it live:** in [Wilson's Flux](/flux-demo), the HUD's `dW` and
`dEM` dials sit at exactly `0` while waves and fields slosh energy
between ledgers — that's the audit running.

**The textbook words:** *Residual invariant* (`resid_total == 0`),
*bit-exactness*, *closure under truncation*.

**In nature:** This is the discipline behind every precision
experiment — the cavity QED and Penning-trap tests of QED exist
because physicists insist the books balance to the last digit.

---

## 2 · Waves, Loops, and Why Geometry Beats Pushes

### Steering without touching

**The picture:** Imagine a city block where every street corner
rotates your compass needle by a tiny fixed amount. Walk the block
one way and you come back pointing slightly left; the other way,
slightly right. Nobody shoved you — the *route itself* carried the
twist. Now let a wave pour across a city full of tilted corners:
pieces traveling adjacent streets arrive slightly out of step, and
the whole wavefront steers into a smooth curve. A force has appeared
with no push anywhere.

**Try it live:** [Wilson's Flux → cyclotron](/flux-demo?sc=cyclotron).
The cyan packet arcs in a circle — there is zero force code in the
engine; the links are pre-twisted. Click **±B** to flip every corner
twist and watch the arc mirror bit-for-bit. For the bookkeeping
version, [ab ports](/flux-demo?sc=abports&flux=0) sends two paths
around a single twisted link: sweep the **Φ** dial and the detection
fringe swings between ports even though no path touches the twist.

**The textbook words:** The corner angle is the *gauge potential*
`A` (stored as a *Peierls phase*); the total twist around a block is
the *holonomy* — which *is* the magnetic field `B = ∇×A`; re-zeroing
corner conventions without changing any loop's twist is *gauge
invariance*; the fringe's dependence on an untouched twist is the
*Aharonov–Bohm effect*; the arc is the *cyclotron orbit*; the
per-link bookkeeping of charge is *Gauss's law*.

**In nature:** The Aharonov–Bohm fringe shift was measured directly
in electron holography (Tonomura's toroidal-magnet rings, 1986) —
the flagship proof that the loop twist, not the local field, is the
physical object. Cyclotron arcs steer every accelerator ring on
Earth.

### Repulsion and attraction from the same dial

**The picture:** Two packets that read the same corner dials can
drift together or apart depending on one thing: whether they read
the dials *forwards* or *backwards*. Same streets, same twists —
opposite-sign readers repel where like-sign readers attract.

**Try it live:** [Wilson's Flux → rutherford](/flux-demo?sc=rutherford&charge=1):
a light packet flies past a heavy amber nucleus and bends away.
Flip the **charge** select to `−q` — it bends *toward*. At `0` it
sails straight through.

**The textbook words:** Charge sign `q`, Coulomb attraction and
repulsion, Rutherford scattering.

**In nature:** Rutherford's 1911 alpha-foil experiment — the
scattering pattern that discovered the nucleus — is exactly this
toy: one light projectile, one heavy target, one sign flip away
from attraction.

---

## 3 · Two Halves Trading Places (Mass &amp; Time)

### Mass is a handshake frequency

**The picture:** A "massive" particle at rest is really two massless
half-particles — a left-handed one and a right-handed one — playing
an endless game of catch, swapping the lead μ times per tick. The
*rate of the swapping* is what we call mass. Now push the pair
sideways: each half must spend part of its step budget on forward
hops, so the catch game slows down. The internal clock ticks slower
*because* the same legs now have somewhere to go. Time dilation
isn't an effect added on top — it's the same budget, spent
differently.

**Try it live:** [Wilson's Flux → boost, proper-time
view](/flux-demo?sc=boost&layer=propertime). An electric field
accelerates the packet; watch the ice-blue glow *dim* as it speeds
up — the dimming is the clock slowing, measured by the wave's own
self-overlap, not by any formula.

**The textbook words:** The two halves are a *chiral bispinor*
(`L`, `R` — literally a *Weyl pair*); the catch rate is *rest mass*
`μ`; the internal overlap is *proper time*; the dimming is
*Lorentz time dilation* `1/γ`; the hop ceiling is the *light cone*
(`c = 1` in lattice units).

**In nature:** Cosmic-ray muons arrive at the ground that should
have decayed kilometers higher — the atmosphere measures their
slowed clock every day. GPS satellites carry this same correction
in firmware.

### When the clock is a file, not a formula

**The picture:** Because the clock is *literally the overlap of two
waves*, you can store it in a variable and carry it around — no
external observer required. Two identical internal clocks, one
parked, one boosted, drift out of sync by exactly the amount the
mechanism predicts.

**Try it live:** [Dirac's Belt v3 → dilated clock](/belt3-demo)
(pick `dilated clock` in the dropdown) runs the twin-clock
comparison live.

**The textbook words:** *Zitterbewegung* (the zig-zag itself),
*proper-time accumulation*, the *twin paradox*.

**In nature:** Atomic clocks flown around the world
(Hafele–Keating, 1971; optical-lattice twins today) measure this
same drift to parts in 10¹⁸.

---

## 4 · The Second Sheet (Spin, Antimatter &amp; Handedness)

### Why 360° isn't a full turn

**The picture:** Hold your hand out flat, palm up. Rotate it
360° — your arm is twisted. Keep going to 720° — the twist finally
releases. Some objects in mathematics live on that two-sheeted
covering: one full turn gets you to the *other sheet*, two get you
home. On the lattice, this isn't a metaphor — it's a literal frame
register with 96 orientations, and the hop rules make the
720° closing happen mechanically.

**Try it live:** [Dirac's Belt v2](/belt-demo) — the `belt` and
`wake` scenarios run walkers over the orientation group and let you
watch the second sheet close.

**The textbook words:** The two-sheeted covering is the *double
cover* (spinors!); the 96-state frame group is the *binary
octahedral group × parity sheet* `2O × C₂` (`O_h^D`); a
`360° → −1` sign is *spin-½ behavior*; the ring defects it leaves
behind are *visons* (Z₂ vortices).

**In nature:** Neutron interferometers measure the −1 sign at 360°
directly (Rauch & Werner's classic experiments) — the second sheet
is a laboratory observable, not a curiosity.

### Antimatter reads the map backwards

**The picture:** Remember the twisted street corners? Antimatter is
the *same* wave walking the *same* streets — just reading every
corner angle with the opposite sign. No new ingredients: reverse
the reading, and every curve mirrors.

**Try it live:** [Wilson's Flux → cyclotron](/flux-demo?sc=cyclotron),
then click **C(ψ)** mid-flight: the packet becomes antimatter on the
spot (same brightness, opposite charge read) and the arc flips
direction — bit-exact, since the involution is integer-exact.

**The textbook words:** *Charge conjugation* `C(ψ)`; the invariance
is *C symmetry combined with gauge conjugation*; the arc mirror is
the *B → −B duality*.

**In nature:** Positrons in the same spectrometer magnet curve the
opposite way — the original 1932 Anderson photograph of antimatter
is literally a mirrored arc.

### Left-handed doors

**The picture:** Some link dials are picky: they only grip the
*left-handed* half of the wave. A right-handed half passes the same
link untouched — not because it's shielded, but because the door
itself has a handedness. Mix in a third species of link and the
left-handed half can even change flavor mid-flight.

**Try it live:** [Wilson's Flux → weak SU(2)](/flux-demo?sc=weak): a
cyan `e_L` packet crosses the weak-link slab and flips to an amber
`ν_L`; the `e_R` control sails straight through the same slab —
parity violation you can watch.

**The textbook words:** *Chirality* (L vs R), *parity violation*,
*non-Abelian gauge fields* (the link stores a *matrix*, an
SU(2)<sub>L</sub> quaternion, not a scalar), *flavor mixing*,
and the *Higgs* site field that screens the force into a mass gap.

**In nature:** Parity violation was the 1957 Wu cobalt-60 shock;
charged-current flavor changes are the everyday business of every
neutrino detector.

---

## 5 · Gravity as Local Tick Speed

### Slow clocks bend light — twice

**The picture:** Now give each office its own wall-clock speed
`α`. Matter makes nearby offices run slower. Here's the mechanism
that does all the work: to cross between two offices, a hop needs
consent from *both* ends — the sender offers at its tick rate, the
receiver accepts at its own. So the toll is the *product* `α·α'`.
A resting clock notices one slow neighbor: rate `α`. Light, which
is always hopping, pays the toll twice: `α²`. Slow the clocks near
a lump and light bends *twice as much as a naive clock argument
suggests* — not because of curved space geometry, but because two
signatures are required per crossing.

**Try it live:** [Wilson's Flux → gravity, light
lensing](/flux-demo?sc=gravity&grav=lensing): two EM beams graze
the same `α` well and bend inward. Switch to **free
fall** — a light packet and a heavy packet drop *side by side*:
the toll doesn't care what you weigh. And **self-sourced** mode
lets a resting lump dig its own well.

**The textbook words:** `α` is the *lapse* (the `g₀₀` clock rate);
mass-independent fall is the *weak equivalence principle*
(Galileo/MICROSCOPE); the doubled light cost is *Shapiro delay* +
*gravitational lensing* with the *PPN parameter
`γ = 1`* — famous as the number general relativity predicts and
experiments confirm; the twin-tick slowdown is *gravitational
redshift* (Pound–Rebka).

**In nature:** Cassini's radio link grazing the Sun measured
`γ = 1.000021 ± 0.000023` — the best-constrained number in
experimental gravity. GPS applies the `α` redshift daily.

### Spinning mass drags the toll booth

**The picture:** If a lump's energy *flows* — say it's spinning —
the toll booths themselves tilt: the hop price gains a directional
bias `β` that drags anything passing through, light and matter
identically.

**Try it live:** [Wilson's Flux → frame drag](/flux-demo?sc=framedrag):
a vortex lump spins up a `β` ring; a co-rotating light lane pulls
ahead of a counter-rotating one.

**The textbook words:** *Gravitomagnetism*, *frame dragging*, the
*ADM shift vector* `β`.

**In nature:** Gravity Probe B's gyroscopes and the LAGEOS
satellites measure Earth's dragging directly — the one channel
where the paper reports an honest *failure* of the toy model
(Chapter 8 tells that story).

---

## 6 · The Wall Between Local Lists and Quantum Pairs

### Two ledgers, one impossible score

**The picture:** Give every office a notebook. Two offices far
apart each answer randomly when asked one of two questions — but
correlate their notebooks afterward and some combinations stay
impossibly consistent: the score `S` can reach `2.828` where any
*pair of pre-written local notebooks* caps at `2`. The catch: to
hold a shared non-factorizable history, the records can't be two
independent lists anymore — they must be *one* record. A lattice
of local accounts can reproduce correlations *in time* at a single
site, but the spacelike two-site version needs records that refuse
to split.

**Try it live:** [Dirac's Belt → swap](/belt-demo) (pick `swap`)
runs the heralded entanglement-swap protocol — the correlation is
carried by a fused record, never by messages.

**The textbook words:** Local notebooks = *local hidden variables*;
the cap `S ≤ 2` is the *CHSH/Bell inequality*; `2.828` is the
*Tsirelson bound* `2√2`; the single-site version is the
*Leggett–Garg inequality*; fusing two pairs' records is
*entanglement swapping*; the strongest no-signaling score `4` is
a *PR box*.

**In nature:** Loophole-free Bell tests (2015, Delft/NIST/Vienna)
closed the door on local notebooks — `S > 2` is the measured world.

---

## 7 · Measurement as a Paid Receipt

### A click is a purchase

**The picture:** A detector isn't a magical observer — it's just
more offices with a cash register. Registering "the wave was here"
costs a fixed quantum of energy, paid out of the site's heat
wallet. Empty wallet → the register starves and nothing is
recorded. And here's the deep part: if the arriving wave pays for
its *own* click without dipping into the bath, the click exists —
but the quantum correlations it supposedly "collapsed" survive
untouched. A record nobody paid heat for can't erase entanglement.

**Try it live:** [Wilson's Flux → quantum eraser, cold
sensor](/flux-demo?sc=eraser&eraser=cold): the unfunded sensor
starves (`starved` climbs, fringe stays perfect). Flip the sensor
to `self` — the clicks happen for free and `V = 1` survives
anyway. Now `partial`/`full`: paid sensing destroys the fringe in
exact proportion to the heat spent.

**The textbook words:** The starving register is *strict local
funding*; the click cost is *Landauer's principle* (erasure is
paid in heat); fringe visibility `V` trading against path
distinguishability `D` along `V² + D² = 1` is *Englert
complementarity*; `def = 0` self-funding explains why "weak"
measurements can register without collapsing.

**In nature:** Trapped-ion and colloidal heat engines have
*measured* the Landauer cost of one bit of erasure —
`k_BT ln 2` of unavoidable heat per bit, confirmed to a few
percent.

### Unrecording is real — unless the heat is gone

**The picture:** Let the passing wave whisper its path to a
scratchpad (a *reversible*, heat-free exchange). The fringe dies —
the path is now marked. But read the scratchpad in a rotated
question *after* the beams recombine, and the lost fringe sorts
back out into two perfect complementary fringes: +100% and −100%
visibility halves. Unless the scratchpad first leaked heat into
the bath — then the marks are smeared irreversibly and no clever
question brings the fringe back.

**Try it live:** [quantum eraser → ancilla](/flux-demo?sc=eraser&eraser=anc)
(the merge fringe dies: ports sit 50/50), then
`ancilla + H` — the rotated readout resurrects `V_cond ≈ ±1.000`
in the HUD. `ancilla + bath` kills it permanently.

**The textbook words:** The scratchpad is an *ancilla qubit*; the
reversible whisper is an *entangling CNOT*; the rotated question is
a *Hadamard-basis readout*; the whole protocol is Wheeler's
*delayed-choice quantum eraser*; the thermal kill is *irreversible
decoherence*.

**In nature:** Delayed-choice eraser experiments (Kim et al. 2000;
Vienna and beyond) show exactly this: the choice of what to ask
*after* the fact sorts recorded outcomes into fringes that "were"
or "weren't" there.

---

## 8 · How to Catch Yourself Lying (Controls, Retractions &amp; Bounds)

### The other half of every experiment

**The picture:** A good experiment spends half its effort trying to
*break* its own result. Every claim in these papers sits next to a
control arm — a run where the mechanism is switched off and the
effect *must* vanish, or the claim dies. Some did die: the record
keeps the retractions, because an honest failure is worth more than
a tuned dial.

**Try it live:** The pattern shows up inside the demos: `rutherford`'s
`0` charge arm is the null control; `quantum eraser`'s cold arm is
the starved control; `cyclotron`'s `C(ψ)` is a bit-exact mirrored
control. For the meta-story, read
[Engineering Patterns](/engineering-patterns) — the catalog of
ways a measurement can quietly lie to itself — and the
[Redactions](/interference/archive/redactions) ledger, where dead
claims are kept on record.

**The textbook words:** *Control arms*, *ablations*, *null tests*,
*retractions*, *baseline confounds*, *falsifiability*.

**In nature:** Blinding and sham controls are why modern
experiments survive at all — this is the same instinct, applied to
a simulation that could fool itself silently.

### The telescope test

**The picture:** Finally: lay the toy next to real instruments.
Where the lattice's crude clock-speed gravity meets Cassini's
spacecraft signal, it lands inside the measured band. Where a
satellite orbit needs the full `1/r` tail, the toy's screened
version *honestly fails* — and says so. The point isn't that the
model is right; it's that you can *check*.

**Try it live:** The [Bounds Audit](/weyl-bounds) walks each
confrontation line by line — cavities, LHAASO, Cassini, Landauer,
LAGEOS — with the measured residuals.

**The textbook words:** *Observational bounds*, *Lorentz-invariance
violation* tests, *Yukawa screening* vs `1/r` tails, *frame-dragging
precession*.

**In nature:** LAGEOS's laser-ranged orbits, LHAASO's multi-TeV
photon arrivals, cryogenic optical cavities — the same instruments
the audit cites are the ones the real constraints come from.

---

## 9 · Reading Maps — Picking Up Each Paper

Five cards, one per preprint: what it settles, what it costs, and
what to read first.

| Paper | The question it settles | Read chapters first | Open it |
|---|---|---|---|
| **I — The Lattice Ledger** (`moore26`) | How far strict local bookkeeping gets you: thermodynamics, circuits, optics — before hitting the wall where per-site lists can't hold quantum pairs | 1, 8 | [page](/moore26-paper1) · [PDF](/preprints/paper1-moore26.pdf) · [rules](/ref/moore26-rules.html) |
| **II — The Second Sheet** (`bravais`) | What a group-valued orientation buys: 720° spinor sheets, spectral shells, funded demons — and the exact coordinate where the quantum gap lives | 1, 2, 4, 6 | [page](/bravais-paper2) · [PDF](/preprints/paper2-bravais.pdf) |
| **III — The Measurement Floor** (`bravais` M6–M9) | How much of "measurement" is mechanics: analyzers, records, deferred collapse — and the audit escapes that caught self-deception | 6, 7, 8 | [page](/bravais-paper3) · [PDF](/preprints/paper3-measurement.pdf) |
| **IV — The Closed 36-Byte Loop** (`bravais3`) | A sealed wave↔matter↔gauge engine in 36 bytes: contractive Dirac transport, stencil geometry, proper time | 1–4, 7 | [page](/bravais-paper4) · [PDF](/preprints/paper4-closed-loop.pdf) · [rules](/ref/bravais3-rules.html) |
| **V — The 384-Byte Counterexample** (`weyl`) | Gauge structure *and* gravity from link consent: `γ_PPN = 1` forced, measurement funded in heat, honest bounds | all of 1–8 | [page](/weyl-paper5) · [PDF](/preprints/paper5-weyl.pdf) · [rules](/ref/weyl-rules.html) |

*Deep-dive companions:* the engine tours ([moore26](/moore26-tour),
[weyl](/weyl-tour)) translate the same campaigns into plain
language; the findings monographs
([v3](/bravais3-findings), [v4](/weyl-findings)) hold every integer;
the [bounds audit](/weyl-bounds) keeps the telescope confrontations.

---

## 10 · The Jargon Decoder Ring

*Scary word → the thing you already watched → where to see it.*

| Term | Plain meaning | See it |
|---|---|---|
| lattice / stencil | the grid + its fixed neighbor list | ch. 1 |
| solvency / strict funding | no spending energy you don't have | ch. 1, 7 |
| conservation ledger (`resid`) | the every-tick audit that must read zero | ch. 1 |
| Peierls phase | the corner-twist angle on each street segment | ch. 2 |
| holonomy / gauge field `A` | total twist around a loop | ch. 2 |
| Aharonov–Bohm effect | a fringe moved by a twist no path touched | ch. 2 |
| gauge invariance | re-zeroing conventions without changing any loop | ch. 2 |
| cyclotron / Lorentz force | the arc a twisted city steers a wave into | ch. 2 |
| chiral bispinor (`L`/`R`) | the two massless halves playing catch | ch. 3 |
| mass `μ` | the catch rate | ch. 3 |
| proper time | their overlap — the internal clock amplitude | ch. 3 |
| Lorentz factor `1/γ` | the clock's dimming at speed | ch. 3 |
| spinor / double cover | needing 720°, not 360°, to unwind | ch. 4 |
| vison | the ring defect the sheet leaves behind | ch. 4 |
| charge conjugation `C(ψ)` | reading every corner backwards | ch. 4 |
| parity violation | a door that only grips left hands | ch. 4 |
| non-Abelian gauge field | a link dial that stores a matrix, not a number | ch. 4 |
| Higgs screening | a site fog that shortens the door's reach | ch. 4 |
| lapse `α` | an office's local tick speed | ch. 5 |
| equivalence principle | the toll doesn't weigh you | ch. 5 |
| Shapiro delay | light paying `α²` through a slow district | ch. 5 |
| `γ_PPN = 1` | the doubled-bend factor, forced by two signatures | ch. 5 |
| frame dragging / `β` | toll booths tilted by spinning mass | ch. 5 |
| Bell / CHSH `S ≤ 2` | the best score two local notebooks can fake | ch. 6 |
| Tsirelson bound `2√2` | the score one shared record can reach | ch. 6 |
| Leggett–Garg | the same wall measured in time at one site | ch. 6 |
| entanglement swapping | fusing two records into one | ch. 6 |
| Born rule | port weights ∝ wave intensity | ch. 7 |
| Landauer principle | a recorded bit costs heat | ch. 7 |
| Englert `V² + D² ≤ 1` | fringe visibility vs path knowledge, trading off | ch. 7 |
| decoherence | marks smeared irreversibly into the bath | ch. 7 |
| delayed-choice quantum eraser | sorting old records with a new question | ch. 7 |
| weak measurement | a self-funded click that can't collapse | ch. 7 |
| control arm | the run designed to kill the claim | ch. 8 |
| retraction | a claim kept after it died, on record | ch. 8 |
| observational bound | laying the toy next to a real instrument | ch. 8 |
| Yukawa / screened tail | a reach that quits after ℓ links | ch. 8 |
| monopole | a quantized defect of the twist field | ch. 2 ([demo](/flux-demo?sc=monopole)) |
| zitterbewegung | the catch-game itself, heard as a beat | ch. 3 ([instruments](/flux-demo?sc=instruments)) |
| vacuum breakdown / Schwinger pairs | a strong field buying matter out of empty space | *Engine v5 slot — coming* |

---

*Companion pages: [weyl Tour](/weyl-tour) · [moore26
Tour](/moore26-tour) · [Nature → Substrate
translation](/nature-translation) · [Transaction
Ledger](/transaction-ledger)*
