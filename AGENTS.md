# Agent Notes

## Failure-mode catalog

`docs/engineering-patterns.md` — the taxonomy of traps extracted from
the audit history (clamps reading as plateaus, "by construction"
tautologies, baseline confounds, falsy-zero sentinels, stale
provenance, absorbing states, ordering/commit bugs).  Run its
12-point checklist before trusting a new measurement.


## File edits — watch line endings on Windows

When writing files via Python (`open(path,'w')` etc.) on Windows, the
runtime emits CRLF — which breaks bash scripts (`$'\r': command not
found`) and diffs. Force LF for `.sh` and other POSIX files:

```python
open(path, 'w', newline='\n').write(src)   # or write bytes
```

Verify with `file`/`od -c` before running the script in Docker.

## WASM builds — always use `src/build.sh`

Never hand-roll `emcc` invocations for `planck.c`/`planck3.c`. The export
lists, `MODULARIZE`, and `EXPORT_NAME` flags live in `src/build.sh`; a
hand-rolled build silently produces a non-modularized `Module` singleton,
breaking the `createPlanck`/`createPlanckHex`/`createPlanck3` factories
the frontends expect (symptom: `ERR createPlanck3 is not defined`).

No local emscripten — run the whole script in Docker:

```bash
cd src
docker run --rm -v "$PWD/..:/src" -w /src/src emscripten/emsdk:3.1.61 bash build.sh
```

Outputs: `docs/public/wasm/wake/planck*.js/.wasm` (2D engine) and
`docs/public/wasm/loom/planck3.*` (3D engine). All gitignored.

## Native test (no local gcc — Docker)

```bash
docker run --rm -v "$PWD:/src" -w /src/src gcc:13 \
  sh -c "gcc -O2 -Wall planck3.c planck3_test.c -o /tmp/p3t -lm && \
         /tmp/p3t /src/test/loom/t0.bin 60 /src/test/loom/t400.bin"
```

## Phase 4 headless harness (particle dictionary)

- `script/lib/p3.mjs` — shared plumbing every harness imports:
  `loadPlanck3` (glue eval + `wasm.heap8()` view helper), `initEngine`
  (dims/diss/limit/mode/sync + reset_stats), `arg`/`loadConfig`/`opts`
  (--flag/--k=v over --config JSON), `HOFF`/`ZU`/`ZD`/`step` FCC table,
  `V3`/`nearestPort` fixed-point port vectors, `packLoad`/`commitLoad`
  (P3ST q,s,b,tn,hp blob → pointer→copy→commit→prepare), `heartbeat`,
  `makeCensus` (live/freeEnds/maxCycle), `extractCycles` (seed
  spin-cycle digraph). Don't re-copy these into new scripts.

- `script/planck3/pathfinder.mjs` — standalone DFS loop-hunter on the 12-port
  graph (Phase-Lock ≤60° per hop, memoized closure, same-shell gate).
  Reproduces the canonical 19-loop/27,971-cell Hopfion at
  `--w=100 --h=100 --d=40 --r0=25 --r1=9` exactly. Writes
  `seeds/hopfion_<R0>_<R1>.json`.
- `script/planck3/sweep.mjs` — loads seed JSONs into `planck3.wasm` via the
  P3ST bulk channel, ticks under a chosen `--diss`/`--limit`, and
  records a `knot_dictionary.json` (verdict, invariant mass, RMS
  cross-section radius, spray/deadlock telemetry, per-window series).
- Engine dims are runtime: `planck3_init()` = 100×100×40 (browser),
  `planck3_init_dims(w,h,d)` rescales (256³ verified natively +
  wasm, ~1.7–2.5 s/tick flat). Chunk size auto-picks the largest
  common divisor ≤20 (20 → 100³, 16 → 256³); non-divisible grids
  disable chunk modes and flat is the fallback. Bulk buffers
  (load/rg/save/chunk pools) are lazy — wasm memory can grow after
  ANY pointer call, so wrap `wasmMemory.buffer` only after pointer
  calls, never cache a view across them.
- `planck3_state_pointer()` is STABLE: flat mode publishes into a
  fixed `g_rd` via memcpy-back (no buffer swap — the swap silently
  invalidated a cached JS pointer every other tick). Refetching per
  tick is still harmless and keeps harnesses robust; what is NOT ok
  is caching `wasmMemory.buffer` across pointer calls (see above).
- Typical workflow: `node script/planck3/pathfinder.mjs --r0=32,64 --r1=8,16`
  then `node script/planck3/sweep.mjs --seeds=seeds --ticks=400`.
  Bounded pilot: `node script/planck3/sweep.mjs --config=config/pilot-sweep.json`.
- Resume is built in: the dictionary is atomically rewritten after
  every candidate; re-running skips entries whose signature
  (name|dims|ticks|diss|limit|mode) already exists. `--fresh` ignores
  prior entries. `--only=a,b` curates a subset; `--config=x.json`
  supplies defaults (CLI wins). Sweeps run in plain Node — no
  container needed, so a "restart" is just re-running the command.
- `script/planck3/boost.mjs` — kinematic interference basin: couples fluxes
  (quanta/tension/spin/heat) through the 24 axis+polarity vectors
  mapped to boundary walls, driven by constant/sine/ADSR envelopes.
  Telemetry = skeleton centroid (surviving painted cells inside the
  live component — immune to wall-flood and accretion bias), rolling
  v10 velocity, knot mass retain, painted coherence. Run:
  `node script/planck3/boost.mjs --config=config/boost-pilot.json`.
  Results land in `logs/boost-<seed>-v<vector>.json`; heartbeat in
  `logs/boost-status.json` (separate from the sweep's status.json).
- `script/planck3/collide.mjs` — S-Matrix harness: dual-spawns two dictionary
  knots ±`separation` along an FCC axis (0-11 → ports 1-12), applies a
  symmetric tension pinch at both ends, and classifies the aftermath
  (elastic_bounce / fusion / annihilation / asymmetric / degraded) via
  dual painted-mask BFS — knot allegiance is load-time provenance, the
  6-byte node has no ID register. Run:
  `node script/planck3/collide.mjs --config=config/collide-matrix.json`.
  Results → logs/collide-&lt;name&gt;.json + collide-results.json.
- `script/planck3/vtk.mjs` — shared sparse VTK exporter (ASCII POLYDATA point
  cloud, live cells only): quanta / tension / painted (1=A, 2=B, 0
  accreted) / flow_vector (spin port → unit FCC vector). Wire with
  `--vtk-interval=N` (or `vtk_interval` in config); frames land in
  `logs/vtk/<run>/frame_NNNNN.vtk` — open the folder in ParaView as a
  time series. The 2D engine's dense STRUCTURED_POINTS export lives in
  planck.c (generate_vtk); sparse is the right topology for 16.7M nodes.
- `src/smatrix/` — CUDA port of the planck3 tick (sync semantics only —
  deferred pushes become atomicAdds into a u16 accumulator plane, a
  publish kernel clamps to `min(255, nb2+Σ)`; provably identical since
  pushes are all-positive). Ping-pong swap replaces the memcpy-back.
  Batches stack independent grids in one flat launch. Build with
  `build.bat` (`nvcc -O3 -arch=sm_86 -cudart=static` — the exe needs
  only the NVIDIA driver on the runner machine). `smatrix serve
  --port=N` is the LAN listener: `POST /job` (streams SMX1 blob to
  disk), `GET /status`, `/result/<id>`, `/state/<id>/<b>`,
  `/file/<id>/<name>`, `GET /disk` (free bytes on the jobs volume),
  `DELETE /job/<id>` and `POST /purge` (drop finished job dirs +
  uploads — refused for running/queued jobs). Upload `.smx` blobs
  auto-delete when the run finishes. `smatrix run <job.smx>` runs
  locally. On Windows the listener needs a firewall rule once:
  `netsh advfirewall firewall add rule name="smatrix 9898" dir=in
  action=allow protocol=TCP localport=9898 profile=private`
  (adjust the port to match `--port`).
  `script/smatrix/smatrix_pack.mjs` emits the binary job + a `.meta.json`
  provenance sidecar (painted A/B masks — the node has no ID
  register); `script/smatrix/smatrix_submit.mjs --config=… --host=<ip>`
  packs + pushes, `--watch` polls heartbeats, `--pull` fetches
  status + latest per-batch states into `logs/smx-job-<id>/`.
  Validation gate: `config/smatrix-validate.json` (batch=1
  hopfion_25_9, 400t) must reproduce the wasm `--sync` run —
  1,678,260 mass / 27,971 live, stable.
- `script/planck3/status.mjs` — read-only dashboard. Prints progress bar,
  stable/unraveled yield, latest stable discovery, per-candidate
  timing + ETA from `logs/status.json` (heartbeat written per tick
  by sweep.mjs; stale >2min ⇒ check the process). Usage:
  `node script/planck3/status.mjs --config=config/full-sweep.json`.
- Background launch on Windows: `nohup … &` under Git Bash does NOT
  survive the spawning session — and worse, `echo $!` captures the MSYS
  wrapper PID, which dies while the real node.exe orphan keeps running
  (we had two sweeps ping-pong-flushing knot_dictionary.json). Detach
  via PowerShell instead (BelowNormal ≈ nice -n 19), and if output
  looks like it's regressing, check for duplicate processes:
  `Get-CimInstance Win32_Process -Filter "name='node.exe'"`

```powershell
$p = Start-Process node 'script/planck3/sweep.mjs --config=config/full-sweep.json' `
  -WorkingDirectory <repo> -WindowStyle Hidden `
  -RedirectStandardOutput logs\sweep.log -RedirectStandardError logs\sweep.err -PassThru
$p.PriorityClass = 'BelowNormal'
Write-Output $p.Id > logs/sweep.pid
```

## Headless physics harnesses (src/test_*.c)

- `test_conservation.c` — M2 closed-box ledger audit. Needs `-DP3_AUDIT`
  on planck3.c for the 14 per-branch ledger-delta counters (zeroed cost
  when off). Sync mode: attribution residual is exactly 0; legacy mode
  carries a known order-dependent push-absorption residual.
- `test_cavity.c` — M3 thermalization + exact separable 40³ DFT spectrum.
- `test_tof.c` — M4 ballistic pulse; v_g = 1 link/tick isotropic, z-walls
  reflect via deadlock→REV3.
- `test_doubleslit.c` — M5 slit apparatus: barrier = q=255 s=0 deadlock
  plane; detector = harness-drained absorbing plane; P3_TEMIT=300 silences
  wall tension (else T_DIVERT captures slit-mouth packets).
- Apparatus rules learned the hard way: `planck3_set_node` between ticks
  mutates g_rd = sustained emitter / absorber. Emitters must inject
  q ≤ FLOW_CAP — denser sources congestion-divert receiver spins back at
  the pack (self-scatter ping-pong). Sustained beams self-jam by packet
  coalescence — pulse sparsely (≥4-tick spacing). x/y are a torus: bounced
  traffic wraps — put a drain plane upstream of the wrap.

## Generated artifacts — never commit

`seeds/`, `docs/public/audio/` (Kokoro TTS mp3s + sync maps), and all
wasm outputs are generated, not source. `knot_dictionary.json` IS
committed — it's the 48K sweep verdict registry, expensive to
regenerate; only its `.tmp` swap file stays ignored.
The deploy workflow regenerates audio per deploy and ships it via
`dist/` — it is NOT committed back (kept out to stop repo bloat).
To hear narration locally, run `npm run generate-audio` (needs the
Kokoro pipeline); without it the Listen chip appears but can't play.
Sync maps are silence-aligned, not char-proportional: the pipeline
decodes each mp3 (`audio-decode`), detects the `' ... '` separator
pauses via RMS floor, and snaps node boundaries to real gaps —
`.hash` sidecars carry a `v2:` version tag so unchanged pages get a
map-only realign with no TTS call. Bump `MAP_VERSION` if the
alignment scheme changes again.

## meso3i harnesses + telemetry layout

- `script/meso/*.mjs` — the ~51 self-contained meso3i experiment
  harnesses. As of the E-series: every meso3i setter is exported,
  including `pget`/`pset` (iPH phase registers), `dwell`/`edge`
  (edge delay lines), and the full field-coupling layer
  (`bias`/`condense`/`gate`/`field`) — previously unprobed knobs that
  were written in C but never wired to the harness. Field-coupling
  caveat: `atti(r)` is a *cliff* at `IRSAT` (default 8), not a
  plateau — dense lumps read `atti=0`; IBIAS pulls only in `1..8`
  fringes. `meso3i_gate` also enables `IGATE` side-effects.
  harnesses behind the M33–M48 monograph milestones (m37-bath,
  photon-test, drest-*, transactions, wavefront-isotropy, lump-ablate,
  yorp-*, eos-thermalize, stress-tensor …). Each loads
  `docs/public/wasm/ember/meso3i.js` (build via `src/build.sh` first)
  and prints measurements to stdout — no output files. They were
  rescued from the ignored `logs/` dir; keep new harnesses here.
- `results/` — committed telemetry: the collide/anneal/boost/fountain/
  quench JSONs, run `.log` transcripts, census `.txt` dumps, and
  per-job `status.json`/`-results.json` under `results/smx-job-*/`.
  The monograph's numbers trace back to these files.
- `logs/` stays fully ignored — it's the scratch dir for bulk
  regenerable binary output (`.smxst` state snapshots, `.smx` job
  blobs, `.vtk` frames, `.bin` knot states, `*.meta.json` painted
  masks), heartbeats, and scratch probes.
- CONVENTION — where harnesses write: a harness that emits a small
  verdict/measurement JSON the docs cite writes it DIRECTLY to
  `results/<campaign-or-family>/` (bell-*.mjs → `results/bell/`,
  pre-C7 cascade → `results/pre-c7/`, hexbuckle → `results/cascade/`).
  Anything bulky, binary, per-tick, or throwaway goes to `logs/`.
  planck3/smatrix legacy: writes everything to `logs/` at runtime and
  curated copies land flat in `results/` — don't "fix" those paths,
  they're the archived record. New work: write verdicts to
  `results/<subdir>/` directly.

## moore26 (0.1fm cascade engine)

- `docs/moore26-tour.md` = the MAIN findings page — the measured
  record in plain language, all campaigns together;
  `docs/interference/archive/moore26-findings.md` = the terse
  technical sheet (register names, hex dials, event counters);
  `docs/moore26-constants.md` = the constants catalog (numbers).
  CONVENTION: whenever a harness produces a new measured constant,
  record it in the technical sheet AND mirror it into the constants
  table (value + conditions + harness) in the same commit, and keep
  the tour's plain-English summary of that campaign current.
  The technical sheet holds the CURRENT campaign only — concluded
  arcs move to `docs/interference/archive/moore26-findings-*.md`
  (register new archive pages in config.mjs readingOrder +
  historyItems). Don't keep appending legacy in place. Constants
  stays whole — regressions cite it.
- References, three locations by kind: `docs/public/library/` =
  external SOURCE material (PDFs, raw transcripts, extracted
  text — served as static files); `docs/refs/` = our ANALYSIS
  pages of external material (rendered, end in a
  `## Substrate mappings (moore26)` section, linked `/refs/...`);
  `docs/public/ref/` = internal published references
  (generated engine-rules HTML). External source files belong in
  library, not beside their analysis pages.
- `src/moore26.c` — the 0.1fm/node engine (26-neighbor Moore
  stencil, AoS `NodeState`, vacuum-skip 8³ chunk ledger, OpenMP
  phases). Wasm output goes to `docs/public/wasm/cascade/`
  (`createMoore26` factory) — NOT `ember/` (that's the meso3i/qi3/
  link3 family). OpenMP pragmas are inert under emscripten; the
  chunk ledger carries the perf there.
- `script/cascade/*.mjs` — moore26 experiment harnesses (the
  cascade project's scripts — do NOT add them to `script/meso/`,
  which is the meso3i family's home). `moore26-harness.mjs` seeds a
  two-core saturated flux tube and logs winding/mass/split
  centroids + event counters; it resolves the repo root as `../..`
  (one level deeper than top-level scripts). Native smoke:
  `src/test_moore26.c` (gcc -O3 -fopenmp moore26.c test_moore26.c).
- Artifact naming: `docs/public/wasm/cascade/` should contain ONLY
  `build.sh` outputs — `moore26.js/.wasm` (always) and `moore26-mt.*`
  (emsdk ≥4.x only). Any other variant name (`-stnm`, `-mtnm`,
  `-mtd`, `-mtnmd`) is a stale artifact from an older build scheme —
  delete it. Loading stale artifacts once silently ran every cascade
  harness on a pre-recoil engine. `loadM26` (script/lib/m26.mjs) now
  refuses an artifact older than `src/moore26.c` (opt out:
  `M26_STALE_OK=1`) and prints `rev=` from `moore26_gitrev()` — the
  engine's build commit, compiled in via `-DGIT_REV`.
- Harness audit (Nov 2026): all 48 `script/cascade/*.mjs` verified —
  every `_moore26_*` call maps to a current export, all use
  `loadM26`. `vacuum-isotropy.mjs` was retuned: the `photon_*` API
  was renamed `packet_*` (same signatures); it again reports
  `spread=0 ISOTROPIC`. `moore26-harness.mjs` and
  `hexbuckle-ensemble.mjs` were migrated off inline glue-eval onto
  `loadM26` for the stale guard.
- Raw-register reads: NEVER hardcode `NodeState` byte offsets —
  the struct grows and stale tables read garbage silently (seven
  harnesses rotted when incipOp/strainBank/chargeFlight/creep
  shifted every later field). `moore26_node_off(fid)` in the
  engine resolves offsetof() live; `nodeOff(q)` in m26.mjs maps
  names -> offsets and all raw harnesses use it.
- `CascadeSimulator` (docs/.vitepress/cascade/main.js): audited
  Nov 2026 — all calls exported, no raw NodeState pokes (reads
  published rg buffers only), every new tuner defaults off, so the
  creep/stall/fluxV-split work can't break it. The ONE default-path
  behavioral change since its last tune (11-15, f5241cc) is junction
  semantics (8a251af): committed conduits now couple EVERY adjacent
  massive cell, not just the face partner — knots near committed
  structure legitimately behave differently. Re-tune scenarios by
  eyeball if they look off; the code itself isn't stale.
- `moore26_wrap_set` (qWrap bitmask 1=x,2=y,4=z): mobile flux has
  ALWAYS lived on the torus (`nbr()` masks every packet/field hop);
  what clipped were the bound-state transport paths (mass relay,
  winding commit, conduit bond-share, conduction — ~35 sites now
  pre-wrapped by QWRAP3 before their existing bounds checks). With an
  axis wrapped, structures cross the seam like flux does. 0 = sealed
  baseline (bit-identical). The demo sets wrap=7 for walker/glide
  only — emitters/absorb scenarios keep the bounded box.
- Sim/demo template convention: **Cartan's Cascade** is the
  reference for all new 3D instruments (single-file WebGL2
  instanced-billboard pipeline, orbit camera, slice slab,
  dock/HUD). Dirac's Belt (`docs/.vitepress/belt/main.js`)
  already follows it. Do NOT scaffold new sims off Langevin's
  Wake (`docs/.vitepress/wake/`) — it's the archived 2D planck.c
  milestone.
- `qWaveGuide` campaign-5 harnesses: `script/cascade/wave-guide.mjs`
  (wasm, smokes/probes) and `src/m26run/m26run.c` (native MSVC port,
  bit-identical shots — build via `src/m26run/build.bat` after
  `vcvars64.bat`; a running m26run.exe locks the image, so rename
  the old exe to m26run-vN.exe before linking). Arms:
  `slits|splitter|knot|prism|cross|beamsplit|cold|embath`, dials
  `0x2ff`=Poynting steer / `0x3ff`=intensity steer / `0x23f`=quarter
  / `0xa00`=ballistic control. Stage-2 apparatus ladder:
  `DETM=128 < VWALL=200 < EMASS=240` (screen wave-transparent but
  packet-absorbing — never let `DETM >= VWALL` or the screen becomes
  a Dirichlet mirror + steering repeller). `--cl2=1` = matched
  single-slit control (closes gap1 at its 2-slit position, NOT
  `--ns=1`'s recentered slit). `knot` auto-runs a `bare` no-composite
  arm — read knot-vs-bare, never raw `thetaDeg` (bare alone gives
  `39-46deg` launch-alignment). Per-trial decorrelation is
  `moore26_qseed_set` (a `k*37` idle-tick shift costs ~2s/tick).
  Batch production: `script/smatrix/m26_submit.mjs` (--submit-all/--status/
  --pull) drives `queues/<lane>/*.job` under `src/m26run/`; watchers
  are `cmd /c m26watch.bat <lane>` (launched via PowerShell
  Start-Process BelowNormal — there is NO m26watch.mjs, and the
  queue dir is `queues/` not `jobs/`). Results commit under
  `results/m26run/`; `runs/`/`queues/`/`*.exe`/`*.obj` are gitignored.

## Preprint PDF export

Frozen preprints live in `docs/public/preprints/` (committed,
served by the site). To regenerate: `npx vitepress build docs`,
serve `docs/.vitepress/dist/` over HTTP (papers are client-rendered;
file:// won't typeset), then drive Edge headless — **must be invoked
via PowerShell `&`**, Git Bash calls exit silently (GUI stub):

```powershell
& 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' `
  --headless=new --disable-gpu --user-data-dir=$env:TEMP\edgepdf `
  --no-pdf-header-footer --virtual-time-budget=20000 `
  --print-to-pdf=<out.pdf> http://localhost:<port>/<page>.html
```

MathJax-3 emits inline SVG (vector, no fonts needed); the
`@media print` block in `docs/.vitepress/theme/custom.css` drops
nav/sidebar chrome and forces the light palette. `python -c` is
unreliable on this box (stub shim) — write scripts to files.

**Exception — Paper V is LaTeX, not a site print.** Papers I–IV
were authored off-repo and browser-printed (their PDFs show
`Producer: Skia/PDF` — Chrome/Edge "Save as PDF"; the site `.md`
versions came later, so no LaTeX source exists for them).
`open-universe-papers/paper5-weyl.tex` is the only LaTeX-sourced
paper. No local TeX on this box — build it with tectonic in
Docker (small image, fetches packages from CTAN on demand; the
full `texlive/texlive` image is ~5 GB and unnecessary):

```bash
cd open-universe-papers
MSYS2_ARG_CONV_EXCL="*" docker run --rm \
  -v "$(pwd -W):/work" -w /work \
  dxjoke/tectonic-docker:latest tectonic paper5-weyl.tex
```

Commit the regenerated `paper5-weyl.pdf` alongside the `.tex`
(re-anchor commits are `.tex` + `.pdf` only — COVER-NOTE.md /
README.md carry their own freeze lines and are bumped in the
same commit when they go stale).

## bravais (next-generation engine — decided, not yet forked)

- `src/bravais.c` = the 2O/2Oh frame-consolidation generation of
  moore26 (decided; fork when that work opens — NOT for the EOS
  apparatus campaign, which stays on stock moore26.c). Homage naming
  convention: Auguste Bravais — the FCC even-parity transport
  sub-lattice is literally a Bravais lattice; the engine weds it to
  its point group. No version suffix (2o/26/96 all misread); a
  suffix is earned only if a frame variant forks later.
- Fork pattern: transplant proven mechanics (tick phases 0–7) onto a
  redesigned NodeState where phase-bit8/bondPar/scarPar consolidate
  into one 96-state frame register. moore26.c stays frozen as the
  Paper-I-canonical reference build.
- Naming surface: exports `bravais_*` (bravais_init/tick/node_off/
  gitrev), wasm `docs/public/wasm/belt/`, harnesses
  `script/rellink/`, loader `loadBrav` (clone m26.mjs stale-guard +
  nodeOff discipline), second emcc block in build.sh, struct
  `BravaisState`.
- `src/bravais3.c` = Engine v3 (unified simple-cubic bipartite
  kernel): 36B `NodeState` — int16 A2 Dirac bispinor `psi[8]` +
  canonical 3-bit `defect` (bits 0..2 = +x/+y/+z outbound links,
  ONE bit per undirected link) + `localTime` (|coh| = 1/gamma
  isqrt accumulator) + thermo mass/heat/head. `bravais.c` stays
  frozen as the v1.0.0 Zenodo kernel. Wave tick = guarded coin +
  zero-multiply face-hop shift (x/y = add/sub + trunc/2, z = pure
  select) with ±1 link signs; int64 `wave_heat` seal partition holds
  the wave sector's own heat ledger. M3 `couple_phase` (COUPLE_MODE,
  default 0) is the wave<->matter exchange scale: W_QUANT=1<<shift
  (default 20) wave units per thermo quantum, harvest damps local
  psi -> ke/heat, emission spends heat quanta via isqrt64 (WHI clamp
  refunds whole quanta) — combined ledger thermo*W_QUANT + wave_E +
  wave_heat seals resid_total==0 bit-for-bit; couple_phase runs
  OUTSIDE wave_phase so excitation never trips wave_mints. Kernel
  frozen at d34434b / tag v3.0.0 for the Paper IV archive.
  M2 ported the full walker/demon/bondTab stack: `Walker` array +
  `Bond` (C4 psi + C8 psi8 record), mint/swap/BSM/Eab/decay,
  6-column sealed ledger, convert/wall/cut/heat_range, gauge modes
  0-9. Channel mapping 12->6 via EDGES6/GAUGE6 (=EL[2..7] =
  +-i,+-j,+-k — every opposing face pair is an order-4 Bell rail);
  canonical defect reads: EVEN channels store at departure, ODD
  channels read the destination site's bit. Exports `bravais3_*`,
  factory `createBravais3`, artifact
  `docs/public/wasm/belt/bravais3.js`. Native gate:
  `gcc -O2 bravais3.c test_bravais3.c -lm && ./t3` — certs 1-11:
  2O/Z2 geometry, int16 wave seal+clock+|coh|, sealed ledger,
  demon, Bell corridor, exchange mint, heralded swap, dynamic
  backreaction, coherent C8 record, cert 10 unified bridge
  (walker vison ring reads as exact pi-flux on the int16 wave,
  psi == -control bit-for-bit), and cert 11 two-way wave<->matter
  coupling (wave->ke->vison->wave-AB loop, stall radiation + WHI
  clamp refund, 200t coupled gas resid=0). WASM parity:
  `node script/cascade/bravais3-parity.mjs`. Full archival gate
  (certs + parity + carrier arms + baseline + dirac-* specs):
  `node script/verify-v3.mjs` (~15 min, --fast for CI smoke).
  Browser demo: `docs/.vitepress/belt/main3.js` +
  `Belt3Simulator.vue` + `docs/belt3-demo.md` — sibling of the v2
  belt page, same WebGL2 stack, zero C edits (JS packs RGBA8:
  r=heat g=wall/defect b=wave|psi| a=walker). Traps: `wave_axis`
  is PERSISTENT (release with -1); coupled invariant is in WAVE
  units (ledger_sum*2^20 + wave_E + wave_heat, NOT ledger+wave_E).
  Two cubic-vs-FCC porting traps: (a) directly-adjacent record
  links share square plaquettes -> vb drops to 2 -> sgMu=0 and the
  C8 record silently never writes — space record links with clean
  gap hops; (b) the record analyzer for a +x hop is z-hat (quat
  reversal sgN=(q3,q2,q1)) so the conditioned-singlet probe is
  E(xx)^2+E(xy)^2 = sin^2(theta), not v2's diagonal-axis pair.
- The file's doc header MUST state the frame convention up front:
  2Oh as Oh^D (inversion commutes, P²=+1) vs Pin±(3) lifts — the
  choice banked in docs/rel-link-1-findings.md (Arm B boundary note).
  Validation oracle: rel-link-1's 2O Cayley table + measured {2,2,4}
  mode spectrum.
  ⚡ thrust tool: verified headlessly via
  `script/cascade/thrust-probe.mjs` (mirrors seedLump + the exact
  fireInject kick — momentum_at_set 3^3 block, momentum_set=255).
  PASS: lump translates ~1.5 cells/40t, decelerating crawl.
  Kickable = every mass-bearing scenario (walker, glide, lump,
  quark, proton, meson, pair, zoo, tube anchors, attract/repel/
  laser walls). `ring`/`vacuum` are honest nulls — waveguides are
  lanes not bodies (packets don't ride momentum[]). pickCell
  targets the slice plane (ui.zCenter): off-slice structures read
  "kick went to vacuum", correct but worth knowing. Dead code:
  `ui.boostT` is never set (a retired boost path — harmless).
- Grid-size constraint: `NodeState` ≈220B × sites × 2 buffers, so
  256³ (~7.4GB) exceeds wasm32 — use ≤128³ in wasm, or a MEMORY64
  build for bigger. Power-of-2 dims ≥8 required (bitmask wrap +
  chunk ledger).
- Known behavior: string-break fires on ≥12-node saturated tubes —
  the tube HEAD re-fires each tick while depth stays ≥qSat(128),
  draining ≤64/lane/fracture and minting `(totalDrain−128)/2` mass
  at EACH endpoint (L=12 @depth400 → +2816/end over ~4 fractures).
  Long tubes fragment SERIALLY at the 16-step trace window (L=48
  → 3 endpoint pairs, mass spectrum ~3840→2964→1983); <12-cell
  remnants never break. chargeFlight ±8 = the q+q̄ signature.
  Emission is conserving (nu = shed/2, recapture restores da+db);
  heat is per-node with a −1/128/tick local drain (ev44).
  Thermal re-emission (`vac_floor`/`vac_rate`, defaults 128/64 =
  legacy hardcode) mints `h>>3` packets from heat on edge
  channels; `heat_set` seeds a bath — it writes BOTH buffers and
  must `mark_chunk` or the vacuum-skip ledger never wakes.
  `qHeatFlow` (shift, default 0=off) = heat conduction: each
  unordered Moore pair swaps `(ha-hb)>>shift`/tick, exactly
  conserved; measured D = 9.3·2^−shift cells²/tick
  (heat-conduct.mjs). `vac_rate=0` disables re-emission for
  clean conduction calibrations.
  Flux-aware ledger: Δheat = ev51(mint)+ev44(drain)−ev7(decay)
  −ev52(all 19 reabsorb sites) — verified closing exactly 0.
- Decay/defect-network gates (Nov 2026, all default-off, measured):
  `qMutFric` = bath-coupled lane erosion — per-lane hit prob ∝
  local heat × gate, converts winding→heat (ev79). Dissolves the
  quenched skeleton; positive feedback (erosion heats the bath).
  `qBathEq` (shift 0-15, default off) = two-way bath occupation:
  target w̄=heat>>shift per nonzero lane; above sheds, below invests
  (1:1 winding↔heat, ev79/ev80) — the FIRST real content attractor:
  seed-independent, bath-set w̄(T) (batheq-test.mjs). qEvents grew
  80→96. Needs a maintained bath — a sealed bath dies on its −1/128
  drain before far lanes converge.
  `qVacSpec` (default 0=legacy `nu=h>>3` point map) = spectral
  re-emission: nu built in unit ledger steps. spec&15: 1-12 =
  authored K (odds h·254/(h+K)); 15 = DERIVED floor-coupling
  (odds (h−floor)/h → mean nu=h/floor, zero new constants).
  bit4 (+16) = bunching: channel = mode, occupation = packets+
  incipients (standing cloud); emit ∝(1+n) and JOIN at mode nu —
  SELF-ORGANIZED condensate measured on a sub-ladder torus ring:
  cloud@nu* grew ~4× past the injected train before uint8/cap
  collapse (cavity-bunch.mjs). Cavity recipe: straight torus ring
  (no corners), pave deep so line=w>>4>nu* (below the ladder =
  zero-loss waveguide), modeLedger + boundCond + catch=2 +
  TTL>=lap, rail OFF. Worn lanes (w>=16) ride toll-free — exact
  nu arrives at structure; virgin vacuum still pays the toll.
  bit5 (+32) = mode density: sum 3 walks (the ν² factor IS the
  3 space dims) → Wien-analog peaked spectrum. Einstein B=0.40/
  quantum on the bound line; production is exactly P-symmetric
  (corr=±1.000, bondpar-census.mjs).
  `qSwap` = partner exchange at crowded (np>1) nodes via the
  `pairOf[26]` register (init c^1; `_moore26_pairof_get` exposed);
  each reconnection pays 1 winding/lane → +4 heat (ev78) — the
  burst is self-limiting (~encounter count of seed crowding).
  `qOpenBox` = N-cell absorbing shell; arriving packet nu /
  massFlight / heat / |chargeFlight| book to `qExport[0..3]`
  (`_moore26_export_get`) — boundary ledger, T+X closes audits.
  `qUnbound` = metastability gate (low8=decay prob, bit8=heat
  product); emits at engine convention `nu=k>>1` — packet nu
  deposits into BOTH lanes of a pair (round-trip is 2·nu), so
  mass↔packet↔winding cycles are neutral only at that rate.
  `qPolRad` emits charged radiation as massFlight+chargeFlight
  (funded −1 mass; the old parity-tag-on-packet was a mint —
  charged radiation is MATTER emission, photons carry no charge).
  Wear is FUNDED everywhere: packet hops debit the swarm nu-pool
  −1/hop (+1 winding); mass hops debit arrived mass −1 (+1 winding).
  ⚠ Stale-state hazard (6 known instances): never debit
  grid_next[] by an amount read from grid_current — earlier phases
  may have drained the live register; u16 underflow mints ~65k.
  Always clamp against grid_next's own value first.
  Open signatures: reconnection encounters are
  quench-static (ev78 ~1470 regardless of friction — encounters
  are seed crowding, not density-driven; no line mobility exists).
  RESOLVED — parity-selection drift: Phase-1c pair production
  read `scar=o->winding[d]` on face channels with no validity
  check, so ANY deep committed record (≥64) at a boundary conduit
  was consumed as an annihilation scar — a mass-pair fountain
  that rebuilt the quench population with parity-sculpting
  conventions (~58:42 even singletons). Fix: production gated on
  `scarPar&0x40` (only annihilation writes the tag); parity bit d
  spent on replay, tag drops when all direction records consumed.
  Real scars still produce (seeded ±bondPar pair: k63 scar → k64
  pair at t+1). Drift now 40/36 at t1500 ≈ noise. Two latent
  same-class bugs also fixed (not the drift): charge-response
  feed and internal-route pick used signed argmax (dd>0 only)
  where dominant-member-by-|dd| was intended — sibling blocks
  document this exact fix pattern ("was: positive-dd only").
  Framing: the quenched "tangle" is a flux-quantum GAS (singleton
  committed lanes, depth continuous, no coarsening) — NOT a
  string network; Vinen-class decay is architecturally excluded
  (no mutual induction). The scale-honest analog is QCD-string
  phenomenology (confinement/fragmentation), which is measured.
- Clock/history stack (all measured, commit ea6d720 era):
  `qTick` = absolute drumbeat (rail ring: exact period 3, bath-immune;
  ballistic time is NOT dilatable). `localTime` (τ, NodeState off 504 via nodeOff) = conserved proper-time accumulator integrating
  free_*qPhaseAdv each tick — twins diverge 22× under targeted
  congestion; bound knots are DEPTH-GRADED, not uniformly frozen:
  core ticks at max (shielded), shell crawls (congestion tax).
  `bondTick` (off 496 via nodeOff) = first-confirm birthday — volumetric
  provenance: fed knots write concentric rings (surface-filtered
  accretion), bath knots write a sponge (volumetric fill);
  directional wind writes a 5.7× fossil age-gradient (windward
  face = OLD accretion crust — inverted vs nature's erosion).
  `workAge` (off 500 via nodeOff) = cumulative txnWork — callus vs relic:
  effort peaks at working shell, birthday at formation site.
  `bondPar` (int8, off 508 via nodeOff) = net parity of confirmed bonds,
  saturating ±127 — the node's conserved chirality record, set by
  its FIRST bond (self-polarizing). `qParGate` declines offers
  whose incipPar disagrees — verified: +polarized knot refuses
  -flux, holds handedness, ~49% accretion suppression. True
  delta-m=±1 selection: handedness matching handedness. `qMassCap`
  = Compton ansatz (0=off): clock bandwidth = mass*qMassCap/16
  instead of flat qWorkCap — tau rate = k*m - C_s verified on
  isolated nodes (14400/72000/288000 at mass 10/40/160). Under
  mass-scaling "mass is frozen time" INVERTS to "mass is
  accelerated time" — heavier structure ticks faster. Composite
  verification: knot core at mass 10 ticks ~19.2k (=cap 3*8*800),
  and mass=0 sites get cap=0 — VACUUM HAS NO PROPER TIME: under
  mass-scaled bandwidth, time exists only where mass exists.
  `qBondAge` tuner = seniority-weighted emission temper — verified
  NON-MONOTONIC (bifurcation knob, not a dial): suppressing early
  sheds reroutes the whole accretion trajectory. `qWorkCap` =
  authored per-node bandwidth; `qPhaseAdv` = clock rate multiplier.
  `qAlignGate` tuner = helicity-selective CONFIRM gate on
  bondDist[e] (ACK-measured bonded reach — the only orientation
  record emission can't spend; gating on winding dd self-defeats
  because the knot's own dd-emission erodes the surface axis).
  Verified: off-axis accretion suppressed 75-90% while the bonded
  axis still accepts; selection is EMERGENT (bit-identical on
  symmetric vs dd-biased seeds — bond topology self-organizes
  from feed geometry + rail paving, not birth memory).
  Honest status: time = authored-but-measured laws, not Lorentz;
  the knot is a jam (zero circulation on all 4 {111} plaquettes),
  dd is Meissner-frozen (no tumble exists), and history records
  provenance (fuel direction, formation epoch) — not velocity.
- Optical/interference campaign (measured, commits 9be12cc..d488950):
  stimulated emission = delta resonance at nu==geo_gap (tracks
  winding exactly); stimulator transmits + clone at line nu,
  phase-locked via incipBorn inheritance — true optical gain ~3x.
  Ensemble linewidth ~20% via decay drift (comb, not Lorentzian).
  HBT comb: pair separations all multiples of lambda=256/nu;
  support edge inverts source extent R; chaoticity kills it.
  qMergeGate/qMergeMin = phase arbitration on incipient clouds;
  qResEmit = spontaneous emission at the line. Scattering is
  absorption-dominated (nu=24 transmission dip, onset >=48) —
  no far-field dσ/dΩ yet. New exports moore26_bondtick_get /
  moore26_workage_get + moore26_geo_gap (debug). Harnesses:
  resonance.mjs, coherence.mjs, hbt.mjs, formfactor.mjs,
  devage.mjs, thingtrack.mjs. KEY FIXTURE LESSONS: stim needs
  committed volume > qGroundFloor (six pairs @128 = 768 OK,
  four = exactly floor = fails); offers arm on ARRIVAL not
  seeding (seed one hop upstream); catch gate is a stochastic
  roll (thin arm-rate ~6%/hop attenuates deep emitters);
  winding_set leaves bondTick=0 — authored structure is
  detectably ageless vs grown structure.
  Conducted charge force: `qChargeKick` (shift 0-15) — charged odd
  cells on a committed conduit push along the bond axis signed by
  the charge product (like repels, unlike attracts), k=min|q|>>shift
  on the axis's 4 AXP pairs, ev58 counts impulse. `qChargeRange`
  (0-31) = BFS depth over the committed even-cell graph — force at
  range ALONG the wire (push lands on the entry face). Measured:
  +/- converge, +/+ separate, broken wire = dead static, chain of
  +q expands from the ends. AUTHORED (unfunded) like qTension.
  Harness: charge-kick.mjs. RECORDS RIDE THE BODY: charge,
  localTime (proportional), phase + bondDist (whole, bondPar rule)
  now hand off with the mass relay — before this, a moving body
  left its charge/tau/oscillator state home. bondTick stays: site
  birthday is provenance, and staying is what makes the trail.
  CONDUCTION: `qChargeFlow` (shift 0-15) = charge records diffuse
  odd->odd down their signed gradient across committed conduits
  (mass stays home) — ev60 = charge in transit. `qChargeHeat`
  mints receiver heat k>>shift (Joule analog, authored).
  MEASURED: I ∝ V (R const), R = L*2^shift exactly, series
  current uniform (Kirchhoff), linear potential profile, RC
  discharge conserves Σq, broken wire = no through-current (stub
  still charges to ~V), parallel branches: I_AB = I_A+I_B exact.
  `qHeatPump` (rate 1-511) = FUNDED EMF: heat+bondPar cell pumps
  charge uphill along its committed axis, pays 1 heat/unit (ev61)
  — ring circuit holds EMF until battery dies; ~3/4 shorts back
  through the pump cell (no internal resistance → diode wanted).
  `qPumpCarnot` (default 0) = the engine with a 2nd law: work w
  must reject r=w·hc/(hp−hc) heat onto the cold-side partner so
  η=1−hc/hp exactly; isothermal ⇒ refuses (ev65 = tithe). Measured
  η_pump 3.6–7.5% tracking the local bound; sink fills → stalls.
  MAGNETISM (flux register): charge RECORD is blind to current
  (72.8/72.4/74.8 |p|/tick under reversal), but `flux[3]` — the
  cell's signed recent charge throughput per axis (EWMA ~1/32) —
  sees motion. `qMagKick` dots endpoint fluxes on a conduit:
  parallel attract/antiparallel repel (Ampère, ev21) — measured
  wire-wire ±15.3k vs gravity baseline, and a current-element
  probe ±1800 with v=0 => F=0. Conductive junctions self-attract
  (link flux is a parallel element) — isolate probes with a
  diode. `qDiode`: conduit bondPar!=0 conducts one-way (forward
  128.0/reverse 0.0); polarized pump flanks kill the battery's
  internal short (I 2.0→6.7, EMF ±14→±80). AXP NOTE: kick writes
  must scale per-pair by QChannelVec[2e][axis] — y/z axes have a
  flipped member (fixed; x was always right). Harness:
  charge-circuit.mjs.
  RANGE + INDUCTION: `qMagRange` BFS-walks committed evens to a
  flux-bearing terminus (ghost cells count — no charge needed):
  Ampère at range measured ±156/tick, dead for dead-end/passive/
  broken controls. `qMagInd` + `fluxP[3]` (last-tick snapshot —
  the dI/dt register): partner CHANGING flux drives a Lenz-signed
  EMF pushing self's charge along the partner's current axis —
  ramp => 8/tick induced (=dp>>ind exact), DC => total silence,
  release => +320 reverse spike. Conducted E<->B loop closed
  both ways; still no free-space radiation by construction.
  WAVE: an induction chain self-propagates a disturbance ~1
  hop/tick (causal speed); `qMagInd` sets gain — ind=3 dies in
  2 hops, ind=2 under-damped wave + ringdown, ind=1 saturated
  period-2 limit cycle at the int16 rails. Carriers required —
  transmission-line wave, NOT vacuum light. Pinch: driven
  links self-attract reversal-invariantly, slope exactly 2.00
  (Bennett I^2). `qIndLoad` debits partner flux by dir*k —
  funded EMF, primary sags −8.4% (reflected impedance,
  --mode=tload). Pinch confinement FAILS honestly: interior
  cells in balanced equilibrium, ends neck off — the
  sausage-instability analog (--mode=pring|pwire).
  `--mode=pinch|wave|faraday|magrange|tload|pring|pwire`.
  VACUUM POLARIZATION (`qVacPol` + `fluxV[3]`, --mode=wavevac):
  flux[] on an even cell is the field-orientation state (the
  poling of bare committed structure — no charge/mass needed);
  fluxV[] is its conjugate wave momentum (Laplacian over
  committed even neighbors). Carrier Δflux poles the conduit;
  the conduit itself is an induction source under qMagInd
  (field→carrier EMF on every touching massive odd cell).
  MEASURED: dispersive packet crosses a 21-even EMPTY line at
  ~0.4 even/tick, reflects+rings at a break, detector responds
  only at causal arrival (t≈55 for 20 links) — "light" as a
  propagating local state-change riding committed structure
  (waveguide, NOT free-space radiation). Strobe test (wmerge
  --strobe): pulsed drive can't creep — yield is a per-tick
  threshold, not an integral; needs a momentum-accumulator layer.
  FIELD FORCE (ev26): qMagKick dots cell flux against the
  conduit's own poling — the medium is a mechanical terminus
  (calibrated ±78 exact at fpush). Field walls stabilize a
  pinch-eroded wire interior (8 contiguous vs 7 gapped at
  B≈pinch; walls >pinch erode ends themselves; uniaxial — ends
  escape diagonally). --mode=fpush|fwire.
  VESSEL (fsheath): full conduit cage (transverse sheath + end
  caps) poled anti/aligned holds 8 contiguous cells — the
  pressure-vessel geometry works; self-poling RUNS AWAY
  (aligned write = wrong sign for a bottle; even-flux >>6
  decay bounds it, still terminal). STRAIN (qFieldReact,
  ev27): kicks deposit counter-impulse in conduit fluxV,
  press debits it back — verified delivering, but symmetric
  internal forces cancel on shared conduits (no free creep)
  and pinch erosion is rare threshold kicks, not steady force.
  --react flag on wmerge/fsheath.
  POLING WRITES: qVacPol=±s writes carrier Δflux onto conduit
  (negative = diamagnetic/Lenz sign) — history-driven, runaway
  prone. qPolProp=±s relaxes conduit toward ± carrier's LIVE
  flux (field ∝ I) — stable, but self-written amplitude caps
  at ~I vs the ~10x-I a working vessel needs. REACTION PRESS
  verified: asymmetric fill (rfill --hold=N pulses a field,
  tail-work = ev27 delivered after field death; react=1 =
  perfect elastic reflector). Debit is capped 4t<=|fluxV| —
  uncapped shift<2 minted momentum (limit cycle).
  moore26_fluxv_get/set exported for reservoir probes.
  WALL/STRAIN — REGISTER SPLIT: winding[] = transit HISTORY (free
  bookkeeping, never spendable); fluxV = PAID momentum only
  (FIELD_REACT counter-impulse + denied-hop absorption; unpaid
  face-touch/transit-wake writers removed — a successful crossing
  leaves no strain, momentum[be] is only a routing ticket ~1-3).
  qWallStall = lane fatigue: fuse test wear+1 >= stall (this
  attempt counts), denial wears +1 (ratchet) and absorbs pd into
  fluxV 1:1. MEASURED WIN: --wall=1 --stall=4 holds 9/9 cells
  200t incl. x9 terminal, flux = no-pinch control — traffic-
  induced rigidity, no field/vessel needed. CAUTION: debiting
  carrier momentum at NON-denial sites jams charge (yield is
  binary — tolls can only jam, never brake).
  fsheath --wall=N --stall=M. CREEP (qCreepYield + NodeState.creep,
  ev64): the carrier-side pressure register — +1 per denied relay,
  rides body on hop, at yield the cell ruptures through the worn
  lane once (plastic flow). creep=4 leaks, creep=50 holds ~50t —
  tunable rupture strength vs stall's fatigue rate = a stress-
  strain curve. moore26_events() must read i<80 for ev64.

`npm run docs:build` fails on Windows (cmd.exe can't parse `mkdir -p`
in the wasm:build script). Run `npx vitepress build docs` directly, or
run inside a Linux container.

## weyl (Engine v4 — relativistic chiral bispinor + U(1) holonomy)

- `src/weyl.c` + `src/desc_clean.[ch]` — 336B `NodeState` (v4.2.0,
  `a891008`): Q1.20 int32 chiral bispinor `psi[8]` + int64 `A[3]`
  U(1) link phases + int32 `E[3]`/`J[3]` + `waveRem`/`rhoDamp[2]`/
  `jRem[3]`/`rhoRem0`/`rhoExt` Gauss bookkeeping + `uint64
  localTime` + species-1 `psi1[8]` + `W[3][4]` SU(2)_L links +
  `H[4]`/`PiH[4]` site Higgs + `EW[3][3]` chromoelectric field +
  `alpha`/`alphaC`/`alphaS`/`phiVel` lapse sector. Strang-split
  Dirac w/ Peierls phases, temporal-gauge Yee Maxwell (2 substeps,
  unified c=1), optional compact-Wilson `B_sin` LUT branch
  (`weyl_compact_u1`), exact int Gauss law, dynamical YM+Higgs
  `ym_substep` pair, fermion weak-current `j_W` backreaction,
  contractive C_perp alpha-shift + per-site alpha coin +
  alpha-Maxwell + self-sourced `grav_substep`, `desc_clean` bridge
  on lattice sites (`weyl_desc_attach/ptr/tick`,
  `weyl_decoh_clock`, `weyl_coh_site`, `weyl_divB_compact`).
- Native gate: `gcc -O2 weyl.c desc_clean.c test_weyl.c -lm && ./tw`
  — certs W0-W35 (`weyl M1-M14 certs` banner, `ALL CERTS PASS`).
  Full bundle: `node script/verify-weyl.mjs` (native certs + numeric
  gates + `script/weyl/parity.mjs` bit-parity + `weyl_gitrev`).
  Wasm: `docs/public/wasm/flux/flux.js`, factory `createFlux`,
  `-DWEYL_REV` = last commit touching weyl.c. Monograph:
  `docs/weyl-findings.md`.
- Traps banked by M3.1: `dc_kick_nbr` needs a FRESH `ni` per tick
  (constant ni = finite-bath X_bath toggle, recurrence not
  decoherence); `dc_dict_union` merges birth tags (< DC_BATH) before
  bath tags or bath crowding silently drops birth tags at
  DC_NDICT=16; `dc_remap_rec` must DROP terms with non-identity
  Pauli on unmapped tags (silent X->I collapse otherwise); single-
  Pauli settings cap CHSH at S=2 — use the Horodecki T-matrix bound
  2*sqrt(u1+u2) for S_cond; a +-P plaquette ring is closed-gauge
  (divB_compact==0 guaranteed) — monopoles need fractional-flux
  (1.2P) plaquettes. `weyl_psi_get` returns uint32 — JS must
  `>>> 0` / `BigInt(x)&0xffffffffn` before hashing.
- `dc_*` internals are NOT exported from the wasm bundle by
  convention (matches bravais3) — harnesses use `weyl_desc_ptr`
  raw memory + `weyl_desc_tick`, and `weyl_ae_set/gauge_cob` take
  i64 args (pass BigInt from JS, WASM_BIGINT=1).
- M4 spec catch: chiral SU(2)_L goes on the `(psi_L, psi1_L)`
  FLAVOR doublet (commutes bit-for-bit with shift projectors
  P±a), NEVER on the `[L0,L1]` spin indices (breaks shift
  contractivity + spin-momentum locking).

## Mechanism audit — inversions + feedback loops (session findings)

**Inversions** (where a mechanism's sign/direction flips vs intent):

- `qAlignGate` on `dd` — self-defeating: gate reads surface `dd`,
  emission erodes the same axis → evaluates an eroded compass.
  Lesson: coherence source must be a history record, never a
  spendable ledger.
- Wind/ram — windward face accretes the OLD crust (5.7x fossil
  skew): inverted vs nature's leading-face erosion. In moore26
  the leading edge is a museum, not a wear surface.
- "Mass is frozen time" → inverted: interaction freezes time,
  quiet knots tick at max. Under `qMassCap` it inverts again:
  mass IS accelerated time (heavier = faster clock).
- Knot "spin" — jam, not vortex: `dd` is a frozen directional
  imbalance, zero live circulation on all 4 plaquettes, Meissner-
  locked under feed. Spin = structural handedness, not motion.
- `qEvapShift` dial direction — higher shift = WEAKER tax
  (shift divisor, not strength). Sweeps must invert the dial.
- Drift `>32` floor — donors stayed committed → knot GREW into
  its momentum direction (accretion creep) instead of walking.
  Fixed: donors may shed below floor → trailing edge de-binds.
- `momentum` copy bug — `nn->momentum = n->momentum` duplicated p
  per drift (a pump). Fixed: moved unit carries `p/w` share —
  total p conserved exactly.

**Feedback loops** (self-reinforcing or self-stabilizing cycles):

- Bond bootstrap (positive): dd-biased emission → ACK rail-paving
  writes `bondDist` on the dominant axis → `qAlignGate` accepts
  preferentially there → more bonds on that axis → axis
  self-polarizes. Emergent, seed-independent (bit-identical on
  symmetric seeds).
- Chirality lock (positive): first confirmed bond sets `bondPar`
  → `qParGate` accepts matching helicity → same-sign bonds grow →
  handedness locks in. Self-polarizing spin filter.
- Dissipative growth (bounded): structure → opacity → accretion →
  more structure, bounded by mass tax → ~42k Prigogine plateau.
- Ramjet ceiling (negative): emission recoil → translation, but
  ambient accretion grows mass faster → v→0. Motion starves its
  own engine.
- Vacuum freeze (stable fixpoint): zero traffic → chunk not in
  active ledger → node unprocessed → no evap/emission → stays
  quiet forever. A pure-vacuum knot is off the causal ledger —
  not just stable, unprocessed.
- Mass tax gates: the evap tax lives in Phase-6 emission —
  needs site_level≥2 (committed winding) + channel pick +
  density-refusal pass. Bare mass cells NEVER evaporate
  (compress-probe: 64800/cell inert). `qGravRad` multiplies the
  drive by local mass gradient — interior flat-field cells
  immune; lone emitters self-quench by exhaust congestion.
- `qPackPress` (0=off): elastic degeneracy at refused mass
  handoffs. Legacy pays destination FULL p even on refusal —
  a saturated wall inherits the kick and walks (ghost momentum).
  With pp on, p hands off proportional to moved mass (k/m, like
  charge/localTime) and the refused share splits:
  (back*pp)>>4 banks as counter-strain on the shared conduit's
  fluxV (qFieldReact springs it back), rest stays as source
  back-pressure. FIXTURE RULE: mass must sit on ODD-parity
  cells only — mass+winding on one cell runs the mass<->winding
  capacitor (reads as a leak: mass bleeds ~8/t into winding).
  Edge-element press, not face: a face hop's conduit index IS
  its destination (undeliverable strain on odd cells).
  compress-piston.mjs is the clean probe.
- Congestion dilation (clock): load → armed full → free_=0 →
  tau frozen — bound matter's own traffic taxes its clock.

## Zoo census — verified stable species (1500 quiet ticks, evap on)

single-pair 780W/1mode · two-mode 1560W/2modes · THREE-MODE
2340W/3modes (multi-mode bound states are a real family — not
forced to collapse) · dd-biased 520W (sheds 57% mass to tax,
structure intact) · charged · big-mass exact (2600=200x13) ·
thin-27 stable at commit floor. All survive quiet vacuum.

`momentum[13]` (int32, off 512 via nodeOff): conserved Noether charge of
translation — written only by force (ev43 recoil, confirmed-offer
direction), read by `qMomentum` drift, never spent by it.
NEWTON-1 VERIFIED: trailing-boundary donor predicate (shed only
when the -p neighbor is uncommitted) makes the knot WALK on
stored p — monotonic +0.35 cells over 2000 vacuum ticks, and
v scales with qMomentum (+0.18/+0.08/+1.42 at 32/64/128).
Bonus: p grows during coast — the knot self-thrusts on its own
asymmetric ev43 evaporation (radioactive-recoil rocket).
Drift sheds winding+mass into massFlight (audited capacitor
channel); the Phase 1c launch rides the p-axis when qMomentum
is set (dd = structural compass, p = trajectory).

## Momentum arc — the timescale verdict (measured, not assumed)

Trusted mechanics (verified): momentum[13] conserved int32, force-
only writes, proportional transfer, trailing-boundary predicates,
p-launch, boundary-aware capacitor tilt, boundary-selective confirm,
boundary exemption from density throttle.

Gate chain to excited-state processing: site_level>=2 (vol>=128) ->
75% lifetime skip -> density throttle -> qGroundFloor=512. Ground-
state knots are inert to the whole section (ev43=ev29=0 explained).

THE REAL CONSTRAINT — speed hierarchy: 1 hop/tick = c at 0.1fm.
A composite's internal dynamics cycle at ~1/tick; ANY transport
running near that rate asks the structure to relocate at ~c and
guarantees shred/sprawl/park. Coherent translation requires
v_drift << v_relaxation (knot re-forms on ~10-100t timescales —
measured live-cell growth 63->171/500t). The +0.35/2000t creep was
the correct regime; every "faster" mechanism pushed toward c and
failed. Knots are position-anchored attractors — transport-based
locomotion equilibrates; translation must be slow re-centering.

Both-buffer rule: ALL at-setters write grid_current+grid_next
(rescan_live reads next only — single-buffer seeds are invisible
on alternate ticks).

## The ontology arc — ledgers, processes, quanta, matter lattice

Knots are LEDGERS (transaction records — immortal, anchored).
Rings are PROCESSES (live circulation — anchored, flow cancels).
Packets are QUANTA (travel but die — pure exchange) — read-only
broadcasts: energy never travels, receivers elect their own
conserved transition (confirm/decline message-pair).
Odd sites are the MATTER lattice (mass fully pinned).

Gate chain: site_level>=2 (vol>=128) -> 75% skip -> density throttle
-> qGroundFloor=512. Ground-state knots are inert (ev43=ev29=0).

The relay arc: odd->even emission fires (ev59), but massFlight
rides even->even edges into bare vacuum and never lands (catch_
needs existing structure). Migration needs a guided landing —
the odd destination attracting the flight — still missing.

tau_relax ~100t (v_drift << v_relax = coherence budget).

## Canonical parity-state map (target architecture)

ODD sublattice = being (sustained state, never transports):
  mass          bound volume — the ledger of being
  momentum[13]  matter's conserved motion (matter-p)
  localTime     proper-time accumulator
  workAge       cumulative transaction work
  bondTick      formation provenance
  bondPar       chirality record
  charge        static polarization
  structural heat/strain

EVEN sublattice = doing (event state, the transport graph):
  packet[*]     quanta in flight
  incipient[*]  armed negotiations (+Nu/Born/Par)
  massFlight    in-flight mass exchange
  chargeFlight  in-flight charge
  winding[c]    channel-commitment HISTORY — the record of doing,
                lives with the events it records
  momentum[13]  FIELD momentum (the medium's drag — distinct
                semantic from odd matter-p)
  phase         Jacobi wake / interference clock

Ambiguities to resolve in a bipartite refactor:
  phase    — both lattices use it; different semantics (wake vs clock)
  heat     — split: even=ambient friction, odd=structural strain
  winding  — currently lives on both parities; target: even-only
             (the knot's skeleton is its transaction records, which
             stay where the transactions happened — a migrating knot
             writes NEW history at the destination, doesn't carry it)

Consequence: bound structure resolves to odd-mass + even transaction
records co-located — a knot = matter sites embedded in the record of
their own exchanges. The relay already approximates this (odd->odd
clearing books incip on the conduit).

This is likely the moore26 engine's expiration date: a successor
engine with a bipartite NodeState (two node types or parity-indexed
SoA) would enforce the split in hardware, not via IS_EVEN gates.
moore26 remains the prototype that measured the split was real.

## Session transcript tooling

`script/transcript.mjs` — extracts verbatim assistant messages from the
Devin session store (`~/AppData/Roaming/devin/cli/sessions.db`) into a
single `logs/transcript-<a>-<b>.md`, plus a repo file inventory. Uses
`node:sqlite` (Node ≥22). The DB is large — content-substring lookups
take ~30 s; prefer `--anchor` when the node id is known.

```bash
# from a prompt substring (LAST user match; add --first if a later
# prompt re-pastes the same text), through the next user prompt:
node script/transcript.mjs \
  --prompt="lattice deviations" --first \
  --until-prompt="transcribe all assistant"

# explicit node range + inventory cutoff (recommended):
node script/transcript.mjs --anchor=178255 --until=178311 \
  --since="2026-12-22T10:13:10-08:00"
```

- Output: `** i **` heading + verbatim content + `---` per message,
  deduped by `message_id` (streamed rows collapse to latest content).
- `--since` (ISO or epoch s) sets the file-inventory cutoff; default is
  the anchor prompt's `created_at`. Inventory = every file under cwd
  with mtime ≥ cutoff, skipping `.git`/`node_modules`/`dist`.
- To find anchor node ids: query `message_nodes` filtered
  `json_extract(chat_message,'$.role')='user'`; `created_at` is epoch
  seconds (UTC). UI display times are local — convert before matching.
