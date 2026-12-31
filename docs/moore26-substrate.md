---
title: "The Moore26 Substrate"
audio: /audio/moore26-substrate.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Moore26 Substrate: Mechanics of a Conserved Discrete Vacuum

::: info Engine era: `moore26` formal abstract (Engine v1, frozen at `c3344a6`)
The engine described here is frozen; the live record is `weyl`
v5.4 — see [weyl Findings](/weyl-findings). The plain-language
campaign record is [moore26 Findings](/moore26-tour).
:::

![The Moore-26 stencil — 26 neighbors around a node by z-layer. The 12 edge cells are the FCC transport channels (amber); 6 face + 8 corner cells are structure-only.](/img/moore26-stencil.svg)


**Abstract** — The `moore26` engine is a discrete cellular automaton
that models the quantum vacuum not as an empty coordinate space,
but as a dense, strictly conserved thermodynamic medium. Operating
on a 26-neighbor Moore grid restricted to an even-parity
Face-Centered Cubic (FCC) transport sub-lattice, the engine
replaces continuous field equations with local, integer-based
causal transactions.

Through closed-box ledger auditing, the substrate conserves energy
to >99.9% over 500 ticks: all fractional routing truncations are
explicitly booked as thermodynamic entropy (`heat`) and the sole
exit channel is a designed per-node radiation vent (`h>>7`, 127
units — the physical entropy sink). The remaining ±5-unit residual
is register-precision dust: the substrate's intrinsic quantization
noise floor.

Within this environment, macroscopic constants are not hardcoded
but emerge from structural rate equilibria. The speed of light
(`v/c = 1.00` hop/tick) emerges from unit transport lag. Quantum
bound states — such as the 519-winding dimer — form via a "surplus
toll" mechanism, where transient kinetic flux pays a friction cost
to travel along established topological rails without eroding the
core bond. The engine natively finds a scale-invariant specific
density for matter: an intensive mass-to-bond accretion
equilibrium of 47:161 (~0.285) across a 4× size range.

The `moore26` architecture demonstrates that inertia, binding
energy, linear superposition, and the First Law of Thermodynamics
can arise from the asymmetric deposition and chained volumetric
routing of discrete kinetic flux. A later campaign added the
optical/interferometric layer: stimulated emission at a
structure-tracking resonance with true gain (stimulator
transmits, clone at the line), phase coherence via epoch
inheritance, an ensemble linewidth driven by decay drift,
two-particle femtoscopy combs at `λ=256/nu` with source-size
inversion, and a deviation-age stratigraphy (`bondTick`/`workAge`)
that discriminates grown structure from authored fixtures —
identity as a reconstructed formation trail, not a stored thing.
Two further campaigns closed the loop on the quantum side: a
live `flux`/`fluxV` wave vacuum (double-slit fringes, Snell
refraction, wireless induction, knot diffraction), and a
`256 B` boundary-carried `desc[]` operator payload — path-bell
`S = 2.8281`, an entanglement-active contact force, and
density-driven decoherence with an exact singlet
decoherence-free subspace. Two further campaigns sealed the
ledger itself: `qWaveGuide` speed-matched the wave and packet
carriers (`~√2` cells/tick each) so steered quanta refract,
interfere at `70%` single-click visibility, and are steered by
an empty slit they never enter — under a `W_QUANT = 2^20`
remainder bank that closes the combined
matter+packet+wave+heat ledger to an exact `resid == 0` on
every tick; and `qMaxwell` laid the staggered curl-coupled
`E`/`B` Yee sector — exact continuum `E·r_eff² ≈ Q/(4π)` to
`0.2%`, transverse dipole `sin²θ` radiation, the classical
self-radius `r₀` threshold closed across two octaves of `q²`,
and vector-Poynting `S = E×B` slit steering.

See also: [fcc-substrate](/interference/archive/fcc-substrate) (geometry),
[moore26-tour](moore26-tour) (plain-language tour + open
questions), [moore26-calibration](moore26-calibration) (units,
ratios, and the 0.1fm question),
[moore26-findings](/interference/archive/moore26-findings) (technical
phenomenology),
[moore26-constants](moore26-constants) (measured constants),
[transaction-ledger](transaction-ledger) (mechanics), and the
[rules reference](/ref/moore26-rules.html).

## Reference visualizations

What nature's measured structures look like at the engine's own scale —
external MIT Physics visualizations, mapped onto the substrate's concepts:

**The proton — spin structure at femtometer scale.** The relativistic
sea the wound knot is the substrate's candidate for: quark-gluon
constituents, spin flips on exchange, counter-propagating orbital
flows. The substrate's version: `dd` imbalance, `packetPar` parity
shed on emission.
[Transcript + substrate mappings](/refs/visualizing-the-proton)

<iframe src="https://www.youtube.com/embed/_2wia1SU4OU" title="Visualizing the Proton" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

**The nucleus — dynamics at 0.1–3 fm.** Nucleons moving ~1/3 c,
confined, vibrating — the regime a `0.1 fm` node spacing simulates
directly.
[Transcript](/refs/visualizing-the-nucleus)

<iframe src="https://www.youtube.com/embed/ach9JLGs2Yc" title="Visualizing the Nucleus" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

**The neutrino — beta decay and the parity question.** The handedness
asymmetry is now measured, not open: `chiral-burn.mjs` reads maximal
`P` and `C` violation with joint `CP` preserved in contact
annihilation, and `recap-cpv.mjs` measures `CP` violation in mixing
under `qParAsym`. What remains open is the *neutrino sector itself*
— a light, weakly-coupled remnant species.
[Transcript](/refs/visualizing-the-neutrino)

<iframe src="https://www.youtube.com/embed/mAClw7r3ETc" title="Visualizing the Neutrino" frameborder="0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>

## Reference measurements

External experiments whose measured laws anchor substrate observables:

**Vinen turbulence — decay of a quantized-circulation network**
(PRL 137, 193403, 2026). Vortex-line-length density decays
`d𝓛/dt = −B·𝓛² − 𝓛/τ` with `B ≈ ℏ/m` *universal* across
microscopics — the macroscale law forgetting the grain.
**Verdict (measured, Nov 2026): does not apply.** The quadratic
term needs mobile filaments reconnected by mutual induction
through a flow field — our winding lanes are site-bound records,
no mediating field exists, and the quenched "tangle" is a gas
of singleton committed lanes, not a filament network. Measured
decay is first-order relaxation to a reinvestment floor; the
encounter count is quench-static. The scale-honest analog is
QCD-string phenomenology (confinement, serial fragmentation) —
see moore26-findings "Sub-fm retarget".
[Paper + substrate mappings](/refs/vinen-turbulence)

**Electron spin — the measured route to spin-½.** Five falsified
models before Dirac: the Einstein–de Haas factor-of-2, Stern–Gerlach's
two lines, the anomalous Zeeman/Landé-g splittings, the spinning ball
(≥69c rim), and the 4π period measured at 716.8°±3.8. The substrate's
96-state `O_h^D` frame is itself a double cover — the lift wasn't
chosen, it was forced by exact P²=e on links, the same structural
pressure that forced Dirac's two-component wave. The species-gated
demon cut is a working Stern–Gerlach analog; the Rauch–Werner analog
(vison-loop holonomy, `holonomy.mjs`) is measured — parity-sheet flip
per vison lap, restored at two laps: the double cover, dynamically.
The transaction layer now carries the same physics: moore26's
`packetFrame`/`incipFrame` registers hold a 48-element `2O` sheet per
edge channel, right-multiplied by the hop edge's π-rotation, and
`qFrameGate` arbitrates merges by sheet (`frame-rw.mjs`): equal-length
2-hop paths to one absorber differing only in edge ORDER land on
conjugate sheets (`dF=−e` → decline to heat, ev50/ev52 sealed), while
the 4-hop double swap returns `dF=+e` and admits — path memory, not
phase, arbitrating the join.
[Transcript + substrate mappings](/refs/electron-spin)

**What is mass — rest energy, counted in quanta.** The kilogram's arc
from a Pt-Ir artifact to a fixed Planck constant: binding-energy
deficits, the proton's empty parts list (⅓ motion + ⅓ field + ¼
anomaly), lattice QCD, and the Compton "clock directed by mass." The
substrate's `mass` register is already rest-energy booked as an integer
flux count; the mass:bond 47:161 equilibrium makes the "stuff" share a
minority constituent, and `incip`/`qVacPol` are the Weisskopf cloud.
Sharpest push-back: the hop gate and gravitational `well` read only
`o->mass` *by default* (`qEnergyMass = 0`) — the ~71.5% `winding`/field share of a knot's energy carries
zero inertial or gravitational weight (`m_inert ≠ E_rest`), a deviation `qEnergyMass = 1` was built to close: exact active/passive equivalence `1:1`, radiative weight loss (`wellmax 3760 → 2362` as light escapes), and `qSkeletonShift` co-migration keeping the composite's weight intact in flight; charge
field energy likewise never feeds mass, and `qParFlip` oscillation runs
on massless packets at v=c. The mass clock is also *not* moore26's:
`phase`/`localTime` are an authored-rate headroom odometer — the real
Compton link is bravais3's Dirac zig-zag (`2μ`).
[Transcript + substrate mappings](/refs/what-is-mass)

**Dirac's zig-zag — the two-halves bridge.** Greene's lecture carries
spin past Stern–Gerlach to Penrose's zig/zag: the massive electron as
two massless `C²` halves exchanging at light speed, mass = coupling,
the flicker = the clock. The substrate's Dirac bispinor is the
rel-link-14 parity wave `(psi_g, psi_u) ∈ C²⊕C²` — *not* `bondTab`
(the ⊗ pair state is bosonic; the synthesis's first draft failed on
representation theory). The 1D checkerboard prototype measures the
checkerboard→Dirac dispersion, the `2μ` rest-frame clock, and the
coherent/incoherent split; the 3D FCC Weyl walk (`dirac-fcc.mjs`)
certifies real chirality — helicity locking `∓0.99` per block and a
112-node Nielsen–Ninomiya census balanced 56/56. `dirac-minimal.mjs`
then minimized the stencil (16-node zero-multiply cubic A2), and
`bravais3` v3.0.0 shipped the full kernel: `8 × int16` fixed-point
bispinors with coherent zig-zag mixing and exact discrete
`1/γ = 0.9569` proper time ([bravais3-findings](/bravais3-findings)).
[Transcript + substrate mappings](/refs/dirac-zigzag)
