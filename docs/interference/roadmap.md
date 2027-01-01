---
title: Predictive Roadmap
audio: /audio/roadmap.mp3
---
<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Predictive Roadmap: Honest Anchors

The substrate is a cellular automaton — **Computationally Irreducible**: no algebraic shortcuts ahead of the ticks. The engine can only claim what its measurements actually show. This page is the open frontier across the program's engines: `moore26` (the matter/flux substrate, frozen at `c3344a6` after Campaign 6 + pre-C7 calibration), `bravais3` (the int16 Dirac-wave successor kernel, frozen at `v3.0.0` / `d34434b` for Paper IV), and `weyl` (Engine v4, `v5.5` / `967ed74` — the relativistic chiral bispinor + `U(1)` holonomy record in [weyl Findings](/weyl-findings)).

The deviation audit in [Moore26 Findings](/moore26-tour) is the honest scorecard the moore26 steps are measured against; [bravais3 Findings](/bravais3-findings) is the v3 record. The earlier engines' campaigns (the M-series, E-series, collider-matrix proposals) are archived under [Program History](/interference/archive/methodology).

> **Status note (v3.0.0):** Step 7 — the zig-zag bridge — is **closed**. Its three gates all landed in `bravais3`: the coherence gate resolved as the int16 contractive wave with measured `B = 10`/`B = 14` floors; the `localTime ∝ ⟨τ_x⟩` inversion produced exact discrete `1/γ = 0.9569` with pointwise `ltRate = |coh|·restRate`; and the unitary-vs-integer seam resolved *better* than either proposed option — `wave_heat` plus `couple_phase`'s `W_QUANT = 2^20` exact exchange scale seals the combined ledger bit-for-bit. What remains is the v3 frontier below.

## Step 1: Charge range — a field, not a jam *(closed in Campaign 6)*

Today the charge law fires under offer congestion — a `cap` gate, a traffic jam. Nature's Coulomb acts at distance. The open question: can a standing virtual layer — persistent unconfirmed offers or phase bias radiated into the vacuum halo — project a gradient that steers traffic before it arrives? **Update:** the vacuum census bounds this hard — the undriven vacuum is perfectly inert (0 fluctuations) and bare mass emits nothing, so there is no ambient field to project. The only mediated "field" measured is the driven sidescatter halo (~42% of lane flux, phase-preserving, ~1–2 cells wide) — a force channel, not a Coulomb. The question narrows to whether halo-mediated coupling between adjacent lanes can be shaped into a gradient law. **Update (moore26):** conducted charge transport now exists — `qChargeKick`/`qChargeRange`/`qChargeFlow` drive a conducted Coulomb with Kirchhoff-exact circuits, Ohm's law, diodes, and Faraday induction (charge-circuit.mjs, paper1 §4.1–4.2). A vacuum-radiated `1/r²` field remains open; the conduction channel closed. **Update (Campaign 3):** free-space Coulomb landed via `elec` — unscreened `1/r²` static law + Newton-III + Rutherford deflection verified; the retarded-Jacobi self-wake still runs away on any moving charge (the open piece is dynamics, not the law). **Update (Campaign 6):** the `qMaxwell` curl-coupled lattice closed the law side properly — `E·r_eff² ≈ Q/(4π)` to `0.2%` from pure local integer curls — and closed the moving-charge self-wake as the classical self-radius `r₀ ∝ q²/(m·2^push_sh)`, bounded across two octaves (`q = 8` at `push_sh = 10`, `q = 16` at `push_sh = 12`).

## Step 1b: Interference — phase arbitration *(measured — authored law)*

Resolved into a working instrument: the toroidal two-arm interferometer resolves path-length phase exactly (`Δop = nu·ΔL`), and the authored merge-on-phase arbitration (`qMergeGate`/`qMergeMin`, frozen `incipOp` register) produces a real fringe — in-phase offer clouds admit bit-identically to the no-law baseline, anti-phase clouds mutually exclude (joint occupancy exactly 0). The knee is razor-sharp at the authored boundary, jitter-limited; the exclusion floor is total for nominal-arm traffic. Honest flag: the superposition term is *authored*, not emergent — the substrate needed an explicit arbitration law where two histories compare phases. Everything upstream of it (phase carriers, path resolution, coherent arms) is emergent and measured.

## Step 1c: Optics + femtoscopy — *(measured — full campaign)*

The phase layer paid off as a working optical regime: stimulated
emission is a delta resonance at `nu==geo_gap` tracking the wound
structure exactly; the stimulator transmits and the clone carries
the line frequency phase-locked to the offer's epoch — real
optical gain (~3× flux), funded by releasing exactly `line` of
committed winding per event. The ensemble linewidth (~20% of
line position) emerges from decay drift — measured, not authored.
Femtoscopy works: co-emitted bursts show a two-particle comb at
`λ=256/nu`, the comb support inverts source extent R, and
chaotic sources kill it — the HBT measurement with both
directions of the inversion. Structure scattering is
nu-dependent (transmission dip, high-nu onset) but
absorption-dominated — **open**: a real far-field angular
readout for a true form factor, per-species lifetimes, and the
Bell-class correlation test — **measured** (bell-arms.mjs,
results/bell/, six arms): born endpoint pairs anti-correlate
on a severed conduit (common cause, epr-pair.mjs); the E(theta)
arm ran on the remnant-conduit fixture — spacelike separation
locks to the Bell bound exactly (S=2.000 through dt=4), and
the remnant's ~5-6c Jacobi phase wire carries an outcome-only
timelike signal (S=3.373, dNS=0.686 at dt=8 — classical bulk
signaling past Tsirelson, severed by a 3-cubed midpoint slab).
The rotated-frame curve is a signed-asymmetry tilted sawtooth
(Regime B), not -cos theta — the substrate's own correlation
law, alien rather than quantum.
Provenance layer added: `bondTick`/`workAge` stratigraphy
discriminates grown vs authored vs worn structure, and the
bare-mass relay writes a timestamped birthday trail — identity
is reconstructed from local records, not stored.

## Step 2: Knots in motion — *(measured — free flight exists)*

Resolved in moore26: radiative recoil works — `dd`-biased emission books momentum to `massFlight`, and the knot translates (`+1.09` winding-centroid drift/2000t, `rev=f6af469`). The honest limit: the knot decelerates as it accretes (ramjet ceiling, `v→0` as mass grows) — no sustained ballistic regime exists under isotropic flux. **Update (moore26):** free flight arrived — inertial `v = p/m` locomotion plus cruising composite walkers (momentum-kicked triads hold ~1 cell/tick ballistic trajectories for 30+ ticks; live-bond.mjs, decay-mint.mjs).

## Step 3: Lorentz structure *(congestion-keyed at moore26 — closed in bravais3 + weyl)*

The proper-time mechanism now exists: `localTime` (τ) integrates each node's unconsumed bandwidth — quiet vs congested twins diverge `22×` under identical `qTick`. But dilation keys on *transaction load*, not `v`: a moving knot's composite clock doesn't slow (translation doesn't tax per-node bandwidth). The remaining gap to Lorentz: making the load that τ reads a *function of motion* — or accepting the congestion law as the substrate's honest answer.

## Step 4: The species census *(in progress)*

Which bound structures persist? Verified so far: the wound knot (dissipative equilibrium), the ring (topologically protected rail), the flux tube (conductor until it fractures). Open: the Hopf-link topology, the chiral-pair lifetime, whether multi-knot bound states hold under sustained flux — the zoo, measured rather than seeded.

## Step 5: Gravity *(implemented — measured)*

Mass-induced routing asymmetry — a knot subtly biasing conduction directions in its neighborhood — is the substrate's candidate mechanism for attraction at range. Now implemented: `qAttract`/`qLens`/`qCore`/`qWellMode` produce mass-sourced potential wells in two modes — `wellMode=0` Jacobi relaxation (harmonic, screened ~5×/cell, no far tail) and `wellMode=1` eikonal level-set cone (V = m − hop·r, a linear confining ramp propagating 1 cell/tick) — giving attraction at range and bound orbital rings under the two-zone attract+repel requirement (orbit.mjs). **New datum:** the sidescatter halo gives a concrete deflection channel — ~42% of stream flux shepherds parallel; whether a knot's presence biases halo trajectories toward itself is now measurable with census getters.

## Step 6: Vacuum noise spectrum *(measured — new field)*

The substrate's noise is medium-generated: quiet vacuum is perfectly inert, but driven lanes shed a coherent sidescatter halo whose arrival statistics are super-Poissonian and colored — Fano diverges 1.06→6.2 under integration, autocorrelation rings at ~16 ticks, and the incipient TTL dials the color white→resonant→red. Open: attribute the ~16-tick mode (toroidal half-lap vs dynamical timescale), measure the halo's spatial correlation length, and the deep question — does Gaussian statistics emerge with many weakly-coupled sectors (many-emitter vacuum)?

## Step 7: The zig-zag bridge — *(closed in bravais3 v3.0.0)*

The substrate's Dirac bispinor is a **single-particle per-site
register** — the rel-link-14 parity wave `(psi_g, psi_u) ∈ C²⊕C²`
with `τ_x` defect cuts as the chiral `γ⁰` mixing — *not* `bondTab`
(its `C²⊗C²` pair state is a 2π-periodic boson, `Γ₁⊕Γ₄`; that
identification failed on representation theory and is retracted).
Paper II's S≤2 factorization wall therefore partitions the whole
problem cleanly: **single-particle NodeState physics is in scope for
a bipartite successor; two-particle entanglement stays
entity-anchored in `bondTab` forever.** The 1D checkerboard
(`script/rellink/dirac-checkerboard.mjs`) measures the mechanism:
`L`/`R` halves hop at `v=1`, coin `exp(−iμτ_x)` mixes them, and
mass *is* the mixing rate — `cos ω = cos μ cos k` dispersion
(v_g within ~5% at 12 points), rest-frame occupation clock at `2μ`,
light cone `max|v_g| = cos μ` exactly, no `mass` register anywhere
([refs/dirac-zigzag](/refs/dirac-zigzag) has the full post-mortem +
map). Three gates before the successor carries it:

- **The coherence gate is hard, not philosophical.** Cell C's Kac-
  telegraph control: classical `sin²μ` flip probability on the same
  walk gives *diffusion* (`⟨x²⟩/t` ≈ const), not mass — the complex
  phase is the carrier. A bipartite `NodeState` that can't hold a
  per-site complex amplitude on the being lattice cannot make mass
  this way, period. moore26's mod-512 `phase` and `incipOp` arrival
  signatures are phase machinery but not coherent amplitudes — this
  is the discriminator to resolve first.
- **`localTime` must key on the mixing overlap, not the beat.**
  A two-branch superposition beats at `2ω = 2γμ` — wrong direction,
  it *speeds up* with momentum. The coherent `L↔R` mixing density
  `⟨τ_x⟩ = 2Re(ψ_L*ψ_R) = ψ̄ψ` scales as `μ/ω = √(1−v_g²) = 1/γ`
  (1 at rest, 0 on the cone): accumulate `localTime ∝ ⟨τ_x⟩` and
  Lorentz dilation falls out with the right sign — cleanly inverting
  Paper I's work-odometer (Step 3's congestion-keyed clock).
- **The unitary-vs-integer ledger seam is undecided.** Continuous
  `L²` norm conservation (`Σ|Ψ_x|²`) has to meet moore26's sealed
  integer `mass`/`heat` ledger — either keep the wave sector
  symplectic-unitary as rel-link-14 does, or quantize to fixed-point
  complex registers and book the rounding residue to `heat`
  explicitly (Pattern #1 territory: an unbooked rounding seam is a
  quiet leak).

Open moves: the 3D analog wants a real Weyl hop term —
`τ_z ⊗ (n̂·σ)` with opposite momentum signs on the two blocks —
on the 12-channel FCC graph (Nielsen–Ninomiya predicts the doublers
arrive too, i.e. a species doubling to look for rather than route
around); and the last authored knob is `μ` itself — demoting it
means the mixing rate comes out of measured contact/defect exchange
geometry, not a parameter.

## Step 8: The v3 frontier — *(carried forward to weyl)*

`bravais3` closed the single-particle loop (wave ↔ matter ↔ gauge in 36 B/site, certs 1–11 at `v3.0.0` + 2 post-tag descriptor certs (`e279415`), kernel frozen). The open questions it exposes:

- **Emergent 3-way shared-past correlation.** The `s1,s2` Z2-defect carrier proved a topologically protected medium *transports* the ~0.13 bits of joint-setting parity the Bell dashboard needs (`S = 4(1−ε)`, all 6 gates at `ε ≈ 0.29`, `0/86` vacuum spoofing below `4·E_v`). What it does *not* show is emergence: `(s1, s2)` are pre-minted. The falsifiable question — can chaotic lattice dynamics spontaneously correlate three sites' shared past at ≥0.05 bits without an authored broadcast — is the superdeterminism experiment, and it is exactly where `moore26`'s dissipative packets washed out (`I → 0.00004` by t=400). **Phase 1 ran** (`bell-v5-emerge.mjs`): a spanning probe *transports* joint parity (`Syn = 0.658`) but traversal-by-construction, while disjoint emergence fails on every channel (`arm4 ~ 0`, `arm5 = 0.001`) — the conservation ledger forbids silent bit-copying, the same wall as rel-link-2 and moore26. A genuinely disjoint channel remains open.
- **Two-particle sector dynamics.** `bondTab` is documented as the axiomatic floor (per-site physics caps at `S ≤ 2`, measured). Whether joint-sector state can be *synthesized* by local rules from correlated single-particle transport — rather than assigned at mint — is the boundary question Papers II–IV leave open.
- **Volume-channel demo upgrade.** The Engine v3 demo packs RGBA8 JS-side at `16³` (scalar ABI, zero C edits). A `bravais3_rg_refresh` packed-texture export would enable `64³` WebGL volumes — deliberately deferred to keep `d34434b` frozen.

## Step 9: The desc corridor — *(closed in Campaign 4)*

The two-particle/operator question Step 8 parked in `bondTab` got
a moore26-side answer: `desc[]` is a `256 B` boundary-carried
operator payload (`16` tags / `38` Pauli-word slots, `{X,Y,Z}`
blocks) riding the mass handoff under a `2O` `oddFrame`. Measured:
`desc_apply_frame` total on `2O` (zero Y-leaks), `path-bell`
`S = 2.8281` through lattice holonomy, heralded swap
`S_cond = 2.69–2.74` per sector (`11.9%` 8-bit tag-collision floor;
`2.8281` is `path-bell` and clean `desc-bell`), reversible erasure
through
`nb = 10`, `qDescForce` entanglement-active contact force
(singlet `dot = -12` = `3x` attraction, triplet `= |uu>` product),
and `qDescDecoh` density-driven decoherence with an exact shared-
bath singlet DFS. Archived:
[desc-contact](/interference/archive/moore26-findings-desc-contact).
**The wall it exposes:** `desc[]` is vertex-side algebra, not
emergent winding — and `flux/fluxV` vs `packet[]` remain two
disjoint registers at two speeds. The open frontier is the
two-layer unification: one carrier that both interferes (wave
register) and clicks (discrete core), with the ambient
`qEmBath`/`heat` sea as the conserving counterparty.

## Step 10: Two-layer coupling — *(closed in Campaign 5)*

The Step-9 frontier closed. `qWaveGuide` runs two wave sub-steps
per tick, matching the wave speed to the packet speed (`sqrt2`
cells/tick both); the `W_QUANT = 2^20` remainder bank seals the
combined matter+packet+wave+heat ledger bit-exact (`resid == 0`
every tick); and steered quanta refract at the Snell angle,
interfere at `70%` single-click visibility, feel an empty slit
they never enter, and are really absorbed + redistributed by a
composite target. Honest ceilings recorded: pilot-wave
streamline non-crossing, no packet-sector elastic `dσ/dΩ`,
a required non-empty ambient bath floor, and still two
registers. Archived:
[moore26-findings](/interference/archive/moore26-findings).

## Step 11: Staggered Maxwell lattice — *(closed in Campaign 6)*

**Wall 2 — `qMaxwell` Stage 1 is landed:** a staggered
curl-coupled `E`/`B` Yee lattice (2 pre-shifted sub-steps/tick,
ohmic sponge on openbox, J hooked on every charge-write path,
Dirac-stringed mints) reproduces the signed static `1/r²`
Coulomb *and* transverse dipole radiation (`sin²θ` pattern,
polar null `0.075`, `Ez²/E² = 0.70`) under a bit-exact
`divE`/`divB`/`dI` ledger for 200 ticks (`script/cascade/
maxwell.mjs`, `test_m26max`). **Stage 2** then remediated
the moving-charge self-wake: a mis-credited kick counter
(`qKickSink`, `ev44` restored to pure heat drain — Campaign 5
re-verified `resid == 0`), a stale-site push that read the
vacated cell (now post-hop `grid_next`), and a `qVacRate`
thermal-bath confound in the harness. The residual follows
the classical self-radius `r₀ ∝ q²/(m·2^push_sh)` and closes
it: `q = 8` bounded at `push_sh = 10`, `q = 16` bounded at
`push_sh = 12` — two octaves of `q²` scaling confirmed
(`sshift64` truncates residual self-kicks `|q·Ec| < 2^push_sh`
to zero). `armCoulomb` independently recovered the exact
continuum coefficient `E·r_eff² ≈ Q/(4π)` to ~2% (`0.2%` at
`r_eff = 11`), and `--arm=poynting` confirms vector `S = E×B`
packet steering (`ev88 = 13`, lateral drift `17 → 6`).
**Stage 3** then ran the Wall-1/Wall-2 unification probe —
`qWaveGuide` steering on a real `E×B` wave: two coherent
`J_add` dipoles at the slit plane produce a genuine two-source
interference pattern *in the Poynting flux itself* (`S_x`
maxima/minima at the det plane, `S_y` converging on maxima),
and steered packets land in a tight unimodal cluster on the
central maximum (`129/200` clicks, `94%` in `y∈[14,18]`,
`73%` within ±1 of `y=16`, `σ ≈ 1.5` cells) — measurably
tighter than the apples-to-apples post-slit *scalar* baseline
(`72%` of clicks in the central ridge at `0x2ff`, `slits-gap`
`--lx=12 --delay=6`). The steering-rate sweep is the corrected
dial attribution (`b0ee35f`): bit-9 bath top-up covers the
paving toll on unworn wall channels, so `0x27f / 0x2bf / 0x2ff`
gives `31 / 38 / 39` of 60 clicks tightening onto `y=16` —
the earlier `0x7f/bf/ff` 100%-loss sweep was starved arrivals,
not vortex wandering. The single-dipole
control (diffuse, 62% loss) proves the capture is
interference, not source attraction (`wave-guide.mjs --em=1
--srcgaps=1`). Uncharged winding stays EM-transparent (`bare` ≡ `wedge`
bit-identical), and **Stage 4** (`qDielectric`,
`em-dielectric.mjs`) closed the Snell prism via bound-charge
permittivity (`+5.6` cells at `eps = 2`, `+10` at `eps = 3`,
total internal reflection at `eps = 5`, `resid == 0`).

## Step 12: The v5.5 frontier — *(live on `weyl`)*

`weyl` (Engine v4, `v5.5` / `967ed74`) closed the single-particle
relativistic loop at `384 B`/site — chiral bispinors, Peierls
`U(1)`/`SU(2)_L` holonomy, lapse/shift link cadence, funded
measurement on a calibrated Creutz bath + local ℤ₂ link-parity
exchange (38 cert groups, `W0–W37`). The four architectural frontiers above it (canonical
spec: [weyl Findings → Open Physics Frontiers](/weyl-findings#open-frontiers)):

- **Dynamical tensor metric / gravitational waves** — scalar
  `α` + `±β` today; no `g_ij` dynamics or tensor radiation yet.
- **Unscreened far-field gravity** — Yukawa-screened interior
  wells; the `1/r` tail and `J/r³` frame-dragging field are open.
- **Many-body fermionic exchange / Spin–Statistics** — Stage 1
  (`W37`, M16) certifies the local `Z2L` link-parity algebra: HOM
  bunching vs. Pauli antibunching, spin-singlet bunching,
  vison/`π`-flux transmutation, funded + thermal erasure to `0.5`.
  **Stage 2** remains open: coupling `Z2L` back into many-body
  Dirac wave evolution — `N`-body determinants, atomic shells,
  Fermi seas, degeneracy pressure.
- **`SU(3)` color confinement** — `SU(2)_L` runs; three-color
  dynamics untouched.

The v3 Step-8 carryover: a genuinely disjoint emergent 3-way
correlation channel remains open on every engine.

## The honesty conditions

- **Mechanism matches, not borrowed vocabulary.** A result is a substrate behavior measured in substrate units; dimensional bridges to meters/seconds/GeV are conditional and always flagged.
- **Nulls are results.** The retracted chirality, the failed collider-telemetry matrix, the confounds — all first-class records, kept in the archive, not hidden.
- **The ledger gates claims.** The `~0.1%` documented seam was the early bound — Campaigns 5–6 closed it bit-exact (`resid == 0` under `W_QUANT = 2^20`), so the engine's bookkeeping is honest enough to trust downstream measurements, and the seam history stays on the record.
