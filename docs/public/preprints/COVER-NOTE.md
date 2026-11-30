# Cover Note — M1–M5 Preprints for External Review

Two matched preprints from the open-universe substrate campaign,
frozen at the `m1-m5` tag (`54c9646`).

## Papers

- **Paper I — The Lattice Ledger** (`paper1-moore26.pdf`, 15pp)
  `moore26`, a single-field cellular automaton (2-channel Moore/FCC
  substrate, integer-only ledgers): conservation ledger sealed to 0.5%
  with measured attribution, an exact Carnot bound, Ohm's law on
  committed conduits, Faraday induction with a Lenz sign, stimulated
  optical coherence, and structural `NodeState[N]` walls — space-like
  correlations lock at ~1.4 cells while a Bell pair reaches full
  no-signaling violation. Closes both spectroscopy observables
  (`vacspec-power`, `spectro-xsec` with `--noprobe` control).

- **Paper II — The Second Sheet** (`paper2-bravais.pdf`, 19pp)
  `bravais`, the group-valued frame generation: the $2O \to O_h^D$
  consolidation, spectral shells $\{2,2,4\} \to 3\Gamma_6{+}2\Gamma_7{+}4\Gamma_8$,
  a funded demon cavity, decay-minted Bell pairs at $S_{\rm fix}=2.8284$,
  contact exchange ($\sqrt{\mathrm{SWAP}}$), heralded entanglement swap,
  and M5 — dynamic $\mathbb{Z}_2$ gauge backreaction where matter
  writes the geometry that steers it (visons on FCC plaquettes,
  $\Delta E=(4-2v)E_v$).

## Verification

- `src/bravais.c` + `src/test_bravais.c`: **7/7 gate certs**,
  bit-identical native (`gcc`) and WASM (`emcc`) — sealed 5-column
  ledger `mass·8 + heat + drained + ke + gauge_E`, `resid = 0`
  across every excitation, relaxation, and conversion.
- `script/rellink/bravais-cert.mjs` — WASM parity harness;
  `script/rellink/bravais-gauge.mjs` — the M5 phenomenology campaign
  (Bell–gauge decoupling, one-rail wake, Glauber arrest floor).
- Every headline number traces to a committed harness in each paper's
  Appendix A manifest.

## Live instruments

- **Dirac's Belt** (`/belt-demo`) — Engine v2 in the browser, four
  instruments: *Turnstile* (demon cavity), *Belt* (Bell pair + seal
  wall), *Swap* (BSM herald), *Wake* (writer/surfer on the dynamic
  $\mathbb{Z}_2$ field + annealing gas).
- **Cartan's Cascade** (`/cascade-demo`) — the moore26 substrate live.

## Provenance

Repo `B-2Me/open-universe`, tag `m1-m5`. Build/test/export
procedures in `AGENTS.md`; failure-mode catalog in
`docs/engineering-patterns.md`.

---

## Addendum — Paper III (post-freeze)

- **Paper III — The Measurement Floor** (`paper3-measurement.pdf`,
  ~11pp) — the M6–M9 measurement-decomposition arc, continuing
  `bravais` past the `m1-m5` freeze: the 4π vison holonomy,
  Stern–Gerlach readout on defect links, the forced
  $\mu_{\rm eff}=|4-2v_b|E_v$ coupling, a deterministic
  microstate-hash Born rule, record-in-field + deferred conformance
  (quantum eraser), and the coherent $\mathbb{C}^8$ bond⊗link
  record with a full-visibility interference fringe. What remains
  stipulated: the $\mathbb{C}^4$ pair spinor, the von Neumann
  coupling form, and the apparatus hash.
- Verification bar raised to **8/8 gate certs** native + WASM
  (cert8 = the coherent record) on a sealed **6-column** ledger
  (`mass·8 + heat + drained + ke + gauge_E + internal`).
  Harnesses: `script/rellink/zeeman-{sg,derived,measure,record,
  coherent}.mjs` + `holonomy.mjs`; gate:
  `src/test_bravais.c` / `script/rellink/bravais-cert.mjs`.
- Source + live text: `docs/bravais-paper3.md`
  (narrative record: `docs/bravais-findings.md`).
