---
title: Moore26 Constants
audio: /audio/moore26-constants.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Moore26 Constants Catalog

The measured constants of the substrate — every number below comes
from a headless harness against `src/moore26.c`, not from analogy.
Entries are organized by sector with the conditions under which they
were measured and the harness that produced them. Values marked
"authored" are law parameters we wrote; everything else is what the
lattice produced. Distances in cells, times in ticks. Nature-vocabulary
translations live in [Nature → Substrate](/nature-translation).

::: info Engine era
`moore26` is Engine v1, frozen at `c3344a6` (Campaign 6 +
pre-Campaign-7 calibration). The live measurement record is `weyl`
v5.4 — see [weyl Findings](/weyl-findings) for its measured
constants and [weyl Bounds](/weyl-bounds) for the real-world
comparison.
:::

## Transport & reach

| constant | value | conditions | harness |
|---|---|---|---|
| virgin lane mean depth | 6.22 | single quanta, no history | pair-cone (warm-path A/B) |
| carved lane mean depth | 8.53 (saturating 13-cap) | lane pre-streamed ~100t | pair-cone |
| packet half-life, warm lane | ~35 ticks | afterglow decay, closed ring | vacuum census |
| afterglow extinction | ~100–120 ticks | driven stream off → 0/0 | vacuum census |
| closed-ring persistence | bounded by drip floor only | toroidal lanes | vacuum census |
| ballistic speed | 1 hop/tick exactly | all packets, no dilation | pulse/interferometer |

## Vacuum & halo

| constant | value | conditions | harness |
|---|---|---|---|
| spontaneous fluctuation | **0** packets / 0 incipients | quiet vacuum, 100+ ticks | vacuum census |
| bare-mass emission | **0** | mass=40, unwound, 200 ticks | vacuum census |
| sidescatter halo fraction | **42%** of stream flux | 39 lane vs 29 in-plane stray | halo census |
| halo channel retention | 26/29 keep ch6 | phase-preserving shear flow | halo census |
| halo out-of-plane leak | ~1/30 | stays in the emission plane | halo census |
| wanderer admit rate | ~96/256 ≈ 37% | random op lands in gate window | knee map |

## Phase & arbitration

| constant | value | conditions | harness |
|---|---|---|---|
| offer phase law | `op = nu·age mod 256` | measured Δop = nu·ΔL exactly | interferometer pulse |
| offer wavelength | λ = 256/nu hops | spatial period of phase | interferometer |
| merge knee (authored) | circular dist ≤48 | qMergeGate — binary step | — |
| knee sharpness (measured) | ≤16 phase units (one ΔL=2-hop step at nu=8) | joint 0.55→0.00 | knee-map |
| admit plateau joint occupancy | ≈ min(PA,PB) ~0.55–0.68 | in-phase, merge on | knee-map |
| exclusion floor (strict) | **0.00–0.03** nominal-arm P | anti-phase band | knee-map |
| bistable edge | PA≈0.33, PB≈0.46, joint≡0 | dist≈64 | knee-map |
| relational control | B-solo admits 0.65, 0 declines | same stream, no cross cloud | interferometer cw |
| absorber arbitration threshold | mass ≥ qMergeMin | authored (D=40 vs lane≈0) | — |

## Noise spectrum (off-lane halo arrivals)

| constant | value | conditions | harness |
|---|---|---|---|
| Fano factor | 1.06 → 6.2 (W=1→64) | diverges under integration | noise-spectrum |
| autocorrelation | ρ₁=+0.48, oscillatory | default TTL=6 | noise-spectrum |
| spectral mode | ~16-tick period | TTL 6–12 (unattributed) | noise-spectrum |
| noise color vs TTL | white (4) / resonant (6–12) / red (24) | memory-kernel coupling | noise-spectrum |
| skew/kurtosis trend | → symmetric platykurtic | shape Gaussian-ward, process colored | noise-spectrum |

## Products, chirality & gates

| constant | value | conditions | harness |
|---|---|---|---|
| transverse-pair refusal | 0/20 settles | scar cone, solo probes | pair-cone |
| containing-pair acceptance | 19/20 settles | scar cone, Δ≈81 vs wear 6 | pair-cone |
| drift selectivity | head-on ≈3–5× trailing | mirrored at A/B by momentum sign | pair-cone |
| charge suppression | ~10× acceptance drop | same-sign repulsion on fed node | pair-cone |
| same-sign decline ratio | ev45 = 331 vs 35 baseline | +104 target | charge law |
| attraction asymmetry | −q declines +par ~12% less | opposite-sign cap 13−\|q\|>>3 vs 4 | charge law |
| repolarization | −q node flips + under sustained +flux | dynamic charge register | charge law |
| bondPar saturation | ±127 | confirmed-bond chirality record | engine |
| scar parity record | non-conducting (scarPar) | dedicated register fix — now ALSO production's validity gate (0x40) | engine |
| skeleton mint cost | funded from mass share | ledger audit, ~12% bug fixed | pair production |

## Clock & history stack

| constant | value | conditions | harness |
|---|---|---|---|
| drumbeat (qTick) | exact rail-ring period 3 | bath-immune, ballistic | ring control |
| accretion haze density | ~9–10 mass/cell, cells ∝ M | bath-driven accretion on wound anchor | knot-radius --arm=grow |
| compactness branch | R∝M^⅓ both phases (haze ~10, packed ~60000); **no R·M=const** | bound knots are density-set, not Compton-set | knot-radius |
| bound-state box law | nu·L² = 2·(bm>>2) — E∝1/L² | committed-pair emission line | geo_gap / resonance |
| action ladder | d=0 rows absorb 76–202 vs off-ladder 29–54 (300-packet train) | ring C=24, gate=8, catch=4 | action-ladder |
| proper time divergence | twins diverge 22× | targeted congestion on localTime | twin experiment |
| mass-scaled tick rate | τ ∝ k·m: 14400/72000/288000 | mass 10/40/160, qMassCap | Compton ansatz |
| vacuum proper time | mass=0 → cap=0 → no τ | mass-scaled bandwidth | isolated nodes |
| depth-graded freezing | core max, shell crawls | bound knot, congestion tax | knot census |
| **mass clock rate** | dτ/dt = m·cap·adv/16 **exact**, r/m=1.0000 at cap·adv=16 | uniform mass lattice, m=8..128 | debroglie --mode=rate |
| **phase-gate window** | settle iff \|φ_S − nu·age\| ≤ g **exact** — 9/256 accepted at g=4 | phase_set cell, age=1 probe | debroglie --mode=gate |
| lattice coherence drag | ~0.19%/tick (dφ=15.97 vs dτ=16.00, m=16) | unperturbed uniform lattice | debroglie --mode=rate |
| phase decoherence | shared phase scrambles under packet traffic | probe-seeded lattice, trace | debroglie --mode=trace |
| proper-time dilation | dτ loss = armed+txnWork units exactly | S vs quiet REF, ~1.25/t under light load | debroglie --mode=tax |

## Structure & knots

| constant | value | conditions | harness |
|---|---|---|---|
| rest-mass plateau | ~40–42k (supply-bound) | closed box, shift 3/4/5 → 41k/39k/39k | mass spectrum |
| open-box spectrum | M ≈ flux×2^shift: 467/906/1244 | sustained flux, shift 3/4/5 | mass spectrum |
| bend luminosity | 326→1787 (rate 2→8), saturates 1853 | washout at rate 16 | radiation |
| overdrive response | volume +100%, knot survives | no break under max drive | radiation |
| dd interior opacity | surface-pinned 3520/0/0 over 300t | pulse never propagates interior | holographic probe |
| interior conduction | chain_share relays: 9→173 pk, dd −4.8k→+76.7k | offers forward through knot wall | holographic probe |
| packing penalty | 8 knots retain 1.028× volume | no density cost measured | density probe |
| slipstream capacity | exactly 2 counter-rotating lanes | 150/30 holds; 150/150→62/62; 3rd refused | geometric Pauli |
| shed fraction, 2 streams | ~59% to heat | annihilation-shed analog | geometric Pauli |
| Meissner lock floor | tubes park ~143 (was draining 200→68) | frozen t50=t400=1572 | Meissner lock |
| scalar-field vortex lifetime | unwinds in ~50t | no topological protection in scalar phase | phantom audit |
| phase_sync contribution | 0.09% (noise) — pure overhead | sync=0 vs on | phantom audit |

## Interactions at range

| constant | value | conditions | harness |
|---|---|---|---|
| linear force | **null** — no centroid drift | sep=12/16, 1500–3000t | torque transfer |
| angular (torque) transfer | ddL +1→+23, ddR +5→−15 / 2000t | sep=12, counter-rotating gears | torque transfer |
| mediation | grazing emission → flank deposition | YORP mechanism on conserved engine | torque transfer |
| conducted charge force | +/+ repels, +/− converges at bond; impulse ∝ min\|q\| (ev58 992@q=1k vs 2000@2k) | committed conduit, `qChargeKick` shift=4, k=min\|q\|>>4 | charge-kick |
| charge-force range | exactly one bond — kick stops the tick the link breaks | no cast-across-gap mode exists | charge-kick |
| wire force at range | +/+ sep 10→31, +/− converge at midpoint, broken wire dead | 9-cell committed wire, `qChargeRange` BFS | charge-kick --mode=wire |
| chain composition | 5-cell +q chain: ends fly, interior cancels, ev58=8×248 | adjacent kicks compose, no new code | charge-kick --mode=chain |
| conduction (Ohm's law) | I ∝ V to <0.5% (R=12.1 const over 8×V); I ∝ 1/L (R=2L exact at shift=1) | pinned ± terminals, L-link wire, `qChargeFlow` | charge-circuit --mode=ohm |
| series uniformity | I_drain = I_source = ev60/L within 0.5% | steady state, same L6 wire | charge-circuit --mode=ohm |
| wire profile | q(x) linear to ±1 (1024,853,682,511,341,170,0) | V=1024 L=6 steady state | charge-circuit --mode=ohm |
| RC discharge | Σq conserved exactly (1024); settles flat ~Q/(L+1) | unpinned +Q seed | charge-circuit --mode=rc |
| broken wire | I_drain=0; stub charges to ~source potential | mid-link conduit removed | charge-circuit --mode=broken |
| Joule heating | interior heat ~1100–1400 @ I≈85, k>>3 mint | `qChargeHeat` shift=3 | charge-circuit --mode=joule |
| Kirchhoff junction | I_AB = 148.82 = I_A+I_B exactly (85.0+63.8) | 6-link + 8-link parallel branches, V=1024 | charge-circuit --mode=parallel |
| magnetism probe | T impulse 72.8/72.4/74.8 under +x/−x/no current — NULL | pinned probe, matched local charge | charge-circuit --mode=induct |
| funded EMF | ring current ~2/tick sustained til battery death; heat:charge 1:1 exact | `qHeatPump` rate=8, heat=3000, 12-cell ring | charge-circuit --mode=pump |
| pump EMF | sawtooth ±14 terminal differential held constant | same ring | charge-circuit --mode=pump |
| battery internal short | ~3/4 pumped charge back-flows through pump cell | pump links ~7/tick vs ring ~2 | charge-circuit --mode=pump |
| diode junction | forward I=128.0, reverse I=0.00 — one-way conduit | mid-conduit bondPar=+1, `qDiode` | charge-circuit --mode=diode |
| Ampère force | parallel currents attract, antiparallel repel; antisymmetric term −15.3k/tick vs gravity baseline | `qMagKick`=10, ghost-wire flux=200 | charge-circuit --mode=ampere |
| substrate Lorentz | current element: ±~1800/tick attract/repel by flux direction; static probe ≈0, no current =0 | probe flux=200 linked to wire, diode-blocked link | charge-circuit --mode=beam |
| diode-fixed battery | ring I 2.0→6.7 (3.3×), EMF ±14→±80, funding still 1:1 | polarized flanking conduits | charge-circuit --mode=pump --polarized |
| Ampère at range | ±156.0/tick attract/repel on 9-cell wire; dead for no-terminus, passive T, broken wire | `qMagKick`=10 `qMagRange`=16, ghost flux=200 | charge-circuit --mode=magrange --range=16 |
| induction EMF | k=Δflux≫ind exactly: 8/tick during 64/tick ramp, silent at DC, +320 spike at release (Lenz-signed) | `qMagInd`=3, fluxP register | charge-circuit --mode=faraday |
| junction pinch | self-attraction of a driven link: reversal-invariant, log-log slope **2.00** = I² (Bennett relation) | `qMagKick`=6, single A–B link | charge-circuit --mode=pinch --shift=1 |
| conducted wave | disturbance propagates ~1 hop/tick; `ind=2` under-damped ringing, `ind=1` saturated period-2 limit cycle, `ind=3` dies in 2 hops | 9-cell induction chain, carrier +200 | charge-circuit --mode=wave --ind=2 |
| transformer loading | funded EMF sags primary flux −8.4% (1695→1552); induced charge feedback −10% — reflected impedance | `qIndLoad`=1, ramping primary | charge-circuit --mode=tload |
| ring pinch | −0.6/cell/tick inward radial bias (pinned); free ring opens at a corner → stable arc | 32-cell ring, sustained pump | charge-circuit --mode=pring |
| wire pinch confinement | fails: interior pinch cancels, ends erode — column necks at ends (sausage-instability analog), self-limits | free 9-cell wire | charge-circuit --mode=pwire --shift=1 |
| vacuum-polarization wave | propagates 21-even bare conduit line at ~0.4 even/tick (2–3 ticks/link), zero mass/charge anywhere; reflection + ringing at a break; persistent DC remnant at driven head | `qVacPol`=3, `fluxV` conjugate, Laplacian coupling | charge-circuit --mode=wavevac --shift=0 |
| field→carrier detection | detector charge responds only after wave arrival (t≈55 for 20-link packet): ev24=77, det_q −21, Lenz-signed det flux +26 vs arriving −flux | `qMagInd`=4 read on conduit Δ | charge-circuit --mode=wavevac --shift=0 |
| pulsed-drive creep | null at strobe 4–8, mag 6–16: barrier is a per-tick momentum threshold, not an integral — pulses don't accumulate | wmerge --strobe | charge-circuit --mode=wmerge --strobe=8 --mag=6 |
| field force | ±78.0/tick on a ghost current element vs poled conduit (200·400≫10=78); exact 0 for no-field, static cell, ⊥ field | `qMagKick` conduit terminus, ev26 | charge-circuit --mode=fpush --shift=0 |
| field-wall confinement | interior stabilized: 8 contiguous cells vs 7 gapped (B=512≈pinch); B=2048 walls erode ends; mirror caps can't catch transverse escape — uniaxial | free wire, poled conduits | charge-circuit --mode=fwire --shift=1 |
| conduit vessel | anti-sheath + aligned-caps: 8 contiguous cells stable 200t vs 7 gapped baseline; inverted polarity → 6 cells (signature); holds at B=512/1024 | full cage: 4 transverse evens/cell + end caps | charge-circuit --mode=fsheath --shift=1 |
| self-poled vessel | runaway — write rule poles aligned (wrong sign); erosion writes −Δ → death spiral; even-flux decay >>6 halves growth, doubles survival | `qVacPol` + resistive loss | charge-circuit --mode=fsheath --vacpol=6 |
| strain reservoir | press delivered (ev27); symmetric internal kicks deposit canceling strain → zero net reservoir (wmerge); pinch erosion = rare threshold kicks (ev21≈8) below press floor | `qFieldReact` | wmerge --react / fsheath |
| tail-work | react=4: fluxV→−408 fill, net force 78→33, ev27 +396 after field death, drains to −12 floor; react=1: fluxV≡0, ev27=ev26 exactly (perfect elastic reflector) | rfill, B=400 40t hold | charge-circuit --mode=rfill |
| react conservation fix | uncapped shift<2 minted momentum (4t>\|v\| → ±312 limit cycle); debit now capped 4t≤\|v\| | rfill | — |
| proportional poling | field ∝ live current: −4→sheath −117 benign (7 cells=baseline); −2→−34/site spread (6); Δ-write both signs runaway | `qPolProp` | fsheath --polprop |
| self-confinement gap | working vessel needs ~500 field/site vs self-write cap ~live current (~50-100): ~10× amplification needed | fsheath | — |

## Confinement & reaction constants

| constant | value | conditions | harness |
|---|---|---|---|
| string potential | E = qString·(reach−slack), linear | saturated tube, funded kicks | string-tension |
| bank saturation | qString·(reach_max−slack) e.g. 128 = 16·8 | L=9 tube, kicks 50–400 | string-tension |
| break minting slope | +127 mass per cell of tube length | L≥12 fractures | string-tension |
| relativistic escape | any 1-hop/tick separation is unrecoverable | qString ≤32, m=512 | string-tension |
| pair-production barrier | `scarPar&0x40` tag AND `winding[d]`≥64 — provenance then depth | face-channel conduit scar; untagged depth is not a scar (fountain bug fixed) | reaction states |
| production yield | ~62.5–64% of scar → mass (rest → skeleton) | scar 64–400 | reaction states |
| charge-burn stoichiometry | exactly 4 mass per \|q\|, no threshold | q=−1…−400 | reaction states |
| production branching | linear per channel — x=1, x+y=2, x+y+z=3 pairs | multi-face scars | reaction states |
| beam-beam crossing | ~97–136% survival — transparent | perpendicular worn rails, crossing cell | crossing |
| packet phase | op = nu·age mod 256, exact (frozen ops verified) | qMergeGate armed cloud | fringes |
| fringe visibility | ~80–90% (declines 10 vs ~1) | d=4 path diff, nu sweep, gate=32 | fringes |
| fringe width | = qMergeGate window (±32 phase units) | same | fringes |

## Conservation

| constant | value | conditions | harness |
|---|---|---|---|
| emission balance | nu = shed/2, recapture restores | closed-box audit | conservation test |
| declined energy | → node heat (sealed) | merge/refusal paths all thermalize | merge/knee maps |
| incipient merge remainder | → heat | weighted-nu mixing | engine |
| string-break payout | endpoint mass ∝ tube length (+127/cell); serial fractures on ≥16-cell heads | ≥12-node saturated tubes; supersedes the "+128/endpoint" reading | harness |

## Thermal vacuum (flux-aware ledger)

| constant | value | conditions | harness |
|---|---|---|---|
| re-emission floor | 128 heat (authored default, `vac_floor`) | `h>floor` gates boiling | seeded bath |
| re-emission rate | 1/64 per hot node·tick (authored, `vac_rate`) | defaults = legacy hardcode | seeded bath |
| minted nu | `h>>3` (≤255) per emission | heat debited exactly nu | seeded bath |
| emission channel | random edge 6..17 only | face/corner never minted | engine |
| seeded-bath flux | ~4.3 emissions/tick, ~37 nu avg | 16-node × heat=4000 patch, floor=64 rate=8 | seeded bath |
| heat-ledger closure | **exactly 0** residual | Δheat = ev51+ev44−ev7−ev52, 200t | seeded bath |
| `ev51` | heat→packet minted nu | bath energy flux | counter |
| `ev52` | all reabsorbed nu→heat (19 sites) | caps/declines/remainders/TTL/annih/recoil | counter |
| heat saturation | >65535 clamps silently | caveat: extreme drives only; rare once `qHeatFlow>0` lets hot nodes shed to neighbors | engine |
| conduction rate | swap `(ha−hb)>>qHeatFlow` per unordered Moore pair/tick | antisymmetric pairwise Laplacian, default 0=off | heat-conduct |
| thermal diffusivity | **D = 9.3·2^−shift cells²/tick** | σ²(t) linear after ~4t transient; flow=4→0.58, 5→0.29, 6→0.14, 7→0.07 | heat-conduct --sweep |
| conduction conservation | deficit == ev44 drain to <0.01% | conduction moves heat, only the `h>>7` drain removes it | heat-conduct --sweep |
| local drain | `h>>7` per tick per node | booked to ev44 — the tracked entropy export | heat-conduct |
| mass-page limit | 65535 mass/cell — hard exclusion | full blocks can't merge; the substrate's Pauli is geometric | compress-collide |
| compression tax | ~50 heat/tick at a full-density interface | magnitude-blind (p=800=12800); sustained press rattles work to heat | compress-collide |
| exclusion equilibrium | merges stop at ~60000/cell (~92% page) | 150→88 cells then hard lock; mass0=30000 | compress-collide |
| mass-tear leak | ~18.4K destroyed at saturated interface (fixed) | k=mass>>shift uncapped vs room — now k=min(k,room) | compress-collide audit |
| ghost momentum | refused handoff still pays dest 100% of p | wall walks on zero mass transfer — fixed under qPackPress (p ∝ k/m) | compress-piston |
| elastic degeneracy | pp=15 banks ~195K strain, rebound 21.6→7.7; pp=8 ~100K, partial; pp=0 wall dissolves | monotone elastic coefficient; ev27 counts banked dep=(back*pp)>>4 | compress-piston |
| holding cost | zero — 64800/cell inert for 200t | localization free once achieved; floor is capacity, not energy | compress-probe |
| surface-gravity radiation | evap drive × (mass−min nbr)>>qGravRad | interior immune exactly; corner>face>core ordering | gravRad probe |
| radiation self-quench | ~14 units then stall (lone emitter) | exhaust congests unwound vacuum — graded-Pauli vent back-pressure | gravRad probe |
| pump rate cap | ≤511 charge units/tick (`v<512` bound) | engine saturates supply at any delivery > cap | heat-engine |
| isothermal conversion (legacy) | pump works at Th=Tc — no Carnot bound | W=511/t, I=135 identical at Carnot=0% vs 90%; `qPumpCarnot=0` | heat-engine |
| **Carnot efficiency** | η = 1−T_c/T_p **exact** | pump rejects w·hc/(hp−hc) heat cold-side; isothermal → ev61=0 strictly | heat-engine --carnot |
| rejected-heat counter | ev65 = entropy tithe | η_pump = ev61/(ev61+ev65) measurable; 3.6–7.5% matched local bound | heat-engine --carnot |
| sink-saturation stall | pump refuses when h_c ≥ h_p | rejected heat fills cold cell → stall-fire oscillation | heat-engine --carnot |
| system efficiency | η ≈ 0.4% (W/Q_h) | dominated by stencil-leak into bulk, not thermodynamics | heat-engine |
| equilibrium spectrum shape | **discrete comb, source-dominated** — mint line + geo_gap structure sidebands; ~500–1000 pkts/line vs ~1–30 off-comb | thermostatted bath (topup=4); no Boltzmann tail | thermal-spectrum |
| comb peak tracks T | `nu_peak = h>>3` at h=1000→125, 2000→250 | Wien displacement at comb level; `λ_peak·h = 2048` | thermal-spectrum |
| radiated power law P(h) | **α=1.01** (spec=0, below h=2040 clamp; frac255 10→30%, P saturates ~65081) · α=0.78 (spec=15) · α=0.84 (spec=15\|32) · α=0.85 (spec=15\|16\|32) | stiff thermostat, floor=128 rate=8, mint rate pinned 255.2/tick — P tracks ν_emit verbatim | vacspec-power |
| Wien ratio (energy-peak) | `nu_peakE/h ≈ 0.02–0.03` under ν² mode-density arms vs nature's 2.82 | count-peak pinned ν=1; energy peak migrates 5→255 with h | vacspec-power |
| σ(ν) line shoulder (ground state) | `P_tgt−P_blk = +0.61/+0.67` at ν={32,34}, b=0 | tv=509≤512 arrested object: broad geometric bump, no δ-peak; ±0.3 blank noise | spectro-xsec |
| σ energy tail | `+0.83` at ν=80, `+0.27` at ν=150 (b=0); dHeat +24/+29 vs ~5 at line | capture is energy-dependent; ground-state probes thermalize to heat (dm=dw=0) | spectro-xsec |
| ground-floor arrest | `tv≤512` → `site_unwind` early-return | 3-pair seed settles to windSum≈1018 → tv≈509: pump=0≡pump=1 and ev17=0 are arrest artifacts, not physics | spectro-xsec |
| excited unwind background | `dm≈−1.8/shot, dw≈−19/shot` SPONTANEOUS at tv≈738 (no-probe control, 280 shots) | probe-specific excess only dm~−0.3, dw~−3 — "reactivity" is mostly self-unwind | spectro-xsec --excited --noprobe |
| stim on absorption | ev17 = 6/240 probe shots at b=1.41 (ν={44,48,52,58×2,80}) vs **0/280** no-probe | genuinely probe-driven (P≈0.001); needs tv>512 + spec_mem=255; near-line band geo_gap±8 | spectro-xsec --excited |
| mint saturation | h≥2040 → every emission clamps at nu=255 (single-bin spectrum) | uint8 nu ceiling — hard upper register bound | thermal-spectrum |
| free-cooling spectral drift | bath cooling → peak slides 90→5 over 600t | spectrum tracks falling h — thermometer, not thermalizer | thermal-spectrum |
| occupation-law verdict | **no statistical mechanics** — cascade mixes locally (sidebands ±~18 nu) but has no Boltzmann fixed point; T is a ledger variable | interpretation of the two arms | thermal-spectrum |
| mode register (qModeLedger) | `incipNu` full 8-bit mode frequency; one channel = one mode (same-nu stacks, off-resonant reflects conserving nu); TTL radiates at mode frequency | bookkeeping clears silently; stim re-evaluated at confirm (bit7 flag dropped) | thermal-spectrum --modes=1 |
| rung cascade (qRungShift) | off-shell mode drops `nu -> nu-line` per 1/2^s roll, emitting h photons AT `line` — `h*nu = h*(nu-line)+h*line` exact | ladder `line=(mass+winding[c]/4)/4` per cell; isotropic edge emission; ev66 | moore26.c |
| emergent occupation law | **n̄(nu) falls ~geometrically from nu=1** — slope -0.2/nu at h=2000 (T_eff~5 nu-units), steeper tail at h=1000; energy spectrum nu*n̄ peaks at the grown lattice's ladder frequency (nu~12 at h=2000) | thermostat bath, modes=1 ttl=120 rung=1; bumps at 12/15 = structure lines | thermal-spectrum --modes=1 |
| ground-state pile-up | occupation concentrates at nu=1-4 — modes below every local ladder can't cascade further | consistent with a 1/(e^x-1)-shaped ground floor — unproven | thermal-spectrum |
| parasitic leak | Q_h/t ≈ 250K for 25-cell plate @40000 | >99% bath maintenance, pump-on vs off identical | heat-engine --pump=0 |

## Force from density (offer->momentum)

| constant | value | conditions | harness |
|---|---|---|---|
| momentum kick | ±1 per confirmed offer | signed by travel channel parity | force-probe |
| linear force | ~rate-scaled drift | ra 0.4->-3, 0.6->-10 (300t, 3x3 plate) | force-probe |
| thrust onset | ~ra 0.8 intermittent, 1.0 sustained | bursts to ±500-1000, sign-flipping | force-probe |
| balanced streams | ~0 in linear regime; runaway above onset | ra=rb=0.5 ~flat; ra=rb=1 -> +349 | force-probe |

## qRecoilLaw funded-impulse constants (law=4 unless noted)

| constant | value | conditions | harness |
|---|---|---|---|
| confirm kick | nu>>N (nu=96,N=4 -> -6) | funded: deposit = nu-kick | inline node |
| sub-quantum landing | kick=0 for nu<2^N | soft landing threshold | inline node |
| photoevaporation | node mass -1 per confirm (64->63) | debited from node mass; massless can't eject | inline node |
| spectral impedance | line~mass>>2; mass=1000 -> line~252 > nu_max 127 | heavy structure reflects ordinary quanta | inline node |
| hop wear | winding+1 on transit member per hop | 31 worn channels per 60t coast | inline node |
| launch debit | pay=min(k,\|p\|) on launch axis | never binds: k~p>>2&lt;p, winding path unreachable | inline node |
| beam shadow | ~6% downstream attenuation (203/217) | nu=140 beam, 4000-mass knot, 50t | inline node |
| surf speed | ~1 cell/tick, knot rides beam front | radiation sailing, mass conserved | inline node |
| wake shielding | downstream knot 100% shadowed -> sweep-merge (m=8000) | two knots in series on beam | inline node |

## Wear decay + rail dynamics (qWearDecay)

| constant | value | conditions | harness |
|---|---|---|---|
| rail half-life | ~2^N ticks (stochastic floor for w<2^N) | even-cell winding only; odd structure untouched | inline node |
| rail runaway | W: 989->6421 over ~600t at N=0 | sustained traffic monotonically deepens rails -> opacity | inline node |
| decay vs load | N=6 retards ~7x but still saturates under traffic | forgetting wins only when traffic stops | inline node |
| odd-cell heat | permanent fossil (no drain, no re-emission) | ev44/ev51 live in even-cell phase | inline node |
| superheat precipitation | heat 65535 -> ~66000 mass appeared | rate=60 opposed-beam site | inline node |
| flame extinction floor | ~89 remnant (asymptotic, untaxed when quiescent) | unfed wound knot, qEvapShift=3 | flame.mjs |
| flame plateau | ~1050 (r=4) / ~1890 (r=16) | feed-rate-dependent sustained mass | flame.mjs |
| motion dilation | none for bare mass (tau=32/tick at v=c) | localTime site-bound | twin probe |
| internal-work dilation | ~0.5% (wound knot 31.85 vs bare 32.0/tick) | shed cycles tax own clock | wound-twin |
| wound mobility | zero: winding is site-bound, hopping strips structure | mass moves, being stays | wound-twin |
| transport clock tax | phase ~0.04/tick rest -> ~0.25-0.38/tick under kick load (15-25x), work-keyed not velocity-keyed; no distance correlation (0.68cell->22.8 vs 8.6cell->15.3) | momentum kicks, wound lump | path-probe |
| bondPar transport | invariant 127 -> 127 across 10+ cells + diagonal detour; no path record | endpoint/identity record | path-probe |
| free-coast clock | +-0.03/tick during unpowered drift = stationary floor; clock is work-odometer, not velocity meter | single kick + 300t glide | glide-probe |
| bare-mass immortality | mass tax exempt: 4000 for 300t at shift=3 | qEvapShift only runs in composite-shed path — BUT: bare mass DOES decay ~1/tick saturated when confine gate is on (proptime-dilation arm); immortality holds only at confine=0 | inline node |
| hop-tax dilation (qPropTime) | kicked/still decay = 0.915 at 15% hop fraction (naive 0.85); propTime=0 control = 1.000; linear not Lorentzian | single bare cell m=5000 evapShift=2 confine=1, saturated momentum | proptime-dilation |

## Emission constants

| constant | value | conditions | harness |
|---|---|---|---|
| geo_gap line | nu=(bm>>2)*2/L2 exact | weakest committed pair bm, L2=bondDist^2 or edgeLen2 | resonance.mjs |
| stim resonance | delta at nu==geo_gap only | 0 at +-1 nu; stim=36/80 probes at line | resonance.mjs |
| line vs structure | w->gap: 96->24,128->32,160->40,192->48 | 6 pumped pairs; spectrum tracks exactly | resonance.mjs |
| stim clone | nu=line (true clone), born=stimulator's incipBorn, stimulator's channel | collimated coherent pair (transmit+clone) | resonance.mjs |
| stim gain | downstream flux 104 vs 36 baseline (~3x) at nu=32 | pumped 6-pair fixture; off-line unchanged | resonance.mjs |
| transition release | dW/stim=32.3 = line winding | unpumped, funded exactly by shed | inline node |
| stim floor | committed volume must exceed 512 | tv=512 refuses unwind (flag still sets) | resonance.mjs |
| stim rate | ~36-45% of resonant probes | pumped 6-pair fixture | resonance.mjs |
| qResEmit spectrum | emitted nu = line, drifts 32->26 as state decays | spontaneous emission, unpumped | inline node |
| ensemble linewidth | response nu=26:10, 30:4, 32:3 (comb, red-skewed, ~20% of line) | unpumped decay, stim histogram over full life | inline node |
| correlation comb | admitted-depth separations all mult. of lambda=256/nu | co-emitted depth burst, merge gate | hbt.mjs |
| chaoticity contrast | comb dies entirely for random-nu sources | random-nu burst vs coherent | hbt.mjs |

## Nulls on record

| claim tested | result |
|---|---|
| ordinary two-arm interference without merge law | **null** — independent channels never compare phases |
| qOfferTorque clock coherence | **null** — identical with law on/off at tested strength |
| Le Sage drift from mutual shadow (1-node bodies, fog bath) | **below noise** at 400t — real per-quantum but ~100x diluted isotropically; needs scale |
| knot hop-rate on its own worn rail | **null** — identical trajectory virgin vs pre-worn; rail selectivity acts on flux spectrum only |
| standing flame from a directional feed | **negative** — fed knots surf or disperse; the persistent locus is the collision SITE (heat spot), not a knot |
| launch shortfall (drive-reservoir starvation) | **vacuous** — p-driven launch self-funds (k&lt;p always); winding-driven path unreachable under current gates |
| Casimir-like effect | **null x2** — inert vacuum (unseeded); seeded bath shows no gap depletion in shadowing OR long-lambda regimes (d=4-12, <=0.5% vs noise) — mechanism diagnosed: volumetric sources + radiative equilibrium + ballistic packets = no boundary-shaped spectrum |
| wall strain-stall (breach-counter order) | **null at this scale** — record-only deposits correct/conserving (no charge-jam, flux identical to baseline) but stall=16 never bites: ~5 escaper transits across ~80 conduit faces can't charge any wall to threshold before the wire stabilizes at 7 cells |
| wall strain-stall (fuse order, unpaid fluxV) | **8 contiguous cells incl. drive-end x9 terminal, 200t** — beats ghost bottle (8 at x11); stall=8 catches escaper dep~8-12 — but deposits were unpaid records in a spendable register (minting hole) |
| lane-fatigue stall (winding wear + paid pd absorption) | **9/9 cells held 200t, flux = no-pinch control [53,50,50,50]** — stall=4, traffic-induced rigidity; ev27=4324 paid absorptions; strictly conserving |

## Wall fatigue, strain waves & curvature

| constant | value | conditions | harness |
|---|---|---|---|
| creep rupture threshold | creep=4: baseline erosion (walls leak); creep=50: wall holds ~50t then discrete yields peel cells 9->3; ev64 counts ruptures | stall=4 wall, 200t | fsheath --creep |
| elastic wall response | stall=4+react=4: 9/9 held, ev27 4324->32544 — denied momentum stored in fluxV then pressed back onto pressers; mass denied, momentum returned | 200t closed loop | fsheath --wallreact |
| stall threshold invariance | stall=2,3,8,16 all hold 9/9, ev27=1924 identical @100t — threshold sets lock latency, total absorption is conserved | 100t sweep | fsheath --stall |
| wall radiation damping | stall=4+wave=3 no-vessel: ev27 1924->116559 (60x) — wall sheds absorbed strain as field waves; dissipation, still 9/9 held | 100t | fsheath --wallwave |
| wmerge creep barrier | creep=8: sep=2.00 flat, ev64=0 — barrier is upstream of relay (no denied hops exist); creep can't integrate absent pressure | 120t null | wmerge --creep |
| strain battery charge efficiency | denied momentum -> fluxV exactly 1:1, linear (3200->3200, 1600->1600); react=0 holds indefinitely, zero self-discharge over 30t | spring probe | spring-probe |
| strain discharge rate | contact-bound press: min(\|v\|>>react, \|v\|>>2) per tick, 4-channel spread; react<=2 single-tick dump, react=4 ~25%/tick | spring stiffness = react | spring-probe |
| strain residual lock | leftover fluxV stays in the wall when contact breaks (1128/3200 at react=4) — discharge requires a staying customer | react=4 run | spring-probe |
| strain charge fungibility | second customer on far face receives FULL stored reservoir in one tick (3200 -> B); duel: si-order customer wins per tick | spring-handoff swap/duel | spring-handoff |
| strain discharge exit lane | press spreads impulse over all 4 FCC axis pairs -> customer exits least-worn DIAGONAL, never back through the stalled lane | duel mass track (1,-1,0)/(1,1,0) | spring-handoff |
| carve-load tear law | conduit incipient load: <16 baseline src>>3, 16-31 carved src>>2 (2.0x), >=32 stall-denied | single-hop response curve | carve-lane |
| stress-wave speed | fluxV impulse on committed wire propagates as polarization wave: ~2.3 ticks/link (0.43 link/tick) sustained front at vs=3 | strain-wave | strain-wave |
| stress-wave damping | vs=6 front dies at link 7 (self-extinguishing below lap threshold); amplitude piles ~6x injection at source when coupling weak | strain-wave vs sweep | strain-wave |
| battery radiation channel | stored strain's ONLY self-discharge path is radiation into committed structure — absent without vacpol coupling | vs=0 control | strain-wave |
| strain relay (remote press) | denied momentum -> wall fluxV -> wave -> distant cell pressed: near t=7, far t=11 (~1t/link press arrival) | strain-relay | strain-relay |
| strain relay controls | vs=0 and uncommitted-wire arms: receivers get exactly 0 while A still bounces — transmission needs BOTH wave law and committed medium | 2 clean nulls | strain-relay |
| strain superposition | anti-polarity pulses cross mid-wire and pass through (neg packet ends LEFT at t=28+); E dips->rebuilds — destructive interference transient, not absorption | strain-interfere | strain-interfere |
| strain constructive node | same-polarity pulses: center flux 9805 vs 5251 lone (~2x) | strain-interfere same | strain-interfere |
| wall momentum toll (either sign) | **negative** — debiting carrier momentum at wall sites jams charge into fewer cells (flux 48-74 vs 3-13), flux^2 feedback accelerates erosion; yield is binary so sub-threshold tolls can only jam, never brake | — | — |
| wave Y-split ratio | deg=3 junction splits transmission exactly 50/50 between mirror arms; per-arm amplitude 0.66 of deg=2 thru case — matches Kirchhoff t=2/3 | strain-split arms=2 vs 1 | strain-split |
| wave dead-end pile-up | deg=1 junction flux 7415 vs 3420 thru (2.2x) — fixed-end standing-wave pile-up; reflections superpose positively (flux is DC-offset) | strain-split arms=0 | strain-split |
| wave speed vs coupling | c ~ 2^(-vs/2) below the causal ceiling: vs=1 ~1.0, vs=2 ~0.55, vs=3 ~0.43, vs=4 ~0.30 link/tick — discrete wave-equation scaling, capped at 1 link/tick | vs sweep, amp=2000 | strain-wave |
| wave speed vs amplitude | independent — amp 500/2000/8000 arrival times differ <=1-2t/link (threshold artifact on the leading edge, not speed) | amp sweep, vs=3 | strain-wave |
| wave extinction distance | weak coupling self-extinguishes: vs=4 dies L11, vs=5 L9, vs=6 L7 — lap falls below 2^vs as the pulse spreads, truncation kills it | vs sweep | strain-wave |
| cavity round-trip period | scales as 2L/c: LEN 8/12/16/24 -> envelope returns at t~40/57/74/108 vs predicted 37/56/74/112 — a true standing-wave mode | ringdown, vs=3 | strain-cavity |
| medium exchange clock | fast flux<->fluxV oscillation ~11t spacing at midpoint, INDEPENDENT of wire length — local restoring clock set by vs, not the cavity mode | ringdown len sweep | strain-cavity |
| stub resonator | 4-link dead-end branch stores MORE field than the thru arm: stub peak 6120 vs armA 5561, E_stub ~96M vs ~52M late — amplitude grows toward the free end (quarter-wave mode), a field-side strain capacitor | strain-stub slen=4 | strain-stub |
| anisotropy continuum limit | aniso peaks ~1.39 at ~6 cells then DECAYS to ~1.03 at 20+ cells — long-wavelength fronts circularize, the grain hides in the far field (detection problem: inside observers measuring at long wavelength see a smooth isotropic medium) | membrane half=16, 80t | strain-membrane |
| membrane anisotropy | 2-D committed sheet (deg=4): wavefront is a diamond-leaning square — axis dirs ~1.5t/cell, diagonal ~1.7t/cell (15-17% slower); slower than circular-isotropic, faster than pure Manhattan (superposition fills corners); per-edge-step ~2.3t matches wire speed | strain-membrane vs=3 | strain-membrane |
| membrane amplitude decay | peak flux vs distance ~ 1/dist^0.9 (1279@k1 -> 141@k11); after 1/64-bleed correction ~1/dist^0.7 — steeper than lossless 2-D 1/sqrt(r): bleed+truncation compound the spreading; edge reflections raise peaks at k>=12 | membrane half=14 | inline scan |
| Cherenkov wake (Mach cone) | source hopping 1 link/tick on a deg=4 sheet (c=0.43): iso-arrival contours form a V, half-angle ~30 deg vs arcsin(0.43)=25.5 predicted (lattice grain + threshold front inflate ~18%); speed=3 control (v=0.33< c): compact track-hugging wake, NO cone | strain-cherenkov | strain-cherenkov |
| weakest-edge tie-break (bug fix) | geo_gap + site_unwind picked axis 0 on symmetric winding -> anisotropic emission/erosion; rotated by rand_site(si,72/73)%13 -> symmetric knot per-axis loss now uniform ~480 across all 13 axes | symmetric knot 120t | inline scan |
| wall fatigue boundary | sustained 1-denial/tick pressure vs wearDecay healing: lock iff stall <~ stall* = 2^(decay+~1.2) — decay4:26, decay5:~72, decay6:~144, decay7-8:>256. Locked walls equilibrate ws 1-2 below the stall edge; near-boundary failures STOCHASTIC (ws flickers under threshold — stall=32/d4 held 102t then opened) | fatigue-cal sweep | fatigue-cal |
| deflect corner-jet (bug fix) | DECLINE deflection scanned ch6..17 first-tie-wins -> all declines jetted (+1,+1,0); fix: rotate scan by rand_site(si,70)%12 -> knot-side deflect histogram max-share 48%->16%/13% isotropic (qTick salt needed: site-only hash keeps a fixed jet per site) | deflect-iso | deflect-iso |
| phonon force law (1-D wire) | delivered strain ~ exp(-D/22) — quasi-exponential screening, ~4.5%/link resistive loss dominates (no geometric dilution on a wire); NOT a power law; far-end reflection bumps amplitude at wire terminus | strain-force + fluxV envelope | strain-force |
| strain saturation (yield) | int16 flux clamp 32767 = the medium's yield strain: amp=30000 forms a flat-topped saturated shelf (~7 links pinned at 32767) advancing with a steep front — a SHOCK-like waveform, vs smooth ~2.9x integrated profiles at amp=2000 | amp 2000 vs 30000 | inline profile |
| wave momentum ledger | Sigma fluxV over the wire: 2000 -> 1812 in 40t (-0.24%/tick, lap>>vs truncation) — the injected momentum CONSERVED in the v register; ZERO off-wire cells touched (medium-bounded exactly); Sigma flux grows 0->56k as the strain integrator | whole-grid audit | inline scan |
| hexbuckle curvature screening | U-bend suppresses the charge dipole non-monotonically: dip8 -29%, dip16 -36%, dip24 -35%, dip48 -18% vs flat 25128+-4861 — screening maximum at dip16-24, recovers at deep curvature; zero fractures in 84 runs (elastic screening, not break-related) | 64^3, n=12, t=60 | hexbuckle-ensemble |

*Method note: every number above was produced against a fresh grid or
isolated trial; shared-state ordering contamination was audited out of
the early sweeps (see findings). Harnesses live in `script/cascade/`;
the engine is `src/moore26.c`; builds through `src/build.sh` only.*

## Optical & interferometric

| constant | value | conditions | harness |
|---|---|---|---|
| stim resonance | delta at nu==geo_gap; 36 ev17 at nu=32, zero at +/-1 | 6 committed pairs @128, pumped | resonance.mjs |
| line tracking | w->gap: 96->24, 128->32, 160->40, 192->48 | weakest-pair gap | resonance.mjs |
| optical gain | ~3x downstream flux at the line (104 vs 36) | stimulator transmits, clone at line | resonance.mjs |
| transition energy | dW/stim = 32.3 ~= line | 6 pairs @128 | resonance.mjs |
| ensemble linewidth | stim hist {26:10,30:4,32:3} ~20% of line | unpumped decay drift | resonance.mjs |
| correlation comb | admitted-depth seps all mult. of lambda=256/nu | co-emitted depth burst | hbt.mjs |
| HBT source-size | comb spacing=lambda=256/nu fixed; support edge ~R (R=8->sep4, R=15->sep12) | coherent depth burst nu=64, merge gate 8 | inline node / hbt.mjs |
| comb nu-tracking | nu=128->lambda=2 denser comb {2,4,6,12,14}; nu=32->{2} | R=15 depth burst | inline node |
| scattering dip | def=0 at nu=24 for wound+tube all lengths; onset nu>=48 (tube def 13-15) | dense ch14 beam, 60t | formfactor.mjs |
| scatter saturation | tube def/out saturate by L=2 (len 5) at nu=64 | length sweep | formfactor.mjs |

## Provenance & deviation-age

| constant | value | conditions | harness |
|---|---|---|---|
| deviation ages | grown knot birthdays spread t4..t291; authored bondTick=0 | 300t ch14 feed vs winding_set | devage.mjs |
| wear vs bond split | grown fixture: 74 ageless wear cells vs 25 birthday'd bond cells | same run | devage.mjs |
| stratigraphy survival | 21 birthdays persist after 150t decay | 200t feed + 150t idle | devage.mjs |
| relay speed | bare kicked mass: 1 cell/tick complete handoff, odd->odd via even conduit | odd cell m512, momentum pair7=32768 | thingtrack.mjs |
| birthday trail | every vacated site writes m=1 + bondTick=confirm-tick | same | thingtrack.mjs |
| rupture-vs-heal race | stall=200, ws seeded +20: healing phase (decay<=6) healT = 3/6/23t at d4/5/6 — rupture wins iff creepYield <~ healT (cy=20/d6 y@21 beats heal@23; cy=22 loses). Locked phase (decay>=7): ratchet sustains ws above stall (d7 ws->237, d8 280 pinned) — healing NEVER opens, rupture is the only escape at t~=cy+1 (deterministic, control decay=0/cy=30 -> y@31) | fatigue-cal --race + point runs | fatigue-cal |
| ratchet equilibrium ws* | sustained-denial wear balance (+1/denial vs w>>decay): ws* ~ 2^(decay+~1) — d6->121-128, d7->237, d8->280 (from 220 seed). The fatigue boundary IS this equilibrium: stall* = ws*. healT is margin-driven (multiplicative decay sheds a 20-unit seed margin faster at higher stall: d4 healT 9/5/3 for stall 64/128/256; near stall* ratchet-balance stretches healT to ~23t) | fatigue-cal point runs | fatigue-cal |
| repeat-load wall ratchet | successive carriers vs one wall (stall=200,cy=30): each yields at exactly t=31 (creep fully spent, no inheritance). decay=0: ws +31/rupture forever (damage accumulates); decay=7: ws pins at equilibrium ~238 (saturated ratchet yields forever); decay=5: wall melts t=6 pre-yield then stays open — post-heal lane passes carriers at t=1, ev64=0. Rupture feeds the lane's memory; only healing opens it | fatigue-cal --repeat | fatigue-cal |
| creep is portable body-debt | denied carrier escaping via heal carries creep with it (relocating hop moves the register): arrives at wall2 c=5, yields after ~26 fresh denials vs ~31 virgin — debt carried = 5 exactly. Winding=lane history; creep=body history | fatigue-cal --inherit | fatigue-cal |
| stall is magnitude-blind | denial test is ws+1>=stall — p=50 and p=3200 both yield at t=31; only denial COUNT matters. Denied hop drains the whole momentum register into gate fluxV (one kick = one denial then inert) | fatigue-cal --p sweep | fatigue-cal |
| react sheds pressers | fieldReact>0 press-back throws the denied carrier off on a diagonal — unconfined pressers never accumulate creep (react=1/2/4: no yield in 200t, maxCreep=6; react=0: y@30). Elasticity = rupture protection; plastic flow needs sustained contact | fatigue-cal --bounce | fatigue-cal |
| confined presser bursts | kicked carrier in fully-fatigued 5x5 ring tears into ~37 fragments in 1t (mass 256->2816 shed+spawn, ~2212 settled); creep record fragments with the body (pieces c=1..9). Total denial shatters the presser, not the wall | inline vessel probe | fatigue-cal |
| fluxV capacity + back-pressure | battery = int16, saturates 32767 (~10 denials @p=3200). Capacity-limited catch: wall absorbs only what fits, residual stays with carrier (200000 kick -> 32767 held + 167233 retained, deficit=0). Saturated battery = clean refusal: denials still count (creep grows), ev27 credits only PAID absorption. On committed wire the clamp never binds — wave carries the excess | fatigue-cal --cap [--wired] | fatigue-cal |
| charge ledger back-pressure | relocation pays only destination room (sum exact at saturation: 20000 into full cell -> conserved 52767); pair mints (chargeFlight, bond handshake, heat pump) throttle or refuse atomically — zero-sum holds at every clamp | inline probe + charge-circuit | moore26.c |
| mode cloud profile (modecloud) | halo filling decays smoothly with r (100% r=0 -> ~19% r=2-3 -> ~2% r=8 -> <1% r>=15); on-ray fraction 100%@r=1 -> ~10-40%@r>=5; cloud survives source-cut (incip 300->571) | N=32, m=4000, h=2000, vrate=1, modes=1 ttl=120 rung=1 gate=8 | modecloud.mjs |
| accretion radius | deposits nucleate at ~1 mean free path from source (r~8-12 at gate=8, 32^3); with qAttract they self-amplify into 60-110K clumps | gravitational-collapse signature, not tuning | modecloud.mjs |
| potential well (qAttract) | `well` per cell: Jacobi diffusion + mass>>6 source - >>8 leak -> Yukawa-like profile, lambda~16 links; retarded (1 cell/tick propagation); deepest wells track mass clumps (r~17-19 Sigma-well 30-48K vs 546 at m=4000 seed) | unconditional sweep fills vacuum; steering falls back to contact density before field arrives | moore26.c |
| attraction channel (ev67) | declined offer steers down -grad(well) toward densest edge-neighbor, prob qAttract/255 | only fires on declines (congestion); free packets still ballistic — lensing not yet implemented | moore26.c |
| lensing deflection (qLens, ev68) | packet on arrival picks the forward-cone channel whose target has the deepest well (no reverse, magnitude cap 1/hop) | qLens=0 control: zero shadow at all b — mass alone never touches a ballistic beam; mass only interacts via the field | moore26.c |
| capture radius r_c | lens=255: packets with b<~r_c are 100% absorbed (0/512 survivors at b<=8, m=60000,tage=400; r_c~6-7 at m=2000); dwell ~5 ticks then deposited — no orbit, no inspiral | binary transition: no deflection band exists because well-gradient reach (~r<=6) < capture radius | lensing.mjs |
| emergent force range | nonzero well gradient extends ~5-7 cells ~ 0.5-0.7 fm aspirational — short-range absorptive attraction (nuclear-force class), not inverse-square | measured, not tuned; matches Yukawa profile built into the field | lensing.mjs + findings |
| virgin-vacuum drip on beams | lone quantum survives ~(7/8)^hops on unworn lanes — a 30-hop beam needs a swarm (the drip takes ~1 quantum/hop regardless of swarm size) | probe: z=18,20 packets die t~2 heat=64 on pristine cells; swarm of 512 survives intact | lensing.mjs |
| well propagation floor | integer Jacobi (s/26) truncates the tail to zero — field never leaves r<=1; stochastic rounding on the 1/26 carry is REQUIRED for any propagation | measured: deterministic -> r1=14,r2=0; stochastic -> r1=432,r2=89,r4=7 at m=2000 | moore26.c |
| field is ledger content | `well` must count in `node_live` or rescan_live's phantom-seal memsets field-only chunks — cone dies at the live-chunk boundary (r=8) regardless of parameters | measured: front froze at r=7 for t=10..200 before fix | moore26.c |
| potential is not opacity | node_opaque = node_live minus `well`: a bare potential must not pay the localDensity thermalization tax (~10%/hop inside a lattice-spanning cone — no bound trajectory possible) | field-tax killed the ring (ev7 +8960/tick) until the split | moore26.c |
| bend-clear ordering | Phase-1 packet clears must run BEFORE arrivals: a bend onto a not-yet-processed channel index was wiped by its own slot's clear — ~50% of bent packets deleted silently | supersedes the early "binary capture" lensing numbers | moore26.c |
| eikonal well (qWellMode=1) | max-rule wavefront w<-max(w,mx-hop): linear ramp V=m-hop*r, slope=hop/cell verified, range m/hop, retarded 1 cell/tick; Jacobi relaxation provably short-ranged on the 26-stencil (harmonic fixed point, ~5x/cell, equilibrium by t=400) | measured profiles identical across (diff,leak) sweep and t=400 vs 1200 | moore26.c + orbit.mjs |
| hard core (qCore) | well>=core = excluded volume: packets pick deepest allowed forward target — tangential skim (ev69), uphill escape (ev70) | nucleon-core analog; required for orbits (core=0 -> capture, mass grows) | moore26.c |
| bound ring (orbit) | tangent ring at R=4, M=60000, hop=2048, core=60000: 9-12K quanta sustained 70+t, coherent azimuth-filling ring pinned at r=3-4, zero mass growth; R=6 marginal -> fragments to 50-78 lumps, drifts outward | bound region = skim shell just outside the core | orbit.mjs |
| two-zone force requirement | lens=0: ring evaporates in ~15t; lens only: capture (drain + mass growth); lens+core: stable bound ring | the minimal orbit-capable interaction is attract+repel — same as nature at fm scale | orbit.mjs |
| deflection sign asymmetry | post-fix beam: b=+2 -> -z channels 921/1060, b=-4 -> +z 535/999, b=0 ~symmetric | real attraction signature; ev68=273 bends, ev69=10 skims per run | lensing.mjs |
| constituent count null | bound ring lump count is congestion-driven: cnt=8/40 -> one coherent ring; cnt=120 -> 50-78 fragments. No stable constituent number | — | orbit.mjs + inline clump census |
| mixed-nu bound object | ring seeded nu=32/64/96 keeps all three peaks 60+t (blend harmonics ~52-55) — orbiting packets preserve quantum identity, no intra-cloud thermalization | — | orbit.mjs nu census |
| persistent circulation | bound ring carries L_z=-3896 sustained 60+t; antiparallel channel imbalance 920:401, 1155:266 — directed flow, not soup | — | orbit.mjs channel census |
| orbital order from isotropy | random-tangent shell seeding collapses to &lt;r>=3.9 with coherent net L~4400->3200: radial trajectories die at the core, tangential persist — the bound fraction IS the circulating fraction | — | orbit.mjs isotropic arm |
| T_eff non-monotonic | occupation slope: T_eff=10.0 @ h=2000, 7.9 @ h=4000 (32^3) — ladder ensemble adapts with mass, T leaks into structure | — | inline T_eff sweep |
| evaporation->line transition | emitted spectrum (r>4): h=1000 -> soft tail peak nu~4-5 slope -0.108; h=3000 -> LINE at nu=16-18 = ladder gap | the fm thermometer is spectral shape, not slope — evaporation vs characteristic emission | inline evaporation probe |
| emission-line law | line photon escapes only for 4*mass < loop_winding < 8*mass; emitted nu = geo_gap = (weakest_committed_w>>2)*2/L^2 | — | spectro.mjs, res_emit=1 |
| line=structure verified | M=200 settles w3=136 -> pred line 34, emitted centroid 38.1 (n=42); M=400 -> pred 46-47, emitted 53. Offset ~+4 = settle transient | — | spectro.mjs mass sweep |
| multi-line level scheme | per-channel rung ladder line2(c)=(mass+winding[c]/4)/4: 3 resolved lines (43-44,51,58 pred 44,52,60) from ONE cell; rung descent in exact line2-steps (240->196->...->24) | line spacing set by winding spread, ~Δw/16 | linescheme.mjs |
| cascade coincidences | same-tick multi-line emission: {43+51+58} 3-photon tick on 3 ladders; up to 4 simultaneous distinct lines/tick on 6 ladders | read via incipNu drops — born photons merge on shared edge channels (count-weighted nu) | linescheme.mjs |
| line chirp | over-band winding (loop_w>8*mass) condenses to mass mid-cascade -> emitted line tracks the live (m+w/4)/4 — the ladder breathes while decaying | dead-band rule 4*mass<loop_w<8*mass controls bond stability | linescheme.mjs |
| spectral species ID | two-source box (M=200+M=400) emits resolved lines: strong 36-40 + faint 48 | — | spectro.mjs --two arm |
| rung-walking | bare wound site w=256->132 walks line 64->33; emitted spectrum smears 35-46 = decay-chain record | — | spectro.mjs --walk |
| resonant absorption | nu=34 (object's line): quantitative capture, zero re-emission — Kirchhoff closure; nu=150 (above gap): shatters to ~119 photons at nu~4-5 through soft neighbor lines | — | inline excitation probe |
| purity=selection rule | off-resonant arrivals on occupied channels thermalize/reflect — the absorption spectrum is discrete | — | moore26.c mode-purity arm |
| sigma(nu) b=0 | P_int\|arrived = 1.00 for nu = 8,17,34,80,150 — head-on geometric blackness, nu-independent | — | xsec.mjs nu-scan |
| sigma(b) disk | vacuum P_past=0.38 vs object 0.20 -> P_int~0.46 avg; attenuation concentrated b<=3-4 = cloud radius; semi-transparent disk not hard sphere | — | xsec.mjs b-scan, M=200, nu=34 |
| absorption deposit | captured nu -> winding on the ARRIVAL edge pair (capacitor intake); mass unchanged (+2-3 drift only) | — | xsec.mjs + moore26.c deposit path |
| shatter threshold | single nu=150 probe -> clean absorption; 5-burst -> ~119 quanta at nu~4-5: pile-up not per-quantum energy | — | xsec.mjs + excitation probe |
| fusion null | two objects at gap 4/6/8 coexist 120t, no merger or drift — no inter-object attractive channel in this config | — | inline pair probe |
| exchange channel | mutual resonant capture between gap-4 pair: partner retains m=200 vs isolated 198 (~2 units/100t) — Kirchhoff exchange between bodies | — | inline pair probe |
| vacuum opacity | lone-quantum transmission ~0.38-0.50 over ~10-link transit (drip ~1/8/hop virgin lane) — vacuum itself is an absorptive medium | — | xsec.mjs --blank |
| per-hop paving toll | lone quantum loses exactly -1.000 nu/link on unworn lanes (8/8 corridors, deterministic — nu-pool pays +1 winding per hop) | occupied-medium stopping power, NOT cosmological redshift — under `qVacFlight=1` bare vacuum is lossless and the toll rides `live>0` lanes only; a z~1 shift over ~4 Gly would need ~10^-42 nu/hop at 0.1 fm/link — 42 orders under the quantum floor, so redshift is a scaling-extrapolation claim the engine cannot resolve | dedx.mjs |
| worn-lane toll exemption | committed conduit (winding>=qWornGate=16) rides toll-free: dE/dx = 0.000 nu/link, 15+ hops incl. torus re-entry | required for exact-nu mode purity (boundcond went deaf under the toll) | dedx.mjs |
| mass stopping power (lone quantum) | **zero** — mass=200 block (5x6 cells) on unpaved lane: -1.000 nu/link + identical drip sites as vacuum; on paved lane: 0.000 — density tax (v*live)>>8 truncates to 0 at v=1 (live<=26) | Bethe-Bloch inversion is a LONE-QUANTUM result: medium history, not density, sets nu-loss | dedx.mjs |
| mass stopping power (swarm v=64) | **-2.0..-2.5 quanta/link** on the same unpaved mass slab (~10x vacuum's -0.24); nu still -1/hop; paved lane through mass: attrition ~0..-0.6/link, nu-slope 0 | proportional opacity tax (v*live)>>8 — mass DOES stop swarms; waveguide halvings exempt ~3/4 of it | dedx.mjs --v=64 |
| isotropic line re-emission | object absorbing nu=150 probes re-radiates isotropically at nu~7-8 (its settled line): fwd 642 + side 231 + back 373 detected E; 50+ hits at the line | — | detect.mjs, M=4000, 24 probes |
| field-deepened capture | same object + eikonal well (65535 core, 62K@r=6): fwd E 642->300, total detE 1246->678 — the well eats beam AND escaping products | — | detect.mjs --lens hop=512 |
| absorption partition | of 3600 beam E: ~1200 radiated (detector), ~2600 thermalized (ev7), residue into structure — prompt emission, no metastable tail | — | detect.mjs M=4000 |
| delayed tail ~0 | post-beam hits ~0-2/probe — no metastable hold in this mode; emission is prompt | — | detect.mjs timing bins |
| instrument response | detector: shell r=8-10, nu-merge resolution ~few units, vacuum transmission 0.38-0.50 — biases quoted with rates | — | detect.mjs design |
| metastable collective hold | ~40 seeded off-shell modes (nu=90, local line=4) stand ~50 ticks then synchronously discharge; sparse tail 5-90 units to +190t | — | decay.mjs --seed |
| decay spectrum readable | delayed detector products at nu=11 (26K), 68, 90, 26, 31 — modes radiating at different cascade stages | — | decay.mjs, even-cell seeds |
| odd-cell decay stillborn | 80-165K cascade energy shed on odd cells -> 0 detector escape; even cells -> rich tail. parity asymmetry in the decay channel | — | decay.mjs odd/even arms |
| inter-object coupling ~0 | two dark composites exchange ~12 quanta/200t; momentum register stays 0; sep fixed at 3.94 | — | pair.mjs gap=4 |
| legacy recoil law | qRecoilLaw=0 (default): flat +-1 minted kick (no E scaling) + full-edge offers re-deposit per tick = minted energy; funded law recoil_law=N exists, OFF | — | code audit moore26.c ~3620-3830, ~311 |
| bare-mass lifetime (confined) | qConfine=100, qEvapShift=2 (honest /1024 rate): bare M=2048 cell -> 1865/400t, mass->heat conserving | — | minknot.mjs CONFINE=100 |
| confinement shelter semantics | bidirectional lane (winding>=100 on BOTH dirs of a pair) exempts mass tax; 1-way stub does NOT shelter: 2048->1869 but on-cell only 915 (~half migrated along the stub) | — | minknot.mjs 1way arm |
| rand_site is 8-bit | returns uint8_t — "(rand&1023)" masked nothing; old (ed&1023) form gave 4x-too-fast rates + a sawtooth wrap: ed=1024 dead, ed=1025 -> 1/256 (mass ABOVE the zone decays SLOWER). Fixed: (rand&255)<(ed>>2) = true /1024 law, saturates ed>=1024 | — | code audit + minknot dead-zone run |
| emission recoil tax | every emitted packet pays mass-- -> massFlight[c^1]++ (Newton III); ~1 unit/tick on an emitting structured cell — dominant structured-mass drain; lands at catch-sites or annihilates to radiation | — | code audit moore26.c ~4541; ringhold baseline |
| migration follows wear gradient | symmetric wear (150/150) -> dd=0 -> mass parked, zero migration; asymmetric (220/120) -> mass hops toward dominant direction | — | ringhold.mjs |
| relocation crystallizes | point mass on a wound route hops exactly once then freezes: [31,766,0...] stable 400t+; no circulation — relocation is a stall-prone handoff | — | ringhold.mjs |
| knot mass distribution | ~60% of a lump's mass sits on odd/conduit cells ADJACENT to the route, not on the wound cells (donation rule pk>>2 to odd neighbors) | — | ringhold.mjs struct-vs-tot |
| confinement protects committed fraction | point mass on route, confine on: sheltered 797 holds perfectly; off-route unwound mass evaporates 2048->1896/600t | — | ringhold.mjs |
| capacitor drain regression | ev42 mass->winding branch (52f08e9) bypassed shelter: every composite bled through the nominal [4,8] band; deposit diffused to dress before crossing threshold (core min pair pinned ~190<200); ev29 shed never fired — one-way pump | — | drain-diag.mjs |
| committed-route persistence | capacitor evap gated on "no committed pair (min>=qCommitMin)": sheltered lump m=2000 w=300x12 held >=1999/400t, ev42=0; routeless mass still bleeds — one drain rule | — | shelter-census.mjs |
| sublattice parity law | ODD cells: m=2000 w=3600 h=0 pk=0 flat 800t (first durable composite); EVEN transport cells radiate dress ~2.4u/t winding->heat+pk, mass holds | — | shelter-parity.mjs |
| composite extent (cloud rms) | w800 driven + catch_gate=4: rms ~2.9-4.1 links, committed structure to r~13, banded by parity shells; w400 catch16 rms 8.5 is box-pollution artifact (flat profile) | — | dress-sweep/chargeradius |
| composite band equilibrium | capgate=2 (parity gate + neighborhood ratio + deficit>>4 rate): bound pair r=0.23 -> 4.12 in <250t then FROZEN through t2000, ev42 silent; mass->structure investment stops at band edge | — | pairband.mjs |
| condensation (upper band edge) | capgate=2: bound pair r=15 -> 8.05 in ~375t, ev29 silent after; draws deepest held pair floored at qCommitMin (topology preserved) — structure->mass is a depth drawdown, not dissolution | — | condense2.mjs |
| species signature (settled ratio) | capgate=2 dead-band: point objects pin r=4.00 universally; 2-cell ~5.0; 3-chain 4.33; 3^3 clump two-zone (surface ~5-6.4, interior frozen) — extent/dimensionality legible in equilibrium | — | species.mjs |
| interior screening timescale | dense clump interior equilibrates ~50-100x slower than surface (drift ~0.1-0.3 r/kt vs ~250t convergence); ev28 congestion ~7k refusals/kt — screened, not dead | — | interior.mjs |
| closure vs openness | distributed M=512x8, confine on: ring struct 3840 stable; lane endpoint drains 524->450@600t (~12%/tick) — topological protection real but second-order (one marginal cell) | — | ringhold.mjs dist arms |
| cavity interior conservation | closed shell, confine on: inM -1057 == inH +1057 exactly — decay products stay where they die; heat never diffuses so shell topology invisible to immobile products | — | cavityhold.mjs |
| radiative confinement decay | bare-mass evaporation now mints a packet on a random edge channel (heat fallback) — mobile products make closed-vs-open geometry physically meaningful | — | moore26.c ~4232 |
| mass-minting runaway | bare-wall cavity + radiative decay: total mass 84k->4.9M/600t (58x), only ~16% on walls — sustained radiation -> lanes -> saturation -> fracture -> mass -> radiation, gain >1 grid-wide | — | cavityhold.mjs |
| winding double-deposit suspect | caught quantum deposits nu on BOTH dirs of pair (2x record); transit deposit already frugal (pair>>2/dir). qWearSplit added (nu/2 per dir + odd->heat) — NOT the binding constraint, run bit-identical | — | moore26.c ~3965 |
| interior self-winding trend | trapped radiation deposits more structure in closed shell: inW 1331 vs 1147 open @600t (+16%) — self-sealing exists but drowned by mint loop | — | cavityhold.mjs |
| u16 stale-register mint | grid_next.mass-- gated on stale o->mass: if an earlier phase relocated the mass, 0-1 wraps to 65535 — every unsheltered handoff minted a full register (58x mass/600t). Rule: debit only what the LIVE register holds | — | ledgeraudit.mjs + moore26.c ~4250 |
| cavity self-sealing | bare-wall cavity, radiative confine decay @600t: closed vs open — wall mass +27% (51932/40865), wall winding +25% (5617/4483), interior winding +16% (1331/1147) — trapped flux builds its own shelter | — | cavityhold.mjs |
| shelter vs bombardment | interior mass slightly LOWER in closed shell (6576 vs 6685): trapped radiation winds the walls but erodes interior content — the two effects nearly cancel | — | cavityhold.mjs |
| qConfineVol baryon rule | shelter = one committed bidir pair (winding>=qConfine both dirs) in EACH plane family {3,4}=xy {5,6}=xz {7,8}=yz — volumetric neutrality; default off, moore26_confinevol_set | — | moore26.c confined_shelter() |
| color=orientation test | CONFINEVOL=1: planar cell (2 pairs, xy only) 2048->1689 UNSHELTERED; 3fam cell (pair per family) 2048->1592 SHELTERED — single-plane commitment is still "colored" | — | minknot.mjs CONFINE=100 EVAP=2 |
| meson stability bound | tube+endpoints (mass 512, tubeW 128) stable indefinitely for L<=8 nodes (~<1.4fm); ledger frozen 400t | — | pull.mjs CONFINE=100 EVAP=2 |
| string-break scale | brk fires at L>=10 nodes (~1.4fm axis); L=28 (~4fm) -> 2 breaks -> 4 neutral clusters (hadronization shower) | — | pull.mjs ev6 |
| no static pull | fragment centroids migrate outward post-break; tube stores energy but exerts no measured attraction in static config | — | pull.mjs |
| stale-debit sweep | ALL bare-mass debits clamp to live register: confine decay, mass tax, drift hop, launch, capacitor ev — 5 sites, same u16-wrap class. Matter lattice runaway (326k/10t) dead; ledgers conserve | — | moore26.c, minttrace.mjs L=8 |
| pull converges | TUBETOLL=256: endpoints merge to midpoint lump <10t at every L; tens fires ~4x (endpoints cease to exist). Fracture brk at L>=12, double at 28 | — | pull.mjs |
| double p-transfer mint | new proportional p-transfer + legacy full-p handoff BOTH ran per hop: ni credited ~2p, si driven to -p — crossed-cell trail carried exactly -2048*2^hop (sump3 -3.2e9/20 hops). Unified to one proportional transfer + staged pay clamp + explicit dep debit | — | moore26.c hop relay, coastprobe.mjs |
| inertial transport law | hop prob = \|p\|*255/mass capped at transport rate — v=p/m*c sub-c regime; p follows moved mass fraction k/m always (legacy full-handoff removed); +/-p mergers cancel inelastically | — | moore26.c; pull.mjs TOLL sweep: merge t = 34/21/9t at TOLL 64/128/512 |
| drag is quadratic | coast p(t)=p0/(1+p0*t/(m*2^VISC)): per-hop tax p/2^VISC x hop-rate p/m => dp/dt=-p^2/(m*2^VISC). Fits obs within quantization (V3: pred 141@100 obs 146; 99@150 obs 98). Stopping distance diverges logarithmically — fraction-per-crossing can't park a body | — | coastsweep.mjs m2048 p1024 |
| visc conservation exact | p_residual+ev73 = p0 at every sample: V3 65+959, V4 239+785, V5 500+524, V6 723+301, V7 866+158, V9 1000+24 (p0=1024) | — | coastsweep.mjs |
| Newton's 1st law | VISC=0: lump coasts 23 hops to wall with all 1024 momentum intact — p follows mass register-exact | — | coastsweep.mjs V0 |
| rest via mobility floor | coast freezes mid-grid when \|p\|*255/mass rounds to 0: m=2048 p0=64 V3 parked (25,27) at p=8, stable 3000t+, ledger 8+56=64. p_floor~m/255 scales with mass — heavier bodies park with more residual p and need more to start | — | restfloor.mjs |
| tuner state bleed | _moore26_init does NOT reset qVisc — "V0" arm after VISC=3 arm in same instance inherited the tax (identical trajectories exposed it). Per-arm setter calls mandatory | — | rest2.mjs anomaly |
| terminal velocity | PUMP=2/t vs VISC=4: plateaus ~11 hops/100t=0.11c vs predicted sqrt(PUMP*2^V/m)=0.125c — drive/drag equilibrium real; higher-V arms wall-truncate | — | vterm4.mjs 64^3 |
| p>256 second drain | p>>8 broadcast to live neighbors adds a momentum drain beyond visc tax — fast lumps pay both | — | vterm5.mjs |
| mass shedding speed-null | CONFINE=100 EVAP=2: parked/coast/slow all lose ~0.44/t (2048->1612/1620/1633 @1000t) — evap is motion-blind; mover never self-shelters (transit wear lands on conduits) | — | shed2.mjs |
| chirality exclusion core | qParCore=1: same-sign bondPar refuses merger (ev76=287, two distinct lumps adjacent); opposite bondPar annihilates m2048->0, heat +2048 exact; bondPar=0 merges | — | parcore.mjs / parledger.mjs |
| break chirality mint | fracture mints bondPar +127/-127 summed on fracture cells; aligned -127 seed => bp0 neutral fragment; conjugate adjacency burns ~850 mass to heat | — | breakpar.mjs / breakpar3.mjs |
| dense-decline collision | qNuSplit in armed>=cap path: 2.16M exchanges/800t dense medium; delta nu=64 -> full spectrum, monotone-decaying occupancy tail | — | gibbs4.mjs |
| nu-split collision term | qNuSplit=255: conservative repartition on off-resonant arms; cavity gas seeded nu=64 broadens (packet observed at nu=175 > seed) vs control cascade to nu=1 | — | cavity3d --nusplit |
| cavity ladder spacing | dnu=256/gcd(C,256): C=8->32, C=16->16, C=24->32 (magic size), C=32->8; on-ladder absorbs 2-4x off-ladder | — | action-ladder.mjs c-sweep |
| charge exclusion core | qChargeCore=100: +/+ ram refuses 287x, ends two distinct 1024 lumps adjacent; +/− & 0/0 merge; threshold \|q\|>=CORE both sides | — | coretest2.mjs |
| junction kick no-outlet | qChargeKick deposits impulse but committed-lane congestion refuses its hops — repulsion between bonded neighbors is absorbed, not expressed | — | hardcore2.mjs |
| emergent time dilation | evap escape ∝ hop fraction via stale-target starvation: parked -658/800t vs shuttle -18/800t (~97%); linear, frozen at c, full at rest — tick-budget clock not gamma | — | shuttle.mjs/shuttle2.mjs |
| qPropTime busy-gate | explicit spent-flag decay gate added (fid 37, evap-gated) — redundant on this path; emergent starvation dominates | — | moore26.c |
| post-break jets | qBreakKick: minted endpoints get outward p=endMass>>shift; BK=1 sep 32->63/90t, BK=3 sep 20->63/270t (~4x impulse -> ~3.5x speed); BK=0 drifts together (residual tension ~0.004c) | — | recoil.mjs L=20 |
| internal tempo | txn/cell ~24-36 sustained (w/cell ~1700) vs ~1.5-3 (w/cell ~800) | 3^3 block, 12 committed ch/cell, 400-600t | tempo-scale.mjs, internal-dyn.mjs |
| mass accrual threshold | m~100-130 only above sustained throughput (w/cell ~1700); ~0 below | same arms | tempo-scale.mjs |
| string tension (fracture drain) | sigma = 64 mass-units/link; endMass = 64*(len-1) | saturated tube w=200/ch pair, len capped at 16-step audit horizon | lenbreak.mjs |
| link length (anchor) | ~0.1 fm (range 0.05-0.1) | r_break=12 links vs nature string-break ~1.2 fm | lenbreak.mjs |
| mass unit (anchor) | ~1.4 MeV | sigma: 64 u/link = 0.9 GeV/fm | lenbreak.mjs |
| tick (anchor) | ~3.3e-25 s | link/c — the strong-interaction timescale | derived |
| fragment mass | 704-960u = 0.99-1.35 GeV, lands on light-baryon band | len=12..16 fractures, UNTUNED | anchor sweep |

## Defect network & string phenomenology (regression session)

| constant | value | conditions | harness |
|---|---|---|---|
| decay law | −d𝓛/dt ∝ (𝓛−𝓛∞), slope 1.12 | tangle, mutfric=32, floor-corrected | vinenlaw |
| 𝓛∞ floor vs capgate | 14.6k (gate2) / 63.7k (gate0) | mutfric=64 | friclaw |
| reconnection burst | +4 heat/swap, self-limits ~1470 events | crowding-exhausted | vinenlaw2 |
| burst-only floor | 112.7k then frozen | mutfric=0, swap=128 | vinenlaw2 |
| fragmentation grain | 16 cells (authored trace window) | tube depth 400, qSat=128 | hadron |
| fragment spectrum | −~900 mass/step downstream | L=48: 3840→2964→1983 | hadron |
| sub-threshold remnant | <12 cells never fractures | L=24 tail intact | hadron |
| emergent tension | **null** — tethered = free knot | luminal kick, qString 0/16 | tension |
| singleton parity drift | **resolved — was bug, not physics**: 275/275 → 40/36 ≈ symmetric after scarPar gate | quenched gas, mutfric=8; pre-fix showed ~58:42 (fountain artifact) | fluxq |
| propagation front | 1 edge-hop/tick sharp, bare=carved | 32³ beam ch6 nu=64 | front |
| swarm afterglow | ~75t half-life on ~130-deep lane | 16-wide beam nu=64 | regress |
| lane depth distribution | continuous, NO content attractor — peaks are the (a−1)>>2 unwind staircase × seed depth (400→301/226/170/128/97/73/55/42/32); peaks follow the seed exactly (300→53, 512→121 dominant) | quenched gas t800, seed-depth A/B | kappa probe |
| content-pinning mechanisms | boundary conventions only (qSat bleed, commit floor) — PLUS one authored convergence law: qBathEq (below) | gate attribution arms | kappa probe |
| qBathEq thermal occupation | w̄ = heat>>qBathEq fixed point, seed-INDEPENDENT: seeds 60/300/512/900 all converge to w̄=128 @ H=2048,shift=4 (60→128 via 1.11M investments, 300→129, 512→136, 900→144 at t900 still descending). Bath-DEPENDENT: H=4096→all 16384 lanes exactly 256, H=1024→~64 | thermostat bath, 32³ even cells, batheq-test.mjs | batheq |
| qBathEq exchange ledger | Δwind == ev80−ev79 exactly (1:1 winding↔heat, audited closed arm: −112,403 both) | closed bath, no thermostat | batheq |
| qBathEq cold immunity | T=0: zero events, lanes frozen at seed (300/512 unchanged over 900t) | cold arm | batheq |
| sealed-bath timescale | unheated bath dies on the −1/128 drain (33.5M→2M in 600t) before lanes converge — pinning needs a maintained reservoir | closed arm | batheq |
| heat pool forgetting | bath self-boils to just below vac_floor then goes dark: 3 nu spectra × 2 powers + seed H=1024 ALL converge to h≈61 @ vac_rate=8 — forgets spectrum shape AND power. Emitted nu = delta(h>>3): a point map, NOT a Planck distribution | thermal-forget.mjs, 600t feed + 300t quiet | forget |
| qVacSpec spectral law | emitted nu built in unit steps, continue-odds p=h·254/(h+K), K=1&lt;&lt;qVacSpec → geometric P(nu), bath-set scale. THE unit is the action quantum; K the ONE authored constant | src/moore26.c re-emission block | spectral |
| spectral envelope (measured) | H=2048 K=256: mean=5.8-5.9, log-linear decay 7698/2264/1629/1194/673/492 per 4-nu bin — IDENTICAL to ~0.1% across 3 input spectra + pure pool (feed absorbed to ~25/3000 survivors) | thermostat bath, vac_rate=8 | spectral-forget.mjs |
| point-map control | delta at ~250, 9999/9999 in spike, 0 envelope; ev51=313M vs spectral 12.4M (~25x gentler) | same bath, vacSpec=0 | spectral-forget.mjs |
| qVacSpec=15 derived law | continue-odds (h−vacFloor)/h — floor IS the coupling, zero new constants. Predicted mean = h/floor; measured in-flight 13.0 @H=2048 (pred 16), 19.9 @H=4096 (pred 32) — tracks after ~0.7 survival attenuation | thermostat bath | derived-spec arm |
| Einstein B coefficient | 0.40 stim / arriving line-quantum / tick — linear (75,166,321,646,966 at k=1..12), intercept 0 (A_line=0, stimulated-only line), off-resonant null | wound emitter nu*=33, pumped | bunch-test.mjs |
| pool-driven stim | ev17=13/400t with NO probe — the pool's own nu=33 tail stimulates the emitter | emitter in spectral bath | bunch-test.mjs |
| bunching (1+n) term | regrounded as FINAL-STATE selection: emit ∝(1+n) per channel-mode, join at mode nu; occupation = packets+incipients (standing cloud). SELF-ORGANIZED CONDENSATE measured: ML+BC ring cloud@nu* 530→777 (+585 flight) ≈ 4× injected train, then register-ceiling collapse | torus ring C=32, sub-ladder w=600 (line 37>nu*=32) | cavity-bunch.mjs |
| worn-lane wear exemption | lanes at winding≥qWornGate (16) ride toll-free — paving toll only on unpaved lanes; restores exact-nu arrival at structure (boundcond family fix) | regression: B=0.40 unchanged, boundcond primed merge refires | boundcond-test/bcdiag |
| cavity mode lifetime | sub-ladder torus ring holds mode ~200t+ (cloud@nu* 226→57→19 no-pump); with (1+n)+boundcond pump: grows 4× past injection before uint8/cap collapse | C=32, TTL=40, arm_burst=8 | cavity-bunch.mjs |
| ν² mode density | bit5 = sum of 3 independent unit-step walks (the 3 space dimensions) → spectrum flips monotone→peaked: mean 31.4, mass at nu 28-48 vs predicted Wien peak ~2ν̄=32 | derived law, H=2048 | modedensity arm |
| P-symmetry of production | corr(dir×bondPar) = ±1.000 exactly, mirroring parent ordering — 150 scar productions, zero exceptions: chirality replayed from parent-side provenance, mirror process at equal rate | 3 axes × 25 trials × 2 orderings | bondpar-census |
| member-lock fraction | 167/685 pairs within \|a-b\|≤2 | same census — most committed pairs run imbalanced members | depthhist |

REGIME NOTE (funded wear): lane paving still +1/arrival but the
nu-POOL pays — CORRECTED (dedx --v=64 falsified the amortization
claim): pool=v*nu decrements 1/hop and floor((v*nu-1)/v)=nu-1
drops EVERY quantum's nu by 1 while the remainder (v-1) dumps to
heat (ev52) — an unpaved hop strips v energy units from a
v-quantum swarm (1 to winding, v-1 thermalized): the toll is v x
MORE dissipative in total energy, not amortized. Only the count
drip amortizes (decay=1 removes 1 quantum at any v). The
warm-lane constants (6.22/8.53 depth, ~35t half-life, 100-120t
extinction) were lone-quantum conditions and remain valid there;
swarm economics is a separate, MORE dissipative nu regime.

## Chiral burn, recapture & Bell corridors

| constant | value | conditions | harness |
|---|---|---|---|
| P/C/CP structure of contact annihilation | burn iff sign(q·bondPar)<0, side-independent, rate 4·\|q\| mass/60t; P and C violated maximally, CP preserved — the weak pattern | chiral lumps vs ±20 charge, 6 faces | chiral-burn.mjs |
| environmental chirality selection | sustained ±20 charge bath eliminates the mismatched handedness entirely by t40 (mirror-consistent); finite reservoir burns 4\|q\| per lump | 6 isolated lumps, mass=400 | chiral-select.mjs |
| range-2 mutual annihilation | instant: both masses zeroed same tick; the dying cell still annihilates its partner (no rescue window for charge burn) | ± lumps at x,x+2 on shared conduit | chiral-select mutual arm |
| earned-bath chirality selection | even-cell launchers (mass+dd, seeded bondPar) deposit sign(emitters) bath on trailing anti-diagonal; opposite-handed off-plane lumps burn ~55% (capacity-limited), mirror-consistent; mixed emitters -> chiral DOMAINS | — | chiral-feedback.mjs (pre-transpar arm) |
| transit soil (qTransPar) | conduit keeps transiting lump's bondPar — endogenous loop verified: knots+h -> conduit +127 -> -h lumps 180->117 vs +h 594 fed; mirror for -h; tp=0 control null; alternating knots -> alternating conduit record | — | chiral-feedback.mjs |
| odd-cell launch reachability | mass launch is EVEN-cell-only: all odd paths end in continue before the launch block (be<0 momentum gate ~2589, relay continues, block boundary at ~3090); odd cells need momentum to relay, never launch | — | code audit + chiral-feedback arm C |
| moving-population selection (conveyor) | earned bath +19 on trail emitter burns a transiting opposite-chirality 100-knot ~85% (93->12) in ONE hop; mirror-consistent; pool single-shot (burn drains charge to 0), equilibrium-capped ~19-27; aligned chirality + no-bath controls null | — | chiral-amplify.mjs |
| relay boundary stall | knots refuse the +y relay hop at ny>=QHeight — closed orbits pile up at the edge (same-sign merge / opposite-sign annihilate); torus wrap does not apply to relay direction | — | chiral-amplify.mjs attempt 1 |
| transit gate (qTransGate) | conduit bondPar gates relay transit: mismatched lump held at wall (mass intact, pure segregation); matched chirality + virgin lanes pass; refused transits cannot re-soil — the record protects itself | — | chiral-amplify.mjs gate arms E/F/G vs C/D |
| charge-gated wall (dead end) | gating transit on conduit charge is vacuous: the burn drains the gate's own register same tick — gate arms identical to ungated | — | chiral-amplify.mjs v1 |
| wall breach (transgate + creepYield) | refused knots bank creep; at creep>=yield rupture through once AND flip the wall's soil to their own sign (transit completes -> stamp fires); yield=0 absolute, yield=2 breaches ~2 assaults | — | unit probe |
| conduit bondPar provenance | TWO writers share the register: transit soil (matter chirality, +-127/transit) and confirm accrual (incipPar direction parity, +-1/confirm, saturates ~127) — the gate cannot distinguish them | — | moore26.c ~4223 |
| wall flux-competition | earned-corridor walls under ++-++- assault: yield=0 permanent (0 minority crossings); yield=4/2 breached per-assault and flipped — wall sign tracks last transit; majority then stalls at flipped walls; bath pool drains at first breach (~t140) | — | chiral-amplify.mjs Y0/Y4/Y2/G0 |
| discrete-symmetry table of the burn | q*bp invariant: P-odd, C-odd, T-even (bp is direction-tally=helicity-like), CP-even, CPT-even — self-consistent CPT conservation; CPV must live outside the contact channel | — | analytic + chiral-burn.mjs census |
| stirred-gas census | closed 32^3 box + thermal re-aim every 15t: sym N=48 walls -> 31/48 knots, flat -> 36/48; +2/3 bias -> +3185/-1587 survivors, bias preserved ~2:1, no amplification | 800t, tp=1 gate=1 yield=0 | chiral-gas.mjs |
| density inversion of walls | N=12: walls==flat (10/12); N=144: walls kill MORE than flat (82 vs 68 deaths) — saturated soil pins combatants in contact; free space is the segregation enabler | sym, stirred | chiral-gas |
| Sakharov null | residual chirality \|D\|/survivors = 0.04-0.10, always below 1/sqrt(N) fluctuation scale — +-pair annihilation is C-symmetric, transports seed fluctuation only; only C-odd channel is charge*bp burn | all chiral-gas arms | chiral-gas |
| charged-bath asymmetry | maintained half-box q=+-20 reservoir on sym N=48 gas: residual D=+0.57/-0.57 of survivors (mirror-exact), sign tracks bath, ~3x the 1/sqrt N floor — asymmetry GENERATED only via the C-odd burn channel | 800t stirred, bathReseed | chiral-gas |
| minority remnant | disfavored chirality is burned to ~4 knots/~650 mass then persists to t800 — pinned behind soil walls in uncharged territory; flat-box remnant smaller (walls protect the pocket) | same arms | chiral-gas |
| recapture gate (qParGate) | tagged absorber refuses parity-mismatched confirms (absW pinned, ev82 declines, counter-parity recoil -> real mass +36 on ring) — but incipient expiry->heat is a parity-blind dominant sink; no streaming radiation possible | ch6 ring, mono-parity train | recap-gate.mjs |
| radiation parity tag | packetPar = direction parity only (ch\&1 at every birth site); emitter bondPar never stamps radiation; incipPar inherits at arming | code audit + recap arms | recap-gate.mjs |
| rail radiation vacuum | qRailGate relocates arriving packets onto the node's deepest pair channel (tiebreak -> odd member), skips negotiation + transport decay — ~62% of a mono-parity train persists 400t as a counter-stream; streaming exists ONLY on rails | w=64 ring, railGate=64 | recap-gate |
| vertex on a rail | tagged -127 detector: detW flat + decline debris; matched/untagged: +30 winding — gate works but most rail flux bypasses negotiation | same | recap-gate |
| string-break head rule | >=12-node tube w/ pair>=qSat fractures ONLY at a head (unsaturated upstream); closed rings immune UNLESS an asymmetric cell nominates a head — drains min(w,64)/pair/cell, mints (drain-128)/2 mass+charge at endpoints | w=256 ring + w32 det cell | recap-gate accident |
| dial persistence across init | q* globals survive moore26_init — skipped setters leak prior arm values into controls | recap-gate arm D | recap-gate |
| 0nbb flip null | qParFlip 0..255 inert at tagged vertex: flip writes n->incipPar (next buffer), gate reads o->incipPar (current), decline consumes same-tick — forbidden recapture rate = 0 at all rates | ring+det, gate+ML on | recap-flip |
| offer pipeline | ~228 incipient-mints/400t at detector (ev5 counts incipNu=0 paperwork), ~1 real offer reaches confirm — gate consult is ~0.5% of arms | same | recap-flip |
| sterile wire (flight sector) | railGate < pair-mm -> arm=0, 100% stream persistence 400t, gate inert; in-flight parity evolution invisible without a vertex | railGate=32 w=64 ring | recap-flip v2 |
| crossing-section | qRailSigma meters vertex rate: arm=0/32/107 at sigma=0/16/64; stream attenuates via negotiation events not tolls | same | recap-flip v2 |
| forbidden recapture | detW +30 ONLY with in-flight flip=255 (0 at <=64) at mismatched tag — pg=0, the arriving offer was already matched; collective lockstep flip -> thresholded rate | same | recap-flip v2 |
| rail threshold strictness | mm>railGate strict — cells at exactly railGate aren't rail; they cross over when confirms grow the pair (self-saturating vertex) | v1 det absorbed once then railed | recap-flip |
| beam helicity Markov | steady-state -parity fraction = asym/256 (measured 0.000/0.332/0.500/0.668/0.997 at asym 0/64/128/192/255) — damped toward 1/2 by collective merge | rail ring flip=255 | recap-cpv |
| CPV in mixing | R+(a)=R-(256-a) mirror-exact; conjugate forbidden-recapture rates equal ONLY at asym=128 — CP violation = asymmetric in-flight evolution rates | same | recap-cpv |
| net parity register | packetPar = #+ minus #- (was collective sign); merges keep the count, offers sample n+/n — mixture is the state, arming is the measurement | engine change | recap-cpv rerun |
| mixture decoherence | beam minus-frac 0.34/0.50/0.61/0.84 at asym 64/128/192/255 — real mixture, damped toward 1/2 by population dynamics | rail ring flip=255 | recap-cpv |
| CPV under mixture | R+(a)=R-(256-a) exact; per-offer sampling gives pg=2 minority-handedness declines | same | recap-cpv |
| remnant-conduit phase wire | fractured even-head tube (L=22): remnant cells stay node_live, Jacobi phase blip traverses 19 hops in ~4-5 ticks (~5-6c); cliff measured directly via arm-time sweep dt 0-8 | — | bell-suiteA arm5 |
| offer-torque semantics | qOfferTorque is a right-shift divisor (smaller=stronger); pull=(dp*ic)>>tq per armed incipient pulls phase TOWARD armed op — op=0 is a dead zone; torque needs incips standing across a buffer swap (reads ic from next, INU/born from current) | — | moore26.c ~4775 |
| outcome-only wire (Regime B) | armed offers at ANY in-window op saturate remnant phase into wrap-valley ~480-505 (&255 ~228-249) — binary "disturbed" signature, no op-sign information | — | bell-suiteB arm5 |
| remnant live halo | conduit paves a ~1-cell radial live collar — a 2-cell axial midpoint cut attenuates the wire (dNS 0.386->0.143) but a 3-cubed slab severs it completely (dNS=0) | — | bell-suiteA arm6 cuts |
| internal-switch seal | replay with Bob's angle flipped -> Alice outcome bit-identical, 0/300 mismatches | save/restore at latch | bell-internal-switch --mode=leak |
| latch bias | 0.45-0.53 across 6 taps @N=500 | quasar zone parity bits | bell-internal-switch tp0 |
| butterfly flipRate | mass/phase/flux/pack = 0.000, heat = 0.61 @T_past=60 | +1 heat unit perturbation at t=0 | bell-internal-switch --mode=butterfly |
| zone correlation decay | heat tap I(i:j): 0.0000 -> 0.0068 -> 0.0037 -> 0.00004 @tpast 0/60/180/400 | rise-and-decay as past cones cross then dilute | bell-internal-switch sweep |
| internal-switch S | <=2.04 at every T_past x tap cell | internally-latched settings, N=500/cell | bell-internal-switch |
| endpoint deafness | massive fracture endpoints refuse ALL offers (12/12 ch, catch=1, direct inject) — remnant cells are the working detectors (~19%/tick/probe arm, catch-roll channel+attempt salted) | — | bell step-0 |
| Bell numbers | LHV baseline S=2.066 (9/16 inclusive gate at qPhaseGate=64, marginals 0.5625); timelike wire S=3.373 dNS=0.686 at dt=8; rotated-curve tilt asym=+0.313, S_rot<=2.00 | — | bell-arms/suiteA/suiteB |
| rand_site replay hazard | moore26_clear resets qTick=0 -> identical (site,salt,tick) hash streams replay deterministically; coordinate replay attenuates S (1.603 vs 2.066) | — | bell-arms arm2 |
| committed-medium wave (qVacPol) | remnant conduit carries a discrete flux/fluxV wave with conjugate momentum: oscillatory (rings +-1600 at free end for 100+t), propagates ~0.25 cells/tick (deg=2 1-D chain, shift=4), ~1.6%/tick resistive loss; endpoints reflect | — | vacpol-probe/modes |
| conduit mode lifetime | seeded half-sine mode (sin(pi s/20)) holds spatial coherence ~20-30t then disperses — a heavily damped resonator, not a sharp cavity; bare uncommitted vacuum still carries nothing (deg=0 freezes fluxV) | — | vacpol-modes B |
| conduit-carried bond (rel-link-1 local Litmus #5) | covariant frame F1^-1·(Πu_link)·F2 exact while conduit intact (matched gB^-1·gA every coherent tick); L_coh = conduit lifetime: decay-gap break ~sep 18 at tau=15/r8, scramble break ~sep 26 at 64 roamers (tau>=30); traffic double-edged (roamers 8->64 extended coherence 50->129 ticks at tau=15) | N=16 FCC, pair dF0=k, sep rate 0.5/tick, trail=last-traversal element+decay | rel-link-1 |
| cuboctahedral shell 2O-gauged spectrum (rel-link-1) | gauged op: 6 levels all complex-degeneracy 4 (24=6x4, spinor multiplets only); eigenvalues {1.268, 2, 3.268, 4.732, 6, 6.732}; scalar control degeneracies {2,6,6,10} (ordinary irreps); FFT of local wave evolution resolves all 6 lines (w=acos(1-a*lam/2), a=0.2, match <1%) | 12-vertex cuboctahedron (FCC edge vectors), psi in H~C^2, edge-pi gauge, Jacobi eigensolver 48x48 | rel-link-1 |
| 13-site FCC ball 2O spectrum — full {2,2,4} ladder (rel-link-1) | 26 complex modes = 3Gamma6 + 2Gamma7 + 4Gamma8: 5 doublets {2.587,4.0,7.035,8.0,26.378} + 4 quartets {3.268,5.268,6.732,8.732}; Gamma7/8 match 4+w+-2, 4+w+-(1+-sqrt3) to 4 decimals; all 9 FFT lines resolved (<1%) including core-dominated mode | core vertex + radial edge-pi bonds w=2 (Gamma6 Schur probe), Jacobi 52x52 | rel-link-1 |
| chiral membrane confinement (eos-wall) | bondPar=-1 soil wall (qTransGate=1) seals +1 handed mass exactly — zero leak, zero minting in rigid control; -1 lumps and unhanded mass pass freely (~180/t antimatter drain; ~4k/t unhanded) | 64^3, -1 soil shell at Chebyshev h+1, maintained soil per tick, drain moat at d>=h+1 | eos-wall B/C |
| packed handed core cohesion (eos-wall) | self-coarsens to compact blob, occupied-cell rho ~158-176 (seed 256), mMax ~8-15k; wall denials ~4/tick, creep 0 at any J in {64,128,256} — no wetting, P~0 in self-bound regime | compressible arm parCore=0, jitter thermostat | eos-wall A |
| committed-core degeneracy pressure (eos-wall) | transGate denial rate 4.5 -> 48.8 -> 42.9 /tick vs rho_geo 95 -> 133 -> 284 (cell rho 158 -> 257 -> 553), saturates ~45-50/t once mMax pins 65535 cap at h<=6 — SUPERSEDED: mMax=cap was the scan-order packing artifact; v7 below is the corrected ladder | compression ladder h=8->4, claimed mass redistributed, qSat=255 | eos-wall D v4 |
| wall pressure is surface/drive-set (eos-wall v7) | P=F/A_odd flat-to-declining 0.565/0.557/0.541/0.497/0.404 denials/t/site across 7x compression (stage-start rho 127->855); total force tracks wall AREA (~0.4-0.6/site at J=64), thermal branch F~J^0.4; mMax peaks 13.8k — u16 cap never engaged | constant-mass ladder (top-up to 623k/stage), odd-cell jitter, even-only soil wall | eos-wall D v7 |
| EOS attrition channel | parity-shedding dominates burn: agitation clears interior bondPar -> re-landed mass is unhanded -> passes -1 membrane; drn0 ~500-1000/t vs drn- ~300-550/t; legs shed ~50% regardless of top-up | same | eos-wall D v7 |
| 2O LHV orbit optimum (rel-link-2 A) | CHSH max over all 48^4 settings = 2.0000 exactly (LHV bound saturates, never exceeds) for oriented/sheet/diagonal bonds x masked/live-sheet reads; masked E(delta) is TRIT-valued {+1,-1,0} on the 24-orientation orbit (4+4 classes nonzero); live-sheet distinguishes conjugate lifts, max \|E(d)-E(-d)\|=2.0 | endpoint book F_B=R*F_A, balanced body-diagonal-z partition | rel-link-2 A |
| joint-record transport decorrelation (rel-link-2 B) | delivered S: 2.0000 at mint -> 0.175 after T=10 independent walks (mean sep 6.1 links); endpoint book unusable without conduit tracking | 16^3 FCC, K=4000 pairs, distinct-observable argmax settings | rel-link-2 B |
| conduit signal channel (rel-link-2 C) | outcome-parity stamp (gA*i if +, gA if -) propagated 1 link/tick on maintained corridor: S(dt)=2.0000 pre-arrival -> 4.0000 ALGEBRAIC MAX post-arrival (fSig argmax [0,4,0,13]); marginals flat (dNS~0.05, outcome-only signal); severed conduit restores 2.0000 | sep=8/wing corridor, maintained trailEl records, K=4000 | rel-link-2 C |
| sequential element reads (rel-link-2 D) | order-sensitivity iff commutator non-central: k,j -> masked 0/48 live 48/48 (-e commutator invisible at rotation level, fully sheet-visible); diag20,k non-central -> masked 48/48 live 24/48 | exact over all 48 frames, preserves-F vs mutates-F | rel-link-2 D |
| mode-projection incompatibility (rel-link-2 E) | site x multiplet projectors on 13-site ball: max \|\|[P_i,S_x]\|\|_F = 1.054 (multiplet 7 x site 3); unrecorded site read dephases multiplet alphabet to dim-weighted uniform {1/13,2/13} (L1 shift 1.538); \|P*S psi\|^2=0.0128 vs \|S*P psi\|^2=0 | ballAdj w=2, Jacobi 52x52 eigVec, pure-JS projective reads | rel-link-2 E |
| lump clock-shear profile (clock-shear) | per-cell spent fraction by axis-layer in a kicked wound lump: 0.10-0.15 trailing body, 0.20-0.24 center, 0.28-0.35 leading edge, ~0.5-1.0 vanguard — forward gradient ~2-3x across the body, steepening into the eroding spray | R=3 wound lump (123 cells, m=256 w=96), thrust-probe 3^3 kick on momentum[3]=(1,1,0), propTime=1, 40t | clock-shear |
| lump "translation" is wave erosion (clock-shear) | mass centroid moved d~0.1 cells/40t while forward spray erodes +diag; kick-all (p on every cell) sprays into ~80-cell diagonal wake — no rigid transport at any protocol; interior cells spend 10-22% of ticks | same + kick-all control | clock-shear |
| shear decay consequence (clock-shear) | body-region evap decays 159 (propTime=1) vs 163 (propTime=0) — ~2.5% suppression, matching ~230 spent-ticks x ~5% draw skip | bare lump twin, confine=1 evapShift=2 | clock-shear |
| ΔF-membrane selectivity (rel-link-3) | painted set P blocks exactly P per arrival (equality test): +sheet band yields transmitted flux that is EXACTLY -sheet (166/166 entries); seal48 = perfect boundary (0 escapes, 0 entries); selectivity exact, not statistical | 16^3 torus, twin painted planes x=4,12, 64 roamers, 400t | rel-link-3 |
| membrane pressure front (rel-link-3) | partial paint piles roamers at the wall: adj density 19.5-20.2 (doublet/Q8) vs 6.2 open — the queued crowd retries channels, so escapes RISE under partial paint (47 vs 36); disordered speckle paint leaks 3x uniform | same | rel-link-3 |
| ΔF block spectrum (rel-link-3, exact) | blocked channels per walker frame are quantized coset intersections: \|P\|=1 -> {0:36,1:12}; Q8 -> {0:24,4:24}; sheet band -> flat 6/12; all-48 -> flat 12/12 | Cayley-exact, no dynamics | rel-link-3 |
| fracture remnant persistence (bell-remnant-switch) | painted 22-cell winding tube (192-320/cell, ch6/7) -> string-break mints two product lumps (x~68-71 / 76-78): 14 live cells, mass 640, stable >=120 ticks | 256x8x8 bar, phase_gate=64 arm_burst=8 vac_rate=8 breakkick=4 | bell-remnant-switch ens |
| remnant joint record (bell-remnant-switch ens) | product-lump wing aggregates: mass corr(A,B)=0.73, spread corr=0.76, cell-count corr=0.53; fixed-cell winding alphabet = 1 scalar/wing, incipients empty | N=2000 stochastic-paint fractures, tsettle=20 | bell-remnant-switch ens |
| uniform-setting LHV orbit on remnant registers | S_max = 1.842 over all (obs,obs)x(obs,obs) median-split quadruples — joint record does not saturate the classical bound | same | bell-remnant-switch ens |
| remnant-latch S lift (setting-source coupling) | remnant latch (wing features -> settings): S = 2.374 (I(i:j)=0.32, dep=0.84); scan optimum S = 3.732 at latch=(A.m,B.mx) obs=[m,mx\|mx,sp]; external latches stay 1.75-1.86 | same | bell-remnant-switch ens |
| counterfeit audit — conditioning cannot mimic QM (bell-remnant-switch ens) | 0/6000 latchxobs configs pass the full Bell dashboard (\|S-2.828\|<0.12, all \|E\|~0.707, P(a,b) flat, I(i:j)<0.02, marginals flat); best approach S=3.14 with flat settings but broken cells (-1.00/0.77/0.70/0.66); every conditioned latch pair leaves P(a,b) nonuniform | N=2000 ensemble, median-split observables | bell-remnant-switch ens |
| remnant angle law E(theta) (bell-remnant-switch dir) | sign(wA.a).sign(wB.b) on wing winding vectors: +0.90@0deg, +0.33@45deg, -0.41@90deg, -0.98@135deg — ~cos(1.2*theta), E(45)=0.33 not 0.707; axis orbit S_max=2.0000 | N=2000, 13 FCC directions, tsettle=20 | bell-remnant-switch dir |
| covariant conditioning verdict (bell-remnant-switch dir) | symmetric directional latches: cells balance (\|E\|~0.95-1.00 all four) but conditioned S_max=2.010 — symmetry restores the bound; 0/24336 pass the counterfeit audit | same | bell-remnant-switch dir |
| packet transport = 1-hop offer (bell-remnant-switch cast) | free packet hops once then converts to incipient (bind) or heat (decline); phase gate op=nu*age within 64 of site.phase clips nu=32 carriers after ~2 hops; winding lanes absorb launched packets; no directed relay found | 256x8x8, phase_gate=64 vac_rate=8 | bell-remnant-switch cast |
| odd-sublattice inertia law | hop rate ~ p/m per tick, saturating at 1 odd-site/tick for p>=m — identical v at equal p/m across m=200/400/800 (v=0.65 @p/m=0.31, 1.09 @0.63, 2.0 saturated x+y units) | N=32 conveyor, momentum[pair3], mom=255 | inertiasweep |
| mass launch quantum | k = min(mass>>4, \|p\|>>2) per tick bled through the shared conduit; knot walks by directional unwind/wind (mtilt=4 trailing-edge exemption) | code: moore26.c:3419, ~5522 | inertiasweep |
| per-hop wear toll | pool-1 nu per hop, remainder -> heat + winding+1 — FUNDED, exempt on worn lanes (winding>=qWornGate); earlier "-5/hop" reading conflated toll + catch truncation | moore26.c:1296 | chunkseam |
| riding descriptor capacity | bondPar signed ~8-bit magnitude rides the relay bit-perfect (bp=85, 14+ hops) + stamps full value on crossed conduits (qTransPar); phase/charge/dead-regs do not ride | N=32 conveyor bp=85 | tagconveyor/relaycarry |
| conduit does not travel | committed conduit never re-forms between/ahead of a moving pair: sub-luminal share drains donor p3 500->83 into partner, partner escapes at its own p/m — bond snaps <5t | m=800 p0=500 share>>4 | bondcohesion |
| dead-register persistence condition | ~312B/odd cell free across 12 fields, but rescan_live memsets processed-but-dead chunks — storage requires >=1-chunk quiescent margin around live traffic | moore26.c:1005 | deadreg |
| absorption momentum sink (closed) | packets never arm on odd cells — confirm/reflect/catch kicks booked onto the even conduit and died there (conduit \|p\| sat 22, knot p3=0, no motion @40t); qCatchRecoil=1 routes impulse to odd mass neighbor: knot p3 10->34, drifts | m=800 knot, ch6 conduit injection nu=96 | catchrecoil |
| desc[] payload (M26_DESC_BYTES=256 default) | dead-by-construction field rides complete handoffs bit-perfect (0xDE..0x42 over 10 hops); absent from node_live, setter skips mark_chunk so desc-only chunks freeze | m=200 conveyor | inline node |
| coasting Newton-1 (re-confirmed) | odd knot m=800 p3=500 coasts 16 cells with p3 exactly intact; ambient 80-packet/tick even-cell bath adds zero drag — off-shell/thin bath never couples | p/m=0.63, cr=1 | catchrecoil |
| radiation-pressure convergence (thruster, not shadowing) | two 12-cell odd plates converge gap 8.0->1.0 under exterior-only injector-chased flux (cr=1); flooded-interior control diverges 8.0->13.1; solo plate +3.5 — independent thrusters, dark gap authored not cast | N=32 plates s=18/26 m=400/cell nu=96 | platecasimir |
| live DH corridor on desc[] | clean E=+-0.7070 -> S=2.8281 (Q2.8 floor, = probes --quant=256); uncoordinated 8-bit tags: 9/240 collisions dilute S to 2.781 | N=32 conveyor corridor, 4 tags/trial, m=400 p=500, 240/240 met | desc-bell |
| heralded swap on desc[] | S_cond=2.69-2.74 per sector (all violate S<=2); uncond~0 both arms; 11.9% collision floor at 8 tags/trial | N=32, two lanes, counter cluster z15/16, m=400 p=500, 160/160 met | desc-swap |
| desc bath which-way limit | S~1.36-1.38 at nb>=2 (zz basis E~0.68, xx dead); evictions 564->5398, heat ~1e2 | N=32 corridor, kick=0.2, envs on lane(0,17), m=400 p=500 | desc-bath |
| desc eraser reversibility (256B format) | full revival through nb=10: S=2.71/2.73/2.67/2.66 at nb=2/5/6/8 (env0=3), 2.57/2.59 at nb=9/10 (env0=1); evicted norm banks to desc_heat (evictions ~5e3 at nb=8) — graceful, not a cliff. Old 32B cliff: nb<=2 revived, nb>=5 hard floor S~1.37 | N=32 return-leg uncompute, kick 0.2, envs stable; nb>=9 needs --env0=1 (turn-hop>=13 hits the openbox=3 rim at y=29 — conveyor geometry limit, not descriptor loss) | desc-eraser |
| desc[] widened format (campaign 4) | 256B: b[0..2]=nx,ny,nz, b[3]=nt<=16, b[8..23]=16 u8 tags, 38 slots x 6B (int16 Q8.8 amp + uint32 16x2-bit word) in {X,Y,Z} order; M26_DESC_BYTES compile-time switch | moore26.c, script/lib/desc.mjs shared codec | spin-dimer/path-bell |
| desc_apply_frame total on 2O | conjugates all 3 blocks per world axis via M26ROT[g][ax] — zero Y-leaks; xy+yz path g32 (Z->-X) returns the B1 setting: S=2.8281 via --arm=xyp (old {Z,X} format leaked -1 here) | N=32 path-bell corridor | path-bell --arm=xyp |
| qDescForce Heisenberg contraction | dot from C_AB=<sigma_A.sigma_B> when both records nonzero: \|uu>=\|T0> +4 repel exp0=0; \|ud> -4, 128 nu shed; \|Psi-> -12 = 3x force (+96/tick), 184 nu exported = 8 photons x 23 nu after the -1 hop-1 toll (100% of emitted, conduit decommits at w=24 after 4 shed ticks), Etot=4336 bit-exact | Meissner-locked w0/gf=120, m=2048, sc=10, vf=1 | spin-dimer --mode=desc |
| qDescDecoh density decoherence | dial (mode<<8)\|ang: ang=1/256-turn kick (fsin8 LUT, no floats); mode1=Z-deph, mode2=iso 3-axis; occ = 26-nbr scan (mass>0/heat>0/winding>=qCommitMin), occ==0 strict no-op — lone carrier record BYTE-EXACT; bath tag e=128+hash32(ni) into 128..255 (disjoint from birth tags); Src/Dst unitary kick; evicted amp^2>>8 -> ev87 entropy counter only (never heat/Etot) | singlet w-floor: 56 -> dot=-4 (zdeph, = \|ud> floor, exp0=103), 104 -> dot~0 (iso, exp0=24); vacdc = exact DFS (shared Z-bath: C_AB=-3 untouched); mode1 dephases about world-Z via oddFrame map | spin-dimer --mode=decoh |
| desc-cliff slab arm (bath-vs-CHSH) | parked rho heat cells x L dwell ticks = rho modes kicked L times COHERENTLY: mode-1 S tracks sqrt2(1+cos^rho(L*th_eff)) to ~1% (ang=8 -> th_eff=atan(49/251)=0.1929; the 0.475 @ rho=1,L=12 is cos(12th)<0, the 2.04 @ rho=2,L=12 is cos^2(12th)>0 — not faster-than-unitary decay). --fresh cycles distinct cells/tick -> tracks independent-mode cos^N; mode2 iso ~0 by N>=32 @ rho=8 | path-bell corridor, ang=8, trials=4-6 | desc-cliff --arm=slab [--fresh=1] |
| desc-cliff eraser arm | return-leg uncompute revives: S_rev=2.78/2.77/2.71 @ N=8/16/32 vs S_direct~2.4/1.8/1.4 — forward decay ~93% reversible entanglement; ang'=256-ang gives s'=-s,c'=c bit-exact (fsin8 folds) | same geometry, inverse kicks on same etags | desc-cliff --arm=eraser |
| shared-bath DFS — VERIFIED | true 3-block \|Psi-> singlet (Y=iXZ, RY2 applied PRE-holonomy in memory at benchB via probed M26ROT[g]): S=2.80-2.82 @ rho=1 (N=1..6) and 2.74/2.72/2.63 @ rho=4 (N=16/32/48) shared kicks — (Z_A+Z_B)\|Psi->=0 exact under same-etag kicks; parked-term ceiling 2^(rho+1)+1=33<=38 means rho=4 DFS never hits capacity. Earlier dips (S=1.35, then 2.27) were harness bugs: \|Phi+> mint + empty Y + pre-dwell RY2, then a 50-term repack clip | 4 mutual-neighbor cells, mode1, ang=8 | desc-cliff --arm=dfs |
| stable-facts threshold (S_rev<2) | fresh-mode eraser crossings: (mode1,ang16) S_rev 2.099->1.917 between N=12-15 (ev87 0->166/tr, nt hits dict cap 16); (mode2,ang8) 2.005->1.740 between N=8-10; (mode2,ang16) 2.59->1.679 between N=2-4, S=0.0000 @ N=15. mode1,ang8 does NOT cross by N=15 (2.61) — pruned s^k tails too small | rho=1 fresh cells/tick, trials=6 | desc-cliff --arm=eraser --fresh=1 |
| razor arm (planted-fault commit) | local scalar commit at benchA (sample +-1 -> definite Z-eigenword on the SAME shared tag) severs the joint contraction: S=0.0000 exactly (29-31 meets) — no middle ground where classical correlation survives; dropping X/Y alone is NOT a commit (corridor contracts Z-blocks only, S stays 2.8281) | L=0 vacuum corridor | desc-cliff --arm=razor |
| ev87 sub-LSB blindness | moore26 books evicted norm^2 as (amp*amp)>>8 — any term \|amp\|<=15 books 0 (225>>8=0); rho=8 mode-2 rows evicted weight-3 terms (amp~2-10) while ev87 read 0. Clean-room spec banks UNSHIFTED amp^2 in u64 | desc_kick_axis eviction paths | contractive-descriptor.md sec.4 |
| desc_clean contractive cert (Q1.14) | d\|\|q\|\|^2 <= 0 bit-exact on ALL 10,000 random kicks over 84 records (dict-full, colliding-word, GC-reuse stress); merge-i64-then-sshift14 makes Parseval unconditional — the spec's colliding-word case minting +371 norm^2 under termwise truncation banks correctly | desc_clean module, W=8 | test_desc_clean --arm=fuzz |
| desc_clean tag swap | 64 pairs minted on 15-bit (site xor counter) tags: 0 unintended collisions, contract=-12 on all 64 (no 8-bit collision floor) | 256B format | --arm=swap |
| desc_clean S_rev<2 thresholds (exact Udag) | fresh eraser: (1,16) 2.0896->1.8589 at N=12->15; (2,8) 2.0929->1.7859 at N=8->10; (2,16) 2.8042->1.9880 at N=2->4; (1,8) none (2.64 @15). Same windows as moore26 but mode-2 (2,16)@N=4 revives 1.988 vs 1.679 — reversed-axis Udag removed imperfect inversion | rho=1 fresh cells/tick, trials=6 | test_desc_clean |
| universal collapse law (parameter-free) | all 32 eraser rows fit S_rev=sqrt2(2-fF) mode1 / 2sqrt2(1-fF) mode2 with \|resid\|<=0.05 (fF=evF/norm2_active: /2/3 norm2 mode1, /norm2 mode2). f=(evF+evR)/norm2<=1 always (max 0.9942) — contractivity forbids f>1. Fresh mode-2 slab = 2sqrt2 cos^2N(th14) to 4 decimals | rho=1 fresh, ang 8/16 | test_desc_clean --arm=eraser |
| desc_clean post-audit bugfixes | DC_ROT[48] restored (missing {2,3,1} @ idx35 had shifted edge pi-rots, left {0,0,0} @47); dc_birth_tag was 14-bit odd-only (n vs n^1 collision) -> full 15-bit; dc_store zeroes term tail; 6x ftot reporting bug found (ev over trials / per-trial norm) | f4025cd audit | test_desc_clean check_rot_table |
| DFS dark condition (clean-room) | dark in stored coords iff ROT[fA][2]==ROT[fB][2] SIGNED (world-Z hits local \|ROT[f][2]\|-1 with sign) — (ni,world_ax) hashing shares the tag but darkness also needs the signed map to match. Dark pairs (0,0),(17,17),(0,17),(2,2): S=2.8148 @48 shared kicks, ev87=0, termsB=33. Boundary (0,38) ->1.41 (Z_A-Z_B), (0,8) ->0.50 (world-Z maps to local Y on B) | shared 4-nbr bath, mode1 ang8 | --arm=dfs |
| desc_clean razor | scalar commit -> S=0.0000 strictly | | --arm=razor |
| deflect recoil (ev30 closed) | declined packet c->fc books +sgn_c on pair(c), -sgn_fc on pair(fc) via route_catch_recoil; cr=0 conduitP=45 knot~0, cr=1 knot mom spread pairs 3,5,6,7,8 | convergent 12-channel injection cap=1 reflect=0, ev30=8, m=800 knot | deflect recoil |

## Inertial mass & the m_inert != E_rest spectrum (mass-audit)

| constant | value | conditions | harness |
|---|---|---|---|
| lump surfing law | terminal v ~ M^-0.73 under sustained drive: 0.287 (M=256) -> 0.064 (M=2048) per tick | R=3 ball, pair-3 re-minted momentum A=256/tick, 64^3, mom=255 | mass-audit --arm=weigh |
| one-shot kick saturation | fixed ~5.4-cell displacement, independent of mass (20x sweep) and kick amplitude (8x) — hop gate pins when \|p\|>mass | same recipe, single impulse then free | mass-audit (development control) |
| winding inertial share — odd sublattice | **0.000, bit-identical**: odd-only lump drifts 29.65 cells wound and bare alike (v=0.371 at M=256, 0.133 at M=1024) — hop gate reads o->mass only | odd-only R=3 ball, qRecoilLaw=0, sustained drive | mass-audit --arm=falsify |
| apparent "winding drag" on mixed-parity lumps — FALSIFIED | discontinuous ~26% v drop stepping exactly at W=qCommitMin=32 (v: 0.287/0.280 -> 0.210 flat W=32..96, 0.194 at 256): interior even cells whose trailing cell is committed can't launch massFlight (moore26.c:3581) + catch_ pins arrivals (:1712). Reading it as inertia inflates a geometric threshold into "23-70% share" | W-step sweep at M=256; bare(1024)=0.105 vs heavy(1024+W96)=0.082 | mass-audit --arm=falsify |
| winding gravitational share | **0.000 exactly** — wellmax identical wound vs bare (2883) while same E=832 as mass sources 9357; well reads o->mass only | qAttract=1, peak well depth scan, 64^3 | mass-audit --arm=weigh |
| vice formation mass->winding shift | ~1:1 (dM=-14,956 / dW=+15,056) = **qRecoilLaw=4 funded trail paving** (hop -> mass--,winding++; moore26.c:3228): ~15k saturated hops, NOT a binding-energy conversion. recoil=0 counterfactual: shift collapses to -727/+934, winding halo never grows (remnant W=142,630 ~ authored) | beam-vice merge of 2 R=3 wound lumps, cut@150 | mass-audit --arm=defect |
| mass-defect radiation | **none** — free-window release=0; remnant sheds only intact mass flight (14,532 -> exp[1]); no bound->radiation defect channel | post-cut 200t free evolution | mass-audit --arm=defect |
| crush charge minting | negligible: \|chg\| 0 -> 12 during formation, none on the remnant (r_chg unpopulated) — no pair production in the bind channel | same merge | mass-audit --arm=defect |
| remnant inertial pinning + containment cage | v=0.009 pinned under sustained drive; de-wound disperses 96% of mass (15,785->731) — no evaporation channel was on: removing W>=commitMin unblocks even-cell launches and the catch pin, caged mass sprays to massFlight/export. Winding = static even-sublattice cage, not ballast | save/restore A/B on merged remnant, W/M=10 | mass-audit --arm=defect |
| grown-remnant radii | r_mass=2.02 < r_wind=2.96 (62-cell BFS component) — mass core tighter than the winding halo (itself the vice's paved trail record); authored-lump control static at 2.40 (authored registers never redistribute) | remnant profile vs authored lump + qChargeFlow=8, 500t | mass-audit --arm=defect,radial |
| spontaneous fusion | none — one-shot opposing kicks converge (sep 24->12.6), collide, re-separate and freeze; bound objects need sustained confinement pressure | 64^3, ch4 +-4000 single impulse | mass-audit (development control) |
| qEnergyMass gravitational equivalence | **exact**: em=1 flips wellmax(wound) 2883 -> 9357 = equiM; heavy -> 17992 = equiM2. Well reads E_rest = mass+Σwinding+heat+strainBank 1:1 | moore26_energy_mass_set(1), qAttract=1, same wellRun | mass-audit --arm=weigh --em=1 |
| qEnergyMass quasi-static inertia | smooth sub-threshold term appears: W=24 drags 0.232 vs bare 0.284 (was 0.280 — below commitMin winding now gates); W=32 launch-block step persists (0.232->0.187) on top | W-step sweep, M=256, em=1 | mass-audit --arm=falsify --em=1 |
| in-flight skeleton lag (inertial weight loss) | single odd carrier p=128, 150t: wound flies = bare (cx=63 both) while equiM reaches only x=49 — mass hands off k=o->mass in full but skeleton bleeds winding>>shift (1/8 surface, 1/64 interior) per hop; E_rest collapses to ~mass in 2-3 hops | one odd knot, em=1, skel=0, sustained pair-3 momentum | mass-audit --arm=carrier --em=1 |
| skeleton co-migration restores inertial equivalence | --skel=3 (surface bleed ->>0 = full handoff): wound lands x=49, bit-identical to equiM. m_inert = E_rest in flight only when the skeleton migrates whole (interior shift=6 needs skel=6) | same carrier probe, qSkeletonShift=3 | mass-audit --arm=carrier --em=1 --skel=3 |
| skeleton shed is immediate, not gradual | --track trace: wound carrier cellW=0 by t=15 — the whole skeleton (576) is parked at the launch site (boxW const 576), E_rest collapses 832->256 on the first hops; equiM keeps m=832 and crawls (x=42 vs bare/wound x=63 at t=90) | carrier --track, p=128, 90t | mass-audit --arm=carrier --em=1 --track=1 |
| qWellPush passive grav mass | deposit now EREST under em=1 (was o->mass). Painted ramp well=200x, wp=8, 1 tick, wound cell (m256 w576): em=0 -> 400/axis (=256·400>>8), em=1 -> **1300/axis = 832·400>>8 exact**. Passive m_grav = E_rest closes the WEP gap (was ~0.31g fall) | painted linear ramp, leak=0 | mass-audit _gdunit probe; macro drop = --arm=gdrop |
| radiative mass defect (MIT/NIST sign) | hot wound even cell, 16^3 openbox, mutfric=64 vr=1, 600t: E_region 2690->1624, exp[0]=744 nu escaped. **em=1 wellmax peaks 3760 @t~100 then declines to 2362 (−1400) tracking radiated energy; em=0 same radiation, wellmax flat-rises 256->1192 — mass-only gravity blind to the loss.** Heat weighs under em=1 (first direct heat weighing) | single-cell radiator; wired antennas fail — committed rays condense mass into an opaque pipe (exp[1] mass leak, exp[0]=0) | mass-audit --arm=rad --cell=1 |

## 2D membrane Casimir (membrane-casimir)

| constant | value | conditions | harness |
|---|---|---|---|
| 2D wall-wall net force — corrected | **flat shadow, no L-law**: sealed box (--box=1) interior press ~0, u_in/u_out 0.055-0.062 at all L; m-only drive open channel inF_A flat 71.2-71.9. The first-pass smooth 64.7->51.7 "law" was rim end-feed through the open channel mouth (2(L-1) driven cells, scales with L) — FALSIFIED | 31x31 deg=4 sheet, kappa=0.3 pin walls, odd-sublattice straddle load cells, fixA=-8, white drive | membrane-casimir --box=1 / --drive=m |
| open-channel end-feed (the confound) | press_in 9.8->21.9 and u_in/u_out 0.175->0.378 rise with L under full rim drive — classical bath pumping through n=+-HM mouths between the walls, not mode filling | rim drive | membrane-casimir --fixA=-8 |
| single-wall shadow floor | inA=39.4 (press_out 74.2 vs press_in 34.8 in own shadow) — the two-wall number = floor + end-feed-driven cavity excess (25.3->12.3 decaying) | walls=1, fixA=-8 | membrane-casimir --walls=1 --fixA=-8 |
| probe-drain absorption | kappa=0 "weak mirror" (inA 30.9->24.1, u 0.40) is the pinned probe curtain draining fluxV via qWavePress debit: at wp=18 (8x weaker) it reads u=0.725 ~= open bath, inA=2.2 ~= 0 — probes transparent. **wp=18 = non-invasive gauge**; damped wall survives (u=0.427, inA=11.5) | --kappa=0 vs --kappa=0.3 at wp=18, L=8 | membrane-casimir |
| rim-proximity confound | symmetric sweep moves both walls toward the driven rim: press_out inflates 54->71 with L — fixA removes it | same sheet, walls at +-L/2 | membrane-casimir |
| probe-end rim contact | tan~+53 artifact: end probes at \|n\|=HM-1 touch two driven rim cells diagonally (constructive b-component); probe trim to \|n\|<=HM-2 collapses tan to ~5-7 | probe span npr | membrane-casimir |
| open-bath interior floor | u_in/u_out = 0.780 with no walls — rim-driven sheet interior never fully equilibrates; wall shadows measure below this floor, not below 1.0 | walls=0 | membrane-casimir --walls=0 |
| coherent-drive artifact | sine rim drive: 5-10x larger forces but sign-mixed and phase-entangled (inA -233 repulsive / inB +488 at L=10) — global standing pattern, not cavity mode counting; broadband white is the vacuum analog | T0=96 | membrane-casimir --T0=96 |
| load-cell design rule | press deposits must be read on UNCOMMITTED (odd-sublattice) cells — committed cells drain momentum through the conduit within the tick (in-wall reads were exactly 0.000); and the pinned probes themselves absorb (wp>=18 for weak drain) | straddle probes at wall+-(1,0,0) | membrane-casimir (design finding) |

## Volumetric thermal Casimir (volcasimir)

| constant | value | conditions | harness |
|---|---|---|---|
| strain-half 1/L law | S_in/S_out = (1-1/L)/(1-1/L_ext) to ~2% at L=2-3, within seed noise (±0.05-0.08 per-wall) at L=4-16: 0.51,0.71,0.71,0.84,0.87,0.95,0.98 (avg both walls) | volumetric white fluxV bath (amp=200 every cell), hard Dirichlet wall clamps, 64-link wire, qVacPol=3, 3500t avg 3000 | volcasimir |
| kinetic-half blindness | K_in/K_out = fluxV^2 ratio = 0.86-1.12 flat at every L — the stress-tensor half qWavePress reads is L-blind by equipartition; the Casimir signal lives in (grad flux)^2 | same | volcasimir |
| no-shadow control | 1-wall (walls=1, L=8): S_in/S_out = 1.033 vs its own cavity-corrected 1.017; K=1.001 — hard clamps + volumetric bath eliminate the radiation shadow entirely | walls=1 | volcasimir --walls=1 |
| 2D strain deficit | **~0.87/L²** (deficit 0.053,0.027,0.013 at L=4,6,8 — xL² constant 0.85/0.96/0.81; below ±0.02-0.03 noise floor for L>=12). Transverse modes stiffen the interior → shallower+faster falloff than 1D's 1/L. 1-wall: 1.027 | 31x31 deg4 sheet, m=+-L/2 wall lines, probes avg 13 transverse cells | volcasimir --sheet=1 |
| qEmBath native thermostat | heat-gated white kicks ±qEmBath·(u-.5) into fluxV per committed even cell per tick, funded \|k\|>>7 from heat; f>>6 bleed pays back into heat — self-sustaining heat<->EM loop (kick amplitude heat-independent: reservoir gate, not T-scaled) | moore26.c Phase 1d, rev>=6052fa9 | _moore26_embath_set |
| native-bath 1/L law | S̄_in/S̄_out = 0.62,0.85,0.86,0.92 at L=2,4,8,16 vs pred 0.52,0.78,0.91,0.98 — S_in tracks T(1-1/L), T≈33M flux²-units; per-wall ±15-20% (rand_site is a fixed site×tick hash — one noise stream per cell, no seedable ensemble) | volcasimir --embath=200 --heat=20000, same hard-wall wire, 3500t | volcasimir --embath |
| qWavePress strain deposit | ta2 = (flux_ei - flux_si)²>>wp capped \|g\|>>2, debited 4·dbf from flux_ei — unit-exact: F=1000,wp=12 → ev83Δ=976=4·244, flux 1000→24; +V=800 → ev83Δ=1600, fluxV 800→176 | _wpunit (qVacPol=0, painted fields exact) | _wpunit.mjs |
| load-cell thermal Casimir force | net inward force on wall A = +360,+201,+71 at L=4,8,16 → **F·L ≈ 1390 ±18% const → F ~ T/L**; exterior inA flat 842-859, interior back-pressure -482->-788 grows as 1-1/L. Wall B same order L=4,8 (+770,+749), L=16 probe contaminated. SUPERSEDED: deposits were 8x overweighted (missing c^2=2^-vs) + probe-sink loading — see corrected row | fluxcasimir3 --bath=200 --wp=15, side=out vs side=in straddles, 1500t | fluxcasimir3 --bath |
| embath audit fixes | (a) signed f>>6 payback subtracted heat on negative half-cycles + wrapped uint16 to ~65535 on underflow (minted hot cells next to dead ones — the +-15-20% per-wall scatter); now \|dl\|. (b) kick had -1.3/tick DC bias + salt-60 collision with qReflect/qWearDecay; now symmetric (2u-255) on salt 110+. (c) strain deposit missed c^2=2^-vs (8x overweight at vs=3, ~40%/tick conduit drain = probe-as-sink); now >>(wp+vs_eff), debit cap \|flux_ei\|>>2 | moore26.c rev>=post-6052fa9, _wpunit re-verified exact | _wpunit.mjs |
| isqrt(heat) kick scaling | kick^2 ~ heat → reservoir IS the local EM temperature; produces REAL T gradients: boundary layer ~2-3 cells runs cold, interior h_in/out = 0.70 (L=2) → ~1.0 (L=16) — small cavities cool below exterior T | volcasimir --embath heat readout + _heatprobe profile | volcasimir --embath |
| corrected load-cell force | net inward: A=+17.6,-4.9,-7.8 / B=+29.5,+17.0,+22.2 at L=4,8,16 — exterior symmetric (45/46,37/35,37/37), force ~10-30 impulse/tick = right order for c^2·ΔS>>wp but below L-law SNR floor (needs hotter T or probe ensemble). SUPERSEDED: qVacRate packet wind contaminated the interior reads — see sealed row | fluxcasimir3 --bath=200 --wp=17, cold walls + clamped ends, 64x64x8, 1500t | fluxcasimir3 --bath |
| vac_rate packet-wind confound | qVacRate=64 default boils nu=255 packets off every heat>128 cell (~1/64t); packets ride winding THROUGH JS flux-clamps (pin() zeroes flux/fluxV not packet[]) and flux-drag (imb>>1) kicks plates directly — inA_out bit-identical 55.32×3 once silenced (was 45.08->36.68 shifting on identical exterior) | _moore26_vac_rate_set(0) A/B, wp=16, isothermal | fluxcasimir3 --bath |
| sealed native F~T(1/L-1/Lext) | net inward: A=+28.0,+13.5,-2.5 / B=+40.7,+27.0,+0.9 at L=4,8,16 — decays faster than 1/L and crosses zero ~L~Lext (wall A exterior=12 cells -> repulsive at L=16 exactly as T(1/L-1/Lext) predicts) — the two-sided thermal Casimir force, native end-to-end. pb=0 single-plate control: net A = +18.3,+5.5,-9.6 — mutual-drain inflated small-L reads ~35%, flip STRENGTHENED, zero-crossing at L~=Lext=12 | vac_rate=0 + isothermal heat=40000 + wp=16, both straddles, 1500t | fluxcasimir3 --bath |
| self-sustaining Langevin bath | qEmBath v2 (drag on fluxV not flux): h_in/out=~1.00 all L>=4 — G(x,x) boundary cooling killed at root. Raw S_in/S_out reads law directly: 0.789(L4,pred .78),0.846(L6,.87),0.971(L8,.91),0.959(L12,.96),1.010(L16,.98). Reservoir self-sustains at h~240-1900 (fixed point 6*E\|v\|), stratified (no conduction). Zero-crossing is isothermal-only: self-set interior T plateaus below exterior -> force stays weakly + (net A +8.8,+2.6,+2.7) | vac_rate=0, heat seeded once (isotherm=0), 3500t | volcasimir --embath + fluxcasimir3 --bath |
| 2D native load cell | plate strips (13 cells each) straddling wall lines on the 31x31 sheet: net inward per plate cell A=+27.5,+11.4,-2.4 / B=+27.8,+11.4,-1.8 at L=4,8,16 — strip-averaged A/B symmetric, repulsive at L=16 (interior 15 cells > 7-cell exterior -> less confined). Two-sided law, per-cell deficit ~1/L^2 | isothermal heat=40000, wp=16, vac_rate=0, 1500t | fluxcasimir2d --bath |
| form-factor radius consistency | capture disk edge R_cap ~1.4 links (sigma(b) P_int: 0.57 at b=0 -> ~0.15 by b=1.4, dressed core, nu=34) sits inside the 3D F(q) bracket R_F ~1.2-1.7 (first zero q*~2.7: sphere 4.49/q*, thin shell pi/q* — NOT the 2D J1 zero 3.83). Elastic dσ/dΩ=0 at ALL nu — ballistic quanta surf conduits, no diffraction channel; packet lambda=256/nu hops >> object at working nu | 1-hop corridor, dressed core (400t), 24 shots/b | xsec --scan=b + _rho |
| boundary-layer cooling mechanism | kick debit \|k\|>>7 = 0 at typical amplitudes (kicks FREE); heat equilibrates where \|f\|>>6 payback meets h>>7 — and \|f\|~G(x,x) is small near Dirichlet walls -> boundary cells cold by construction, small cavities colder still (h_in/out 0.70->1.0 vs L) | embath + _heatprobe, heat=40000 | volcasimir --embath |

## Unified-preset collision audit (unified-audit)

| constant | value | conditions | harness |
|---|---|---|---|
| qRestDecay fixture drain | **mass>>4 / tick exactly** — bare odd mass, p~0, winding<commitMin: anchor 500->266->143->79->45 and plate 30000->15736->8256->4334->2276 both track (15/16)^10 per 10 ticks. Every p=0 bare-mass fixture dies on tick ~1 under the unified preset | rest_decay=4, odd sublattice | unified-audit --scenario=anchor,plate |
| wave-sector hermeticity | cavity S_in/S_out **bit-identical** under full preset vs baseline — 10/13 dials (restDecay, skeletonShift, momentum, modeLedger, rungShift, reflect, catchRecoil, frameGate, incipTTL, energyMass) cannot touch a fluxV wave on committed winding; `heat` is the only cross-talk register | mini-volcasimir L=4, 1500t, vac_rate=0 | unified-audit --scenario=cavity |
| vac_rate EM-side-branch mechanism | boiled nu=255 packets step off the wire (10/12 edges), get caught, fail confirmCap=160, internally-route ~240 winding onto BOTH pair members — paving bare cells past commitMin=32 into EM-conducting stubs (deg>2). Census: **148 committed off-wire cells after 800t at vr=64, 0 at vr=0**. NOT a heat-drain effect — heat is re-pinned every tick; winding is overloaded as matter structure AND wave medium | preset + vac_rate=64, L=4 cavity, moore26.c ~4987 internal routing | unified-audit --scenario=cavity |
| qMomentum arming stall | xsec armed 0/8->3/8 under preset, bisected: --drop=momentum restores 0/8, --drop=incip_ttl keeps 2/8 — Phase-3 boundary-selective confirm stalls offers inside committed cells (incip_ttl CAN'T act in a 16-tick flight — original TTL attribution wrong) | b=0, nu=34, settle=10 | unified-audit --scenario=xsec --drop |
| xsec short-settle artifact | 120deg=1 counts at settle=10 are target spontaneous emission — tv=720>512 emits geo_gap~40 photons inside the [20.4,54.4] tracking window; settle=400 gives 0deg=8, 120=0, gone=0 | settle axis | unified-audit --scenario=xsec |
| frame-gate decline reflect-proof | frame-rw Arm A under full preset bit-identical: P1 f7 armed, P2 f6 declined, ev50+1 ev52+8 heat+8, ZERO packets near absorber — qReflect=255 can't mirror it (frame gate consumes directly to heat at arbitration; REFLECT lives only in congestion/merge-decline paths ~4125/~4228 which the aligned merge gate skips) | sheet scenario | unified-audit --scenario=sheet |
| conveyor survival condition | carrier mass 60->46 = qRecoilLaw=4 funded hop-wear (-1/hop x 14 hops to (0,1,16)) — NOT launch cost; survives qRestDecay=4 because stalled momentum[3]=-500 stays nonzero | conveyor | unified-audit --scenario=conveyor |
| silent-dead embath block | plate baseline press-dep=0.0 — qWavePress/qEmBath sit inside if(qVacPol\|\|qPolProp); vac_pol=0 meant the load-cell physics never ran until the preset's vac_pol=3 turned it on | plate scenario | unified-audit --scenario=plate |
| immune set | dedx wire slope 0.000, linescheme lines 43/44/51/58 + coinc=3, conveyor tag 32/32 (measured on the legacy 32B desc format — 256/256 post-widening) — all bit-identical across preset + both vac_rate arms (committed even-sublattice fixtures carry no odd/mass/desc surface for the dials to touch) | all arms | unified-audit |
| qRestDecay desc-gate | parked odd cell drains mass>>4/tick ONLY when desc[] is nonzero — bare fixtures exempt; plate 30000 held (was ->2276), anchor 500 held (was ->45) under full preset; DESC_WIPE now at full drain only | desc-age liveTags=0 control passes | unified-audit plate+anchor; desc-age --arm=native |
| path-holonomy CHSH | **S = 2.8281** — measurement setting = accumulated oddFrame 2O element consumed by moore26_desc_apply_frame at bench: A0=2xch7 (-e), A1=1xch10 (elem 40, Z->+X), B0=2xch6 (-e), B1=1xch12 (elem 41, Z->-X on authored +45 anchor) -> E=+-0.7070 all cells | 12 trials/setting, 3 tag collisions excluded | path-bell.mjs |
| spec-literal B1 detour | [ch6,ch8] xy-detour -> frame -k -> conjugation Z->+Z, X->-X preserves +45 Z-block = B0-equivalent: E=+0.7070, S=1.4141 — the -45 setting needs an xz-plane edge (R(Z)=-X), not xy | --arm=b1k control | path-bell.mjs |
| {Z,X}-closed path sector | only xz-plane edge hops (ch10-13) keep a desc inside {Z,X} — xy/yz edges map Z or X onto +-Y; apply_frame returns -1 and leaves the record untouched (oddFrame preserved, not consumed). (superseded in Campaign 4: 256B {X,Y,Z} format makes apply_frame total on 2O — all 12 edges conjugate) | frame census across ch6-17 | path-bell.mjs probe |

## Seam A — live-vacuum wave (freecavity)

| constant | value | conditions | harness |
|---|---|---|---|
| qVacWave occupancy ladder | dial N>0 = live vacuum + Dirichlet clamp on `mass>=N`: pair-dust mass=15 < plate-even mass=24 < even-launch ceiling 32 — `vwall=16` makes dust/chips transparent, plates stay watertight | moore26.c ~:824, launch gate :3694 | freecavity --vwall=16 --emass=24 |
| wp plate-drain masquerade | `netfx*L ≈ const` (~51k, L=3/5/7) at wp=14 = drain cooling, not Casimir — K_in/K_out = 0.437/0.606/0.711 matches sink model (L-1)/(L-1+2.6) to 3 digits; wp=18 floor = 4*(v^2>>18)~7/tick vs 1/64 Langevin → K~0.664 predicted/measured 0.66 | bath=255 heat=60000 isotherm, \|v\|~670 | freecavity --wp=14,18 |
| true 3D thermal-Casimir Tn | Tn=(S_in/K_in)/(S_out/K_out) = **0.924/0.982/0.997/0.995 at L=2/3/5/7**, (1-Tn)*L^3 ≈ 0.4-0.6 flat → ~0.5/L^3 (vs 1D ~1/L, 2D ~0.87/L^2); K_in/K_out ~1.00 flat (equipartition); holes=0 post-BOXWALLS fix | wp=0, boxwalls=1, vwall=16, emass=24, pinmass=1, settle=300, 1000t | freecavity --Ls=2,3,5,7 --vrate=0 |
| differential plate readout | single-plate fx carries ~±300/tick common-mode field tilt (sign-flips by epoch — transient, NOT engine asymmetry; per-face unit test +43/−43 exact); netfx=fxA−fxB cancels it — single-plate reads are invalid in the live medium | any wp>0 arm | freecavity ctrl + _wpunit |
| vr=64 pair-production mirrors | boiled nu=255 packets fuse (nua+nub>=qFusionWall=256) on bare cells → mass=15 dust = hard Dirichlet mirrors: dust=429 crushed S_out ~3x, holes=106 plate cells photoevaporated (recoil `mass--` on mass=1) — fwall=600 kills dust (429→69) but NOT holes (→125, independent path) | vr=64, census over 1000t | freecavity --vrate=64 --fwall=600 |
| stub refraction signature | vr=64 + vwall=16: dust=765 optically transparent, S_out ROSE 2.4M→3.5M (+46%) — vsl=vs+1 halves c^2 → ⟨f²⟩~T/c^2 rises = lossless-dielectric signature; cavity deficit survives stub disorder (S_ratio 0.94-0.99 vs clean within noise) | same clean-arm flags + vr=64 | freecavity --vrate=64 |
| qVacWave=0 bit-identity | unified-audit cavity vr=0 identical between HEAD and qVacWave builds at --t=40 (.436/1.020, the 28-tick transient) AND --t=1500 (.651/.708, catalog baseline) — legacy path untouched | qVacWave=0, preset ON | unified-audit --scenario=cavity |
| 14-dial preset + freecavity | vr=0 bit-identical to non-preset (wave-sector hermeticity); vr=64 holes=0, dust 731->1755 / stubs 1589->1924 (attribution corrected below — qReflect+modeLedger+incipTtl), S_ratio L=3 inverts 1.037 (refractive load not collision), L=2 deficit 0.9245 intact | preset=1, vwall=16, emass=24, pinmass=1 | freecavity --preset=1 |
| 14-dial preset + Seam B fixtures | plate mass=30000 held (press-dep 0.0 = 3D dilution below wp floor, not broken press), anchor 500 held, conveyor desc 32/32 (legacy 32B format — 256/256 post-widening), **path-bell S=2.8281** — Seam A+B coexist on the live/death boundary | preset + vwall=16 | unified-audit plate/anchor/conveyor; path-bell --preset=1 |
| qVacFlight vacuum losslessness | **0.000 nu/link, 0.00 v/link** for v=1 AND v=64 through bare vacuum, 8/8+4/4 transit nu=96 intact (legacy: -1.000 nu/link + ~1/8/hop drip deaths, mean reach 12.3) | dedx --arm=vac --vf=1, 40t | dedx --vf |
| Bethe-Bloch inversion | -1.000 nu/link inside mass=200 slab AND heat=40000 bath (toll gated on live>0); 0.000 in vacuum — opacity IS medium occupancy | dedx --arm=slab --mass=200 / --hheat=40000 --vf=1 | dedx --vf |
| v=1/v=64 stochastic carry | sh=8+worn/64/256 tiers folded pre-round + 16-bit r16 (salts 120+c/132+c) — identical per-quantum attenuation at every wear tier; drip floor OFF (else ~3x v=1 rate) | moore26.c Phase 1 decay block | dedx --vf |
| xsec lossless transit | **drip=0 at every nu** (was 50-65% en-route floor) — T=5 at nu=34/50/80/150 resonance line, arm=3 low-nu, A=3 at 150, D=3 at 80 — mass-target capture intact via face-adjacent odd-mass test | xsec --vf=1, nu-scan, shots=8 | xsec --vf |
| vacBare catch exemption | bare even cell (no own mass/heat/incip/winding>=commitMin AND no odd mass on 6 FACE neighbors d=0..5, grid_current reads) skips Phase 2 arming — the site_level==1 hidden catch (~1/16/hop) gated out | moore26.c Phase 2 ~:4084 | dedx --vf + xsec --vf |
| preset dust attribution (corrected) | freecavity preset+vr=64 dust 731->1755 / stubs 1589->1924 driven by **qReflect=255** (mirrored declines mint opposing c/c^1 pairs clearing qFusionWall) + qModeLedger/qIncipTtl (full nu=255 unclipped, re-radiated) — NOT qEnergyMass (odd-hop gate/well source only) | freecavity --preset=1 --vrate=64 census | freecavity --preset=1 |
| live-vacuum wave speed | c_vac = 0.681 cells/tick at vs=3 (impulse first-arrival, 32-cell baseline) | qVacWave=16, vac_pol=3, cold | wave-optics --arm=index |
| winding dielectric index | n = c_vac/c_slab = **1.38** at d=16 (1.34 at d=8) -> converging sqrt2=1.414; vsl=vs+1 halves c^2 — committed massless winding = lossless dielectric | winding=64 slab, mass=0 | wave-optics --arm=index --slab0=26 --slab1=42 |
| double-slit fringes | Delta_y ~8.0 vs pred lambda*L/d=8.1 (T0=8, lambda~5.4, d=8, L=12); central max 33.4M, symmetric deep minima ~1M (97% suppression) at +-4.5, satellites at +-7.5; 1-slit ctrl: broad plateau 4.4x weaker, no symmetric minima | 2-slit mass=24 barrier x=12, screen x=24 | wave-optics --arm=slits --slits=2 --t0=8 |
| prism deflection | differential phase ramp (wed-bare, spatially unwrapped) = **~0.26 rad/cell** on the clean beam segment y=17..23 -> delta_ky/k = 0.26/1.144 -> **theta ~ 13deg** vs exact Snell 12.7deg for the dd/dy=0.5 wedge; raw 0.41 rad/cell reading mixed in the beam's own diffraction spread (~+0.15/cell, now subtracted); intensity centroid corrupt under y-wrap reverberation | single-slant winding wedge, T0=8 | wave-optics --arm=prism |
| wireless EM (free-space Faraday) | driven odd antenna (flux0 sine, qVacPol writes Delta-flux onto bare even vacuum) -> 16-cell bare-vacuum link -> charged detector loop: **first EMF t=25 vs causal floor ~21** (charge frozen 200/0/0 for 24t), DET.q swings 86..268, T- -> -90 / T+ -> +100 opposite-signed (Lenz AC), ev24=2700/50t. ALL 4 controls silent: vw=0 / vp=0 / ind=0 / pickup=0 | qVacWave=16, qVacPol=3, mag_ind=4, cold, amp=4000 T0=8 | wireless.mjs |
| wave-sector knot scattering (A.15) | burst + time-integrated shell <flux^2> r=[8,11], I(theta)/I_bare: **mass core** = forward shadow cone 0.45/0.54/0.85 at 8/23/38deg, ~1.0 at >=53deg; **winding halo** = dielectric-ball lensing: forward 1.07, ring deficit 0.42-0.83 at 23-53deg, bright ring 1.10-1.14 at 68-83deg; **full composite** = halo focus partially fills core shadow (8deg: 0.45->0.92) + ring deficit persists. Odd-cell mass WAS wave-invisible (bare==odd-core — Phase 1d read even cells only); now coupled via the nOdd>=2 bridged-cell gate: --tgt=odd scatters like the core but NOT bit-identical (forward ~1.10, ring dip 0.86-0.92 vs flat 1.00 pre-patch; the first 6-face-sum version dilated the wall +1 cell and read bit-identical) | painted composite: mass=500 r<=2 all parities + committed winding=64 halo r<=4; T0=8 burst=3 | wave-optics --arm=knot --tgt=all |
| 15-dial unified audit (+vac_flight) | plate 30000 / anchor 500 / conveyor 32-32 held; xsec gone=0 armed=0/8 (one 120deg deflection); freecavity vr=0 preset+vf **holes=0** (zero packets => strict no-op); freecavity vr=64 preset+vf **holes=60/42/56** — drip-free packets retain nu and ABLATE plates (dust 1755->1058, stubs 1924->1400: fewer drips fusing) — real physics, not a gate collision | preset=1 --vwall=16 --vf=1 | unified-audit --vf=1; freecavity --vf=1 |
| moving-composite skeleton co-migration | NON-MONOTONIC in v: intact at v~0.035/tick (wO~0.8) AND at ~0.9c transient (wO 0.97->0.88 over ~19 cells — saturating drive = coherent hops = full sh=0 handoff every tick); worst in the 0.15-0.4c band (differential hop-rate shear -> filament, wO->0.1-0.3); trailing skeleton RE-CONDENSES on stall (wO 0.25->0.74) — lag not loss; mass exact (17408) everywhere | R=3 wound ball, skel=6, --dir=diag/x, --volroute | mass-audit --arm=ball --skels=6 --p=800/1700 |
| Phase 4 winding-conduction underflow fix | grid_next-registered clamps on all 4 Phase 4 debit paths (dav/sav/rav/av0/av1) + :3453 defensive clamp; boxW/w0 = 0.99-1.00 at every dial — the merged-cell saturation wrap (192>=qSat drained to 0 by Phase 1c sh=0, Phase 4 reading stale grid_current -> -=8 on 0 -> 65528 mint) is closed; prior runaway E=4-5M now conserved E~140k | moore26.c Phase 4 + Phase 1c handoff | mass-audit --arm=ball |
| ~0.9c head-on collision: fusion vs Pauli jam | bp=0 / chiraled pc=0 composites FUSE: 98-100% mass mid-band, iCells=25 (~1400 mass/cell, 4.5x compression) + 1/6 ejecta fragment; same +127/+127 at parCore=1 JAMS: 125-cell hard-core pile (~279 mass/cell, zero mergers), ev76=3133 — composite-level Pauli exclusion is energy-robust at 0.9c | ramp=10t release, skel=6, clean dial resets | mass-audit --arm=collide --arms=a,b1,b0 |
| ~0.9c conjugate collision: annihilation | +127/-127 bondPar pair: mAll 34812->5757 (~83% mass annihilated), released as HEAT +21216 (thermal-dominant) + boxW -47k; ev76=544 during range-2 burn; remnant 4876 lump wO~0.61 | parCore=1 | mass-audit --arm=collide --arms=bm |
| collision radiation channels | **zero direct radiation at 0.9c** — oddw=1 (odd-only paint, no even-shell confound): ctrl/a/b1/bm/c all exp0=0, pk=0; the apparent +115-123 exp0 excess at oddw=0 was launch-site un-screening (driven-off mass halves even shells' opaque neighbors -> ~2.3x Phase-6 unwind); Arm C exp0=1183 was ~90% static drain (ctrlc p=0: exp0=1062, ev29=1529; C ev29=71 << 1033 — moving mass suppresses recon); residue = pknu=1092 parked immobile odd-cell packets | oddw=1 killswitch + ctrlc floor | mass-audit --arm=collide --oddw=1 --arms=ctrl,a,b1,bm,c,ctrlc |
| annihilation thermal tail | burn heat lands on ODD cells (Phase-6 re-emission reads even cells only — odd heat is a permanent fossil); qHeatFlow=4 bridges: exp[heat]=25717, boxH 17204->684 by 80t, remnant keeps evaporating (mAll 3556); hf=0 control: exp[heat]=0, 25.7k stays fossil — annihilation radiates ~99% through the HEAT channel, not nu packets | hf=4 vr=12 vfl=128, qVacFlight=1 | mass-audit --arm=collide --arms=bmh,bmh0 |
| signed Coulomb field statics (elec, int32 fixed-point) | charge-sourced SIGNED Jacobi field (retarded, deterministic, grounded shell): centered source (31,32,32) + ediff=28 + epush gated during settle=400 -> F(r)=6960/3120/1680/960/720/480 at r=4/6/8/10/12/14 — **F*r^2 flat +-8% (111k/112k/108k/96k/104k/94k), exponent ~2.0-2.1 — unscreened 1/r^2 inside 64^3**; the earlier r=4..14 sag (84k->0.32k) was the ediff=104 diffusion front (D=9/104, reach ~9.5 cells in 260t) + t=0 transient integration — matched the exact 3D erfc transient factor point-for-point, NOT boundary images | esrc=8 ediff=28 eleak=0 epush=9 qc=256 qp=1, openbox grounded, settle=400+60t | mass-audit --arm=coulomb --arms=flaw --flawr=R --qp=1 --ediff=28 --settle=400 |
| elec Newton-III (odd-odd pair) | live reaction readout: F_src/F_probe = -1.0025/-1.0024/-1.0085/-1.043 at r=4/6/8/10 — equal-and-opposite <1% in the clean window (requires BOTH cells odd — source at (31,32,32), probe at even r) | same flaw config | mass-audit --arm=coulomb --arms=flaw |
| elec C-symmetry (int32 deterministic) | qc=-256 mirrors +256: F_probe -28,000 vs +28,008, F_source +27,888 vs -28,076, elec@src -2,385,191 vs +2,385,418 — antisymmetric to ~0.03-0.7% (residual = probe's own +1 self-hill); earlier int16+sshift version was bit-exact through t=300 | +-256 single source, r=6 | mass-audit --arm=coulomb --arms=flaw |
| mobile-charge self-force runaway | retarded-field artifact: lone charge+mass cell hops, sits on its lagging hill's trailing edge, gets pushed FORWARD — positive feedback, \|p\| 60->64k, flies ~1cell/tick to the wall; momentum never decrements so no threshold — qElecPush measures self-wake propulsion, not mutual force; sign-SYMMETRIC forward boost survives even at qp=+-1; deterministic int32 field removed the stationary self-noise hops but not the moving-cell wake | QC=64 m0=256, settle=80 epush=4-6 | mass-audit --arm=coulomb --arms=pp,pn + elec-probe.mjs |
| qWellPush self-wake | **self-braking, not null** (earlier NULL was a dial leak — wp never reached opts): live wp=4 stalls the lone m=256 cell at (9,11) and decays it 256->31 parked; wp=8/10 drive it backward and kill it (m=1 parked at (11,11)); wp=0 coasts straight (9,10)->(37,38). The lagging self-well pulls backward as predicted — drag, not runaway. CAVEAT: qWellPush still loops e=0..12 (parity-leaking) with signed >> | m0=256 +pair3, p=80 ramp=15, 60t | mass-audit --arm=coulomb --arms=wp0,wp4,wp8,wp10 |
| Rutherford scattering (ruth1) | sign-separated transverse deflection on a lone projectile: qp=+1 pinned at the target plane then repelled off-axis ((26,27)->(26,16,21) under deterministic int32 field; earlier stochastic run reached (26,13,18)); qp=-1 attracted — accelerates through to (49,50) (earlier stochastic run curled ~180deg to (13,50)); qp=0 straight (9,10,32)->(37,38,32); z-plane: deterministic field alone did NOT hold it — qVolRoute=0's strict argmax hands every (0,-1,-1)/(0,-1,+1) tie to pair 7, z-stepping to 21; vol_route=1 breaks ties symmetrically -> z=32+-1 | mass-256 cell +pair3 b~3.5 vs anchored massless qs=256, esrc=4 ediff=32 eleak=14 epush=9, p=80 ramp=15, em=1 skel=6 rl=0, 80t | mass-audit --arm=coulomb --arms=r10,r1+,r1- |
| composite Rutherford (ruth) | R=3 odd-cell ball qp=+-1/cell (the "--qp=8" flag was silently ignored — opts.qp??arg precedence bug, now fixed) vs anchored +256 target at b~4.2, slow band p=200: +1 deflects -y and fragments; -1 quasi-CAPTURES (m~4600 parked at the target sphere edge, tgtM 4000-5000); qp=0 does NOT dissolve (earlier read was a frozen census-sphere artifact — rax/ray only updated during the ramp): with per-tick tracking it keeps m~15000/17408 at t=120 — CORRECTION: the target is charge-only (no mass/winding), so tgtW~20000/tgtM~4000 inside the r<=6 census sphere are the ball's OWN co-migrating skeleton at closest approach (b=4.24<6), and the qp=0 crawl is the ramp loop's momentum_at_set(...,3,PD) rewriting merged cells' momentum to PD each tick (p/E_rest halves per merge, v~0.14->0.04); +1 sheds to m=2824 and exits -y/+x. Dead at p>=400 — 0.9c shear kills the ball before force accumulates | launch (18,18,32), qs=256 esrc=4 ediff=32 eleak=14 epush=9, ramp=15, em=1 skel=6 rl=0, 120-160t | mass-audit --arm=coulomb --arms=ruth0,ruth+,ruth- --qp=1 --p=200 --bx=18 --by=18 |
| qSpinCouple hyperfine force (oddFrame dot) | k = (min(mA,mB)*dot)>>sc deposited on the bond axis's 4 AXP pairs per shared conduit: measured FA = **+512/tick attraction** at dot=-4 (updn), **-512/tick repulsion** at dot=+4 (upup), exactly 0 at dot=0 (orth) and sc=0 (off) — predicted k=8192*4>>8=128/pair; FA = -FB every tick (Newton-III) | two mass=8192 odd cells sharing conduit, 32^3, em=1, sc=8 | spin-dimer.mjs |
| M26DOT spin selection rule | dot = round(4*w(fA^-1*fB)) on the 48-elem 2O table: frames (0,1)->-4 conjugate-sheet, (0,0)->+4 same-sheet, (0,2)->0 orthogonal; translation-invariant (w is an SU(2) class function) | build_frames init, zero floats in tick loop | spin-dimer.mjs |
| Delta->N+gamma defect channel | dot<0 sheds \|k\|<=64/lane/tick conduit winding as a **transporting edge packet** (radiate, rotating channel, nu=s) down to groundFloor-16*\|dot\| floor (symmetric across the bond channel pair) — under vf=1+openbox the gamma flies losslessly and books to qExport[0]; parallel/orth refuse. SUPERSEDES the heat-register cut (shed->heat retained 100% E_rest locally, leaked only h>>7: no splitting) | same dimer, face lanes w0/w1=1024 | spin-dimer.mjs |
| spin-defect E_rest splitting (clean regime) | **updn: 128 nu emitted -> exp0=104 (81% exported), Ebox -104 = 1:1 with export; controls Ebox flat, exp0=0; Ebox+nuFly+exp0=4336 bit-exact every tick** — real Delta-N mass gap, no box-size dependence. First-pass 114/-122/0.04% carried two misattributions: emitted nu was ~382 not ~1152 (Phase-4 conduction drained w=1024>>qSat below floor by t=6) and 382->114 was same-tick recapture + the self-paving wake below, not "90% box reabsorption" | sc=10, vf=1, openbox=1, attract=1, em=1, w0=120<qSat, gf=120, mass=2048, welltune(28,3), 40t | spin-dimer.mjs |
| node_opaque_flight self-paving wake (bug, fixed) | winding opacity read ANY winding[c]>0 — a photon's own 1-unit toll trail read as live matter to the next hop: self-sustaining -1nu/hop wake to the wall (~14-15nu/photon in 32^3, WORSE in bigger boxes — not "box-limited reabsorption"). Fixed: winding opacity gates on >=qCommitMin (matching site_level/vacBare). Regression clean: dedx 0.000 nu/link nu96 intact, xsec drip=0 every nu | moore26.c :1215, toll :1570-1579 | dedx --vf=1 + xsec --vf=1 + spin-dimer.mjs |
| conduit-well misread caution | u16 well saturates on mass=8192 cells (65535 by t=9) and diffusive inflow shifts when cells hop — the updn/off 7047/9138 gap was dispersal+clamping, NOT a -23% mass defect (Ebox defect was 0.65%). Clean regime uses mass=2048 + welltune(28,3); Ebox/exp0 remains the defect ledger, with `wsum` (full-grid well sum — translation-invariant, linear in E_rest) as the gravitational-side readout: updn trails off ~800-950 at t=40 (-1.8..-2.0%, equilibrating toward -2.4% = -104/4336) | spin-dimer harness | spin-dimer.mjs |
| odd-face wave coupling (nOdd>=2) | Phase 1d Dirichlet check sums the 6 face-adjacent odd neighbors' mass, gated on **2+ odd faces over qVacWave** — interior even cells of a 3D odd knot have nOdd=4..6; isolated antennas/plate faces have nOdd<=1: wireless EMF + first-arrival restored, freecavity plates undilated, knot --tgt=odd scatters (forward ~1.10, ring dip 0.86-0.92) vs flat 1.00 pre-patch | qVacWave=16, moore26.c ~:3940 | wireless.mjs + freecavity + wave-optics --arm=knot --tgt=odd |
| composite de-bond mechanism (queue item 4) | a single distance-2 pole-pair bond extracts exactly its 2 bonded cells: k=(min(mA,mB)*4)>>sc saturates \|p\|~m in ~4 ticks at sc=4 — members tear out, wander, bonds->0 by t~8-24 (2-cell de-bond verbatim, one scale up). Uncommitted interiors (wsite<32) have ZERO internal bonds — kinematic cohesion only | R=3 dx=8 spheres, slabw=120, sc=4 | composite-dimer.mjs --geo=spheres |
| uniform-frame composite detonation | committed interior (wsite>=32) under qSpinCouple puts dot=+4 repulsion on EVERY interior pair: two 144c slabs -> ~200 1c fragments by t=60 at sc=4..8 (updn AND upup) — internal repulsion is the composite killer | slabs, sc=8, wsite=40, bs=8 | composite-dimer.mjs --geo=slabs |
| AFM 2O frame order (the glue) | oddFrame = ((x+y+z-1)/2)&1 in {0,1} checkerboards the odd sublattice: every +-2 face neighbor is opposite-sheet -> ALL interior pairs dot=-4 ATTRACTIVE; same formula on both bodies makes cross-interface pairs attract too | moore26 oddFrame semantics; harness-side recipe | composite-dimer.mjs |
| bound-state retention (AFM+bs+pc) | **two 144c slabs merge t~16 -> ONE 288c body at ~273 sustained bonds, mass 73661->73600 flat 150t; spheres: 2x123c locked sep=8.0 via 1 cross-bond (117 internal bonds each) bit-stable 100t; lonechk single AFM slab: 132 internal bonds bit-stable 150t** — the hyperfine force IS the composite cohesion. Formation defect radiates: exp0->800 (slabs) / 25 (spheres), quenches at GF-16\|dot\| floor. orth control (dot=0, same pc) fragments -> attraction is load-bearing, not the core | sc=8 wsite=40 bs=8 pc=1 bp=1 slabw=120, 64^3 | composite-dimer.mjs |
| parCore translation jam | packed same-bondPar composite CANNOT translate: every forward hop lands on occupied like-handed mass (ev76 refusal) — bound state is static; kick=170 dimer creeps inward, doesn't fly (mass wave needs unoccupied landing sites). sc=10 no-core alternative: 272c merged body retains ~85% at 100t with slow surface boil-off | spheres/slabs, kick=170, vr=0/1 | composite-dimer.mjs |
| flying molecule (parCore=2) | **two R=3 odd-sublattice balls (`kick=170`) fly `+x,+y` and merge into ONE 123c body (~91% mass) translating ~0.5 cells/tick coherent ~40t** — vacancy-aware core (`qVacMap` pre-sweep: like-handed destination that itself relays this tick is not occupancy) + contact bonds (like-bondPar distance-2 pairs interact/share-p without a laid conduit) + chirality-domain drumbeat (`coh` keyed on `(be,dir,tick)`) — `resid = 0` bit-exact 60t; static bound state still holds (kick=0: sep=7.9, mass flat, ~104 bonds) | `sc=8 wsite=40 bs=8 pc=2 bp=1 oo=1 vr=1 slabw=120 mass=256`, 64^3 | composite-dimer.mjs |
| parCore=2 controls | `pc=1` same paint jams: `ev76 -> 455`, 53 frags, centroid frozen; `off` (sc=0) lone ball flies intact 68/68 cells `+6.5,+6.5`/20t, `resid=0` | same | same |
| even-sublattice scaffold | mass painted on EVEN cells never relays (transport graph is odd-only): both-parity composites are ~45% static scaffold the translating skeleton shears off — `oddonly` paint is required for flight | R=3 lump: 68 odd + 55 even cells | probe |

## Campaign 5 — `qWaveGuide` two-layer coupling (wave-guide / m26run)

| constant | value | conditions | harness |
|---|---|---|---|
| coupled wave/packet speed match | wave front `~sqrt2` cells/tick at `vs=3` 2-sub-step mode = packet FCC edge-hop rate | `qWaveGuide` on, `wave_vs()>=3` floor | wave-guide |
| wave-energy banking quantum | `W_QUANT = 2^20` wave-energy units per lattice unit (authored) — every wave delta (dissipation, damping, bath kicks) booked into a per-site remainder bank settling to heat | authored law | moore26.c |
| combined ledger residual | `resid == 0` every tick — `matter+packets+waves+remainders+exports` bit-exact | `qWaveGuide`, all Stage-1 arms | wave-guide --arm=ledger |
| single-click beamsplitter | `SPLIT = 0` (zero multi-detector coincidences); warm settlement draws `ev89 = 13` bath top-up units, deposits `w = 61` winding | lone quantum + funded wake, two-arm barrier, `bath=2000` | wave-guide --arm=beamsplit |
| cold-vacuum settlement starvation | `0` clicks, `ev90 = 6` refused confirmations — identical shot starves at `heat = 0`; mutually conserving settlement requires non-empty ambient floor | same shot, `bath=0` | wave-guide --arm=cold |
| apparatus mass ladder | `DETM = 128 < VWALL = 200 < EMASS = 240` (authored): screen wave-transparent + steerable-onto + still packet-absorbing; `DETM >= VWALL` had made the screen a Dirichlet mirror + `dx=+1` steering repeller (`0x2ff` slits `0/10 -> 9/10` clicks on the fix) | Stage 2 only (`S2` gated) | m26run defaults |
| massless-glass transparency | committed winding `>= qCommitMin` with `mass = 0` is packet-transparent under `qWaveGuide` (dielectric, not absorber); `mass > 0` still absorbs | `node_opaque_flight` + Phase-2 `vacBare` gates | moore26.c ~:1615,~:5074 |
| per-trial decorrelation | `qSeedSalt` term in `rand_site` + `moore26_qseed_set` — replaces `k*37` idle-tick shift; shot cost `~150s -> ~7.2s` | `rand_site(si,salt,qTick,qSeedSalt)` | moore26.c ~:1371, m26run |
| prism Snell refraction (steered) | `0x2ff`: `Dy = +2.72 +- 0.68` (`4.0` SE, `theta ~ 15.2deg +- 3.6deg`); `0x3ff`: `+1.67 +- 0.65` (`2.6` SE, `~9.5deg +- 3.6deg`); `0x23f` steered-only: `-0.82 +- 0.89` (null); `0xa00`: `0.00` — bracket `12.7deg` target | bare/wedge `n=sqrt2` winding wedge, `N=60-100`, `y in [10,28]` steered window | m26run --arm=prism |
| double-slit fringe visibility | `0x3ff`: `70%` (satellite `y=6-8` `5.3`/bin, central `y=14-18` `5.6`/bin, null `y=9-11` `1.0`/bin, `y=10` zero); `0x2ff`: `44%` | `N=100`, `x=6` launch, `SPLIT=0` | m26run --arm=slits (a-slits-trap) |
| Andersen-Bohr divider fill-in | central wall fills the `y=9-11` null `3x` (`3 -> 9` clicks, both `0x2ff`/`0x3ff`) — visibility `70% -> 17%` (`0x3ff`), `44% -> -15%` (`0x2ff`) | wall `x=12..18` at `y=16`, same 2-slit mask | m26run --arm=splitter (b-split-trap) |
| empty-slit wave influence | closing unentered `gap1` (launch fixed): survival `78-88% -> 52-53%`, central ridge `y=13-17` `72% -> 29%` (`0x2ff`) / `78% -> 42%` (`0x3ff`), null `y=18-21` `4% -> 23%` / `2% -> 21%` | `--cl2=1` vs `slits-gap`, `--lx=12 --delay=6` | m26run --arm=slits --cl2 (j-slits-cl2) |
| pilot-wave streamline ceiling | `0` clicks at `y >= 22` under `0x2ff`/`0x3ff` — lower-slit packets never cross the central destructive null into the upper satellite | all full-steering slits/splitter runs | m26run slits+splitter |
| knot bare-subtracted signature | absorption `0.24-0.83x` bare survival; redistribution `L1 = 0.38-0.79` (`0x3ff` at `b=2` clears `y=11-17` `16 -> 0`, `Dy_circ = -7.4`); `0x2ff`/`0x3ff` impact inversion — `b=6` (`y0=12` on `r=4` halo rim) `0.24-0.29x` vs `b=2` (`y0=8` clear) `0.74-0.83x` | knot vs bare arm, `N=80`, `dy`/`dz` torus-wrapped | m26run --arm=knot (h-knot2-b2, i-knot2-b6) |
| raw knot thetaDeg retirement | `39-46deg` deflection appears on `bare` (no-composite) arm — plane-wave launch alignment, not scattering; no packet-sector `d sigma/d Omega` | `knot --dials=2ff,3ff,23f` | m26run --arm=knot |
| cross-beam crosstalk bound | dual vs lone guided survival: `0x2ff` `65%` vs `61%`; `0x23f` `57%` vs `61%` — `~0-10%` crosstalk, not a wall; `mismatch` row flagged (`loneB` ran at base `t0`) | `mode=cross` vs `loneA/loneB`, `N=60-100` | m26run --arm=cross |
| thermal fringe washout | `0x23f` slits survival `52.7% -> 47.5% -> 42.5% -> 35.0%` monotone in `qEmBath`; `eb200` (`SNR ~ 20:1`) flattens hist to `max bin = 1` | `--bath=2000`, `embath=16/64` + `--amp=200` matched-SNR arm | m26run --arm=slits --embath |

## Campaign 6 — `qMaxwell` Stage-1 (maxwell.mjs / test_m26max)

| constant | value | conditions | harness |
|---|---|---|---|
| Gauss invariant | `divE - Q·(charge + chargeFlight) - rho - divJ_pending = 0` bit-exact | `qMaxwell`, all mint/transport/shed/burn paths J-hooked or Dirac-stringed | test_m26max 7-arm matrix |
| Maxwell sector residual | `dI = 0`, `divB = 0` for 200 ticks — `H_EM + rem + W_QUANT·(heat+mass+packetNu+strainBank+ev44+exp[0,1,2])` | all 7 native arms + both wasm arms incl. carrier shell-crossing | test_m26max + maxwell --arm=invariants |
| in-flight packet nu convention | `nu\|\|1` — a coalesced `nu=0` packet still carries 1 quantum (matches export booking `v·(nu\|\|1)`) | `ledger_get`/`ledger_part`, moore26.c ~:8853 | mass-audit ob=2 arm |
| openbox odd-mass export toll | funded-wear `winding+1` booked to `qExport[1]` when destination stays empty (`mass==0` → traveler's debit skipped → +1 unfunded quantum fixed) | `ev84` export path, moore26.c ~:4404 | maxwell ob=2 arm |
| dipole polar null | `S_r(pole)/S_r(eq) = 0.075` | PER=8 z-dipole, 64³, r=16=2λ, t=24..40 window (pre-sponge-reflection) | maxwell --arm=dipole |
| dipole sin²θ mid-latitude | `S_r(45°)/S_r(eq) = 0.404` vs ideal `0.5` | same arm | maxwell --arm=dipole |
| dipole polarization | `Ez²/E² = 0.70` at equator (z-driven dipole) | same arm | maxwell --arm=dipole |
| coulomb directionality | 6/6 probes correct sign (repel +y, attract −y), C-symmetric ±q | dressed ±q source, tracked-probe signed `p_y` | maxwell --arm=coulomb |
| coulomb `F·r²` profile | `8–30k` flat within ±40% | same arm — hop-quantization wobble, Stage-2 open item | maxwell --arm=coulomb |
| lorentz neutral control | ballistic `(16,16,0)` at p0=80·MQ_SCALE | `qMomentum`, `qMaxwell` push | maxwell --arm=lorentz |
| lorentz q↔−B symmetry | trajectory identical under `q→−q` vs `B→−B`, sign-sensitive curvature | same arm | maxwell --arm=lorentz |
| selfwake controls | `q=0,±1` bounded (`pmax=80`, zero growth) | 19-point push-field stencil | maxwell --arm=selfwake |
| selfwake runaway threshold | `\|q\|≥8` self-accelerates: `q=8 pmax=258`, `q=16 pmax=852`; torus ~70× worse than openbox | `RUNAWAY-KNOWN` Stage-2 item — retarded-halo `q·E` instability (hop ~c outruns own halo); `0x80` E-only push identical (`Fb`≈0) | maxwell --arm=selfwake |
| Dirac-string mint | `mx_mint` splits `dq` → `dq>>1` along −x + remainder along +x — cancels carrier's cell-centered self-field at t=0, exact at any parity | all unhooked charge mint/destroy sites | moore26.c ~:1683 |
| push-field stencil | 19-point average (cell + 6 face + 12 edge neighbors) for the Lorentz `q·E`/`q·v×B` push — bounds `\|q\|≤1`, ~4× gain at `q=16` | `mx_cell_eb` push path, moore26.c ~:5377 | maxwell --arm=selfwake |

## Campaign 6 — `qMaxwell` Stage-2 (remediation)

| constant | value | conditions | harness |
|---|---|---|---|
| `qKickSink` kick ledger | funded confirm-kicks debit `qKickSink` (inside `ledger_get`, `ledger_part(11)`), `ev44` = pure heat drain | `resid==0` on wave-guide ledger/cold/beamsplit; `deficit==ev44` to 0.002% on heat-conduct | wave-guide.mjs + heat-conduct.mjs |
| Lorentz push timing | push runs post-Yee-substeps on `grid_next` (post-hop site) — was reading vacated `grid_current[si]` | `qMaxwell` Phase 1d, moore26.c ~:5464 | test_m26max 7/7 exact |
| selfwake `r₀` threshold | `r₀ ~ 4·q²·MQ_SCALE/(4π·2^push_sh·m)` — `q=8` bounded (`pmax=80`) at `push_sh=10`, **`q=16` bounded at `push_sh=12`** (`pmax=80` — `q²` scaling closed across two octaves; `sshift64` truncates `\|q·Ec_self\| < 2^push_sh` to zero kick) | dressed charge, 80t pre-relax push-off, `vac_rate=0` | maxwell --arm=selfwake --push=4,6,8,10,12 |
| selfwake runaway (fixed harness, `push_sh=4`) | `q=8: pmax=326`, `q=16: pmax=1940` — vs Stage-1 `258/852` | same | maxwell --arm=selfwake |
| 1-pt push stencil (dial `0x100`) | never stabilizes: `push=4` → `1172/4510`, `push=10` → `180/374` — 19-pt dilution is load-bearing | `--stencil=0` | maxwell --arm=selfwake |
| 3 Yee substeps (dial `0x200`) | bit-identical pmax to 2-substep — residual is not superluminal-hop Cherenkov (`c_EM=1.5>√2`) | `--sub3` | maxwell --arm=selfwake |
| coulomb `E_y·r²` (clean, nominal `r`) | `3600, 3744, 4032, 4300, 6696, 4214` at `r=4..14` — flat ±8% (r=12 sponge standing-mode); earlier ±40% wobble was harness artifact. **Uncorrected nominal-`r` readout — superseded by the `r_eff` row below** | dressed ±256 source, relax=120, `vac_rate=0`, per-radius boot | maxwell --arm=coulomb |
| coulomb Gauss coefficient | `E_y·r_eff² ≈ 5096–5203` at `r_eff=7..11` — the exact continuum `Q/(4π) = 256·256/4π = 5215` to ~2% (0.2% at `r_eff=11`), from local integer curls + a 1D Dirac string with no Poisson solver | parity bump shifts probes `r→r+1`; `r_eff=p[1]-src[1]` (was mis-multiplied by `r²` in Stage-2 report) | maxwell --arm=coulomb |
| coulomb directionality (clean) | `6/6` at `+q`, `5/6` at `−q` (r=4 attracted probe falls through source — physical, not sign error) | grid-wide signed `p_y` (momentum follows moved mass) | maxwell --arm=coulomb |
| poynting packet steering | `ev88=13` steers, lateral drift `17→6` cells vs unsteered ballistic `(17,17,0)` | `qWaveGuide=0xff` + `qMaxwell 0x40` vector `S=E×B`, `nu=64` ch6 packet in equatorial wavetrain, `vac_flight` | maxwell --arm=poynting |

## Campaign 6 — `qMaxwell` Stage-3 (vector-Poynting slit test, wave-guide.mjs --em=1)

| constant | value | conditions | harness |
|---|---|---|---|
| EM `S_x` fringe map (2-src) | `S_x` maxima at det plane `y ≈ 16` (central `~1.1e3`), `~8.5`, `~23.5`; minima `~0` at `y = 12, 20, 28` — genuine two-source interference in the Poynting flux itself | two `J_add` z-dipoles at `{12,12,16}`/`{12,20,16}`, `T0=4` (λ=4), period-averaged cell-centered `E×B` at `x=23,z=16` | wave-guide.mjs field probe |
| EM fringe spacing | `Δy ≈ 7.5` cells vs continuum `λL/d = 4·11/8 = 5.5` | same | same |
| EM 2-src steered landing | `129/200` clicks, **unimodal at `y=16`** (central `S` max — 94% within ±2 cells `y∈[14,18]`, 73% within ±1, peak bin 35, σ≈1.5) | `qWaveGuide=0x2ff` + `qMaxwell 0x10\|0x40`, `--srcgaps=1 --lx=14` | wave-guide --arm=slits --em=1 --srcgaps=1 --lx=14 |
| EM 1-src steered landing | `76/200` clicks, broad diffuse `y∈[7,23]` — radial `S` antiguides, no focus (proves 2-src capture is interference, not source attraction) | `--cl2=1` | same --cl2=1 |
| EM unsteered control | `194/200` clicks all at `y=24` ballistic | dial `0xa00` | same --dials=a00 |
| scalar slit steered (same session) | `103/200` clicks, broad noisy multi-modal `y∈[0,20]` | `--em=0`, standard slit barrier arm | wave-guide --arm=slits |
| EM steer-only loss floor | `p_steer`-alone dials `0x7f/0xbf/0xff` = **100% loss** (60/60 each) — but NOT wandering: steered arrivals land on unworn det-wall channels, pay `−1` paving toll → `nu=63` fails `geo_gap` resonance (`nu%line!=0 → starved` ev90). **bit 9 `0x200` top-up is the load-bearing bit** (covers deficit `≤line/4` from wall heat, ev89); bit 8 `0x100` hybrid is a no-op under `--em=1` (`U` builds from `flux[]`/`fluxV[]` = 0 with `J_add` drive → `U≡1`, uniform `w>>7` rescale invisible to the proportional draw) | 60 shots/dial | same --dials=7f,bf,ff |
| EM `p_steer` curve (top-up on) | `0x27f`: `31/60` clicks diffuse `y∈[9,26]`; `0x2bf`: `38/60` loose `y∈[14,20]`; `0x2ff`: `39/60` tight `y∈[14,18]` peak 16 — focusing sharpens monotonically with steer rate | 60 shots/dial, `--srcgaps=1 --lx=14` | same --dials=27f,2bf,2ff |
| post-slit scalar baseline (C5) | `78–88%` survival, `72%` of clicks in central ridge `y∈[13,17]` at `0x2ff` — vs EM `64.5%` survival, `94%` in `y∈[14,18]` (73% within ±1 of `y=16`): tighter capture, comparable survival | `slits-gap` arm `--lx=12 --delay=6` (apples-to-apples post-slit launch) | m26run --arm=slits (C5 record) |
| near-field trapping | steered packets orbit driven-sheet near zones (plane source / prism band → lost) — fringe tests need point sources + downstream launch | observed in all plane-drive EM runs | wave-guide --em=1 |
| EM prism (Snell) | **null**: `bare` ≡ `wedge` bit-identical (`ev88=232`, centroid 14.5) — committed winding is not an EM dielectric | `--arm=prism --em=1` | wave-guide --arm=prism --em=1 |

## Campaign 6 — `qMaxwell` Stage-4 (bound-charge dielectric, em-dielectric.mjs)

| constant | value | conditions | harness |
|---|---|---|---|
| `qDielectric` law | charged edges update Ampère as `E1 = E0 + (curlB − J)/eps`, `eps = 1 + (\|q0\|+\|q1\|)>>N` — implicit-division form; the lagged `J_p = chi·dE` deposit diverged at `chi >= 1` (`H → −7e17`) | `qMaxwell=0x10`, `push=0` | moore26.c Ampère pass |
| uncharged-mass control | `mass=240` slab ≡ `bare` **bit-identical** — mass is EM-invisible; only `charge` couples | `--arm=uncharged` | em-dielectric --arm=uncharged |
| free-carrier plasma runaway | `push=5 qmom=255` massed `q=64` slab: `Ez → 2297`, `H → 9.5e11` (Lorentz→hop→`J=k·MQ_SCALE` feedback) — bound charge is the only stable dielectric | `--arm=slab` push>0 | em-dielectric --arm=slab |
| in-slab field concentration | `eps=2`: `Ez` inside slab `11.7` vs bare `5.4` (2.2×), `By` collapses `0.2` vs `1.6` — impedance drop + slowed `c/√eps` buildup | `--arm=slab --xdn=32` | same |
| EM refraction (prism broken) | transmitted `\|Ez\|` y-centroid `+5.6` cells at `eps=2` (`diel=6`; Snell `+4.5`), `+10` at `eps=3` (`diel=5`, `H=64`; Snell `+9.0` — the `H=32` `+3` read was torus wrap) vs bare `yc≈15.4` — exit face `arctan(1/2)=26.565°` | `--arm=wedge`, band `J_z` drive `amp=2000`, dipole-row wedge `\|q\|=64` odd cells | em-dielectric --arm=wedge |
| total internal reflection | `eps=5` (`diel=4`): NO refracted beam — `sin(θ_t)=1.000`, critical angle dead-on the 26.565° face — TIR cutoff where Snell puts it | same | same |
| dielectric ledger seal | `H_diel = Σ(2·eps·E² + 2·B² − B·curlE)` via shared `mx_eps` in Ampère/dH-ledger/H_get/J-string bookings — undriven 200t through the charged slab `resid == 0` bit-exact; `divE` reads bound surface charge as residual (physically correct) | `--arm=slab` undriven 200t | seal probe |

## Pre-Campaign-7 & Campaign-7 calibration

| constant | value | conditions | harness |
|---|---|---|---|
| `qWaveGuide` low-k speed | `c0 = 1.4142 ± 0.001` (predicted `√2`) | 64³ periodic, `vac_pol=3, wave_guide=2048`, standing-wave projection, all 3 rays | disp-aniso-3d |
| `qWaveGuide` dispersion `b` | `{−0.0432, −0.0593, −0.0702}` on `[001]/[110]/[111]` vs `b_FCC = {−1/24, −1/16, −5/72}` — within 10%, ordered `[001]>[110]>[111]` ([111] slowest) | same | same |
| `qMaxwell` low-k speed | `c0 = 0.9998` (predicted `1.0`) | `qMaxwell=0x10`, same geometry | same |
| `qMaxwell` dispersion `b` | `{−0.0641, −0.0223, −0.0076}` on `[001]/[110]/[111]` vs `b_Yee = {−1/16, −1/48, −1/144}` — within 10%, **opposite ordering** `[111]>[110]>[001]` ([111] fastest) | same | same |
| linear-LIV bound `a1` | no isotropic `O(k)` term survives spec choice: `{k²,k³,k⁴,k⁶}` diagnostic shows the raw 3-param `a1` absorbed the missing even tail (`mx[110]` `+1.11e-3 → −2.8e-4`, `mx[001]` `+1.51e-3 → −5.9e-4` once `k⁶` modeled) while waveguide `a1` flips sign across specs (`wg[001]` `+5.3e-4 → −3.2e-3`, collinear `k³`/`k⁶`) — extraction-floor artifact, gated as a both-specs-robust null | 12-ray fit set | same |
| LCP/RCP degeneracy | `ω_f(h=+1) = ω_f(h=−1)` bit-exact on all 12 modes, `divB` preserved bit-exact (rounded `[110]`/`[111]` seeds keep `2→2`, `1→1`) — a real measurement: travelling `+k` seed (E + `k̂×E`), torus-periodic carrier, fixed two-phasor normal equations (off-diagonal conjugations corrected), `divE ≤ 8` gate. Earlier version was vacuous (non-periodic `[110]`/`[111]` phase, sign-flipped `<p1\|p2>`/`<p2\|M>` inner products, no gate) | circular travelling-wave seed, `m ∈ {2,4}`, 3 rays | same |
| **wave-sector quantization floor** | `wave_step` freezes any mode with `\|lap\| < eps = 8` (integer `lap/eps`); plane wave `\|lap\|max = 4Ak²` → `k_floor = √(2/A)` → `λ_max ≈ 240 cells` at `A=3000`, `~800 cells ≈ 80 fm` at int16 ceiling `A=32767` | 4096×8×8 corridor: solo `m=1` reads `frozen:true`; stacked `m=1,2` read `pegged:lo c=0.200000` (scan-floor peg — earlier `0.186` was a bracket escape, now clamped) | disp-aniso-3d corridor + direct probe |
| `qMaxwell` 409.6 fm endpoint | `c(m=1) = 0.999885` — `0.012%` off `c = 1` at `λ = 4096` cells | 4096×8×8 corridor, `0x10` | disp-aniso-3d corridor |
| neutral free-flight law | `v = √2·min(1, p3/200)` tracks within Bernoulli σ over `p3 ∈ {0..400}` × 8 seeds | 64³, `mass=200` neutral carrier, `T=40` | cherenkov-wake arm C |
| Cherenkov superluminal excess | dress-subtracted `ΔH_EM` ratio `A/B = 1.86` (gate `>2` — sub-threshold; arm B at `c_EM=1.5` sits 6% under its own cone, near-threshold emission `104.8M` vs A `194.7M`) | `p3 ∈ {260,400}`, `q=8`, `0x10` vs `0x210` | cherenkov-wake |
| discrete-hop bremsstrahlung cutoff | arm B `ΔH_EM` rises `68.7M→184.5M` through `p3=170` (hop duty `~0.87` — jittery start-stop hops radiate), then **drops to a flat `173.5M`** for all `p3≥200` (duty `=1.00` — uniform 1-hop/tick motion emits nothing); arm A's `190.6M→227.4M` rise over the same window isolates the pure Cherenkov excess | `q=8`, `c_EM=1.5` arm B | cherenkov-wake |
| Cherenkov wake asymmetry | trailing `B/A = 2.70×` far-field energy asymmetry — conical wake signature decisive (the `17.26×` first recorded was inflated: the fieldScan split wasn't wrap-aware, misbinning near-field across the torus seam) | `p3 = 200`, arm A mean over 8 seeds, wrap-aware `du()` | same |
| radiative drag | `Δp3 = 0` — `ev91/ev92/ev93 = 0` at every setting: 19-point self-wake stencil averages the carrier's own field to ~0 at its site, Lorentz push never engages. Historical footnote: arm B once recorded `dP3 = +1` at `p3 = 400` — unclamped `vel = 2.0c` fed `q(v×B)`, `Fe+Fb` cleared `2^push_sh` while `ke = kb = 0` hid the deposit; `\|vel\|` now clamps at `√2` and `ev93` counts the total impulse (rev ≥ c3344a6) | all arms | same |
| string `L_break` hard gate | `ev6` fires iff `len ≥ 12` — identical at `qSat ∈ {96,128,160}` → break length is structural (Phase-7 head-detector), not energetic | `{1,1,0}` saturated tubes `L ∈ {6..20}`, 32³ | string-break-thermo |
| fracture ledger | `2·endMass + 128 = wDrain` exact at every break | same | same |
| L=13 ledger anomaly — FIXED | was `resid = +2^27` (one `W_QUANT·128` mint): dying `nu=128` fragment booked `+127 heat + 2 winding` vs `−1 nu` on the offer-decline path — closed by the conservation sprint (rev ≥ 0269877); `resid = 0` at `L=13` on all three `qSat` gauges | `L=13`, all three `qSat` | same |
| bath melting | `qBathEq` does NOT cleanly melt: `ev79` erosion at `T0 ≤ 512` inverts to `ev80` investment at `T0 ≥ 1024` (lanes pulled to `w̄ = T0>>batheq`); `ev6` fires at `T0=4096` from inflation-driven saturation | `T0 ∈ {64..4096}` | same |
| ~~`T_melt` (planckbath)~~ — RETRACTED | `T0 ≈ 1093` was a harness artifact: `wBulk` summed all 26 winding channels vs the compare arm's ch 6/7 — bath-invested winding fake-crossed the 10% gate. Corrected metric: NO crossing in 200t (`min dW = 61.2/240` at `T0 = 4096`; core erodes `226 → 61` over `T0 = 1024 → 4096` without melting) | `vac_rate=64, vac_spec=47` open arm, `wBulk` = ch 6/7 only | same |
| mid-band composite shear — RESOLVED | was `wO -> 0.09-0.31`, `rms -> 9-12`, `cells -> 24-35` at `v ~ 0.15-0.4c`: site-salted `rand_site(si,88)` rate-gate draws let reservoir members hop independently (draw decoherence, not structural instability). Under `qVolRoute`'s shared `momentum^qTick` hash extended to the `\|p\|/m` gate, members pass/fail in lockstep: `wO = 1.00` flat, `rms = 2.5` (R=3 mask floor), `cells = 68`, `m = 17408 -> 17440` over 150t at `p in {170,800,1700}` x/diag | `64^3`, `R=3` wound ball, `skel=6 bs=4 em=1 vf=1` | mass-audit `--arm=ball` |
| skeleton energy/drag share | wound ball `E ~ 96k` vs bare-mass ball `E ~ 17k`; wound `v = 5.4` vs bare `7.9` at `p=800 diag` — committed winding carries most of the energy and acts as inertia; `skel=0` composite stays rigid but `wO -> 0.00` (skeleton lag, separate dial) | same | same |
| `n+p -> d+gamma` release | fusion of two `R=3` wound balls (`p=800`, `v~0.3c`, `volroute=1` lockstep) + `qFuseGamma=4`: merger pools ~10x mass onto ~31 cells (`lw/m ~ 2-3.9`, below the `4m` band — held-cell evaporation exemption froze it => baseline `exp=0`); channel sheds `mass-lw/4` surplus as transporting packets on the thinnest even face: `exp[0] -> 11094` over `250t`, remnant `34840 -> 15599` toward band asymptote, `iE` drops 1:1, `boxW +4870` self-absorption + `boxH +2861` thermalized, remnant bound (`iCells=30`, `iWo=0.71`) | `64^3`, `skel=6 bs=4 oddw=1 em=1 vf=1`, `capGate=1` | mass-audit `--arm=collide` arm A |
| fusion-gamma controls | `parCore=1` hard-core jam `exp=0` 120t (pile cells in-band); lone relaxed ball `ev95=0`, `exp=0` (`lw/m=4.5`); `fg=0` leaves `release=0` baseline | same | same + `fusion-probe.mjs --mode=lone` |
