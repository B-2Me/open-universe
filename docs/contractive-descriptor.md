---
title: The Contractive Relational Descriptor — clean-room spec
audio: /audio/contractive-descriptor.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Contractive Relational Descriptor — clean-room spec

**Status: IMPLEMENTED & CERTIFIED — and now riding `bravais3`
walkers** (`e279415`): the specification for the descriptor register
in the clean-room engine (the `bravais3` fork line), backed by a
working reference (`src/desc_clean.[ch]`) with a self-asserting
verification suite (`src/test_desc_clean.c`) covering all three arms
of §7, plus engine-side cert 12 in `src/test_bravais3.c` — minted
singlet `contract = −12` invariant under live frame transport,
native `S = 2.8284` CHSH, density-bath decoherence cliff, heralded
descriptor swap with `bondTab` as A/B control. Two integration
conventions the standalone cert's involution-only frames hid —
INV-store and hop-time record re-expression — are recorded in
[bravais3 findings](/bravais3-findings#the-descriptor-sector-e279415-desc_mode-bitfield).
Everything here is written against the audited `moore26`
implementation (`src/moore26.c` `desc_kick_axis` /
`desc_contract` / `qDescDecoh`), keeping what proved correct and
fixing what the campaign measured against the wall.

*v5.4 status (`weyl`):* the descriptor line continues into the live
kernel and picked up four capabilities past this spec —

- **Local gate swaps, no side-channel:** `dc_cnot` / `dc_hadamard`
  operate on co-sited records, Bell-pair `S = 2.8284` certified
  on-lattice (W10).
- **Flux-guided mobile carriers (`WDC`, M10):** records ride their
  species' `T_0a` flux + the `β` field (`L∞ ≤ 1`/tick), swap on
  genuine site/link collisions, and age from the warm sites they
  cross — `weyl_desc_tick` retired as the external clock (W30).
- **Branch-tag interferometry (M11):** one spin record split into
  sibling path-coherence branches accrues `Σ q·A` per branch and
  recombine-publishes port weights `(1 ± V·cos ΔΦ)/2`; a funded
  `WALL_WP` sensor buys which-path tagging at
  Englert-exact `V² + D² = 1`, and a mid-flight ancilla tangle +
  delayed hadamard restores `±100%` fringes — or nothing, if the
  ancilla already paid the bath (W31).
- **Zero-dial thermal aging (M15):** the Creutz microcanonical bath
  ages records through `THERM_DH` with `DESC_BATH_SH = 0` —
  `S_cold = 2.828`, `S = 1.401` at `T = 300` rest, `2.169` under
  boost (W36c).

## 1. What the record is

A **descriptor** is a contractive, integer-only, Deutsch–Hayden-style
local record riding a lattice cell. It is *data*: a sparse polynomial
over Pauli words on ancestor tags, kept in three Heisenberg-generator
blocks `{X, Y, Z}`. It is *not* a state vector, not a wavefunction,
and — per the outcome-label invariant in §6 — not a local scalar
outcome. The Bell-exit framing lives in
[The Vanguard Lineage](/vanguard) (the 't Hooft/Rovelli pillars) and
[Quantum Floor §2](/paradox/quantum).

## 2. Byte layout & generator set

Record budget **256 B** (native default; `-DM26_DESC_BYTES=128` build
option preserved for tight grids):

| Field | Bytes | Content |
|---|---|---|
| header | 8 | `cnt[3]` block term counts, `nt` dict count, flags byte, 3B pad |
| tag dict | 32 | ≤16 × u16 tag slots (§3) |
| terms | 216 | 36 × `{i16 amp Q1.14, u32 word}` — word = 16 positions × 2-bit Pauli `{I,X,Y,Z}` |

**Generator set: all three blocks `{q_X, q_Y, q_Z}` — mandatory.** The
`{q_X, q_Z}` two-block subset (dropping `q_Y`) is rejected:
`desc_contract`'s Heisenberg contraction sums `<X_AX_B + Y_AY_B +
Z_AZ_B>` — dropping `q_Y` both loses a third of the contraction and
breaks the su(2) algebra's closure (`q_X` kicks mix `q_Y ↔ q_Z`).
The per-tag alphabet stays the full 2-bit `{I,X,Y,Z}` — never proposed
for narrowing. The `O(slots²)` contraction inner loop is the
`qDescForce` hot path and stays exactly as measured.

**Blocks:** `cnt[0..2]` index the three separate generator polynomials
`q_X(t), q_Y(t), q_Z(t)` — each its own sparse polynomial over
initial/bath tags (this is the correction inherited from the moore26
audit: `blk` was never a system Pauli factor on the word).

## 3. Tag namespace — 16-bit, disjoint ranges, GC

| Range | Class | Minting |
|---|---|---|
| `0` | empty dict slot | — |
| `1..32767` | **birth tags** (conserved) | 15-bit monotonic per-site counter ⊕ site-hash — kills the 8-bit `11.9%` collision floor measured in `desc-swap` |
| `32768..65535` | **bath tags** | `32768 \| hash15(ni, ax)` — see below |

**Per-axis bath convention (locked):** bath tags hash `(ni, world_ax)`
— the *world* axis, not the carrier's local block index — so an
isotropic 3-axis kick addresses **three independent bath modes**, not
one, and mode-1's world-Z dephasing maps through `oddFrame` before
hashing. Two refinements from the audit: (a) hashing local `ax` would
give two differently-framed carriers touching the same neighbor `ni`
different bath tags — breaking the shared-bath DFS on moving pairs;
`world_ax` keeps `world_ax = 2` neighbors identical across frames.
(Certification refinement: `world_ax` hashing makes the bath *tag*
shared, but in *stored* coordinates the kick lands on local block
`|ROT[f][ax]|−1` with sign `sgn(ROT[f][ax])`, so the joint
generator is `exp(−iθ/2·(P_A + sgn_A·sgn_B·P_B)·X_e)` — the shared
DFS is dark iff the two carriers' signed world→local maps agree,
e.g. `ROT[fA][2] == ROT[fB][2]` for a `world_ax = 2` bath.
Sign-flipped or axis-mismatched carriers decohere genuinely —
measured `S = 1.41 / 0.50` boundary pairs in §7's certification);
(b) mode-2 now consumes **3 dict slots per material neighbor** —
saturating a 16-tag dict at ~5 occupied neighbors on tick 1 — so expect
`ev87` to climb ~3× earlier than moore26 measured; that is the honest
depolarizing cost, not a bug. A shared per-neighbor `etag` across axes
lets `X_e·X_e = I` re-cohere the same bath mode on successive kicks —
moore26's current behavior, retired here. Bath coupling is strictly
`X_e(0)` on every axis: `[q_b(t), X_e(0)] = 0` holds for all `b`, so
the `su(2)` update stays exact and `O(slots)` — no `Y_e/Z_e` branches
exist or are needed.

**Future bath evolution clause:** if a later engine couples bath
qubits on `Y_e/Z_e`, the update multiplies `q_lo/q_hi` by the bath
qubit's *full evolved descriptor* `X_e(t)` — individual `X_eY_e = iZ_e`
imaginary terms cancel pairwise across the polynomial sum, keeping the
record real and Hermitian. Do **not** flip commutation parity per-term.

**Tag GC:** after each merge-before-prune pass, any dict slot `k` whose
2-bit field is `I` in **every** surviving term is freed (`dict[k] = 0`)
and joins a free list reused by later insertions. Reuse is safe with
zero repacking: words are position-indexed, so a freed position reads
`I` under the new tag — exactly correct. If `nt = 16` with no free
slot, emitted terms bank to `ev87` (unchanged).

## 4. Contractive fixed-point discipline

Amplitudes are **Q1.14 int16** (`S = 16384` — `bravais3`'s exact
scale). A normalized generator polynomial satisfies `Σa_i² ≤ S²`, so
Q8.8's representable amplitudes above `1.0` wasted 6 bits of `int16`
headroom; Q1.14 gives 64× finer weak-coupling resolution for free.
Kick cosines `c14, s14` come from a Q1.14 sine table (period
`1608·64 = 102912` = 2π in Q14 units); the `ang` encoding is unchanged
(`th14 = ang·102912/256`).

* **Truncate, never round:** `rnds8` (`sshift64(v ± 128, 8)`,
  round-half-away) is replaced by pure `sshift` truncate-toward-zero.
  Round-half-away can land 1 LSB *above* the exact scaled amplitude;
  truncation cannot.
* **Coin guard:** require `c14² + s14² ≤ 16384²` per kick; the table's
  ±1 LSB interpolation error is absorbed by deflating `c14` toward zero
  whenever the sum exceeds the bound. Never upscale.
* **Merge in exact precision — Parseval, not termwise (corrects a
  spec-level bug):** termwise `a1² + ga² ≤ a0²` proves contraction only
  when no two source terms collide on the same `(blk, word)`. When
  `lo`/`hi` feeds overlap, truncating each product *before* summing
  injects a cross-term error that can overshoot — e.g. `a = 256` on
  `(lo, P)` and `c = 255` on `(hi, PX_e)` under `c = 255, s = 22` (in
  Q8.8 units: `a²+c² = 130561`) truncates each product separately to
  `(255−21)² + (254+22)² = 130932` — `+371` norm² minted. So: `Dst`
  entries accumulate **unshifted
  i64 numerators** `a0·c14` and `±a0·s14`; duplicate `(blk, word)`
  merges sum in full precision; `sshift(·, 14)` applies **once per
  merged `Dst` term** before pruning. Parseval then guarantees
  `Δ‖q‖² ≤ 0` unconditionally for every polynomial and every
  interference pattern.
* **Frobenius non-increase (testable invariant):** per kick,
  `Σa_i'² ≤ Σa_i²`. Evicted norm² banks **unshifted `amp²`** to
  `ev87` — moore26's `(amp²)>>8` is blind to any term with
  `|amp| ≤ 15` (`225>>8 == 0`), which is exactly where capacity
  pressure lands (`s^k` tails, `amp ~ 2–10`); `rho=8` mode-2 rows
  evicted dozens of terms while `ev87` read `0`. Under Q1.14,
  `16384² ≈ 2.7×10⁸` so a `u64` counter holds `>6×10¹⁰` full-norm
  evictions — zero sub-LSB blindness. Readers normalize by
  `norm2_0` computed in the same unshifted units.
* **`ev87` stays pure entropy:** evicted norm² books monotonically to
  `qEvents[87]` and is **never** minted into heat/`Etot` — descriptor
  norm is not lattice energy; the `resid == 0` energy ledger stays
  strictly segregated (moore26 already enforces this; it is load-bearing).

## 5. Eviction order & the Zeno guard

Per kick, in order:

1. **Read-only unpack** — the kick sees only pre-kick amplitudes
   (in-place merging was the `vacdc FA=408` anomaly).
2. **Merge-before-prune** — same `(blk, word)` terms sum first in
   full precision (unshifted `i64` numerators), then
   `sshift(·, 14)` once per merged `Dst` term (§4).
3. **Pauli-weight cap `W`** — terms whose non-`I` bath-tag count exceeds
   `W` (default 8 = half the dict) bank to `ev87` **before** capacity
   pruning. Weight-bounded truncation keeps the record's large terms and
   prunes the scrambling tail first — this is new; moore26 prunes by
   amplitude only.
4. **Top-`|amp|` capacity prune** to `NSLOTS`, evicted norm² to `ev87`.
5. **Wipe-on-vacancy** — `mass == 0` zeroes record *and* `oddFrame`
   (`DESC_WIPE`, retained).

**Zeno guard (`δ/Δt` floor) — resolution, not remainder banks:** an
earlier draft banked `a0·s8 mod 256` into per-axis `rem[ax]` carries —
rejected on two grounds: a `+1` carry can push a coin-guarded pair over
`a0²` (minting norm², breaking `Δ‖q‖² ≤ 0`), and pooling remainders
across unrelated `(blk, word)` entries and bath tags breaks linearity
and risks DFS leakage. The actual fix is free: **Q1.14 resolution**.
`ga` truncates to zero only when `|a0·s14| < 16384`; for a unit-norm
term (`a0 = 16384`) any `s14 ≥ 1` still emits — the weak-coupling
freeze moves ~64× deeper than Q8.8, to `s14·a0 < S` (`θ ≲ 10⁻⁴` per
term). Below that floor, coupling is handled by a documented
**stochastic kick rate** — a rare `s14`-scaled kick at the correct
expected rate — never by carry minting.

## 6. The outcome-label invariant (the commit razor)

* A descriptor microstate is **definite integer data** — but carries
  **no local scalar `±1` outcome-label** while its wings are causally
  separated. Reading a `±1` off a wing's registers before records meet
  is what Bell's factorization `A(x,λ,μ) = ±1` requires — the engine
  must never produce it there.
* **Commit happens only inside shared-vertex contraction**
  (`desc_contract` / the herald site) — trivially safe, since Bell's
  bound needs spacelike-separated wings to bite.
* Local saturation-commit or diagonalization at a separated wing is
  available **only behind a planted-fault flag** — it creates definite
  eigenvalues on both sides and forces `S ≤ 2` by construction
  (verification arm (c) below).
* *v5.4 pair:* `weyl` measures the same razor from the payment side —
  a `WALL_DET` click settles a one-way fact only when a locally
  solvent thermal wallet pays: `def = 0` leaves `S = 2.828`
  untouched, partial funding gives partial collapse (W28), and on
  the calibrated Creutz bath the detector's firing rate crosses
  ~50% (`0.523` vs `0.500`) at the Landauer threshold
  `E_res = T·ln2` (W36b). Commit razor + paid receipt: the record
  stays relational until a local transaction can afford to make it
  classical.

## 7. Verification matrix

| Arm | Assertion | Method |
|---|---|---|
| **(a) Algebra & tag cert** | `Δ‖q‖² ≤ 0` bit-exact per kick; `desc-swap` recovers `S_cond → 2.828` | random-kick fuzz on packed records + swap harness with 16-bit tags (no `2.69–2.74` collision sag) |
| **(b) Decoherence-vs-CHSH cliff** | `S(t, ρ)` falls `2.828 → 2.000` | sweep bath coupling × separation time; the `ev87` accumulation where `S` crosses `2` is the engine's Rovelli/Di-Biagio "stable facts" classicalization threshold |
| **(c) Planted-fault razor** | `S ≤ 2.000` strictly | enable separated-wing local commit/diagonalization flag — asserts the outcome-label invariant is the load-bearing difference, not the corridor |

Arm (b) is the falsifiable core of *finite capacity = decoherence*;
arm (c) is the razor arm — it demonstrates the bound bites *because of*
the invariant, and would catch a future regression that smuggles scalar
outcomes back in.

**Certification record** (`src/desc_clean.[ch]` +
`src/test_desc_clean.c`, `gcc -O2 -Wall desc_clean.c
test_desc_clean.c -o dct -lm && ./dct --arm=all` — moore26 stays
frozen at `c3344a6`; data `results/desc-clean-all.json`):

- **Arm (a)**: `10,000` random kicks / `84` records (dict-full,
  colliding-word, GC-reuse) — `Δ‖q‖² ≤ 0` bit-exact on every kick.
  `64` minted pairs, `0` unintended tag collisions,
  `contract = −12` on all.
- **Arm (b)**: fresh slab tracks `√2(1+cos^N θ14)` (mode 1) and
  `2√2·cos^{2N}(θ14)` (mode 2) to `≤ 0.0004`; exact-`U†` eraser
  `S_rev < 2` windows `(1,16): N = 12→15`, `(2,8): N = 8→10`,
  `(2,16): N = 2→4` — same windows as the moore26 baseline with
  stronger mode-2 revival (`1.988` vs `1.679` at `(2,16), N = 4`).
  `ev87` banks true unshifted norm²; with `fF = evF/‖q0_active‖²`
  every eraser row lands on the parameter-free projection law
  `S_rev = √2(2−fF)` (mode 1) / `2√2(1−fF)` (mode 2), residuals
  `≤ 0.05`; total `f = (evF+evR)/‖q0‖² ≤ 1` (max `0.9942`).
- **DFS refinement**: dark pairs `(0,0),(17,17),(0,17),(2,2)`
  hold `S = 2.8148` at `48` shared kicks (`ev87 = 0`,
  `termsB = 33` = the `2^(ρ+1)+1` ceiling); boundary pairs
  `(0,38)` sign-flip and `(0,8)` axis-mismatch decohere to
  `1.41` / `0.50` — see the §3 refinement note.
- **Arm (c)**: `S = 0.0000 ≤ 2.0000` strictly.
