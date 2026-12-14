---
title: Dirac's Belt
description: Engine v2 live — the sealed O_h^D lattice. A heat-funded parity demon and a mass-defect Bell pair, running in your browser with a conservation ledger that never leaves zero.
outline: false
layout: page
pageClass: belt-page
audio: /audio/belt-demo.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
  <BeltSimulator />
</ClientOnly>

<div class="belt-doc vp-doc">

# Dirac's Belt

*Rotate a frame through the lattice and 360° returns you to the other sheet — it takes 720° to come home. That's the belt trick; here it's the substrate.*

> **Engine v2.** This page runs `bravais.c` — the clean-room C kernel built from the audited `rel-link` results, compiled to WASM and ticking in your browser tab. The full record is [bravais Findings](/bravais-findings); the successor engine is [Dirac's Belt · Engine v3](/belt3-demo), and the substrate it complements is `moore26`, [Cartan's Cascade](/cascade-demo).

What you're looking at is the **O_h^D lattice**: a 16³ face-centered cell where every walker carries a *group-valued frame* — one of 96 elements of the binary octahedral group times a parity sheet — instead of scalar fields. That one change buys physics a scalar substrate can't express: exact `P²=e` link defects, species (`g`/`u`) electronics, 720° holonomy, and conjugate pair-birth. Every tick, the whole lattice's books are sealed: `mass·8 + heat + ke + drained + gauge_E + internal` never drifts from its opening sum — the **ledger resid = 0** readout in the corner is the engine keeping its own promise, live.

## Four instruments, one engine

**Turnstile** — the heat-funded Maxwell demon. A cavity walled by parity walls (u can't arrive) and a species-gated cut at x=7.5: it admits g→u freely but refuses u→g *only while the crossed link's hot endpoint beats the cold one by the refusal cost* — the Carnot gradient **is** the fuel register. Hit **☀ ignite gradient** and watch u get pumped into the cavity while refusals drain the interface; when the gradient dies the gate **fails open** and the trap leaks back to mixing. Run **≈ isothermal** instead and the demon does exactly zero work — no gradient, no free lunch.

**The Belt** — the mass-defect pair-birth. A site holding 32 mass decays into a conjugate `ΔF=−e` doublet on opposing order-4 rails, born at `v≈0.66c` with `ke=32` each — an honest mass→rest+kinetic split, exact to the unit. The pair carries a shared `bondTab` state and holds the Tsirelson ceiling **S_fix = 2.8284** while both wings keep the `dn=0` lockstep. **◼ drop wall** seals one wing's path: its kinetic energy books `Δheat=32` into the collision site (watch the pulse), it goes ergodic, and `S` falls to **1.4142** — the hop-parity clock, live.

**Swap** — the heralded entanglement swap. Two pairs ride one rail and the two inner wings collide mid-lattice for a Bell-state measurement: the *outer* wings — which never touched each other — emerge correlated. **⌖ fire pair** redeal rolls a new herald; **◼ drop wall** works here too.

**The Wake** — the Z₂ gauge field as a dynamic medium. A `ke=64` writer walker crosses links and sheds 4-vison plaquette rings into the ledger; a `ke=16` surfer reads the wake (a g→u parity flip) and harvests both rings — watch its ke climb `16→48→80` as the field's stored energy pays out. **⧉ cluster** drops a raw 12-link vison seed, **≈ gas** releases an ergodic annealer — visons relax to their kinetic floor while heat ticks up 1:1.

## Play with it

- **Turnstile / The Belt / Swap / The Wake** — switch instruments (each resets the lattice)
- **☀ ignite** the hot reservoir, **≈ isothermal** bath, **❄ cool** to vacuum
- **⌖ fire pair** (Belt mode), **◼ drop wall** in wing-A's path
- Walkers: **cyan = g species**, **amber = u**; inertial wings carry a white halo; dim dots are off-slice
- Everything you see is deterministic engine state — the sparkline is `S_fix(t)` measured from the joint pair state, not a scripted animation

</div>
