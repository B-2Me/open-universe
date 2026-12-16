---
title: Cartan's Cascade
description: A live 3D window into the 0.1fm causal substrate. Knots form, radiate, thermalize, and fracture, ticking in your browser.
outline: false
layout: page
pageClass: cascade-page
audio: /audio/cascade-demo.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

<ClientOnly>
  <div class="cascade-stage">
    <CascadeSimulator />
  </div>
</ClientOnly>

<div class="cascade-doc vp-doc">

# Cartan's Cascade

*The 0.1-femtometer substrate: transactions, not objects — live in your browser.*

What you're looking at is **`moore26`**, the `0.1 fm/node` successor to `qi3`: a `32³` cubic lattice (the **Grid** menu offers `64³` for more runway) where every node carries `26` channels of quanta on the `3×3×3` Moore neighborhood — the geometric upgrade over the old `18`-channel stencil. At this resolution a nucleon-scale knot spans ~`8` nodes across (~`500` volumetric sites) — enough interior structure for over-pressure routing, decoupled phase coherence, and macroscopic string-breaking to live as *spatial* phenomena rather than abstractions.

The six layers, as painted by the engine itself:

- **structure** (`winding`/`mass`) — deep indigo → brilliant cyan: the bound circulation and parked rest-mass of knots and flux tubes
- **wake** (`phase`) — translucent green → yellow: the Jacobi-relaxed double-cover field — bookkeeping overhead only (`phase_sync` = 0.09%; the real field registers are `flux`/`fluxV` + `maxE`/`maxB`)
- **thermal** (`heat`) — glowing red → orange: the per-node reservoir where absorbed flux thermalizes — the vacuum's temperature
- **pol** (`charge`) — deep blue (−q) → magenta (+q): the signed charge ledger — induced dipoles and separating pair-production fragments
- **current** (`packets`) — white-gold: quanta in flight — watch rail streams ride a waveguide without decay
- **handed** (`dd` sign) — indigo (−dd) → amber (+dd): the circulation handedness of every site — the substrate's intrinsic chirality

It opens on the **walker** scenario — a bonded triad walking on seeded momentum — in a quiet field. Every scenario starts silent; the drives are opt-in probes. Turn on **☀ feed** and `26` photon spokes pour at the core: photons arrive, negotiate the offer→incipient→confirm handshake (max `13` concurrent transactions — saturated nodes deflect rather than stack), deposit into winding, thermalize into heat, and — when a saturated tube exceeds `12` nodes — fracture into charged recoil fragments that fly apart. Cut the feed and the core starves: emission keeps shedding rungs until the knot drains to its ground-state floor.

## Play with it

- **Drag** to orbit; pinch/scroll or the **Zoom** slider zooms. Auto-rotates when idle.
- **☀ feed**: the convergent `26`-spoke photon drive. Toggle off to watch the knot starve and radiate itself down.
- **➤ beam**: a one-sided `{1,1,0}` diagonal photon stream — the hexbuckle probe. Aim it at a wound lump to watch absorption, deflection, and thermalization.
- **⌖ (lump tool)**: tap, then tap the lattice to drop a bound wound knot (mass core + `3` face-edge wound pairs). It radiates from its surface only — interior density stalls decay.
- **⧉**: copies the live HUD telemetry string — T, mass, winding, packets, charge, core position, ms/tick.
- **Scenarios**: *walker* is the default — a bonded triad coasting in lockstep on shared momentum · *glide* is the single-knot Newton-1 relay — both momentum scenes run on the **torus**, so they wrap the seam and walk forever instead of parking at the wall · *ring* is a closed `{111}` waveguide carrying a **persistent current** — packets circulate loss-free (view: *current*) · *flux tube* fractures past `12` saturated nodes (pair-production, charged recoil) · *chiral pair* seeds one knot of each handedness — they accrete symmetrically (view: *handed* to see the coils) · *charge attract/repel* runs a `+par` stream at a charged wall — same-sign declines, opposite-sign binds · *laser* is stimulated emission on a `nu=32` line — the beam leaves brighter than it entered · *meson* binds two condensers with a heavy flux tube — the strong-force demo · *quark/proton* are the accreting bound-state line · *zoo* is the species census · *wound lump* is the spinning condenser · *hexbuckle* is the curvature-screening probe (formerly flexoelectric) — fire ➤ beam at the bend · *hopf link* is two interlocked diamond loops · *vacuum* is an empty lattice — feed it yourself.
- **⚡ thrust**: kick a structure on the `{1,0,1}` axis (shift-tap = `{-1,0,-1}`) — deliberately *not* the walker's `{1,1,0}` heading, so kicking a walker always adds a visible new component instead of topping up a saturated axis.
- **View menu**: *composite* (default) layers everything; *structure*/*wake*/*thermal*/*pol*/*current*/*handed* isolate each field. **Slice** + **Width** give a tomographic slab — drop Width to `4` and scrub through the knot's mid-plane.

## What it is (honestly)

Every behavior is **measured, not scripted**. The engine is `src/moore26.c`: an AoS `NodeState` lattice whose field + remainder + `W_QUANT`-scaled matter/packet/heat/strain/export ledger audits **bit-exact** — `resid == 0` under `W_QUANT = 2^20` across six campaigns (the early `~0.1%` seam is closed history). Packet absorption, rung-shed emission (nu = shed/2, recapture restores it exactly), junction-collide annihilation, packet-packet fusion (γ+γ → +q/−q pair, energy threshold `256`), conserving string-break (endpoint mass + recoil = drained tension), `qVacWave` lossless wave vacuum, `qWaveGuide` coupled packet↔wave optics, and `qMaxwell` staggered `E`/`B` electrodynamics — the full record is [Moore26 Findings](/moore26-tour), and the campaign narrative is [From Theory to Wind Tunnel](/interference/essays/theory-to-wind-tunnel-1). The heat reservoir is a true thermal floor: hot vacuum stochastically re-radiates packets instead of being a one-way sink.

What it is *not*: a simulation of literal Planck cubes. Nodes are coarse-grained causal units; `c` is one local hop per tick *in the representation*. It's a candidate local-causal substrate being characterized — the harnesses measure what it actually does rather than what it should resemble. Modeling status: knots gained true inertial locomotion in Campaigns 2–3 — `v = p/m` free flight up to `~0.9c` (`qSkeletonShift` co-migration, `qVacFlight` lossless transit), replacing the appetite-bound crawl; composites shear specifically in the `0.15–0.4c` mid-band. `localTime` dilates `22×` under congestion and `qPropTime` adds a linear hop-tax dilation on flight — a velocity-keyed channel now exists, though full Lorentz covariance does not.

::: details 🔬 Under the Hood

- **Substrate:** `32³` sites by default (`64³` via the Grid menu), `26`-channel Moore stencil (`6` faces + `12` edges + `8` corners, `edgeLen²` inverse-square weighting), power-of-2 dims with bitmask wrap.
- **Node:** ~`700`B+ `NodeState` — `winding[26]`, `massFlight[26]`, `packet[26]`/`packetNu[26]`, `flux`/`fluxV` wave registers, `desc[]` (`256`B boundary-carried operator payload), `elec`, `pairOf`, incipient transaction fields, ACK/bondDist measurement ledger, `mass`, signed `charge`, `heat`, `localDensity` — plus SoA `maxE`/`maxB` field planes outside the AoS.
- **Phases per tick:** packet pull-flight + vacuum decay → mass stream/collide/launch → vacuum-wave leapfrog (`flux`/`fluxV`) + `E`/`B` curl sub-steps (`maxE`/`maxB`) → offer/incipient arm → confirm/deposit + ACK → conduction + over-pressure → `10×` Jacobi phase-sync → emission → macroscopic string-break (`≥12`-node tube heads).
- **Vacuum-skip:** `8³` chunk ledger — dead regions cost nothing; only live chunks + a `1`-chunk halo tick.
- **Pipeline:** `moore26_rg_refresh()` packs {structure, phase, heat, charge} into an RGBA8 buffer in the wasm heap → `texSubImage3D` → one instanced draw, same zero-copy path as the ember visualizer.

:::
</div>
