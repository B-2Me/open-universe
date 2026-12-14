---
title: Dirac's Belt · Engine v3
description: Engine v3 live — the sealed 36B/site lattice. A wave-funded vison write, the gauge-invariant AB quadrature flip, and discrete proper-time dilation, running in your browser under one integer ledger that never leaves zero.
outline: false
layout: page
pageClass: belt-page
audio: /audio/belt3-demo.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
  <Belt3Simulator />
</ClientOnly>

<div class="belt-doc vp-doc">

# Dirac's Belt · Engine v3

*The wave pays the walker, the walker writes the gauge field, the gauge field steers the wave — one closed loop, one sealed ledger.*

> **Engine v3.** This page runs `bravais3.c` — the cubic A2 kernel with an int16 Dirac wave, a dynamic $\mathbb{Z}_2$ gauge field, and two-way wave↔matter coupling — frozen at `d34434b` for the Paper IV archive and compiled to WASM ticking in your browser tab. The predecessor is [Engine v2](/belt-demo); the measurement record is [bravais3 Findings](/bravais3-findings) and its register spec is [bravais3 rules](/ref/bravais3-rules.html).

What you're looking at is a $16^3$ cubic lattice where each of 4,096 sites carries **36 bytes**: an `8×int16` chiral bispinor $\psi$ (the Dirac wave), three $\mathbb{Z}_2$ link defect bits, an int32 heat register, and walker slots. Every tick, *all* sectors stay sealed under one integer ledger — `E_wave + wave_heat + 2^20·(8·mass + heat + drained + ke + gauge + internal)` — and the **resid = 0** readout in the corner is the engine keeping that promise live. `mints` counts Dirac wave-creation events; it stays at zero even while matter excites the wave, because excitation is booked as exchange, not creation.

## Four scenes, one engine

**Closed loop** — cert 11 live. A `ke = 0` walker (cyan) sits inside a Dirac wavepacket (violet): each pass, `couple_phase` damps the local $\psi$ and banks `dE >> 20` into `ke` — watch it sip `89 → 178 → …` on the sparkline rather than gulp. Once `ke ≥ 32` it hops and *spends* the harvested energy flipping a $\mathbb{Z}_2$ link — the electric-blue 4-vison ring. **🔥 radiator** parks a walker on a 64-quanta hot site: matter transduces `heat` into causal Dirac shells through `isqrt64` until the site cools. **◼ wall** drops a seal in the `+x` path — stalled `ke` books `1:1` into site heat.

**AB quadrature** — cert 10b live. A `ke=64` writer crosses the defect row and leaves vison rings; a `ke=16` trailing walker heals them. Hit **◐ probe** and every ~40 ticks the page re-seeds the two-delta packet and reads the plaquette: `rePow` and `imPow` (violet/amber on the sparkline) **swap 112.8M ↔ 21.4M while `|ψ|²` stays flat** — flux rotates interference between the real and imaginary channels, and both powers are invariant under the $\mathbb{Z}_2$ gauge flip. **✎ writer** spawns another ring-writer.

**Rest clock / dilated clock** — certs 2e/2f live. The rest $\tau_x$ eigenstate holds `|coh| = 1.000` — a stationary clock ticking at full rate. The moving `v = M²u` eigenpacket at `k = 2π/D` holds `|coh| ≈ 0.9569` — the discrete `1/γ` — and `localTime` accumulates proper time at the reduced rate (`ltRate` in the HUD). Same lattice, same μ, slower proper clock — relativistic time dilation falling out of integer arithmetic.

## Play with it

- **closed loop / AB quadrature / rest clock / dilated clock** — switch scenes (each resets the lattice)
- **⌖ packet**, **🔥 radiator**, **◼ wall** (loop); **◐ probe**, **✎ writer** (AB); **❄ cool** drains the bath
- **μ slider** retunes the Dirac mass live; **slice/width** carve a slab, **depth** follows the camera
- Walkers: **cyan = g species**, **amber = u**; **violet = wave amplitude**, **blue = Z2 defect**, **ember = heat**
- Everything you see is deterministic engine state — `resid` and `mints` are the live conservation audit, not a script

</div>
