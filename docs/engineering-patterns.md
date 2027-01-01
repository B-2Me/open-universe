---
title: Engineering Patterns
audio: /audio/engineering-patterns.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Engineering Patterns — the failure-mode catalog

## Pre-commit audit gate

Run these five checks before trusting any new measurement:

1. **Flat plateau at 2^n?** → check for register clamps (Pattern 1).
2. **Cert passes at 1.000 / exact bound?** → verify the identity isn't
   forced by normalization or seed setup (Pattern 2).
3. **Nonzero control baseline?** → subtract/check control-arm leakage
   and gauge equivalence (Pattern 3).
4. **0 doing double duty?** → separate sentinel flags from zero-valued
   physical states (Pattern 6).
5. **Cross-module or cross-arch boundary?** → check lift conventions,
   buffer order, and wasm32 type widths (Patterns 7, 8, 11).

---

A taxonomy of failure modes extracted from ~200 audit/fix commits across
the `moore26`, `rel-link-1`, `bravais`, `bravais3`, `weyl`, and `meso3i`
archives.  Each entry:
the trap, the tell, real instances, and the countermeasure that survived.

The meta-pattern: **every trap below is a false zero** — a clamp reads as
a plateau, a tautology as a bound, a stale artifact as regression, an
absorbing state as equilibrium.  The archive's evolved reflexes:
independent-conservation certs, control-arm baselines, provenance tracking.

---

## 1. Clamps read as physics curves

A hard register ceiling produces a flat or inflected response that looks
like a physical law.

| instance | masqueraded as |
|---|---|
| `sMax` saturating int16 at 32768 during the EOS crush | "flat ceiling wall" — deadlock masquerading as a polytrope (`eos-sweep`) |
| `atti(r)` cliff at `IRSAT=8` | dense lumps read `atti=0`; `IBIAS` only pulls in 1..8 fringes |
| heat >65535 silent clamp | "rare once `qHeatFlow>0`" — but no alarm when it fires |
| pinning floor ~170-190 | **every authored gate ≥190 is silently dead** — dead knobs |
| `capgate=2` pinning r→4.00 at band edge | equilibrium pin reading as a species law |

**Tell:** a sweep response goes *exactly* flat at a power-of-2 boundary,
or a parameter range produces identical outputs.

**Countermeasure:** bank clamped residue into a side ledger (the
stale-debit sweep closed 5 sites of the same u16-wrap class); audit
every `min`/`max`/mask site for whether residue is accounted or dropped;
sweep *through* the ceiling, never up to it.

## 2. "By construction" tautologies

The verification identity is derivable from the measurement protocol
itself — true by definition, informative about nothing.

| instance | the tautology |
|---|---|
| `R+T+res=1.000` in rel-link-14 Cell C | dividing by `tot` forces it — normalization, not unitarity |
| `A·B=+1` on `arm_burst` (paper1 §6.1) | saturated channel, not a bound |
| conditioned selection's Tsirelson signature | `bell-remnant-switch`: conditioning fakes violation, never QM shape |
| `deny=0` 50/50 inside g:u | phase-space accounting (96 vs 48 reachable frames), not selective trapping |
| `P²=e` "reversibility" | reciprocal by construction → any trapping claim is suspect on its face |
| `Syn=0.66` spanning-probe synergy (bell-v5-emerge arm3) | the interferometer traverses the dial links it correlates — Syn is bounded by XOR channel capacity, not dynamics; any independent dial source reads the same (T=0 flip control) |
| W37a's first 2-lap `Z2L` restore check | XORing the four traversed link bits masks an *even* count of leftover `1`s — a tautology for paired corruption; bitwise OR the edges instead |

**Tell:** ask "could this metric read its claimed value even if the
physics were wrong?"  If yes, it's tautological.

**Countermeasure:** certs must invoke an *independent* conserved or
symplectic quantity (the leapfrog energy `‖Ψ_t−Ψ_{t−1}‖²+α⟨Ψ_t,LΨ_{t−1}⟩`
replaced the fake unitarity check).

## 3. Baseline/reference confounds

The "signal" lives in the control, or the reference itself is broken.

| instance | the confound |
|---|---|
| `R=0.492` flat "reflection" | a backward-launched packet — the control pulse splits |
| coboundary cut spectra = 0.00e+0 | gauge-trivial defect — measuring nothing (hemisphere cut, coboundary cavity) |
| `V_u=2` "barrier" | 1/6 of FCC site bandwidth — sub-scale the whole time |
| matched-α normalization | dividing a slow-α run by a fast-α flat baseline |
| S3-c4 repeat = 0.53 vs Born 0.75 | xorshift64 is GF(2)-linear — consecutive seeds (5000+r) leave draw #k linear in the seed: draw #12 was bimodal at extremes across the ensemble. Every arm insensitive to a non-degenerate probability (0.5, 0/1) passed; only the genuine 0.75 exposed it. fmix64 seed hash in `bravais_init` |
| `weyl` W7 91% ringdown confound | `B²_shell = 73,776` of the raw `81,156` dipole signal sat in the undriven control arm as trapped dressing transient — only the `+7,380` differential was real radiation |
| `weyl` M10.1 short-packet centroid artifacts | `√α` scaling and `v_x < v_y < v_z` anisotropy vanished once the arm ran on torus plane-wave eigenmodes — the reference geometry was the artifact |

**Tell:** nonzero "signal" on the control configuration; or a result
that survives only because the wrong thing was gauged away.

**Countermeasure:** always run the flat/control arm and *report* it;
verify the defect is genuinely non-gaugeable (straddle the cut); check
coupling constants against the native bandwidth scale before naming
them "walls".

## 4. Timing/timescale mismatches

Two processes race; the slow one reads as dead.

| instance | the race |
|---|---|
| cert3a interface gradient vs u-population build | conduction collapsed the gradient ~150× faster than g→u trickle populated the trap — fuel gone before demand |
| `v_drift << v_relaxation` | every "faster" locomotion pushes toward c → shred/park; the +0.35/2000t creep was the *correct* regime |
| clump interior equilibration | 50-100× slower than surface — "screened, not dead" |
| drain ordering | reading `cur` after zeroing `nxt` → drains counted ~0 |

**Tell:** a mechanism that "never fires" may be losing a race to a
process that always wins.  Count *attempts*, not just successes.

**Countermeasure:** seed the demand state at t=0; measure both
timescales before interpreting a null.

## 5. Threshold economics — cliffs, not gradients

| instance | the cliff |
|---|---|
| demon refuel `r` | `r≤0.1` burns 219 tokens for **zero** gain; `r≥0.5` saturates — a critical rate, not proportional benefit |
| 75% lifetime skip + gate chain | entire ground-state populations are inert to whole engine sections (`ev43=ev29=0` explained) |
| memory vs ergodic confinement | ruts = one-time capital cost then zero upkeep; ergodic = continuous upkeep ∝ interface flux — two regimes behind one observable |

**Tell:** parameter sweeps find all-or-nothing response; intermediate
values are pure waste.

**Countermeasure:** sweep the rate parameter logarithmically and look
for the critical value; classify regimes by *mechanism* (memory vs
flux), not by outcome.

## 6. Falsy-zero / sentinel traps — hit **twice** in the bravais arc

| instance | the trap |
|---|---|
| `gate:0` = admit-g | `if(cut.gate)` never fired — zero is a *value* — needed explicit `gated` flag |
| `incipNu==0` | ledger-only entries masquerading as real offers |
| `op=0` | dead zone in offer-torque semantics |
| `denied` vs `failopen` | counters conflated two event classes; `g2u` counted fail-open crossings |

**Tell:** `0` serving double duty as value and sentinel; a counter that
can only grow means nothing about mechanism.

**Countermeasure:** explicit enum/flag fields; one counter per event
class; read the counter's *name* back against what it actually counts.

## 7. Ordering/commit bugs

| instance | the bug |
|---|---|
| bend-clear ordering | clears must run BEFORE arrivals — ~50% of bent packets silently deleted |
| `DRAINED += h/128` post-drain | sampled already-reduced `h` — attribution leak (~416/1000t) |
| offer-torque cross-buffer | reads `ic` from `next`, `INU` from `current` |
| single-buffer seeds | at-setters must write current+next — else invisible on alternate ticks |

**Tell:** works most of the time, silently drops a fraction.

**Countermeasure:** pin phase order in comments AND in a cert; any
buffer pair gets an explicit "who reads whom" rule.

## 8. Stale references / provenance rot

| instance | the rot |
|---|---|
| hardcoded `NodeState` offsets | struct growth silently rotted **seven** harnesses → `moore26_node_off()` live resolution |
| stale wasm artifacts | ran a **pre-recoil engine** for a whole campaign → `loadM26` mtime guard + `gitrev` print |
| memcpy-back vs buffer swap | cached JS pointers invalidated every other tick |
| 128³ default | silently calloc-failed (568B × 2 buffers) |
| shared-global `D` leak (M16) | `W36` left `D = 16` and `W37` ran on a `16³` grid until `D = 32` was pinned at block start — restore harness globals, or pin them at each block's head |

**Tell:** behavior "regresses" or goes inert after an unrelated
change — the *instrument*, not the physics, rotted.

**Countermeasure:** never hardcode offsets; stamp builds with `gitrev`;
refuse stale artifacts by default (`M26_STALE_OK` opt-out).

## 9. Inversions — sign/direction flips

The mechanism does the opposite of what the name/dial suggests
(full list lives in AGENTS.md — these are the generic lessons):

- `qAlignGate` reads surface `dd`, emission erodes the same axis —
  a self-defeating gate.  **Lesson: a coherence source must be a
  history record, never a spendable ledger.**
- `nn->momentum = n->momentum` copy bug duplicated p per drift —
  a pump hiding inside a "copy".
- windward face = museum, not wear surface (leading edge accretes
  OLD crust — inverted vs nature).
- shift divisors: higher dial = weaker effect (`qEvapShift`,
  `qOfferTorque`).  **Lesson: document which direction is "more".**
- drift `>32` floor: committed donors → knot GREW into its momentum
  (accretion creep) instead of walking.
- `weyl` M8.1 half-turn kick map: `ang = 128` encodes `π`, where
  `sin θ = 0` — 100% bath funding erased *nothing* until the map was
  clamped to the monotone `[0, π/2]` leg. **Lesson: quantization can
  park the strongest dial on a zero of the response.**

**Tell:** the effect monotonically increases with the dial — in the
wrong direction.

## 10. Absorbing states read as equilibria

| instance | the absorbing state |
|---|---|
| 86% u-trap at `deny=1` | fuel-bound absorbing state, not equilibrium |
| trail ruts | once `trail≥3`, `0.35×3>rnd()` — deterministic lock-in |
| vacuum freeze | quiet cells leave the causal ledger — "not just stable, unprocessed" |
| EOS splash stages 3-4 identical | steady-state wreckage, no transient/plateau split |

**Tell:** the state never revisits once entered; the "equilibrium" has
an arrow of time.

**Countermeasure:** perturb the settled state and check it returns;
run a `bias=0`/ergodic control to separate memory from flux.

## 11. Convention mismatches at component boundaries

| instance | the mismatch |
|---|---|
| `BVG[c]=GAUGE[c]<<1` flat lift vs invented `\|(c&1)` | broke P²=e globally — 1152/1152 |
| `h1^4` (1440°) vs `h1^2` (720°) | the "right" computation tested the wrong closure |
| walker seed parity (`x+y+z` even) | silently filtered seeds |
| `uint64`/`BigInt` vs JS `Number` across the WASM boundary | heat-conduct.mjs (Campaign 6 Stage 2): 64-bit counters silently truncated through the `Number` marshalling layer |
| `lrint()` return width (`long` = 64-bit Linux, 32-bit `wasm32`) | `weyl` M9 (`beta_couple` high-G regime): sourced `β` wrapped negative in browser WASM while native passed — flipped frame dragging backwards; fixed to `llrint()`, sealed in parity leg 6 |
| `int64` kernel invariant read through JS/C `double` (`2^53` ULP) | `weyl` W34d (`E = 400000` slab, `H_em ≈ 1.05×10¹⁶ > 2⁵³`): printed `resid = −1` readout jitter on a rock-constant integer ledger — the ledger was right, the `double` readout was not |

**Tell:** two modules each self-consistent, wrong exactly where they
meet.

**Countermeasure:** write the convention in one place (a table builder,
a lib export) and import it — never re-derive at a call site.

## 12. Tooling hazards

Recurring, cheap to prevent:

- Python `\n` in match strings vs literal `\n` in JS template files —
  caused repeated heredoc patch failures.  Prefer patch files over
  inline heredocs for multi-line replaces.
- cp1252 write crashes on `∈` etc → **always `open(path,'w',encoding='utf-8')`**
  (one crash truncated a findings doc to 0 bytes).
- CRLF breaking bash: `open(path,'w',newline='\n')` for POSIX files.
- Docker `$PWD` path conversion under Git Bash: `MSYS_NO_PATHCONV=1`.

---

## Audit checklist (per new harness / engine feature)

1. Does any `min`/`max`/mask site drop residue unattributed? (P1)
2. Could the verification metric read its value if the physics were
   wrong?  Is there an independent conserved quantity? (P2)
3. What does the flat/control arm read?  Is the defect non-gaugeable?
   Are couplings comparable to native bandwidth? (P3)
4. Which process is slower — and was it given time to express? (P4)
5. Is there a critical threshold hiding in the "linear" sweep? (P5)
6. Does `0` mean a value or a sentinel anywhere? (P6)
7. Phase/buffer ordering pinned and certified? (P7)
8. Any hardcoded offsets, cached pointers, or unguarded artifacts? (P8)
9. Which way does each dial point — and does the mechanism read a
   register it also spends? (P9)
10. Can the settled state be perturbed back — or is it absorbing? (P10)
11. Are conventions imported from one source, or re-derived? (P11)
12. For ensemble runs re-seeded per trial: is draw entropy actually
    uniform at every stream position? Linear RNGs (xorshift) keep
    draw #k linear in the seed — consecutive seeds quantize the
    ensemble's draws. Hash seeds or verify the marginal at the
    position your statistic reads. (P3)
