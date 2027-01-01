# Cover Note — Substrate Campaign Preprints

Five preprints from the open-universe substrate campaign.
Papers I–II are frozen at the `m1-m5` tag (`54c9646`); Paper III
continues the same engine through `paper3-bravais`; Paper IV is
the Engine v3 kernel frozen at `v3.0.0` (`d34434b`); Paper V is
the Engine v4 (`weyl`) preprint (PDF snapshot frozen at `v5.2.1` /
`c3313f1`; live kernel extended to `v5.4` / `bf3c2e0`).

## How to read these papers

Each paper is a measurement record from one campaign on one
engine, and the style is deliberately compressed: every number is
a measured fraction over a stated trial count, every claim is
commit-anchored to a harness, and `resid = 0` means the
integer ledger sealed at every tick — no bookkeeping leaked.
Two words carry the papers' whole argument:

- **Authored** — a mechanism written into the code by hand.
- **Derived** — a mechanism the substrate produces from its own rules.

Each campaign sets out to answer the same-shaped question —
*which structures does the substrate generate on its own, and
which must be stipulated?* — and ends by redrawing that
boundary. When a result looks too clean, check the failure-mode
sections: the campaign keeps a catalog of the times plausible
numbers came out for the wrong reason
(`docs/engineering-patterns.md` in the code repo).

## Papers

### Paper I — The Lattice Ledger (`paper1-moore26.pdf`, 15pp)

*Where it came from:* the planck/loom engine lineage — a long
series of headless harnesses on a 26-channel Moore/FCC packet
substrate (`moore26`). The open question was whether a strictly
local, integer-only cellular automaton — no floats, no global
state, registers updated by neighborhood rules alone — could
produce physical *law* rather than just pattern.

*What it looked for:* the floor and ceiling of a classical
per-site substrate. Below the line: a conservation ledger sealed
to `>99.9%` (`<0.1%` residual) with measured drain attribution,
an exact Carnot bound ($\eta = 1 - T_c/T_h$), Ohm's law on
committed conduits (`<0.5%`), Ampère force and Bennett Z-pinch
($F \propto I^2$, slope `2.00`), Faraday induction with a Lenz
sign, and stimulated optical coherence with `~20%` emergent
ensemble linewidth. At the wall: `NodeState[N]` caps spacelike
Bell/CHSH correlation at $S = 2.000$ (uniform fracture-remnant
orbit $S_{\max} = 1.842$; `0/6000` and `0/24336` conditioned
configurations pass the Bell dashboard), while a timelike bulk
phase wire through the 1-cell remnant collar reaches $S = 3.373$
with full no-signaling violation ($\Delta_{\rm NS} = 0.686$),
severed cleanly by a $3^3$ midpoint wipe; the declared `720°`
phase bit is masked off (`phase & 255`); and both the phase
clock and banked strain act as work-odometers rather than
Lorentz/elastic state variables. Closes both spectroscopy
observables (`vacspec-power`, `spectro-xsec`). *(Later
campaigns on `moore26` — wave optics, `desc[]` corridors,
coupled wave-packet steering, and `qMaxwell` — continued through
the engine's freeze at `c3344a6`.)*

### Paper II — The Second Sheet (`paper2-bravais.pdf`, 19pp)

*Where it came from:* Paper I's wall. If the ceiling was the
per-site register array itself, the fix wasn't more registers —
it was different contents: a group element. `bravais` replaces
the site state with a frame in the binary octahedral group $2O$
(then $O_h^D = 2O \times C_2$) with edge-parallel transport.

*What it looked for:* what the larger state algebra buys and
what it provably cannot. Spectral shells
$\{2,2,4\} \to 3\Gamma_6{+}2\Gamma_7{+}4\Gamma_8$, decay-minted
Bell pairs at $S_{\rm fix} = 2.8284$, a funded Maxwell-demon
cavity, contact exchange ($\sqrt{\mathrm{SWAP}}$), a heralded
entanglement swap, and M5 — dynamic $\mathbb{Z}_2$ gauge
backreaction where matter writes the geometry that steers it
(visons on FCC plaquettes, $\Delta E = (4-2v_b)E_v$). The
$S \le 2$ / $S = 2\sqrt{2}$ boundary lands at one coordinate:
joint-state factorizability.

### Paper III — The Measurement Floor (`paper3-measurement.pdf`, 10pp)

*Where it came from:* Paper II's leftover oracle. The
correlations were mechanically real, but the *readout* — the
stochastic roll, the collapse, the record — still lived in
authored code rather than in the field.

*What it looked for:* how much of quantum measurement survives
systematic de-authoring. Seven rungs, each removing one written
mechanism: vison $4\pi$ holonomy → Stern–Gerlach readout on
defect links → a *forced* coupling $\mu_{\rm eff} = |4-2v_b|E_v$
→ deterministic microstate Born statistics → record-in-field →
deferred conformance (the eraser) → a coherent $\mathbb{C}^8$
bond⊗link record with a $V = 1.00$ interference fringe (cert8).
It ends by stating the floor explicitly: the $\mathbb{C}^4$ pair
spinor, the von Neumann coupling form, and the apparatus hash
remain stipulated — everything between psi and the readout is
substrate.

### Paper IV — The Closed 36-Byte Loop (`paper4-closed-loop.pdf`, 11pp)

*Where it came from:* Paper III's floor. The pair-sector
`bondTab` stayed axiomatic by necessity — the measured $S \le 2$
wall — but the single-particle wave around it was still
floating-point speculation. `bravais3` rebuilds that wave in
strictly local `int16` arithmetic and asks how much relativistic
fermionic physics fits in 36 bytes per site.

*What it looked for:* the contents of the 36-byte `NodeState`.
A contractive `8 × int16` chiral bispinor (`trunc-to-0` +
`wave_heat`, `resid = 0` under adversarial `±HI` noise); a
Weyl-doubling census (`112 → 16 → 2` across three stencil arms)
selecting the bipartite cubic with a strict 1-link/tick cone;
emergent mass as medium ($m_{\rm eff} = (\pi/2)\rho_d$, gap-free)
and pointwise discrete $1/\gamma$ proper time (`|coh|` and
`ltRate` in lockstep, cycle average `0.9153` vs `0.9154`
predicted); a canonical 3-bit $\mathbb{Z}_2$ gauge store with
gauge-invariant Aharonov–Bohm quadrature rotation; and a sealed
two-way `W_QUANT = 2^{20}` wave↔matter↔gauge exchange — all
under one integer ledger, native/WASM bit-identical. The Bell
floor stays drawn: `bondTab` remains axiomatic, flagged rather
than hidden. *(Note on §7's forward pointer: Paper IV flagged
unseeded 3-way $\mathbb{Z}_2$ shared-past correlation as "Paper V
territory"; Paper V instead pursued `weyl`'s full field/gravity/
measurement unification, and disjoint 3-way emergence remains an
open roadmap item.)*

*Frozen at `v3.0.0` (`d34434b`, 11 certs; two post-tag
`desc_clean` descriptor certs added at `e279415`);* one-command
re-verification: `node script/verify-v3.mjs`; live companion at
`/belt3-demo`.

### Paper V — The 384-Byte Counterexample (`paper5-weyl.pdf`, 9pp)

*Where it came from:* the claim that relativistic field
dynamics, gauge structure, weak-field gravity, and quantum
measurement require infinitely divisible space and authored
force laws. `weyl` replaces `bravais3`'s binary $\mathbb{Z}_2$
defects and `moore26`'s written Lorentz kicks with continuous
integer link holonomy and a local rate-of-time field inside a
float-free 384-byte `NodeState`.

*What it looked for:* a constructive counterexample with zero
authored force laws and five retired belief hacks (deleting the
PPN $\gamma$ dial, fixed collapse angle, wave-bank energy
credit, detector fringe mask, and pinned static record table).
Both electromagnetism and weak-field gravity collapse onto a
$2 \times 2$ link-handshake mirror (symmetric/directional
cadence vs. symmetric/directional phase): bilateral endpoint
consent ($\alpha_{\rm src}\alpha_{\rm dst}$) forces
$c_{\rm EM} = \alpha^2$ and $\gamma_{\rm PPN} = 1$ with no dial
(Shapiro delay, inward lensing, Pound–Rebka redshift, WEP at
`0.087`), while directional cadence ($\pm\beta$) yields
charge-blind frame dragging ($G_\beta = 4G_{\rm GRAV}$). On the
quantum side, every instrument lives in the same `NodeState`
solvency ledger: collapse tracks bath-heat payment, Englert
complementarity ($V^2 + D^2 = 1.000$) sweeps purely by sensor
funding, and a delayed-choice quantum eraser recovers $\pm 1.000$
conditioned fringes unless the ancilla already spent bath heat.
Confronts cryogenic cavities, LHAASO, Cassini, Landauer
calorimetry, and LAGEOS/LARES directly — flagging screened
far-field gravity and the fixed stencil openly. Also certifies
chiral `SU(2)_L` + Higgs screening, Lorentz-invariant funded
Schwinger pair production (`W32`), and sealed momentum/detector
recoil (`W33`).

*PDF snapshot frozen at `v5.2.1` (`c3313f1`, `W0–W33`, 9 parity
legs, `hash9 = 436176258156850542`).* *Live engine status
(`v5.4` / `bf3c2e0`):* the repo kernel has since closed three
items flagged open in the `v5.2.1` PDF — funded pair
annihilation (`W34`, `conv = 1.000`), a charge-selected `~183°`
bound orbit with radiative burn (`W35`), and a Creutz
microcanonical thermal bath (`W36`, calibrating `T` within `~2%`,
crossing `~50%` firing at `E_res = T·ln2`, and retiring
`weyl_decoh_clock` via zero-dial thermal aging), expanding the
suite to 37 cert groups (`W0–W36`) and 11 parity legs
(`hash11 = 10352933377747824700`). One-command re-verification:
`node script/verify-weyl.mjs`; live companion at `/flux-demo`.

## Verification

- Papers I–II (frozen at `m1-m5` / `54c9646`): **7/7 gate certs**
  on a 5-column ledger, bit-identical native (`gcc`) and WASM
  (`emcc`).
- Paper III (`paper3-bravais`): **8/8 gate certs** native + WASM
  on a sealed 6-column ledger
  (`mass·8 + heat + drained + ke + gauge_E + internal`,
  `resid = 0` across every excitation, relaxation, conversion,
  and measurement event).
- Paper IV (`v3.0.0` / `d34434b`): **11/11 gate certs** native +
  WASM on the unified wave+thermo ledger (`resid_total = 0`,
  `mints = 0`; **13/13** post-`e279415` with `desc_clean`),
  gated by `node script/verify-v3.mjs` — plus the carrier arms,
  the `ε* = 0.2929` baseline dashboard, and numeric gates on the
  `dirac-*` spec harnesses.
- Paper V (`v5.2.1` / `c3313f1` PDF snapshot → `v5.4` / `bf3c2e0`
  live): **34 cert groups (`W0–W33`) + 9 parity legs** in the
  PDF snapshot, extended to **37 cert groups (`W0–W36`) + 11
  parity legs** in `v5.4` (`resid_total = 0`, `wave_mints = 0`,
  `gauss_err = 0`), gated end-to-end by
  `node script/verify-weyl.mjs`.
- `script/rellink/bravais-cert.mjs` — Engine v2 WASM parity
  harness; `script/rellink/bravais-gauge.mjs` — the M5
  phenomenology campaign; `script/rellink/zeeman-{sg,derived,
  measure,record,coherent}.mjs` + `holonomy.mjs` — the M6–M9
  measurement arc; `script/weyl/parity.mjs` — Engine v4
  native↔WASM parity harness.
- Every headline number traces to a committed harness in each
  paper's Appendix A manifest.

## Live instruments

- **Wilson's Flux · Engine v4** (`/flux-demo`) — the live `weyl`
  kernel: cyclotron arcs, Rutherford scattering, weak `SU(2)_L`,
  gravity wells & frame dragging, Schwinger pairs, pair
  annihilation, the `orbit` capture preset, and the funded
  delayed-choice quantum eraser.
- **Dirac's Belt · Engine v3** (`/belt3-demo`) — the `bravais3`
  kernel live: closed ledger loop, Aharonov–Bohm quadrature, and
  the discrete $1/\gamma$ rest-vs-moving clock pair.
- **Dirac's Belt** (`/belt-demo`) — Engine v2 in the browser,
  four instruments: *Turnstile* (demon cavity), *Belt* (Bell
  pair + seal wall), *Swap* (BSM herald), *Wake* (writer/surfer
  on the dynamic $\mathbb{Z}_2$ field + annealing gas).
- **Cartan's Cascade** (`/cascade-demo`) — the `moore26`
  substrate live.

## Provenance

Repo `B-2Me/open-universe`, tags `m1-m5` (`54c9646`),
`paper3-bravais`, `v3.0.0` (`d34434b`), `v5.2.1` (`c3313f1`,
Paper V PDF snapshot), and `v5.4` (`bf3c2e0`, live `weyl`
kernel).
Manuscript distribution: `B-2Me/open-universe-papers` (CC BY 4.0).
Build/test/export procedures in `AGENTS.md`; failure-mode catalog
in `docs/engineering-patterns.md`.
