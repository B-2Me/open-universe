# Cover Note — Substrate Campaign Preprints

Three preprints from the open-universe substrate campaign.
Papers I–II are frozen at the `m1-m5` tag (`54c9646`); Paper III
continues the same engine through `paper3-bravais`.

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
series of headless harnesses on a 12-port FCC packet substrate.
The open question was whether a strictly local, integer-only
cellular automaton — no floats, no global state, registers
updated by neighborhood rules alone — could produce physical
*law* rather than just pattern.

*What it looked for:* the floor and ceiling of a classical
substrate. Below the line: a conservation ledger sealed to 0.5%
with measured attribution, an exact Carnot bound, Ohm's law on
committed conduits, Faraday induction with a Lenz sign,
stimulated optical coherence. At the wall: `NodeState[N]`
caps spacelike correlation at ~1.4 cells, while a Bell pair
still reaches the full no-signaling violation — the boundary is
representational, measured rather than argued. Closes both
spectroscopy observables (`vacspec-power`, `spectro-xsec`).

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
$S \le 2$ / $S = 2\sqrt2$ boundary lands at one coordinate:
joint-state factorizability.

### Paper III — The Measurement Floor (`paper3-measurement.pdf`, ~11pp)

*Where it came from:* Paper II's leftover oracle. The
correlations were mechanically real, but the *readout* — the
stochastic roll, the collapse, the record — still lived in
authored code rather than in the field.

*What it looked for:* how much of quantum measurement survives
systematic de-authoring. Seven rungs, each removing one written
mechanism: vison $4\pi$ holonomy → Stern–Gerlach readout on
defect links → a *forced* coupling $\mu_{\rm eff} =
|4-2v_b|E_v$ → deterministic microstate Born statistics →
record-in-field → deferred conformance (the eraser) → a
coherent $\mathbb{C}^8$ bond⊗link record with a $V = 1.00$
interference fringe (cert8). It ends by stating the floor
explicitly: the $\mathbb{C}^4$ pair spinor, the von Neumann
coupling form, and the apparatus hash remain stipulated —
everything between psi and the readout is substrate.

## Verification

- Papers I–II (frozen at `m1-m5`): **7/7 gate certs** on a
  5-column ledger, bit-identical native (`gcc`) and WASM (`emcc`).
- Paper III (`paper3-bravais`): **8/8 gate certs** native + WASM
  on a sealed 6-column ledger
  (`mass·8 + heat + drained + ke + gauge_E + internal`,
  `resid = 0` across every excitation, relaxation, conversion,
  and measurement event).
- `script/rellink/bravais-cert.mjs` — WASM parity harness;
  `script/rellink/bravais-gauge.mjs` — the M5 phenomenology
  campaign; `script/rellink/zeeman-{sg,derived,measure,record,
  coherent}.mjs` + `holonomy.mjs` — the M6–M9 measurement arc.
- Every headline number traces to a committed harness in each
  paper's Appendix A manifest.

## Live instruments

- **Dirac's Belt** (`/belt-demo`) — Engine v2 in the browser, four
  instruments: *Turnstile* (demon cavity), *Belt* (Bell pair + seal
  wall), *Swap* (BSM herald), *Wake* (writer/surfer on the dynamic
  $\mathbb{Z}_2$ field + annealing gas).
- **Cartan's Cascade** (`/cascade-demo`) — the moore26 substrate live.

## Provenance

Repo `B-2Me/open-universe`, tags `m1-m5` and `paper3-bravais`.
Manuscript distribution: `B-2Me/open-universe-papers` (CC BY 4.0).
Build/test/export procedures in `AGENTS.md`; failure-mode catalog
in `docs/engineering-patterns.md`.
