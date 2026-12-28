---
title: Redactions & Retired Beliefs
audio: /audio/redactions.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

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
| Purely symmetric link cadence | weyl | `α_src·α_dst` handshakes cannot drag — no gravitomagnetism, contradicting LAGEOS/LARES | stored signed cadence bias `β_a` (ADM shift, Q1.20 per link) sourced charge-blind by `T_0a` link flux at `G_BETA = 4·G_GRAV` (the linearized-GR factor of 4), relaxed by a screened-Poisson solvency substep; donor-cell upwind advection drags EM and Dirac packets at `v_drag ≈ β`, both signs, matter and `C(ψ)` alike (weyl M9, W29a–c) |
| The static `desc_clean` side-table + `weyl_desc_tick` driver | weyl | 16 slots pinned at fixed coordinates, an external driver orchestrating kicks and swaps — bookkeeping that rode nothing physical | `WDC` carriers mobilized on the per-species `T_0a` rail: a Q1.20 sub-hop accumulator (`L∞ ≤ 1` site/tick) rides the local link flux (`+β` when live), collision-gated `dc_cnot`/`dc_hadamard` fires only on site coincidence or head-on link exchange, warm-bath kicks accrue from the site's own `\|coh\|` (`×α` under lapse — internal 1/γ *and* gravitational aging), and `det_phase` catches a carrier that lands on a funded `WALL_DET` cell the same tick (weyl M10, W30a–d) |

## Still on the ledger — open redactions

- **Decoherence coupling.** `weyl_decoh_clock` remains an
  authored dial — detector kicks now carry real thermodynamic
  funding (M8.1), but ambient vacuum fluctuation is still a knob,
  not a bath.

The interference/measurement charter itself is now closed end to
end (weyl M11, W31a–c): fringe (W26b) → funded which-path
marking (`WALL_WP`, spin-blind and non-absorbing) → Englert
`V² + D² = 1` swept purely by bath funding → coherent eraser
(`cnot` + `hadamard` on a local ancilla, `±100%` conditioned
visibility post-merge) → irreversible once the ancilla's heat is
settled. What remains open above is the *coupling*, not the
phenomenology.

## Related record

- [Theoretical Audits](/interference/archive/audits) — the five
  open conceptual audits this ledger feeds.
- [weyl findings](/weyl-findings) — the measured record every
  replacement above is gated by.
- [Engineering patterns](/engineering-patterns) — the
  failure-mode taxonomy these redactions were diagnosed with.
