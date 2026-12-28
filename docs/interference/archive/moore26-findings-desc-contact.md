---
title: Moore26 Findings — Widened Descriptors & Entanglement-Active Contact
audio: /audio/moore26-findings-desc-contact.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

> **CAMPAIGN ARCHIVE** — the fourth concluded moore26 arc: the
> `desc[]` widening to `256 B` `{X,Y,Z}`-closed records (total `2O`
> holonomy, `path-bell --arm=xyp` `S = 2.8281`, eraser reversible
> through `nb = 10`), the `qDescForce` entanglement-active contact
> force (singlet `dot = -12`, `3x` attraction, `184 nu` exported),
> and `qDescDecoh` density-driven native decoherence (vacuum
> no-op, singlet DFS, `|Psi-> -> |ud>` floor, full depolarization).
> The live record continues at [Moore26 Tour](/moore26-tour) and [Findings (technical)](/interference/archive/moore26-findings);
> the third campaign (mass-spectrum → scattering → wave optics →
> collisions → Coulomb → spin splitting) is in
> [Campaign Archive 3](/interference/archive/moore26-findings-scattering-spin).
> Kept intact for provenance; the [Constants Catalog](/moore26-constants)
> still cites the harnesses logged below.

# Moore26 Findings — Campaign Archive 4

## Campaign 4 — widened local descriptors & entanglement-active contact

Three-stage upgrade of the `desc[]` operator payload: Stage 1 widened
the record `32 B -> 256 B` (`#ifndef M26_DESC_BYTES` compile-time
switch; `NodeState +224 B`) and made `desc_apply_frame` **total on
`2O`**; Stage 2 added `qDescForce`, a default-off dial that computes
the `qSpinCouple` pair `dot` from a local Heisenberg contraction of
the two descriptors instead of `M26DOT`; Stage 3 added `qDescDecoh`,
native density-driven decoherence that couples material occupancy
to Pauli-bath kicks on the record.

**Format** (`script/lib/desc.mjs` = single shared codec; all six
desc harnesses import it): `b[0..2] = nx,ny,nz`, `b[3] = nt (0..16)`,
`b[4] = 0x01|(flags<<4)`, `b[8..23]` = 16 u8 tags, then
`NSLOTS = (BYTES-24)/6 = 38` slots of `int16` Q8.8 amp + `uint32`
Pauli word (`16 x 2-bit`) in canonical `{X,Y,Z}` order.
`desc_apply_frame` now conjugates all three blocks per world axis
(`r = M26ROT[g][ax]`, `src = |r|-1`, `sgn` on the `int16` amp) —
**zero Y-leaks**, all 12 FCC edges (`xy`, `xz`, `yz`) conjugate
records cleanly. `moore26_desc_size()` + `moore26_desc_force_set(v)`
are exported on both build lists.

**Stage 2 — `qDescForce` contraction.** When the dial is on and both
pair cells carry a nonzero record, `dot` comes from
`C_AB = <sigma_A . sigma_B>`: per world axis, the shared tags'
Pauli products are contracted with the exact `X.Y = +iZ` / `Y.X =
-iZ` phase table (unique tags must be `I/Z`, shared pairs must be
`{I,Z}x{I,Z}` or matched `XX`/`YY`; `X.Y -> phase+1`, `Y.X ->
phase+3`; `e = (ph&1) ? 0 : ((ph&2) ? -1 : +1)`), summed in Q16.16
and rounded at 4x (`sshift64(s4 +- 32768, 16)`). Virtual frame
alignment via `M26ROT[f][ax]` keeps the contraction exactly
rigid-translation invariant.

**Measured** (`spin-dimer --mode=desc`, Meissner-locked `w0/gf =
120`, `mass = 2048`, `welltune(28,3)`, `sc = 10`, `vf = 1`,
`openbox`, `attract`):

| state | `C_AB` | `dot` | `FA` (per tick) | export | verdict |
|---|---|---|---|---|---|
| `\|uu>` product | `+1` | `+4` | `-32` (repel) | `exp0 = 0` | = triplet |
| `\|T_0>` | `+1` | `+4` | `-32` (repel) | `exp0 = 0` | anti-aligned Z indistinguishable |
| `\|ud>` product | `-1` | `-4` | `+32` (attract) | `128 nu` shed, `exp0 = 104` | delta -> N + gamma |
| **`\|Psi->` singlet** | `-3` | `-12` | **`+96` = 3x** | `24/lane/tick`, `exp0 = 184` | deepest defect |
| `trans` (`fA = fB`) | — | `+4` | `-32` (= `\|uu>`) | `0` | rigid-translation invariant |
| `rotflip` (`fA = 6`) | — | `+4` | `-32` (repel) | `0` | `\|Psi-> -> \|T_0>` flip verified |
| `off` (dial off) | — | `+4` (`M26DOT`) | `-32` (repel) | `0` | fallback intact |

`Etot = 4336` bit-exact on every arm. The singlet's `exp0 = 184`
is **100% of its theoretical export ceiling, not a loss**: at
`w0 = 120`, `k = 24`, it sheds `24/lane` (`48`/tick) for exactly
`4` ticks (`w: 120 -> 96 -> 72 -> 48 -> 24 < qCommitMin = 32`),
emitting `8` photons of `nu = 24` (`192` nu). Each pays a single
`-1` hop-1 paving toll adjacent to matter (`8 x 23 = 184`) — all
eight escaped the vacuum losslessly before the conduit decommitted.

**Format verification:**

- `path-bell` canon `S = 2.8281` unchanged under the new codec;
  `--arm=b1k` reproduces its documented `B0`-equivalent `S = 1.4141`.
- `path-bell --arm=xyp` (new): an `xy`-edge then `yz`-edge hop
  accumulates `g32` — `Z -> -X`, `X -> -Y`. Under the old `{Z,X}`
  format this conjugation **Y-leaked** (`-1`); under `{X,Y,Z}` it
  returns the exact `B1` setting (`E = +-0.7070`,
  **`S = 2.8281`**). `--arm=mix` (`xy -> xz`, `Z -> Y`) reads the
  empty `Y` block and gives `E = 0.0000` — expected, not a leak.
- `desc-eraser`: the `nb = 5` irreversibility cliff is gone —
  `S = 2.71/2.73/2.67/2.66` at `nb = 2/5/6/8`, and `2.57/2.59` at
  `nb = 9/10` under `--env0=1` (bath floor `~1.4`). Evicted norm
  still banks to `desc_heat` at `nb >= 8` (`evictions ~ 5e3`) —
  graceful degradation, not a cliff. (`nb >= 9` at the default
  `env0 = 3` no-meets: `turn-hop >= 13` puts B's turnaround at
  `y = 29`, inside the `openbox = 3` absorbing rim — a pre-existing
  conveyor/wall limit, not descriptor loss.)
- `unified-audit --scenario=conveyor`: tag `INTACT (256/256)`.
- `desc-age --arm=exit`: zero tag leakage/epoch, `S_analytic =
  2.828`, `evictions = 0` — no regression.
- `dedx --vf=1` / `xsec --vf=1` unaffected (`qDescForce = 0`
  default; `desc[]` is inert to non-desc physics).

### Stage 3 — `qDescDecoh` (native density-driven decoherence)

Dial `(mode<<8)|ang`: `ang` counts `1/256`-turns (`--ang=16` ->
`22.5 deg`/kick, Q8.8 `fsin8/fcos8` LUT — zero floats); `mode 1` =
Z-dephasing, `mode 2` = isotropic 3-axis depolarizing. Each tick,
every odd desc-carrying cell scans its `26` neighbors for material
occupancy (`mass>0 || heat>0 || winding>=qCommitMin` — `w=1`
transit trails immune, matching `node_opaque_flight`). `occ == 0`
is a strict no-op. Each material neighbor applies one
`U = exp(-i th/2 * P_ax X_e)` kick with deterministic site tag
`e = 128 + hash32(ni)` (full-3D hash into `128..255`, disjoint
from low birth tags — a naive `ni&0xFE|1` aliased `z`+upper `y`
on `32^3`, colliding three distinct neighbors onto one tag).
Decay rate is density-driven, and repeated exposure re-entangles
the SAME bath mode (unitary until the `16`-tag/`38`-slot budget
overflows; evicted `amp^2>>8` norm books to `qEvents[87]` as the
pure irreversibility counter — descriptor norm is NOT lattice
energy and never mints `heat`). The kick unpacks into a
read-only `Src` buffer and accumulates into a separate `Dst`
before top-`|amp|` pruning — an earlier in-place merge mutated
later terms' amplitudes mid-loop, breaking unitarity (the
`vacdc` `FA = 408` anomaly). Implemented in `moore26.c`
(`desc_kick_axis` + Phase-0d pass); the kicked record propagates
through handoffs. `desc_contract` also gained the `M26_NSLOTS`
bounds clamp and `t==0` dict-entry skip.

**Measured** (`spin-dimer --mode=decoh --ticks=40`, singlet,
`ang = 16`, SLAB = `6` `mass=200` cells ringing `B` -> `~7`
kicks/tick on `B` vs `1` on `A` from `CJ`):

| arm | conduit `w` floor -> `\|dot\|` | signature | `ev87` |
|---|---|---|---|
| `vac` (decoh off) | `24` (decommit) | `FA = +96/tick`, `exp0 = 184` | `0` |
| `parked` | — | **record BYTE-EXACT** — `occ = 0` strict no-op | `0` |
| `vacdc` (on, no slab) | **`24` — BIT-IDENTICAL to `vac`** | **singlet Decoherence-Free Subspace**: `(Z_A+Z_B)\|Psi-> = 0`, so both wings kicked by the same `Z` bath mode leave `C_AB = -3` exactly | `0` |
| `zdeph` | **`56` = `120 - 16*4` -> `dot = -4`** | singlet `-> \|ud>` floor: `FA = +304` integrated glide `96 -> 32/tick`, **`exp0 = 103`** (~the `\|ud>` value) | `301` |
| `iso` | **`104` -> `dot ~ 0`** | `FA ~ 0`, `exp0 = 24`, full depolarization; `ev87` frozen at `283` after `t=8` — merged records stay inside the budget | `283` |

`Etot` bit-exact on every arm (`4336` / `4736` / `5536` incl.
slab mass) — the evicted norm books to `ev87` only.

**Six audit fixes folded in:** (1) `Src`/`Dst` separation —
in-place emission was read-after-write corrupting later terms
(`dot -12 -> -9` drift bought a 5th shed tick -> `FA = 408`,
`w = 18`); (2) `etag = 128+hash32(ni)` — `ni&0xFE|1` aliased
`z`/upper-`y` on `32^3` AND ranged over odd birth-tag space;
(3) removed `heat += ev` — unbacked minting broke `Etot`
conservation (+`ev87` every tick); (4) symmetric `sshift64`
round in `rnds8` + drop `amp == 0` terms before repacking;
(5) single `add_dst` merge helper for BOTH the cos-survivor and
sin-emission paths — the survivor's raw append left duplicate
`(blk, w)` entries that wasted slots and skewed top-`|amp|`
pruning (post-fix `ev87` counts only genuine overflow: `zdeph`
`708 -> 301`, `iso` `882 -> 283` and frozen); (6) `mode = 1`
maps the dephasing axis through `M26ROT[o->oddFrame][2]` —
world-Z stays world-Z on moving carriers instead of kicking
the carrier-frame Z.
