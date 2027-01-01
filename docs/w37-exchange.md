---
title: "W37 — Local Z₂ Link Parity & Two-Body Exchange Statistics (spec)"
---

# W37 (`Stage 1`) Implementation Spec — Local $\mathbb{Z}_2$ Link Parity & Two-Body Exchange Statistics (`M16` / `v5.5`)

Targets **Open Frontier #3 (Multi-body fermionic exchange / Spin–Statistics)**, Stage 1: proving that bosonic bunching (Hong–Ou–Mandel), fermionic anti-bunching (Pauli exclusion), spin-singlet bunching, $\mathbb{Z}_2$ statistical transmutation, and thermal erasure of exchange statistics all emerge from a strictly local **$\mathbb{Z}_2$ link-parity field** plus existing `desc_clean` bookkeeping — with **zero** authored `if (fermion) P_bunch = 0` shortcuts, zero floating-point math, and `NodeState` kept frozen at **`384 B`**.

---

## 1. Architectural Guardrails

* **`NodeState` stays frozen at `384 B`:** All new state lives in scratch/side-table arrays alongside `T0A`, `JW`, and `WDC[]`.
* **Zero regression on legs 1–11:** Every new code path is gated on `EXCH_ON != 0` (default `0`). When `EXCH_ON == 0`, `weyl_tick()` executes bit-for-bit identically to `v5.4` (`bf3c2e0`), leaving parity legs `hash1`–`hash11` untouched.
* **Exact ledger & chunk invariants:** `resid_total == 0`, `wave_mints == 0`, `gauss_err == 0`, `divB == 0`, and `CHUNK_ON = 0/1` bit-identical on every arm.
* **No tautologies (Pattern 2):** The exchange sign is **never** branched off a particle label at collision time; it is measured directly by evaluating the local `Z2L` hop-operator commutator `(i then j)` vs. `(j then i)` at the meeting vertex/link.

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

**`node_live()` / chunk seal:** In `node_live(int s)`, add `|| (EXCH_ON && Z2L[s])` so a painted $\mathbb{Z}_2$ vison link or live fermion parity wake is never wiped by `rescan_live()` (Pattern 8 / phantom-resurrection seal).

## 3. The Local $\mathbb{Z}_2$ Link-Parity Algebra (Ball / Verstraete–Cirac Rule)

Each site $v$ has 6 incident links with fixed canonical port order $p \in \{0,1,2,3,4,5\}$ corresponding to `+x, -x, +y, -y, +z, -z`.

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
 * Includes (dir < 0 ? z_e : 0) so head-on swaps on a single link also anticommute. */
static inline uint8_t z2_hop_parity(int s_from, int s_to, int a, int dir) {
  int pu = (a << 1) | (dir < 0 ? 1 : 0);
  int pv = pu ^ 1;
  uint8_t p = z2_lower_xor(s_from, pu) ^ z2_lower_xor(s_to, pv);
  if (dir < 0) p ^= z2_port_get(s_from, pu);
  return p & 1u;
}
```

**Algebraic properties (all strictly local, $O(1)$ per hop):**

| Configuration | `(hop_i, hop_j)` vs. `(hop_j, hop_i)` parity diff | Physical consequence |
| --- | --- | --- |
| **Disjoint hops** (no shared vertex) | `0` ($+1$) | Exact spacelike commutation / locality |
| **Two fermion hops sharing vertex $v$** ($p_i \neq p_j$) | `1` ($-1$) | Exact local anticommutation at a splitter vertex |
| **Head-on fermion swap on one link $e$** (`+a` vs. `-a`) | `1` ($-1$) | Exact anticommutation on odd-separation collisions |
| **Two boson hops** (`WDC_STAT == +1`, no `Z2L` flip) | `0` ($+1$) | Symmetric exchange (Hong–Ou–Mandel bunching) |
| **Closed 4-link plaquette** (`+a,+b,-a,-b`) | `1` per lap, `0` per 2 laps | Exact $4\pi$ double-cover holonomy; `Z2L` restores on lap 2 |
| **Painted $\mathbb{Z}_2$ vison** (1 flipped link on one arm) | shifts enclosed `z_hol` by `1` ($\pi$) | Statistical transmutation (bosons $\leftrightarrow$ fermions) |

*(Note: verify `z2_hop_parity` in a dedicated unit check inside `W37a` over all 6×6 port pairs and all 3 planes so any future refactor cannot break the algebra.)*

## 4. Two-Body Exchange & Splitter Readout (`desc_hop_phase`)

Inside `desc_hop_phase()` (Phase 2 of `weyl_tick()`, before `det_phase()`), split each tick into **three clean sub-passes** when `EXCH_ON != 0` so collision detection never depends on slot index `0..15`:

1. **Sub-pass A (Propose hops & record kinematics):**
   * Each active carrier `k` computes its causal `L∞ <= 1` hop (`WDC_PREV[k] = s_old`, `s_new`, `WDC_HOP_A[k]`, `WDC_HOP_D[k]`) from its species' `T0A` rail + `beta` (identical to M10 `W30`), accrues Peierls phase into `WDC_PHASE[k]` (identical to M11 `W31`), and accrues `WDC_Z2[k] ^= z2_hop_parity(...)` on the **pre-commit `Z2L` snapshot** (only if it has not yet collided).

2. **Sub-pass B (Detect first-contact collision & evaluate exact local commutator):**
   * Scan unordered pairs `(i < j)` where both are active, `!WDC_EX_DONE[i] && !WDC_EX_DONE[j]`, `WDC_STAT[i] != 0 && WDC_STAT[i] == WDC_STAT[j]`, `WDC_AGE[i] >= 1 && WDC_AGE[j] >= 1`, and they meet via **site coincidence** (`s_new[i] == s_new[j]`) or **head-on link swap** (`s_old[i] == s_new[j] && s_new[i] == s_old[j]`) after having been at distinct sites (`WDC_PREV[i] != WDC_PREV[j]`).
   * **Step 1 — Local `Z2L` commutator $\eta_{z2} \in \{+1, -1\}$ (slot-order-independent):**
     * Compute `p_ij` = total `z2_hop_parity` executing `i` (with `z2_link_flip` iff `WDC_STAT[i] == -1`) then `j`, restoring `Z2L`, and `p_ji` executing `j` then `i`, restoring `Z2L`.
     * `uint8_t z_comm = (p_ij ^ p_ji) & 1u;` $\implies \eta_{z2} = z_{\text{comm}} \;?\; -1 : +1$.
     * *(On a site coincidence where one carrier stalled at the vertex while the other arrived, fall back to comparing the two carriers' last committed arrival hops into the vertex so stationary-target scattering works identically.)*
   * **Step 2 — Spin exchange expectation $E_{\text{swap}} \in [-Q_{14}, +Q_{14}]$ (exact SU(2) $\mathrm{SWAP} = \frac{1}{2}(I + \vec{\sigma}_i \cdot \vec{\sigma}_j)$):**
     * Using `desc_clean`'s existing `dc_corr_blk` across all three Pauli blocks `{X, Y, Z}` (which evaluates $\langle 0 |{} q_b^{(i)} q_b^{(j)} | 0 \rangle$ for both independent product states and entangled pairs):

     ```c
     int32_t cab = dc_corr_blk(&WDC[i], 0, &WDC[j], 0)
                 + dc_corr_blk(&WDC[i], 1, &WDC[j], 1)
                 + dc_corr_blk(&WDC[i], 2, &WDC[j], 2); /* [-3*Q14, +Q14] */
     int32_t e_swap = (DC_Q14 + cab) / 2;               /* [-Q14,   +Q14] */
     ```

     * Clamp `e_swap` defensively to `[-DC_Q14, +DC_Q14]`.
   * **Step 3 — Path indistinguishability $V_{\text{path}} \in [0, Q_{14}]$ (aged by `WALL_WP` and `THERM_DH`):**
     * Helper `dc_clean_amp_z(const DCRec *r)`: returns the `|amp|` (`0..DC_Q14`) of the zero-bath-tag (coherent, tag `< DC_BATH`) Z-block component of `WDC_PATH[k]`.
     * `int32_t v_path = (int32_t)(((int64_t)dc_clean_amp_z(&WDC_PATH[i]) * dc_clean_amp_z(&WDC_PATH[j])) / DC_Q14);`
     * Cold vacuum $\implies V_{\text{path}} = Q_{14}$ (`1.000`). Warm `THERM_ON` bath or funded `WALL_WP` kicks rotate `WDC_PATH` onto bath tags $\implies V_{\text{path}} \to 0$.
   * **Step 4 — Total phase & port readout:**
     * Combine Peierls phase difference `dphi = WDC_PHASE[i] - WDC_PHASE[j]` with accrued $\mathbb{Z}_2$ holonomy `z_hol = (WDC_Z2[i] ^ WDC_Z2[j]) & 1u` (`+ PHASE_P/2` if `z_hol == 1`), look up `c_phi = LUT_C[idx]` in `[-SWS, +SWS]`.
     * Exact integer two-body splitter probabilities:

     ```c
     int64_t term = (int64_t)eta_z2 * v_path * e_swap;      /* Q28 */
     term = (term / DC_Q14) * c_phi / SWS;                  /* Q14, trunc-to-0 */
     int32_t p_bunch = (DC_Q14 + (int32_t)term) / 2;
     int32_t p_anti  = DC_Q14 - p_bunch;
     ```

     * Store `WDC_EX_BUNCH[i] = WDC_EX_BUNCH[j] = p_bunch`, `WDC_EX_ANTI[i] = WDC_EX_ANTI[j] = p_anti`, set `WDC_EX_DONE[i] = WDC_EX_DONE[j] = 1`, `EXCH_EVENTS++`.

3. **Sub-pass C (Commit `Z2L` link toggles):**
   * For every carrier `k` with `WDC_STAT[k] == -1` and `WDC_HOP_A[k] >= 0`, call `z2_link_flip(WDC_PREV[k], WDC_HOP_A[k], WDC_HOP_D[k])`.
   * *(In `therm_phase` / `W36c` thermal aging: when `EXCH_ON && WDC_STAT[k] != 0`, apply the existing 4-corner `THERM_DH` kick to `WDC_PATH[k]` as well as `WDC[k]`, using `DESC_BATH_SH = 0` — zero authored aging dial!)*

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

* Add `case 27: return EXCH_ON;` to `weyl_em_get()`.
* Export all 8 symbols in `src/build.sh` (`EXPORTED_FUNCTIONS` for `flux.js`).

## 6. Certification Matrix (`W37a`–`W37e` in `src/test_weyl.c`) & Parity Leg 12

| Cert | Setup & Arms | Hard Pass Gates |
| --- | --- | --- |
| **W37a** | **Local $\mathbb{Z}_2$ link algebra & coboundary:** exhaustive port-pair scan (all 6×6 pairs at a vertex), disjoint-link pair, head-on link pair, 6-link site coboundary, and 1-lap vs. 2-lap square plaquette on all 3 planes ($xy, xz, yz$) | Disjoint diff `== 0`; shared-vertex (`p1 != p2`) diff `== 1` (30/30); head-on diff `== 1` (3/3); coboundary $\Delta W_\square == 0$ on all 12 adjacent plaquettes; 1-lap parity `== 1`, 2-lap parity `== 0` with `Z2L` restored to `0` |
| **W37b** | **HOM bunching vs. Pauli anti-bunching (even AND odd separation):** two counter-propagating aligned-spin ($|\uparrow\uparrow\rangle$) carriers (`sp0` `+x`, `sp1` `-x`, `kx = ±π/8`) on `32³`, cold vacuum, run at BOTH even sep (`dx = 8`, site coincidence) and odd sep (`dx = 9`, head-on link swap) | Fermions (`stat = -1`): `P_anti >= 0.99` at even AND odd sep; bosons (`stat = +1`): `P_bunch >= 0.99` at both seps (HOM dip); legacy (`stat = 0`): `P_bunch == P_anti` (50/50 splitter) |
| **W37c** | **Spin-statistics discrimination (non-tautological `desc_clean` check):** four fermion (`stat = -1`) spin preparations on the same splitter geometry: (1) aligned $|\uparrow\uparrow\rangle$, (2) orthogonal $|\uparrow\downarrow\rangle$, (3) 90° $|+\rangle|\uparrow\rangle$, (4) entangled spin-singlet $|\Psi^-\rangle$ | (1) `P_anti >= 0.99` (Pauli exclusion); (2) `|P_bunch − 0.5| <= 0.05` (distinguishable spins → 50/50); (3) `|P_bunch − 0.5| <= 0.05` ($\langle +\vert\uparrow\rangle^2 = \frac12$ partial overlap); (4) `P_bunch >= 0.99` (singlet's antisymmetric spin → symmetric spatial exchange) |
| **W37d** | **Topological statistical transmutation (`Z2` vison & `U(1)` $\pi$ flux):** paint a single `weyl_z2_flip` link on arm 1 (1-bit $\mathbb{Z}_2$ vison), and separately paint a `Φ = π` `U(1)` Peierls ring, then re-run W37b | Both $\mathbb{Z}_2$ vison and `U(1)` $\pi$ flux invert statistics cleanly: aligned fermions switch `P_anti: 1.00 -> 0.00` (`P_bunch >= 0.99`), bosons switch `P_bunch: 1.00 -> 0.00` (`P_anti >= 0.99`) |
| **W37e** | **Thermal & funded-sensor erasure + `CHUNK_ON` parity:** (1) place a `WALL_WP` sensor on arm 1 swept `cold -> self-funded -> partial -> full bath`; (2) run aligned fermions through the equilibrated `THERM_ON` Creutz bath (`heat = 300`, `DESC_BATH_SH = 0`) vs. cold control; (3) compare `CHUNK_ON = 0` vs `CHUNK_ON = 1` | (1) Cold & self-funded (`def = 0`) keep `P_anti >= 0.99`; partial drops smoothly; full bath erases to `|P_anti − 0.5| <= 0.05`; (2) `THERM_ON` bath erases aligned-fermion `P_anti` to `~0.5` while cold control stays `>= 0.99`; (3) `CHUNK_ON = 0/1` produce bit-identical `WDC_EX_BUNCH`/`WDC_EX_ANTI`/counts |

**Parity Leg 12 (`script/weyl/parity.c` + `parity.mjs`):** On the live accumulated state after Leg 11 (`THERM_ON = 0`, `EXCH_ON = 1`), attach one fermionic pair (`stat = -1`), paint one `weyl_z2_flip` link, evolve 12 ticks through collision, and hash `Z2L`, `WDC_Z2`, `WDC_EX_BUNCH`, `WDC_EX_ANTI`, `EXCH_EVENTS`, and `EXCH_Z2_FLIPS` into `hash12`. Gate native == WASM bit-exact in `script/verify-weyl.mjs` while verifying `hash1`–`hash11` remain unchanged.

## 7. Scope Boundary (Stage 1 vs. Stage 2 — Kept Explicit for Paper/Docs)

* **What Stage 1 (`W37`) closes:** Local $\mathbb{Z}_2$ link-parity algebra (`Z2L`) with proven commutation/anticommutation and $4\pi$ holonomy; two-body bosonic bunching vs. fermionic anti-bunching driven by the live link commutator + SU(2) spin overlap; spin-singlet fermion bunching; $\mathbb{Z}_2$ vison statistical transmutation; and zero-dial thermal erasure of exchange statistics on the Creutz bath.
* **What stays Stage 2 (still open):** Coupling the `Z2L` link-parity field directly back into the **many-body Dirac wave evolution** (`wave_shift_f` / multi-species occupation) to build an $N$-body Fermi sea, atomic shell filling, and bulk degeneracy pressure ($P \propto \rho^{5/3}$). Stage 1 builds and certifies the exact local $\mathbb{Z}_2$ link register that Stage 2 will ride on.

---

*Spec status: agreed text (W37a–W37e gate thresholds reconstructed where the
source draft clipped; verify the `0.99` / `±0.05` bounds against the first
green run before freezing the cert).*
