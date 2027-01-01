---
title: "W37 — Local Z₂ Link Parity & Two-Body Exchange Statistics (spec)"
---

# W37 (`Stage 1`) C Implementation Spec — Local Z2 Link Parity & Two-Body Exchange Statistics (`M16` / `v5.5`)

> **Status: SHIPPED** — `43170f0` / `967ed74` (v5.5). As built, `weyl.c` accrues the raw crossed-link holonomy `z2_port_get` into `WDC_Z2[i]` in `desc_hop_phase` Sub-pass A while keeping the lower-port XOR strictly inside `z2_hop_parity`; `weyl_desc_z2` is exported to WASM for harness reads; `weyl_z2_hop_parity` stays native-only.

Targets **Open Frontier #3 (Multi-body fermionic exchange / Spin–Statistics)**, Stage 1: proving that bosonic bunching (Hong–Ou–Mandel), fermionic anti-bunching (Pauli exclusion), spin-singlet bunching, Z2 statistical transmutation, and zero-dial thermal erasure of exchange statistics all emerge from a strictly local **Z2 link-parity field** plus existing `desc_clean` bookkeeping — with **zero** authored `if (fermion) P_bunch = 0` shortcuts, zero floating-point math, and `NodeState` kept frozen at **`384 B`**.

---

## 1. Architectural Guardrails

- **`NodeState` stays frozen at `384 B`:** All new state lives in scratch/side-table arrays alongside `T0A`, `JW`, and `WDC[]`.
- **Zero regression on legs 1–11:** Every new code path is gated on `EXCH_ON != 0` (default `0`). When `EXCH_ON == 0`, `weyl_tick()` executes bit-for-bit identically to `v5.4` (`bf3c2e0`), leaving parity legs `hash1`–`hash11` untouched.
- **Exact ledger & chunk invariants:** `resid_total == 0`, `wave_mints == 0`, `gauss_err == 0`, `divB == 0`, and `CHUNK_ON = 0/1` bit-identical on every arm.
- **No tautologies (Pattern 2):** The exchange sign is **never** branched off a particle label at collision time; it is measured directly by evaluating the local `Z2L` hop-operator commutator `(i then j)` vs. `(j then i)` at the meeting vertex/link.

---

## 2. Data Layout (`src/weyl.c` Scratch & `WDC` Side-Table)

Add one canonical 1-byte-per-site link plane (allocated in `weyl_init`, cleared in `weyl_clear`, freed in `weyl_free`) and extend the existing 16-slot `WDC` side-table:

```c
/* Canonical Z2 link-parity plane: bits 0..2 = outbound +x, +y, +z links.
 * One canonical bit per undirected link (mirrors bravais3 defect store);
 * endpoint desync is impossible by construction. */
static uint8_t *Z2L = NULL;

/* WDC[16] exchange-statistics side-table columns (all zeroed on init/clear) */
static int8_t   WDC_STAT[16];      /* 0 = legacy/classical, +1 = boson, -1 = fermion */
static uint8_t  WDC_Z2[16];        /* accrued Z2 holonomy parity bit (0 or 1) */
static int32_t  WDC_EX_BUNCH[16];  /* published P_bunch in DC_Q14 (0..16384) */
static int32_t  WDC_EX_ANTI[16];   /* published P_anti  in DC_Q14 (0..16384) */
static uint8_t  WDC_EX_DONE[16];   /* one-shot collision latch */
static int8_t   WDC_HOP_A[16];     /* this tick's hop axis (0..2, or -1 if stalled) */
static int8_t   WDC_HOP_D[16];     /* this tick's hop dir (+1 or -1) */

/* Globals & counters */
static int      EXCH_ON = 0;       /* runtime dial (default 0) */
static uint64_t EXCH_EVENTS = 0;   /* completed two-body exchange collisions */
static uint64_t EXCH_Z2_FLIPS = 0; /* canonical Z2L link toggles */
```

**`node_live()` / chunk seal:** In `node_live(int s)`, add `|| (EXCH_ON && Z2L[s])` so a painted Z2 vison link or live fermion parity wake is never wiped by `rescan_live()` (Pattern 8 / phantom-resurrection seal).

---

## 3. The Local Z2 Link-Parity Algebra (Ball / Verstraete–Cirac Rule)

Each site `v` has 6 incident links with fixed canonical port order `p ∈ {0,1,2,3,4,5}` corresponding to `+x, -x, +y, -y, +z, -z`.

```c
static inline uint8_t z2_port_get(int s, int port) {
  int a = port >> 1;
  int base = (port & 1) ? nbr_m(s, a) : s; /* odd port = inbound from s - e_a */
  return (Z2L[base] >> a) & 1u;
}

static inline void z2_link_flip(int s_from, int a, int dir) {
  int base = (dir > 0) ? s_from : nbr_m(s_from, a);
  Z2L[base] ^= (uint8_t)(1u << a);
  EXCH_Z2_FLIPS++;
}

/* XOR of Z2L bits on all incident links at vertex v with strictly lower port index */
static inline uint8_t z2_lower_xor(int v, int port) {
  uint8_t acc = 0;
  for (int q = 0; q < port; q++) acc ^= z2_port_get(v, q);
  return acc;
}

/* Oriented hop parity bit for step s_from -> s_to along axis a, dir in {-1,+1}.
 * Includes (dir < 0 ? z_e : 0) so head-on swaps on a single link also anticommute
 * (Pauli X_e for +dir vs Z_e X_e for -dir). */
static inline uint8_t z2_hop_parity(int s_from, int s_to, int a, int dir) {
  int pu = (a << 1) | (dir < 0 ? 1 : 0);
  int pv = pu ^ 1;
  uint8_t p = z2_lower_xor(s_from, pu) ^ z2_lower_xor(s_to, pv);
  if (dir < 0) p ^= z2_port_get(s_from, pu);
  return p & 1u;
}
```

### Algebraic properties (all strictly local, O(1) per hop)

| Configuration | `(hop_i, hop_j)` vs `(hop_j, hop_i)` parity diff | Physical consequence |
|---|---|---|
| **Disjoint hops** (no shared vertex) | `0` (`+1`) | Exact spacelike commutation / locality |
| **Two fermion hops sharing vertex `v`** (`p_i != p_j`) | `1` (`-1`) | Exact local anticommutation at a splitter vertex |
| **Head-on fermion swap on one link `e`** (`+a` vs `-a`) | `1` (`-1`) | Exact anticommutation on odd-separation collisions |
| **Two boson hops** (`WDC_STAT == +1`, no `Z2L` flip) | `0` (`+1`) | Symmetric exchange (Hong–Ou–Mandel bunching) |
| **Closed 4-link plaquette** (`+a,+b,-a,-b`) | `1` per lap, `0` per 2 laps | Exact 4π double-cover holonomy; `Z2L` restores on lap 2 |
| **Painted Z2 vison** (1 flipped link on `-dir` arm or enclosed plaquette) | shifts enclosed `z_hol` by `1` (π) | Statistical transmutation (bosons ↔ fermions) |

> **Implementation note on straight-rail visons:** Because `dir > 0` on axis `x` (`pu = 0, pv = 1`) does not read the crossed `+x` link directly (only `dir < 0` reads `z_e` directly, while transverse turns read it via `z2_lower_xor`), a single-link vison on a straight 1D `±x` rail must be painted on the `-x` arm (or enclosed inside a 2D plaquette ring where the vison is gauge-invariant). Verify `z2_hop_parity` exhaustively in `W37a` across all 6×6 port pairs and all 3 planes.

---

## 4. Two-Body Exchange & Splitter Readout (`desc_hop_phase`)

Inside `desc_hop_phase()` (Phase 2 of `weyl_tick()`, before `det_phase()`), split each tick into **three clean sub-passes** when `EXCH_ON != 0` so collision detection never depends on slot index `0..15`:

### Sub-pass A — Propose hops & accrue path holonomy
- Each active carrier `k` computes its causal `L∞ <= 1` hop (`WDC_PREV[k] = s_old`, `s_new`, `WDC_HOP_A[k]`, `WDC_HOP_D[k]`) from its species' `T0A` rail + `beta` (identical to M10 `W30`).
- Accrue Peierls phase into `WDC_PHASE[k]` (identical to M11 `W31`).
- Accrue `WDC_Z2[k] ^= z2_hop_parity(s_old, s_new, a, dir)` on the **pre-commit `Z2L` snapshot** (only while `!WDC_EX_DONE[k]` and `WDC_HOP_A[k] >= 0`).

### Sub-pass B — Detect first-contact collision & evaluate exact local commutator
Scan unordered pairs `(i < j)` where:
- both are active and `!WDC_EX_DONE[i] && !WDC_EX_DONE[j]`,
- `WDC_STAT[i] != 0 && WDC_STAT[i] == WDC_STAT[j]`,
- `WDC_AGE[i] >= 1 && WDC_AGE[j] >= 1`,
- `WDC_PREV[i] != WDC_PREV[j]` (prevents tick-0 co-location misfire),
- and they meet via **site coincidence** (`s_new[i] == s_new[j]`) or **head-on link swap** (`s_old[i] == s_new[j] && s_new[i] == s_old[j]`).

For each colliding pair `(i, j)`:

1. **Local `Z2L` commutator `eta_z2 ∈ {+1, -1}` (slot-order-independent):**
   - Temporarily evaluate `p_ij` = `z2_hop_parity` for `i`, apply `z2_link_flip` iff `WDC_STAT[i] == -1`, evaluate `z2_hop_parity` for `j`, then restore `Z2L`.
   - Temporarily evaluate `p_ji` = `z2_hop_parity` for `j`, apply `z2_link_flip` iff `WDC_STAT[j] == -1`, evaluate `z2_hop_parity` for `i`, then restore `Z2L`.
   - `uint8_t z_comm = (p_ij ^ p_ji) & 1u;` → `int32_t eta_z2 = z_comm ? -1 : +1;`
   - *(On a site coincidence where one carrier stalled at the vertex while the other arrived, fall back to comparing the two carriers' last committed arrival hops into that vertex so stationary-target scattering works identically.)*

2. **Spin exchange expectation `e_swap ∈ [-DC_Q14, +DC_Q14]` (`SWAP = (I + σ_i · σ_j) / 2`):**
   - Use `desc_clean`'s existing `dc_corr_blk` across all three Pauli blocks `{X, Y, Z}` (evaluates `⟨0 | q_b^(i) q_b^(j) | 0⟩` for both independent product states and entangled pairs):
     ```c
     int32_t cab = dc_corr_blk(&WDC[i], 0, &WDC[j], 0)
                 + dc_corr_blk(&WDC[i], 1, &WDC[j], 1)
                 + dc_corr_blk(&WDC[i], 2, &WDC[j], 2); /* [-3*DC_Q14, +DC_Q14] */
     int32_t e_swap = (DC_Q14 + cab) / 2;               /* [-DC_Q14,   +DC_Q14] */
     if (e_swap >  DC_Q14) e_swap =  DC_Q14;
     if (e_swap < -DC_Q14) e_swap = -DC_Q14;
     ```

3. **Path indistinguishability `v_path ∈ [0, DC_Q14]` (aged by `WALL_WP` and `THERM_DH`):**
   - Helper `dc_clean_amp_z(const DCRec *r)`: returns `|amp|` (`0..DC_Q14`) of the zero-bath-tag (all tags `< DC_BATH`) Z-block component of `WDC_PATH[k]`.
   - `int32_t v_path = (int32_t)(((int64_t)dc_clean_amp_z(&WDC_PATH[i]) * dc_clean_amp_z(&WDC_PATH[j])) / DC_Q14);`
   - Cold vacuum ⇒ `v_path = DC_Q14` (`1.000`). Warm `THERM_ON` bath or funded `WALL_WP` kicks rotate `WDC_PATH` onto bath tags ⇒ `v_path → 0`.

4. **Total phase & port readout:**
   - Combine Peierls phase difference `dphi = WDC_PHASE[i] - WDC_PHASE[j]` (EMCS-rescaled to `PHASE_P` index, identical to `W31`) with accrued Z2 holonomy `z_hol = (WDC_Z2[i] ^ WDC_Z2[j]) & 1u` (`+ PHASE_P / 2` if `z_hol == 1`), look up `c_phi = LUT_C[idx]` in `[-SWS, +SWS]`.
   - Exact integer two-body splitter probabilities (trunc-to-zero, zero floats):
     ```c
     int64_t term = (int64_t)eta_z2 * v_path * e_swap;      /* Q28 */
     term = (term / DC_Q14) * c_phi / SWS;                  /* Q14, trunc-to-0 */
     int32_t p_bunch = (DC_Q14 + (int32_t)term) / 2;
     int32_t p_anti  = DC_Q14 - p_bunch;
     ```
   - Publish `WDC_EX_BUNCH[i] = WDC_EX_BUNCH[j] = p_bunch`, `WDC_EX_ANTI[i] = WDC_EX_ANTI[j] = p_anti`, set `WDC_EX_DONE[i] = WDC_EX_DONE[j] = 1`, `EXCH_EVENTS++`.

### Sub-pass C — Commit `Z2L` link toggles & thermal path aging
- For every carrier `k` with `WDC_STAT[k] == -1` and `WDC_HOP_A[k] >= 0`, call `z2_link_flip(WDC_PREV[k], WDC_HOP_A[k], WDC_HOP_D[k])`.
- In `therm_phase` / `W36c` thermal aging: when `EXCH_ON && WDC_STAT[k] != 0`, apply the existing 4-corner `THERM_DH` kick to `WDC_PATH[k]` as well as `WDC[k]`, using `DESC_BATH_SH = 0` (zero authored aging dial).

---

## 5. Public C / WASM API Additions (`src/weyl.c` + `src/build.sh`)

```c
void     weyl_exch_on(int on);                          /* enable/disable M16 Z2 + exchange */
void     weyl_desc_stat(int slot, int stat);            /* set WDC_STAT[slot] in {-1, 0, +1} + init clean WDC_PATH */
void     weyl_z2_flip(int x, int y, int z, int a);      /* apparatus poke: paint a Z2 vison link */
int      weyl_z2_get(int x, int y, int z, int a);       /* read canonical Z2L bit */
int      weyl_desc_ex_bunch(int slot);                  /* returns WDC_EX_BUNCH[slot] (Q1.14) */
int      weyl_desc_ex_anti(int slot);                   /* returns WDC_EX_ANTI[slot]  (Q1.14) */
uint64_t weyl_exch_events(void);                        /* total exchange collisions */
uint64_t weyl_exch_z2_flips(void);                      /* total canonical Z2L toggles */
```

- Add `case 27: return EXCH_ON;` to `weyl_em_get()`.
- Export all 8 symbols in `src/build.sh` (`EXPORTED_FUNCTIONS` for `flux.js`).

---

## 6. Certification Matrix (`W37a`–`W37e` in `src/test_weyl.c`) & Parity Leg 12

| Cert | Setup & Arms | Hard Pass Gates |
|---|---|---|
| **W37a** | **Local Z2 link algebra & coboundary:** exhaustive port-pair scan (all 6×6 pairs at a vertex), disjoint-link pair, head-on link pair, 6-link site coboundary, and 1-lap vs. 2-lap square plaquette on all 3 planes (`xy, xz, yz`) | Disjoint diff `== 0`; shared-vertex (`p1 != p2`) diff `== 1` (30/30); head-on diff `== 1` (3/3); coboundary `ΔW_□ == 0` on all 12 adjacent plaquettes; 1-lap parity `== 1`, 2-lap parity `== 0` with `Z2L` restored to `0` |
| **W37b** | **HOM bunching vs. Pauli anti-bunching (even AND odd separation):** two counter-propagating aligned-spin (`\|↑↑⟩`) carriers (`sp0` `+x`, `sp1` `-x`, `kx = ±π/8`) on `32³`, cold vacuum, run at BOTH even sep (`dx = 8`, site coincidence) and odd sep (`dx = 9`, head-on link swap) | **Bosons (`stat = +1`):** `P_bunch >= 0.99`, `P_anti <= 0.01` on BOTH even & odd sep. **Fermions (`stat = -1`):** `P_bunch <= 0.01`, `P_anti >= 0.99` on BOTH even & odd sep. `EXCH_EVENTS == 1`, `resid_total == 0`, `wave_mints == 0`, `gauss_err == 0` |
| **W37c** | **Spin-statistics discrimination (non-tautological `desc_clean` check):** four fermion (`stat = -1`) spin preparations on the same splitter geometry: (1) aligned `\|↑↑⟩`, (2) orthogonal `\|↑↓⟩`, (3) 90° `\|+⟩\|↑⟩`, (4) entangled spin-singlet `\|Ψ⁻⟩` | (1) `P_anti >= 0.99` (Pauli exclusion); (2) `\|P_bunch - 0.50\| <= 0.02` (spin-distinguishable classical 50/50); (3) `\|P_anti - 0.75\| <= 0.03` (partial overlap); (4) **`P_bunch >= 0.99`** (spin-singlet fermions bunch like bosons!). Exact `resid_total == 0` all arms |
| **W37d** | **Topological statistical transmutation (Z2 vison & U(1) π flux):** paint a single `weyl_z2_flip` link on arm 1 (`-x` rail, or enclosed inside a 2D ring), and separately paint a `Φ = π` `U(1)` Peierls ring, then re-run W37b | Both Z2 vison and U(1) π flux invert statistics cleanly: aligned fermions switch `P_anti: 1.00 -> 0.00` (`P_bunch >= 0.99`), bosons switch `P_bunch: 1.00 -> 0.00` (`P_anti >= 0.99`) |
| **W37e** | **Thermal & funded-sensor erasure + `CHUNK_ON` parity:** (1) place a `WALL_WP` sensor on arm 1 swept `cold -> self-funded -> partial -> full bath`; (2) run aligned fermions through the equilibrated `THERM_ON` Creutz bath (`heat = 300`, `DESC_BATH_SH = 0`) vs. cold control; (3) compare `CHUNK_ON = 0` vs `CHUNK_ON = 1` | (1) Cold & self-funded (`def = 0`) keep `P_anti >= 0.99`; partial drops smoothly; full bath erases to `\|P_anti - 0.50\| <= 0.05`. (2) `THERM_ON` warm bath drives `\|P_anti - 0.50\| <= 0.08` with zero decoherence dial (`DESC_BATH_SH = 0`), while cold holds `>= 0.99`. (3) `CHUNK_ON = 0/1` **0 state diffs** across `psi`, `E`, `Z2L`, and `WDC_EX_*` |

### Parity Leg 12 (`script/weyl/parity.c` + `parity.mjs`)
On the live accumulated state after Leg 11 (`THERM_ON = 0`, `EXCH_ON = 1`), attach one fermionic pair (`stat = -1`), paint one `weyl_z2_flip` link on the `-x` arm, evolve 12 ticks through collision, and hash `Z2L`, `WDC_Z2`, `WDC_EX_BUNCH`, `WDC_EX_ANTI`, `EXCH_EVENTS`, and `EXCH_Z2_FLIPS` into `hash12`. Gate `native == WASM` bit-exact in `script/verify-weyl.mjs` while verifying `hash1`–`hash11` remain unchanged.

---

## 7. Scope Boundary (Stage 1 vs. Stage 2)

- **What Stage 1 (`W37`) closes:** Local Z2 link-parity algebra (`Z2L`) with proven commutation/anticommutation and 4π holonomy; two-body bosonic bunching vs. fermionic anti-bunching driven by the live link commutator + SU(2) spin overlap; spin-singlet fermion bunching; Z2 vison statistical transmutation; and zero-dial thermal erasure of exchange statistics on the Creutz bath.
- **What stays Stage 2 (still open):** Coupling the `Z2L` link-parity field directly back into the **many-body Dirac wave evolution** (`wave_shift_f` / multi-species occupation) to build an N-body Fermi sea, atomic shell filling, and bulk degeneracy pressure (`P ∝ ρ^(5/3)`). Stage 1 builds and certifies the exact local Z2 link register that Stage 2 will ride on.
