---
title: The Infinite Logbook in the Garage
description: '"Wait, Why Did You Say Non-Reversible Instead of Irreversible?"'
audio: /audio/infinite-logbook.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# The Infinite Logbook in the Garage

*"Wait, Why Did You Say Non-Reversible Instead of Irreversible?"*

## An Invisible Dragon

Carl Sagan told an absurd story to show how an untestable claim can hide behind reasonable-sounding excuses. Picture a neighbor who announces that he keeps a fire-breathing dragon in his garage. You walk over, open the side door, and see an empty concrete room with a lawnmower and a workbench. Where is the dragon? She is invisible, he says. You offer to spread flour on the floor to catch her footprints, and he explains that she floats a foot off the concrete. You suggest an infrared camera to detect her breath, and he informs you that her fire is heatless. You offer to spray paint into the air to outline her shape, and he tells you she is incorporeal, so the paint passes straight through. For every physical check you propose, he supplies a fresh property tailored to defeat it. At the end of the tour, Sagan asked the obvious question: what is the difference between a dragon engineered to evade every possible observation and no dragon at all?

Scientists like repeating that parable because it sounds like a lesson for mystics and palm readers. Yet theoretical physics keeps a far more respectable resident behind its own workbench: the belief that nature maintains an **infinite, lossless logbook** of everything that has ever happened, complete with an undo switch that could, in principle, run any event back to its exact prior state.

Physicists did not adopt that logbook out of superstition. They inherited it from one of the most productive bargains in the history of science.

## The Seventeenth-Century Bargain

When Isaac Newton and the founders of classical mechanics built mathematical physics, there were no computers. If you wanted to predict a comet or a solar eclipse with quill and parchment, you could not step nature forward one tick at a time across trillions of local interactions. You had to compress the problem into an equation solvable by hand.

To make nature solvable on paper, classical physics left several realities outside its equations: finite spatial grain, local friction, active upkeep, and the heat cost of recording an outcome. In return, it got smooth, reversible *functions*.

In mathematics, a function pairs an input with an output. When a function is invertible, that pairing works in both directions. Give an astronomer the coordinates of Mars tonight, and an orbital formula can run forward to predict where the planet will sit next decade, or backward on paper to pinpoint an eclipse three thousand years ago.

Every practical formula in physics also has a *scope*, an explicit fence declaring what the equation ignores so it can stay compact. Take the most famous equation ever printed on a T-shirt:

$$E = mc^2$$

It is a tightly scoped special case of a broader relation tying total energy ($E$) to both rest mass ($m$) and momentum ($p$):

$$E^2 = (mc^2)^2 + (pc)^2$$

Set momentum to zero ($p = 0$) for an object sitting still, and you get $E = mc^2$. Set rest mass to zero ($m = 0$) for light, and the same equation simplifies to $E = pc$. Nothing about $E = mc^2$ is misleading until someone steps past the fence and mistakes a cropped summary for the whole territory.

Computer science describes what that seventeenth-century bargain bought as the *space-time tradeoff*: you can often trade memory space against processing time. A two-hour movie contains roughly two hundred thousand frames. Store every frame raw and the file is huge; store only occasional keyframes plus changes and the file shrinks, while your processor spends work rebuilding the rest on playback.

Calculus was humanity's greatest compression shortcut. It folded sprawling physical histories into compact, invertible formulas. Because that worked so well on planetary orbits and isolated waves, it encouraged a deeper assumption: that storage and computation are always interchangeable, and that any physical process can, in principle, be compressed into a closed formula or run backward on demand.

That tradeoff breaks down at both ends.

A closed-form formula sits outside time. It lets you jump straight from Monday to Friday without living through Tuesday, Wednesday, or Thursday. Physical reality runs as an engine through *formal recursion*, where each state arises directly from the state before it:

$$S_{t+1} = F(S_t)$$

(Unlike programmer recursion, where a subroutine piles nested calls onto a memory stack, formal recursion has no hidden stack waiting to unwind. It just steps the current local state one tick forward.) Once an engine involves dense, ongoing local interactions, no closed formula can skip ahead to step ten thousand. You have to run the exchanges along the way.

Now look at the other end of the tradeoff. Suppose a step in that engine merges different inputs into the same output, the simple way $3 + 5$ and $4 + 4$ both produce $8$. Moving forward takes no guesswork. Each input gives $8$, and the total amount stays intact. Try running the step backward from $8$, and you hit an unmarked fork. Nothing inside the $8$ tells you whether to unwind it into $3 + 5$ or $4 + 4$, so reversing the step forces an arbitrary choice between equally valid pasts. Mathematicians call a one-to-one, undoable mapping *bijective* (it preserves both amount and ancestry) and a many-to-one merge *non-bijective* (it preserves the total amount while giving up ancestry). To undo a non-bijective step, you have to keep a separate logbook recording which inputs you started with. Once prior ancestry is overwritten, no amount of computation can reconstruct it from the output alone.

Charles Bennett proved in 1973 that a computer can run without erasing bits, and therefore without venting heat, a principle Edward Fredkin and Tommaso Toffoli later realized in conservative reversible logic gates. The catch in Bennett's proof is decisive: the machine avoids heat only by attaching an ever-growing scratchpad outside the processor to hold every scrap of discarded intermediate history. Remove that unlimited external bin and confine the machine to finite local space, and overwriting old states becomes unavoidable. The heat bill comes due immediately. Reversible computing confirms mathematically that zero-heat reversibility requires an infinite scratchpad outside the system, and a finite, self-contained universe has nowhere external to dump its past.

## Two Conservations, One Package

That elementary sum ($3 + 5 = 8$, $4 + 4 = 8$) reveals a deep tension between mathematics and physics, hidden inside the word *conservation*.

For a working physicist, conservation is what separates science from magic. Energy, momentum, and electric charge do not appear from nothing or vanish without a trace. Every physical interaction obeys double-entry accounting: a credit in one local account requires a matching debit in a neighboring account, so the grand total never drifts. That same rule governs measurement. Because every physical change clears in conserved currency, no instrument gets a free look at the world. Reading nature is always a paid transaction that exchanges real energy or momentum between two sides.

Pure mathematics owes nothing to physical accounting. An algebraic equals sign ($=$) is a timeless, weightless symmetry. Both sides stay interchangeable forever, and walking forward or backward across an equation costs nothing, overheats nothing, and settles nothing.

Physics is bound to *settlement*. In real accounting, an open offer or pending trade can still be canceled. It becomes an objective fact only at settlement, when accounts clear one way and the transfer can no longer be rolled back. Until an interaction has to leave a lasting physical mark an instrument can read, timeless mathematics and physical reality get along fine. Once settlement enters the room, they pull in opposite directions.

Smooth, frictionless mechanics hid that conflict by welding two different ideas into one package. The first is *balance conservation*: total energy, momentum, and charge stay even across every local exchange. The second is *memory conservation*: every microscopic configuration maps bijectively into the next without merging, so prior ancestry is never overwritten (called Liouville preservation in classical mechanics and unitarity in quantum theory). Even where particle physics allows slight asymmetries in how certain subatomic decays run forward versus backward, it still insists the underlying mapping never merges two distinct histories into one.

In 1918, mathematician Emmy Noether gave that package deal its centerpiece. Working inside smooth, frictionless equations, she proved that continuous symmetries of space and time automatically generate the conservation of energy and momentum. It was a remarkable shortcut. Instead of auditing trillions of local handoffs, physicists could check whether the background stayed unchanged under an infinitesimal shift, outsourcing physical bookkeeping to the smoothness of an infinitely divisible stage. Because Noether's proof required frictionless, bijective equations to run, physics grew used to treating balance conservation and memory conservation as one indivisible law. Over three centuries of accurate predictions, those drafting conveniences hardened into claims about nature itself: that space, time, and fields are infinitely divisible continua carrying exact real numbers, and that memory conservation preserves every vanished detail forever inside a lossless logbook.

## The Ten-Thousandth Decimal Place

Now step into the garage as Sagan's visitor, talking with a candid physicist.

Drop a ceramic coffee mug onto the concrete floor. It shatters into forty pieces and warms the floor by a fraction of a degree. Can nature's logbook roll that fall back?

Nobody claims you can actually reassemble the mug, she explains. To undo that drop, you would have to invert a trillion trillion coupled degrees of freedom without error. Reversibility holds in principle, even if clumsy hands can never manage it in practice.

Fair enough. Leave the mug on the concrete and walk into a lab. Shine a dim beam of light at a barrier with two narrow vertical slits side by side, with a blank screen behind it. If light behaved like tiny pellets, you would get two plain stripes directly behind the openings. Leave both slits alone, and waves from the two openings overlap like ripples on a pond, painting alternating bright and dark vertical bars across the screen.

Now place a tiny physical counter at the left slit to register whenever light passes through that side. The bright and dark bars vanish into two plain smears behind the slits. Nothing mystical happened. Even if you avoid a clunky collision and gently link the light's path to an isolated microscopic tag without venting heat, the stripes disappear because the two paths now carry different tags. While that tag stays isolated from the warm room, nothing has settled yet. It remains an open loan, and sorting the tag afterward (a quantum eraser) can still recover conditional stripes. The interference vanishes for good only when the counter locks in a macroscopic click and vents a trace of heat into the laboratory. Settling which path the wave took destroyed its waveness.

Ask the physicist to flip the undo switch on just that one heat-settled click and restore the bright and dark bars.

Once the counter clicks and vents warmth into the room, she answers, the delicate timing of the wave scrambles into the random thermal motion of the laboratory walls. Even here, you cannot reverse it in practice.

Then where is the lossless record?

Still in the logbook, she says. Every detail remains intact, encoded in the infinite-precision correlations of that stray warmth and the wall atoms, out at the ten-thousandth decimal place of the universe's equations.

Can any physical instrument built inside this universe, out of finite matter and finite energy, ever open that page and read the ten-thousandth decimal place?

She pauses and gives the honest answer. No. Building an apparatus that sensitive would spill even more heat into the room.

Between the broken mug and the lab counter, we have moved well past Sagan's dragon. Sagan's dragon was only absent. The infinite logbook fails on harder ground: an infinitely stored world cannot physically exist, and a world without one-way settlement cannot host a valid measurement.

## Persistence Isn't Free

Classical mechanics also assumed that objects persist for free. It grew up inside *substance ontology*, where space is a passive empty stage and matter consists of enduring objects sitting on shelves inside it. When things sit on a shelf at zero cost, imagining an infinite archive behind them holding their complete numerical biographies feels almost natural.

*Process ontology* starts from the opposite observation. Heraclitus remarked that no one steps into the same river twice; a river stays a river only because fresh water constantly replaces the old. A candle flame, what Nobel laureate Ilya Prigogine called a *dissipative structure*, keeps its steady shape only because an active process keeps burning wax and venting heat into the room. Persistence requires active upkeep, where yesterday is physically spent to produce today.

Once persistence costs physical upkeep, the infinite logbook runs straight into two physical limits.

First, space cannot be sliced into smaller pieces forever. Rolf Landauer summarized why in three words: information is physical. Every distinction in nature is an actualized physical difference held against ambient noise, bounded below by Planck's quantum of action (the smallest package of energy and time needed to change a state). Jacob Bekenstein hit the same wall through gravity. Finer distinctions carry energy, and energy gravitates. Try packing infinitely many distinguishable states into a bounded region, and long before you approach infinity, the required energy collapses the region into a black hole whose total capacity stays finite and proportional to its surface area.

Many physicists already expect space to bottom out at a discrete Planck grain. The harder infinity to defend hides inside *infinite-precision real numbers*.

Suppose you chop space into a finite grid of discrete cells, yet still allow a single quantity at one cell (an angle, speed, or field strength) to be an exact real number. As physicist Nicolas Gisin has pointed out, almost every real number between zero and one is an endless, patternless string of digits with no rule, fraction, or abbreviation. Every digit after the decimal point is an independent fact that must be specified explicitly. Putting an exact real number inside one finite cell asks a tiny patch of reality to carry an infinite specification all at once. Sensitive systems like the weather act like magnifying glasses that pull deeper decimal places up into everyday events. If those digits were fixed from the start, the early universe would have had to pre-encode every future thunderstorm on Earth into the billionth decimal place of a single primordial fluctuation.

Quantum mechanics never eliminated infinite-precision real numbers by dropping classical particle trajectories. It just moved them. Even on a discrete grid, standard quantum theory assigns continuous, infinite-precision complex amplitudes (pairs of real numbers) to every state, treating even one isolated quantum bit as pointing along an infinitely divisible sphere of angles. Allowing a single exact real number inside a single cell brings the entire infinite logbook right back through the front door. A finite world cannot hold infinitely many subdivisions of space, and it cannot pack infinitely many digits into a single cell.

## One-Way Settlement

With the infinite logbook out of the garage, the practical demand of physics becomes plain: every valid system of measurement requires one-way settlement.

John Archibald Wheeler put the rule plainly: no elementary phenomenon is a phenomenon until it is a registered phenomenon, locked in by an irreversible act of amplification. Because of balance conservation, an instrument must interact with what it measures and exchange real energy or momentum. Yet exchanging currency accomplishes nothing if the transfer can still be silently undone. To measure consistently, the interaction has to clear into a *stable record*, a physical change in the instrument that holds its shape long enough to be read or compared elsewhere instead of un-happening on the next beat.

Picture a subway turnstile with its locking ratchet removed so the bar spins freely in both directions. When a commuter pushes through, the arm turns, and nothing stops it from spinning right back on the next nudge. In a strictly reversible system, coupling a sensor to a passing signal works just like that latchless turnstile. Because every rule has an inverse, the link can unwind completely and leave no trace the meeting ever happened. While an exchange stays lossless and reversible, it is an open loan, not a settled fact.

Put the one-way ratchet back inside the turnstile, and you see what real measurement looks like. The ratchet converts a continuous crowd into discrete, countable clicks, one committed step at a time. It also strips away the myth of a weightless, ideal observer. Like a routing gate in a computer network, a physical turnstile has finite capacity and real edge cases. If traffic surges faster than it can cycle, the gate jams. If two people squeeze through on one turn, it logs one click instead of two. If someone leans lightly without clearing the tooth, the bar drops back and logs nothing.

Now look at what keeps that locking tooth still before a commuter arrives and holds it locked afterward. Every real instrument sits inside a warm, restless environment where ambient energy is constantly churning. When someone pushes the arm past the tooth, a spring snaps the latch downhill into the next notch with a metallic *clack* and vents a tiny puff of sound and heat into the station air. Because dispersed heat spreads out and cannot gather itself back into a coordinated upward kick, the station air cannot spontaneously lift the tooth to un-click the counter, nor assemble a coherent push strong enough to advance an empty turnstile. Every real detector works on this same principle, from a camera pixel or a Geiger counter to a nerve cell behind your eye. It starts in a ready state, crosses a threshold when a signal arrives, and vents a small payment of heat to lock the click in place.

Take that one-way heat payment away. Put the turnstile inside a fully reversible world where every forward step happens with the same ease as its reverse. If the bar is delicate enough to click when a faint signal nudges it, ambient thermal motion can trip it forward just as easily and kick it back a moment later. Without a one-way dissipation payment holding the ratchet shut, a reading of "one click" carries no reliable link to the past. You cannot tell a genuine arrival from a random rattle a split second ago. No thermometer, clock, camera, hard drive, or human memory can operate consistently where recording a fact carries no one-way cost.

A common modern reply appeals to *environmental decoherence*: once a detector's state spreads into trillions of surrounding interactions, reversal becomes impossible "for all practical purposes" while the underlying equations stay reversible. Moving an open loan into a bigger room still never settles the account. Decoherence depends on an already cold, unentangled environment ready to absorb the stray timing. And if the losing outcomes are never allowed to perish, the equations spawn an exponentially branching warehouse of parallel worlds, none of which can be verified without breaking the reversibility they were invented to save.

Every experiment ever cited as evidence for time-reversible laws depends on instruments that lock in readings through one-way heat dissipation. Without one-way settlement, there are no stable records, no non-uniform history, and no consistent measurement. Without consistent measurement, no empirical claim in physics can be verified, least of all the claim that nature is reversible.

## Mathematics vs. the Laboratory

Pure mathematics can explore endless infinities and frictionless bijections because it never has to test them in a lab. Physics has a stricter obligation: its foundational claims must stay answerable to what finite systems can distinguish and record. When fundamental physics spends decades proving *infinite-divisibility theorems*, the mathematician's taste for timeless reversibility overrides the physicist's obligation to physical reality.

Start at an ordinary kitchen sink. Model a drop of water breaking free from a dripping faucet using classical continuous fluid equations, which treat water as an infinitely divisible sheet. The math predicts something absurd: the thinning neck of water narrows to zero volume, infinite curvature, and infinite pressure. Smooth calculus demands a mathematical singularity right over your sink. Nobody calls a physicist to fix the plumbing because everyone knows where the scope fence stands. Real water consists of discrete molecules roughly 0.28 nanometers wide. Long before the neck reaches zero width, it hits that grain and snaps apart. The singularity belonged to the assumption that water can be divided forever.

Modern physics learned the lesson of the faucet for short distances. Under *Effective Field Theory*, working physicists treat smooth field equations as low-energy approximations valid only above a microscopic cutoff. Yet physics accepted a scope fence for spatial grain while refusing one for memory conservation. Look at the black-hole information paradox. Theorists freely admit smooth spacetime breaks down inside a black hole, yet whole subfields spent five decades trying to prove that every bit of a fallen object's biography escapes intact inside extraordinarily subtle correlations of Hawking radiation. Even in toy mathematical universes where those calculations claim success, quantum complexity theorists Daniel Harlow and Patrick Hayden have shown that decoding a single scrambled bit from that radiation would take longer than the black hole's entire lifetime. That is Sagan's dragon in peer-reviewed form: an archive mathematically guaranteed to vanish before any physical instrument could read it.

A second cost sits at the center of modern philosophy of physics: the *Past Hypothesis*. Pressed on why real laboratories run strictly forward in time, most physicists and philosophers agree with the turnstile problem. Reversible equations inside a warm cosmos predict freak thermal fluctuations mimicking false memories and fake detector clicks (the "Boltzmann brain" worry) far more often than real histories. Rather than taking that as proof that fundamental dynamics settle one way, they rescue time-symmetric equations by blaming the entire arrow of time on one boundary condition: the universe happened to begin 13.8 billion years ago in an inexplicably low-entropy initial state. To protect the symmetry of equations that cannot even be tested without an irreversible laboratory, we are asked to accept an unrepeatable miracle behind the Big Bang. Nature supposedly issued one vast line of thermodynamic credit at $t = 0$ so the equations never have to admit dissipation afterward. The Past Hypothesis sweeps the missing heat out of the laboratory and piles all of it onto the morning the universe began.

Sometimes both exhibits draw a practical reply: smooth, reversible equations are just convenient notation, and no one literally imagines nature tracking ten thousand decimal places. Within their declared scope, those equations are unmatched tools. The trouble starts when a convenience of the notation doubles as a filter on physical reality, so that exact reversibility gets treated as a baseline requirement any deeper framework must inherit before it is even examined.

Unlike the dragon in the garage, the boundary argued here is falsifiable on two fronts: exhibit one settled record that spontaneously un-settles, or one finite instrument that reads unbounded precision, and the case against the infinite logbook fails.

## Non-Reversible, Not Irreversible

Why did three centuries of physicists guard memory conservation and the smooth continuum so fiercely? They were protecting *balance conservation*, the rule that energy, momentum, and charge must always balance.

Because Emmy Noether's theorem derived energy and momentum conservation from continuous symmetries inside frictionless, bijective equations, letting go of the continuum or the undo switch looked like pulling the load-bearing beam out from under conservation itself. Whenever theorists tried to bolt spontaneous one-way collapse or true dissipation onto continuous field equations, the variational machinery broke. Isolated matter slowly warmed up on its own from leaked energy, or causal speed limits cracked. Faced with what looked like a choice between keeping an untestable undo switch and losing energy balance altogether, physicists made the sensible call. They protected the energy balance, even if it meant leaving the infinite logbook in the garage.

Yet Noether's theorem is a one-way mathematical arrow: smooth, frictionless symmetry implies conservation, not the reverse. General Relativity already abandoned global energy conservation. An expanding universe has no time-translation symmetry to harvest, and what survives is strictly local stress-energy balance. The apparent forced choice between conservation and one-way becoming belongs to continuous variational math, and it disappears inside **Conserved Non-Reversible Mechanics**.

Notice the phrase is *non-reversible*, not *irreversible*. Physicists already have a comfortable shelf for "irreversible": macroscopic statistics like a broken mug, or smeared continuum equations with viscosity and friction, both assumed to sit atop reversible micro-laws. *Non-reversible* is a structural claim about the bottom update rule itself. Under Conserved Non-Reversible Mechanics, conservation is no longer outsourced to the smoothness of an empty stage. Balance is enforced upstream, directly at every local exchange between immediate neighbors, while smooth symmetry emerges only at large scales, the way water looks smooth and direction-blind far above its discrete molecules.

Its recursive updates are *non-bijective*. They clear conserved accounts locally without archiving prior ancestry, separating the balance property (every local transition has a counterparty) from the memory property (no two prior states ever merge). Once those two properties live apart inside finite local accounting, the old dilemma vanishes. Sparse regions still propagate waves without friction. When a local interaction merges pathways, hits a finite capacity ceiling, or spends action to lock a measurement into a settled fact, the energy never disappears. It moves one way into an explicit local heat account. Countless tiny, irrevocable clicks unfold so locally and rapidly that everyday continuity emerges on top of them, while the energy balance stays sealed to the last unit and prior patterns are spent to write the present.

Equating continuous notation with reality also tempts people to dismiss finite, non-reversible frameworks wholesale whenever specific attempts fail. Bolting one-way collapse onto continuous field equations leaked energy. Naive classical cellular automata carrying pre-settled lists of outcomes ran into John Bell's theorem. Coarse static grids broke rotational and relativistic symmetry. Each result ruled out a particular construction rather than the broader class of finite, non-reversible mechanics. Finding a flaw in one model tells you how not to build a discrete theory, and it never makes an infinitely stored universe physically possible. Readers who want to see heat-settled measurement, delayed-choice erasure, Bell's boundary, relativistic light-speed bounds, a calibrated integer temperature scale with a live detector firing at the Landauer threshold $E_{\text{res}} = T \ln 2$, and thermal decoherence with no free decoherence dial tested in executable integer code can inspect the working lattice in our companion preprint, [*Paper V: The 384-Byte Counterexample*](/weyl-paper5).

## A Drawing Does Not Tick

Smooth, reversible functions belong on the physicist's drafting table. Within their declared scope, they remain unmatched for predicting eclipses and steering spacecraft across the solar system. They are like the mechanical drawings of a pocket watch. A drawing does not tick. A watch keeps time only because a mainspring unwinds and an escapement clicks forward and refuses to click back.

A universe capable of being measured cannot be infinitely stored, and it cannot run on an undo switch. Every stable fact in nature carries a physical price, cleared locally through one-way settlement, and that settled difference gives science something steady enough to read. As long as fundamental physics spends its best minds proving theorems about infinite logbooks no physical system could ever hold, it will keep tripping over paradoxes built out of its own blueprints. Keep the reversible functions on the drafting table, respect their scope, and leave the infinite logbook in the garage with Sagan's dragon.
