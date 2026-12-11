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
(transport foundations → thermal/bunching),
[campaign 2](/interference/archive/moore26-findings-chirality-bell)
(chirality & discrete symmetries → Bell/desc corridors → EOS →
carrier lifecycle), and
[campaign 3](/interference/archive/moore26-findings-scattering-spin)
(mass-spectrum audit → form-factor/cross-section chases →
live-vacuum wave optics → collisions → free-space Coulomb →
spin→energy splitting). This page carries the standing
scoreboard — the deviations table, the architectural walls, and
the open-items queue — plus any campaign in flight.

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
| **Vacuum & wave optics** `[N+M]` | Lossless propagation at c, diffraction, refraction, dispersionless EM waves | `qVacWave=16` delivers a live 3D wave vacuum (`c_vac = 0.681`, `n = 1.38 -> sqrt2` lossless winding dielectric), double-slit fringes (`Delta_y ~8.0` vs `8.1`, `97%` nulls, `4.4x` peak), exact Snell prism refraction (`13deg` vs `12.7deg`), and wireless 3D Faraday induction across 16 cells of bare vacuum (`t = 25` vs `~21` causal floor, all 4 controls silent). **Gaps:** `flux[0..2]` evolves as three uncoupled scalar waves (no curl-B / transverse polarization constraint div.E = 0); free-space signed Coulomb verified to the unscreened `1/r^2` law + Newton-III + Rutherford, but the retarded-Jacobi self-wake still runs away on any moving charge; wave/particle carriers live in *two disjoint registers* with different speeds (`~0.71` vs `sqrt2` cells/tick) | **Substantially narrowed** |
| **Quantum vacuum (Casimir)** `[M]` | Zero-point `T = 0` mode exclusion (`F/A ~ hbar c / L^4`) | Classical thermal (Lifshitz) mode-counting measured across all dimensions: `~1/L` (1D), `~0.87/L^2` (2D), `~0.5/L^3` (`(1-Tn)*L^3 ~ 0.4-0.6`, 3D free-space). **Gaps:** cold vacuum is `0/0` (no `T=0` zero-point energy); 3D `qWavePress` load-cell force at `wp <= 18` is plate-drain cooling (`netfx*L ~ const`), leaving field-level `Tn` as the only clean 3D observable | **Thermal closed; T=0 ceiling** |
| **Stopping power & scattering (A.15, D.51)** `[N+M]` | Lossless vacuum flight, material `dE/dx`, diffractive form factors `F(q^2)` | `qVacFlight=1` restores lossless vacuum (`0.000 nu/link`, `drip = 0`), right-side-up Bethe-Bloch (`-1.000 nu/link` in mass/heat, equalized `v=1/v=64` carry), and clean `sigma(b)` (`P_past = 0.50` at `b=0 -> 0.88-1.00` at `|b|>=1.41`). `wave-optics --arm=knot` closes A.15 in the wave sector: mass-core forward shadow cone (`0.45/0.54/0.85` at `8/23/38deg`) + dielectric-halo lensing (ring deficit `0.42-0.83`, bright ring `1.10-1.14` at `68-83deg`). **Gaps:** the packet-sector elastic differential stays a pure forward delta (angular structure lives only in the wave sector) | **Packet flight + wave-sector form factor closed (odd-sublattice cores included)** |
| **Spinors, correlations & Bell** `[N]` | Continuous Bloch-sphere states, `4pi` spinor double cover, `E(theta) = -cos(theta)`, Bell `S = 2sqrt2` with no-signaling | `frame-rw` certifies the 2O double-cover merge gate (`-e` decline vs. `-i`/`+e` admit). Bare-register fracture remnants give `E(theta) ~ cos(1.2 theta)` (`S_max = 2.0000`), and `0/24336` covariant latches counterfeit QM. `desc[]` (`M26_DESC_BYTES = 256`) + `oddFrame` hits `S = 2.8281` via lattice-path holonomy (`path-bell`), heralded swapping (`S_cond = 2.69-2.74`), and reversible erasure through `nb = 10`. The widened format is `{X,Y,Z}`-closed: `desc_apply_frame` is total on `2O` — an `xy+yz` edge path reaches the same CHSH setting (`S = 2.8281`, `--arm=xyp`) that leaked `-1` under the old `{Z,X}` layout. `qDescForce` makes the payload interaction-active: the local `C_AB = <sigma_A . sigma_B>` contraction feeds `qSpinCouple`, giving `dot = +4` for `|uu> = |T_0>` (repel, `exp0 = 0`), `dot = -4` for `|ud>` (`128 nu` shed), and **`dot = -12` for `|Psi->`** — `3x` attraction, `184 nu` exported (all 8 emitted photons escape — `100%` of the paving-toll ceiling), `Etot = 4336` bit-exact. `qDescDecoh` adds density-driven native decoherence: strict vacuum no-op (parked record byte-exact), a shared `Z`-bath leaves the singlet in an exact DFS (`vacdc` ≡ `vac` bit-for-bit), a one-sided slab glides `|Psi->` onto the `|ud>` floor (`dot -12 -> -4`, `exp0 = 104`) or depolarizes it entirely (`dot ~ 0`, `iso`), with evicted norm banked to `ev87` and `Etot` bit-exact. **Gaps:** native holonomy is Clifford-discrete (`+45deg` authored once at prep); `desc[]` still runs vertex-side algebra rather than emerging from bare winding; singlet drain ends early by construction (conduit decommits at `w < qCommitMin` after `4` shed ticks) | **Split: double-cover, DH corridor & entanglement-active force work; bare NodeState[N] stays LHV (S <= 2)** |
| **Mass, gravity & equivalence** `[N+M]` | `m_inert = m_grav = E_rest/c^2`, `1/r^2` long-range gravity, binding-energy radiation, Compton `R*M = const` | Under `qEnergyMass=1`, active and passive `m_grav = E_rest` (`1:1`), radiative mass defect works (`wellmax` drops `3760 -> 2362` as packets escape), and the `qSpinCouple` `Delta -> N + gamma` splitting is conserved: an antiparallel-`oddFrame` dimer sheds `128 nu` as transporting photons, `exp0 = 104` vs `0` controls, `Ebox + nuFly + exp0` bit-exact. **Gaps:** zero binding-energy photon during fusion (`release = 0` — collide ledger closed: 0.9c impact radiates nothing directly, annihilation exits via the HEAT channel); moving knots abandon their winding skeleton by `t = 15` unless `qSkeletonShift` co-migrates it (reversing `m_inert` back toward bare `mass`); gravity is short-range Yukawa (`lambda ~ 5-7`) or linear eikonal, not `1/r^2`; knots obey `R ~ M^{1/3}` (density-set, no Compton scaling) | **Partial; 1/r^2 & fusion defect missing** |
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
moving-composite integrity at nuclear speeds (`v ~ 0.3-0.7c` —
kicked R=3 wound ball sprays ~80 cells, single carrier sheds its
skeleton by `t=15` unless `qSkeletonShift` full-hands-off); the
`release=0` fusion defect photon (`n+p -> d+gamma` needs an intact
moving target first); mobile-charge dynamics (`elec` landed —
unscreened 1/r^2 + Newton-III + Rutherford verified — but the
retarded-Jacobi self-wake still runs away on any moving charge);
composite-scale bound-state retention under `qSpinCouple`/`qDescForce`
(the spin force + exported-gamma splitting is verified — the 2-cell
dimer just de-bonds at `t~16-24`); `desc[]` correlation algebra
still lives in a vertex-side register rather than emerging from
bare winding.

## Campaign 4 — widened local descriptors & entanglement-active contact

Two-stage upgrade of the `desc[]` operator payload: Stage 1 widened
the record `32 B -> 256 B` (`#ifndef M26_DESC_BYTES` compile-time
switch; `NodeState +224 B`) and made `desc_apply_frame` **total on
`2O`**; Stage 2 added `qDescForce`, a default-off dial that computes
the `qSpinCouple` pair `dot` from a local Heisenberg contraction of
the two descriptors instead of `M26DOT`.

**Format** (`script/lib/desc.mjs` = single shared codec; all six
desc harnesses import it): `b[0..2] = nx,ny,nz`, `b[3] = nt (0..16)`,
`b[4] = 0x01|(flags<<4)`, `b[8..23]` = 16 u8 tags, then
`NSLOTS = (BYTES-24)/6 = 38` slots of `int16` Q8.8 amp + `uint32`
Pauli word (`16 x 2-bit`) in canonical `{X,Y,Z}` order.
`desc_apply_frame` now conjugates all three blocks per world axis
(`r = M26ROT[g][ax]`, `src = |r|-1`, `sgn` on the `int16` amp) —
**zero Y-leaks**, all 12 FCC edges (`xy`, `xz`, `yz`) conjugate
records cleanly. `moore26_desc_size()` + `moore26_desc_force_set(v)`
are exported on both build lists.

**Stage 2 — `qDescForce` contraction.** When the dial is on and both
pair cells carry a nonzero record, `dot` comes from
`C_AB = <sigma_A . sigma_B>`: per world axis, the shared tags'
Pauli products are contracted with the exact `X.Y = +iZ` / `Y.X =
-iZ` phase table (unique tags must be `I/Z`, shared pairs must be
`{I,Z}x{I,Z}` or matched `XX`/`YY`; `X.Y -> phase+1`, `Y.X ->
phase+3`; `e = (ph&1) ? 0 : ((ph&2) ? -1 : +1)`), summed in Q16.16
and rounded at 4x (`sshift64(s4 +- 32768, 16)`). Virtual frame
alignment via `M26ROT[f][ax]` keeps the contraction exactly
rigid-translation invariant.

**Measured** (`spin-dimer --mode=desc`, Meissner-locked `w0/gf =
120`, `mass = 2048`, `welltune(28,3)`, `sc = 10`, `vf = 1`,
`openbox`, `attract`):

| state | `C_AB` | `dot` | `FA` (per tick) | export | verdict |
|---|---|---|---|---|---|
| `\|uu>` product | `+1` | `+4` | `-32` (repel) | `exp0 = 0` | = triplet |
| `\|T_0>` | `+1` | `+4` | `-32` (repel) | `exp0 = 0` | anti-aligned Z indistinguishable |
| `\|ud>` product | `-1` | `-4` | `+32` (attract) | `128 nu` shed, `exp0 = 104` | delta -> N + gamma |
| **`\|Psi->` singlet** | `-3` | `-12` | **`+96` = 3x** | `24/lane/tick`, `exp0 = 184` | deepest defect |
| `trans` (`fA = fB`) | — | `+4` | `-32` (= `\|uu>`) | `0` | rigid-translation invariant |
| `rotflip` (`fA = 6`) | — | `+4` | `-32` (repel) | `0` | `\|Psi-> -> \|T_0>` flip verified |
| `off` (dial off) | — | `+4` (`M26DOT`) | `-32` (repel) | `0` | fallback intact |

`Etot = 4336` bit-exact on every arm. The singlet's `exp0 = 184`
is **100% of its theoretical export ceiling, not a loss**: at
`w0 = 120`, `k = 24`, it sheds `24/lane` (`48`/tick) for exactly
`4` ticks (`w: 120 -> 96 -> 72 -> 48 -> 24 < qCommitMin = 32`),
emitting `8` photons of `nu = 24` (`192` nu). Each pays a single
`-1` hop-1 paving toll adjacent to matter (`8 x 23 = 184`) — all
eight escaped the vacuum losslessly before the conduit decommitted.

**Format verification:**

- `path-bell` canon `S = 2.8281` unchanged under the new codec;
  `--arm=b1k` reproduces its documented `B0`-equivalent `S = 1.4141`.
- `path-bell --arm=xyp` (new): an `xy`-edge then `yz`-edge hop
  accumulates `g32` — `Z -> -X`, `X -> -Y`. Under the old `{Z,X}`
  format this conjugation **Y-leaked** (`-1`); under `{X,Y,Z}` it
  returns the exact `B1` setting (`E = +-0.7070`,
  **`S = 2.8281`**). `--arm=mix` (`xy -> xz`, `Z -> Y`) reads the
  empty `Y` block and gives `E = 0.0000` — expected, not a leak.
- `desc-eraser`: the `nb = 5` irreversibility cliff is gone —
  `S = 2.71/2.73/2.67/2.66` at `nb = 2/5/6/8`, and `2.57/2.59` at
  `nb = 9/10` under `--env0=1` (bath floor `~1.4`). Evicted norm
  still banks to `desc_heat` at `nb >= 8` (`evictions ~ 5e3`) —
  graceful degradation, not a cliff. (`nb >= 9` at the default
  `env0 = 3` no-meets: `turn-hop >= 13` puts B's turnaround at
  `y = 29`, inside the `openbox = 3` absorbing rim — a pre-existing
  conveyor/wall limit, not descriptor loss.)
- `unified-audit --scenario=conveyor`: tag `INTACT (256/256)`.
- `desc-age --arm=exit`: zero tag leakage/epoch, `S_analytic =
  2.828`, `evictions = 0` — no regression.
- `dedx --vf=1` / `xsec --vf=1` unaffected (`qDescForce = 0`
  default; `desc[]` is inert to non-desc physics).

### Stage 3 — `qDescDecoh` (native density-driven decoherence)

Dial `(mode<<8)|ang`: `ang` counts `1/256`-turns (`--ang=16` ->
`22.5 deg`/kick, Q8.8 `fsin8/fcos8` LUT — zero floats); `mode 1` =
Z-dephasing, `mode 2` = isotropic 3-axis depolarizing. Each tick,
every odd desc-carrying cell scans its `26` neighbors for material
occupancy (`mass>0 || heat>0 || winding>=qCommitMin` — `w=1`
transit trails immune, matching `node_opaque_flight`). `occ == 0`
is a strict no-op. Each material neighbor applies one
`U = exp(-i th/2 * P_ax X_e)` kick with deterministic site tag
`e = 128 + hash32(ni)` (full-3D hash into `128..255`, disjoint
from low birth tags — a naive `ni&0xFE|1` aliased `z`+upper `y`
on `32^3`, colliding three distinct neighbors onto one tag).
Decay rate is density-driven, and repeated exposure re-entangles
the SAME bath mode (unitary until the `16`-tag/`38`-slot budget
overflows; evicted `amp^2>>8` norm books to `qEvents[87]` as the
pure irreversibility counter — descriptor norm is NOT lattice
energy and never mints `heat`). The kick unpacks into a
read-only `Src` buffer and accumulates into a separate `Dst`
before top-`|amp|` pruning — an earlier in-place merge mutated
later terms' amplitudes mid-loop, breaking unitarity (the
`vacdc` `FA = 408` anomaly). Implemented in `moore26.c`
(`desc_kick_axis` + Phase-0d pass); the kicked record propagates
through handoffs. `desc_contract` also gained the `M26_NSLOTS`
bounds clamp and `t==0` dict-entry skip.

**Measured** (`spin-dimer --mode=decoh --ticks=40`, singlet,
`ang = 16`, SLAB = `6` `mass=200` cells ringing `B` -> `~7`
kicks/tick on `B` vs `1` on `A` from `CJ`):

| arm | conduit `w` floor -> `\|dot\|` | signature | `ev87` |
|---|---|---|---|
| `vac` (decoh off) | `24` (decommit) | `FA = +96/tick`, `exp0 = 184` | `0` |
| `parked` | — | **record BYTE-EXACT** — `occ = 0` strict no-op | `0` |
| `vacdc` (on, no slab) | **`24` — BIT-IDENTICAL to `vac`** | **singlet Decoherence-Free Subspace**: `(Z_A+Z_B)\|Psi-> = 0`, so both wings kicked by the same `Z` bath mode leave `C_AB = -3` exactly | `0` |
| `zdeph` | **`56` = `120 - 16*4` -> `dot = -4`** | singlet `-> \|ud>` floor: `FA = +304` integrated glide `96 -> 32/tick`, **`exp0 = 103`** (~the `\|ud>` value) | `301` |
| `iso` | **`104` -> `dot ~ 0`** | `FA ~ 0`, `exp0 = 24`, full depolarization; `ev87` frozen at `283` after `t=8` — merged records stay inside the budget | `283` |

`Etot` bit-exact on every arm (`4336` / `4736` / `5536` incl.
slab mass) — the evicted norm books to `ev87` only.

**Four audit fixes folded in:** (1) `Src`/`Dst` separation —
in-place emission was read-after-write corrupting later terms
(`dot -12 -> -9` drift bought a 5th shed tick -> `FA = 408`,
`w = 18`); (2) `etag = 128+hash32(ni)` — `ni&0xFE|1` aliased
`z`/upper-`y` on `32^3` AND ranged over odd birth-tag space;
(3) removed `heat += ev` — unbacked minting broke `Etot`
conservation (+`ev87` every tick); (4) symmetric `sshift64`
round in `rnds8` + drop `amp == 0` terms before repacking;
(5) single `add_dst` merge helper for BOTH the cos-survivor and
sin-emission paths — the survivor's raw append left duplicate
`(blk, w)` entries that wasted slots and skewed top-`|amp|`
pruning (post-fix `ev87` counts only genuine overflow: `zdeph`
`708 -> 301`, `iso` `882 -> 283` and frozen); (6) `mode = 1`
maps the dephasing axis through `M26ROT[o->oddFrame][2]` —
world-Z stays world-Z on moving carriers instead of kicking
the carrier-frame Z.


