---
title: "The Price of a Fact: Entanglement and Measurement on an Integer Grid"
description: "The Bell wall earned the hard way, and the accounting rule the integer lattice supplied: a fact only becomes real when the local environment pays for it in heat."
audio: /audio/price-of-a-fact.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Price of a Fact: Entanglement and Measurement on an Integer Grid

In 1982, Richard Feynman asked a room full of physicists and computer scientists a deceptively simple question: if you want to simulate nature accurately on a computer, can you build it out of local, classical parts? His answer was no. Nature is not classical, he warned, and the moment you try to build a universe out of independent local boxes talking only to their neighbors, quantum entanglement will break your machine.

A programmer who tries to build a toy universe from scratch finds out how right Feynman was almost immediately. The natural starting point is a 3D grid of fixed-size memory cells. Every cell holds a small stack of whole numbers, no floating-point decimals, no infinitely divisible coordinates, and a strict speed limit of one hop per tick.

Surprisingly, that simple setup clears almost all of classical and weak-field relativistic physics on its own. In our current integer lattice, a fixed 384-byte record per cell reproduces cyclotron orbits, electric repulsion, light bending, gravitational time dilation, and frame dragging without a single hardcoded force law. Waves simply hop across links that store twist angles and local tick rates.

Then you walk straight into Feynman's wall: quantum entanglement and measurement. Most computational models take one of two exits here. Either they try to outsmart Bell's theorem using clever local hidden variables (and fail, or accidentally smuggle in a hidden signal), or they give up on spatial locality and allocate a giant complex matrix spanning the entire universe.

We ended up finding a middle path by refusing both exits. Instead of copying textbook particle tables or bolting on an external measurement oracle, we kept testing simple local integer rules against real laboratory bounds until the grid itself told us what was missing. Along the way, we stumbled onto a concrete accounting rule for what a "measurement" actually is: a fact only becomes real when the local environment pays for it in heat.

## Earning the Bell Wall the Hard Way

In 1964, John Bell turned a decades-old philosophical debate into a blunt arithmetic test. Imagine a source that creates a linked pair of particles and sends one to Alice and one to Bob, far enough apart that no signal at light speed can cross between them before they finish measuring. Each picks one of two analyzer angles and writes down a `+1` or `-1`. Combine the four angle combinations across many runs, and you get a single correlation score called $S$.

Bell proved an absolute speed bump. If Alice's particle and Bob's particle each carry their own private list of local instructions, no matter how sophisticated the rules or how much memory you pack into each cell, $S$ can never beat `2.000`. Real laboratories routinely measure $S = 2\sqrt{2} \approx 2.828$.

We did not try to talk our way around this ceiling. In our first grid engine, every honest run where Alice and Bob were kept out of light-speed contact slammed straight into `2.000`. One early experiment did jump to `3.373`, which looked thrilling until an audit exposed a slow classical phase wire quietly leaking across the grid. Cutting a three-cell moat between Alice and Bob snapped the score right back to `2.000`.

Our second engine, built out of finite 3D spinor orientation frames, mapped the exact cliff from both sides. Measure one cell sequentially in time at different angles, and the correlation easily crosses the classical ceiling (`2.837`) because the first read physically disturbs the state. Measure two entangled cells separated in space, however, and inspecting Alice's cell alone or Bob's cell alone always reads `0.000`.

Computer scientists who work with error-correcting codes have seen this exact geometry before. In an eight-site distributed quantum code, measuring any single storage site yields pure static because no single location holds a readable bit of the message. The logical state lives strictly in the correlation between sites. Our grids forced us to accept that same lesson empirically: a private per-cell variable list can never hold spatial entanglement.

## Receipts That Ride the Wave

The textbook cure for this is to merge every particle into a single global complex state vector. For an engineer, that comes with a steep cost. The memory explodes exponentially with every added particle, and worse, the math sits in an abstract global space where physical distance disappears. Even if you store two entangled bits inside a boundary code and move their spatial pointers apart, the correlation stays intact only because the code sits outside the spatial grid, which gives logical no-signaling without explaining how entanglement physically propagates inside a light cone.

We wanted something strictly local, causal, and free of floating-point math. Instead of a global state vector, our engine attaches a compact 256-byte integer record to each moving wave packet. Think of it as a cryptographic receipt rather than a global spreadsheet.

When two waves meet at a cell, their receipts mint shared integer birth tags. Inside, each receipt stores a short list of whole-number operator terms at fixed-point precision over a small 16-slot tag dictionary. If environmental noise crowds the dictionary, the engine always protects shared birth tags first and drops overflowing noise terms instead of rounding them back up. That choice came from an early audit catch: sloppy overflow can silently fabricate correlation, whereas dropping terms guarantees that noise only ever weakens a record, never strengthens it.

Two strict rules tie these receipts to physical space:

First, receipts cannot teleport. On every tick of the grid, each receipt rides its own wave's local energy flow, moving at most one cell per tick. If the wave empties into vacuum, the receipt stalls in place. If a spinning mass drags spacetime nearby, the receipt gets swept along with the current.

Second, gates only fire on physical contact. Take two completely independent entangled pairs, `(A, B)` and `(C, D)`, and launch the inner partners `B` and `C` head-on across the grid while leaving `A` and `D` untouched at the edges. Only on the exact tick when `B` and `C` land on the same cell (or cross the same link head-on) does a local swap gate act on those two colliding receipts alone.

After the collision, an exact byte-level memory check confirms that the distant receipts `A` and `D` did not change by a single bit. If you test `A` and `D` blindly without knowing the collision outcome, their correlation is `0.0000`, so zero information traveled faster than light. Once you sort the data by the 2-bit classical message announcing which of the four collision outcomes occurred, all four groups hit the exact quantum ceiling of `2.8284`. Aim `B` and `C` onto offset lanes so they miss each other, and zero swaps happen.

Because these receipts ride real waves across the grid, they inherit Einstein's relativity automatically. A massive particle on our lattice is built from two massless chiral halves (left-handed and right-handed) constantly trading places at a frequency set by its mass. When a packet sits still, its entire speed budget goes into that internal handshake clock. When it accelerates across space, less budget remains for trading places, so its internal clock slows down by the exact relativistic factor $1/\gamma$.

Rather than ticking off a universal wall clock, each receipt ages according to that local internal clock, slowed further by any local gravity well. Put two identical entangled pairs in the same noisy environment for 150 ticks while accelerating one of them with an electric field: the resting twin decays below Bell's classical ceiling (`1.940`), while the moving twin still violates it (`2.129`). In a 50-tick free-flight test, the flat-space resting twin drops to `1.738`, while both the twin parked inside a gravity well (`2.112`) and the fast-moving twin (`2.276`) stay quantum.

## Baths, Clicks, and the Dragon in the Garage

This brings us to the awkward chapter in almost every quantum mechanics textbook. For two hundred pages, waves evolve smoothly and reversibly. Then someone says the word "measurement," the wave collapses, and nobody explains what the detector is made of.

We banned outside measurement oracles completely. Any instrument on our grid has to be built from the exact same 384-byte cells as the fields, living under the same strict integer bookkeeping. That rule rests on two stubborn accounting habits we learned the hard way in earlier builds: never silently round leftovers away (park every dropped scrap in an explicit remainder bank), and never let a cell borrow energy on credit.

To see what falls out of that wallet, it helps to define three everyday words we use for the mechanics: **bath**, **click**, and **funding**.

A **bath** is simply a local wallet of disorganized heat. Every cell holds an integer heat counter. When integer math trims tiny fractions off a moving wave, those leftovers accumulate in a remainder bank and settle into whole units of local heat. "Cold vacuum" means every cell's heat wallet sits at zero. A "warm bath" means the cells inside an instrument carry positive heat ready to be spent on work. If a cell wants to broadcast a signal, curve local time, or fire a detector, it has to pay out of its own wallet right then and there. If the wallet is empty, the cell refuses.

A **click** is an irreversible, latched record. Think of a Geiger counter ticking or a camera pixel latching a hit. For a detector cell to fire a readable click, it has to lock a fixed threshold of energy (the latch price) out of circulation and into a permanent latched-record ledger.

**Funding** is who pays that latch price. When a faint wave reaches a detector cell, the wave's own energy usually falls short of the full latch price, leaving a deficit. To complete the click, the detector cell has to pull whole units of heat out of its local bath wallet to cover the difference.

In an early version of the engine, we still had one cheat code left: a hardcoded dial telling a clicking detector how hard to scramble a passing entangled receipt. We decided to delete that dial and derive the scrambling angle directly from the settled bill: the fraction of the latch price that the local bath actually paid.

Deleting that dial taught us a sharp lesson in self-auditing. On our first try, we mapped the bath-funded fraction onto a half-turn (`0` to $\pi$ radians). A code review caught an embarrassing inversion: at 100% bath funding, the rotation hit $\pi$, where $\sin(\pi) = 0$, which meant paying the full thermal bill erased *nothing* at all. Fixing the map to the monotone quarter-turn leg (`0` to $\pi/2$) sealed the arrow of time so that more heat paid always means stronger erasure.

Once that fix landed, we ran an 80-pulse test against a detector sitting on one half of an entangled Bell pair (`S = 2.828`) across four different wallet settings. The result turned out to be Carl Sagan's famous "dragon in the garage" test written in integer arithmetic. Sagan asked what the difference is between an invisible, weightless, heatless dragon living in your garage and no dragon at all. Here, the question became: if a detector fires without drawing a single unit of heat from the environment, leaving zero thermal wake behind, did the universe actually record a fact?

* **Cold vacuum (empty wallet):** The arriving wave cannot cover the latch price alone, and the cell has zero heat. The detector refuses all 80 pulses. Zero clicks occur, and the Bell pair survives untouched at `2.828`.
* **Self-funded clicks (zero bath deficit):** Make the arriving wave bright enough to pay the entire latch price by itself. The detector fires `39` times and latches real records. Yet the Bell pair stays completely untouched at `2.828`. A click the environment did not pay for leaves no thermal wake and cannot erase quantum correlation.
* **Partial bath funding:** Lower the wave slightly so the bath has to chip in roughly a tenth of the bill. The detector fires the same `39` times, and the Bell score drops partway to `2.067`.
* **Full bath funding:** Let the bath pay nearly the entire latch price. The detector still fires `39` times, and the quantum correlation collapses completely to `0.000`.

All three firing runs logged the exact same `39` clicks. Clicking alone does not collapse entanglement. Spending local heat into the environment does. That is Rolf Landauer's principle (that irreversibly recording or erasing information carries an unavoidable heat cost) operating as plain integer accounting inside one ledger.

## Paying to Watch Which Way the Wave Went

Feynman loved using the double-slit experiment to explain the core mystery of quantum mechanics: a particle acts like a wave and produces bright and dark interference fringes only as long as nothing in the universe records which path it took. The moment you put a lamp behind the slits to peek at the path, the interference vanishes.

On our grid, you can test Feynman's lamp directly, and you get to see what the electricity bill does to the fringes.

Split one carrier's path history into two sibling branches riding opposite directions around a closed loop. As each branch hops around the ring, it tallies up the magnetic link twist along its path. When the siblings reunite on the far side, they merge and publish probabilities at two output ports. With nothing watching the loop, dialing the enclosed twist from `0` to $\pi$ sweeps the output port smoothly through `1.000`, `0.854`, `0.500`, and `0.000`, giving full wave visibility (`V = 1.000`).

Now place a gentle, non-absorbing which-path sensor on one arm of the loop. Unlike an absorbing click detector, this sensor lets the wave sail right through. It only tags the passing branch's path receipt, settling its energy bill out of its local heat wallet.

At the end of the run, we read two independent numbers: how much wave interference survived at the merge (visibility, $V$), and how much which-path knowledge landed in bath-tagged terms (path distinctness, $D^2$). Quantum mechanics predicts a strict budget between them known as Englert's complementarity relation: $V^2 + D^2 \le 1$.

We never dial a "measurement strength" knob. We only change how much local heat the bath pays across the sensor's `88` sensing events:

* **Cold sensor (empty wallet):** All `88` sensing attempts are refused for lack of funds. Visibility stays `1.000`, path information stays `0.000`, and $V^2 + D^2 = 1.000$.
* **Self-funded sensor (zero bath deficit):** All `88` events fire on the wave's own energy with zero heat drawn from the bath. Visibility is still `1.000`, and path information is still `0.000`. Unpaid peeking buys zero knowledge.
* **Partial bath funding:** The bath pays part of each latch. Visibility drops to `0.573` while path information climbs to `0.671`. Check the budget: $0.573^2 + 0.671 = 1.000$.
* **Full bath funding:** The bath pays the full latch. Visibility collapses to `0.001` while path information hits `1.000`.

Through all four runs, the carrier's remote spin Bell pair stays completely intact at `2.828`, because the which-path sensor only touches path records, never spin. Replace that gentle sensor with a single-site funded absorbing detector that touches spin, and the spin pair collapses cleanly to `0.000`.

Finally, run John Wheeler's delayed-choice quantum eraser. Instead of letting the passing branch spend heat into a thermal bath, let it hand its path tag *reversibly* to a clean local quantum memory register mid-flight, paying zero heat. When the two arms reunite, the interference fringe is gone (`V = 0.000`, equal `0.500 / 0.500` ports) because that local memory register now holds the which-path mark.

Because zero heat was spent, the mark is still reversible. *After* the two arms have already merged, reading that memory register in a rotated basis sorts the outcomes back into two complementary interference fringes at `+1.000` and `-1.000`. Repeat the exact same experiment, but let that memory register spend heat into a warm bath before you rotate it. The recovered fringes drop dead to `0.000 / 0.000`. You can erase a reversible tag; you cannot un-spend heat that has already settled into a bath.

## Where the Books Stop (Try to Break It)

Sagan's core rule of science is that you have to try to shoot your own claims down as aggressively as anyone else would. Just as important as what this integer grid reproduces is where it openly stops:

* **This does not defeat Bell's theorem with classical variables.** Our relational receipts carry a compact, non-classical operator algebra in integer arithmetic. The grid does not claim local hidden variables beat `2.000`. It measures the smallest local, causal, float-free bookkeeping layer needed to reproduce Tsirelson correlations, entanglement swapping, and funded erasure without a global complex state vector.
* **Bookkeeping fringes are not raw wave height.** In our separate two-port Aharonov-Bohm experiment, interference shows up directly in the raw wave intensity hitting physical absorbing detectors. In the branch-tag eraser above, the output ports report the recombination overlap of indistinguishable branch histories rather than raw wave height, and the Born rule enters through intensity-weighted detector thresholds rather than emerging from a many-body wavefunction.
* **The temperature scale was the open problem, now closed (v5.4).** Erasure tracks the exact shape of Landauer's principle (zero heat paid means zero erasure; more heat paid buys more erasure), and the lattice now carries a calibrated temperature: a microcanonical demon bath built from the same heat wallets and remainder banks gives three independent thermometers that agree within ~2% (site-mean demon energy, the exponential slope of its distribution, and field equipartition), and a live detector fires at the Boltzmann fraction $2^{-c}$ for latch price $E_{\mathrm{res}} = c\,T \ln 2$, crossing 50% at the Landauer point. What is still missing is an SI anchor: the temperature lives in lattice units, not Kelvin.
* **One authored aging dial survives, but no longer does any work.** Warm-bath record aging still accepts one declared coupling parameter, but with the thermal bath switched on and that dial set to zero, the heat wallets' own fluctuations age a moving record enough to cross the Bell bound at rest, while a boosted twin ages slower in proper time. The parameter stays on the ledger; it is no longer load-bearing.

Nothing here asks you to take a Standard Model particle table on faith, and nothing asks you to trust an unverified claim. Every number above is pinned to a single reproducible build whose native C binary and browser WebAssembly binary match bit-for-bit.

## Implementation Rosetta Stone

For programmers and physicists who want to inspect or break the exact code behind every plain-English phrase in this essay, every concept maps directly to committed source symbols:

| Plain-English concept (this essay) | Engine symbol, file, or verification gate |
|---|---|
| Integer lattice engine & 384-byte cell record | `src/weyl.c` (Engine v5.5, commit `967ed74`), `struct NodeState` (`_Static_assert` at 384 bytes) |
| Earlier Bell-wall engines (Papers I & II) | `moore26` (`S = 2.000` spacelike ceiling, `3.373` wire catch); `bravais` ($O_h^D$, $LG_4 = 2.837$) |
| Compact relational receipt (256-byte integer record) | `src/desc_clean.c`: `DCRec`, `DC_BYTES = 256`, `DC_Q14 = 16384`, `DC_NDICT = 16`, `dc_birth_tag` |
| Contractive overflow rule | `dc_dict_union_into` (birth tags first) + `dc_remap_rec` (drops unmapped non-identity terms) |
| Causal flux-guided receipt transport | `WDC[16]`, `desc_hop_phase()`, `WDC_REM` riding species link flux `T0A` + frame drag `beta` (`W30a`) |
| Local collision swap gate & exact memory check | `dc_cnot` + `dc_hadamard` on colliding slots; outer wings verified by `memcmp` (`W10`, `W30c`) |
| Relativistic internal clock & proper-time aging | Chiral overlap `coh` ($|\langle L^\dagger R\rangle|$) scaled by lapse `alpha`; `weyl_decoh_clock` (`W11`, `W30b`) |
| Strict wallet, local heat bath, and zero credit | `STRICT_THERMO` (`weyl_strict_thermo`), `heat`, `waveRem`, `resid_total == 0`, `wave_mints == 0` |
| Absorbing click detector & latched record ledger | `WALL_DET` (`0x01`), `det_phase()`, `detClicks`, latch price `E_res`, `DET_LATCHED`, `DET_STARVED` |
| Bath deficit & derived scrambling angle | `def = E_res - ew`, `ang = def * 64 / E_res` (replaced deleted dial `DET_KICK_ANG`; `W28`) |
| Microcanonical demon bath & calibrated temperature | `weyl_therm_on`, `therm_phase` (pure `schw_hash32` proposals, signed purse `heat·W_QUANT + waveRem`), `weyl_therm_acc/_rej`, `weyl_demon_mean` (`W36`) |
| Dial-free thermal aging of moving records | `THERM_DH` accepted-move ledger (4-corner split), `DESC_BATH_SH = 0` (`W36c`/`W37e`) |
| Sibling branch split & enclosed link twist | `weyl_desc_split`, `WDC_SIB`, `WDC_PHASE` accruing Peierls link phase `A[a]` (`W31a`) |
| Non-absorbing which-path sensor & Englert budget | `WALL_WP` (`0x10`), `WDC_PATH`, `WDC_PATH_EV`, `weyl_desc_vis` ($V$), `weyl_desc_dist2` ($D^2$) (`W31b`) |
| Reversible memory register & delayed-choice readout | `dc_cnot(P1, M)` mid-flight, `dc_hadamard(M)` post-merge, `weyl_desc_overlap_cond` (`W31c`) |
| Raw wave-intensity interference control | Two-port spatial Aharonov-Bohm detector test (`W26b`) |
| Funded pair annihilation (EM→matter→EM cycle) | `weyl_annih`, `annih_phase`, `apply_eloop`; counters `weyl_annih_events/_blocked/_em` (`W34`) |
| Full verification & native/WASM bit-parity seal | `node script/verify-weyl.mjs` (38 cert groups `W0` to `W37`, 12-leg `hash12 = 18057296516656669512`) |
