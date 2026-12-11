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
concluded campaign arcs live in the archive:
[campaign 1](/interference/archive/moore26-findings-legacy)
(transport foundations → thermal/bunching) and
[campaign 2](/interference/archive/moore26-findings-chirality-bell)
(chirality & discrete symmetries → Bell/desc corridors → EOS →
carrier lifecycle). This page carries the current campaign — the
scattering/collision/field program: the mass spectrum audit, the
form-factor & cross-section chases, the live-vacuum wave optics,
moving-composite integrity, two-composite collisions, and the
free-space signed Coulomb field.

<!-- Convention: this page carries the **current** campaign only. When
an arc concludes, its sections move to the campaign archive — don't
keep appending legacy in place. If the page outgrows a single
campaign, it becomes an overview with per-campaign sections. -->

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
| **Vacuum & wave optics** `[N+M]` | Lossless propagation at c, diffraction, refraction, dispersionless EM waves | `qVacWave=16` delivers a live 3D wave vacuum (`c_vac = 0.681`, `n = 1.38 -> sqrt2` lossless winding dielectric), double-slit fringes (`Delta_y ~8.0` vs `8.1`, `97%` nulls, `4.4x` peak), exact Snell prism refraction (`13deg` vs `12.7deg`), and wireless 3D Faraday induction across 16 cells of bare vacuum (`t = 25` vs `~21` causal floor, all 4 controls silent). **Gaps:** `flux[0..2]` evolves as three uncoupled scalar waves (no curl-B / transverse polarization constraint div.E = 0); free-space signed Coulomb verified to the unscreened `1/r^2` law + Newton-III + Rutherford, but the retarded-Jacobi self-wake still runs away on any moving charge; wave/particle carriers live in *two disjoint registers* with different speeds (`~0.71` vs `sqrt2` cells/tick) | **Substantially narrowed** |
| **Quantum vacuum (Casimir)** `[M]` | Zero-point `T = 0` mode exclusion (`F/A ~ hbar c / L^4`) | Classical thermal (Lifshitz) mode-counting measured across all dimensions: `~1/L` (1D), `~0.87/L^2` (2D), `~0.5/L^3` (`(1-Tn)*L^3 ~ 0.4-0.6`, 3D free-space). **Gaps:** cold vacuum is `0/0` (no `T=0` zero-point energy); 3D `qWavePress` load-cell force at `wp <= 18` is plate-drain cooling (`netfx*L ~ const`), leaving field-level `Tn` as the only clean 3D observable | **Thermal closed; T=0 ceiling** |
| **Stopping power & scattering (A.15, D.51)** `[N+M]` | Lossless vacuum flight, material `dE/dx`, diffractive form factors `F(q^2)` | `qVacFlight=1` restores lossless vacuum (`0.000 nu/link`, `drip = 0`), right-side-up Bethe-Bloch (`-1.000 nu/link` in mass/heat, equalized `v=1/v=64` carry), and clean `sigma(b)` (`P_past = 0.50` at `b=0 -> 0.88-1.00` at `|b|>=1.41`). `wave-optics --arm=knot` closes A.15 in the wave sector: mass-core forward shadow cone (`0.45/0.54/0.85` at `8/23/38deg`) + dielectric-halo lensing (ring deficit `0.42-0.83`, bright ring `1.10-1.14` at `68-83deg`). **Gaps:** the packet-sector elastic differential stays a pure forward delta (angular structure lives only in the wave sector) | **Packet flight + wave-sector form factor closed (odd-sublattice cores included)** |
| **Spinors, correlations & Bell** `[N]` | Continuous Bloch-sphere states, `4pi` spinor double cover, `E(theta) = -cos(theta)`, Bell `S = 2sqrt2` with no-signaling | `frame-rw` certifies the 2O double-cover merge gate (`-e` decline vs. `-i`/`+e` admit). Bare-register fracture remnants give `E(theta) ~ cos(1.2 theta)` (`S_max = 2.0000`), and `0/24336` covariant latches counterfeit QM. `desc[32]` + `oddFrame` hits `S = 2.8281` via lattice-path holonomy (`path-bell`), heralded swapping (`S_cond = 2.69-2.74`), and reversible erasure (`nb <= 2`). **Gaps:** native holonomy is Clifford-discrete (`+45deg` authored once at prep); `desc[32]` is `{Z,X}`-closed (no `Y` block), hits a hard 6-tag byte cliff at `nb = 5`, and runs vertex-side algebra rather than emerging from bare winding | **Split: double-cover & DH corridor work; bare NodeState[N] stays LHV (S <= 2)** |
| **Mass, gravity & equivalence** `[N+M]` | `m_inert = m_grav = E_rest/c^2`, `1/r^2` long-range gravity, binding-energy radiation, Compton `R*M = const` | Under `qEnergyMass=1`, active and passive `m_grav = E_rest` (`1:1`), and radiative mass defect works (`wellmax` drops `3760 -> 2362` as packets escape). **Gaps:** zero binding-energy photon during fusion (`release = 0` — collide ledger closed: 0.9c impact radiates nothing directly, annihilation exits via the HEAT channel); moving knots abandon their winding skeleton by `t = 15` unless `qSkeletonShift` co-migrates it (reversing `m_inert` back toward bare `mass`); gravity is short-range Yukawa (`lambda ~ 5-7`) or linear eikonal, not `1/r^2`; knots obey `R ~ M^{1/3}` (density-set, no Compton scaling) | **Partial; 1/r^2 & fusion defect missing** |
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
   speeds (`0.681` vs. `sqrt2` cells/tick). Nature's photon is
   one carrier that both interferes and clicks.
2. **Scalar vs. gauge/vector EM**: `qVacWave` propagates three
   independent scalar components — enough for wireless Faraday
   induction and Snell's law, plus a signed `elec` field that
   sources a verified unscreened `1/r^2` static law + Newton-III
   + sign-separated Rutherford deflection — but still no
   transverse Maxwell polarization, and the retarded-Jacobi
   self-wake still runs away on any moving charge.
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
moving target first); mobile-charge dynamics (`elec` landed —
unscreened 1/r^2 + Newton-III + Rutherford verified — but the
retarded-Jacobi self-wake still runs away on any moving charge);
spin-to-energy feedback — `qSpinCouple` oddFrame hyperfine force +
escaping-packet defect channel both verified (spin-dimer.mjs:
sign-separated force, 81%-exported gamma, bit-exact
Ebox+nuFly+exp0 ledger); remaining: composite-scale bound-state
retention, and `desc[32]` stays `{Z,X}`-only with a 6-tag byte
cliff.


## mass-audit — the m_inert != E_rest spectrum, measured (weigh/defect/radial)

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

## qVacWave — the live-vacuum inversion (Seam A)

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

## freecavity — the zero-clamp free-space Casimir measurement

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

## 14-dial unified re-audit (Seam A + Seam B active together)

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

## qVacFlight — the packet-sector density-DOF inversion (Seam A')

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

## wave-optics — native wave phenomenology on the live vacuum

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

## wireless.mjs — free-space 3D EM radiation & reception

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

## knot scattering — the wave-sector form factor (A.15 closed)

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
- **Boundary condition — SUPERSEDED by the odd-sublattice
  coupling cut**: a core painted on odd cells ONLY used to be
  wave-invisible (bare==odd-core — Phase 1d's Laplacian reads
  even cells only). Phase 1d now clamps an even cell BRIDGED by
  odd matter (>=2 face-adjacent odd neighbors each with
  mass>=qVacWave — nOdd>=2, not a sum: the first sum-based cut
  dilated every knot +1 cell and muted wireless antennas +
  freecavity plate faces, all restored). `--tgt=odd` now
  scatters like the both-parity core (ratio band 0.86-1.10 vs
  flat 1.00 pre-patch) — a pure odd-sublattice composite has a
  real wave-sector form factor; the halo is no longer its only
  wave coupling.

## ball — moving-composite survival probe (mass-audit --arm=ball)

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

## collide — two-composite head-on collision at ~0.9c (mass-audit --arm=collide)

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

## coulomb — free-space signed electrostatics (mass-audit --arm=coulomb)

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

### elec hardening cut — audit-driven fixes + Rutherford pass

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
    qp=+-1 — the "--qp=8" flag was silently swallowed by an
    opts.qp??arg precedence bug, fixed in the closing cut) launched
    (18,18,32) at p=200 ~0.05-0.1c toward the +256 target at b~4.2:
    +1 decelerates at the target plane and the remnant slides -y;
    -1 deflects +y toward the target; 0 stays on y=x. Balls still
    dissolve ~t=60-90; single cells remain the clean projectile.

#### elec closing pass — int32 deterministic field, Newton-III live

Three audit catches closed (jellium mean under openbox, the
opts.qp precedence bug, missing intact-band dials), then the field
was promoted to `int32_t` fixed-point (source `<<8`, deterministic
truncation — rand_site noise gone entirely, `eleak=0` allowed,
clamp +-1e9, `g_elecMean = openbox ? 0 : eSum/QSites`):

- **Newton-III is quantitative.** flaw now puts source AND probe
  on odd cells ((17,32,32) + even r): F_src/F_probe = -1.0025,
  -1.0024, -1.0085, -1.043 at r=4/6/8/10 — equal-and-opposite to
  <1% in the clean window.
- **C-symmetry ~0.03%**: qc=-256 mirrors +256 on F_probe
  (-28,000 vs +28,008), F_source (+27,888 vs -28,076), and
  elec@src (-2,385,191 vs +2,385,418); residual is the probe's
  own +1 self-hill.
- **1/r^2 core — CONFIRMED, was diffusion lag not boundary
  images**: the first-pass F(r)=84k/28k/10.3k/3.8k/1.3k/0.32k sag
  was the ediff=104 front (D=9/ediff=0.0865 -> reach ~9.5 cells in
  260t) plus t=0 transient integration; the measured F*r^2 ratios
  matched the exact 3D erfc transient factor point-for-point.
  Corrected arm (source at box center (31,32,32), ediff=28,
  epush gated during settle=400, post-settle integration only)
  gives F(r)=6960/3120/1680/960/720/480 at r=4/6/8/10/12/14 —
  **F*r^2 flat +-8% (111k/112k/108k/96k/104k/94k), exponent
  ~2.0-2.1** inside 64^3, Newton-III F_src/F_probe = -1.00 to
  -1.16.
- **z-symmetry — vol_route was the missing dial**: the
  deterministic field did NOT fully restore z=32 — a pure -y
  repulsion deposits identical momentum on pairs 7 (0,-1,-1) and
  8 (0,-1,+1), and qVolRoute=0's strict argmax always hands the
  tie to pair 7, z-stepping the cell to 21. With vol_route=1 the
  tie breaks symmetrically across ticks: +1 repels off the target
  plane holding z=32+-1 (was ->21), -1 swings through, 0 straight.
- **qWellPush self-wake — REAL self-braking** (correcting the
  earlier NULL: wp0/wp4 both passed no wp field, so both ran
  wp=0). Live wp=4 on m=256 stalls the cell at (9,11) and decays
  it 256->31 parked; wp=8/10 drive it backward and kill it (m=1).
  The lagging self-well gradient pulls backward as predicted —
  braking drag, not runaway. NOTE: qWellPush in C still loops
  e=0..12 (parity-leaking) with signed >> — flagged, not fixed.
- **ruth intact band + camera fix**: rax/ray only updated during
  the ramp, so the coasting ctrl flew out of the frozen census
  sphere — the "0 dissolves en route" was a tracking artifact.
  With per-tick tracking: qp=0 keeps m~15000/17408 through t=120.
  CORRECTION on the stopping mechanism: there is no target
  winding halo — the target is charge-only (no mass, no winding),
  so `tgtW~20000`/`tgtM~4000` read by the r<=6 census sphere are
  the BALL's OWN co-migrating skeleton crossing it at closest
  approach (b=4.24 < 6). And the qp=0 crawl isn't a medium —
  the ramp loop `momentum_at_set(...,3,PD)` rewrites every merged
  cell's momentum to PD each tick, halving p/E_rest per merge
  (v ~0.14 -> 0.04/tick). Sign separation survives: +1 sheds to
  m=2824 and exits -y/+x, -1 quasi-captures (m~11000 parked at
  the target sphere edge).

## 15-dial unified audit (+vac_flight) & drip-free sigma(b)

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

## spin-dimer — oddFrame hyperfine force + defect channel (qSpinCouple)

First spin-to-energy feedback cut (the last open native-window
item). `bondPar` was rejected up front — antiparallel bondPar is
matter+antimatter (contact annihilation owns it), so the Delta-N /
rho-pi register has to be `oddFrame` (the 2O double-cover path
record). Three pieces, all behind a new default-off dial
`qSpinCouple` (moore26_spin_couple_set):

- **M26DOT[48] alignment table** built in build_frames: for any
  relative frame dF = fA^-1*fB (Cayley+inverse tables), M26DOT[dF]
  = round(4*w(dF)) in {-4..+4} — +4 parallel same-sheet, 0
  orthogonal pi-rotation, -4 antiparallel conjugate-sheet. Exact
  rigid-translation invariance falls out for free: hopping both
  cells along the same edge conjugates dF, and w is a class
  function on SU(2).
- **Hyperfine force** (Phase 1c, odd-cell loop): for each pair of
  massive odd cells sharing a committed conduit (d=0..5 face
  geometry, ni2>si dedup), k = (min(mA,mB)*dot)>>qSpinCouple is
  deposited on the bond axis's 4 AXP transport pairs — dot<0
  pulls the pair together, dot>0 pushes apart; the defect shed
  journals as ev86 (66 stays refusal recoil).
- **Mass-defect channel**: antiparallel pairs shed capped winding
  (|k|, <=64 per channel lane per tick, split symmetric across the
  bond channel pair) from the shared conduit **as a transporting
  edge packet** (radiate() onto a rotating channel ec=6+((ci+t+6*lane)%12),
  nu=s), down to a dot-lowered groundFloor (GF - 16*|dot|).
  Parallel and orthogonal pairs refuse — the packet is real
  radiation: under qVacFlight+qOpenBox it flies the vacuum
  losslessly and books to qExport[0] on exit. (First cut dumped
  shed into heat — retained 100% of E_rest locally, leaked only
  h>>7/tick: wrong register entirely.)

Harness `script/cascade/spin-dimer.mjs`: two pinned mass=8192 odd
cells at (13,16,16)/(15,16,16) sharing conduit (14,16,16), face
lanes w0/w1 = 1024, 32^3, em=1, sc=8 (k=128/pair, 512/tick summed
over 4 pairs):

| arm | frames (fA,fB) | dot | FA at t<=8 | verdict |
|-----|----------------|-----|------------|---------|
| updn | (0,1) | -4 | +512/tick: A->+x, B->-x | attraction |
| upup | (0,0) | +4 | -512/tick | repulsion |
| orth | (0,2) | 0 | 0 | null |
| off  | (0,1) sc=0 | — | 0 | dial-off null |

- **Force law is exact**: FA accumulates +1024 per 2 ticks to
  +4096 at t=8 (512/tick — the predicted k*4); FA = -FB every
  tick (Newton-III); orthogonal and dial-off read exactly zero.
- **It moves real cells**: pinned until |p|~4096 crosses the hop
  gate at t~10 — updn hopped TOWARD the conduit (14,15,16)/
  (14,17,16), upup AWAY (12,15,16)/(17,18,16). Sign-correct
  displacement, then the 2-cell dimer de-bonds and disperses —
  bound-state retention needs a composite-scale test.
- **Delta->N+gamma mass splitting — LANDED** (closing cut):
  shed->packet + qVacFlight=1 + qOpenBox=1 + qAttract=1.
  First pass (sc=10, w0=1024): updn exp0=114 vs controls 2,
  Ebox -122 vs -2, ledger closed 0.04% — but the accounting was
  WRONG twice (corrected by audit):
  - Emitted nu was ~382, not ~1152: Phase-4 conduction drained
    w0/w1 below the dot-floor by t=6 (1024>>qSat=128 conducts
    (w-127)>>3/lane/tick), so most of the paint left via
    conduction, not photons.
  - And 382->114 was NOT "90% box reabsorption": ~25-50% was
    same-tick recapture (packets minted into grid_next right
    before Phase-2 OFFER runs at site_level=8->4), then a REAL
    ENGINE BUG did the rest — node_opaque_flight flagged any
    winding[c]>0 as opaque, so each photon's own 1-unit paving
    trail read as live matter to the next hop: a self-sustaining
    -1nu/hop wake that burns ~14-15 nu/photon across 32^3 and
    would burn MORE in a bigger box (inverting the
    "box-limited" conclusion). Fixed: winding opacity now gates
    on >=qCommitMin (matching site_level/vacBare).
  - Also the conduit well readout (7047 vs 9138) was a
    misattribution: u16 well saturated on mass=8192 cells and
    the diffusive inflow changed when updn's cells hopped —
    dispersal + clamping, not a -23% gravitational defect.
- **Clean regime verified** (Meissner-locked: w0=w1=120 < qSat,
  ground_floor=120 so controls emit exactly 0, site_level=1,
  mass=2048, welltune(28,3), sc=10): updn emits 128 nu ->
  **exp0 = 104 (81% exported, no box-size dependence)**,
  Ebox drops exactly -104 (1:1 with export), and
  Ebox+nuFly+exp0 = 4336 **bit-exact every tick**; upup/orth/
  off hold Ebox=4336 flat with exp0=0. Force still exact
  (+32/tick = k*4 at k=8, FA=-FB); conduit well reads 209 vs
  571 but well remains a confounded readout for the defect —
  Ebox/exp0 is the ledger. dedx --vf=1 (0.000 nu/link,
  nu96 intact) and xsec --vf=1 (drip=0 every nu) show zero
  regression from the opacity fix.
- **Honest gaps remaining**: the 2-cell dimer still de-bonds at
  t~16-24 (sign-correct hop direction survives); the defect
  magnitude itself is dial-set (|k| vs floor), not yet tied to
  a physical spectrum. The earlier mA/mB=0 mystery was a
  harness bug — site reads don't follow hops.
