---
title: Redactions & Retired Beliefs
---

# Redactions & Retired Beliefs

Every engine in this program shipped with an authored shortcut —
a mechanism that *assumed* the answer instead of earning it from
local mechanics. Each row below records what we believed, what
observation or audit exposed it, and the strictly local
constraint that replaced it. Nothing on this page is hidden:
the retired code paths are in git history, and the replacement
mechanisms are the ones the certs now gate.

The point of keeping the ledger: **a deleted dial that still
reproduces the measured ratio is a refuted necessity claim.**
Each retirement is evidence that the phenomenon did not need
the shortcut — or the continuum intuition that authored it.

## Retired

| authored belief | engine | what exposed it | local replacement |
|---|---|---|---|
| Literal Lorentz pushes `q(E + v×B)` applied to knots on a synchronous preferred frame | moore26 | the force was assumed, never earned — a wind tunnel, not a mechanism | U(1) Peierls link holonomies: the phase a link adds going one way vs back *is* the magnetic field — cyclotron arcs, dipole radiation, antimatter mirroring all emerge with zero force code (weyl M1, W4) |
| Remote singlet re-minting in entanglement swaps | bravais3 | the celebrated swap secretly minted fresh singlets at a distance — non-local by construction | strictly local `dc_cnot`/`dc_hadamard` gates on descriptor records that must be carried to a common site before they correlate (weyl W10) |
| Binary magnetism (`0` or `π` flux only) | bravais3 | no smooth field gradients — a quantized-torus artifact, not electromagnetism | canonical `int64` link holonomy `A` with conjugate `int32` `E`, `B = curl A` on plaquettes (weyl M1) |
| Omniscient readouts — external FFTs, centroids, God's-eye probes | all engines | every real measurement is a dimensionless ratio between physical processes, taken *in situ* — a script reading the grid is an instrument the physics doesn't have | embedded `wall` instruments: `WALL_DET` click detectors, `CLK_DIRAC`/`CLK_EM` beat counters, `TX_DIRAC` antennas — the lattice measuring itself, every recorded bit paid in local `heat` (weyl M7, W27) |
| `weyl_lapse_ppn(2)` — the p = 2 gravity dial | weyl | a knob that selects γ_PPN is a belief, not a mechanism | bilateral link consent `α_src·α_dst/SWS` on every hop — two-ended locality forces `≈α²`, γ_PPN = 1 with no dial (weyl M8, W21c: bend `−3.930/−3.013` in the GR band) |
| `DET_KICK_ANG` — the descriptor kick dial | weyl | a per-experiment collapse knob; and M8's first derived replacement (`def·128/E_res`) sat on the *back* side of sin θ — a 100% bath-funded click would have erased nothing | `def·64/E_res`: the funded fraction mapped onto the monotone `[0,π/2]` leg — the self-funded click (`def = 0`) makes a record yet cannot touch the pair (`S = 2.828`, `evF = 0`), and `S` falls strictly with funding (weyl M8.1, W28) |
| Negative `waveRem` — gravitational overdraft credit | weyl | a site could grow lapse-field energy on unbounded credit — energy from nowhere | ordering-causal booking charged against the *live* neighbor field + a whole-update freeze when the purse is empty: `remmin == 0` exactly, `GRAV_STARVED` counts refused digs (weyl M8, W25d) |
| `DET_MASK` — detectors peeking at spinor components | weyl | the "two-channel instrument" read internal basis bits no physical absorber can see | detectors read raw `\|ψ\|²`; ~12 ticks of free propagation rotates the components together so the AB fringe surfaces *spatially* — a genuine XOR port pair `(9,6,13)`/`(1,6,13)` (weyl M8, W26b) |
| `int gmax` in the Gauss cert | weyl | the residual was `2⁴¹` — `mod 2³² = 0` wrapped it to exactly zero; the check was silently vacuous | `int64_t` accumulators everywhere the ledger can carry super-32-bit magnitudes (weyl M8) |
| `j_couple` without `em_evolve` | weyl | the `jRem→J` quantization ran every tick and J was wiped with no consumer — running the coupler without Maxwell *destroyed* tracked charge | `j_couple = 0` in the quasi-static regime; `div⁻(jRem)` then tracks all moved charge and `gauss_err == 0` is a real certification (weyl M8 audit catch) |
| "99% partial Gauss closure" | moore26/weyl M6 | a `>>20` typo in the `Q2.40 → Q1.20` conversion — the missing percent was an arithmetic seam, not missing physics | `rho2ew` `>>40`: coupled `D⁻·EW = ρ_H` closes to the literal O(1) truncation bound `12 < 64` (M6.2, W19b) |

## Still on the ledger — open redactions

- **The static `desc_clean` side-table** (16 slots pinned at
  fixed coordinates). Entanglement records do not yet *ride*
  moving wavepacket flux and collide locally at detector sites —
  an external `weyl_desc_tick` driver still orchestrates them.
  Closing this is M9: the last place non-local bookkeeping hides.
- **Purely symmetric link cadence.** `α_src·α_dst =
  α_dst·α_src` cannot drag anything — a spinning lump cannot
  twist a passing orbit, contradicting LAGEOS/LARES. Filling the
  empty cell needs a signed cadence bias `±β` sourced by local
  energy-momentum flux (the cadence-channel twin of the Peierls
  phase; see the [Maxwell↔GEM mirror](/refs/maxwell-equations)).
- **Decoherence coupling.** `weyl_decoh_clock` remains an
  authored dial — detector kicks now carry real thermodynamic
  funding (M8.1), but ambient vacuum fluctuation is still a knob,
  not a bath.

## Related record

- [Theoretical Audits](/interference/archive/audits) — the five
  open conceptual audits this ledger feeds.
- [weyl findings](/weyl-findings) — the measured record every
  replacement above is gated by.
- [Engineering patterns](/engineering-patterns) — the
  failure-mode taxonomy these redactions were diagnosed with.
