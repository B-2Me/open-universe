---
title: Build & Validation Environments
audio: /audio/reproduce.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# Build & Validation Environments

*Every number in the findings pages came out of a committed harness. This page is the recipe for reproducing any of them: build the engine once, then run the script that made the measurement. `weyl` (v5.5) is the live engine; `bravais3` and `moore26` are frozen records. The earlier engines' reproduction recipes (`meso3i`, `planck3`, `planck`) are archived at the bottom.*

## Reproducing the moore26 record

`src/moore26.c` runs in two environments: the browser instrument (Cartan's Cascade) and Node headless harnesses (`script/cascade/*.mjs` via `script/lib/m26.mjs`). Both call the same tick; the only difference is who drives it.

| Artifact | Consumed by |
|---|---|
| `docs/public/wasm/cascade/moore26.{js,wasm}` | Cartan's Cascade browser instrument + every `script/cascade/*.mjs` headless harness |
| `docs/public/wasm/cascade/moore26-mt.{js,wasm}` | browser OpenMP variant (emsdk ≥4.x only) |
| `moore26` with `-DM26_AUDIT` | the phase-delta audit counters (`moore26_audit`) |

Headless runs (no config files, no output files — each prints measurements to stdout):

```bash
node script/cascade/openbox.mjs     # closed/open-box mass-plateau calibration
node script/cascade/openbox5.mjs    # the shift=5 asymptote run
```

The audit variant (build `moore26` with `-DM26_AUDIT`) exposes `moore26_audit(phase)` — the per-phase ledger-delta counters that produced the sealed-ledger table in Findings.

---

## Reproducing the bravais3 (Engine v3) record

`src/bravais3.c` is frozen at `v3.0.0` (`d34434b`) for Paper IV. One command gates the whole record — 11 native certs at `v3.0.0` + 2 post-tag descriptor certs (`e279415`), native↔WASM bit-parity, and every measurement harness:

```bash
node script/verify-v3.mjs          # full archival run (~15 min)
node script/verify-v3.mjs --fast   # trimmed carrier arms for quick checks
```

Native certs run inside `gcc:13` Docker (no local gcc needed); the WASM gates load `docs/public/wasm/belt/bravais3.js` (built by `src/build.sh`, `bravais3_gitrev()` must report `d34434b`).

| Harness | What it measures |
|---|---|
| `test_bravais3.c` (native) | Certs 1–13 (1–11 at `v3.0.0`/`d34434b`; 12–13 post-tag at `e279415`): cubic 2O/Z2 geometry, int16 Dirac wave + `1/γ`, thermo/demon, Bell corridor/mint/swap, Z2 backreaction, `C^8` record, AB quadrature, closed-loop exchange, `desc_clean` contraction, descriptor collapse |
| `bravais3-parity.mjs` | Bit-identical native↔WASM telemetry on all certs |
| `bell-bravais3-carrier.mjs --arm=1..3` | Z2-defect carrier: free-flight legibility, full bath, sub-threshold vacuum |
| `bell-s1s2-baseline.mjs --eps=0.2929` | The `S = 4(1−ε)` measurement-dependence reference dashboard |
| `script/rellink/dirac-*.mjs` | Spec models — numeric-gated: `112/16/2` Weyl census, `1/γ` worst deviation `< 0.05`, `B = 10` clock floor, `m_eff = (π/2)ρ_d` linearity, `2μ` clock peak |

Watch one trap: `bravais3_wave_axis(a)` sets `AXC_FORCED` *persistently* — release with `wave_axis(-1)` after a forced tick or the ambient wave locks to that axis.

---

## Reproducing the weyl (Engine v4) record

`src/weyl.c` is tagged at `v5.5` (`967ed74`) for Paper V. One command gates the whole record — 38 native cert groups (`W0–W37`), 12-leg native↔WASM bit-parity, and provenance:

```bash
node script/verify-weyl.mjs               # full run (~35 min native)
node script/verify-weyl.mjs --no-native   # parity + gitrev only
```

Native certs run inside `gcc:13` Docker; the WASM gates load `docs/public/wasm/flux/flux.js` (`weyl_gitrev()` must report `967ed74`).

| Harness | What it measures |
|---|---|
| `test_weyl.c` (native) | Certs `W0–W37`: dual seal + chunk parity, link-phase cyclotron orbits, charge-signed `E` drift, `γ_PPN = 1` lensing, frame dragging, funded quantum eraser, Schwinger pair production, detector recoil, pair annihilation (`conv = 1.000`), bound orbit + radiative burn, microcanonical demon bath + Landauer-threshold detector, local ℤ₂ link parity + two-body exchange statistics (`W37`) |
| `script/weyl/parity.mjs` | Bit-identical native↔WASM telemetry on 12 legs (`hash12 = 18057296516656669512`) |
| `script/verify-weyl.mjs` | The full gate: native certs + numeric gates + parity + `weyl_gitrev` provenance |

One trap of its own: `weyl_det_cfg`/`weyl_setwall` state is *global statics* — a `det_cfg(0,0,0)` `WALL_DET` absorber rim is safe only on presets with no interior detectors (never `eraser`/`abports`).

---

## Prerequisites

| Need | What for |
|---|---|
| **Node 18+** | The headless harnesses (`script/cascade/*.mjs`, `script/rellink/*.mjs`, `script/meso/*.mjs`, `script/planck3/*.mjs`). They use only `node:` builtins: no `npm install` required to run an experiment. |
| **Docker** | The pinned WASM toolchain (`emscripten/emsdk:3.1.61`) and native C builds (`gcc:13`). The only way to build on Windows, where there is no local `emcc`/`gcc`. |
| **emsdk 3.1.61** *(optional)* | Same WASM build without Docker, if you have Emscripten installed natively. |
| **CUDA toolkit + NVIDIA GPU** *(optional)* | Only for the `smatrix` batch engine (planck3-era batch jobs). Not needed for any meso3i measurement. |

## Step 1: Build the WASM artifacts

The compiled engines are gitignored build outputs, produced by `src/build.sh`: always run it rather than invoking `emcc` by hand, because the export lists, `MODULARIZE`/`EXPORT_NAME` flags, and `-DGIT_REV` provenance stamps live in that script:

```bash
cd src
docker run --rm -v "$PWD/..:/src" -w /src/src emscripten/emsdk:3.1.61 bash build.sh
```

With a native emsdk instead: `npm run wasm:build`.

Outputs:

| Artifact | Engine | Consumed by |
|---|---|---|
| `docs/public/wasm/cascade/moore26.{js,wasm}` | `src/moore26.c` | Cartan's Cascade, `script/cascade/*.mjs` harnesses |
| `docs/public/wasm/cascade/moore26-mt.{js,wasm}` | `src/moore26.c` (OpenMP) | Cartan's Cascade multithreaded (emsdk ≥4.x) |
| `docs/public/wasm/belt/bravais.{js,wasm}` | `src/bravais.c` | Engine v2 harnesses, `script/rellink/` |
| `docs/public/wasm/belt/bravais3.{js,wasm}` | `src/bravais3.c` | Engine v3 harnesses, `script/verify-v3.mjs` gates |
| `docs/public/wasm/flux/flux.{js,wasm}` | `src/weyl.c` | Wilson's Flux, `script/verify-weyl.mjs` parity gates |
| `docs/public/wasm/ember/meso3i.{js,wasm}` | `src/meso3i.c` | Joule's Mill, Yarkovsky's Ember, **and every `script/meso/` harness** (archive) |
| `docs/public/wasm/loom/planck3.{js,wasm}` | `src/planck3.c` | Hopf's Loom, Hopfion Zoo, `script/planck3/*.mjs` planck3 harnesses |
| `docs/public/wasm/wake/planck{,-hex}.{js,wasm}` | `src/planck.c` | Langevin's Wake |

## Step 2: Run the site

```bash
npx vitepress dev docs
```

Serves at `http://localhost:5173/`. The instrument pages boot whichever artifacts exist; a missing engine shows a load notice rather than breaking the page, so you can validate prose without building anything.

## Step 3: Run a headless experiment

The `script/cascade/` harnesses are the `moore26` engine's measurements: each is a self-contained Node script that loads `docs/public/wasm/cascade/moore26.js` via `script/lib/m26.mjs`, drives the engine through a scenario, and prints its measurements to stdout:

```bash
node script/cascade/openbox.mjs
```

No config files, no output files: read the header comment at the top of each script for the scenario, then run it and compare its numbers against [Moore26 Findings](/moore26-tour).

### moore26 harness map: which script produced which claim

| Harness | What it measures | Claim in Findings |
|---|---|---|
| `moore26-harness.mjs` | Two-core saturated flux tube — winding/mass centroids + event counters | string-break mechanics |
| `openbox.mjs` | Open-box driven equilibrium — sustained flux vs mass tax | `M ≈ flux × 2^shift` mass spectrum |
| `openbox5.mjs` | The `shift=5` asymptote (5k ticks, engine-side absorb wall) | the `~3.4–3.9×` scaling |
| `closedbox.mjs` | Closed-box plateau — the knot eats until the vacuum starves | supply-bound `~40k` plateau |
| `ledgerbox.mjs` | The conservation ledger under transaction pressure | `~0.1%` residual audit |
| `hexbuckle-ensemble.mjs` | Post-Meissner-lock curvature screening (`--w=64`) — formerly "flexoelectric ensemble" | charge memory / dipole tests |
| `vacuum-isotropy.mjs` | Vacuum propagation isotropy | the `v=1` transport claim |
| `bell-arms.mjs`, `bell-suiteA.mjs`, `bell-suiteB.mjs` | Separated-absorber Bell correlation (Campaign 2) | `S = 2.000` spacelike, `3.373` Jacobi phase wire |
| `path-bell.mjs`, `desc-bell.mjs` | `desc[]` lattice-holonomy Bell corridor (Campaign 4) | `S = 2.8281` |
| `mass-audit.mjs` | Composite radial layering + `qEnergyMass` (Campaign 3) | `r_mass = 2.02 < r_wind = 2.96` |
| `wave-optics.mjs` | Wave-sector form factor / knot diffraction | shadow cone + `68–83°` lensing rings |
| `wireless.mjs` | Free-space EM radiation & reception ("wireless Faraday") | antenna → empty-space wave → detector loop |
| `freecavity.mjs` | Free-space thermal Casimir on `qVacWave` (Seam A) | Dirichlet-plate attraction |
| `spin-dimer.mjs` | Spin-dependent dimer forces + decoherence (`--mode=decoh`) | `qSpinCouple` (`Δ→N+γ`), `qDescForce` (`--mode=desc`), `qDescDecoh` X/Y contract + DFS |
| `wave-guide.mjs` | Coupled packet↔`fluxV` optics (Campaigns 5–6) | `70%` single-click fringes, `SPLIT = 0`; `E×B` double-slit capture `94%` (`--em=1 --srcgaps=1`) |
| `maxwell.mjs` | Staggered `E`/`B` Yee lattice (Campaign 6) | `Q/(4π)` Gauss, dipole radiation, Lorentz curvature, `r₀` self-wake sweep, equatorial Poynting steering (`17 → 6`) |

### The archived `meso3i` harness map

*The earlier engine's measurements — kept for provenance. Each loads `docs/public/wasm/ember/meso3i.js` and prints to stdout; compare its numbers against the [monograph](/interference/archive/meso-monograph).*

| Harness | What it measures | Milestone |
|---|---|---|
| `ember-attractor.mjs` | Is the driven ember an accumulator or an attractor | M33–M35 |
| `lump-ablate.mjs` | Photon coupling modes vs lump ablation style | M36, M43 |
| `m37-drift.mjs` · `m37-drift2.mjs` | The apparent pairwise attraction, driven and self-radiating regimes | M37, M47b |
| `m37-bath.mjs` | Mutual shadowing in an isotropic ambient bath: the process-ontology control | M47b |
| `ring-test.mjs` · `spin-collide.mjs` | Vortex-ring injection, circulation thermalization | M38, M44 |
| `spin-collide-clean.mjs` | Lamp-free replication: spin collisions with zero drive | M45 |
| `drest-test.mjs` | Directional rest: Lz persistence in parked channels | M39–M40 |
| `drest-graze-test.mjs` | Off-center mass beam writing rotation into cold matter | M42 |
| `drest-lat-test.mjs` · `latency-test.mjs` | Latency-gated emission vs sporadic flux | M41 |
| `drest-revive.mjs` | Re-waking latent angular momentum in parked bins | M42 |
| `eos-thermalize.mjs` | Closed-box equation of state; the collisionless-flow control | M46, M47c |
| `stress-tensor.mjs` | Momentum-flux tensor `Πᵢⱼ` in shells around the ember | M46 |
| `wavefront-isotropy.mjs` | Two-shell wavefront arrival (D3Q19 two-speed lattice) | M46 |
| `wound-tensor.mjs` · `wound-tensor2.mjs` | Stored angular momentum as shear in `Πxy` | M42, M46 |
| `transactions.mjs` | The seven-counter irreversible contact ledger | M47 |
| `pair-test.mjs` | The `2·rest ⇄ c + c¹` wind/unwind cycle | M47 |
| `photon-test.mjs` | IPHOT coupling modes vs parked mass | M43 |
| `yorp-test.mjs` · `yorp-ledger.mjs` | Light writing spin into directional rest; momentum bookkeeping | M43 |
| `qmode-test.mjs` · `qmode-control.mjs` | Q-register condensation experiments | exploratory |
| `snapshot-test.mjs` | Bit-for-bit save/restore replay | infrastructure |
| `beam-front-test.mjs` | Apertured photon plane wave: collimation, grazing hits | M43 support |
| `loop-resonance.mjs` | Closed-polygon bucket-brigade emission | exploratory |

The `script/planck3/*.mjs` suite alongside it (pathfinder, sweep, boost, collide, smatrix) belongs to the earlier `planck3` campaign: same pattern, loading `docs/public/wasm/loom/planck3.js` instead.

## Step 4: Native C harnesses

`src/test_*.c` is a 29-file headless C suite: conservation ledgers, ballistic time-of-flight, slit apparatus, and the meso3i probes (`test_bath`, `test_shadow`, `test_atten`, `test_accrete`, `test_replay`). The moore26 native smoke is `test_moore26.c`; the audit build compiles `moore26.c` with `-DM26_AUDIT` for the per-phase delta counters. Each file documents its own usage line in the header comment. Compile against the engine directly: no local gcc on this machine means Docker:

```bash
docker run --rm -v "$PWD:/src" -w /src/src gcc:13 \
  sh -c "gcc -O2 -Wall moore26.c test_moore26.c -o /tmp/m26t -fopenmp -lm && /tmp/m26t"
docker run --rm -v "$PWD:/src" -w /src/src gcc:13 \
  sh -c "gcc -O2 -Wall moore26.c test_m26max.c -o /tmp/m26x -fopenmp -lm && /tmp/m26x"
```

`-fopenmp` is the intended native path — `moore26.c`'s OpenMP phases
are real under gcc/clang (the MSVC `src/m26run/build.bat` leaves
`/openmp` off only because MSVC won't bind `_Pragma`-in-macro
directives). `src/m26run/m26run.c` is the standalone Stage-2 batch
runner (self-contained exe, process-level `--shot0` parallelism).
Under Windows Git Bash, prefix Docker `-v` mounts with
`MSYS_NO_PATHCONV=1`:

```bash
MSYS_NO_PATHCONV=1 docker run --rm -v "$PWD:/src" ...
```

The planck3 regression vector (`planck3.c` + `planck3_test.c` → `test/loom/t0.bin`/`t400.bin`) is the bit-identity gate between the C and WASM builds: same recipe, see `AGENTS.md`.

## The telemetry archive

`results/` holds the committed outputs these harnesses produced: the collide/anneal/boost/fountain/quench JSONs, run transcripts, census dumps, and per-job status files, organized as the runs produced them. `knot_dictionary.json` (repository root) is the tracked sweep verdict registry. If a harness's stdout disagrees with the monograph, `results/` is the archived baseline to diff against, and a diff is itself a finding worth reporting.

`logs/` is the ignored scratch directory for bulk output (CUDA state snapshots, packed job blobs, ParaView frames). If a new run produces telemetry worth keeping, promote the small JSON/log files into `results/` and the harness into `script/cascade/` (moore26), `script/rellink/` (bravais/bravais3), or `script/weyl/` (weyl) — `script/meso/` is the archived meso3i engine's home.
