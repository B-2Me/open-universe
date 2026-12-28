---
title: Wilson's Flux
description: A live 3D window into Engine v4 lattice QED — chiral bispinors, U(1) link holonomies, emergent cyclotron arcs, and a real 1/γ proper-time clock, ticking in your browser.
outline: false
layout: page
pageClass: flux-page
audio: /audio/flux-demo.mp3
---

<ClientOnly>
  <div class="cascade-stage">
    <FluxSimulator />
  </div>
</ClientOnly>

<div class="cascade-doc vp-doc">

# Wilson's Flux

*Engine v4: relativistic quantum electrodynamics on a cubic lattice — live in your browser.*

What you're looking at is **`weyl`** — the `c = 1` successor engine where every force is a *phase*, not a push. A `32³` cubic lattice (the **Grid** menu offers `64³` for more runway) where each of the `32,768` sites carries a `384`-byte record: an eight-component chiral bispinor `ψ` (two massless left/right halves trading handedness at rate `μ` to make mass), a second species `ψ₁`, six U(1) link holonomies `A`, their electric conjugates `E`, an exact Gauss-law ledger `rhoDamp`, and a proper-time clock `localTime`. There is no `F = qv×B` anywhere in the kernel — a charged packet curves because the *links it walks* carry Peierls phases, and a plaquette of those phases *is* the magnetic flux `B = curl A`. Wilson's gauge field, Wilson's flux.

The five render layers, straight off the `rg` volume packer (the same zero-copy `texSubImage3D` pipeline as Cartan's Cascade):

- **composite** — all channels additively: matter + field energy in one view
- **matter** — `|ψ|²` species-0 in indigo→cyan, `|ψ₁|²` species-1 in amber (Rutherford's target glows warm)
- **electric** — `|E|²` link energy in gold: Coulomb halos, dipole lobes, boost planes
- **magnetic** — `|curlA|²` plaquette flux in violet: the cyclotron patch, the B torus, monopole shells
- **proper time** — `|coh| = |2⟨L†R⟩|/Σ|ψ|² = 1/γ` in ice blue: watch a packet's internal clock *dim* as it accelerates toward `c`

The scenarios are the certified presets straight out of `test_weyl.c` — every number on screen is covered by a `verify-weyl.mjs` gate:

- **cyclotron** (W4) — a `k = π/8` wave packet inside a uniform `B_z` patch curving into a circular arc with *zero* Lorentz-force code. Two live buttons make it a physics instrument: **C(ψ)** charge-conjugates every site mid-flight (the packet turns antimatter, `|ψ|²` bit-untouched) and **±B** flips the static field so the arc mirrors bit-exactly.
- **rutherford** (W8) — two species sharing only link phases: a heavy `+q` target (amber) and a light projectile at impact `b = 6`. The **charge** select flips the projectile `+q`/`−q`/`0` — repel, attract, or fly straight through the pre-relaxed Coulomb field.
- **antenna** (W1e) — a driven `J_z` oscillator inside the open-box sponge, radiating the `sin²θ` doughnut with its polar null.
- **boost** (W5) — a resting packet in uniform `E_x = 200`, accelerating purely through Peierls phases. Switch to **proper time** and watch `|coh|` fall — that dimming *is* relativistic time dilation, measured not authored. The HUD tracks it.
- **monopole** (W9c) — compact Wilson `U(1)` with a `1.2P` fractional-flux seed: a quantized DeGrand–Toussaint `−1/+1` monopole pair whose flux spreads radially. The **compact** toggle compares linear vs Wilson dynamics live.
- **weak SU(2)** (W14) — a slab of off-diagonal `W⁺` links rotates the *left-handed* doublet: the `e_L` packet (top) crosses and flips flavor cyan → amber `ν_L`; the `e_R` control (bottom) is a weak singlet and sails straight through the same slab. Parity violation is structural — `W` links act only on `L`.
- **gravity** (W22) — the lapse sector `α(r)`, three modes on its own select: **free fall** (two resting packets — cyan `μ = 0.25`, amber `μ = 0.50` — drop into the static well *side by side*: mass cancels in `ẍ = −∇α`, Galileo's WEP with zero authored force), **light lensing** (two EM beams graze the same well at `b = ±6` and bend inward — watch the lanes curve in the electric view), and **self-sourced** (no painted well at all: `grav` coupling lets a resting lump dig its own `α(r)` — the violet well deepens live in the magnetic channel). `γ_PPN = 1` is **forced, not dialed** (M8): every link hop requires consent from both ends (`α_src·α_dst`), squaring the lapse cost for propagating waves while resting clocks tick at `α`. Light gets twice the clock-only bend with no fork and no geometry engine.
- **instruments** (W27a) — a Dirac clock broadcasting its *own* heartbeat, now the full **redshift triangle**: the TX clock sits deep in an `α = 0.60` well, a flat-`α` reference clock counts its own zitter, and a `WALL_CLK_EM` receiver in flight counts the arriving carrier — the HUD closes the triangle live: `tx/ref ≈ 0.60` (operational redshift), `rx/tx ≈ 1.00` (cadence invariant in flight). No authored `sin(ωt)` anywhere: `WALL_TX_DIRAC` turns the clock's `xi2` zitter into `J_z` through a band-limited FIR antenna, and `strict_thermo` makes the TX pay every radiated quantum from its site's `heat` — cold vacuum refuses outright.
- **ab ports** (W26) — the Aharonov–Bohm fringe read by the lattice itself. Two point sources take one forced `x`-hop and one `y`-hop — the histories enclose a single flux link carrying the **Φ select**'s holonomy. About 12 ticks of free propagation recombine `|ψ|²` on the detection plane into an **XOR port pair**: `Φ = 0` clicks the `Φ₀` port, `Φ = π` clicks the `Φ_π` port, `Φ = π/2` splits both. The ports are bath-funded `WALL_DET` absorbers under `strict_thermo` — every click is paid in local `heat`, and the counts read live in the HUD.
- **frame drag** (W29b) — gravitomagnetic dragging on the universal `β` shift field. An `m = +1` vortex lump (an azimuthal `e^{iφ}` phase ramp — a `T_0a` swirl) sources the `β_t` ring at `G_β = 4·G_GRAV`, the linearized-GR factor of 4. The preset digs the ring for 80 ticks, then launches EM beams on the `y = ±4` lanes: the co-rotating lane rides the drag ahead of the counter-rotating one. `v_drag ≈ β` is universal — light, matter, and `C(ψ)` antimatter alike. The HUD reports `β_t(r = 4)` live in units of `c`.
- **quantum eraser** (W31) — *one* carrier split into sibling branches riding the two species rails in opposite directions around the torus (`sp0` cyan `+x`, `sp1` amber `−x`), enclosing the **Φ select**'s painted `A_x` holonomy until they re-collide. The merge publishes `port0/port1 = (1 ± V·cos Φ)/2` — the recombination probability of *indistinguishable path histories*, the bookkeeping complement of **ab ports**' raw `|ψ|²` fringe. The **sensor select** runs the full complementarity story: `cold` starves an unfunded `WALL_WP` (`V = 1`, watch `starved` climb); `self-funded` clicks for free (`def = 0`, still `V = 1` — a click the bath didn't pay for can't touch the record); `partial`/`full bath` kick the path record into Englert `V² + D² = 1` live in the HUD. The three `ancilla` modes run W31c's delayed choice: a local `cnot` entangles the passing branch with a fresh ancilla *mid-flight* at `x = 8` (the merge fringe dies — `V ≈ 0`, ports 50/50); post-merge, a `hadamard` on the ancilla restores `±100%` conditioned fringes (`Vc±`) — and `ancilla + bath` pays the ancilla's heat first, making the erasure irreversible.
- **vacuum** — an empty lattice, for your own experiments.

## Play with it

Drag to orbit, scroll to zoom (or drag the lens dial — double-click to reset). **Shift+scroll** scrubs the **Slice** plane; **Width** controls slab thickness and **◧** makes the slab follow the camera like a depth MRI. **Q≥** strips haze by clipping cells below a brightness floor; **Speed** is the tick governor (`c` is one cell per tick — uncapped, the lattice outruns the eye).

The HUD reports the same invariants the certs gate on: `T` tick, `|coh|` the `1/γ` clock, `dW`/`dEM` the wave and EM ledger deltas (both should sit at `0` — that's exact bookkeeping), `gauss` sampled Gauss-law violations when `j_couple` is on, and render/compute rates.

Every `?` button in the dock explains its control; the scenario `?` describes what the current field is doing.

---

*Full technical record: [weyl Findings (v4)](/weyl-findings) · Plain-language tour: [weyl Tour (v4)](/weyl-tour) · Bounds audit: [weyl Bounds](/weyl-bounds) · Engine source: `src/weyl.c` (`W0`–`W31` certified).*

</div>
