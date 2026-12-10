---
title: Moore26 Findings
audio: /audio/moore26-findings.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Moore26 Findings


This is the measured record of the current engine — `moore26`, a
Moore/FCC lattice substrate at `0.1 fm` per node where every node
carries `26` registers. Everything below is headless-harness output
against `src/moore26.c`, measured, including retractions. The
concluded campaign arcs (transport foundations → thermal/bunching
program) live in
[the campaign archive](/interference/archive/moore26-findings-legacy);
this page carries the current campaign — chirality, the discrete-
symmetry table, and domain-wall mechanics. Context: production
chirality replay measured P-SYMMETRIC (corr ±1.000 per parent
ordering; pooled corr=0 IS the symmetry — mirrors cancel) — see
the archive's P-census section for the harness detail.

<!-- Convention: this page carries the **current** campaign only. When
an arc concludes, its sections move to the campaign archive — don't
keep appending legacy in place. If the page outgrows a single
campaign, it becomes an overview with per-campaign sections. -->

## The P-violation is found: the annihilation rule is P-x, C-x, CP-preserving

Census (chiral-burn.mjs): odd-cell lump (mass=500, bondPar=+/-127/0)
adjacent to a charged cell (q=+/-20), 6 face sides each, 60t:
   q=+20: +127 -> 0 all sides | -127 -> 80 all sides | 0 -> 0
   q=-20: +127 -> 80 all sides | -127 -> 0 all sides | 0 -> 0
Burn iff sign(q)*sign(bondPar) < 0, exactly side-independent,
charge-limited at 4x|q|.

SYMMETRY GROUPING (burn is the observable; bondPar is P-odd — a
direction tally — charge is a scalar, P-even):
  P mirror  (+h,+d,+q -> -h,-d,+q): 0 vs 80 -> P VIOLATED, maximal
  C mirror  (+h,+d,+q -> +h,+d,-q): 0 vs 80 -> C VIOLATED, maximal
  CP mirror (+h,+d,+q -> -h,-d,-q): 0 vs 0  -> CP PRESERVED
The weak-interaction pattern exactly: maximal parity and charge-
conjugation violation with joint CP conservation.

THE PHYSICAL CHAIN (all authored, all already in the engine):
  emitters sign exhaust chargeFlight by sign(bondPar) -> conduits
  conduct that charge as a chirality signal -> contact annihilation
  burns lumps whose handedness disagrees. Charge does double duty
  as the parity carrier — the substrate's weak-charge analog.

EMERGENT CONSEQUENCE (predicted, unmeasured): anywhere net charge
develops, one handedness of mass burns preferentially — an
environmental chirality selection: a charge-biased bath is a
chirality-biased bath (a route to matter/antimatter asymmetry).

Honest flag: the selection rule is authored (designed as
matter+antimatter contact burn); the measured part is its symmetry
structure. Production remains exactly P-symmetric (replay, prior
census) — the violation enters at the annihilation channel, not
the creation channel: asymmetric universe in, asymmetric debris out.

## Environmental chirality selection — the charge bias is a filter

chiral-select.mjs: 6 isolated lumps (3x +h, 3x -h, mass=400, >=4
apart — outside mutual-annihilation range) each adjacent to its own
charged cell:
  q=0   control        : +1200/−1200  (all survive 200t)
  q=+20 sustained      : +1200/−0     (−h eliminated by t40)
  q=−20 sustained      : +0/−1200     (mirror — selects +h... −h survives)
  q=+20 finite         : +1200/−960   (reservoir-limited: 4|q| per lump)
A sustained charge bias ELIMINATES the mismatched chirality
completely; the mirror charge flips the survivor — the bath selects,
the lattice itself has no preferred sign.

Preliminary to this (mutual arm): opposite-bondPar lumps at range-2
annihilate INSTANTLY (both mass=0 same tick — the dead cell still
takes its partner). So range-2 contact is a symmetric both-die rule
— chirality selection needs the environmental (charge) channel.

THE FEEDBACK LOOP (predicted, then measured — see below): chiral
emitters sign exhaust chargeFlight by bondPar -> conducted charge
biases the bath -> bath burns the opposite handedness -> chirality
imbalance amplifies toward monopoly. A candidate spontaneous-
symmetry-breaking route to matter/antimatter asymmetry.

## The loop closes: earned-bath chirality selection (chiral-feedback.mjs)

Every leg now measured end-to-end. Two apparatus findings en route:

1. MASS LAUNCH IS EVEN-CELL-ONLY. The launch block (~line 3180, the
   "even launch threshold" comment is literal) sits AFTER the odd-
   cell relay block — every odd-cell path ends in continue. An odd
   cell needs momentum to relay (be<0 skips it entirely, ~line 2589);
   only an even cell carrying mass>=32 + a dd>=32 winding pair
   bleeds massFlight+chargeFlight signed by bondPar. In physical
   terms: the crawling knot IS an even-cell launch front — the mass
   marches conduit to conduit, signing its wake.

2. DEPOSIT GEOMETRY. The signed chargeFlight lands ~6-8 cells off
   the launch lane and pools on an anti-diagonal band (x+y=22 for a
   y=16 row, z=16) — strength ~+25/cell near the ends, residue ~2
   on the emitters, ~1 trailing. Selectees ON the flight plane
   intercept the charge-bearing massFlight and park the charge on
   their OWN register — invisible to the burn (which reads even
   faces). Selectees must sit one step off-plane (z=15/17), seeing
   the bath through a z-face.

Census: 8 emitters (even cells, mass=6000, dd=100 pairs on ch6/7,
bondPar by arm) + 6 selectees (3+h layer z=17, 3-h layer z=15,
mass=60) face-adjacent to the bath band, chargeFlow=3, t=100:

  A emit all +h : +h 828 (fed)   -h  81 (burned 55%)
  B emit all -h : +h  72 (burned) -h 837 (fed)   — mirror
  C emit 0      : +h 828          -h 837 — feed, no selection
  D silent      : 180 / 180 baseline
  E mixed 4+/2- : +h 317          -h 592 — DOMAIN-RESOLVED

Arm E is the physical payoff: the bath is not one averaged bias —
each emitter's deposit carries its own sign locally, and the
selectees answer to their LOCAL domain. +(10,12,17) burned (over
the -23 deposit of the -h emitters) while +(8,14,17) survived;
-(9,13,15) burned while -(11,11,15)/-(13,9,15) survived. Chiral
domains, exactly the structure matter/antimatter domains should
show.

So: emitter chirality -> locally-signed bath -> handedness
selection of foreign matter — the first EMERGENT chirality
phenomenon (the bath was earned, not injected; chiral-select's
was authored). Burn capacity is reservoir-limited (4|q| spent per
burn) — ~55% kills at these deposit strengths, not monopoly yet.

## The missing link found: bondPar never reaches the launch register

Follow-up audit (the honest plumbing check): bondPar writes go ONLY
to odd cells (production endpoints, relay handoff, string-break
minting) — even cells can never hold it naturally, so the launch's
`o->bondPar` exhaust signature had no writer. A natural odd-cell
knot beside a dd-conduit emits UNSIGNED exhaust (measured: qnet=0).
The loop was open at exactly one write.

Added `qTransPar` (transit soil, default 0): on a successful relay
hop, the x-face conduit keeps the transiting lump's bondPar —
winding records HOW MUCH crossed, bondPar records WHAT crossed
(contested lanes: last crossing wins, same rule as wear). One
write; the launch's existing `o->bondPar` read does the rest.

Endogenous loop verified (chiral-feedback.mjs): odd knots with
bondPar + momentum relay ONCE through the conduit row (x-face
conduit = emitter cell), are retired at t6 (else they march the
deposit plane and eat the flight), and the soiled conduits launch
matter-chirality-signed exhaust:

  A knots +h : conduit bp all +127 -> -h 180->117, +h 594 (fed)
  B knots -h : conduit bp all -127 -> +h 180->111, -h 600 (fed)
  C knots +h, tp=0 : conduit bp 0 -> 594/600 NO selection (control)
  D silent         : conduit bp 0 -> 606/612 (baseline)
  E knots +-+-+-   : conduit bp [+,-,+,-,+,-] exact transit record
                     -> domain-resolved partial selection

Matter chirality now propagates: knot bondPar -> conduit record ->
signed exhaust -> earned bath -> opposite-handed burn. The
self-amplification ingredients are all measured: a knot's transit
soils its own lane; the lane's wake burns opposite-chirality
foreign matter. Population imbalance -> shared bath bias ->
minority dies preferentially -> imbalance amplifies.

## Selection on a moving population: the conveyor (chiral-amplify.mjs)

The last claim tested with a knot CONVEYOR — a stream of immigrant
knots (mass=100, momentum pair3) marching +x+y through a row of
loaded emitter conduits on the trail — (6,16),(9,19),(12,22). Two
phases:

  earn   : 6 single-handedness knots transit, soiling all gates
           (qTransPar on); the earned signature then drives ~40-80
           ticks of signed exhaust -> charge pools on the emitters
           (equilibrium ~|q|~19 on (9,19,16) — conduction outflow
           balances inflow regardless of emitter count).
  select : qTransPar off (signatures frozen), a MIXED stream
           (+,-,+,-,+,-) transits the persisting bath. The orbit's
           own face cell (8,19,16) is face-adjacent to the pooled
           charge — the stream is exposed to the bath it earned.

Apparatus notes learned the hard way:
- Knots refuse to relay past the y-boundary (ny>=QHeight) — a closed
  orbit stalls at the edge and followers rear-end the leader (same-
  sign merge, opposite-sign annihilate). Torus wrap does NOT apply
  to the relay direction. Sustained populations need a conveyor +
  retirement, not recirculation.
- Static selectees inside the orbit's Manhattan-2 envelope are
  removed by the stream itself before the bath can act: -h probes
  annihilate with +h knots; +h probes are MERGE-ABSORBED — the mass
  leaves with the knot (reads as 0, not growth).

Result (mass=100 knots; burn cap 4|q|~80 vs ~93 at transit):

  A bath+ / mixed : +h probes 92-96 intact; -h probe burns the pool
                    (q 19->0 at its transit) — near-lethal
  B bath- / mixed : -h probes 94-96 intact; +h probe 93->12 (~85%
                    mass loss in ONE transit), pool -19->0 — mirror
  C no bath       : all probes transit (one fed to 216 by unsigned
                    exhaust mass)
  D bath+ / all+  : every probe intact, pool holds 19 all run —
                    aligned chirality feels zero pressure

The endogenous loop now selects on the moving population itself:
knot chirality -> transit soil -> signed exhaust -> earned bath ->
~85% mass loss for a mismatched knot in a single transit. Reservoir
honesty: the pool is single-shot — one burn decrements the face
charge to zero (charge -= burn/4 = the whole pool), and conduction
equilibrium caps |q|~19-27. Selection is one minority maiming per
recharge cycle (~20-40t to rebuild), not monopoly. Amplification in
embryo: in arm E (tp on during select) each transit re-soils the
gate, so sustained MAJORITY traffic keeps re-earning its own sign
while each minority transit only briefly flips it — the bath tracks
the stream's majority, and the bath taxes the minority. The missing
ingredient for runaway is pool depth, not mechanism.

## The routing reconciliation: qTransGate — the soil IS the wall

First attempt gated transit on conduit CHARGE (the bath): vacuous —
the burn drains the very charge the gate reads (charge -= burn/4
same tick), so the pool empties, the gate releases, and the knot
transits and re-soils. Measured: gate arms bit-identical to ungated.
A wall cannot be built of the fluid it restrains — charge is the
signal register, spent by the transactions it gates.

Corrected: gate on conduit bondPar — the SOIL, a record not a
fluid. The soil writes only on a COMPLETED transit, so a refused
lump can never overwrite it: the record protects itself. At the
relay hop, each pressed face conduit holding bondPar that
disagrees with the lump's refuses the crossing (denied impulse
backs up as creep, convention of qParCore/qChargeCore; ev81 counts).

Unit-verified: -knot pinned at +soil wall intact (no charge -> no
burn -> pure segregation); +knot passes; virgin conduit neutral
(first crossing owns the lane — nucleation); gate-off control passes.

Conveyor with gate (chiral-amplify.mjs, phase-1 earns +soil on the
whole x-face corridor, phase-2 mixed probes):

  E bath+/mixed : -probes PINNED at first hop, mass intact, for the
                  full run; +probes transit 92-96 — segregation
                  upstream of destruction
  F bath-/mixed : exact mirror (+probes pinned)
  G tp=1 phase 2: identical — refused transit writes no soil, the
                  wall defends its own record
  C no earn     : all pass — the gate acts on EARNED soil only
  D all+        : full permeability, bath pool undisturbed (q=19)

The chirality loop short-circuits cleanly: knot bondPar -> transit
soil -> selective permeability — the lane's history directly laws
who crosses, no charge needed. Where a held knot DOES sit adjacent
to bath charge, the burn still composes (stall + burn = kill at
the wall). Register arcs now complete: winding = HOW MUCH crossed
became law (decay tiers, dd routing); bondPar = WHAT crossed became
law (transit gate); charge stays the transactional fluid. Domains
segregate without annihilation flux — matching the observational
null (no boundary-burn signature). qCreepYield leaves the erosion
channel: accumulated wall pressure can rupture through once — a
breach dynamic, measurable.

### Wall stamina: creep-yield breach (measured)

qCreepYield now composes with the gate: each refusal banks creep;
at creep>=yield the lump ruptures through ONCE, spends the record —
and because the transit completes, the soil stamp FIRES: the wall
flips to the breaching chirality. Measured: yield=0 pins forever,
yield=6 breaches after ~7 assaults and the wall records -127,
yield=2 breaches after ~2. Domain walls have stamina, not
absoluteness — sustained minority pressure erodes and flips them.
The wall stamina vs minority arrival rate is now the amplification
knob, replacing pool depth.

### Provenance caveat: conduit bondPar has two writers

Confirmed offers drift the node's bondPar toward incipPar
(direction parity) at +-1/confirm (~line 4223) — saturating ~127
confirms. Transit soil writes +-127 in one crossing. The gate reads
either — consistent physics (the lane's handedness, however
earned), but harnesses should know: a heavily-trafficked lane can
form a chirality wall with NO matter-chirality cause. Same confirm
mints the zero-sum charge dipole (~4232): +q at the confirmer,
-q upstream — the third provenance link in the charge record.

Also resolved this session: bondpar-census's pooled corr(dir*par)=0
is NOT a regression — pooling both parent orderings cancels the
mirror pairs exactly (81/81/81/81): the pooled 0 IS P-symmetry.
Per-ordering replay verified directly: every production gives
(+parent side -> -h product on -d; -parent -> +h on +d), 6/6
deterministic.

### Sustained assault: wall sign tracks the flux-weighted last transit

chiral-amplify.mjs, majority-biased stream (++-++-)x2 vs earned
+corridor, tp=1, gate=1, yield arms:

  Y0 (yield=0)  : 0 minority crossings, pinned at first wall —
                  absolute segregation; majority 17/17 cross
  Y4 (yield=4)  : minority breaches each wall (~4 stalls) AND
                  flips it; walls flicker [127,-127,0]/[-127,127,0];
                  flipped walls then stall the MAJORITY (+94 knots
                  held at t140/200/240); minority crossings 4
  Y2 (yield=2)  : same, faster flicker
  G0 (gate off) : transit still re-soils every wall — flicker
                  without the hold

The bath pool (q~17) survives until the FIRST minority breach
(~t140) then drains — the charge wall is a first-strike resource
even when the soil wall is a durable one. Measured verdict on
self-amplification: a domain holds where its side's transit FLUX
dominates — wall sign = last transit's chirality, stability
~ yield / assault-rate. Selection happens as boundary warfare:
minority knots pay ~yield ticks of burn per wall crossed (when
charged), majority transits free; the minority that wins a wall
flips the burden onto the majority.

### The discrete-symmetry table closes itself

T resolves analytically — no harness needed. bondPar is
helicity-like (a direction tally: under T both momentum and the
tally reverse, so the record is T-EVEN); charge is a T-even
scalar. The burn's invariant q*bp is then: P-odd, C-odd, T-even,
CP-even, CPT-even — SELF-CONSISTENT CPT conservation, since T
follows from CP+CPT rather than needing independent violation.
The substrate's contact annihilation realizes the weak
interaction's complete discrete-symmetry table at its
CP-conserving idealization. Consequence for the program: any CP
violation must live OUTSIDE the contact channel — in the mixing/
oscillation slot (shared-attractor composites, the flavour ref's
mapping) — exactly where nature keeps it.

### The survivor census: a closed box, stirred

chiral-gas.mjs — ~N knots (mass=200), alternating bondPar +-127,
seeded momentum on the 6 edge pairs, in a 32^3 box. No charge
seeded: pure matter-matter channel, no burns possible. First
unstirred run froze at t25 (every relay hop bounds-checks ALL
axes — no wrap — so knots stall at whichever boundary their
momentum points at). Fix: every 15t every knot is re-aimed to a
random edge dir — a thermal driver, positions untouched.

N=48 symmetric, walls (tp=1,gate=1,yield=0) vs flat, 800t:

  walls : 31/48 survive, mass frac 0.43, soil saturates ~1300
  yield4: 39/48 survive — breaches permit mixing, less attrition
  flat  : 36/48 survive, mass frac 0.49
  +2/3 bias walls: +3185(25) vs -1587(11) — bias preserved ~2:1,
          proportional attrition on both signs, no amplification

### Density inverts the walls' role (the free-space result)

Density sweep, sym bias, stirred, 800t (knot mortality is the
annihilation signal; mass loss is decay+hop tolls):

  N=12  walls: 10/12 survive, residual |D|/surv=0.102
  N=12  flat : 10/12 survive, residual 0.091 — walls inert
  N=144 walls: 62/144 survive, residual 0.073, soil=2464
  N=144 flat : 76/144 survive, residual 0.041

Free space is the encounter regulator: annihilation rate tracks
contact rate tracks density. But the wall's function INVERTS with
density — at N=144 the soil saturates the box (2464 cells), every
knot pins adjacent to whatever it last met, and the gate holds
combatants in contact instead of segregating them: MORE knot
mortality than flat (82 vs 68 deaths). Dense+walls = a frustrated
pin-mosaic (map: mixed +- blocks, no macroscopic domains), not
segregation. Sparse = separation already geometric, walls
decorative. Real segregation work needs the intermediate band —
enough free space to separate INTO, enough population to matter.
Matches the observation structure: nature's segregated regime is
the vacuum-dominated one, not the dense one.

### The Sakharov null, measured

Residual chirality |kp-km|/survivors = 0.04-0.10 across ALL arms —
always BELOW the 1/sqrt(N_surv) fluctuation scale (0.12-0.32).
Nothing in the box generates bias; it can't: mutual annihilation
consumes +- pairwise (C-symmetric channel), so it transports the
seed fluctuation without ever manufacturing any — |D| stays ~seed
scale while the pool drains. The substrate measures the real
Sakharov problem: blind dynamics cannot beat sqrt(N). The ONLY
C-odd process available is the conduit-charge burn (charge*bp
invariant) — pure matter-matter contact is provably blind, so any
asymmetry-generation must route through the charge register.

### The charged bath — asymmetry generation through the C-odd channel

chiral-gas.mjs bath arms: same sym N=48 stirred gas, plus a
maintained charge reservoir (even cells x<16 re-seeded to q=+-20
each tick — the thermostat/battery convention). The bath slab
never drains (q pinned at +-143360 = slab capacity all 800t —
reservoir beats conduction+burn).

  B+ walls : D=+1685 (0.57 of survivors) — -knots 24->4 by t50
  B+ flat  : D=+2066 (0.77) — -knots -> 2
  B- walls : D=-1769 (0.57) — exact mirror, +knots -> 4
  no-bath control: |D|/surv ~0.10 (fluctuation-scale)

The Sakharov structure completes: matter-matter contact CANNOT
make asymmetry (pairwise +- annihilation is C-symmetric -> seed
fluctuation only), and the one C-odd channel CAN — charge*bp burn
drains the mismatched chirality, sign tracks bath sign, magnitude
3x the sqrt(N) floor. Substrate asymmetry requires a C-odd
background, exactly as the discrete-symmetry table demands.

And the outcome is nature-shaped, not total extermination: a
MINORITY REMNANT persists indefinitely — ~4 knots / ~650 mass of
the disfavored sign holds through t800, pinned in the uncharged
territory behind soil walls (walls protect the pocket: the flat
arm's remnant is smaller). Asymmetric destruction + geometric
quarantine = segregation with a protected minority domain, no
ongoing annihilation boundary.

### Recapture gate (qParGate) — the 0nu2beta probe, mostly null

recap-gate.mjs — ch6 torus ring (32 committed cells, w=64 pair
6/7), mono-helicity train (128 packets @ nu=32, packetPar=+1),
tagged absorber cell(s) via bondPar. Radiation parity IS just
direction parity: every birth site sets packetPar=(ch&1)?-1:1 —
"bare mass has no circulation to align it" — the emitter's bondPar
never stamps its quanta; incipPar inherits the tag at arming.

  single tagged absorber (8,8,16):
    gate=0 / +127 / untagged : absW 128->158 (drinks the train)
    gate=1 abs=-127          : absW 128 FLAT, ev82=1 decline —
                               the vertex refuses mismatched parity
  all-ring tagged -127:
    gate=1 : 12 declines, ringM=+36 (decline recoil lands as real
             mass), but the train STILL dies by t100
    gate=0 : identical drain, no declines — tag inert

Why the gate can't produce nature's streaming radiation: the
absorption vertex has TWO channels. Confirm is parity-gateable
(qParGate, default off — the emit/reabsorb equilibrium NEEDS the
open vertex: line 1224 comment says so). But incipient EXPIRY dumps
nu->heat on TTL and is parity-blind by construction — ~90% of the
population drains there before ever reaching the gate. A declined
offer does emit a counter-parity recoil on c^1 (refusal radiates),
but it is a small share of the sink.

Measured verdict on the 0nu2beta analog: emission carries no
chirality tag (direction parity only), default absorption is
ungated, and — the structural finding — radiation has a
parity-BLIND thermalization path (incipient expiry + the vac-floor
heat->packet re-emission mints untagged packets too). Matter
chirality is legislative (the transit gate's soil record protects
itself: refusal can't overwrite); radiation parity is ADVISORY —
every radiation sink erases it. A persistent unabsorbable
background (the neutrino signature) cannot form while any
parity-blind sink exists.

### The streaming answer: rails carry radiation forever — and shield the vertex

recap-gate.mjs rail geometry — the resolution of "can tagged
radiation stream". A w=64 ch6 ring + one w=32 detector cell:

  railGate=64: the whole train relocates ch6->ch7 within ~25t —
     qRailGate's REAL semantics (code ~3500): an arriving packet is
     moved onto the node's deepest pair channel and SKIPS
     negotiation entirely. On the (64,64) ring the tiebreak picks
     the odd member. ~20/32 packets persist on ch7 for 400t —
     LOSSLESS counter-stream (rail arrival: decay=0). THIS is the
     substrate's radiation vacuum: a rail is a free wire.
  railGate=0 (true off — verified via probe): no relocation, no
     decay exemption; train dies by t100 (ev7=672 decay nu +
     11 gate declines + 176 expiry heat).

  Tagged vertex (detector): -127 -> detW 96 FLAT + decline debris
  (+3 mass, +16 heat); matched/untagged -> +30 winding deposit.
  The gate works — but on a rail most flux never negotiates:
  the wire relocates it around the vertex. Streaming XOR
  interaction — the substrate gives you one or the other.

Nature-map: rail = free vacuum propagation (the neutrino's whole
life), non-rail cell = the rare vertex. The substrate CAN hold a
persistent radiation background, but only where the medium is a
committed wire — radiation never just "flies through empty space";
empty space here is dissipative (transport decay, density-scaled
+ stochastic floor). A neutrino analog needs rail transport with
occasional non-rail interaction cells — this geometry works but
the vertex is weak (1 decline/400t on a 1/cell train).

### Discovery: string-break fires on tube-HEAD nomination

w=256 ring first attempt: ringM=7592 minted mass by t25 — NOT
fusion (nu 32+32 << qFusionWall=256). Phase-7 string-breaking: a
>=12-node continuous tube with winding[2e]==winding[2e+1]>=qSat
fractures, draining min(w,64)/pair/cell and minting
(drain-128)/2 mass + chargeFlight at both endpoints (the meson
-> q+qbar signature). A closed saturated ring has no head —
EXCEPT my detector cell's (32,256) asymmetry made it the
"unsaturated upstream" that nominated k=9 as head -> ~3-4
sequential fractures until cells dropped below 128. Substrate
hadronization, triggered by an asymmetric winding drop.

### Harness hygiene: dial globals persist across init

qRailGate (and every q* tuner) is a file-scope global —
moore26_init resets the GRID, not the tuning. An arm that skips
a setter inherits the previous arm's value: arm D "no-rail
control" ran with railGate=64 leaked from arm A. Convention:
set every dial explicitly every arm, including zeros.

### The 0nbb null: qParFlip is structurally inert — flip writes next-buffer, gate reads current

recap-flip.mjs — ring+detector, detector tagged -127 vs +parity
train, gate on, ML on, vac=0. flip swept 0/16/64/128/255 x
rail 64/0 (10 runs): ALL bit-identical. detW=96 flat, ev82=1,
stream persists only under rail. Forbidden recapture rate = 0
at every flip probability.

Mechanism, located exactly: the flip (moore26.c ~3988) reads/
writes n->incipPar — the NEXT buffer. The gate (~4180) reads
o->incipPar — the CURRENT buffer. The decline CONSUMES the
offer same-tick. A mismatched offer dies on its first standing
tick; the flipped parity lands one tick too late, on a dead
record. At untagged cells the gate doesn't consult parity at
all, so flip is invisible there too — the dial's write side
never meets a read side in time.

Nature-map: the Majorana channel inverts helicity DURING
PROPAGATION — the neutrino presents flipped handedness at the
vertex because its state evolved in flight. The substrate's
flip is vertex-local AND post-dated, acting on the one register
the gate can't see — while flight parity ("a flying packet
never flips") is explicitly excluded. Same conclusion as the
streaming sector, sharper: helicity must be allowed to evolve
during transport for a measurable 0nbb rate to exist.

Counter anatomy at the detector: ~228 incipient-mints/400t
(ev5 counts paperwork too — ML hop-ledger records are incipNu=0
and clear silently), ~1 REAL offer reaches the confirm loop —
the gate check is a ~0.5% event. The weak vertex is real: weak
upstream, not at the gate.

### The flight sector works: sterile wire + weak vertex + forbidden recapture in one matrix

recap-flip v2 — qParFlip RELOCATED to act on packetPar in flight
(matching its own docstring: "a quantum can invert helicity in
flight") + new qRailSigma (per-hop probability rail flux
negotiates at a crossed cell instead of riding sterile).
railGate=32 < w=64 -> every ring cell is TRUE rail from t0;
detector = tagged RAIL cell (-127) so sigma alone controls
whether the stream presents offers there.

  sigma=0  (any flip): arm=0 pg=0 detW=128 p7=32/32 at t400 —
     PERFECTLY STERILE WIRE: the whole train rides, zero
     negotiation, zero loss. flip=255 bit-identical to flip=0 —
     in-flight evolution is observationally invisible without a
     vertex. Correct phenomenology.
  sigma=16/64 flip=0:  arm=32/107 (~sigma-linear), pg=1,
     p7=30/26 — rare vertex events; stream attenuates into
     untagged cells (absorption = events, not a toll).
  sigma=64 flip=64:    identical to flip=0 — no recapture.
  sigma=64 flip=255:   detW 128->158 (+30), pg=0 — FORBIDDEN
     RECAPTURE: a -parity offer (flipped en route) CONFIRMED at
     the -127 tag; the gate never even declined it (pg=0 —
     the arriving offer was already matched).

The observable bundle, measured in one matrix: persistent
radiation background (sigma=0), vertex event rate ~ sigma,
tag-selective declines (pg), forbidden recapture CONDITIONAL on
in-flight evolution (rate 0 without it). Both are flight-sector
properties — the vertex doesn't need to be strong, propagation
needs to be free and the tag needs to evolve en route.

Caveats: packetPar is per-CHANNEL — the stream flips in lockstep
(coherent oscillation, not per-packet mixing) -> the forbidden
rate is thresholded/collective (0 at flip<=64, fires at 255),
not smooth-scaling. And the rail threshold is strict-mm>gate:
cells seeded at exactly railGate are NOT rail yet — they cross
into rail only after confirms grow the pair (the detector in v1
absorbed once then railed itself — a self-saturating vertex).

### CPV measured in the mixing channel: asymmetric helicity evolution splits CP-conjugate rates

recap-cpv.mjs — qParAsym added (0-255, default 128 symmetric:
forward flip thr = flip*asym/128, reverse = flip*(256-asym)/128).
Beam on true-rail ring, sigma=64 tagged rail detector, flip=255.

Beam helicity census (raw packetPar readback): steady-state
-parity fraction tracks the two-state Markov prediction
asym/256 — measured 0.000/0.332/0.500/0.668/0.997 vs
0/0.25/0.50/0.75/1.0. Monotonic, damped toward 1/2 (the
per-channel collective register + parity-merge pulls toward
even). The dial IS the beam's time-averaged helicity.

Forbidden recapture — the CP observable:

  asym   R+ (+beam -> -127 det)   R- (-beam -> +127 det)
   0     flat                    +30
   64    flat                    +30
  128    +30                     +30        <- CP-conserving point
  192    +30                     flat
  255    +30                     flat

R+(a) = R-(256-a) EXACTLY — the rate table is mirror-complete
under CP conjugation. Symmetric mixing equalizes conjugate
rates; off-symmetric splitting has its direction set by which
flip direction is favored. In this substrate CP violation lives
where nature puts it: asymmetric EVOLUTION RATES in the mixing
channel, not vertex rules. The vertex stays tag-selective; what
differs is which handedness arrives.

Caveat: single-seed, the vertex sees ~1 real offer/run, so the
per-seed "rate" is binary — ensemble needed for a smooth curve.

### Per-particle parity: packetPar promoted to net count — mixture semantics replace lockstep

PAR_MERGE already computed net parity (sign*count + p) then
collapsed it to sign — the register now KEEPS the net
(-127..127). Births merge-add, transport moves the net with the
count, census reads net directly. Backward-compatible by
construction: every sign-reader sees sign(net) = what the old
merge returned; the magnitude was the only thing discarded.

qParFlip rewritten per-particle: expected flips/hop =
(n+*thrF + n-*thrR)/256, each event flips ONE quantum drawn
from the population — a birth-death walk that decoheres to the
stationary ratio instead of swinging the whole channel as one
sign. And the OFFER samples its helicity from the mixture
(+ with prob n+/n): the mixture is the state, arming is the
measurement — the no-amplitudes version of superposition ->
collapse at a vertex.

recap-cpv rerun under mixture semantics: R+(a)=R-(256-a)
STILL mirror-exact — CPV structure survives. pg now counts
per-offer samples (2 declines where a sampled minority
handedness reached the vertex — impossible under lockstep).
Residual damping toward 1/2 (minus-frac 0.84 vs Markov 1.0 at
asym=255) is now a real substrate mixing rate — population
dynamics + merge — measurable decoherence, not artifact.

## Methodology canon — what "authoring" means in this substrate

Three classes of change, all observed this campaign:
  REPOINTER — an existing law wired to the wrong register
     (qParFlip documented "in flight" but acted on incipPar,
     the stale-buffer register the gate couldn't see in time).
  COMPOSITION — a new law built from existing primitives
     (qRailSigma = a rand_site roll gating the existing
     negotiation path; qParAsym = direction-dependent
     thresholds on the existing flip).
  PROMOTION — a semantic fix: the engine already computed the
     value then discarded it (PAR_MERGE kept sign, dropped the
     net count it had just summed).

No new interaction types have been authored. Every gap so far
was probability structure or register semantics, not a missing
process — the substrate had the machinery.

The locality discipline (the campaign's implicit rules):
  1. rules read own registers + stencil neighbors only — a weak
     vertex is a local roll at the crossed cell, never an
     attraction at distance;
  2. stochasticity = rand_site(si,salt) only — per-site
     deterministic hashing, no shared RNG;
  3. new dials default-off (sigma=0 reproduces legacy bitwise);
  4. gate an existing path rather than add a path;
  5. every dial ships with a falsifiable signature.

Where shuffling provably runs out (candidate walls):
  - amplitudes / coherent phase (complex mixing, interference
    cross-terms) — would need a new register class + arithmetic
  - nonlocal correlations (entanglement-type observables) —
    unreachable by local rules, by construction

## The amplitude question — is |psi|^2 a statistical proxy here?

Decompose what an amplitude DOES:
  a. carries a phase that evolves along paths (nu*distance)
  b. alternatives COMBINE before the outcome (a+b, not a^2+b^2)
  c. |amplitude|^2 = ensemble outcome distribution

What the substrate already HAS, mechanically:
  a. phase in flight: nu (frequency) x packetBorn (epoch) ->
     incipOp = nu*age mod 256 — a real per-arrival phase
  c. ensemble distributions from per-tick rand_site rolls —
     the substrate's native statistics
  b is the open piece: offers currently select INDEPENDENTLY —
     each passes/fails its own gate. The cross-term needs
     alternatives to interact before the outcome decides.

Candidate mechanical proxy already in the engine: the CELL
carries a phase record (the Jacobi wake / phase register) —
arrivals don't combine with each other, they combine with the
MEDIUM's accumulated phase record. qPhaseGate already does the
alignment test (offer phase vs site receptive window). If
fringe statistics fall out of "arrival phase vs wake record"
selection — the pilot-wave picture, mechanized — then amplitude
is a statistical stand-in for phase-selective mechanics that
already exist. TEST: two-path interferometer (split ring,
unequal arms, sweep arm-length difference -> detection rate
fringes in nu*dL). The honest-list claim "no amplitudes"
should then read "no complex register — interference, if it
exists, lives in ensemble statistics of phase-gated events."

## The fringe reproduced — amplitude IS ensemble statistics here

Re-ran script/cascade/fringes.mjs (the legacy two-rail-termini
fixture: mass-512 even absorber, ch6 arm=4 hops, ch8 arm=8 hops,
incipTtl=249, mergeGate=32, mergeMin=256, nu sweep at constant
geometry) under the post-flight-sector engine:

  nu*d%256:  32   64   96  128  160  192  224    0
  ev50:       0   10    7    9    9    6    3    0   (~90% modulation)

K-cloud readout makes the mechanics visible: nu=8 parks both
channels (op32/op64 coexisting); nu=16-48 parks only ch8 — the
stored cloud wins the occupancy race and ch6 declines; nu=64
parks everything at op0. The fringe survives net-parity +
per-offer sampling unchanged (merge gate reads phase, not parity).

The lost context (why the v1-v5 interferometer failed):
  - incipTtl=6 evaporates the reference cloud between arrivals —
    armed=0 whenever an offer arms, gate never engages
  - non-rail relay transport re-times arrivals stochastically —
    op jitter ~TTL*nu smears the phase to noise. Fringe needs
    deterministic-path delivery (committed corridors)
  - shared-channel two-way flow self-admits; separate channels
    converging on one absorber discriminate
  - ev50 conflates decline species — read incipOp census for
    phase attribution (the legacy confound note, relearned)

So the amplitude question is MEASURED, not suspected: the
standing-offer cloud is the substrate's amplitude — a phase-
tagged candidate ensemble; merge-gate arbitration prunes it
phase-coherently (in-phase join = constructive, anti-phase
thermalize = destructive); the decline/join histogram vs
nu*deltaL is the |psi|^2 observable. The complex number is the
bookkeeper's compression; the mechanics run on registers.

## Born-correlated pairs — the "looks nonlocal" measurement (epr-pair.mjs)

String-break mints endpoint pairs whose registers are written in ONE
transaction; measuring both ends gives the entanglement-looking
correlation while the carrier stays fully inspectable:

  t0: q=[+8,-8] b=[+127,-127] ms=[896,896]  — EVERY axis, EVERY head
  D (even head): cf=[+8,-8] mf=64 — same correlation on flight quanta
  conduit post-fracture: w~79-111 < qSat=128 — SEVERED

  Cq = sign(q_h)*sign(q_t) = -1 on all 5 arms
  Cb = sign(b_h)*sign(b_t) = -1 on all odd-head arms

Attribution chain (this is the point of the exercise):
  - Correlation written at fracture into LOCAL endpoint registers;
    the connecting conduit is drained below saturation in the same
    event — correlation persists on a CUT conduit => common-cause
    carrier, not a propagated signal. Bell-trivial by construction.
  - Two observables simultaneously anti-correlated: an observer at
    either endpoint on either "basis" the substrate offers reads the
    conjugate value — the singlet-look, classically explained.
  - Even-head arm puts the same correlation on chargeFlight (moving
    quanta): the correlation is LEDGER CONTENT; the register class
    (static vs in-flight) is a detail.
  - E = A bit-for-bit: deterministic, no stochastic HV — the hidden
    variable is sitting in charge/bondPar, inspectable by any harness.
  - t20: odd-endpoint mints evaporate (A,C,E all zeros) or re-mint
    (B tail -16/1792 = second fracture, ev6 +2 per arm). The
    correlation is real but the pair is not yet stable matter.

The honest boundary stands: the substrate has no rotated measurement
bases, so no local-rule correlation can exceed the classical bound —
whatever "looks nonlocal" decomposes into common cause or extended
object, and here we measured which.

## Bell structure at 0.1fm — what observations require vs what we have

What femtoscale experiments actually measure is NOT spacelike
nonlocality (no fm experiment has ever closed that loophole —
the loophole-free Bell tests are photonic, meter-to-km scale).
Every femtoscale entanglement datum is timelike and statistical:
ttbar spin correlations at the LHC (decay-product angular
distributions), CPLEAR kaon pairs, hyperon polarization. The
observational demand is a correlation FUNCTION, E(theta) ~ -cos
theta in decay kinematics — sustained across rotated axes.

Decomposed into mechanism, that needs three pieces:

  1. A two-level internal state with continuous orientation
     (nature: Bloch sphere). We have binary Z2 chirality
     (bondPar +-127). BUT the angular asset exists: `phase`
     is a 0-511 register with an explicit DOUBLE COVER — 720deg
     periodicity is the defining spinor topology. The register
     class is right; fracture just never writes it onto the
     pair (it writes charge/bondPar, not a shared angle).
  2. A projective readout (detector "setting" = orientation).
     The merge gate already discriminates by angular distance
     (incipOp vs standing cloud within qMergeGate window) — a
     detector at setting theta is mechanically a parked
     reference cloud at phase theta. The basis choice becomes
     WRITEABLE MATTER — honest: in nature the magnet is matter
     too. Shuffle of existing arbitration, not new mechanics.
  3. Born-shared conjugate angle — fracture writing phi and
     phi+256 at the endpoints. Repointer-class change.

The honest bound: with independent local responses, any E(theta)
sits inside the classical polytope (the sphere-model hidden
variable gives linear, E = -1+2|theta|/pi). Exceeding the bound
locally requires the first measurement's effect to reach the
second member through a PERSISTING SHARED OBJECT — subluminal
backaction. The current fracture severs the conduit in the same
transaction, so nothing persists; nothing prevents a remnant
(scar/bondDist, drained-but-live link) surviving into the
measurement window. And every femtoscale measurement is timelike
anyway — subluminal backaction is observationally
indistinguishable from collapse at this scale. Whether such a
mechanism yields -cos(theta) or an alien curve is a genuine open
question, answerable only by running it.

The gap decomposes: inheritance = repointer (cheap); readout =
shuffle (exists); response function = THE EXPERIMENT; second
angle (out-of-plane basis) = the first place the register
inventory runs dry — optimal CHSH settings are coplanar so one
circle suffices for the test.

## Bell structure measured — the remnant conduit is a classical bulk wire (bell-arms.mjs)

Ran it. The experiment the previous section called "THE
EXPERIMENT" is done — six arms, one unmodified binary
(rev=6052fa9), forced-outcome binning (eta ~ 1.0, zero dropped
trials) closing the detection loophole.

**Fixture.** Even-head saturated tube L=22, string-break ->
two massive endpoints sharing dphi=0 exactly (unseeded). The
drained remnant conduit stays node_live and Jacobi-relaxes
phase at ~5-6c under qPhaseSync=1. Massive endpoints are DEAF
(refuse all offers, 12/12 channels, qCatchGate=1) — detectors
are remnant cells c1/c20, 19 hops apart, gated by
qPhaseGate=64 on site.phase. Setting angles ride on packet op
= nu*age (nu=16, age set via raw packetBorn write — exact
after pre-wearing the ARRIVAL cell's lane, see wear-toll note
below). Readout = credited arm: incipient>0 with
incipOp==target on any of ~10 free FCC edge channels, first
post-tick boundary.

**Arm-by-arm verdicts** (N=200-4000/setting):

| arm | carrier tested | result |
|---|---|---|
| 1. sync=0, jitter ON | LHV baseline (authored uniform lambda) | linear sawtooth, S=2.066 (~0.2sigma of 2.00) |
| 2. sync=0, jitter OFF | SplitMix64 replay ('t Hooft door) | S=1.603 — replay ATTENUATES (−0.46), doesn't lift |
| 3. sync=1, tq=2, dt=0 | spacelike remnant | exact 9/16 inclusive-gate curve, S_rot=2.000, asym=0.000 |
| 4. sync=1, tq=0, dt=4..6 | stock-default / winding-wear | flat S=2.000, dNS=0 — lift is torque-gated, scalar wear can't beat Bell |
| 5. sync=1, tq=2, dt sweep | timelike remnant | dt<=4 flat; dt=6: S=2.773; dt=8: **S=3.373** (+10.5sigma Bell, +4.2sigma Tsirelson), dNS=0.686 |
| 6. midpoint interception | carrier attribution | 2-cell cut: damped (dNS 0.386->0.143); 3x3x3 slab: S=2.000, dNS=0.000 — full severance |

**What it is.** A ~5-6c bulk Jacobi phase field through live
winding — the remnant conduit — carrying an outcome-only
binary signal (armed-offer torque pushes the wire into the
wrap-valley ~230&255 regardless of op sign; Regime B). The
fixed-gamma boundary quartet (48,128,176,0) blows past both
Bell (S=3.373) and Tsirelson because it is NOT quantum — it is
a classical hidden channel violating no-signaling by
construction (dNS=0.686 = the flip fraction; S=2+2q exactly).
Under uniform gamma-rotation the same wire yields the Regime-B
tilted-sawtooth fingerprint instead of a violation: signed
+/-theta asymmetry +0.31/+0.38/+0.37 at |theta|=32/64/96,
cusp depression E(0)=+0.75..0.81 (from +1.00), marginal drift
dPB=+0.156, and rotated S<=2.00 (1.75-1.94 across seeds).
Replicated identical on a second seed (asym=+0.313, dPB=+0.156).

**What it is not.** Not spacelike (flat through dt=4, matching
the 19-hop transit). Not winding-wear (Arm 4 flat — scalar
reweighting provably can't lift S>2). Not quantum (exceeds
Tsirelson; the curve is an alien tilted sawtooth, not
-cos theta). Not a hash leak (Arm 2's replay channel
attenuates). The midpoint-cut ladder — 0 attenuation, partial
attenuation through a 1-cell radial live collar, full
severance under a 3-cubed slab — brackets the carrier's
cross-section exactly.

**'t Hooft audit.** moore26_clear resets qTick=0, so
rand_site(si,salt) — a SplitMix64 of site+salt+qTick — replays
identical streams across trials unless jittered. Proven
load-bearing: same-site/same-tick "ensembles" are literally
the same trial. Every arm except 2 jitters
(dx,dy,dz,dt0,settings) on an external xorshift. Arm 2's
replay-attenuates result closes the door empirically.

**Stratified-variance note.** Suite B used full-factorial
(gamma x theta) stratified sampling, so within-cell variance
is ~0 on the ~13 non-boundary gamma cells — the true
SE(asym) ~ 0.09-0.13 at 2 passes, not the unstratified 0.25.

**Engine findings filed alongside (post-campaign fix queue).**
(1) Cross-buffer torque read: Phase-5 offer-torque reads
incip count from grid_next but INU/incipBorn from
grid_current — same-tick armed offers compute op=0 and never
torque; only standing offers (surviving a buffer swap)
couple. The suite's sustained-injection protocol reaches the
intended physics around it. (2) Funded wear-toll detunes nu
16->15 on unworn lanes (op grid shifts to 15*age); the
exemption keys on the ARRIVAL cell's channel winding, so
detector lanes must be pre-worn for exact settings.
(3) Torque pulls phase TOWARD the armed op (dp=op-phi) —
an op=0 arm is a dead zone: setting choice must carry
nonzero op to signal.

Raw telemetry: results/bell/ (per-trial JSONs + logs).
Harnesses: script/cascade/bell-arms.mjs (Arms 1-2),
bell-suiteA.mjs (fixed-gamma cliff + cuts), bell-suiteB.mjs
(stratified signed-theta curve).

## Internal-switch Bell arm — 't Hooft door closed in-engine (bell-internal-switch.mjs)

The last open Bell arm: settings latched from inside the lattice itself,
not injected. 256x8x8 toroidal bar; two chaotic "quasar" zones (x<16,
x in [128,144), antipodal => min separation ~112 cells) seeded with
independent random baths (heat/mass/phase/flux/sparse packets); source =
22-cell ch6/7 tube at x=61, Phase-7 fracture mints the pair, remnant
cells 1/20 are detectors; latch bit -> angle {A:0/64, B:32/224};
op-matched incipient readout (incipOp==setting, pre-worn det lanes).

Gates (all pass): replay signalLeak 0/300 exact (save/restore at latch,
flip Bob's angle -> Alice bit-identical); bias <=3% all taps; I(i:j)
<=0.007 at T_past=0; zero fracture misfires in ~3800 trials.

Butterfly sensitivity of the latched bit (+1 heat unit at t=0, T_past=60):
  mass 0.000 | phase 0.000 | flux 0.000 | pack 0.000 | heat 0.610
  -> only the heat parity bit is chaotic. mass is conserved; phase is
     Jacobi-frozen (phaseAdv=0, no self-advance); flux/pack are static
     seeded registers. Caveat: a +1 heat bump sits below every dynamic
     threshold (emission is h>floor), so 0-flip partly measures
     "perturbation too weak" — a stronger poke (channel swap) would
     test true sensitivity.

Sweep results (N=500/cell, all S<=2):
  tpast | heat I(i:j) | notes
    0   | 0.0000      | zones independent (baseline)
   60   | 0.0068      | peak — past cones just crossed
  180   | 0.0037      | dilution phase
  400   | 0.00004     | correlation forgotten

The rise-and-decay curve is the measured answer: open-boundary transport
DOES build inter-zone correlation once past cones cross (~60 ticks in
this geometry), but it dilutes back to zero as the shared volume grows.
I(source:i/j) never resolved above the ~0.0014 estimator floor at any
T_past, on any tap — the source's minted pair carries no exploitable
link to the latched settings. S<=2 held on every cell (max 2.038,
within noise): deterministic shared origin cannot manufacture the
structured (+,+,+,-) correlation CHSH requires.

't Hooft audit closed in-engine: correlation-through-shared-past exists
(a real, measurable, transient effect) but is both unstructured and
self-erasing — the substrate forgets its own shared past faster than it
could ever leak a Bell violation.

Harness caveat: a +1-heat butterfly probe sits below every dynamic
threshold (emission is h>floor gated), so 0-flip on stable taps partly
measures "perturbation too weak" — a channel-swap or large-delta poke
would test true sensitivity.

## The idle medium DOES something — committed structure rings (vacpol-probe/modes.mjs)

Follow-up on the dead-vacuum question: the undriven vacuum is
0/0 (no ambient modes, the casimir.mjs null), but COMMITTED
structure is a live wave medium even with zero packets. With
qVacPol=4 the remnant conduit carries a discrete flux/fluxV
wave with conjugate momentum — oscillatory (a flux pulse at c1
rings +-1600 for 100+ ticks, overshooting negative and
swinging back), propagating ~0.25 cells/tick on the 1-D chain
(deg=2 committed nbrs, shift=4) with ~1.6%/tick resistive
loss, and the endpoints reflect. A seeded half-sine mode
(sin(pi*s/20)) holds a coherent spatial profile ~20-30 ticks
then disperses into traveling disturbances — a heavily damped
resonator, not a sharp cavity. The medium is earned, not
ambient: uncommitted cells freeze (deg=0 -> fluxV=0), so the
wave exists only where winding committed the lattice. A second
wave register (flux/fluxV) also lives on the same remnant —
much slower than the phase Jacobi's ~6c and equally local.

## The 720-spinor audit — the sheet bit does no work (code read)

Register-level audit of the double-cover claim:

  - phase is declared "bound-state phase 0-511 (double-cover)"
    (moore26.c:137) but EVERY interaction masks &255: the
    qPhaseGate acceptance check sits directly under the comment
    "The 720 spinor register finally does work" — and drops
    bit 8 with (o->phase&255) (moore26.c:3598); offer-torque
    also masks ph&255 (4780).
  - &511 appears only in the Jacobi sync wrap (dp>255 -> dp-511),
    phaseA/phaseB, and phase_set's clamp. The wrap makes it
    WORSE: on a 511-circle, phase 256 vs 0 gives dp=256->-255 —
    the "upper sheet" is antipodal, not a same-state sign flip.
    Bit 8 is just more angle on an odd-modulus ring.
  - No gate/confirm/merge/arm discriminates sheets: +-sheets are
    transaction-identical; bit 8 is felt only by the relaxation
    pull. No harness performs a 2pi rotation -> sign-flip test;
    no mechanic exists to carry one.
  - Face channels ch0-5 are a 3-axis chirality record, not a
    spinor: scarPar bit d = parity sign of the +d-side cell
    (0x40 = "annihilation wrote this" tag); pair production
    mints bondPar=+-127 pairs and the AXP table projects axis d
    onto its 4 containing edge pairs (the acceptance cone). The
    only pair records minted on separated products are bondPar
    + cone geometry — Bertlmann-with-axes at the register level.

Verdict: moore26's conserved currency is per-site scalars —
every ledger entry is an independent tally at one address, and
every legality rule is a function of the 26-neighborhood. The
double-cover register exists but its sign does no work.

Architecture caveat (do not chase the mirage): even a TRUE
local 720 spinor per cell still locks S<=2. Two separated
particles holding psi_A at address A and psi_B at address B
are still a local hidden-variable model — the 4pi symmetry gap
(single-particle spinor, Stern-Gerlach, fermionic exchange) is
a DIFFERENT gap from Bell. A NodeState[N] array has two
structural ceilings for Bell: per-cell storage can't express a
non-factorizable relational invariant (sA+sB=0 is one object,
not two pointers), and a free external main() can paint any
joint (source, dial-A, dial-B) configuration, so a global
sparse-ledger legality constraint is inexpressible — every
grid state handed to a local rule is legal by construction.

## Transport probe — clock is work-keyed, registers are scalar-local (path-probe.mjs)

Two-path discriminator on a transported bound body (demo wound
lump + seeded uniform phase/bondPar=+127 record, momentum-kick
driven):

  - The lump's phase clock is nearly FROZEN at rest (~0.04
    units/tick drift) and advances ~0.25-0.38 units/tick under
    momentum-kick load — a ~15-25x acceleration. Same family as
    the 22x congestion dilation: the bound body's clock is
    WORK-keyed (ages under transport work), NOT velocity-keyed,
    and it runs FASTER under load, not slower.
  - Phase advance does NOT track distance: 0.68 cells -> dp=22.8
    vs 8.6 cells -> dp=15.3. It tracks injected work per tick,
    not path length.
  - bondPar is transport-INVARIANT: 127 -> 127 across 10+ cells
    and a diagonal (pair-6 xz) detour — pure identity record,
    zero path signature. Sites that lose it lose bound status.
  - No path record, no holonomy: an out-and-back leg leaves
    nothing beyond the work cost. Registers are endpoint/
    activity-determined — scalar-local at the register level.
    The 720/sheet question gets no transport hook: a sheet
    register could only ever be an authored site register here.

## Glide probe — uniform drift is FREE, the clock is a work-odometer (glide-probe.mjs)

One kick, then 300 unpowered ticks. The lump's phase clock:
+0.75/tick during the kick window (still moving, disp 0.51),
+0.16/tick during deceleration (tracking the STOPPING work),
then back to the +-0.03/tick stationary floor through 200
ticks of true coast (disp ~0).  Late +-0.3-0.4 blips occur at
ZERO displacement — internal churn, not motion.

Verdict: the phase register is not a moving body's clock —
it is an odometer of work done ON the body.  Uniform motion
costs nothing; only acceleration/transaction events advance
it (and advance it FASTER, not slower — opposite sign to
Lorentz dilation).  A velocity-keyed proper time needs a new
mechanism entirely; moore26 has no channel for it.

## Prop-time lever — hops DO tax the internal clock (proptime-dilation.mjs)

The glide-probe's missing mechanism already existed, unmeasured:
`qPropTime` marks both cells of a mass hop `spent`, and the next
tick's internal decay (evap) is skipped — a literal hop-vs-cycle
budget, the binary version of rel-link-1's `rate ~ B − h·hop_rate`
tick-budget.  Single bare-mass cell (m=5000, evapShift=2 → ~1
loss/tick saturated) under saturated momentum:

  propTime=0: still=kicked loss (200 vs 200 — flag off, control arm)
  propTime=1: kicked/still decay = 0.915 at 15% hop fraction
              (naive prediction 0.85 — hops front-loaded as
              momentum drains)
  lump arm:   per-cell hop fraction ~3% -> dilation ~1 (null at
              lump scale — the lever needs hop fraction ~1)

Verdict: the authored hop-tax works as declared — a moving body's
internal processes measurably slow, LINEAR in hop fraction, not
Lorentzian.  First dilation with the right sign (slower under
motion, vs phase's faster-under-work); still authored, still no
velocity-derived gamma — a hop counter debit, not a boost law.

## Clock shear — the dilation lives in a forward gradient, and the "object" is a wave (clock-shear.mjs)

Spatially-resolved per-cell `spent` census on a wound R=3 lump
(123 cells, m=256, w=96 on e=3..5) under the thrust-probe kick
(momentum[3] — the (1,1,0) diagonal channel — on a 3^3 core,
p=3200/400, threshold 255).  Binned by d=x+y offset from the
instantaneous mass centroid, propTime=1, 40 meas ticks:

  trailing body (dx -6..-2): spent/pop ~0.10-0.15
  center       (dx -1..+1): ~0.20-0.24
  leading edge (dx +2,+3):  ~0.28-0.35
  vanguard     (dx +4..+17): ~0.5-1.0 (transient occupation —
             sites host mass only while a hop-wave passes)

The shear exists: leading-edge cells spend 2-3x more ticks than
trailing cells.  But the deeper datum is WHY the gradient is
mild inside the body — the lump does not rigidly translate.
Mass centroid moved d~0.1 cells in 40t while a forward spray
erodes +diag: "object in motion" on this substrate is a
density wave passing through standing cells, every cell the
wave touches paying the spend.  Interior cells DO spend
(10-22%) — the debit is a per-cell ledger with a forward
profile, not a skin-tax with a free-riding core.

Decay consequence (bare lump, same geometry, confine=1/
evapShift=2, propTime A/B): body-region decays 159 (propTime=1)
vs 163 (propTime=0) — ~2.5% suppression matching the measured
hop fractions (~230 body spent-ticks x ~5% draw skip).  The
spatial signature is real but weak: per-cell hop fraction in a
"crawling" lump caps at ~0.35, so the shear is measurable in
the register but small in the readout — the lump null was a
hop-fraction statement, now spatially resolved.

Apparatus notes: a kick-ALL protocol (p on every lump cell)
does not produce a faster object — it SPRAYS: every cell
hopping at p/m~1 dissolves the body into an ~80-cell diagonal
wake, centroid pinned mid-trail.  Coherent impulse and rigid
transport are both absent; momentum-bearing waves are the only
translation the matter lattice has.

## EOS protocol null — momentum crush disrupts, does not compress (eos-sweep.mjs)

Attempted P(rho) via staged isotropic momentum kicks on a wound
ball (6 face-pair dirs, surface cells kicked inward, qPackPress=8).
Result: the lump SPLASHES — mass 8448->3470 ejects, volume
33->144 grows, rho collapses 256->24 instead of rising, and the
wreckage sits in splash/accretion steady state (identical stages
3-4).  Banked strain fires hard (sSum ~280k) but sMax saturates
int16 at 32768 — a flat ceiling wall, not a stiffening curve:
exactly the deadlock-masquerading-as-polytrope trap.  Peak ~
plateau under continuous crush (no transient/plateau split).

Verdict: kicks are a disruption drive, not a quasi-static
compression.  The correct EOS apparatus is CONFINEMENT — the
eikonal well / qAttract channel pulls mass inward slowly enough
to bank strain against a potential, not splash it.  P(rho) needs
a well, not a hammer.

## Well-confined EOS — free mass has NO density lever (eos-well.mjs)

Eikonal well (qWellMode=1, hop=512) + qWellPush=12 + qAttract=128
+ qCore=3000, free-mass shell feeding a packed core, anchor mass
stepped 512->4096 then zeroed (unload leg):

  - rho is FLAT ~27-28 across all well depths in BOTH arms
    (pp=0 and pp=8) AND after anchor removal.  A potential
    well cannot compress free mass: diffuse-mass density is
    set by hop-slot transport equilibrium, not confinement.
    P(rho) for free mass is degenerate — there is no rho lever.
  - Strain responds to WELL DEPTH, not density (pp=8):
    sMean 801->2475->3750->4849 across 512->4096 (sublinear
    ~x6 for x8), sMax hits the int16 rail at depth 4096
    (pinned=1).  What the apparatus actually measures is
    P(confining-potential) at fixed rho — refused-share work
    scales with the well, not with packing.
  - Banking is HYSTERETIC on unload: sSum ROSE 3.47M->4.94M
    after the anchor was zeroed (the mass_set itself was a
    giant refused-handoff event).  fluxV accumulates and does
    not drain elastically on 200t — one-way strain memory,
    not an elastic EOS on these timescales.
  - pp=0 control: strain identically 0 — banking is the knob,
    not the well.

Dense matter lives on COMMITTED structure (wound seeds ran
rho=256/site vs this cloud's ~28) — a real P(rho) EOS needs
a packed committed core against an incompressible wall, not a
potential over ballistic free mass.

## Wall-confined EOS — committed handed core is SELF-BOUND (eos-wall.mjs)

Built the §3.4 apparatus: packed handed core (m=256/site,
bondPar=+1, wound lanes) inside a committed wall on a 64^3 box.
The wall search was itself a measurement:

  - WINDING-FATIGUE WALL (qWallStall+qWallPress) LEAKS: the stall
    checks only the x-corner conduit of each hop, so mass lands on
    wall cells via in-plane edge hops and exits through the
    unsaturated outer corner — a sediment trap, not a seal (934k
    of 1.26M piled ON the wall shell, ~100k beyond it).
  - BONDPAR DOMAIN WALL (qTransGate=1, -1 soil shell) SEALS: every
    hop presses ALL nonzero-component faces of its channel vector,
    so any landing on the shell presses a disagreeing face —
    zero leak, exact conservation, provable coverage of all 13
    hop directions.  But it is a CHIRAL MEMBRANE: it confines only
    lumps whose parity disagrees with the soil.  The scar->pair
    production cycle mints -1 mass inside the +1 core and it walks
    straight through the -1 wall (agreeing parity) — a steady
    antimatter flux of ~160-190 mass/tick, drained and counted
    moat-side.  Unhanded control pours through at ~4k/tick.
  - The wall needs MAINTENANCE: a +1 massFlight landing on a wall
    cell stamps its soil +1 and opens a door — the fixture
    re-soils bondPar=-1 on the shell every tick.

Physics results (compressible arm, parCore=0):

  - The packed handed core is COHESIVE: under isotropic jitter it
    self-coarsens into a compact blob (mMax ~8-15k, occupied-cell
    density ~158-176 vs the 256 seed) that phase-separates from
    vacuum and does NOT wet the walls — ev81 wall denials ~4/tick
    and creep 0 at any J in {64,128,256}.  A liquid drop, not a
    gas: confinement exerts no measurable pressure in the
    self-bound regime — the P(rho) question only exists under
    forced compression.
  - Compression ladder (wall re-soiled 1 layer in per stage,
    claimed mass redistributed): ev81 denials 4.5 -> 48.8 -> 42.9
    /tick across h=8->6->4 as rho_geo 95->133->284 and occupied-cell
    rho 158->257->553, mMax pinning the 65535 cap at h<=6.  The
    denial rate SATURATES ~45-50/tick — bounded by the contact
    surface, not the volume — once the u16 cap engages.  That is
    the degeneracy regime the paper asked about: P>0 only when
    relays are refused by full destinations.
  - parCore=1 rigid control: frozen jam — interior creep 172728
    (every hop refused, push history everywhere) but ev81/t=0.0:
    the solid bears stress internally and never reaches the wall.
    Mass conservation also best here (1.01M retained — the
    burn/mint cycle slows when lumps can't move).
  - Confound for quantitative work: the annihilation->scar->pair
    cycle burns the +1 sample (~40-60% mass loss per leg) while
    the -1 half drains; rho coordinates drift mid-leg.

v7 refinement (constant-mass ladder, corrected drive): three
fixture bugs were isolating the wrong physics — (a) jitter was
injected on EVEN cells while momentum hoppers are ODD (9x denial
rate difference: 226/t vs 26/t); (b) odd-parity wall cells painted
-1 were an antimatter IGNITION site (Phase-1c contact burn +
scar->pair replay) — the transGate seal only reads even-parity
faces, so the correct wall is even-only soil plus a mass/charge
drain; (c) the compression refilled neutral soil with unhanded
mass that poured straight through the membrane.  With all three
fixed and a per-stage mass top-up holding each leg's start at
~623k:

  - Stage-start density genuinely compresses rho_geo 127 -> 855
    (h=8->4); normalized pressure P=F/A_odd is FLAT-TO-DECLINING:
    0.565 / 0.557 / 0.541 / 0.497 / 0.404 denials/tick/site.
    Total wall force tracks wall AREA (~0.4-0.6 denials per
    contacting site per tick at J=64), not bulk density — and it
    does scale with the drive (F ~ J^0.4, the thermal branch).
  - mMax peaks at 13.8k — the u16 cap is NEVER reached under
    isotropic agitation: the earlier "cap-pinned degeneracy
    regime" (v4, mMax=65535) was the scan-order packing artifact
    of the redistribution, not a real contact state.  The rising
    P(rho) branch past equilibrium density may exist but requires
    cap-engaged contact — unreachable before attrition eats the
    sample.
  - Dominant mass-loss channel is PARITY-SHEDDING, not burn:
    agitation empties interior cells -> the engine clears their
    bondPar -> mass re-landing on neutral soil is unhanded and
    walks through the -1 membrane (drn0 ~500-1000/t vs drn-
    ~300-550/t).  The membrane cannot confine mass that loses its
    chirality; sustained drive progressively de-hands the sample.

Verdict: a packed committed handed core has a COHESIVE equation of
state — self-bound at ~160-260/occupied-cell, zero wall pressure
until forced contact, and under drive the wall pressure is a
SURFACE/DRIVE property: ~0.5 denials/tick per contacting boundary
site, J-scaled, bulk-density-blind.  A self-bound liquid drop
presses only through its skin.  The eos-sweep's "pack a committed
core against a hard committed wall" is realizable exactly this
way — a maintained chiral membrane + drain moat — and it also
hands us an antimatter-flux meter for free.

## Setting-source coupling — the remnant latch lifts S to 3.73, and it is ALL conditioning (bell-remnant-switch.mjs)

Forked bell-internal-switch into a physical-coupling ladder:
instead of latching detector settings off a sub-threshold
chaotic tap, the settings climb a ladder of lattice-borne
records — and a new exact-ensemble mode (`--mode=ens`) replaced
the inherited outcome channel after discovering it was
saturated by construction.

Apparatus findings (three, each load-bearing):

  - The inherited burst/readDet outcome channel is SATURATED:
    arm_burst injects packets whose armed ops match the queried
    op by construction, so A*B = +1 on every trial, every E cell
    = +1.000 exactly, S = 2 regardless of settings.  The old
    "S <= 2.038" was this saturation, not a measured bound — no
    coupling mechanism could move it.
  - The painted 22-cell tube remnant is PERSISTENT, not
    transient: 14 live cells, mass 640, stable >=120 ticks — the
    string-break mints two product lumps (x~68-71 / x~76-78)
    that contract around the fracture gap.  (An earlier
    all-zero census was a raw-read bug — NodeState reads need
    state_pointer+si*NSZ+off, not heap offset 0.)
  - The remnant's varying DOF at the fixed detector cells is
    ONE scalar per wing (painted-pair winding); incipient field
    empty; side-channel deposits zero.  But the WING AGGREGATES
    of the two product lumps carry a real joint record: mass
    corr(A,B)=0.73, lump spread corr=0.76, cell count corr=0.53
    — the fracture's mass-split is the shared past.

Instrument: outcome = median-split sign of a wing feature
(m, n, w, mx, sp — mass, cell count, winding, max-cell mass,
spread); settings select WHICH feature each wing reads.  Exact
ensemble over N=2000 stochastic-paint fractures (tsettle=20).

Measured ladder (same lambda-ensemble, all audits):

  uniform-setting LHV orbit:  S_max = 1.842  (the remnant's
    joint record does not even saturate the classical bound)
  rand latch (external dial): S = 1.860   I(i:j)=0.000  dep=0.03
  carrier latch (src winding bits): 1.749  I(i:j)=0.000 dep=0.04
  remnant latch (A.sp x B.sp):  S = 2.374   I(i:j)=0.322
    I(latch:lambda)=0.67/0.99  dep=0.844
  remnant2 latch (A.m x B.n):   S = 2.364   I(i:j)=0.437  dep=1.07
  full scan (25 latch pairs x 400 obs quadruples, cells>=30):
    S_max = 3.732  at latch=(A.m,B.mx), obs=[m,mx | mx,sp]

The lift mechanism is attribution-clean: conditioned
subensembles diverge (E("0,1") collapses 0.94 -> 0.55 because
that cell's latch selects a decorrelated lambda-class), while
I(src:settings)=0 on every external arm.  Nothing signals —
outcomes are functions of lambda only; the S-lift IS the
measurement-dependence channel (Hall-style: S <= 2+4*dep,
dep~0.8-1.1 observed).  A near-algebraic S=3.73 is reachable by
latching settings from the pair's own registers — the
superdeterminism mechanism built out of substrate parts, not a
bound violation: the uniform-setting orbit (the honest Bell
number) stays <=1.84.

Counterfeit audit (Tsirelson-signature scan over the same 6000
configs): a conditioned dataset would have to fool the standard
dashboard — S~2.828 AND all |E|~0.707 AND P(a,b)~0.25 flat AND
I(i:j)~0 AND flat marginals.  ZERO of 6000 configs passes.
Closest approaches sit at S~3.14 with flat settings (I(i:j)
=0.001, dep=0.22) but broken cells (-1.00/0.77/0.70/0.66);
configs that keep the setting stream flat cannot lift S at all
(max S with I(i:j)<0.02 AND dep<0.15: none exist — every
conditioned latch pair leaves P(a,b) nonuniform).  Conditioning
can fake A violation (S up to 3.73) but never THE quantum
signature — every counterfeit leaks into at least one pairwise
audit: settings correlation, cell imbalance, or marginals.
The S-scalar can lie; the four-cell structure cannot.

Covariant arm (mode=dir): outcome = sign(w_vec . axis) on the
wing winding vectors (which DO carry a shared direction — y,z
components correlate 0.62-0.65 across wings; momentum vectors
are zero), settings = the 13 FCC directions.  The measured
angle law E(theta) is real: +0.90 at 0deg -> +0.33 at 45deg ->
-0.41 at 90deg -> -0.98 at 135deg (roughly cos(1.2*theta),
steeper than a projection law — and E(45deg)=0.33, NOT 0.707:
the face-vs-edge 1/sqrt(2) conjecture is falsified here).
Axis-setting orbit saturates S=2.0000.  Then the sharpest
result of the campaign: covariant conditioning restores cell
balance (all |E| ~ 0.95-1.00 — the symmetry the median splits
lacked) but collapses the lift to max S=2.010.  The asymmetry
WAS the mechanism — skewed scalar functions pump S; impose
rotational fairness and conditioning loses all leverage.  The
fingerprint and the violation are the same physics: no
asymmetric latch, no violation.  0/24336 covariant configs pass
the counterfeit audit — the strongest version of the null.

Broadcast arm (mode=cast, transport verdict): the only remaining
route to an audit-proof counterfeit is a HIDDEN broadcast of
shared bits to both wings (the s1,s2,s3 PR-box decomposition —
flat settings, flat marginals, S up to 4).  moore26 cannot
instantiate it: free packets are 1-hop offers (arrive -> bind as
incipient or decline into heat; the phase gate op=nu*age within
64 of site.phase clips range further), winding lanes absorb
launched packets and emit only sporadic ambient incipients, and
the one proven long-range carrier — the conduit phase stamp —
already fingerprints itself (dNS=0.686, dt-arrival-gated, ~1-bit
stamps).  Root cause is the conservation ledger itself: every
hop is booked as TXN_WORK, so transport cannot be invisible.
Campaign map closes: LHV <=2.04 | remnant-conditioned <=3.73
(setting-stream tell) | covariant <=2.01 | conduit broadcast
<=3.37 (marginal+timetable tell) | hidden broadcast
unrealizable — every correlation-lifting mechanism this
substrate supports is visible in exactly the audit designed to
catch it.

## Deviations from nature — observational domains only

Deliberately not model-comparisons (no GR, no QM formalism) —
each row is a measured/observable difference. Left column =
what the observed phenomenology requires of any adequate
description (not a claim about nature's internal ontology):

Reassessed post-`e9e11f6` (the original 8-row list predated
frame-rw, desc[32]/path-bell/desc-eraser, mass-audit/qEnergyMass,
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
| **Vacuum & wave optics** `[N+M]` | Lossless propagation at c, diffraction, refraction, dispersionless EM waves | `qVacWave=16` delivers a live 3D wave vacuum (`c_vac = 0.681`, `n = 1.38 -> sqrt2` lossless winding dielectric), double-slit fringes (`Delta_y ~8.0` vs `8.1`, `97%` nulls, `4.4x` peak), exact Snell prism refraction (`13deg` vs `12.7deg`), and wireless 3D Faraday induction across 16 cells of bare vacuum (`t = 25` vs `~21` causal floor, all 4 controls silent). **Gaps:** `flux[0..2]` evolves as three uncoupled scalar waves (no curl-B / transverse polarization constraint div.E = 0); static Coulomb `1/r^2` still requires a committed wire; wave/particle carriers live in *two disjoint registers* with different speeds (`~0.71` vs `sqrt2` cells/tick) | **Substantially narrowed** |
| **Quantum vacuum (Casimir)** `[M]` | Zero-point `T = 0` mode exclusion (`F/A ~ hbar c / L^4`) | Classical thermal (Lifshitz) mode-counting measured across all dimensions: `~1/L` (1D), `~0.87/L^2` (2D), `~0.5/L^3` (`(1-Tn)*L^3 ~ 0.4-0.6`, 3D free-space). **Gaps:** cold vacuum is `0/0` (no `T=0` zero-point energy); 3D `qWavePress` load-cell force at `wp <= 18` is plate-drain cooling (`netfx*L ~ const`), leaving field-level `Tn` as the only clean 3D observable | **Thermal closed; T=0 ceiling** |
| **Stopping power & scattering (A.15, D.51)** `[N+M]` | Lossless vacuum flight, material `dE/dx`, diffractive form factors `F(q^2)` | `qVacFlight=1` restores lossless vacuum (`0.000 nu/link`, `drip = 0`), right-side-up Bethe-Bloch (`-1.000 nu/link` in mass/heat, equalized `v=1/v=64` carry), and clean `sigma(b)` (`P_past = 0.50` at `b=0 -> 0.88-1.00` at `|b|>=1.41`). `wave-optics --arm=knot` closes A.15 in the wave sector: mass-core forward shadow cone (`0.45/0.54/0.85` at `8/23/38deg`) + dielectric-halo lensing (ring deficit `0.42-0.83`, bright ring `1.10-1.14` at `68-83deg`). **Gaps:** the packet-sector elastic differential stays a pure forward delta (angular structure lives only in the wave sector); pure odd-cell mass is wave-invisible — a composite couples to the vacuum wave only through its committed-winding halo | **Packet flight + wave-sector form factor closed** |
| **Spinors, correlations & Bell** `[N]` | Continuous Bloch-sphere states, `4pi` spinor double cover, `E(theta) = -cos(theta)`, Bell `S = 2sqrt2` with no-signaling | `frame-rw` certifies the 2O double-cover merge gate (`-e` decline vs. `-i`/`+e` admit). Bare-register fracture remnants give `E(theta) ~ cos(1.2 theta)` (`S_max = 2.0000`), and `0/24336` covariant latches counterfeit QM. `desc[32]` + `oddFrame` hits `S = 2.8281` via lattice-path holonomy (`path-bell`), heralded swapping (`S_cond = 2.69-2.74`), and reversible erasure (`nb <= 2`). **Gaps:** native holonomy is Clifford-discrete (`+45deg` authored once at prep); `desc[32]` is `{Z,X}`-closed (no `Y` block), hits a hard 6-tag byte cliff at `nb = 5`, and runs vertex-side algebra rather than emerging from bare winding | **Split: double-cover & DH corridor work; bare NodeState[N] stays LHV (S <= 2)** |
| **Mass, gravity & equivalence** `[N+M]` | `m_inert = m_grav = E_rest/c^2`, `1/r^2` long-range gravity, binding-energy radiation, Compton `R*M = const` | Under `qEnergyMass=1`, active and passive `m_grav = E_rest` (`1:1`), and radiative mass defect works (`wellmax` drops `3760 -> 2362` as packets escape). **Gaps:** zero binding-energy photon during fusion (`release = 0`); moving knots abandon their winding skeleton by `t = 15` unless `qSkeletonShift` co-migrates it (reversing `m_inert` back toward bare `mass`); gravity is short-range Yukawa (`lambda ~ 5-7`) or linear eikonal, not `1/r^2`; knots obey `R ~ M^{1/3}` (density-set, no Compton scaling) | **Partial; 1/r^2 & fusion defect missing** |
| **Spectra & blackbody thermodynamics** `[N+M]` | Multi-line level cascades, Planck spectrum, Stefan-Boltzmann `P ~ T^4`, sharp absorption lines | `linescheme` delivers multi-ladder cascades and simultaneous 3-4 photon coincidences on one cell; `qVacSpec` yields Wien-like energy-peak migration (`nu^2` mode density + Bose bunching). **Gaps:** radiated power stays `P(h) ~ h^{0.78-1.01}` (no `T^4`), `nu_peakE/h ~ 0.02-0.03` vs. `2.82`, hard `nu <= 255` ceiling, and `spectro-xsec` falsified sharp delta-absorption lines in both ground (`tv <= 512` arrested) and excited states | **Level schemes closed; blackbody ceiling** |
| **Hadron structure & nuclear EOS** `[N]` | Confined baryons/mesons, string breaking (~1.2 fm, ~0.9 GeV/fm), stiff rising hard-core `P(rho)` | `qConfineVol` gives 3-plane baryon shelter; string breaking lands untuned on light-baryon scales (`r_break = 12` links, `704-960u ~ 1.0-1.35 GeV`); `eos-wall v7` yields a cohesive self-bound drop (`rho ~ 160-260`). **Gaps:** compressed wall pressure is flat-to-declining (`0.565 -> 0.404` across `7x` compression — surface/drive-set, no stiff bulk `P(rho)` branch before parity-shedding attrition `~50%`/leg) | **Confinement strong; bulk EOS ceiling** |
| **Weak symmetries & flavor** `[N]` | Maximal P & C violation, CP violation, CPT conservation, 3 families / CKM | Contact burn realizes exact P-odd, C-odd, T-even, CP-even, CPT-even; CPV lives in the mixing channel (`qParAsym`, mirror-exact `R+(a) = R-(256-a)`). **Gaps:** one real mixing dial — no 3 generations, no complex `delta_CP` phase, no flavor eigenstates | **Discrete symmetry table closed; flavor minimal** |
| **Lorentz invariance & proper time** `[M]` | No preferred frame, continuous `gamma`, isotropic continuum to `~1e-18`, rigid boosts | Far-field wavefronts circularize (`aniso 1.39` at 6 cells -> `1.03` at 20+ cells), and `qPropTime` slows moving decay (`0.915` at `15%` hops). **Gaps:** global synchronous tick (preferred frame); `phase` runs `15-25x` *faster* under work (wrong sign); `qPropTime` is linear in hop fraction, not Lorentzian `gamma`; `c = 1` link/tick hard cap; moving lumps erode as density waves rather than rigidly translating | **Hard structural ceiling** |
| **Stochasticity** `[N]` | Irreducible outcome randomness | `rand_site` deterministic SplitMix64 hash; `'t Hooft` shared-past leaks closed in-engine (`bell-internal-switch`: `I -> 0.00004`, `S <= 2.04`) and hash replay *attenuates* Bell (`1.603`, `-0.46`) rather than lifting it | **Falsification-clean (no loophole)** |
| **Cross-sector unification** `[N]` | Single medium + single carrier family | 15-dial unified preset holds all Seam B fixtures (`plate`, `anchor`, `conveyor`, `path-bell S = 2.8281`) and cold `freecavity`. **Remaining seam:** under hot `vr = 64` + `qVacFlight=1`, drip-free packets ablate unpinned plates (`holes = 60/42/56`), and `flux/fluxV` vs. `packet[]` remain separate registers coupled only through mass/winding occupancy and `qMagInd`/`qWavePress` | **Seam A/A'/B closed; dual-carrier split remains** |

### The deeper shift in verdict

The old summary claimed *"every process is present; the gap is
in what the engine can register (continuous vs. discrete), not
in its laws."* Post-`e9e11f6`, the evidence sharpens that into
**four genuine architectural walls** of moore26 — none of which
are simple dial fixes:

1. **Wave-particle split (`flux/fluxV` vs. `packet[]`)**: moore26
   now has textbook wave optics *and* lossless discrete quanta,
   but in **two separate register layers** moving at different
   speeds (`0.681` vs. `sqrt2` cells/tick) with odd-cell mass
   invisible to waves. Nature's photon is one carrier that both
   interferes and clicks.
2. **Scalar vs. gauge/vector EM**: `qVacWave` propagates three
   independent scalar components — enough for wireless Faraday
   induction and Snell's law, not enough for transverse Maxwell
   polarization (`div.E = 0`) or free-space static `1/r^2`
   Coulomb/gravity fields.
3. **Factorized per-site storage (`NodeState[N]`)**: bare
   registers cannot break `S <= 2` without signaling or
   conditioning; reaching `S = 2.8281` required a side-channel
   operator payload (`desc[32]`) whose finite byte budget caps
   coherent depth at 6 tags.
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
moving-composite integrity at nuclear speeds (`v ~ 0.3-0.7c` —
kicked R=3 wound ball sprays ~80 cells, single carrier sheds its
skeleton by `t=15` unless `qSkeletonShift` full-hands-off); the
`release=0` fusion defect photon (`n+p -> d+gamma` needs an intact
moving target first); free-space static Coulomb at 1-5 fm
(`qChargeKick` still wire-only — the signed twin of `well`);
spin-to-energy feedback (`desc[32]` `{Z,X}`-only, zero lattice
force — the Delta-N / rho-pi gap); wave-matter coupling for
odd-sublattice cores (odd mass is wave-invisible — A.15's halo-
only scatterer).


## qVacSpec power law — spectral channels bend the spectrum, not the exponent (vacspec-power.mjs)

Stiff-thermostat bath (uniform H re-seeded every 4t, floor=128
rate=8) at H = {256..8192}, measuring minted-nu flux (ev51/tick),
mint rate (ev10/tick), and the in-flight nu histogram.  All four
arms hold mint rate pinned at 255.2/tick — P(h) tracks nu_emit
verbatim, so the power law is entirely the emitted-quantum
envelope:

  spec=0  (point map nu=h>>3):  alpha=1.01 — exactly P ~ h
    below the h=2040 ceiling; frac255 10%->30% and P saturates
    ~65081 flat once the u8 register clamps (Pattern-1 wall,
    quantified not assumed).
  spec=15 (derived floor walk, mean nu=h/floor): alpha=0.78 —
    SUB-LINEAR.  nu_emit grows 2.99->46 over the same 32x h.
  spec=47 (+bit5, sum-of-3-walks nu^2 mode density): alpha=0.84,
    nu_emit to 130.6.  Count-peak pinned at nu=1 (geometric
    majority) but the ENERGY peak nu.P(nu) migrates 5->255 —
    the Wien-analog structure: a peaked spectrum whose maximum
    moves with temperature.
  spec=63 (+bit4 (1+n) Bose bunching): alpha=0.85 — bunching
    redistributes the mode occupation but does not bend the
    exponent (stimulated joins recycle existing nu).

Wien ratios nu_peakE/h ~= 0.02-0.03 under the mode-density arms
(vs nature's 2.82 — off by two orders, expected: h is a heat
ledger register, not a thermodynamic T).  Verdict: the qVacSpec
channels generate the right SPECTRAL SHAPES (nu^2 peak,
stimulated joining) but the power law stays sub-linear-unity —
no Stefan-Boltzmann regime anywhere; the blackbody gap
characterized precisely.


## sigma(nu,b) — regime-dependent scattering: frozen ground state vs reactive excited state (spectro-xsec.mjs)

xsec.mjs's P_int|arr=1.00 flat at b=0 saturated the geometric
channel; this pass sweeps nu with a tagged probe + vacuum
blank.  The tag is packetGen=255 (causal depth propagates as
max() through hops/merges; ambient photons sit shallow — probe
and self-emission separate cleanly even AT the emission line;
packetBorn fails, the engine restamps it to qTick in transit).

REGIME 1 — ground-state object (3 pairs {160,240,320},
settle=45 -> tv=509 <= 512 ARRESTED): nu={22..46 step2,80,150}
at b={0,1.41,2.83,4.24}.  Blank-corrected b=0 excess:

  nu:   22   24   26   28   30   32   34   36   38   40   42   44   46   80  150
  dP:  .00  .25  .33 -.14 -.03  .61  .67 -.16  .04 -.23 -.36  .07  .04  .83  .27

  * Two-bin shoulder {32,34} at +0.61/+0.67 vs +-0.3 blank
    noise — broad geometric bump bracketing the ~34 line, not
    a delta peak.
  * nu=80 exceeds the line (+0.83): capture is ENERGY-
    dependent.  dHeat scales with nu (+24/+29 vs ~5 at the
    line); "absorption" is probe thermalization.
  * Grazing lanes show no nu structure — the bump is head-on
    only (cell overlap, not mode overlap).
  * pump=0 == pump=1 row-for-row — TRIVIALLY: at tv<=512 the
    ground-state floor (site_unwind early-return) arrests all
    unwind, so the "decaying" arm was already frozen.  Drift-
    insensitivity is an arrest artifact, not a result.
  * ev17=0 all cells — STRUCTURALLY forbidden at tv<=512 (stim
    needs a live unwind path), so ground-state stim can't
    fire regardless of probe nu.
  * dm=0, dw=0 — arrested structure can't exchange either.

REGIME 2 — excited object (--excited: 6 pairs @128 -> tv=764->
738 STAYS above the floor, spec_mem=255 arms the heard-line
incipient path; emission line migrates to geo_gap=50):
nu={38..62 step2,80,150} at b={0,1.41}, 16 shots/cell, PLUS a
no-probe control (same rePin + tick schedule, zero probe —
280 shots, the Pattern-3 baseline the first pass lacked):

  * dm ~= -2 and dw ~= -23 per shot looked probe-driven —
    the no-probe control reads dm ~= -1.8, dw ~= -19: the
    "reactivity" is the target's own spontaneous unwind.
    Probe-specific structure excess is only dm ~-0.3,
    dw ~-3, small vs the background.
  * ev17 = 0 in all 280 NO-PROBE shots vs 6/240 probe shots —
    the stimulated clones are GENUINELY probe-driven
    (P ~= 0.001 under the spontaneous-rate null), at grazing
    incidence (b=1.41) only: stim=1 at nu={44,48,52,80},
    stim=2 at nu=58 — a near-line band geo_gap +/-8, not the
    strict delta resonance.mjs's isolated geometry implied;
    the offer lands on surface cells whose local gap spreads
    around the center value.
  * Shatter events (S at nu={42..62}) sit within the
    background shower fluctuation — real events, but not
    probe-energy-distinguishable at this census precision.
  * Still no delta in P_int at nu=50 (0.08-0.70 scatter at
    16 shots) — no clean mode-resonance in EITHER regime;
    the line selects where stim lands, not whether the
    probe interacts.

Verdict: ground state = geometric capture + thermalization
(arrested registers); excited state = spontaneous unwind
background PLUS a real probe-driven stim channel that fires
only at grazing incidence on near-line frequencies.  The
sharp delta-resonance at geo_gap is falsified in both
regimes; the verified physics is a band-broadened
stimulated-capture window, not a mode-locked absorption
line.

Harness traps recorded in the file header: moore26_init floors
dims to pow2 (N=24 silently ran 16^3 — guard added), and
mass/winding/heat are u16 registers (u8 heap reads silently
read garbage — use the getters).  vacspec-power.mjs carried
the same floor bug; re-run clean at 16^3 produced identical
numbers, so its committed table stands.

## The 2O frame channel — path memory arbitrates the merge (frame-rw.mjs)

The substrate's missing fermion ingredient is not parity (dead since
the parity-arm audit) but the *non-abelian path sheet*: a packet's
record of WHICH WAY it turned, compressed into the 48-element binary
octahedral group 2O — a discrete grid on S^3, the double cover of
the rotation group. Mechanism (default-off `qFrameGate`, 24B/node):

* `packetFrame[12]`/`incipFrame[12]` — one byte per edge channel.
  Every edge hop right-multiplies the register by that edge's
  pi-rotation (M26_GAUGE built procedurally from QChannelVec,
  asserted `g_c * g_{c^1} = +e`, `g_c^2 = -e` at init). Out-and-back
  = +e; order-swap of two edges = conjugate sheet.
* Arming freezes `packetFrame -> incipFrame` — the standing offer's
  sheet. The merge gate computes `dF = ref^-1 * in` vs every
  standing edge incipient and declines ONLY when every compared
  incipient sits on the conjugate sheet (`dF == -e`, index 1):
  a double-cover gate, not an exact-match gate — a rotated history
  (`dF` any other element) is a turned offer, not a cancelled one,
  and admits. (First cut got this wrong: `dF==0` admission made it
  an exact-equality gate declining 47/48 elements — caught by the
  Arm C discriminator below.)

CERT (Rauch-Werner, equal lengths/ages/nu — isolates sheet from
op): absorber mass512 at (2,0,0)/(4,0,0), rails pre-worn,
qMergeGate=32 LIVE throughout (op gate admits every equal-op arm —
the split is frame physics, not phase).

  Arm A — 2-hop order swap: P1[6,8] -> frame 7 (-k), armed.
          P2[8,6] -> frame 6 (+k): dF = k*k = -e -> DECLINED
          (ev50+1, ev52+8, absorber heat+8 — sealed).  gate=0
          control admits both.
  Arm C — rotated-history discriminator: P3[10,12] -> frame 4 (+j),
          dF = k*j = -i (a real turn, not -e) -> ADMITTED (ev50+0).
          Under the original exact-match gate this arm wrongly
          declined — the three-way at one absorber (decline -e,
          admit -i, admit +e) is what certifies the gate reads the
          double cover.
  Arm B — 4-hop double swap: P1[6,8,6,8] and P2[8,6,8,6] both
          land frame 1 (-e): dF = +e -> P2 ADMITTED (ev50+0).

Hardening folded in: arbitration (both gates) moved ABOVE the
incipNu merge block so a declined offer no longer mutates the
standing cloud's nu register or double-credits the nu>127 heat
remainder; moore26_packet_frame_set bounds-checks v<48.

The moore26 transaction layer can carry the double cover: sheet-
aware decline runs inside the same arbitration machinery as
qMergeGate's op-phase gate, heat-sealed, bit-inert when off
(fringes.mjs verified unchanged). This is the mechanism the bravais
generation assumes native — now measured working as a moore26
channel first.

## Matter-sublattice transport arc — inertia, payload, and the bond's snap

The storage/transport map, settled in one pass (harnesses
chunkseam / deadreg / bondshare / relaycarry / tagconveyor /
inertiasweep / bondcohesion, all N=32, vac0/mom255/openbox3/
wearsplit1):

* **Chunk boundaries are transparent.** `build_proc` processes
  live U full-3x3 halo — every 1-cell hop lands in a processed
  chunk; face/edge/donation/heat/quiescent-entry all cross
  exactly (-96/+96 boundary hop, closure resid -2/4000 on the
  heat arm). The only flight debit is the FUNDED per-hop wear
  toll (moore26.c:1296): pool-1 -> heat remainder + winding+1,
  exempt on worn lanes. Residual ~1-5 units at catch/donation
  events is integer truncation, not a seam leak.
* **Quiescence IS the persistence shield.** `rescan_live`
  memsets processed-but-dead chunks: dead registers (12 free
  fields, ~312B/odd cell) survive only inside a >=1-chunk
  quiescent margin around all live traffic. Descriptor storage
  in dead registers = storage where nothing ticks.
* **Inertia exists — on the ODD sublattice** (inertiasweep):
  hop rate ~ p/m per tick, saturating at 1 odd-site/tick once
  p>=m. m=400 and m=800 at equal p/m give identical v to 3
  digits; the m-dependence cancels. Option A's "no inertia"
  verdict was seeded on the even transport sublattice, which
  cannot hold momentum — wrong substrate, not absent physics.
  Mechanism: launch quantum k=min(mass>>4,|p|>>2)/tick bleeds
  through the shared conduit (moore26.c:3419) while momentum
  exempts only the knot's TRAILING-edge de-bind threshold
  (mtilt=4, ~5522) — the knot walks its own directional
  unwind/wind cycle, both legs ~p/m.
* **bondPar is the riding payload** (tagconveyor): signed ~8-bit
  magnitude (bp=85) rides 14+ hops bit-perfect and stamps the
  FULL value on every crossed conduit under qTransPar — the
  lane is a readable transit log. phase does NOT ride (hop
  rewrites it ~2); charge is derived (~43.9x mass, recomputed);
  dead regs stay home (relaycarry). Mobile descriptor capacity
  today = 8 signed bits per cell + mass low-bits.
* **Committed conduits do NOT travel** (bondcohesion):
  sub-luminal drive (m=800, p=500, p/m=0.63 -> ~0.5 hop/tick)
  on the A-conduit-B pair: qBondShare pumps A's p one-way into
  B (A p3 500->83, B p3->416), B escapes at its own p/m rate,
  no conduit ever re-forms between or ahead of the partners
  (shared=0 all ticks). The bondshare "composite" was parallel
  saturation — at sub-ceiling speed the bond SNAPS inside 5
  ticks. Composites are trails (static records left behind),
  not traveling bonds; multi-knot formation flight is momentum-
  coupled only while both partners touch the SAME conduit.

## qCatchRecoil + desc[32] — absorption force reaches the knot, payload rides

The bundled engine change (one Docker cycle):

* **The absorption sink, mapped and closed.** Packets never arm on
  odd cells — every bath photon interacting with an odd knot
  transacts on its even CONDUIT, and the confirm kick
  (nu>>qRecoilLaw), reflect kick (sgn*2), and massFlight catch all
  booked momentum onto the conduit cell where it could only escape
  via off-by-default toggles (qBondShare committed conduits,
  qWallPress). Under `qCatchRecoil=1` the signed impulse routes to
  the odd mass-bearing face-neighbor (deepest mass wins at a
  junction); massFlight catch additionally books the arriving
  lump's signed momentum split across donations. Verified:
  directed conduit injection (ch6, nu=96) at a m=800 knot —
  cr=0: conduit |p| saturates at 22, knot p3=0, never moves;
  cr=1: conduit pool empty, knot p3 accumulates 10->34 and the
  knot begins drifting (s=31->35). Radiation pressure works.
* **The deflect sink, closed (follow-up commit).** The last
  momentum leak: the DECLINED->deflect arm (ev30) re-channeled a
  packet c->fc with zero recoil — scattered flux pushed nothing.
  Now books +sgn_c on pair(c) and -sgn_fc on pair(fc) through the
  same route_catch_recoil path (degenerates to the reflect arm's
  sgn*2 on fc==c^1, zero on fc==c, absorb-only when fc saturates).
  Verified by convergent injection — 12 edge-channel packets onto
  one conduit cell beside an m=800 knot, cap=1/reflect=0 so
  declines all deflect (ev30=8): cr=0 conduitP=45 knot~0;
  cr=1 conduitP=0, knot momentum spread across pairs 3,5,6,7,8
  (+9,-11,-11,+3,+9) — scattered flux now pushes the knot on the
  axes it actually scatters onto.
* **desc[32] — the boundary-carried record.** A 32-byte dead-by-
  construction payload field: nothing reads it but the complete-
  handoff copy (k==mass, nonzero-guarded like phase/bondDist —
  bare cells can't clobber a parked descriptor), invisible to
  node_live (quiescent freeze preserved — needs the same >=1-
  chunk quiet margin as any dead register), setter writes both
  ping-pong buffers WITHOUT mark_chunk (waking a desc-only chunk
  would let rescan_live erase it). Verified: 0xDE..0x42 rides
  10 hops bit-perfect on a marching m=200 knot. Capacity: 256
  bits/cell vs bondPar's 8 signed — a K=2 non-commuting triple
  fits with K=4 headroom.

## platecasimir — exterior flux closes the gap, interior flux opens it

First two-body force demonstration (platecasimir.mjs, N=32, 12-cell
odd plates at s=18/s=26, m=400/cell, qCatchRecoil=1, sustained
conduit injection following each tracked cell):

* gap-dark (exterior-only flux): gap closes 8.0 -> 1.0 by t=55 —
  plates converge under radiation-pressure asymmetry. AUDIT
  CORRECTION: this is radiation-pressure convergence of two
  independently-thrusted plates, NOT shadowing — the dark gap is
  authored by the injector (exterior-only beams that chase each
  tracked cell), not cast by the plates. Each plate closes ~3.5
  cells on its own thruster (solo arm confirms). What it proves:
  the absorption->routed-kick->motion chain scales to multi-body
  ensembles. What it does not prove: mutual shadowing.
* gap-lit (flooded interior): gap opens 8.0 -> 13.1 — interior
  flux pushes plates APART, overriding the exterior push (interior
  injection was heavier than exterior — sign separation is the
  result, not the magnitude balance).
* solo: lone plate accelerates +3.5 cells under upstream flux —
  single-body radiation-pressure baseline.
* Caveat: plates shed tracked cells (12 -> ~4-6 by t=60) — partly
  real dispersion, partly a tracker artifact now FIXED: trackOdd's
  nearest-id map let two adjacent live cells claim the same id,
  silently dropping cells (greedy unique matching added).

## desc-bell — DH Bell corridor live on desc[32] (S=2.8281 clean; birthday floor measured)

desc-bell.mjs: full Deutsch-Hayden {Z,X} descriptors packed into
NodeState.desc[32] — 2B header + 6B tag dictionary + 8x3B monomial
slots (12-bit signed Q2.8 real amplitude + 12-bit Pauli word, 6
dict slots x 2b). Real coefficients suffice: {Z,X} is a closed
subsystem under RY/CNOT/HAD (Y never feeds back). All descriptor
state lives ONLY in cell bytes — every gate is desc_get ->
transform -> desc_set.

Corridor: pair minted on carrier lane (x-y=-1, z=16) s=29/31,
kicked -/+p (saturated march, ~1 odd hop/tick). Benches at s=23/37
edge-adjacent staging cells: detector records are CREATED at the
bench event (mass+desc+kick in one step) — a pre-parked mass next
to a conveyor gets dragged by junction coupling before the carrier
arrives (measured: parked detector marched 1 hop/tick un-kicked).
Detectors ride lanes (+1,16) and (0,15) — they pass edge-adjacent
in different z-planes, meeting ~4 ticks after benches with no
head-on cell merge.

* 240/240 meetings across quiescent chunks, zero drops.
* Clean trials: E = +-0.7070 exactly -> S = 2.8281 = the Q2.8
  Tsirelson floor, matching bell-v5-dh-probes --quant=256.
* Uncoordinated 8-bit birth tags: 9/240 trials collided (oracle
  audit; records meet by tag VALUE so a collision silently
  conflates qubits), diluting S to 2.781 — the measured birthday
  floor at 4 tags/trial.

## desc-swap — heralded entanglement swap live on desc[32] (S_cond=2.69-2.74)

desc-swap.mjs: two |Phi+> pairs on separate odd-conveyor lanes;
inner partners B,C meet edge-adjacent at the BSM slab (t=5) while
outer partners A,D are benched EARLIER (t=2,3 — delayed-choice
ordering).  The herald courier is C's own knot: the BSM consumes
its descriptor and overwrites it with {Z:[H1.Z, H2.Z]} — 6 tags,
single courier, zero engine rebuild.  DA (lane 0,15), DD (lane
-2,15), herald (lane -3,16) park at a 3-cell counter cluster
spanning two z-planes; distinct (x-y,z) lanes make cell merges
impossible by construction.

* 160/160 swap meetings + 80/80 control, zero drops.
* S_cond = 2.7397/2.7044/2.7221/2.6867 per herald sector — every
  sector violates S<=2 on live lattice transport.
* unconditioned E ~ 0 both with BSM (sector averaging) and in the
  bsm=0 control — herald conditioning carries the correlation.
* Birthday floor at 8 tags/trial: 19/160 collisions = 11.9%
  (predicted C(8,2)/255 ~ 11%) — dilutes S_cond ~0.09 below the
  clean Q2.8 floor.  Persistent multi-swap corridors will need
  12/16-bit tags.
* imWarn channel confirmed live: 9 discarded-imaginary events, all
  on collided trials — tag aliasing conflates qubits and produces
  anti-Hermitian terms, now logged rather than silently zeroed.

## desc-bath — env bath on the live corridor: which-way limit at S~1.36-1.38

desc-bath.mjs: desc-bell corridor with B's bench pushed to s=45 and
env modes staged on lane(0,17) edge-adjacent to B's path — each env
is CREATED at its CNOT tick (mass+desc+RY(kick)+CNOT in one step,
no drag window), identical algebra to the probe bath arm.

* Decoherence saturates by nb=2: recorded (zz) basis holds
  E~0.68 while the conjugate (xx) basis dies to ~0 -> S~1.36-1.38,
  the 'one basis recorded' limit (probe eta=1 -> sqrt2=1.414).
* The 8-slot cap is real pressure: evictions grow ~linearly
  (564 @ nb=2 -> 5398 @ nb=8) with ~1e2 norm units banked to
  desc_heat — the hardware register tracks the probe K-cap
  eviction semantics.
* nb=4 saturates the 6-tag dictionary exactly ({l1,l2,e1..e4});
  deeper baths evict terms into heat rather than corrupting.
* Collision floor scales with draws: 22/80=27.5% at nb=8
  (4+nb tags, C(12,2)/255~26%).

## desc-eraser — physical eraser: hardware arrow-of-time, dict cap is the cliff

desc-eraser.mjs: B marches forward past nb env modes (RY(phi)+CNOT
at designated hops, lane(0,17) staging), flips momentum at
bPath(3+nb+1), and marches BACK over its own trail replaying
CNOT(B,env_k);RY(B,-phi_k) in reverse geometric order, then benches
on the return leg.  DB chases a slow-crawling DA and the readout
asks whether S revives to 2.8281.  All forward couplings AND the
reverse uncompute complete before benchB — every env lies in DB's
causal past.

Post-eraser S (trials=20/setting, met=80/80 every arm, zero drops):

| nb | kick=0.2 | kick=0.6 | evictions |
|----|----------|----------|-----------|
| 1  | 2.811    | —        | 0         |
| 2  | 2.791    | 2.789    | 0         |
| 3  | 2.740    | 2.659    | ~1360     |
| 4  | 2.712    | 2.511    | ~3800     |
| 5  | 1.373    | 1.174    | ~7750     |
| 6  | 1.366    | —        | ~8000     |

* Reversible regime confirmed: nb<=2 revives to S~2.79-2.81, i.e.
  back to the uncoordinated-tag corridor value — the which-way
  record is genuinely erased, not merely hidden.  E(90,·) jumps
  from ~0 (decohered) back to ~0.70.
* The predicted 8-slot cliff (nb=3,4) is SOFT, not hard: revival
  degrades gradually and kick-dependently (2.71->2.51 at nb=4 as
  kick grows 0.2->0.6) because evicted norm sits in small
  sin(phi)^k cross-terms — exactly why the kick sweep was needed.
* The HARD cliff is the 6-tag dictionary at nb=5: B carries
  {l1,l2} + nb env tags = 7 tags > 6, whole env tags drop from the
  dictionary, the uncompute can no longer ADDRESS those env modes,
  and the which-way record persists in truncated form — S falls
  back to 1.37, the exact desc-bath decohered floor.
* Register-capacity, not transport: envMoved=0, envLost=0,
  uncomputeMiss=0 across all 480 meetings — parked envs on
  lane(0,17) survive B's return pass intact (no junction drag);
  every loss is byte-budget eviction booked to desc_heat.
* Finite-byte overhead visible: even clean revival lands at
  E~0.697-0.703 not 0.7070 — each extra RY/CNOT round-trip
  re-quantizes through packDesc (Q2.8 truncation banks ~1.5% more
  norm to heat than the forward-only bath at same depth).

## fluxcasimir — committed-medium cavity force: real channel, no L-law yet

First committed-medium (flux/fluxV, qVacPol+qFieldReact) force
test — the candidate channel for TRUE mode exclusion that the
ballistic-packet Casimir tests could never reach (packets live
1-2 hops; committed medium rings for ~20-30t).

* **The force channel is real and strong.** fluxcav-probe: a
  strained conduit's fluxV presses an adjacent odd cell
  (qFieldReact, ev27). Under a driven sinusoidal boundary a heavy
  plate (m=30000, immobile) shows SIGNED tracking of fluxV but
  strongly asymmetric excursion: +731/-81 — the stall gate
  rectifies the oscillating push (inward pushes denied/dumped,
  outward accumulate) -> a ringing wire delivers sustained net
  away-press ~1e3 momentum units. DC arm: constant fluxV pushes
  steadily (mom=375/pair, plate drifts).
* **Noise-seeded cavity, no L-law.** fluxcasimir.mjs: interior
  wire (L links, dead ends = mode-filtered) between two plates,
  exterior reservoir wires on outer faces, white-noise fluxV
  seeded everywhere. Across 6 seeds the signed press scatters
  +-1000..2500 with realization-dependent sign — the 20-30t
  coherence does not equilibrate mode density into a systematic
  Casimir force; each shot reads its own random mode content.
* **Coherent drive shows L/T-dependent press.** Center-driven
  cavity (plate not adjacent to drive): plate-A press grows with
  L and T (~+2200 at L=14,T=60 vs ~+400-800 at short L/T) while
  plate B sits ~+300 — mostly a through-cavity radiation wind
  plus an inward component on A. Boundary-shaped modes DO mediate
  force, just driven rather than exclusion-based.
* E_in/E_out end-link spectral energy rises with L (~0.45 @L=4 ->
  ~0.9 @L=16) — partly the trivial seed-energy ~L/EXT scaling.

Next lever for a real exclusion law: ensemble-average the noise
arm over many seeds, or continuously re-seed the exterior
reservoir while the interior rings — steady-state rather than
single-shot.

## fluxcav-modes — the exclusion curve exists: discrete cavity modes filter the interior

Audit-driven redesign (three mechanical catches in v1: linear
normal-blind qFieldReact -> <F>=0 under symmetric noise; RX=2
drains 100% fluxV/tick = absorber not mirror; white noise +
Neumann dead ends = equipartition). The selectivity lives in the
cavity RESPONSE, not the boundary: a short box can't resonate at
long wavelengths no matter how leaky its walls.

fluxcav-modes.mjs: ONE continuous 40-link committed wire
(qVacPol=3, qFieldReact=0 — no drain), two LEAKY Dirichlet pins
(flux,fluxV *= 0.7/tick) as the plates, white bath maintained at
both far ends. Measure steady-state <fluxV^2> per link inside vs
outside vs (L, T0).

| L \ T0 | 32 | 48 | 64 | 96 |
|--------|------|------|------|------|
| 4  | **0.889** | 0.052 | 0.014 | 0.012 |
| 6  | 0.325 | 0.035 | 0.049 | 0.023 |
| 8  | 0.189 | 0.090 | 0.225 | 0.041 |
| 10 | **0.633** | 0.110 | **0.554** | 0.087 |
| 12 | 0.174 | 0.078 | 0.312 | 0.199 |
| 16 | 0.425 | 0.055 | 0.059 | 0.240 |
| 20 | 0.251 | 0.102 | 0.165 | 0.068 |

* Resonant windows with >10x dynamic range: interior lights up
  only when 2L matches the drive wavelength (lambda ~ 0.31*T0
  links): L=4 at T0=32, L=10 at T0=64 (+T0=32 second harmonic),
  L=16 at T0=96. Discrete mode filtering confirmed.
* White-noise control is FLAT (~0.07-0.13 at all L) — exactly
  the equipartition the audit predicted; exclusion needs a
  colored bath.
* Also in this commit: fluxcasimir2 (continuous wire + plate
  boundaries) showed the OTHER failure mode — mass-loaded
  plates at react=2 drain ~98% (u_in/u_out ~0.017 flat vs L) —
  absorbing boundaries isolate, they don't filter.

Verdict: the wave equation HAS a clean exclusion curve. A real
Casimir force test now needs the missing channel: a QUADRATIC
normal-directed wave pressure (P ∝ fluxV^2 pushing along the
face normal, even in field sign) — the linear qFieldReact
coupling time-averages to zero under symmetric drive.

## fluxcasimir3 — quadratic wave press: spectral-gradient force, Casimir sign in both directions

New coupling `qWavePress` (moore26.c, ev83): the committed
conduit's strain energy |fluxV|^2 pushes each touching odd cell
along the face normal AWAY from the medium — strictly even in
field sign (the linear qFieldReact time-averages to zero under
symmetric drive). Debit: 4*v_a^2>>shift per axis from the
conduit's own fluxV — weak quadratic drain, shift tunes wall
reflectivity. This is the channel all three v1/v2 audits said
was missing.

fluxcasimir3.mjs: the fluxcasimir2 wire geometry turns out to
be its own differential gauge — each plate (odd cell) is
face-adjacent to exactly one exterior link (pushes +x) and one
interior link (pushes -y), so plate momentum decouples the two
sides' energy densities directly. Maintained bath at both far
ends; plates m=30000 accumulate the press as signed momentum.

### Audit history (three rounds, all catches verified + fixed)

* **Driven-end pollution**: the exterior energy average included
  wire[0]/wire[39], force-held at fluxV=+-AMP every tick —
  u_out inflated 1.52-1.71x, GROWING with L; the white arm's
  apparent L-trend was entirely this artifact (true unpinned
  ratio flat ~0.7). Fixed in all three harnesses.
* **Correlated white bath**: one draw per axis injected at BOTH
  ends — coherent excitation, not independent baths. Fixed.
* **Ghost fossils** (the big one): the m=30000 plate HOPS OFF the
  wire as soon as |p| reaches ~118 (mass_get(PA)=0 by t=50). The
  vacated cell freezes with one tick's deposit — the "600/-2244
  plateaus" in early tables were abandoned cells, NOT bleed
  equilibria (-2244 = 4*561 = one near-peak tick's 3-axis press).
  ALL pre-load-cell magnitude tables in this campaign are
  RETRACTED — sign structure survived, magnitudes did not.
* **Fix = true load cell**: read momentum[0..12] post-tick, zero
  BOTH buffers via momentum_at_set every tick. The hop gate reads
  pre-tick grid_current -> pr=0 forever: the plate cannot hop,
  bleed, or saturate. Per-tick sample = exact impulse/tick.
* **Mirror symmetry**: PA straddles (i1-1,i1), PB (i2,i2+1) —
  both read (exterior link, pinned wall) under --side=out;
  --side=in flips both to (pin, interior). Wall residue agrees
  across the two plate positions within ~10-15%.
* **True cavity**: kappa=0.3 leaky-Dirichlet pins at i1,i2 (the
  original "interior" was a marked span on a continuous wire).
* **Threshold dead-zone**: t_a=v_a^2>>wp is zero below
  |v|=2^(wp/2) (=181 at wp15) — plates >~10 links from the bath
  need amp>=2500 to be in-range.
* **The right observable** is the across-wall differential
  F_left = u(i1-1) - u(i1+1), F_right = u(i2+1) - u(i2-1) —
  exterior vs interior field energy adjacent to each wall, read
  through the quadratic press on the four gauge faces (the wall
  link itself piles up ~2-3x boundary residue; neighbor-vs-
  neighbor cancels it).

### Corrected force table (load-cell, per-tick impulse units)

ends-drive L=10, T0 sweep — force tracks the across-wall
spectral gradient, strongest where interior is relatively dark:
  T0   u_in/out  F_left  F_right
  32   ~0.3      +101    +80
  48   0.10      +198    +163
  64   ~0.3      +154    +30
  96   0.06      +91     +63
  white ~0.11    +52*    +30*   (*L=6)

  -> attraction at EVERY ends-drive arm (never flips: the bath
     energizes exterior links harder than the leaky pins let the
     interior fill), magnitude varying ~6x with drive spectrum.

src=mid L=10 T0=64 (interior lit, u_in/out=20):
  F_left = u(i1-1) - u(i1+1) = 26.9 - 140.0 = -113 REPULSION
  F_right = u(i2+1) - u(i2-1) = 11.3 - 118.7 = -107 REPULSION

### 1-pin control — white-noise suppression is parallel-barrier attenuation

pins=1 (only wire[i1] clamped; interior span open on the right):

  L    u_in/out 1-pin   u_in/out 2-pin
  6    0.346            0.126
  10   0.353            0.116
  14   0.350            0.106
  18   0.337            0.092

The baths drive BOTH ends, so the walls act in PARALLEL: 0 pins
gives u_in/out ~0.70 (each end contributes ~0.35 after resistive
decay); 1 pin blocks one bath (~0.06 + 0.35 ~ 0.35); 2 pins
block both (~0.06 + ~0.06 ~ 0.12). True single-wall energy
transmission is tau ~ 0.12/0.70 ~ 0.17 — the white-bath interior
suppression is parallel single-barrier attenuation, NOT
cavity-mode selectivity (audit catch #3 confirmed
quantitatively). The white-arm attraction (+30..+52) is a real
radiation-pressure differential, but its mechanism is the
barrier shadow.

The mode-selective force lives in the coherent-drive arms only:
at L=10, ends-drive T0=32/64 lights the interior ~3x above the
white floor (u_in/out ~0.3 vs 0.11) and F collapses toward zero
proportionally (F_right +30 at T0=64 vs +163 at T0=48) — the
force tracks the across-wall spectral gradient, which IS the
discrete-mode physics.

### Campaign verdict

Committed-medium flux/fluxV carries a real spectral-gradient
force across cavity walls — quadratic wave press on plate
boundaries, the first non-null Casimir channel in moore26
(ballistic packets were nulls; v1/v2 measured apparatus
artifacts). Attractive when the interior spectrum is depleted
relative to exterior (every ends-drive arm), repulsive when the
interior is populated (src=mid) — correct Casimir sign
structure in both directions. What it is NOT: a broadband
1/L^n law — the suppression under white noise is single-barrier
attenuation in parallel, and selectivity enters only through
the discrete cavity mode spectrum. Exactly what a finite
40-link lattice should produce.

## desc[32] closing pass — single-shot Born positivity + persistent-lattice tag aging

Two remaining checks on the desc[32] corridor chapter, both pure-JS.

### desc-swap: 16-projector single-shot clicks + Born positivity audit

Ported the bell-v5-dh-probes 16-outcome Born sampler onto the
desc[32] counter readout: at each meeting, the full projector
table P(oA,oD,mz,mx) = <(I+oA*ZA)/2 (I+oD*ZD)/2 (I+mz*H1)/2
(I+mx*H2)/2> is evaluated and ONE click sampled per trial (240
trials, seed=2025). `neg` flags any projector coefficient
p < -1e-9, split by clean vs tag-collided trials.

* **neg = 0 on clean algebra; label aliasing CAN occasionally
  break it.** In the 240-trial run: negClean=0, negCollis=0 —
  but desc-age's exit arm (zero debris, within-trial collisions
  only) produced one neg=1 event, from a colliding tag whose
  discarded imaginary terms in toR() pushed a projector below
  zero. Correct claim: Q2.8 truncation is strictly positive on
  clean algebra; colliding tags that INTERACT can rarely violate
  Born positivity — collisions dilute S_cond typically, but are
  not a guaranteed-positive channel.
* Single-shot S_cond scatters 2.28-3.06 across sectors (n~60
  clicks each) around the analytic 2.70-2.75 — consistent with
  ~0.37 sampling noise, no systematic bias.

### desc-age: persistent-lattice tag aging (desc-age.mjs)

Same swap corridor run REPEATEDLY on ONE lattice — no initM26
reset, no ORACLE.clear; epochs = 4 settings x 8 trials each.

**arm=exit (records consumed at readout, tags self-recycle):**
the corridor is effectively IMMORTAL — 192 trials / 1501 births
on one lattice, liveTags return to 0 every epoch, S stays
2.56-2.83 with no trend, collision rate flat ~5/epoch (within-
trial collisions only). 8-bit tags suffice indefinitely.

**arm=park (parked records + tags linger):** the corridor dies
in ~5-6 epochs (~150-200 trials), by a debris cascade not by
tag exhaustion:

  epoch met/32  liveTags  S_analytic    signature
  0-2   5-13    165->243  2.83          honest S on met trials
  3     13      251       3.06 (+neg=1) ABOVE Tsirelson: stale
                                       herald reads correlate
                                       records across trials
  4-5   3-8     252       2.12 -> 0.71  S collapse
  6-9   0       255       0             all 32 no-bsm; lanes
                                       clogged, BSM can't fire

* Death mode is DEBRIS GEOMETRY first: stale parked records
  alias into the lane scans (no-meet drops ~60% from epoch 0),
  then block the BSM adjacency entirely.
* Tag-space saturation arrives second (255/255 by epoch 7) but
  is nearly harmless for S while trials still meet — collided
  tags only corrupt when the colliding records INTERACT; stale
  debris never meets the fresh trial. S held a clean 2.83 at
  ~90% draw collision rate through epoch 2.
* The corruption signature is ABOVE-Tsirelson S (3.06, epoch 3)
  + the only neg event in the run — stale-herald reads mix
  records across conditioning sectors, breaking the no-
  signaling consistency that bounds S<=2.83.

Answer to the tag-width question: with records exiting, 8-bit
uncoordinated tags are sufficient FOREVER — the tag space
self-recycles. With parked debris, the corridor corrupts at
~100 trials and dies at ~200 — but the killer is lane debris
(stale records read as live), not tag collisions; widening tags
to 12/16 bits would not save a debris-clogged corridor.

### desc-age arm=native/kick — can existing moore26 self-clean? (zero-rebuild test)

Do odd carriers need a harness purge, or do the existing decay/export
channels suffice? Tested with qUnbound=256|rate (phonon decay
mass->heat, drains to 0), qHeatFlow=4 (conducts odd heat to even
cells for the ev44 leak), qAbsorbWall=1 (rim wipe — full NodeState
memset, desc included). ORACLE resynced from actually-live cells'
desc dicts each trial — a tag frees only when its record is
physically gone.

* **Decay alone (arm=native) FAILS.** Max phonon shed is 8
  mass/tick -> a 400-mass parked record lives ~50 ticks vs the
  40-tick trial cadence — every trial inherits ~1-2 predecessors'
  debris. Result: ~50% no-meet (stale records alias the lane scans:
  old herald at P_H wins min-s, old carriers win max-s) and S
  degrades to 2.30-2.47 on stale reads. No tag pressure (ORACLE
  resyncs to 0-3) — pure geometry corruption.
* **Ejection (arm=kick) SUCCEEDS.** Same native setters, plus at
  readout each live corridor record gets momentum along the z-moving
  edge channel that reaches the rim fastest (pairs 5-8, off the
  corridor planes within ~2 hops) — absorbWall wipes it on arrival.
  Result: 256 trials / 1949 births, met=28-32/32 matching the
  manual-purge exit arm, S=2.56-2.83 sustained, liveTags steady ~8
  (in-flight ejecta at resync). Physical exit ≈ manual purge.
* **The missing native mechanism is parked-record disposal**, not
  tag width and not the rim sink (absorbWall already wipes desc).
  The corridor's counter records park with p=0 INSIDE the
  interaction zone; neither openbox (even-sublattice flux only) nor
  the 8/tick phonon shed can clear them before the next trial.
  Minimal C fix: momentum-gated phonon decay — cells with all-zero
  momentum AND winding<commitMin shed mass>>n (not fixed 8) so a
  parked record dies in ~2^n ticks while flying carriers (p!=0)
  stay immune — plus desc[32] wipe when mass reaches 0.

### carrier lifecycle C upgrade — native self-cleaning corridor (desc-age arm=native + qRestDecay)

The parked-record disposal gap above is now closed in moore26.c
(three pieces, all default-off / inert by construction):

* **Odd-mass openbox export** — Phase 1c's odd relay now checks
  on_shell(nx,ny,nz) before completing a hop: an odd cell stepping
  onto the shell books its mass to qExport[1] and |charge| to
  qExport[3], then zeroes mass/momentum/winding/bondPar and wipes
  desc[32] + oddFrame. The rim exit is now ledger-conserving instead
  of an unbooked absorbWall memset — and openbox became load-bearing
  geometry: openbox=3 eats the D carrier mid-flight (its +p3 path
  crosses the y=29 shell one tick before DD-adjacency), so export
  arms run openbox=1 (D benches at (27,30), exits at the true rim)
  while the park arm keeps a sealed torus.
* **qRestDecay (moore26_rest_decay_set, default 0=off)** —
  momentum-gated exponential decay for parked bare odd mass: cells
  with all-zero momentum AND winding<commitMin shed
  k=(mass>>n)?(mass>>n):1 per tick (the floor kills the
  integer-shift fossil: mass<2^n stalls at k=0 without it) into
  heat, draining to mass=0. Flying carriers are immune by
  construction — the momentum gate replaces qUnbound's ungated
  erosion AND qPropTime's spent-flag exemption: a parked record
  dies in ~2^n ticks, a saturated v=c carrier never sheds.
  DESC_WIPE (desc[32] memset + oddFrame=0) fires whenever mass
  reaches 0 — wired into rest decay, both qUnbound branches, and
  the range-2/handover annihilation paths.
* **oddFrame (uint8, NodeState off 702 — tail padding)** — the 2O
  path-frame byte, riding complete odd mass handoffs
  (k==o->mass): right-multiplied by M26GAUGE[ch-6] on edge
  channels 6-17, copied straight on non-edge channels, cleared at
  a fully vacated origin. Same update packetFrame gets on even
  packets — desc[32] and 2O path memory now share one carrier.

**oddFrame verification (oddframe-test.mjs):** one bare pair-3
carrier, 8 hops down the (±1,±1,0) corridor — observed orbit
0 -> 36 -> 1 -> 39 -> 0, period 4: each hop right-multiplies by
the edge's pi-rotation (gauge element 36 for the pair-3 channel),
g^2 = -e (index 1), g^4 = +e — the double-cover holonomy measured
directly on an odd conveyor.

**Native self-cleaning phase diagram (arm=native, rdecay=3,
openbox=1, zero harness intervention):**

| gap ticks | met        | residual drops      | verdict |
|-----------|------------|---------------------|---------|
| 0,10      | 15-16/32   | no-meet ~14         | dead — in-flight aliasing |
| 15        | 28-31/32   | no-meet ~1-2        | marginal |
| 20        | 29-32/32   | no-bsm only         | clean |
| 25        | 30-32/32   | no-bsm only         | clean (8-epoch run: 1948 births, S=2.55-2.83, tags steady ~8) |

Phase boundary at **gap ~ 18-20 ticks = the ballistic flight
time** of trial N's outgoing carriers (1 hop/tick, ~15-18 hops to
the openbox rim). Below it, momentum-immune in-flight carriers
alias the next trial's lane scans; at/above it they have exited.
The corridor self-cleans with no purgeRegion, no ejection kicks:
parked records evaporate via qRestDecay (~17 ticks at n=3 —
survives its own trial's ~6-tick parked window, dead before the
next trial's meeting) and runaways exit via odd-mass openbox.
Residual drops are pure no-bsm adjacency misses at the same rate
as the manual-purge arm — the native lifecycle is at full parity.

### mass-audit — the m_inert != E_rest spectrum, measured (weigh/defect/radial)

`script/cascade/mass-audit.mjs` quantifies the what-is-mass push-back:
Phase-1c's hop gate (`pr = |p|*255/o->mass`) and the well source
(`nw += o->mass`) read only the `mass` register — but a knot's energy
ledger is ~71.5% winding. How much does each register actually weigh?

Harness physics (earned the hard way): the lump recipe that translates
is thrust-probe's — R=3 ball (123 cells), mass/site + winding/site on
edge pairs 3-5, on a **64^3** box (at W=32 the identical recipe never
moves). A **one-shot** kick saturates the hop gate into a fixed
~5.4-cell displacement independent of mass (20x sweep) and kick (8x
sweep) — `pr` pins whenever `|p| > mass`. Velocity only exists under a
**sustained** drive (pair-3 momentum re-minted on mass cells each
tick, A=256): the lump surfs at terminal v ~ M^-0.73.

**weigh arm — inertia tracks `o->mass` only (falsified: the apparent
winding drag was the even-cell launch block):**

| config | M/site | W/site | E/site | v/tick | wellmax (qAttract=1) |
|--------|--------|--------|--------|--------|----------------------|
| bare   | 256    | 0      | 256    | 0.287  | 2883                 |
| wound  | 256    | 96     | 832    | 0.211  | 2883                 |
| equiM  | 832    | 0      | 832    | 0.121  | 9357                 |
| heavy  | 1024   | 96     | 1600   | 0.082  | 11518                |
| bare1k | 1024   | 0      | 1024   | 0.105  | —                    |
| equiM2 | 1600   | 0      | 1600   | 0.078  | 17992                |
| maxM   | 2048   | 0      | 2048   | 0.064  | —                    |

- **Inertial (corrected by --arm=falsify)**: the wound slowdown is a
  **discontinuous threshold, not inertia**. W-step at M=256:
  v = 0.287/0.280/0.210/0.210/0.211/0.194 for W = 0/24/32/48/96/256 —
  a single step exactly at `qCommitMin = 32`. Mechanism (moore26.c:3581):
  an even cell's momentum launch is refused when its trailing cell
  carries `winding >= commitMin` on the launch pair ("interior — no
  bleed") — interior even cells of a wound lump can't emit massFlight,
  and the committed footprint pins arriving flight (catch_, :1712).
  Blocking that geometric fraction costs a ~constant ~26% of drift,
  which *masqueraded* as "23-70% winding inertia" under the false
  equivalent-mass normalization. **Odd-sublattice truth**: an
  odd-only lump with qRecoilLaw=0 drifts bit-identically wound vs
  bare (0.371 vs 0.371 at M=256; 0.133 vs 0.133 at M=1024) —
  winding's inertial mass on the matter sublattice is **0.000**,
  the hop gate reads `o->mass` and nothing else.
- **Gravitational**: register-blind, exactly — wound sources the same
  wellmax as bare (2883) while the same 832 in mass sources 9357.
  Winding gravitates at 0.000 (this one was real all along — the
  well source is `nw += o->mass`, no other register).

**defect arm — MIT/NIST protocol (vice merge, save/restore A/B):**

Two R=3 wound lumps fused by a beam vice (one-shot kicks do NOT merge:
they converge, collide ~t=20, re-separate and freeze — sustained
pressure is required to form a bound object). Ledgers split into
formation (vice pumping, dirty) and free-radiation (post-cut, clean):

- **formation**: dM=-14,956 / dW=+15,056 *inside* the bound inventory.
  **Attribution corrected**: this is `qRecoilLaw = 4` funded trail
  paving (moore26.c:3228 — every funded odd hop books `mass--`,
  `winding++` exactly 1:1), not a binding-energy conversion. ~122
  odd cells at saturated |p|=4000 for 150 vice ticks ~ 15k hops ~
  the whole shift. The `--recoil=0` counterfactual collapses it to
  dM=-727 / dW=+934 (and the winding halo never grows: remnant W
  stays ~authored 142,630 vs 157,696 paved, `r_wind` unpopulated)
  — ~96% of the "conversion" was hop wear. Charge minting
  negligible (|chg| 0 -> 12).
- **free-radiation**: release = 0 — stands. The remnant sheds only
  *intact* mass flight (14,532 -> exp[1]); zero bound->radiation
  conversion. **moore26 has no mass-defect photon**: binding energy
  does not leave as radiation — it paves as hop wear or escapes as
  whole mass.
- **remnant weigh A/B** (save/restore, identical start): the W/M=10
  remnant is inertially *pinned* — v=0.009 under the sustained drive
  (committed structure doesn't surf). De-wound, it disperses 96% of
  mass (15,785 -> 731) and the freed fragment flies at v=0.301.
  **Attribution corrected**: no evaporation channel was on (confine/
  evapShift/unbound/restDecay all 0) — de-winding removed the
  even-cell launch block + catch pin, and the caged even-cell mass
  sprayed out as massFlight below the >=100 census floor and out
  `openbox=1`. Winding is a **static containment cage** on the even
  sublattice — load-bearing against dispersal, not thermodynamic
  binding.

**Ji radial profile** (BFS-isolated 62-cell remnant component):
r_mass=2.02 < r_wind=2.96 — the mass core sits tighter than the
winding field; note the winding halo is itself the vice's paved
trail record (r_chg/r_bank unpopulated). The authored-lump control
(radial arm, qChargeFlow=8) never redistributes: r_mass=r_wind=2.40,
seeded charge drifts 2.45->2.41 and freezes — authored registers
don't evolve, only grown ones mean anything.

**The spectrum (post-falsify)**: m_inert != E_rest is real but
*sharper* than first reported — winding's inertial and gravitational
coupling are both exactly **0.000** (odd-only drift bit-identical;
wellmax identical). What winding does instead is *structural*: at
commitMin it cages even-cell launches and catches arriving flight,
and on the bound remnant it pins mobility altogether. Confined
field energy in moore26 weighs nothing on any scale — it only
*holds* the mass that does.

**qEnergyMass — the E_rest toggle, measured:** the gap above is now
a build knob. `qEnergyMass=1` (default 0; `moore26_energy_mass_set`,
harness `--em=1`) substitutes total confined rest energy —
E_rest = mass + Σwinding + heat + strainBank — for `o->mass` at the
three register-blind sites the audit identified: the odd hop gate
(pr = |p|·255/m0) and both gravitational well-source branches
(Jacobi + eikonal). Verdict by arm:

- **Gravity: exact equivalence.** wellmax(wound) 2883 → **9357**,
  identical to equiM; wellmax(heavy) → 17992 = equiM2. The well now
  reads E_rest 1:1 — the cleanest flip in the series.
- **Inertia, quasi-static: a smooth sub-threshold term appears.**
  W-step at M=256 under em=1: W=24 drags (0.232 vs bare 0.284 —
  below commitMin the winding now counts in the gate denominator)
  while the W=32 step persists on top (0.232→0.187 — the structural
  launch block, correctly unaffected).
- **Inertia, in flight: the skeleton can't keep up.** The carrier
  probe (--arm=carrier: one odd knot, sustained p=128, 150t) shows
  wound flying **identical to bare** (cx=63 both) while equiM only
  reaches x=49 — the gate reads E_rest, but a moving carrier's
  E_rest isn't there to be read. Mechanism (:3130/:3264): mass
  hands off in full per hop (k = o->mass) while the skeleton bleeds
  only `winding>>shift` (1/8 surface, 1/64 interior) — E_rest
  collapses to ~mass within 2-3 hops. **A moving knot sheds its
  rest energy; confined energy weighs only while it keeps up.**
- **Full equivalence requires skeleton co-migration:** --skel=3
  (qSkeletonShift opens the surface bleed to >>0 = full handoff)
  makes wound land x=49 — bit-identical to equiM. Interior cells
  (shift=6) would need skel=6.

So Einstein equivalence in moore26 is conditional, not automatic:
m_grav = E_rest exactly under em=1, while m_inert = E_rest only for
quasi-static or fully-co-migrating objects — in flight, inertial
mass reverts toward bare mass as the winding wake lags. That lag is
itself a candidate channel for the mass defect the defect arm
couldn't find in the free-radiation window: a knot that outruns its
skeleton leaves bound field energy behind as trail — bound→unbound
conversion driven by motion, not radiation.

**qWellPush fix — passive gravitational mass now E_rest too:** the
fourth register-blind site the audit missed on the first pass was
the push itself — `momentum[e] += (o->mass·(wp−wn))>>qWellPush`
read bare mass while the hop gate divided by E_rest, so under em=1
a wound knot would fall at ~m/E ≈ 0.31g. The deposit now reads
`(qEnergyMass?EREST(o):o->mass)`. Unit check (painted linear ramp
well=200·x, leak=0, wp=8, one tick): em=0 deposits 400/axis
(=256·400≫8), em=1 deposits **1300/axis = 832·400≫8 exactly** —
passive gravitational mass = E_rest, force scales with the same
register the gate divides by, so a = slope for every composition.
The macroscopic drop (--arm=gdrop: bare/wound/equiM released on the
ramp) is qualitatively consistent — all three drift down-slope a few
cells in 150t with no resolved hierarchy — but not a precision WEP
probe: a pure-x gradient projects onto 8 of 13 pair axes, so the
knot sprays in a fan and single cells shed mass into massFlight.

**rad arm — the first real radiative mass defect (MIT/NIST sign):**
a single hot wound EVEN cell (odd cells skip the transport phase
entirely — moore26.c:1328) in a 16³ openbox: mass=256 + skeleton
96×6 + heat 2000, mutfric=64, vacrate=1. mutfric grinds
winding→heat 1:1, vac_floor mints heat→packets, ~a third of mints
survive the virgin-vacuum drip (~1/7/hop × ~7 hops) to export.
E_region 2690→1624 over 600t (exp[0]=744 nu escaped). **em=1:
wellmax peaks 3760 at t≈100 then decays monotonically to 2362 —
the well loses weight as the knot radiates. em=0: same radiation,
wellmax rises flat 256→1192 and never declines — mass-only gravity
is blind to the whole event.** The defect sign the crush window
couldn't produce is real once energy can actually leave. Design
note earned the hard way: wired antennas FAIL — committed rays
condense mass into an opaque pipe that conducts the knot's own
mass out (exp[1]) and thermalizes minted packets (exp[0]=0);
bare vacuum + a short hop count is the working radiator. And the
--track trace quantifies the skeleton lag: at skel=0 the carrier's
cellW hits 0 by t=15 — the skeleton is abandoned at the launch
site whole (boxW stays 576), not bled gradually; E_rest collapses
to mass on the first hops. At skel=3 cellW still reads 0 in flight
(the skeleton migrates a hop behind the mass) yet wound lands
x=42 ≡ equiM — the gate reads the skeleton where it lands, not
where it currently sits.

**membrane-casimir — 2D committed-membrane Casimir (qWavePress),
falsified-attribution pass:** scales fluxcasimir3's 1D wire (deg=2,
40 links — which gave discrete resonance windows on a flat barrier
shadow) up to the strain-membrane sheet: a 31×31 (m,n) block on
basis a=(1,1,0), b=(1,-1,0) at CZ=16, every interior cell deg=4.
Two kappa-damped pin lines at m=m1,m2 span the sheet width =
leaky-Dirichlet walls. Load cells are unpainted odd-sublattice mass
straddles at each wall cell's ±x face (the fluxcasimir3 plate
geometry tilted 45°) — committed cells can't hold a press deposit
(the conduit drains momentum within the tick), so the load cell
must sit off-conduit. Bath = white-noise fluxV on the perimeter.

First-pass result (--fixA=-8, open channel, rim drive) looked like
a clean L-law: inF_A 64.7→51.7 monotone over L=4..12, press_in
rising 9.8→21.9 with u_in/u_out 0.175→0.378. **The code audit
falsified it — it was open-end channel pumping, not 2D mode
counting:**

- **End-feed confound (the whole "law"):** the rim drive includes
  the n=±15 cells BETWEEN the walls — the cavity is an open channel
  whose two ends pump the interior through 2(L-1) driven cells,
  scaling with L. Two killswitches: --drive=m (drive only |m|=15
  columns) → press_in collapses to ≈-1 at every L, u_in/u_out
  ~0.06, and **inF_A goes FLAT: 71.2/71.0/71.9/71.8/71.8** — zero
  L-dependence. --box=1 (closed L×L box, n-walls at ±L/2) →
  press_in ≈ 0, u_in/u_out 0.055-0.062 at all L, inF_A 82.8→76.7
  (the residual ~8% slide is wall-B echo + probe-count variation).
- **Probe-drain absorption:** the kappa=0 "half-amplitude mirror"
  (inA 30.9→24.1) was the probe curtain itself — qWavePress
  debits fluxV into each touching massive probe and JS zeroes it.
  At wp=18 (8× weaker drain) kappa=0 reads u_in/u_out=0.725 ≈ the
  open-bath floor and inA=2.2 ≈ 0 — the probes go transparent and
  the "mirror" disappears. **wp=18 is the non-invasive gauge
  setting**; the damped-wall signal survives it (u=0.427,
  inA=11.5 at L=8).
- **tan≈+53 was rim-corner contact:** the probe lines reached
  n=±HM-1 where the end probes touch two driven rim cells
  diagonally — constructive on the b-component. Trimming probes to
  |n|≤HM-2 collapses tan to ~5-7 (and walls=0 gives 0 — the force
  is genuine, the offset was geometry).
- **Single-wall floor:** walls=1 (wA alone at -8): inA=39.4 —
  press_out 74.2 vs press_in 34.8 in its own shadow. The two-wall
  number decomposes as ~39 shadow floor + cavity excess decaying
  25.3→12.3 over L=4..12 — and that excess is itself the end-feed
  fill (it vanishes under --drive=m).

**The corrected 2D verdict:** the membrane gives the SAME flat
single-barrier radiation-pressure shadow as the 1D wire —
press_out 70-82, press_in ≈ 0 in a sealed cavity, net force =
exterior press, L-independent. No separation-dependent Casimir
force is resolved on the sheet. The 2D extension yields
*consistency* with 1D, not distinction: an L-law, if it exists on
this substrate, sits below the shadow floor or needs a
resonance-resolved probe (the open-channel interior fill under rim
drive is classical bath transport through the mouth, available as
a *channel conductance* measurement but not as Casimir force).

**volcasimir — the L-law was hiding in the OTHER half of the
stress tensor (volumetric bath + hard Dirichlet walls, pure JS):**
the shadow floor wasn't the end of the story — it was an artifact
of WHERE the bath lived and WHAT was read. Every prior Casimir
run rim-drove waves through leaky walls (interior always in
shadow) and read only the kinetic register fluxV^2 — which by
equipartition is L-blind. Here: a 64-link committed wire under
qVacPol=3, every non-wall cell kicked with independent white
fluxV noise each tick (volumetric bath, same in and out), walls
clamped hard (flux=fluxV=0 every tick — zero leakage, zero
shadow), and the strain half measured directly:
S = <flux^2> one link off each wall (at a Dirichlet wall,
(grad flux)^2 = flux^2 of the adjacent cell).

| L | i1 S_in/S_out | pred | i2 S_in/S_out | pred | K_in/out |
|---|------|------|------|------|------|
| 2  | 0.511 | 0.522 | 0.537 | 0.514 | 0.94/1.08 |
| 3  | 0.710 | 0.696 | 0.745 | 0.686 | 0.92/1.05 |
| 4  | 0.694 | 0.783 | 0.733 | 0.772 | 0.90/1.04 |
| 6  | 0.847 | 0.870 | 0.824 | 0.859 | 0.97/1.00 |
| 8  | 0.848→0.921† | 0.913 | 0.887→0.957† | 0.904 | 0.94→0.99 |
| 12 | 0.911 | 0.957 | 0.989 | 0.952 | 0.91/1.02 |
| 16 | 0.958→0.989† | 0.978 | 1.085→0.963† | 0.980 | 0.98→1.00 |

(† seed=1 → seed=2 replica; per-wall S_out varies ~10% between
exterior reference cavities, so per-wall ratios scatter ±0.05-0.08
while the L-trend is robust.)

- **The strain half carries a real 1/L law**: S_in/S_out climbs
  0.51→~0.98 over L=2→16, small-L points on (1-1/L)/(1-1/L_ext)
  to ~2%, within seed noise everywhere else (deficit ΔS ≈ 0.9-1.0/L
  + ~0.02 residual).
- **The kinetic half is exactly flat**: K_in/K_out = 0.86-1.12 at
  every L — fluxV^2 is blind by equipartition, precisely why
  qWavePress could never see the law. The L-dependence lives in
  (grad flux)^2 — the stress-tensor half qWavePress doesn't read.
- **No shadow possible**: hard clamps + volumetric bath → the
  1-wall control (L=8, walls=1) reads S_in/S_out = 1.033 vs its
  own 39/24-cavity prediction 1.017 — exact consistency, and
  K_in/out = 1.001.
- **This is the classical thermal (Lifshitz) law**, not the T=0
  quantum 1/L^2 — the bath is flat k_B T equipartition, not a
  blue hbar-omega/2 spectrum. The missing C machinery it specs:
  (a) heat-funded Langevin kicks into fluxV (the volumetric
  thermostat — damping lands on fluxV by detailed balance, or
  keep f>>6 on flux which already satisfies massless
  equipartition), and (b) qWavePress gaining the spatial-strain
  term (grad flux)^2 next to fluxV^2 — the half where the
  Casimir force actually lives.

**volcasimir --sheet=1 (2D): the deficit rescales to ~1/L².**
Same volumetric bath + hard line-walls on the 31×31 deg=4
committed sheet, walls at m=±L/2 spanning the transverse width,
probes averaged over 13 transverse cells:

| L | m1 S_in/S_out | m2 | 1−ratio | deficit×L² |
|---|------|------|------|------|
| 4  | 0.943 | 0.951 | 0.053 | 0.85 |
| 6  | 0.976 | 0.971 | 0.027 | 0.96 |
| 8  | 0.980 | 0.995 | 0.013 | 0.81 |
| 12 | 1.024 | 1.023 | −0.024 | — |
| 16 | 1.019 | 1.037 | −0.028 | — |

The deficit column is a clean constant: **ΔS/S_out ≈ 0.87/L²**
for L=4-8, then sinks under the ±0.02-0.03 per-segment
temperature noise floor at L≥12 (same scatter the 1D run showed
between exterior reference cavities). The 2D interior is
transverse-mode-stiffened — each q⊥≠0 mode adds mass to the
normal chain, which is exactly why the deficit is shallower than
the 1D line's 1/L and falls off faster. 1-wall control:
S_in/S_out = 1.027 ≈ 1, K_in/out ≈ 1.0-1.02 flat throughout.
Classical thermal Casimir: **F/A ~ T/L in 1D, ~T/L² in 2D** —
both now measured on the substrate.

**volcasimir --embath — the thermostat is now IN the engine:**
the two C changes the JS test spec'd are live (rev≥6052fa9):

1. `qEmBath` (moore26.c Phase 1d): every committed even cell
   carrying heat radiates a white kick ±qEmBath·(u-0.5) into
   fluxV[a] per tick, funded |k|>>7 from heat; the f>>6
   resistive bleed pays dl back INTO heat — dissipation returns
   to the bath, heat<->EM is a real thermostat loop. Kick
   amplitude is heat-independent (binary gate heat>0 — a
   reservoir-level, not temperature-scaled, bath).
2. `qWavePress` gained the strain half: per axis
   ta2 = (flux_ei - flux_si)²>>wp capped |g|>>2, debited 4·dbf
   from flux_ei alongside the fluxV² term. Unit-verified exact
   (_wpunit.mjs): painted F=1000,wp=12 → ev83Δ=976=4·244,
   flux 1000→24=F-4·dbf; +V=800 → ev83Δ=1600=4·(244+156),
   fluxV 800→176=V-4·dbt. The press now reads the full stress
   tensor — the half where mode counting lives.

Native-bath volcasimir (--embath=200 --heat=20000, same
geometry/walls, JS kicks off):

| L | S̄_in/S̄_out (wall-avg) | pred (1-1/L)/(1-1/L_ext) |
|---|------|------|
| 2  | 0.62 | 0.518 |
| 4  | 0.85 | 0.778 |
| 8  | 0.86 | 0.909 |
| 16 | 0.92 | 0.979 |

The law reproduces: S_in rises 18.0→32.7M tracking T(1-1/L)
with T≈33M (16,24,28,30M pred) — monotonic, saturating.
Per-wall ratios scatter ±15-20% (the engine's rand_site noise
is a fixed (site,tick) hash — each wall-adjacent cell carries
ONE noise stream, so 3000-tick averaging leaves ~±20%
single-cell error vs the JS bath's seedable streams; wall-avg
is the right summary). K_in/out still ≈1 modulo the same
scatter — equipartition blindness intact.

fluxcasimir3 --bath=200 --wp=15 (load-cell end-to-end,
side=out vs side=in straddles, wall A = left plate):

| L | inA out | inA in | net inward | F·L |
|---|------|------|------|------|
| 4  | 842.4 | -482.3 | +360.1 | 1440 |
| 8  | 849.6 | -648.4 | +201.2 | 1610 |
| 16 | 858.9 | -788.4 | +70.5  | 1128 |

**F·L ≈ 1390 ± 18% — constant: the net attractive force on the
wall scales ~T/L.** The exterior press inA is flat (842-859 —
exterior T is L-independent) while the interior back-pressure
(-482 -> -788, opposing sign = pushing the wall outward) grows
toward it exactly as 1-1/L. Wall B reads the same order at
L=4,8 (+770,+749) but its L=16 interior probe is contaminated
(sign-flipped FyB — single-cell probe scatter). Combined with
the strain-ratio law and the exact deposit, the chain closes:
**volumetric bath -> mode-counted strain -> (grad flux)^2
deposit -> F ~ T/L attractive force on the walls** — the
classical thermal Casimir force, native to the engine.

**Audit pass on qEmBath+qWavePress (rev>=next): three real bugs
fixed.** (a) The f>>6 heat payback was SIGNED — dl<0 on negative
field half-cycles subtracted from the uint16 reservoir, and
heat+|dl|<0 wrapped to ~65535 minting max-heat cells alongside
dead 0-heat cells (the real source of the earlier +-15-20%
per-wall scatter and the L=16 Wall-B glitch). Now |dl|, clamped.
(b) Kick had a -1.3/tick DC bias (u-128 offset + floor-shift)
and shared salt 60+ with qReflect/qWearDecay — now symmetric
(2u-255)*qEmBath*isqrt(heat)/65536 on salt 110+, exact zero
mean. (c) The strain deposit missed the wave stiffness
c^2=2^-vs — it was 8x overweight at vs=3 and drained ~40%/tick
of the conduit's flux next to the probe (the probe-as-sink
loading that pushed inA_in/inA_out to 0.573 at L=4). Now
>>(wp+vs_eff) with the same qVacPol->qPolProp->6 fallback, and
the debit cap moved to |flux_ei|>>2 so a loaded probe can't
sign-flip an empty conduit. _wpunit re-verified exact:
F=1000,wp=12,vs=6 -> ev83D=12=4*3, flux 1000->988; +V=800 ->
ev83D=648, fluxV 800->176.
**Upgrade: kick amplitude = isqrt(heat).** Kick VARIANCE ~heat,
so the reservoir level IS the local EM temperature — hot cells
radiate harder. Consequence measured by _heatprobe + the new
volcasimir heat readout: the bath now self-consistently carries
REAL temperature gradients — wall-adjacent cells dissipate less
(damped field -> less |dl| payback) so a ~2-3-cell boundary
layer runs cold, and a small cavity's whole interior sits below
exterior T: h_in/out = 0.70 (L=2) -> ~1.0 (L=16). L=2 still
lands S_in/S_out=0.52 on prediction; L=8-16 track the law on
the warm wall with the interior cooler than equipartition
assumes. Caveat: reservoir heat is a dissipation-balance
measure, not a field-variance-per-mode thermometer — the
T-normalized ratio Tn=(S/h)_in/(S/h)_out reads 0.74-1.03 vs
pred, so for the cleanest LAW measurement the flat-amp JS bath
remains the reference instrument; the native bath is now the
honest thermostat — F ~ T_local/L physics, gradients included.

**fluxcasimir3 --bath re-run under the fixes** (wp=17, cold
walls, endpoints clamped, 64x64x8): the apparatus reads honest
now — exterior press symmetric wall-to-wall (45/46, 37/35,
37/37 vs the inflated 842/1165 pre-fix split). But the net
force dropped ~20x with the c^2-corrected deposit weight and
sits at the single-cell SNR floor: net inward A=+17.6,-4.9,-7.8
/ B=+29.5,+17.0,+22.2 at L=4,8,16 — positive at wall B at all
L, no resolved 1/L decay. The earlier F·L~1390 was inflated by
the 8x-overweighted strain term + probe-sink loading — exactly
the confound the audit flagged. Corrected verdict: the strain
(field-level) 1/L law stands; the load-cell force at honest
deposit weighting is ~10-30 impulse/tick, the right order for
c^2*Delta_S>>wp, but below the L-law noise floor — resolving
F(L) needs hotter T or ensemble averaging over probe cells.

**Two residual confounds found + silenced (vac_rate packet wind
+ isothermal reservoir) — the native F~T/L LAW LANDS.** The
remaining +-10-30/tick scatter had an exact mechanical cause:
qVacRate=64 (default ON) boiled nu=255 packets off every
heat>128 cell — and packets ride the committed winding guide
THROUGH the JS flux-clamps (pin() zeroes flux/fluxV, not
packet[]). Packet flux-drag (imb>>1) then kicked PA/PB directly
— a packet wind right on top of the Casimir signal. The
boundary-layer cooling was likewise mechanical, not physics:
kick debit |k|>>7 evaluates to 0 at these amplitudes (kicks are
free), so heat equilibrates where |f|>>6 payback meets h>>7
drain — and |f|~G(x,x) is small near Dirichlet walls, so
boundary cells run cold by construction.
Fixes are harness-only (existing binary): _moore26_vac_rate_set(0)
+ re-pin heat=40000 on non-wall cells each tick (isothermal
reservoir, isqrt=200 -> max|k|~155) + wp=16 (strain shift 19,
~2x deposit over wp=17's truncation floor).

**Result — the cleanest native run yet:**

| L | inA out | inB out | inA in | inB in | net A | net B |
|---|------|------|------|------|------|------|
| 4  | 55.32 | 66.34 | -27.29 | -25.67 | +28.0 | +40.7 |
| 8  | 55.32 | 64.39 | -41.84 | -37.38 | +13.5 | +27.0 |
| 16 | 55.32 | 54.64 | -57.78 | -53.72 | -2.5  | +0.9  |

- **inA_out bit-identical across L: 55.32 x3** — the falsifier
  fired exactly: with packets silenced, wall A's exterior press
  is provably L-independent (same cells, same qTick stream).
- **Interior reads symmetric** (-27.3/-25.7 at L=4 vs the old
  -27.5/-16.8 split) and grow toward exterior press as the
  interior fills (u_in/out 0.44 -> 0.74).
- **The force decays FASTER than 1/L and crosses zero ~L~Lext**
  — the two-sided cavity law F ~ T(1/L - 1/Lext): the exterior
  segments are bounded reference cavities, so exterior press is
  itself suppressed (1-1/Lext). Wall A (Lext=12): at L=16 the
  interior is WIDER (less confined) than the exterior, so
  interior press exceeds exterior press (1/16 - 1/12 < 0) ->
  predicted sign-flip to slightly repulsive -> measured -2.46.
  Wall B (Lext=11 at L=16: wire[29..38] between walls 28,39) ->
  ~0, measured +0.9. The zero-crossing is a sharper signature
  than any power-law fit — and it landed on schedule.
- **Residual apparatus note (mutual plate drain):** in side=in
  BOTH plates sit inside the cavity debiting wire[I1+1] and
  wire[i2-1] every tick — 2 of 3 interior cells at L=4 (67%),
  2 of 7 at L=8 — so the plates sit inside each other's
  ~11-22-link drain halo at small L, cooling the interior
  (u_in/u_out = 0.44, not the equipartition-flat ~1.0) and
  inflating the small-L inward reads above pure mode counting.
  This STRENGTHENS the L=16 flip: plates 14 links apart are
  outside each other's halo, and drain alone would bias
  net A > 0 — repulsive anyway means genuine mode counting won.
- **pb=0 single-plate control (Wall A only):** removing PB
  raised u_in/u_out to 0.556/0.672/0.842 and STRENGTHENED the
  interior reads (-37.1,-49.8,-64.9): net A = +18.3,+5.5,-9.6.
  The L=4 mutual-drain inflation was real (+28.0 -> +18.3), the
  repulsive flip grew (-2.5 -> -9.6), and the zero-crossing
  lands at L ~= Lext = 12 exactly. (u_in/u_out < 1 is also
  partially physical: the bounded interior lacks the
  exterior's low-omega v^2 enhancement.) Irreducible
  remainder: PA debits its own probe cell every tick —
  self-loading inherent to the straddle gauge.

**qEmBath v2 — Langevin drag on fluxV: the self-sustaining
isothermal thermostat.** The one remaining crutch (JS heat
re-pin) had a root cause, and the C fix kills it: under qEmBath
the 1/64 drain moved from flux to fluxV — v -= v>>6, |debit|
paid to heat. Damping the VELOCITY leaves the massless k->0
modes alive, so <v^2>=T is uniform at every site by
equipartition regardless of cavity geometry — the G(x,x)
boundary-layer cooling is gone at the root, not pinned away.
(flux itself gets NO resistive bleed under embath: undamped
position + damped velocity = the Langevin wave equation;
bounded segments have no k=0 mode to wander.) Self-sustaining
test — volcasimir --embath=200 --heat=40000 --isotherm=0, heat
seeded ONCE at init, never re-pinned: the reservoir stays alive
on every cell (heat ~240-1900 after 3500t — a self-consistent
low-T fixed point: payback 3*E|v|/64 vs drain h/128 ->
h_eq ~ 6*E|v|), and h_in/out = ~1.00 at every L>=4. Raw
S_in/S_out now reads the law DIRECTLY, no T-normalization:
0.789/0.795 at L=4 (pred 0.78/0.77), 0.846/0.812 at L=6 (pred
0.87/0.86), 0.971/1.011 at L=8 (pred 0.91/0.90), 0.959/0.988 at
L=12 (pred 0.96/0.95), 1.010/1.142 at L=16 (pred 0.98/0.98).
At L<=3 the 1-2-cell interior genuinely equilibrates colder
(h_in/out=0.79-0.87 — the whole cavity IS boundary layer) and
Tn still lands on prediction (0.53/0.53 vs 0.52/0.51). Two
honest residues: (a) reservoirs have no conduction channel, so
stratification persists — the right-exterior band runs hot and
the single-cell i2 probe reads it (S=1.14, h=1.12 at L=16) — a
real two-phase atmosphere, not a bug; (b) the self-set T is low
(~240 vs the 40000 seed), so the signal sits deeper in the
noise floor.
**fluxcasimir3 --bath --isotherm=0 (fully self-sustaining
load cell):**

| L | inA out | inB out | inA in | inB in | net A | net B |
|---|------|------|------|------|------|------|
| 4  | 23.32 | 31.40 | -14.54 | -12.94 | +8.8 | +18.5 |
| 8  | 23.32 | 24.72 | -20.76 | -23.04 | +2.6 | +1.7 |
| 16 | 23.32 | 25.46 | -20.66 | -18.84 | +2.7 | +6.6 |

inA_out bit-identical AGAIN (23.32 x3 — the self-sustaining
exterior is still provably L-independent); inB_out correctly
varies (its exterior segment shrinks with L). The force stays
weakly ATTRACTIVE at all L — the repulsive flip is gone — and
the reason is physical, not apparatus: the interior press
saturates (-20.8,-20.7 at L=8,16) instead of growing toward
the exterior press, because the cavity's self-set T plateaus
below exterior T (back-computed T_in/T_ext ~ 0.76/0.93/0.87,
tracking u_in/u_out = 0.58/0.91/0.71). ATTRIBUTION CAVEAT:
the interior cooling is not purely spontaneous stratification —
side=in puts PA/PB inside the cavity where qWavePress debits
fluxV+flux into momentum that JS zeroes post-tick: an
unreturned energy sink that cools the interior below its
self-set T (volcasimir --isotherm=0, which has NO plates,
self-thermalized to h_in/out ~ 1.00). A pb=0 or wp=18 control
under --isotherm=0 would split probe-drain from genuine
stratification; both push the same direction. The
zero-crossing F~T(1/L-1/Lext) is therefore an
ISOTHERMAL-reservoir result: only a uniformly pinned T lets
the interior back-pressure fill to bulk and overtake at
L>Lext. A self-thermostated cavity stratifies — and
stratification pushes the repulsive regime out past the
measured range.
**Heat conduction added (qEmBath):** committed reservoirs now
relax heat toward committed edge-neighbors at hlap>>4 — the
two-phase islands diffuse away (heatprobe: smooth gradient,
hot band spreads ~25 links instead of piling; wall cells
thermalize but their kicks die in the JS flux-clamps).

**fluxcasimir2d — the 2D native load cell:** plate STRIPS
(13 odd-parity mass cells at n in [-6,6], each at sheet_cell
(m,n)+(1,0,0) straddling the m->m+1 conduit) on the
volcasimir --sheet=1 geometry under qEmBath + isothermal
heat=40000 + wp=16 + vac_rate=0. Strip-averaging kills the
single-cell probe noise that plagued the 1D wall-B reads —
A and B agree at every L:

| L | inA out | inA in | net A | inB out | inB in | net B |
|---|------|------|------|------|------|------|
| 4  | 65.43 | -37.88 | +27.5 | 65.75 | -37.99 | +27.8 |
| 8  | 65.10 | -53.72 | +11.4 | 65.40 | -54.01 | +11.4 |
| 16 | 60.72 | -63.09 | -2.4  | 61.76 | -63.60 | -1.8  |

Interior back-pressure grows through the exterior press and
crosses it at L=16 — repulsive again, and here REQUIRED:
at L=16 the strip interior is 15 cells wide vs a ~7-cell
exterior segment (m2=8 to rim 15), so the interior is the
less-confined side. Same two-sided cavity law as the 1D wire
— the sheet's transverse averaging just makes it symmetric.
(The L=4 net reads +27.5 vs 65.4 raw — a ~42% deficit vs
volcasimir --sheet=1's ~5%/L^2 pure-strain deficit: the same
mutual plate-drain halo as the 1D side=in probes. Residual
strip drain works AGAINST the negative flip, which makes the
L=16 repulsive crossing stronger evidence for genuine 2D
mode-counting, not weaker.)

## The form-factor chase (targets A.15) — the elastic channel is EMPTY

Targets contract: sigma(b) curve -> Fourier map -> F(q^2)
diffraction minima. What the apparatus actually measures:

- **Elastic dσ/dΩ = 0 at every nu — re-verified after a real
  detector bug was found and fixed.** The first channel map had
  a blind spot: reflect=255 mirrors declined offers onto ch7
  (180deg backscatter, dx=-1 — moore26.c REFLECT runs BEFORE the
  DECLINED->deflect block), while the exit tag required
  bx>TX+1 — every dx<=0 channel (ch7/9/11/13 backward, ch14-17
  dx=0) was dropped, so genuine backscatter would have filed as
  'absorbed'. Fixed harness: proximity-tracked probe tag
  (nearest in-window packet to last position — also immune to
  the object's own line photons at nu~34) + scatCh = first
  non-beam channel ridden after contact, ungated on x.
  Re-measured on the dressed object, nu=34 AND nu=96, BOTH
  decline policies (reflect=255 mirror arm, reflect=0
  freest-deflect arm), 16 shots/b over b=0..5.66:
  **scat=0 at every b, all 11 non-forward bins empty in all
  four arms** — survivors exit 0deg (ch6) or interact
  absorptively (armed=7/16 at b=0 nu=34 confirms contact
  events register). The null is genuine across all 12
  channels, not a detector artifact. The
  committed cloud is a WAVEGUIDE: the probe rides its own
  channel's conduit straight through the object. Same null on a
  committed tube line and on a packet beam (ffbeam: ev30=0 at
  192 packet-quanta — the tube causes no congestion-diverts
  either). The substrate's quanta are BALLISTIC, not wave-
  diffractive: they carry phase (op = nu*age mod 256 — a real
  lambda = 256/nu hops) but the phase gates ARMING (incip merge
  gate), it is not a propagating amplitude. Interference in
  this engine lives in the mode sector (fringes.mjs two-path
  merge fringes), not in ballistic scattering.
- **sigma(b) is vacuum-dominated.** Blank run: ~50-65% of
  probes die to corridor drip mid-flight at EVERY b (P_past
  ~0.4 flat) — vs that floor the object's interaction
  (absorbed+armed) resolves no disk edge at n=16-24. The
  object is nearly transparent OFF its line and only mildly
  interacting on it.
- **_rho.mjs census of the xsec object:** 4 committed cells
  (1 + 3 recruits), mass 1220, rms ~1.4 links — this object
  has no halo (the r~6-13 cloud needs the DRIVEN dressing
  conditions). F(q) from the committed density: first zero at
  q ~ 2.7 — the core is too small to diffract at accessible q.
- **Dressed-cloud arm — the capture disk RESOLVES:** dressing
  the core (hot core + vac mint + catch_gate, 400t) + a 1-hop
  launch corridor (srcx=9, kills most of the drip floor):
  P_int(b) = 1 - P_past(obj)/P_past(vac) reads
  0.57 (b=0), ~0.15 (b=1.4), ~0.15 (b>=2.8, noise) — a disk
  edge at R_cap ~ 1.4 links. AND the consistency check lands:
  _rho's committed-density F(q) first zero at q~2.7 — with
  the correct 3D transform constants (NOT the 2D disk's
  J1 zero 3.83): a uniform sphere's first zero sits at
  qR=4.493 -> R_F ~ 1.7, a thin shell's at qR=pi ->
  R_F ~ 1.2 — both BRACKET R_cap ~ 1.4 (the census is a
  4-cell core, between the two shape limits). The
  form-factor radius and the capture-disk radius AGREE,
  which is the same radius consistency nature uses
  (F slope <-> capture radius). The incip mode cloud does
  NOT extend the disk — arming happens at the committed
  core, not the halo.
- **Verdict for targets A.15:** the diffraction-minima arm is
  measured-NULL (no elastic channel to carry the rings), but
  the form-factor CONTRACT is closed by the radius
  consistency: sigma(b) disk edge R_cap ~ 1.4 sits inside
  R_F's shape bracket ~1.2-1.7 from the density profile's
  Fourier transform, both on the bare wound object. Scale note: the probe's wavelength is
  lambda = 256/nu hops (op = nu*age mod 256), so at nu=34 the
  probe wavelength ~7.5 hops ~ 5x the core — the object IS
  deep sub-wavelength at the working nu; real diffraction
  would need nu ~ 100-200 (lambda ~ 1-2.5 hops) against a
  dressed r~4 object — reserved if the elastic channel ever
  turns on.

## dedx — stopping power is a lane-wear cost, not a material interaction (dedx.mjs, targets D.51)

Single-probe nu-tracking on a ch6 corridor (`y-x=c`, z=16), 8
parallel corridors (independent rand_site sequences), nu0=96:

| medium | dE/dx (nu/link) | lone-quantum kill/hop |
|---|---|---|
| virgin vacuum | **-1.000 deterministic** (8/8 corridors) | ~1/7 (44 hops, ~6 deaths) |
| committed conduit (winding=64) | **0.000** — toll-free, 15+ hops | ~1/32 |
| mass slab (mass=200, unpaved ch6) | **-1.000 — identical to vacuum** | identical kill sites |
| mass slab ON paved lane | **0.000 in-structure** | same |

Mechanism (moore26.c flight): the per-hop wear toll decrements
the nu-pool by 1 to write +1 winding — a lone quantum loses
exactly 1 nu/hop on unworn lanes (the paving/redshift cost), and
`winding >= qWornGate(16)` exempts it entirely (required for
exact-nu mode purity). The drip is a packet-count tax:
`rand&7==0` virgin (~1/8), `rand&31` on winding>=64 (~1/32),
exempt on rails. The mass register is never consulted — bare
material exerts zero dE/dx. c=10 probe even wrapped the torus
and re-surfed the wire toll-free on re-entry.

**Swarm arm (v=64 quanta/packet) — the lone-vs-swarm split:**
the mass-independence above is exact ONLY in the single-quantum
regime. The proportional density tax is
`decay = (v*live)>>8` quanta/hop (live = opaque-neighbor count
of the flight node, mass+heat+winding+packets all count —
moore26.c node_opaque). At v=1 it truncates identically to 0
(live <= 26 < 256) — a lone quantum is opacity-BLIND by
construction. At v=64 the same mass=200 slab bites hard:

| medium (v=64) | dE/dx (nu/link) | count attrition (v/link) |
|---|---|---|
| virgin vacuum | -1.000 (toll: pool-1 then n2=floor((v*nu-1)/v)=nu-1 for ALL v quanta; the v-1 remainder dumps to heat via ev52 — unpaved hops strip v energy units/hop, v x MORE dissipative not amortized) | ~-0.24 (drip+trail) |
| mass slab, unpaved lane | -1.000 | **-2.0 .. -2.5** (~10x vacuum; exit-v ~31-47/64) |
| mass slab, paved lane (w=64) | **0.000** | ~0 .. -0.6 (waveguide halvings /4) |

So dense matter DOES attenuate swarms — proportionally to local
opacity — while the SAME slab is transparent to a lone quantum.
The paving toll is material-independent in BOTH regimes (its
floor-division still charges nu-1/hop to a v=64 packet).

**Verdict (D.51):** the substrate's stopping power splits by
channel. The nu-loss channel (spectral redshift) is the cost
of *writing the path record* — an inversion of Bethe-Bloch
where the medium's history, not its material, sets energy
loss: -1/hop on virgin lanes, 0 on worn ones, independent of
mass at every v. The count-loss channel (particle attrition)
is conventional: proportional to swarm size x local opacity,
and it is the ONLY channel where mass registers — invisible
to a lone quantum (v*live < 256 truncates to 0), ~-2.5/hop
to a swarm in dense mass. A worn lane is a zero-loss
waveguide in BOTH channels — radiation through committed
structure is cheaper than through vacuum, at any beam
intensity.

## linescheme — multi-line level scheme + cascade coincidences on ONE object (linescheme.mjs, targets B.26)

The rung cascade (moore26.c, qModeLedger && qRungShift): an off-shell
standing incip mode drops nu -> nu - line2 per event and radiates
line2 photons isotropically, with a PER-CHANNEL line
    line2(c) = (mass + (winding[c]>>2)) >> 2.
One cell hosting incip modes on channels of different windings is an
object with several level ladders -> a genuine multi-line spectrum.
(The populations are SEEDED directly onto incipNu via nodeOff writes —
this is a de-excitation/level-scheme test of the cascade mechanics,
not a beam-excitation experiment: no incoming high-nu photon pumps
the rungs.)

READOUT: emitted nu = the per-tick incipNu drop on each channel —
immune to photon merging (same-tick born photons coalesce on shared
edge channels into a count-weighted mean). The alternative birth
census (source-cell packet registers) confirmed: photons born at
line2, then smeared by the -1/hop paving toll into a continuous
redshift tail in the r>=2 census — in-flight spectroscopy reads
lines+tails, register tracking reads pure lines.

Measured (mass=160, dead-band-safe winding sums):
- 3 ladders w=64,192,320 -> pred lines 44,52,60 -> emitted
  43-44, 51, 58 (drift +1..2 as mass settled 160->~168).
- 6 ladders w=48..368 -> emitted cluster 43..63 tracking each
  ladder's live line2 as the over-band winding condensed
  (loop_w 2496 > 8*mass -> line chirp is REAL: the level ladder
  itself breathes while decaying).
- COINCIDENCES: t=1 three-photon event {ch6@43 + ch8@51 + ch10@58}
  (one photon per ladder, same tick); 6-ladder run: 6 coincident
  ticks, up to 4 simultaneous distinct lines (t=1: 44+49+53+63).

**Verdict (B.26):** closed. The substrate's level scheme is the
committed-winding ladder: each bonded channel is one rung series,
off-shell modes cascade down rung-by-rung emitting the line each
step (nu-mode descent verified exactly: 240->196->...->24 in
line2-steps), and multi-rung coincidences = simultaneous photons
at the several ladders' lines. Structure->spectrum map confirmed
again, now for a multi-level single object.

## dσ/dΩ b-differential channel map — the elastic differential is a pure forward delta (xsec.mjs --scan=b)

Exit-channel (scattering-angle) histogram per impact parameter on
the dressed wound object (dress=400). TWO generations of the
measurement, because a real detector bug was found between them:

- **Pre-fix run** (nu=17/34/96 x b=0..5.66, n=16): every survivor
  on ch6 (0deg), zero counts in 60/90/120/180 bins.
- **Detector bug disclosed + fixed:** the exit tag gated on
  bx>TX+1 while reflect=255 mirrored declined offers onto ch7
  (180deg, dx=-1 — moore26.c REFLECT runs BEFORE the
  DECLINED->deflect block). Every dx<=0 channel was invisible;
  real backscatter would have filed as 'absorbed'. Fixed:
  proximity-tracked probe + scatCh = first non-beam channel
  post-contact, ungated on x.
- **Re-measured** (nu=34 AND nu=96, reflect in {255,0}, n=16,
  b=0..5.66): scat=0 at every b in ALL FOUR arms — the null is
  genuine across all 12 channels, not a detector artifact.
- **Positive control (--misnu):** a standing incip mode seeded
  on the target's ch6 at incipNu=50; probe nu=34 -> mode-purity
  decline -> REFLECT -> ch7: **180deg=2/16 detected** (rate set
  by the ~1/lvl catch-gate engagement + corridor drip — the
  engine scattered, the detector saw it). Matched arm
  (incipNu=34=probe): 0deg=14/16, 180=0 — same-nu probes STACK
  on the mode (boson-like sharing) and transmit. The instrument
  is now proven in both directions.

**Exact scope of the null:** dσ/dΩ(theta>0) == 0 holds for LONE
probes hitting an UNCROWDED (armed<cap=13), empty-channel or
same-nu target with qLens=0 — i.e., an unpumped composite. The
engine DOES have elastic channels, none of which engage here:
ch7 backscatter off a mismatched standing mode (mode purity,
the positive control), ev30 freest-channel deflection off a
saturated armed>=cap cell (needs sustained pumping — the dressed
incip cloud expires past incip_ttl=120 mid-scan), and qLens
well-gradient bending (untested arm, flag exists: --lens).

**Verdict (elastic dσ/dΩ):** measured-NULL within scope.
Consistent with the A.15 finding: packets are ballistic quanta
surfing committed conduits, not diffracting waves — the elastic
channels that exist are contact-transaction channels (mode
mismatch, saturation), not a propagating amplitude. Scattering
in this substrate is channel-transport (absorption/arming/
merge-gate/mode-purity bounce), not angular deflection.

## unified-audit — the single-preset collision map (unified-audit.mjs)

The campaign's "good" flags were each proven in ISOLATION. This
audit asks whether they coexist: one unified preset —

    qEnergyMass=1, qSkeletonShift=3, qVacPol=3, qEmBath=200,
    qWavePress=16, qFrameGate=1, qModeLedger=1, qRungShift=1,
    qCatchRecoil=1, qRestDecay=4, qMomentum=255, qReflect=255,
    incip_ttl=200,  + qVacRate as an explicit axis (0 vs 64)

— applied AFTER each scenario's own setup (harness setters would
mask it otherwise), in a fresh process per run so no q* state
leaks, against a --preset=0 baseline in the SAME code path.
Eight mini-scenarios reproduce the flagship measurements:

### Collision matrix

| scenario       | baseline (no preset)         | preset, vac_rate=0              | preset, vac_rate=64             | verdict |
|----------------|------------------------------|----------------------------------|----------------------------------|---------|
| dedx wire      | in-struct slope 0.000 nu/link | 0.000 (identical)                | 0.000 (identical)                | PASS — immune |
| linescheme     | lines 43/44/51/58, coinc=3    | bit-identical                    | bit-identical                    | PASS — immune |
| xsec (b=0)     | 0deg=5 120=1 gone=2 armed=0/8 | 0deg=4 120=1 gone=3 armed=3/8    | same as vac_rate=0               | WEAK — qMomentum confirm-stall (bisected; 120=1 is a settle artifact) |
| sheet (frame-rw A) | P1 f7 armed, P2 f6 declined (ev50+1,ev52+8,h+8) | bit-identical, 0 packets near absorber | —      | PASS — frame-gate decline is REFLECT-proof |
| cavity L=4     | i1 .651 i2 .708 (pred .82/.80)| bit-identical                    | i1 .717 i2 .563, S_out -30%      | COLLIDE at vr=64 only — off-wire EM stubs (148 cells censused) |
| plate PA       | 30000 held, press-dep 0.0     | 30000->15736->8256->4334->2276, press 27.8/tick | same decay, press 27.4 | COLLIDE — fixture eaten |
| anchor         | 500 held                      | 500->266->143->79->45            | (same — no heat)                 | COLLIDE — fixture eaten |
| conveyor       | carrier to (0,1,16) m=46, tag 32/32 | identical                  | identical                        | PASS — immune |

### Only two mechanisms do all the damage

**1. qRestDecay eats every static bare-mass fixture — at exactly
mass>>4 per tick.** Anchor 500->266->143->79->45 and plate
30000->15736->8256->4334->2276 both track (15/16)^t10 exactly —
a pure exponential drain of bare odd mass with p~0 and
winding<commitMin. Under the unified universe, every p=0 fixture
in the existing apparatus dies on tick ~1: gravity anchors
(mass-audit), Casimir load cells (fluxcasimir3's PA/PB — the
mass_get!==PMASS hop-abort trips immediately), calibration
masses. The flag that was built to self-clean desc corridors
deletes the scaffolding of the entire measurement program.

**2. qVacRate mutates the EM medium's TOPOLOGY — not its heat.**
At vr=64 on the heat-pinned cavity wire: S_out drops 30%
(3.21M->2.26M) and the suppression skews ASYMMETRICALLY —
i1 0.651->0.717, i2 0.708->0.563. The first-pass explanation
("two thermostats drain the same heat register") is WRONG —
the harness re-pins heat=20000 every tick, so a boiled
nu=255 packet's <0.02% heat debit cannot matter. The real
mechanism, verified in code AND censused empirically: each
boiled nu=255 packet is minted on a random edge — 10/12 step
OFF the wire — and when caught on a bare cell,
nu=255 > qConfirmCap=160 routes internally (moore26.c ~4987):
~240 winding lands on BOTH members of a pair, paving the bare
cell past commitMin=32. Those cells become random EM-conducting
side-branches (deg>2) draining flux/fluxV sideways into dead-end
stubs. Census: **148 committed off-wire cells after 800t at
vr=64, 0 at vr=0.** The overload that makes winding
simultaneously "matter structure" and "the only wave medium" is
the actual Seam-A fault — thermal radiation literally rewrites
the geometry the waves propagate on.

### Three sharper observations

- **The wave sector is hermetic.** Cavity under the full preset
  is BIT-IDENTICAL to baseline: 10 of 13 preset dials
  (restDecay, skeletonShift, momentum, modeLedger, rungShift,
  reflect, catchRecoil, frameGate, incipTTL, energyMass) cannot
  touch a fluxV wave on committed winding at all — and the
  wave world can ONLY be reached through `winding` writes
  (the vr=64 stub census above): packet/mass machinery never
  speaks to flux/fluxV except by mutating the medium's
  topology. That is Seam A measured, not asserted.

- **The vacPol false-pass confirmed live.** Plate baseline
  press-dep=0.0 — qWavePress was silently OFF because vac_pol=0
  (the embath/press block sits inside if(qVacPol||qPolProp)).
  The preset's vac_pol=3 is what switched the load cell ON —
  and qRestDecay simultaneously eats the plate. The flags that
  enable the sensor destroy the fixture: under the unified
  universe you cannot hold a bare plate still long enough to
  read it.

- **armed attribution corrected by bisection (not incip_ttl —
  qMomentum).** The original draft blamed incip_ttl=200 for xsec
  arming 0/8->3/8 — wrong on its face (TTL can't act inside a
  16-tick flight). Bisect: --drop=momentum restores armed=0/8;
  --drop=incip_ttl still shows 2/8. The driver is qMomentum=255's
  boundary-selective confirm: offers inside committed cells stall
  confirming and stand as armed. (The 120deg=1 counts in the
  short-settle arms are an artifact — settle=10 leaves tv>512 so
  the target spontaneously emits geo_gap~40 photons inside the
  [20.4,54.4] tracking window; settle=400 gives 0deg=8, 120=0,
  gone=0 — the "scatter" was target emission, not deflection.)

### What is immune (and why)

Everything on committed EVEN-sublattice structure survives all
13 dials + both vac_rate arms: the wire waveguide (dedx slope
0.000 — restDecay/skeletonShift are odd-only, momentum confirm
doesn't touch riding packets, mode ledger has no packet
conflicts), the level scheme (linescheme bit-identical — the
cascade's heat stays below vacFloor so vr=64 boils nothing),
and the desc conveyor (carrier mass 60->46 is qRecoilLaw=4
funded hop-wear — 14 hops x -1/hop, identical in every arm —
and the tag rides intact 32/32; the carrier also survives
qRestDecay=4 because its stalled momentum[3]=-500 stays
nonzero — parked WITHOUT momentum is what restDecay eats).

**sheet (frame-rw Arm A) added to the suite:** the conjugate-
sheet decline is REFLECT-PROOF — under the full preset
(qReflect=255, qModeLedger=1, qMergeGate=32 live): P1 frame=7
armed, P2 frame=6 declined, ev50+1 ev52+8 heat+8, bit-identical
to baseline, ZERO packets left near the absorber. REFLECT can't
mirror this decline because the frame gate consumes the packet
directly to heat at arbitration — REFLECT only lives inside the
congestion/merge-decline paths (~4125/~4228), which the aligned
(equal-op) merge gate never reaches. The sheet sector survives
the preset intact.

### Architectural read

The collisions are not uniform — they cluster exactly on the
predicted seams. Seam A (three carriers sharing one NodeState):
the wave world and the packet/mass world never exchange
quantities directly — they only collide through `winding`,
which is overloaded as BOTH the structural record AND the
wave-conductivity medium (every thermal packet is a potential
topology write). Seam B (fixture vs dynamics): static bare
mass — the apparatus itself — is what the housekeeping dials
eat. A unified universe needs (a) a wave medium that does not
depend on `winding >= commitMin` (live-vacuum substrate where
structure acts as boundary/defect, not the sole conductor),
and (b) fixture immunity — restDecay gating on payload
(desc-bearing parked records die; bare apparatus lives).

## Seam B landed — desc-gated restDecay + native oddFrame->desc[32] path holonomy (path-bell.mjs)

The unified audit spec'd two fixes; this pass builds and verifies
both in one wasm (rev unchanged — same commit):

### qRestDecay gated on desc payload (the fixture fix)

`moore26.c`: the rest-decay branch now requires a nonzero desc[32]
payload before draining a parked odd cell — parked descriptor
records evaporate; bare mass fixtures are exempt. `DESC_WIPE` moved
to fire only at full drain (mass->0), not per drain-tick (the old
per-tick wipe erased a desc while its mass record still lived).

Verification (unified-audit, full 13-dial preset):
- `plate`: mass 30000->30000->30000->30000 held (was decaying to
  2276), press-dep 27.8/tick — the vac_pol=3 load cell now reads
  against an intact fixture. COLLIDE -> PASS.
- `anchor`: 500 held (was 500->266->143->79->45). COLLIDE -> PASS.
- `conveyor`: desc tag INTACT 32/32 (unchanged — parked carrier
  kept alive by stalled momentum[3]=-500 as before).
- Control `desc-age --arm=native --epochs=3 --trials=4`:
  liveTags=0 — parked desc records still self-clean under the
  gate. The gate splits exactly on payload, not on decay.

### M26ROT + moore26_desc_apply_frame — the native holonomy vertex

`build_frames()` now computes `M26ROT[48][3]`: per-2O-element
signed Pauli conjugation (extract the rotation part of each
quaternion; `sgn*(best+1)` per axis). `oddFrame` accumulates
`M26GAUGE[ch-6]` per complete edge-channel handoff (ch 6-17);
`moore26_desc_apply_frame(x,y,z)` consumes it: the descriptor's
{Z,X} term blocks transform as an operator pair —
newZ = sgn(R(Z))*old[src], newX = sgn(R(X))*old[src]. Elements
whose rotation maps Z or X onto +/-Y return -1 and leave the
record untouched (the {Z,X}-closed format has no Y block — the
xz-plane edges ch10-13 are the only single-hop paths that stay
inside the subspace). oddFrame resets to +e on apply: the
holonomy is CONSUMED into the descriptor, not re-applied.

### path-bell — the setting is the walked path, S = 2.8281

`script/cascade/path-bell.mjs`: Bell carriers carry desc[32]
descriptors; the measurement setting is the geometric path each
carrier walks on the FCC lattice — no authored angle at the bench
(Bob's +45 anchor is authored ONCE at mint as state prep; the
path supplies only the rotation between B0 and B1):

| arm | path | oddFrame at bench | conjugation | observable |
|---|---|---|---|---|
| A0 | 2 x ch7 straight | -e (elem 1) | identity | Z (0 deg) |
| A1 | 1 x ch10 xz-edge | g10 (elem 40) | Z->+X | X (90 deg) |
| B0 | 2 x ch6 straight | -e (elem 1) | identity | (Z+X)/sqrt2 (+45) |
| B1 | 1 x ch12 xz-edge | g12 (elem 41) | Z->-X | (Z-X)/sqrt2 (-45) |

12 trials/setting: E(A0,B0)=+0.7070, E(A0,B1)=+0.7070,
E(A1,B0)=+0.7070, E(A1,B1)=-0.7070 ->
**S = 2.8281** (2sqrt2 truncated to the Q2.8 amplitude floor —
identical to the desc-bell Tsirelson floor, but the settings now
come from accumulated lattice holonomy instead of bench RY2).
Three birth-tag collisions excluded per desc-bell convention.

Spec-literal control (`--arm=b1k`): Bob's originally-spec'd 2-hop
xy-detour [ch6,ch8] gives g6g8 = -k -> conjugation Z->+Z, X->-X —
which PRESERVES the +45 anchor's Z-block under block-conjugation,
i.e. a B0-equivalent arm: E(A0,B1K)=+0.7070, E(A1,B1K)=+0.7070,
S=1.4141. The -45 setting needs R(Z)=-X — an xz-plane edge
(ch12/13), not an xy detour. The mechanism is right; the channel
assignment needed the correction.

Harness notes: carriers on adjacent cells merge into one lump and
drift into each other (benches were separated onto different
z-planes); bench detectors stage on fixed meeting lanes far from
parked mass (a stage edge-adjacent to a bench carrier re-merges
and never flies).

### qVacWave — the live-vacuum inversion (Seam A)

`qVacWave` (moore26_vac_wave_set, clamps 0..65535) inverts the
medium assumption: `flux`/`fluxV` conduct on EVERY in-bounds
lattice cell regardless of committed winding. N>0 doubles as the
Dirichlet mass threshold — `o->mass >= qVacWave` clamps
`flux=fluxV=0` and skips the update (Dirichlet mirror + qEmBath/
hlap insulation in one `continue`); committed-winding massless
cells get `vsl=vs+1` (n=sqrt2 lossless refraction). `node_live`
counts flux content as live only under the dial (protects
legacy bit-identity at 0 — verified: unified-audit cavity
vr=0 identical to HEAD binary at BOTH --t=40 (i1 .436/i2 1.020
= the 28-post-settle-tick transient) and --t=1500 (i1 .651/i2
.708 = the catalog baseline exactly). Conduit gate
opens qWavePress/qMagInd/write-side on `mn>=qCommitMin || qVacWave`;
qWavePress additionally requires `o->mass` under the dial
(vacuum cells must not debit press or bank ghost momentum).
deg counts <=12 in-bounds edge neighbors, vs floored at 3
(FCC lambda_max=16 CFL).

Occupancy ladder (threshold = dial value): pair-produced dust
mass=15 < plate even cells mass=24 < even-launch ceiling 32.
`qVacWave=16` makes dust + recoil chips transparent while
plates stay watertight mirrors.

### freecavity — the zero-clamp free-space Casimir measurement

`script/cascade/freecavity.mjs`: 32x16x8 box, full-cross-section
mass plates (even cells mass=24 Dirichlet, odd cells mass=30000
load cells reading fx=Sum momentum[e=3..8] via XPRJ), isothermal
bath 255/60000, --boxwalls Dirichlet x-ends. Single-run
differential readout: netfx = fxA - fxB cancels the common-mode
field tilt — mandatory, because the live medium carries a
slowly-wandering spatial tilt (~+-300/tick) that reverses sign
by epoch; any single-plate read inherits it (the earlier -320
"bias" was transient tilt, not engine asymmetry — per-face
unit test showed +43/-43 exact cancellation).

**Confound 1 — wp plate-drain masquerade.** At wp=14,
K_in/K_out = 0.437/0.606/0.711 for L=3/5/7 matched sink-cooling
(L-1)/(L-1+2.6) to three digits and netfx*L stayed const (~1/L
costume). wp=18 still drained (K~0.66, predicted 0.664 from
4*(v^2>>18)~7/tick vs 1/64 Langevin drag). At the int16 ceiling
there is NO non-invasive wp window for a ~2% 3D signal — the
field-level S_in/S_out with K-normalization is the honest
observable; netfx at wp<=18 is drain cooling, not Casimir.

**Confound 2 — vr=64 pair-production mirrors + photoevaporation.**
Boiled nu=255 packets fuse (nua+nub>=256) on bare even cells into
mass=15 dust = instant Dirichlet mirrors (dust=429, S_out crushed
~3x); recoil confirms debit mass=1 plate cells to 0 (holes=106,
plus ~69 launched chips). fwall=600 suppressed fusion (dust 429->69)
but NOT recoil holes (106->125) — the two are independent.

**Clean arm (wp=0, boxwalls=1, vwall=16, emass=24, pinmass=1):**
vr=0 gives K_in/K_out ~1.00 (equipartition) and the
temperature-normalized deficit Tn=(S_in/K_in)/(S_out/K_out) =
0.925/0.987/0.997/0.996 at L=2/3/5/7 — (1-Tn)*L^3 ~0.4-0.6 flat,
the 3D ~0.5/L^3 mode-counting signature (vs 1D ~1/L, 2D
~0.87/L^2). Post-BOXWALLS fix (x=0,31 at EMASS not mass=1 —
the earlier 51 "holes" were all boxwall cells, cavity plates
clean): holes=0 exact, Tn=0.924/0.982/0.997/0.995 — unchanged,
interior plates sit 14-15 cells from the walls. vr=64 same flags: dust=765 optically transparent
(S_out ROSE 2.4M->3.5M — lossless refraction halves c^2 so
<f^2>~T/c^2 rises, the equipartition signature of stubs acting
as soft dielectric not mirrors) and the cavity deficit survives
the stub disorder (S_ratio 0.94-0.99 tracks clean within noise).

### 14-dial unified re-audit (Seam A + Seam B active together)

`--vwall=N` added as the 14th preset dial (default 0 keeps wire
scenarios on the legacy regression path); `--preset=1` added to
freecavity/path-bell. Results:

- freecavity preset vr=0: **bit-identical** to non-preset
  (S_in=2228890.6777 both arms) — wave-sector hermeticity holds;
  the packet-sector dials have no surface to act on at vr=0.
- freecavity preset vr=64: holes=0, plates watertight; dust
  731->1755 and stubs 1589->1924 (CORRECTED attribution:
  qReflect=255 mirrors declined nu=255 packets onto c^1 so
  opposing c/c^1 pairs immediately clear qFusionWall into
  mass=15 dust; qModeLedger+qIncipTtl keep full 8-bit nu=255
  unclipped and re-radiate expired modes — qEnergyMass never
  touches packet transport. Still transparent at vwall=16).
  S_ratio L=3 inverts to 1.037 (interior refractive load exceeds
  exterior — more stubs, not a collision); L=2 deficit intact
  0.9245. Tiny netfx ~4/tick = packet wind via flux-drag under
  momentum=255.
- plate: mass 30000 held (desc-gate), press-dep 0.0/tick — the
  predicted 3D dilution: wire flux radiates into open vacuum
  instead of staying 1D-confined, so the strain gradient at the
  plate face quantizes below the wp floor.
- anchor 500 held; conveyor 32/32 intact; **path-bell S=2.8281
  under the full preset + qVacWave=16** — the holonomy vertex
  and the live vacuum share an engine with zero collision.
- BOXWALLS bug found + fixed: x=0,31 were seeded mass=1 (below
  the vwall=16 threshold -> unclamped boundaries, and PINMASS
  never re-pinned them — all 51 "holes" were boxwall cells).
  Now EMASS + added to plateCells.

### qVacFlight — the packet-sector density-DOF inversion (Seam A')

`qVacFlight` (moore26_vac_flight_set, boolean) completes the
inversion in the packet sector — the same occupancy ladder as
qVacWave applied to flight: bare vacuum lossless, opacity only
in medium occupancy.

Engine traps the cut had to clear (all gated on the dial):

- **Self-opacity ghost**: `live` counted the packet's own
  departure cell via `node_opaque` (packet[c] is opaque) — under
  stochastic carry that ghost taxes 1/256/hop. `node_opaque_flight`
  drops `packet`+`massFlight` only; mass/heat/winding/charge/
  bondPar/momentum/incip/strainBank stay (one definition of
  "material structure").
- **Truncation hides the drip**: `(v*live)>>8` reads 0 for v=1 —
  stochastic carry replaces it: `prod=v*live`, `sh=8+worn/64/256`
  tiers folded into the shift BEFORE the unbiased round (halving
  the rounded value would re-truncate v=1 on worn lanes); 16-bit
  fraction `r16` on disjoint salts 120+c/132+c. Result: v=1 and
  v=64 pay IDENTICAL per-quantum rates at every wear tier.
- **Hidden bare-vacuum catch**: `site_level(o)` returns 1 on an
  empty even cell -> ~1/16 arming/hop. Under the dial, `vacBare`
  (no own mass/heat/incip/committed winding AND no odd mass on
  the 6 FACE neighbors — faces carry the odd sublattice, edge
  neighbors are same-parity; grid_current reads, no OpenMP sweep
  order) skips the att-loop entirely after qParFlip, so
  qAxialCatch can't bump lvl back. Face-adjacent odd mass keeps
  xsec/qCatchRecoil capture intact.
- **-1 paving toll + dm=7 drip**: both now gate on live>0 —
  Bethe-Bloch right-side-up: 0.000 nu/link in cold vacuum,
  -1.000 nu/link inside mass or hot bath. The drip floor is OFF
  under the dial (it would ~3x v=1's rate vs v=64).
- **Heat counts as opacity** (decided): hot bath = medium,
  consistent with node_live's "hot node is not vacuum" doctrine
  — CMB-opacity analog. Quanta pay -1.000 nu/link through
  heat=40000 without being captured (w=0 -> lvl=1 catch only).

### Acceptance suite (all pass)

- `dedx --arm=vac --v=1 --vf=1`: 0.000 nu/link, 0.00 v/link, 8/8
  transit nu=96 intact (legacy vf=0: -1.000 nu/link + drip deaths,
  mean reach 12.3). `v=64`: same — swarm-size-independent vacuum.
- `dedx --arm=slab --mass=200`: v=1 pays -1.000 nu/link toll +
  capture (lvl~5 -> ~1/3/hop, 2 shots die in-slab); v=64 sheds
  ~1/tick to the same catch + -0.2..-1.0 v/link attenuation.
- `dedx --arm=slab --hheat=40000 --w=0`: -1.000 nu/link, all
  transit — thermal medium taxed, not captured.
- `xsec --vf=1` nu-scan: **drip=0 at every nu** — all 8 shots
  reach the object plane (the 50-65% vacuum-drip floor that used
  to obscure low-statistics sigma(b)/spectro-xsec runs is gone);
  resonance structure intact (T=5 at nu=34/50/80/150, arm=3 low
  nu, A=3 at 150, D=3 at 80).
- `vf=0`: wire arm in-struct 0.000, vac arm -1.000 + drip — the
  legacy baseline exactly (all changes gated).

### wave-optics — native wave phenomenology on the live vacuum

`script/cascade/wave-optics.mjs` — zero-C optics bench on
`qVacWave=16, qVacPol=3, qEmBath=0, vac_rate=0` (cold deterministic
vacuum; the f>>6 bleed damps wrap echoes; x=0,W-1 even-cell EMASS
walls kill the torus). Three arms:

- **Dielectric index (n = sqrt2)**: impulse front speed c_vac =
  0.681 cells/tick; a winding=64 mass=0 slab (vsl=vs+1) delays it —
  c_slab = 0.508 (d=8) / 0.492 (d=16) -> n = 1.34/1.38 converging
  to sqrt2=1.414 (residual ~2% = broadband impulse dispersion, not
  systematic). Committed massless winding IS a lossless dielectric.
- **Double slit**: coherent drive sin(2pi t/T0), T0=8 (lambda~5.4)
  on the x=4 plane -> mass=24 Dirichlet barrier at x=12, two
  4-cell slits sep d=8 -> screen <flux^2> at x=24: dominant
  central max 33.4M at y=15.5, deep symmetric minima at y=11/20
  (~1M, 97% suppression), satellites at 8/23 — fringe spacing
  ~8.0 vs pred lambda*L/d = 5.4*12/8 = 8.1. 1-slit control: broad
  ~7.5M plateau, no central boost (2-slit peak = 4.4x ~= 2^2
  coherent superposition), no symmetric deep minima.
- **Prism**: single-slant winding wedge -> quadrature phase read
  (flux at t and t+T0/4, atan2 per column). Raw wedged phase
  ramps ~0.41 rad/cell across the beam; subtracting the bare run's
  own diffraction spread (dphase, spatially unwrapped along y)
  isolates the pure Snell bend: **~0.26 rad/cell on the clean
  segment y=17..23 -> theta ~ 13deg vs exact Snell 12.7deg** for
  the dd/dy=0.5 wedge (alpha=26.6deg, delta =
  asin(sqrt(2/5))-alpha). The intensity-centroid read (-0.38) was
  corrupted by y-wrap reverberation — phase-front tilt is the
  honest prism observable.

### wireless.mjs — free-space 3D EM radiation & reception

`script/cascade/wireless.mjs` — the wireless Faraday test: an
oscillating odd antenna radiates through EMPTY 3D vacuum into a
separated charged detector loop, no connecting wire. Prior
induction/wave tests (charge-circuit wavevac) needed a pre-painted
conduit line end-to-end; here the link is 16 cells of bare vacuum.

- **TX**: odd cell at (9,16,8), mass+charge, driven
  `flux[0] = AMP*sin(2pi t/T0)`. qVacPol's write side (opened to
  vacuum by qVacWave) deposits the antenna's Delta-flux onto all 6
  face-adjacent bare even cells -> spherical wavefront, probe
  column confirms propagation at ~c_vac.
- **RX**: charged odd DET (mass=500, q=200) bracketed by committed
  pickup evens C-/C+ (winding=64 on edges 6..17) and mass targets
  T-/T+. The arriving wave's Delta-flux on DET's face evens fires
  qMagInd FIELD->CARRIER EMF: charge pushed DET->T- when dflux>0,
  DET->T+ when dflux<0 (Lenz-signed AC).
- **Result — delayed causality, the smoking gun**: charge frozen
  at 200/0/0 for 24 ticks, first EMF event at t=25 vs a causal
  floor of ~21 (16 cells / c_vac~0.68). Then DET.q swings
  86..268, T- -> -90, T+ -> +100 (opposite-signed accumulation =
  Lenz direction alternation), ev24 = 2700/50t.
- **Controls all silent** (ev24=0, charges static): `--vw=0` (no
  vacuum wave), `--vp=0` (no poling write — antenna isolated),
  `--ind=0` (wave arrives, no EMF readout), `--pickup=0` (wave
  arrives but uncommitted pickups -> mn3 gate kills the transfer —
  the pickup loop must be committed structure even though the link
  is vacuum).

### knot scattering — the wave-sector form factor (A.15 closed)

`wave-optics.mjs --arm=knot` shoots a 3-cycle wavepacket burst
(time-integrated shell <flux^2> on even cells r in [8,11] — avoids
the Dirichlet standing-wave confound; per-bin ratio to the bare
run cancels the f>>6 propagation-decay gradient) at a painted
composite knot: mass=500 core r<=2 (all parities) + committed
winding=64 halo r<=4 (n=sqrt2 dielectric).

- **Mass core**: forward shadow cone — ratio 0.45/0.54/0.85 at
  8/23/38deg recovering to ~1.0 at >=53deg. A Dirichlet obstacle
  blocks the forward direction; angular width consistent with a
  ~2lambda object.
- **Winding halo alone**: NOT a shadow — a dielectric-ball
  lensing pattern: forward 8deg slightly ENHANCED (1.07), ring
  deficit 0.42-0.83 at 23-53deg, bright ring 1.10-1.14 at
  68-83deg. Refracted flux focuses forward, evacuated from the
  ring.
- **Full composite**: halo focusing partially fills the core
  shadow (8deg: 0.45 -> 0.92); the ring deficit persists —
  measurable I(theta) structure where ballistic packets gave the
  A.15 form-factor null.
- **Boundary condition**: a core painted on odd cells ONLY is
  wave-invisible (bare==odd-core exactly — Phase 1d's Laplacian
  reads even cells only). Mass couples to the vacuum wave only
  through even-cell occupancy; committed winding (the halo) is the
  wave-sector coupling of a bound knot.

### ball — moving-composite survival probe (mass-audit --arm=ball)

First multi-cell moving-knot map: R=3 wound ball (odd mass=256,
committed winding=96 on all cells r<=3, 68 mass cells) driven +x by
momentum minted every tick on live mass cells inside the tracking
sphere — pairs 3+4 diagonals -> net +x. em=1, vf=1, skel x bs sweep,
60t:

  skel=0 bs=0:  v=1.13  cells->37  wRet=0.20  E=31k   rms=8.9  SPRAY
  skel=1 bs=0:  v=1.08  cells->38  wRet=0.21  E=33k   rms=8.8  SPRAY
  skel=2 bs=0:  v=0.90  cells->39  wRet=0.44  E=70k   rms=7.3  partial
  skel=3 bs=0:  v=0.28  cells->39  wRet=32.8  E=4.7M  rms=3.2  compact+RUNAWAY
  skel=4 bs=0:  v=0.28  cells->39  wRet=30.2  E=4.3M  rms=3.2  compact+RUNAWAY
  skel=6 bs=0:  v=0.25  cells->39  wRet=31.7  E=4.5M  rms=3.1  compact+RUNAWAY
  (bs=4 bond-share is a null dial: Dv~0.005, DwRet~+0.02)

- **Two bracketing failure modes, no sweet spot.** skel<=2: the
  skeleton trails the mass (sh=1..4 bleeds) -> wRet->0.2-0.44, the
  composite sprays (rms 7-9), E_rest collapses to bare mass ~31-70k.
  skel>=3: the ball stays compact (rms~3.1) at the TARGET speed
  (v~0.25-0.28 ~ 0.3c — skeleton co-migration restores E_rest
  inertia) — but winding inside the sphere mints to 30-40x ->
  E=4-6M runaway.
- **The decoupling line is pinpointed**: skeleton handoff
  `grid_next[si].winding[c] -= w2` (moore26.c:3453) debits the
  grid_current SNAPSHOT value `o->winding[c]>>sh` from a register
  that earlier same-tick writes may already have drained -> u16
  underflow wraps ~65535/lane — the "accretion explosion" the
  inline comment (:3445) itself flags. `shift=(tail||front)?3:6`
  (:3075) means skel>=3 clamps edge lanes to sh=0 = full handoff =
  the underflow trigger; the single-cell carrier at skel=3 masked
  it because one hop cannot underflow its own debit.
- **Conservation bookkeeping is otherwise clean**: knot mass
  stays exactly ~17408 in every run (spray = redistribution, not
  loss), and the bound core holds rms~3.1 with ~39 cells even
  under runaway — the composite wants to stay bound; the failure
  is pure skeleton-handoff accounting.
- **Fix direction** (the next C cut): clamp the debit to the live
  grid_next register (`w2 = min(w2, grid_next[si].winding[c])`) or
  make the handoff read the destination-side live value — a
  one-line conservation patch at moore26.c:3453 that should turn
  skel=3..4 into the actual sweet spot (compact + conserved E).

### ball post-fix — Phase 4 underflow clamps + transport-bandwidth ceiling

**Mechanism correction**: the actual u16 wrap was in **Phase 4
(winding conduction)**, not :3453 — nothing before :3453 ever
decrements `grid_next[si].winding` on an odd cell, so the :3453
debit always had headroom. The trace: (1) two w=96 odd cells merge
onto A -> A holds 192 >= qSat=128; (2) next tick A hops at skel>=3
(sh=0 full handoff) draining grid_next[A]->0; (3) same tick Phase 4
runs on A: guard reads `o=&grid_current[A]` (192>=128), computes
k=(192-127)>>3=8, checks `avail=o->winding-sent=192`, and executes
`grid_next[A].winding[2*e]-=8` on 0 -> wraps to 65528. Explains the
whole mask pattern: skel<=2 left 7/8..1/2 of winding in grid_next
(always >k); the single-cell carrier stayed at w=96<qSat under the
Meissner lock; only the multi-cell ball pushed merged cells past
saturation on the exact tick Phase 1c vacated them.

**Fix landed**: every Phase 4 deduction now intersects
`o->winding-sent` with the live staged register —
`dav`/`sav`/`rav` (qDdShift/qBendShift/qRadShift branches) and
`av0`/`av1` (balanced a==b branch) all clamp to
`grid_next[si].winding[...]`, plus the defensive :3453 clamp. The
three other winding-subtraction sites were already safe (:5974 and
:6154 read grid_next directly; :1296 reads/writes the same object).

Post-fix sweep (p=170, wO = odd-cell skeleton inside sphere / odd
painted share; boxW = whole-grid winding ratio — v is per-10t-epoch,
so v/tick = v/10 — the pre-fix table's "v~0.28 ~ 0.3c" row was
really ~0.03c):

  skel=0:  v=1.13  wO=0.23  boxW=0.99  E=31k    rms=8.9  SPRAY (unchanged)
  skel=2:  v=0.90  wO=0.48  boxW=0.99  E=70k    rms=7.4  partial (unchanged)
  skel=3:  v=0.36  wO=0.78  boxW=0.99  E=140k   rms=3.4  INTACT, conserved
  skel=4:  v=0.37  wO=0.78  boxW=0.99  E=140k   rms=3.4  INTACT, conserved
  skel=6:  v=0.34  wO=0.82  boxW=0.99  E=143k   rms=3.3  INTACT, conserved

- **Runaway dead**: boxW=0.99-1.00 at EVERY dial and drive — the
  ~5M mint is gone; the composite now flies with real E_rest
  (E=m+w~159k held, not 4.7M). skel=0/2 spray regimes are
  bit-for-bit the pre-fix failure modes — the clamps only bite
  where a wrap would have occurred.
- **New physical regime map — NON-MONOTONIC skeleton co-migration**
  (supersedes the earlier "wO->0 = stripped" read: those p=800/1700
  x-runs were a CAMERA BUG — dir=x under volRoute=0's strict argmax
  makes pair 3 (+1,+1,0) win every tick, so the ball flew a diagonal
  and walked out of the CY=32 sphere; E=0 was an empty frame while
  grid mass stayed 17408). With the sphere tracking the live
  centroid and per-tick centroid updates:
    p=170  x-argmax  v~0.035: wO 0.78, rms 3.4 — intact, slow
    p=800  diag      v~0.32:  wO->0.25, rms->12.1 — SHEARED FILAMENT
    p=800  x vr=1    v~0.17:  wO->0.31, rms 6.4 — mid-speed erosion
    p=1700 x vr=1    v~0.31:  wO->0.09, rms 9.1 — erosion (+5y drift)
    p=1700 diag      v~0.69-0.95: wO 0.97->0.88 in flight (~19 cells
      intact at ~0.9c!), dips to 0.25 under sustained ~0.7c, then
      RECOVERS to 0.74 on the wall stall — the trailing skeleton
      RE-CONDENSES onto the slowed mass (lag, not loss)
  The worst regime is the MID band 0.15-0.4c: stochastic hop-rate
  differences shear the composite lengthwise faster than handoff +
  bond-share cohere it. At saturating drive every cell hops every
  tick, the sh=0 handoff transfers the whole o->winding coherently,
  and the skeleton rides — moore26 composites fly intact at ~0.9c
  for ~2fm and at ~0.04c indefinitely, but get shredded crossing
  the 0.15-0.4c band. qVolRoute=1 zigzag produces genuine net-+x
  flight (y held ~32 at p=800; +5y drift at p=1700).
- Harness: wRet (all-cell) caps ~0.55 by construction (55/123
  painted cells are massless even cells whose winding never hops);
  `wO`/`boxW` columns added — wO~1 = honest co-migration, boxW~1 =
  global conservation (Phase 6 condensation would show as boxW<1
  with total boxE exact). Survey centers on the live 3D centroid;
  --dir=diag|x selects pair geometry, --volroute toggles Phase 1c
  vector-sum vs strict argmax.

### collide — two-composite head-on collision at ~0.9c (mass-audit --arm=collide)

Ramp-and-release: Ball A painted at (16,16,32) driven +pair3 p=1700,
Ball B at (44,44,32) driven -pair3, drive CUT at t=10 (each ball
minted inside its own tracking sphere — a global sphere would
collapse to the midpoint at contact). Both coast ~0.9c, meet at
(30,30,32) ~t=15 inside the 19-cell coherence window, zero external
input during impact. s=x+y band bookkeeping (fusion pools mid,
pass-through piles both far sides). R=3 ball, em=1 vf=1 skel=6
openbox=1 modeLedger=1 rungShift=1 capGate=1, 40t. CLEAN MATRIX
(conditional-setter leak fixed, pknu=packet*nu, ctrl p=0 floor):

  arm                          post-impact bands    iCells ev76  dHeat   pknu exp0  verdict
  ctrl p=0 (static floor)      17408|   0 |17408        0     0  +1077    184   92  baseline
  A neutral (bp=0)             6144 |28672|    0       25     0  +2976    501  215  TRUE FUSION + ejecta
  B same  +127/+127 parCore=1  0    |34836|    0      125  3133  +2892    479  210  PAULI JAM (no fusion)
  B same  +127/+127 parCore=0  6144 |28672|    0       25     0  +2976    501  215  = A (true fusion)
  B conj  +127/-127 parCore=1  0    | 4876|    0       20   544 +21216    472  207  ANNIHILATION
  C A + recon4+rad capGate=2   5381 |23022|    0       25     0 +12047   4877 1183  ~90% static drain (see below)

KILLSWITCH MATRIX (same runs, --oddw=1 odd-only skeleton paint
unless noted; removes the abandoned-even-shell confound):

  arm                     iCells ev76  ev29  pknu   exp0  exp2-heat  verdict
  ctrl  p=0  oddw=1           0    0     0      0     0     0   floor truly zero
  A neutral       oddw=1     25    0     0      0     0     0   fusion, radiates NOTHING
  B same parCore=1  oddw=1  125 3133     5      0     0     0   PAULI JAM (stands)
  B conj  parCore=1 oddw=1   20  544     3      0     0     0   annihilation, all-thermal
  C recon cg2       oddw=1   25    0    71   1092     0     0   parked odd packets only
  ctrlc p=0 recon cg2 oddw=1  0    0  1033  20660     0     0   p=0 drain >> collision
  ctrlc p=0 recon cg2 oddw=0  0    0  1529  11993  1062     0   C's exp0 was static drain
  B conj hf4+vr12   oddw=0   12  901     5    353   613   25717 ANNIH HEAT EXPORTS (heat ch)
  B conj hf0+vr12   oddw=0   21 1021     5    361   703       0 heat fossilizes on odd cells

- **qParCore is THE dial, not a null** (inverts the leaked-run
  claim): the earlier b0 ran b1's parCore=1 via a conditional-setter
  leak — clean split shows same-sign +127/+127 at parCore=1 jams as
  a HARD-CORE PILE: 125 cells, ~279 mass/cell (no mergers), ev76=3133
  exclusion vetoes, iWo=1.00 only because nothing merged. At
  parCore=0 the identical chiraled balls FUSE: iCells=25 (~1400
  mass/cell, 4.5x compression) — Pauli exclusion at the composite
  level is real and energy-robust at 0.9c.
- **Fusion is real at ~0.9c**: bp=0 and chiraled pc=0 balls pool
  98-100% mass mid-band, merging to ~1400 mass/cell; achiral fusion
  ejects a 1/6 fragment upstream, chiraled pc=1 jams instead.
- **Conjugate annihilation stands**: mAll (real mass, not
  sub-threshold dilution) 34812->5757 = ~83% converted, landing
  thermal-dominant (+21216 heat) with ev76=544 vetoes during the
  range-2 opposite-bondPar burn; remnant 4876 lump, wO 0.61.
- **Collision radiation ledger after two more killswitches
  (--oddw=1 + ctrlc floor): ZERO direct packet radiation.** Painting
  skeleton on odd cells only removes the even-shell confound
  entirely — ctrl/a/b1/bm/c all emit exp[0]=0, pk=0, dHeat=0 (bm
  still logs +18373 heat from the burn). The ~+115-123 exp0 "direct
  excess" was un-screening: driving the 68 odd mass cells off the
  painted even shells halves the shells' opaque neighbors, and
  Phase 6's density-refusal gate unwinds them ~2.3x faster —
  launch-site physics, identical whether the cores fuse, jam, or
  annihilate. **No 0.9c collision channel emits even one packet
  when the launch apparatus is clean.**
- **Arm C's exp0=1183 was ~90% static drain.** ctrlc (p=0, recon4,
  capGate=2, oddw=0) emits exp0=1062 / ev29=1529 with no collision:
  every painted cell starts nheld=6, so capGate=2 drains 5/6 pairs
  from t=1 (also minting boxW 156672->270408 as settlement credits
  winding). C's true collision excess ~+121 exp0 — same scale as the
  un-screening artifact; and at oddw=1 moving mass SUPPRESSES recon
  (ev29=71 vs 1033 at p=0). The surviving C residue is pknu=1092
  of parked immobile packets written onto odd si cells (Phase 1
  never flies odd packets) — trapped, not radiated.
- **The annihilation energy DOES escape — via heat export, not
  packets.** bm + qHeatFlow=4 + qVacRate=12: the +21k burn heat is
  parked on ODD cells but thermal re-emission reads EVEN cells
  (odd-cell heat = permanent fossil). hf=4 conduction bridges them:
  exp[heat]=25717, boxH 17204->684 by t=80, mAll 3556 (remnant
  keeps evaporating). Control hf=0: exp[heat]=0, all 25.7k stays
  fossilized (boxH rising to 25704), exp0 only 703 trickle. So
  matter-antimatter impact radiates ~99% through the HEAT export
  channel once odd->even conduction is on — a genuine prediction:
  annihilation output is thermal-background, not a gamma shower.
- Harness: --arms=ctrl,a,b1,b0,bm,c,ctrlc,bmh,bmh0
  (--oddw=1 paints skeleton odd-cells-only to zero the even-shell
  unwind floor; --vr/--vfl set qVacRate/qVacFloor for the thermal
  tail); mAll column distinguishes true annihilation from dilution;
  ev76/ev29 logged. All q-dials set unconditionally (globals
  persist across init).

### coulomb — free-space signed electrostatics (mass-audit --arm=coulomb)

New C cut: `int16_t elec` per node — the SIGNED twin of the mass
`well`. Same unconditional retarded Jacobi relaxation (stochastic-
rounded, fills vacuum 1 cell/tick) but sourced by `qElecSrc*charge`
(signed) with a lagged zero-mean subtraction `g_elecMean`. Dials:
`moore26_elec_tune_set(src,diff,leak)` + `moore26_elecpush_set(n)`
depositing F=-q*grad(elec) as `momentum[e] += q*(en-ep)>>qElecPush`
on charged ODD cells (fid 42). esrc=32 ediff=32 eleak=14 epush=6,
qc=64, 64^3, 300t:

- **Statics verified — screened-Coulomb force law.** `flaw` arm:
  fixed +64 source at x=16, massless anchored +64/-64 probe charges
  at r=1..31 (massless => momentum integrates force, no motion):
  F+q(r)=876k,218k,81k,37.7k,19.7k,11k,6.4k,3.9k at r=1..15 —
  effective exponent ~r^-2.2..-2.8 (lattice-softened at r=1-3,
  Yukawa-steepened + not-yet-converged tail beyond), and F-q is
  pointwise -F+q within ~10% — charge conjugation exact. Clean
  window r<=15 = 1.5fm in 64^3; beyond r~17 the x-torus wraparound
  contaminates (probe sees the source's field arriving around the
  back). The `field` arm maps the retarded cone: ~1 cell/tick reach
  growth, core still deepening at t=300 (lambda~90 cells at
  eleak=14).
- **Mobile-charge SELF-FORCE RUNAWAY — the artifact that owns
  dynamics.** A lone charge+mass cell (no partner): stochastic
  gradient noise seeds a hop, the hop leaves the RETARDED hill
  behind, the cell sits on the hill's steep trailing edge and the
  push accelerates it forward — positive feedback, and momentum is
  a state never decremented, so |p| runs 60->17.5k->64k as the cell
  flies ~1 cell/tick to the wall. This is the Galilean-retarded
  self-interaction (a real moving charge feels no static self-
  gradient — Lorentz; the lattice field is retarded only): the
  engine's analog of Abraham-Lorentz runaway, powered by the
  static-field lag rather than radiation. Consequence: qElecPush
  on a moving charge measures self-wake propulsion, not mutual
  force — use anchored probes for statics, or charge ONLY fixed
  apparatus (a charged barrier deflecting NEUTRAL composites has
  no self-force on the projectile side).
- **pp/pn pair sign structure is right before the runaway**:
  with 80t field settle, pp separates 14->40 (repulsion), pn
  closes 14->13 and crosses mid at x~33 (attraction) — then both
  members self-propel and the tracks decohere.
- Harness: --arm=coulomb --arms=field,flaw,ctrl,pp,pn,p0 +
  --esrc/--ediff/--eleak/--epush/--qc/--m0/--settle; probe:
  script/cascade/elec-probe.mjs (per-cell mass/charge/|p|/elec
  census + axis field line).

#### elec hardening cut — audit-driven fixes + Rutherford pass

Audit of the aa0c194 arm caught the flaw table being a 32-charge
dipole ribbon (every "probe" was also a full-strength source) plus
three C bugs — all three fixed and verified:

- **sshift — charge conjugation now bit-exact.** Arithmetic `>>`
  rounds -inf on negatives: leak drained -q tails -1/tick and
  negative push deposits carried a -1/tick bias (pre-fix: +q core
  408/tail-to-r16 vs -q core 347/dies-at-r9). New symmetric-
  toward-zero helper applied to leak + push: `field +64` vs `-64`
  are mirror-identical through t=300 (core +-418,239,150,105,...).
- **parity-preserving push axes (e=3..8).** The old e=0..12 loop
  included face/corner pairs that flip sublattice parity — a
  hopping odd charge landed even and went dark to both relay
  transport and its own qElecPush gate. Now restricted to the 6
  FCC edge pairs (isotropic, sum vv^T = 4I): charged odd cells
  stay odd and keep feeling the field.
- **on_shell grounding (qOpenBox).** `elec=0` pinned on the shell
  kills both torus wraparound and the lagging g_elecMean jellium
  offset; coulombRun sets openbox=1 unconditionally. Tail now
  reads phi~1/r to r~20: r*elec flat +-10-20% over r=3..13.
- **Post-fix statics**: single-probe `flaw` (--flawr=7, --qp=1,
  --qt=2000, epush=1) reads F(r)=124,530/22,281 at r=7/13 —
  exponent ~2.8 across that window (Yukawa-steepened, tail still
  filling; the r*elec profile is the better 1/r evidence).

- **Rutherford scattering — the dynamics headline.** `ruth1` arm:
  lone mass-256 charge cell driven +pair3 (y=x+1 line, b~3.5) past
  an anchored massless +256 target, epush=1, 80t:
  - qp=0: straight through, (9,10,32)->(37,38,32), z pinned 32.
  - qp=+1: stopped at the target plane (x frozen 26 from t=52),
    scattered backward/off-axis (26,26,31)->(26,13,18) — the
    repulsive barrier reflects it.
  - qp=-1: overshoots to (31,32), then curls ~180deg around the
    target (28,35)->(25,38)->(13,50) — attractive swing-by,
    near-capture.
  - Sign-separated transverse scattering confirmed; residual
    caveat: qp=+-1 both end ~6-8 cells ahead of the qp=0 coast
    point (self-wake boost, sign-symmetric — the runaway survives
    at small q as forward bias, while mutual force sets the
    trajectory SHAPE).
  - Composite version works at the SLOW band: R=3 ball (per-cell
    qp=+-8, mass 256, odd cells only) launched (18,18,32) at p=200
    ~0.05-0.1c toward the +256 target at b~4.2 — qp=+8 decelerates
    at the target plane and the remnant slides -y to (26,21);
    qp=-8 deflects +y toward the target (y-x hits +4, tgtM peak
    6261 vs ctrl 7033 vs +8's 3766); qp=0 stays on y=x (ends
    ~33,33). Balls still dissolve ~t=60-90 (composite lifetime),
    but the pass is measured. At p>=400/0.9c the composite dies
    of shear before the force accumulates AND qp*grad(elec) <<
    drive — single cells remain the clean projectile.

### 15-dial unified audit (+vac_flight) & drip-free sigma(b)

`vac_flight` joins `applyUnifiedPreset` as the 15th dial
(--vf=1). Re-audit matrix:

- **Seam B fixtures**: plate 30000 / anchor 500 / conveyor 32/32
  held under preset+vf — no collision.
- **xsec**: gone=0, armed=0/8, one 120deg deflection — every shot
  accounted for (no drip floor hiding losses).
- **freecavity vr=0 preset+vf**: holes=0 — zero packets means
  qVacFlight is a strict no-op.
- **freecavity vr=64 preset+vf**: holes=60/42/56 — the drip-free
  packets retain nu and ABLATE the plates over 280t (dust
  1755->1058, stubs 1924->1400: the drip that used to fuse them
  into dust is gone). Real density-DOF physics, not a gate
  collision: under legacy flight the ~1/8/hop drip killed the
  same packets that now reach the plates at full energy.
- **drip-free sigma(b)**: `xsec --scan=b --vf=1` gives a clean
  geometric profile — P_past = 0.50 at b=0 (2 armed/8 absorbed),
  0.88-1.00 at |b|>=1.41 — the 50-65% vacuum-drip floor that used
  to smear the curve is gone. `spectro-xsec --vf=1`: residual
  drp/lte counts (1-3 of 6 worst case vs the old floor) are real
  early-deflection/armed-decay events near the target, not vacuum
  tax.
