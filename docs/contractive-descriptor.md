---
title: The Contractive Relational Descriptor — clean-room spec
---

# The Contractive Relational Descriptor — clean-room spec

**Status: DRAFT** — the specification for the descriptor register in
the clean-room engine (the `bravais3` fork line). Everything here is
written against the audited `moore26` implementation
(`src/moore26.c` `desc_kick_axis` / `desc_contract` / `qDescDecoh`),
keeping what proved correct and fixing what the campaign measured
against the wall.

## 1. What the record is

A **descriptor** is a contractive, integer-only, Deutsch–Hayden-style
local record riding a lattice cell. It is *data*: a sparse polynomial
over Pauli words on ancestor tags, kept in three Heisenberg-generator
blocks `{X, Y, Z}`. It is *not* a state vector, not a wavefunction,
and — per the outcome-label invariant in §6 — not a local scalar
outcome. The Bell-exit framing lives in
[Source §VII](/source) (the 't Hooft/Rovelli entries) and
[Quantum Floor §2](/paradox/quantum).

## 2. Byte layout & generator set

Record budget **256 B** (native default; `-DM26_DESC_BYTES=128` build
option preserved for tight grids):

| Field | Bytes | Content |
|---|---|---|
| header | 12 | `cnt[3]` block term counts, `nt` dict count, flags byte, `rem[3]` (3×i16 axis remainder banks, §5) |
| tag dict | 32 | ≤16 × u16 tag slots (§3) |
| terms | 210 | 35 × `{i16 amp Q8.8, u32 word}` — word = 16 positions × 2-bit Pauli `{I,X,Y,Z}` |
| spare | 2 | alignment pad |

**Generator alphabet: full `{I,X,Y,Z}`, 2 bits per tag — mandatory.**
The `{X,Z}`-restricted alphabet is rejected: the system blocks
`q_X/q_Y/q_Z` need all four letters on birth tags, and `desc_contract`'s
Heisenberg contraction closes over `X·Y = ±iZ` phases — its `O(slots²)`
inner loop is the `qDescForce` hot path and stays exactly as measured.
The +50% slot depth a narrower alphabet might buy is not worth losing
Pauli closure (or paying a four-index contraction kernel).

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

**Per-axis bath convention (locked):** bath tags hash `(ni, ax)` so an
isotropic 3-axis kick addresses **three independent bath modes**, not
one. A shared per-neighbor `etag` across axes lets `X_e·X_e = I`
re-cohere the same bath mode on successive kicks — that undercounts
depolarization; moore26's current `else` branch (one `etag` for all
three axes) is preserved behavior to fix, not to keep. Bath coupling is
strictly `X_e(0)` on every axis: `[q_b(t), X_e(0)] = 0` holds for all
`b`, so the `su(2)` update stays exact and `O(slots)` — no `Y_e/Z_e`
branches exist or are needed.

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

Amplitudes stay **Q8.8 int16**; kick cosines `c8, s8` stay Q8.8 via the
`fsin8/fcos8` table (period 1608 = 2π).

* **Truncate, never round:** `rnds8` (`sshift64(v ± 128, 8)`,
  round-half-away) is replaced by pure `sshift` truncate-toward-zero —
  `a1 = sshift64(a0·c8, 8)`, `ga = sshift64(a0·s8, 8)`. Round-half-away
  can land 1 LSB *above* the exact scaled amplitude; truncation cannot.
* **Coin guard:** require `c8² + s8² ≤ 256²` per kick; the table's ±1
  LSB interpolation error is absorbed by deflating `c8` toward zero
  whenever the sum exceeds the bound. Never upscale.
* **Frobenius non-increase (testable invariant):** per kick,
  `Σa_i'² ≤ Σa_i²`. Proof shape: `a1² + ga² ≤ a0²·(c8²+s8²)/65536 ≤ a0²`
  termwise; i16 merge saturation is contractive; every dropped term
  banks `amp²>>8` to `ev87`.
* **`ev87` stays pure entropy:** evicted norm² books monotonically to
  `qEvents[87]` and is **never** minted into heat/`Etot` — descriptor
  norm is not lattice energy; the `resid == 0` energy ledger stays
  strictly segregated (moore26 already enforces this; it is load-bearing).

## 5. Eviction order & the Zeno guard

Per kick, in order:

1. **Read-only unpack** — the kick sees only pre-kick amplitudes
   (in-place merging was the `vacdc FA=408` anomaly).
2. **Merge-before-prune** — same `(blk, word)` terms sum first,
   i16-saturating.
3. **Pauli-weight cap `W`** — terms whose non-`I` bath-tag count exceeds
   `W` (default 8 = half the dict) bank to `ev87` **before** capacity
   pruning. Weight-bounded truncation keeps the record's large terms and
   prunes the scrambling tail first — this is new; moore26 prunes by
   amplitude only.
4. **Top-`|amp|` capacity prune** to `NSLOTS`, evicted norm² to `ev87`.
5. **Wipe-on-vacancy** — `mass == 0` zeroes record *and* `oddFrame`
   (`DESC_WIPE`, retained).

**Zeno guard (`δ/Δt` floor):** truncation means `s8 < 256` gives
`ga = sshift(a0·s8, 8) = 0` for `a0 = 1` — weak bath coupling would
silently freeze decoherence. Fix: **per-axis sub-LSB remainder banks**
`rem[ax]` (i16, header bytes above). Each kick banks the truncation
remainder `a0·s8 mod 256` per axis; when `|rem[ax]| ≥ 256` the carry
emits into the emitted-term amplitude. Arbitrarily small `δ/Δt` still
decoheres at the correct expected rate — no silent floor, no minting.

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
