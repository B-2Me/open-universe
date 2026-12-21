---
title: Engine v4 — A Plain-Language Tour of weyl
---

# Engine v4 — A Plain-Language Tour of weyl

*This is the companion tour to the [weyl findings monograph](/weyl-findings)
(register names, cert tables, exact numbers) — the same measured
record, written for a human reader. The live instrument is
[Wilson's Flux](/flux-demo). Everything below is gated by
`node script/verify-weyl.mjs`.*

## Why v4 exists — geometry instead of pushes

Each earlier engine smuggled in one authored shortcut and then
spent a campaign finding out what it cost:

- **moore26** (Cartan's Cascade) writes the Lorentz force in by
  hand — literal `q(E + v×B)` kicks applied to knots on a
  synchronous preferred frame. Great wind tunnel, but the force
  is *assumed*, never earned.
- **bravais3** (Dirac's Belt v3) compresses a relativistic fermion
  into 36 bytes and gets real Bell physics — but its magnetism is
  binary (`0` or `π` flux), its light cone runs at a third of the
  hop rate, and its celebrated entanglement swap secretly re-mints
  fresh singlets at a distance.

**weyl** is the version with the shortcuts removed. Electricity and
magnetism are not force laws — they are *phases on the links
between sites*, exact integers on a 2π-periodic dial. A particle
that picks up a phase going one way and the opposite phase going
back *is* what a magnetic field means; there is no `v×B` routine
anywhere in the kernel to audit, and the wave, the field, and the
clock all share one light cone at `c = 1` link/tick.

## What a chiral bispinor is, in plain terms

Each site holds two massless half-particles, `L` and `R`, each
trying to move at light speed in opposite handedness. A "massive
particle at rest" is the two halves *trading places* at a rate set
by the mass dial `μ` — mass is the handshake frequency. When the
pair coherently points the same direction it moves; the overlap
`⟨L†R⟩` is literally the particle's internal clock amplitude, so
time dilation is not fitted — it is read off how much the two
halves still agree. That one number, `|coh|`, is the whole of
relativity in this engine.

## Act I — Forces without force laws (W0–W5)

The first question for a field-only engine is whether dynamics
can come from geometry alone. Five measured results say yes:

- **Aharonov–Bohm without forces.** A wave packet's interference
  fringe sweeps as `cos Φ` of an enclosed flux the packet never
  touches — the purest possible proof that the link phases carry
  physics, since no local field exists on the packet's path.
- **Cyclotron orbits from phase alone.** A moving packet in a `B_z`
  patch curves into a genuine orbit (`dy ≈ ±2.3`, `R ≈ 6`), the
  curvature doubles when `B` doubles — and flipping `B` flips the
  arc, all with zero force code.
- **Antimatter is bit-exact.** `C(ψ)` — charge conjugation, a
  zero-multiply involution — produces a trajectory *identical to
  the integer* with the `−B` trajectory. Particle and antiparticle
  mirror each other not approximately but literally.
- **Acceleration dilates the clock.** Under a uniform electric
  field the packet speeds up and `|coh|` drops, tracking the
  discrete `sin μ / sin ω` form of `1/γ` pointwise to within 0.05 —
  sub-Schwinger, so this is kinematic time dilation, not field
  breakdown.

## Act II — Matter writes back (W6–W8)

A one-way coupling is a field theory with the answer half-written
in. Act II closes the loop: moving charge deposits current on the
links, and the links push the field — with an exact integer Gauss
law keeping the books honest (`Σ rhoDamp[0] == 2·WHEAT` to the
digit, `gauss_err == 0` at every site).

- **The 91% ringdown confession.** W7's radiation measurement
  *looked* like `B² = 81,156` of dipole radiation — until the
  undriven control arm revealed `73,776` of it was trapped
  dressing transient ringing on the periodic box. The honest
  differential, `+7,380`, is the real radiation. That control arm
  is now permanent, and the number is quoted with the confound
  attached.
- **Rutherford scattering between strangers.** Two *separate*
  species — a heavy `psi1` target and a light `psi0` projectile —
  repel on `+q/+q`, attract on `−q/+q`, and pass straight on `0`,
  solely through the shared link phases (`dy: +0.716 / −0.573 /
  0.000`). No cross-species force term exists to audit.

## Act III — Circles, local swaps, and relativistic collapse (W9–W11)

- **Compact Wilson U(1).** Making the link phase periodic (the
  Wilson `B_sin` lattice) adds genuine nonlinearity: weak fields
  match linear Maxwell exactly, strong fields soften (`E²` ratio
  `0.502`), and a fractional `1.2P` flux plaquette quantizes into a
  DeGrand–Toussaint `−1/+1` monopole–antimonopole pair.
- **The last non-local shortcut retired.** bravais3's entanglement
  swap quietly minted fresh singlets at a distance. weyl's
  `dc_cnot` + `dc_hadamard` gates act only on the two records that
  meet — the far wings are `memcmp`-proven byte-untouched — and all
  four heralds land on `S = 2.8284`, the Tsirelson bound, exactly.
- **A Bell pair ages relativistically.** Decoherence kicks are
  clocked by each carrier's own `|coh|` — proper time, not lab
  time. After 150 ticks the resting twin's Bell value has fallen
  below the classical bound (`S = 1.940`) while the boosted twin
  still violates it (`S = 2.129`): entanglement literally decays
  slower for the moving clock, by `1/γ`.

## Emergent vs authored — the honesty table

| kind | examples | status |
|---|---|---|
| **Emergent** — fell out of the rules | cyclotron curvature ∝ B; `1/γ` from `|coh|`; AB `cos Φ` fringe; dipole radiation differential; Rutherford sign separation; monopole quantization `−1/+1`; the `1.94 ↔ 2.13` Bell crossing | **real results** |
| **Authored mechanisms** — knobs we chose | Q1.20 coin + Strang split; compact-Wilson LUT; `desc_clean` side-table; `weyl_decoh_clock` dial; `C(ψ)` involution | declared, gated by certs |
| **Authored confound traps** | W7's third control arm; fresh `ni` per decoherence tick; Horodecki T-matrix for `S` | kept honest |

Two traps earned permanent residency in the ledger: a **fixed
bath index is not decoherence** (reusing `ni` toggles the same
`X_bath` on and off — a finite-bath recurrence that random-walks
instead of decaying), and **single-Pauli measurement settings can
never violate CHSH** (they cap at exactly `S = 2`; the certified
`2.8284` uses the full 3×3 correlator matrix).

## The open walls

- **No gravity.** The link phases know nothing about mass-energy
  sourcing curvature; nothing in v4 bends the clock for a heavy
  neighbor.
- **No pair creation.** `psi` and `psi1` are single-particle
  waves — `C(ψ)` mirrors the *trajectory* but nothing yet tears a
  real particle–antiparticle pair out of a strong field. Schwinger
  production needs the nonlinear self-interaction channel deferred
  to M5.
- **Decoherence is a dial, not a bath.** `weyl_decoh_clock` is an
  authored coupling to a `desc_clean` record; a true vacuum of
  fluctuating neighbors is richer physics still ahead.
- **M4 landed.** Chiral `SU(2)_L` runs on the `(psi_L, psi1_L)`
  **flavor** doublet — flavor rotations commute bit-for-bit with the
  shift projectors (putting it on the spin `[L0,L1]` indices would
  break them), giving parity violation and `e_L ↔ ν_L` transitions
  for free. Certs W12–W15: `Q8` bit-exact dynamical gauge, maximal
  parity violation (`L` bends, `R` dead straight), flavor rotation
  with exact hypercharge Gauss, and the two-act Higgs story — a bare
  mass explicitly breaks `SU(2)_L` (all 4096 sites diverge under
  `Q8`), while the site Higgs `Φ` wrapping the coin restores
  bit-exact invariance at *unequal* masses (massless `ν` + massive
  `e`). Try it in Wilson's Flux — the `weak SU(2)` preset shows a
  cyan `e_L` packet turning amber `ν_L` inside a `W^±` slab while
  the `e_R` control beside it stays cyan.

## The one-line version

> A packet curves in a magnetic patch not because anything pushed
> it, but because the links between sites remember a phase — and
> once matter writes phases back, the whole of QED's kinematic
> skeleton (orbits, radiation, scattering, antimatter, proper time,
> even the decay of entanglement) follows with no force law written
> anywhere.
