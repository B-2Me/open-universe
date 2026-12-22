---
title: Wilson's Flux
description: A live 3D window into Engine v4 lattice QED — chiral bispinors, U(1) link holonomies, emergent cyclotron arcs, and a real 1/γ proper-time clock, ticking in your browser.
outline: false
layout: page
pageClass: flux-page
---

<ClientOnly>
  <div class="cascade-stage">
    <FluxSimulator />
  </div>
</ClientOnly>

<div class="cascade-doc vp-doc">

# Wilson's Flux

*Engine v4: relativistic quantum electrodynamics on a cubic lattice — live in your browser.*

What you're looking at is **`weyl`** — the `c = 1` successor engine where every force is a *phase*, not a push. A `32³` cubic lattice (the **Grid** menu offers `64³` for more runway) where each of the `32,768` sites carries a `360`-byte record: an eight-component chiral bispinor `ψ` (two massless left/right halves trading handedness at rate `μ` to make mass), a second species `ψ₁`, six U(1) link holonomies `A`, their electric conjugates `E`, an exact Gauss-law ledger `rhoDamp`, and a proper-time clock `localTime`. There is no `F = qv×B` anywhere in the kernel — a charged packet curves because the *links it walks* carry Peierls phases, and a plaquette of those phases *is* the magnetic flux `B = curl A`. Wilson's gauge field, Wilson's flux.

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
- **gravity well** (W22) — a static radial lapse well `α(r)`: every site's local clock runs slower near the center, nothing else changed. Two resting packets at the rim — cyan `μ = 0.25`, amber `μ = 0.50` — free-fall inward *side by side* (mass cancels in `ẍ = −∇α`, Galileo's WEP with zero authored force). `γ_PPN = 1` is **forced, not dialed** (M8): the γ dial is deleted — every link hop requires consent from both ends (`α_src·α_dst`), which automatically squares the lapse cost for propagating waves while resting clocks still tick at `α`. Light gets twice the clock-only bend with no fork and no geometry engine. The well itself glows violet in the magnetic channel.
- **instruments** (W27a) — a Dirac clock broadcasting its *own* heartbeat. Unlike the antenna preset's authored `sin(ωt)` drive, the `WALL_TX_DIRAC` wall bit turns the clock's `xi2` zitter into `J_z` directly through a band-limited FIR antenna — and under `strict_thermo` every radiated quantum is paid from the TX site's local `heat` (cold vacuum would refuse outright). A `WALL_CLK_EM` receiver 10 sites out counts the arriving beats in-situ — the lattice measuring itself.
- **vacuum** — an empty lattice, for your own experiments.

## Play with it

Drag to orbit, scroll to zoom (or drag the lens dial — double-click to reset). **Shift+scroll** scrubs the **Slice** plane; **Width** controls slab thickness and **◧** makes the slab follow the camera like a depth MRI. **Q≥** strips haze by clipping cells below a brightness floor; **Speed** is the tick governor (`c` is one cell per tick — uncapped, the lattice outruns the eye).

The HUD reports the same invariants the certs gate on: `T` tick, `|coh|` the `1/γ` clock, `dW`/`dEM` the wave and EM ledger deltas (both should sit at `0` — that's exact bookkeeping), `gauss` sampled Gauss-law violations when `j_couple` is on, and render/compute rates.

Every `?` button in the dock explains its control; the scenario `?` describes what the current field is doing.

---

*Full technical record: [weyl Findings (v4)](/weyl-findings) · Plain-language tour: [weyl Tour (v4)](/weyl-tour) · Engine source: `src/weyl.c` (`W0`–`W28` certified).*

</div>
