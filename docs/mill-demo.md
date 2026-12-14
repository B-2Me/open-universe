---
title: Joule's Mill
description: The archived `meso3i` instrument. A live 3D lattice gas where matter is trapped momentum, light writes spin, and every irreversible event leaves a countable mark.
outline: false
layout: page
pageClass: mill-page
audio: /audio/mill-demo.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

<ClientOnly>
  <div class="mill-stage">
    <MillSimulator />
  </div>
</ClientOnly>

<div class="mill-doc vp-doc">

# Joule's Mill

*The friction substrate, live in your browser: a universe where nothing moves for free and everything interesting happens at contact.*

This is `meso3i` compiled to WebAssembly: 93,000 live cells, each carrying 19 integer channels of real quanta. There is no empty space and there are no objects: only directional traffic on a lattice, and the parked deposits that congestion leaves behind. Cyan is moving flux; amber is **parked momentum**: mass, in the only sense this universe has. Every behavior you can produce here is a measured milestone in the [Friction Substrate](/interference/archive/meso-monograph) record (M33–M51), not a scripted animation.

The page boots into the **glowing ember**: a lone lump under feed, radiating photons that re-absorb as **bound excitation** — Planck's `n`, glowing magenta where light gets stored inside matter. It's the E20 greenhouse scene live. From there the controls are the experiment, grouped by job: **time** (play/step/reset), **inject** (**☀** pours an 18-spoke convergent feed that grows a breathing dissipative core; **➤** fires an apertured photon plane wave; **⚭** drops the two-body preset), **ops** (orbit, snapshot), and **presets** — the **Scene** menu reproduces the milestone regimes in one click.

> **Milestone archive.** This is the `meso3i`-era instrument — the active engine is `moore26`, live at [Cartan's Cascade](/cascade-demo); the current measured record is [Moore26 Findings](/moore26-tour).

## Play with it

- **Drag** to orbit; **right-drag** pans (or **two-finger drag**), pinch zooms (or use the **Zoom** slider). It slowly rotates on its own if you leave it alone.
- **☀ drive**: the convergent feed that accretes a breathing ember (M33–M35). Cut it and the core freezes in place: carrier-gated radiation means parked heat can only vent while flux transits.
- **➤ beam**: an **apertured photon plane wave**: a checkerboard disc of light sourced just inside the drain shell, riding one axial channel straight across the lattice. Photons carry direction but no mass and never collide. Only the six axial channels (v=2) travel in straight lines on this lattice, face diagonals zigzag, so **Dir** offers ±x/±y/±z. **Ap** sizes the aperture, **OffU**/**OffV** translate it in the beam-normal plane to graze lumps off-center. What light does to matter depends on the **Phot** dial.
- **⚭ binary**: the M37 two-body preset: two self-radiating lumps a few cells apart. The honest headline now (M47b): they ablate each other asymmetrically — a real, transient, short-range coupling between *active radiators*, not a sustained force and not passive shadow gravity.
- **Scene select**: one-click measured regimes: *wound lump* (directional rest + latency + feed, the M42 metastable spinning state), *breathing core* (the ☀ attractor), *comet ablation* (offset plane wave on a cold lump, the M36 walk-toward-the-light), *porous rim* / *fossil seal* (the M49 capture-window edges: dissolution vs frozen scar), *walled crust* (the IREFL refusal boundary: exclusion anatomy), and *spin vault* (M50 — a wound lump behind a refusal crust that keeps 98% of its stored spin under an 800-tick beam while the beam *feeds* the winding).
- **sparkline**: the amber/violet strips: rest mass over moving flux, independently scaled, last ~40 minutes of evolution.
- **Phot select**: the light–matter coupling experiment:
  - *off*: photons stream through parked mass untouched — light that cannot couple.
  - *catalyst*: a transiting photon licenses the carrier-gated emission gate.
  - *stimulated*: each photon may kick a rest quantum into *its own channel* — coherent directional ablation, the mechanism under M36's walk.
  - *absorbed*: photon momentum is deposited into **directional rest** — light literally writes spin into matter (M43, a YORP-class mechanism).
  - *fluoresce*: the emit gate outputs photons — a hot lump becomes a true light source (E10's refractive detention path).
  - *thermalize (n)*: absorbed photons raise the **excitation register** `n` at fixed mass — no ejection. `n` decays back as photons: matter can be made of heat (E19–E20).
- **⇄ (pair rules)**: the momentum-honest wind/unwind cycle: `2·rest ⇄ c + c¹`. Rest sheds mass as back-to-back antipodal pairs, and head-on collisions can bind a pair back into rest. Measured caveat: the colliding pair is itself a carrier, so a binding site also lights its own emission gate. Unwind tends to dominate wind wherever they meet.
- **⌖ (vortex tool)**: arm it, tap the slice plane: injects two concentric rings of moving quanta on the best-tangent equatorial channels. A circulation seed. Watch it thermalize into parked heat (M38/M44's boundary), or park it as *directional* rest and the winding survives frozen (M42).
- **● (rock tool)**: arm it, tap the slice plane: drops a cold rest-mass lump, the proven-persistent control case.
- **⧉ / ⤺**: snapshot the field, perturb, rewind. The save is physics-complete, channels, photons, latency counters, dwell lines, registers and RNG state, so a restore replays bit-for-bit (verified headless).
- **Tuning**: **Plane** + **Cut** + **Slab** give a living MRI scan on any axis — Shift+scroll on the canvas scrubs the cut plane through the volume, and the vortex/rock tools inject on whichever plane is showing; **Drag** is the transit-friction congestion threshold (IFRIC); **Rad** sets the radiation gate strength; **Lat** sets emission latency — how many *consecutive* ticks a carrier must dwell before rest can radiate (the M41 shield: raise it and sporadic flux stops unwinding parked mass); **Collide** picks the collision variant; **Rest** selects scalar vs. directional parking (directional = M39's frozen flux that keeps its channel and its angular momentum); **Park%**/**Curve**/**Wall** expose the M49 capture gate (flat rate, graded ramps, congestion refusal); **Speed** caps ticks per second.

## What it is (honestly)

- **Substrate:** 72×72×36 even-parity True-FCC sublattice. Only half the cubic sites can ever host matter; the 18 moving channels (12 face-diagonal + 6 axial second-shell) carry the lattice geometry. Rendered in the honest embedding: odd-parity sites are structural vacuum.
- **Engine:** `src/meso3i.c`. Integer populations (u8) per channel; collisions conserve mass and momentum exactly; **transit friction** (IFRIC) sheds congested flux into the rest channel as parked heat; **radiation** is carrier-gated: heat re-emits only under transit.
- **Photons (IPHOT):** a parallel massless field on the moving channels. Carries direction, never collides, couples only through the flagged modes above.
- **Boundary:** `drain_edge(3)` zeroes a 3-cell shell each tick, an open boundary for light as well as mass.
- **What the record supports:** driven dissipative cores (M33), frozen quiescent matter (M35), light-driven locomotion (M36), transient radiator coupling (M37→M47b), thermalization of circulation (M38/M44), directional-rest spin storage (M39/M42), light- and collision-written spin (M43), a measured equation of state `P/ρ ≈ 0.879` (M46), a transaction ledger that reads zero in free flight and silence in the frozen ground state (M47), collisionless coherent beams (M47c), and density-dependent wave attenuation (M48). What it does **not** support: passive Le Sage shadowing, sustained two-body attraction, or a dimensional bridge to SI units — all measured, all in the monograph.

::: details 🔬 Under the Hood: For Physicists & Automata Enthusiasts

### The pipeline

`meso3i_rg_refresh()` packs {moving, rest, photons, excitation} into an RGBA8 buffer inside the Wasm heap → `gl.texSubImage3D` per frame → one instanced billboard draw. Cyan ramp = moving flux, blackbody ramp = parked rest mass, violet = the photon field, **magenta = bound excitation `n`** (the ember within: stored radiation inside still-massive sites).

### What this instrument measures

- The vortex tool writes *momentum*, not structure: under scalar rest, circulation thermalizes (M38's "rocks, not atoms" wall, loom-scale). Under **directional** rest the same seed parks as a wound state that keeps ~half its angular momentum and re-animates with the original sign (M39/M42).
- The ☀ drive is a convergent *point source*: the M47b audit showed it can masquerade as two-body attraction. The ⚭ preset lumps are self-radiating (`fricm>0`), which is the faithful regime.
- Everything else, accretion, breathing, quiescence, beam drift, transaction counters, attenuation, was measured headless; each claim in the [monograph](/interference/archive/meso-monograph) is commit-anchored.

:::

</div>
