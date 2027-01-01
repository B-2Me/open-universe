---
title: Field Guide — The Models Behind the Papers
audio: /audio/field-guide.mp3
---

<ClientOnly>
  <StickyAudioPlayer :audioSrc="$frontmatter.audio" />
</ClientOnly>

# A Field Guide to the Discrete Universe

*Plain models first. The scary names second.*

Nature does not speak in Greek letters. A falling stone has never
solved a differential equation, an electron has never consulted a
textbook on gauge theory, and a photon grazing the Sun does not
check a parameter table to decide how far to bend. Those dense
phrases — *chiral bispinor*, *Peierls holonomy*, *post-Newtonian
parameter*, *Englert complementarity* — are human shorthand. They
were invented to save time among specialists, and over the decades
they hardened into a wall that hides remarkably simple mechanics
behind intimidating vocabulary.

This guide tears that wall down in reverse order. Instead of
starting with symbols and hoping a physical picture shows up three
semesters later, every chapter here hands you the mechanical picture
first, points you to a live simulation in your browser where you can
poke it yourself, and only *then* gives you the textbook word for
what you just saw. By the end, you will have everything you need to
read all five research preprints in this campaign, explore the
engine rulebooks, and argue back when a model oversteps its
evidence.

---

## 1 · Strict Wallets and Local Grids

Imagine replacing the familiar idea of "empty, infinitely divisible
space" with a three-dimensional grid of tiny, self-contained
accounting offices. Each cell in the grid holds a small stack of
whole numbers — no decimals, no floating-point approximations, no
infinitely fine slivers of distance. Each cell can only talk to its
immediate neighbors, and nothing can cross more than one link per
tick of the clock.

To keep the world honest, the offices follow two stubborn rules:

- **No silent rounding.** Whenever an operation leaves a leftover
  fraction smaller than one indivisible unit (a *quantum*), that
  scrap is never thrown away or rounded up out of thin air. It goes
  into an explicit remainder drawer at that exact cell.
- **No borrowing on credit.** If a cell wants to broadcast a radio
  wave, fire a detector click, or bend the local rate of time, it
  has to pay the energy bill out of its own local heat purse right
  then and there. If the purse is empty, the cell simply refuses to
  act.

Why be so obsessive about whole-number bookkeeping? Because sloppy
arithmetic can fake physics. Early in this project, a standard
computer shortcut for dividing negative numbers (`>>`, arithmetic
bit-shift) rounded odd negative numbers slightly *away* from zero.
That tiny one-bit lie quietly minted fresh energy on nearly half of
all ticks, keeping a dying wave oscillating forever like a "zombie
clock". Once rounding was forced strictly toward zero and every
dropped bit was parked in an explicit heat ledger, the zombie
vanished. You cannot trust a machine that prints its own money.

That same strict wallet reproduces the Second Law of Thermodynamics
without preaching about disorder. When a one-way gate tries to sort
particles into a cold chamber (the famous *Maxwell's demon*), it
only works while its local fuel tank holds heat; the moment the
tank runs dry, the gate fails open and the gas mixes back. Even a
heat engine running on the lattice hits Carnot's exact efficiency
ceiling, $1 - T_c / T_h$, because the lattice refuses to settle a
work transaction unless the cold side accepts its rejected entropy.

**Try it live:** Open [Wilson's Flux →
instruments](/flux-demo?sc=instruments) and watch a local clock
broadcast a radio wave while paying for every quantum out of its
own heat. Switch to a cold vacuum and watch the broadcast go
completely silent: zero heat, zero credit, zero wave.

**The textbook words:**

- **Discrete lattice / stencil:** The 3D grid of cells and the exact
  list of neighbors each cell can reach in one tick (6 neighbors on
  a cubic grid, 12 or 26 on a close-packed crystal grid).
- **Conservation ledger (`resid == 0`):** Adding up every drawer —
  wave energy, matter, field energy, heat, and remainders — and
  verifying the grand total does not drift by a single integer.
- **Solvency / entropy:** The rule that transactions can never go
  into debt, paired with a one-way tally of energy that has settled
  into disorganized heat.

---

## 2 · Waves, Loops, and Why Geometry Beats Pushes

In high school physics, forces sound like invisible hands. A magnet
reaches across empty space and shoves a moving electron sideways
using the rule $F = q(\mathbf{E} + \mathbf{v} \times \mathbf{B})$.
It works, so we stop asking *how* empty space knows which way to
shove.

Now forget invisible hands for a minute and watch what a wave does
on a grid.

A wave is not a little billiard ball; it is a spreading ripple
carrying both a height and a *clock angle* (a phase) at every cell.
When two ripples meet at the same cell with their clock angles
pointing the same way, they add up into a bright peak. When they
meet pointing opposite ways, they cancel into darkness.

Now suppose every link connecting two neighboring cells stores a
single whole number on a circular dial — a twist angle. Whenever a
ripple hops across that link, its internal clock rotates by the
link's angle. If it hops back the other way, it rotates by the
opposite angle.

Watch what happens when you walk around a single square of four
links on the grid. If the four twist angles cancel out to zero
around the loop, nothing interesting happens. If they *don't*
cancel — if walking around the block leaves your compass needle
twisted by five degrees — then the left edge of a spreading wave
and the right edge of the same wave accumulate different twists as
they pass through the patch. Where they stay in step shifts
sideways tick after tick, steering the entire wave packet smoothly
into a circular arc. Nothing pushed it. The wave simply followed
the links.

And what if the link angles themselves start *drifting* steadily
over time? Then a wave sitting at rest gets its clock twisted
faster and faster across neighboring cells, tilting its phase ramp
and accelerating it down the grid.

That single trick — storing twist angles on links — replaces the
entire force law of electromagnetism:

- A **drifting** link angle is an **electric field** ($\mathbf{E}$).
- A **non-zero twist around a closed loop** of links is a
  **magnetic field** ($\mathbf{B}$).
- Because a magnetic field is *defined* as the loop sum around a
  square, magnetic field lines can never start or end in mid-air on
  a flat dial ($\nabla \cdot \mathbf{B} = 0$ is an automatic
  arithmetic identity). Only when the dial wraps around
  $360^\circ$ — so a loop can hold more than half a full turn and
  snap over — can quantized **magnetic monopoles** appear.
- Even stranger: if you lock all the twist inside a tiny tube that
  the wave never actually touches, two paths going around opposite
  sides of the tube still disagree on their total twist when they
  reunite. The interference pattern shifts even though the wave
  felt zero magnetic field along either path.

**Try it live:** Open [Wilson's Flux →
cyclotron](/flux-demo?sc=cyclotron). That cyan wave packet bends
into a clean circle with zero force code anywhere in the engine.
Click **±B** to reverse the link twists and watch the arc mirror
identically. Then try
[rutherford](/flux-demo?sc=rutherford&charge=-1): flip the
projectile charge between `+q`, `−q`, and `0` and watch two
completely separate waves repel, attract, or ignore each other
solely by writing and reading shared link angles.

**The textbook words:**

- **Gauge potential ($A$) / Peierls phase:** The twist angle stored
  on each link between two cells.
- **Holonomy / curvature:** The leftover twist you collect after
  walking all the way around a closed loop of links.
- **Gauge invariance / coboundary:** Re-zeroing the clock at every
  cell while adjusting the link angles to match; none of the closed
  loops change, so the physics stays identical down to the last bit.
- **Aharonov–Bohm effect:** Shifting an interference pattern by
  changing the loop twist enclosed *between* two paths that never
  touch the field itself.
- **Gauss's law ($\nabla \cdot \mathbf{E} = \rho$):** The
  bookkeeping rule guaranteeing that whenever charge hops across a
  link, the electric field on that link updates by the exact
  matching amount.

---

## 3 · Two Halves Trading Places (Mass and Time)

Here is one of the best sleights of hand in all of physics, and it
takes thirty seconds to see once you drop the jargon.

Suppose the universe only knows how to move waves at one
unconditional speed: full speed, one cell per tick, the speed of
light ($c = 1$). How could anything ever sit still?

Build it out of *two* massless halves — call them **Left ($L$)** and
**Right ($R$)** — that are forever trying to sprint at light speed
in opposite directions. Now add one simple local rule at every
cell: at a steady rhythm set by a number $\mu$, the two halves
trade places. Before the Left half can run away, it flips into
Right and heads back; before Right escapes, it flips into Left.
Caught in that rapid zig-zag handshake, the pair stays parked in
one spot.

What we call **rest mass** is literally the frequency of that
back-and-forth handshake ($\mu$). A massless particle ($\mu = 0$)
never flips, so it sprints away at $c = 1$ forever. A heavy
particle flips rapidly, anchoring itself in place.

Now watch what happens to **time** when you push that resting pair
so it starts moving across the grid.

The wave has a fixed total budget at every tick — think of it like
a car that always drives at 60 miles per hour on a giant open
plain. If you drive straight north (trading $L \leftrightarrow R$
in place), all 60 mph goes into ticking your internal handshake
clock. If you steer northeast so you make progress across space,
*less* of your fixed budget is left for trading places. Your
internal clock — the overlap $|\langle L^\dagger R \rangle|$
measuring how strongly the two halves still meet and shake hands —
automatically shrinks.

The faster the packet moves across space, the slower its internal
clock ticks. You never have to program Einstein's time-dilation
formula $1/\gamma = \sqrt{1 - v^2/c^2}$ into the grid. It falls
straight out of the geometry of two halves sharing one speed
limit.

That insight was earned the hard way. In the campaign's first
engine (`moore26`), clocks did not come from two chiral halves;
they were counters that ticked whenever a cell processed traffic.
Testing a coasting object revealed an honest failure: in uniform
drift, the clock sat completely idle — it was a *work-odometer*
counting pushes, not a relativistic clock that slows with speed.
Only when Engine v3 (`bravais3`) and Engine v4 (`weyl`) built
matter out of two trading halves did true pointwise $1/\gamma$
time dilation appear on its own.

(One quirky lattice footnote you will see in Paper IV: when you put
this two-half wave on a cubic grid, periodic geometry forces extra
mirror copies of the particle to show up at the corners of momentum
space — called **Nielsen–Ninomiya fermion doublers**. Picking the
right neighbor pattern collapses 112 copies down to 16 clean,
centered ones without breaking the speed limit.)

**Try it live:** Open [Wilson's Flux →
boost](/flux-demo?sc=boost&layer=propertime) — it arrives already
switched to the **proper time** layer. A resting packet sits inside
a uniform electric field, accelerating smoothly toward $c$. Watch
the ice-blue glow *dim* as it picks up speed — and watch `|coh|`
drop in the readout. You are watching a particle's internal clock
slow down in real time.

**The textbook words:**

- **Chiral bispinor ($L, R$):** The pair of massless left-handed
  and right-handed wave components that trade places to form a
  massive electron or quark.
- **Zitterbewegung ("trembling motion"):** The rapid internal
  $L \leftrightarrow R$ beat at frequency $2\mu$ that acts as a
  massive particle's built-in heartbeat.
- **Proper time ($\tau$) and Lorentz factor ($1/\gamma$):** Time as
  ticked by the moving particle's own internal overlap clock,
  rather than the lab's wall clock.
- **Light cone ($c = 1$):** The hard causal boundary — one hop per
  tick — that neither matter waves nor electromagnetic ripples can
  outrun.

---

## 4 · The Second Sheet (Spin, Antimatter, and Handedness)

Hold a coffee cup flat on your open palm. Now rotate the cup a full
$360^\circ$ horizontally without spilling it, keeping your elbow
attached to your body. The cup is facing the exact same direction
it started — *yet your arm is twisted into a pretzel*. Keep
rotating another $360^\circ$ in the same direction, dipping your
hand under your elbow, and remarkably your arm untwists completely.

It took **$720^\circ$** — two full turns — to get back to where you
truly started.

Everyday arrows (vectors) don't care about that twist; rotate an
arrow $360^\circ$ and it is identical. Real matter particles like
electrons *do* care. They remember how they are connected to the
world around them, so one full turn lands them on a **"second
sheet"** with a minus sign, and only a second full turn brings them
home.

In Engine v1 (`moore26`), we tried to fake that second sheet by
bolting an extra bit onto a plain number — and an audit caught that
every single gate in the engine was silently masking that bit off.
Engine v2 (`bravais`) fixed it by throwing away scalar tags and
giving each cell a genuine 3D orientation frame from a finite
rotation group (the *binary octahedral group*, with 48
orientations, doubled to 96 when you include mirror-parity).
Suddenly, walking a probe around a single frustrated magnetic loop
(*a vison*) flipped it onto the second sheet automatically, and a
second lap brought it back.

Once your matter wave lives on links and sheets, two deeper
symmetries of nature fall out with startling simplicity:

- **Antimatter is reading the dial backwards.** Take the eight
  components of our chiral wave and shuffle/negate them with a
  single zero-multiplication swap ($C(\psi)$). The packet's density
  doesn't change by a single bit, yet it now reads every link phase
  with the opposite sign — so inside a magnetic patch it curves
  into the exact mirror-image arc of ordinary matter.
- **Handedness and the weak force.** Ordinary electric link phases
  twist the $L$ half and the $R$ half identically. What if a second
  set of link angles — using 3D quaternion rotations instead of
  simple flat circles — *only* connects to the Left-handed halves,
  leaving Right-handed halves completely blind to it? Instantly you
  get **maximal parity violation** (nature's famous preference for
  left-handed neutrinos), flavor switching where an electron turns
  into a neutrino mid-flight, and gauge links that carry their own
  charge and interact with *each other*. Adding a local background
  field (a **Higgs** condensate) restores exact symmetry even when
  the two flavors have different masses, and chokes the weak force
  down from a long-range tail to a short-range exponential screen.

**Try it live:** Go back to [Wilson's Flux →
cyclotron](/flux-demo?sc=cyclotron) and click **C(ψ)** mid-flight
to flip matter into antimatter without changing its brightness.
Then open [weak SU(2)](/flux-demo?sc=weak): the upper cyan packet
(left-handed) crosses a slab of weak links and rotates into an
amber neutrino, while the lower right-handed packet sails straight
through untouched.

**The textbook words:**

- **Spinor / $4\pi$ double cover:** An object that picks up a minus
  sign after a $360^\circ$ rotation and returns to itself only
  after $720^\circ$.
- **Binary octahedral group ($2O$) / $O_h^D$:** The exact finite
  table of 48 (or 96, with mirror parity $g/u$) discrete 3D
  orientations used in `bravais` and `bravais3`.
- **Vison:** A single frustrated loop of $\pm 1$ link signs — the
  smallest possible topological vortex in a $\mathbb{Z}_2$ gauge
  field.
- **Charge conjugation ($C(\psi)$):** The exact
  particle-to-antiparticle mirror swap.
- **Non-Abelian gauge field ($SU(2)_L$) & Higgs screening:** Link
  rotations where order matters (turning left then up differs from
  up then left), acting only on left-handed waves, given a finite
  interaction range by a local Higgs background.

---

## 5 · Gravity as Local Tick Speed

Most popular accounts of General Relativity start with a heavy
bowling ball sagging a rubber trampoline. It is a pleasant
metaphor, and it is misleading almost immediately — after all, what
pulls the bowling ball *down* into the trampoline?

Look instead at what clocks actually do near a planet or a star.
Atomic clocks on GPS satellites high above Earth tick slightly
faster than identical clocks on the ground — by about 45
microseconds every day from gravity alone. Matter slows down the
local rate of time.

Now ask a bold question: **what if you put zero rubber sheets, zero
curved geometry engines, and zero gravitational force formulas into
our lattice, and simply give every cell a single number $\alpha$
representing its local rate of time** ($\alpha = 1$ in flat empty
space, $\alpha < 1$ near matter, $\alpha = 0$ completely frozen)?

Watch what falls out immediately:

1. **Everything falls together.** Near a mass, the bottom edge of
   a resting wave packet sits where time ticks slightly slower than
   its top edge. Because the packet's internal handshake clock
   slows down at the bottom, the wave refracts downward toward the
   slower region. Both light masses and heavy masses bend through
   the *exact same* local clock gradient — so mass cancels out,
   and heavy and light packets fall side by side. Galileo's
   equivalence principle — tested to parts in $10^{15}$ by the
   MICROSCOPE satellite — emerges without a force law.
2. **Light slows down twice as much as clocks — automatically.**
   Here is the quiet triumph of Paper V. A clock sitting at one
   cell only pays its own local tick rate, $\alpha$. But a light
   beam *hops* from one cell to a neighbor. Under strict locality,
   a hop is a **bilateral handshake**: the sender emits at its own
   cadence $\alpha_{\text{src}}$, and the receiver accepts at its
   cadence $\alpha_{\text{dst}}$. Multiplying both consents gives a
   link speed of $\alpha_{\text{src}} \times \alpha_{\text{dst}} =
   \alpha^2$. In weak gravity ($\alpha \approx 1 - \Phi$),
   $\alpha^2 \approx 1 - 2\Phi$ — literally twice the clock-only
   slowdown! That exact factor of 2 is Einstein's famous prediction
   ($\gamma_{\text{PPN}} = 1$) that Arthur Eddington's 1919 eclipse
   expedition spotted in bent starlight and that the Cassini
   spacecraft verified to two parts in $10^5$ by bouncing radio
   beams past the Sun. In an earlier version of the engine we had a
   dial for that factor; once we enforced two-ended consent, the
   dial vanished and Einstein's factor became forced by locality
   alone.
3. **Spinning energy drags the frame.** A symmetric handshake
   ($\alpha_{\text{src}} \cdot \alpha_{\text{dst}}$) treats forward
   and backward equally, so it can pull inward but never twist
   sideways. What if a spinning lump of energy also gives
   neighboring links a tiny *directional* cadence bias ($\pm\beta$)
   — making links slightly faster with the spin than against it?
   Now passing light, ordinary matter, and antimatter all get swept
   along in the direction of the spin. Unlike magnetism — which
   flips antimatter into the opposite curve — cadence is completely
   blind to electric charge, so matter and antimatter drag the
   *same* way.

Put electromagnetism and weak-field gravity side by side, and the
entire table collapses into a single $2 \times 2$ mirror of local
link rules:

| Link property | Two-way symmetric | One-way directional |
|---|---|---|
| **Cadence** *(universal — ignores charge)* | **Gravity well ($\alpha$):** clocks slow, light bends at $\gamma_{\text{PPN}} = 1$, all masses fall together | **Frame dragging ($\pm\beta$):** spinning energy flux drags light, matter, and antimatter alike |
| **Phase** *(charge-signed — flips antimatter)* | **Electric field ($E$):** drifting link phases accelerate opposite charges in opposite ways | **Magnetic field ($B$):** closed loops of phase steer moving charges into orbits |

**Try it live:** Open [Wilson's Flux →
gravity](/flux-demo?sc=gravity&grav=freefall) and step through all
three sub-modes: **free fall** (cyan and amber packets of different
masses drop together), **light lensing** (grazing beams curve
inward toward the violet well), and **self-sourced** (no painted
well at all — a resting lump digs its own clock well live). Then
open [frame drag](/flux-demo?sc=framedrag) to watch a spinning
vortex sweep two passing light beams asymmetrically.

**The textbook words:**

- **Lapse ($\alpha$):** The local ratio of proper time to
  coordinate time — literally how fast a cell ticks.
- **Weak Equivalence Principle (WEP):** The observation that
  gravitational acceleration does not depend on a body's mass or
  composition.
- **Pound–Rebka redshift:** Light climbing out of a gravity well
  looks lower-frequency to a faster-ticking upstairs clock — not
  because the wave stretched in flight, but because the two clocks
  tick at different rates.
- **Shapiro delay & $\gamma_{\text{PPN}} = 1$:** The extra travel
  time of radar or radio signals passing near a massive body,
  measuring whether space curvature contributes equally alongside
  time dilation.
- **ADM shift ($\boldsymbol{\beta}$) / Lense–Thirring frame
  dragging:** The tiny swirl of local spacetime dragged around by a
  rotating mass, measured around Earth by the LAGEOS and LARES
  satellites.

---

## 6 · The Wall Between Local Lists and Quantum Pairs

Everything up to Chapter 5 works cleanly inside a single array of
cells where each address holds its own numbers. Now we hit the most
famous cliff in physics.

Suppose a source splits a pair of particles and sends one to Alice
and one to Bob, far enough apart that no signal traveling at the
speed of light can cross between them before they make their
measurements. Each chooses one of two analyzer angles at random and
records a $+1$ or $-1$ outcome. After thousands of pairs, they
combine their four angle combinations into a single score called
the **CHSH number, $S$**.

In 1964, John Bell proved a shockingly simple ceiling: if Alice's
particle and Bob's particle each carry their own private set of
local instructions — no matter how complicated, how clever, or how
many gigabytes of hidden variables you pack into each cell — their
combined score can **never exceed $S = 2$**. Yet real laboratories
routinely measure **$S = 2\sqrt{2} \approx 2.828$** (the
**Tsirelson bound**).

In Paper I (`moore26`), we tested this wall head-on. Every honest
spacelike run hit the exact ceiling $S = 2.000$. Whenever a run
*did* cross $2$ (once reaching $S = 3.373$), an audit immediately
exposed a hidden classical wire carrying a slow phase signal across
the grid — and cutting a 3-cell moat between Alice and Bob snapped
the score straight back to $2.000$. Even letting chaotic zones
inside the lattice choose Alice's and Bob's settings failed to fake
quantum mechanics.

Paper II (`bravais`) mapped the exact location of that cliff from
both sides:

- **In time, a single local cell breaks the classical limit
  effortlessly.** Measure one spinor sequentially at different
  angles on a single site, and because the first measurement
  genuinely disturbs the state, the temporal correlation score
  jumps to $LG_4 = 2.837$ (breaking the classical ceiling of $2$).
- **In space, per-site lists always fail.** Even when two particles
  share a genuinely entangled state at $S = 2.828$, if you try to
  look only at Alice's local cell or only at Bob's local cell, each
  individual site looks completely random ($S = 0.000$). The
  correlation does not live at Alice's address, and it does not
  live at Bob's address; it lives in the *relation between them*.

To cross $S = 2$ honestly without cheating with faster-than-light
wires, a local substrate has to carry **non-factorizable relational
records** — compact algebraic histories minted when two particles
meet, riding outward along the particles' own energy streams at
$v \le c$. When two inner wings from two separate pairs later
collide locally and undergo a joint measurement, the outer wings —
never touched, byte-for-byte identical at a distance — become
maximally correlated ($S = 2.8284$) *conditioned on the classical
message* announcing which of the four collision outcomes occurred.
Without that classical message, the outer wings look completely
uncorrelated ($S = 0$), so zero information ever travels faster
than light.

**Try it live:** Open [Dirac's Belt](/belt-demo) and pick the
`swap` instrument to watch two separate entangled pairs collide on
a shared rail and lock their distant outer twins to $S = 2.828$
the tick the inner wings meet.

**The textbook words:**

- **Local Hidden Variables (LHV):** Any model where every particle
  carries its own private, independent list of local properties.
- **Bell / CHSH inequality ($S \le 2$):** The mathematical limit
  that no local hidden-variable model can pass without signaling or
  cheating.
- **Tsirelson bound ($2\sqrt{2} \approx 2.828$) & PR-box
  ($4.000$):** Quantum mechanics' maximum correlation score, and
  the stronger-than-quantum algebraic limit you hit only if you
  cheat with a hidden signal or perfect pre-shared parity.
- **No-signaling:** The guarantee that Alice's choice of
  measurement setting never changes Bob's raw local statistics —
  correlation only shows up when they compare notes later.
- **Leggett–Garg inequality ($LG_4$):** The *time* cousin of Bell's
  test, checking whether a single object's sequential measurements
  can be explained without the first read disturbing the second.
- **Entanglement swapping & heralding:** Entangling two distant
  particles that never met by performing a local joint measurement
  on their twins and sorting the data by the 2-bit outcome message
  (the *herald*).

---

## 7 · Measurement as a Paid Receipt

Every quantum mechanics textbook eventually hits an awkward
paragraph. For two hundred pages, waves evolve smoothly,
reversibly, and cleanly. Then — *poof* — someone says the magic
word "measurement," the wave instantly collapses, a mysterious
dice roll picks an answer, and nobody explains what the detector
is made of.

Papers III and V take that magic oracle apart piece by piece by
enforcing one stubborn rule: the detector has to be made of the
exact same lattice cells as the particle it measures.

In Paper III (`bravais`), removing the oracle layer by layer showed
how much of "measurement" is ordinary physics:

- A defected link acts naturally as a **Stern–Gerlach analyzer**,
  sorting spin along its own direction.
- Its coupling strength isn't an arbitrary dial; the field's own
  symmetry forces it to equal the link's exact energy flip cost
  (and a neutral link with zero flip cost cannot measure anything
  at all).
- Throwing out the random-number generator and hashing the
  crossing's actual microscopic apparatus state still converges to
  the quantum **Born rule** ($\cos^2(\theta/2)$): randomness
  becomes a measure over the hidden microstates of the detector.
- Leaving the post-crossing outcome written in the field lets
  collapse *wait* until something actually consults the record —
  and turning that field record into a coherent state turns Born
  probabilities directly into the relative weights of surviving
  branches.

Paper V (`weyl`) then plugged that entire measurement chain into
the **strict solvency wallet** from Chapter 1 — and a single,
unforgettable principle popped out: collapse is a purchase, and
the receipt is settled in local heat.

Follow one entangled pair ($S = 2.828$) through four experiments on
the exact same detector:

1. **Cold vacuum (empty wallet):** A wave hits an embedded detector
   that has zero local heat. The detector cannot pay its latch
   threshold, so it refuses to click. Zero clicks, zero record,
   $S = 2.828$ untouched.
2. **Self-funded click (zero bath heat drawn):** Now hit the
   detector with a wave strong enough to pay its own trigger
   threshold without borrowing a single quantum from the
   surrounding thermal bath. The detector fires — dozens of clicks
   registered — *yet $S = 2.828$ survives completely intact!* A
   click the environment didn't pay for leaves no thermal wake and
   cannot erase quantum correlation.
3. **Bath-funded which-path sensing (Englert complementarity):**
   Split one particle's path history into two branches traveling
   opposite ways around a flux loop, and place a non-absorbing
   sensor on one arm. As you dial up the fraction of the sensor's
   latch paid from local heat, the sensor buys more **path
   distinguishability ($D$)** — and the downstream interference
   **visibility ($V$)** falls in exact lockstep:

$$V^2 + D^2 = 1.000$$

   Cold arm: $V = 1.00, D^2 = 0$. Self-funded arm (88 unpaid
   sensing events): still $V = 1.00, D^2 = 0$. Partially funded
   arm: $V = 0.573, D^2 = 0.671$ ($0.573^2 + 0.671 = 1.000$).
   Fully bath-funded arm: $V \approx 0, D^2 = 1.000$. All while
   distant spin entanglement stays above $S > 2.80$ unless a
   detector actually absorbs and kicks spin.
4. **The delayed-choice quantum eraser:** What if the passing arm
   instead hands its which-path tag *reversibly* to a clean local
   quantum register (paying zero thermal heat)? When the two arms
   recombine, the interference fringe is gone ($V = 0$, equal
   50/50 ports) because the register knows which way the branch
   went. Yet if you measure that register in a rotated basis
   *after* recombination — Wheeler's delayed choice — the outcomes
   sort cleanly into two complementary fringes at $\pm 100\%$
   visibility. Now let that register pay heat to a warm bath
   *first*, and try the exact same rotated readout: nothing comes
   back ($0.000 / 0.000$). You can erase a reversible tag; you
   cannot un-spend heat that has already been settled into a bath.

(One honesty note kept front and center in Paper V: in `ab ports`
[W26b], the interference fringe appears directly in raw wave
intensity $|\psi|^2$; in `quantum eraser` [W31], the two ports
report the recombination probability of indistinguishable branch
histories — bookkeeping complementarity paired with the wave
optics, not disguised as the same readout.)

**Try it live:** Open [Wilson's Flux → quantum
eraser](/flux-demo?sc=eraser&eraser=cold). Watch the cyan and amber
branches split around the flux ring and recombine. Step the
**sensor** menu from `cold` → `self-funded` → `partial bath` →
`full bath` and watch `V² + D²` stay pinned at `1.000` in the HUD.
Then try the three `ancilla` modes to watch the fringe vanish on
arrival, snap back at $\pm 1.000$ after a rotated readout, and die
permanently once bathed in heat.

**The textbook words:**

- **Born rule:** The law linking squared wave amplitudes (or branch
  norm) to outcome probabilities.
- **Decoherence:** The loss of interference when quantum phase
  information leaks out into an uncontrolled environment.
- **Landauer's principle:** Rolf Landauer's discovery (measured to
  ~10% in trapped-ion and colloidal labs) that erasing or
  irreversibly recording information carries an unavoidable
  thermodynamic heat cost ($\sim k_B T \ln 2$ per bit).
- **Englert complementarity ($V^2 + D^2 \le 1$):** The exact
  quantitative trade-off between wave-like fringe visibility ($V$)
  and particle-like which-path knowledge ($D$).
- **Delayed-choice quantum eraser:** Recovering conditional
  interference fringes by reading a reversible which-path marker in
  an incompatible basis *after* the paths have already recombined.

*v5.4 postscript (W36):* Landauer's principle is no longer a
qualitative slogan in this engine — the Creutz microcanonical bath
calibrates `T` within ~2%, and a live `WALL_DET` scan crosses the
~50% firing threshold (`0.523` vs `0.500`) at the Landauer scale
`E_res = T·ln2`. The "paid receipt" chapter now has a thermometer
and a price tag — and at v5.5 `W37e` extends the same funded/thermal
erasure to two-body exchange fringes (soak → quench → recollect
reads the fringe back at `0.5`).

---

## 8 · How to Catch Yourself Lying

Richard Feynman famously warned that the first principle of science
is not to fool yourself — and that you are the easiest person to
fool. Carl Sagan spent a lifetime reminding us that real science is
defined less by the grand claims it makes than by the ruthlessness
with which it tries to shoot them down.

A simulation is dangerously good at flattering its author. Without
hostile controls, almost any computer program can be massaged into
printing a curve that looks like textbook physics. That is why
every paper in this campaign keeps a permanent **honesty ledger** —
and publishes its failed tests, retracted bugs, and misses right in
the main text alongside the wins.

Four real catches from this campaign show what that discipline
looks like in practice:

- **The 91% radiation illusion (W7):** When we shook a charged
  packet inside a periodic box, our probes lit up with a huge
  magnetic shell ($B^2 = 81{,}156$) that looked like textbook
  dipole radiation. Then we added an *undriven* control arm — same
  charge, zero shaking — and found $73{,}776$ of that signal was
  trapped leftover noise ringing around the box! Only the $+7{,}380$
  difference was real radiation. The control arm stayed permanent.
- **The tautology trap (Paper II):** An early "conservation test"
  checked whether reflection plus transmission plus residue equaled
  $1$ — which is true by simple algebra even when the physics is
  leaking energy. We threw it out and replaced it with a true
  energy invariant.
- **The centroid trap (Paper V, M10.1):** The first draft of
  our experimental bounds audit measured light speed by tracking
  tiny wave packets across sharp slab boundaries. Those probes
  reported two alarming "failures": a $\sqrt{\alpha}$ gravity law
  and a directional split between the $x$, $y$, and $z$ axes. When
  we re-measured on clean, envelope-free torus waves, both
  vanished — they were packet-spreading artifacts, not laws of the
  lattice. The correction stays printed at the top of the bounds
  page.
- **The 32-bit browser trap:** Native C and browser WebAssembly ran
  bit-identically across seven test legs, yet our live `frame drag`
  browser demo spun *backwards*. A bisect caught a subtle ABI
  quirk: `lrint()` returns a 64-bit integer on desktop Linux but a
  32-bit integer in `wasm32`, quietly wrapping our frame-drag
  coupling constant negative. Fixing it to `llrint()` and sealing
  it into parity leg 6 guaranteed the browser runs the exact same
  physics as native silicon.

Once the artifacts were cleaned out, we laid `weyl`'s measured
discrete laws directly against published real-world experiments:

- **Cryogenic optical cavities & LHAASO gamma-ray bursts:** Real
  telescopes and optical resonators bound direction- or
  energy-dependent shifts in the speed of light to astonishing
  precision ($|\Delta c_\theta/c| \lesssim 10^{-18}$ in cavities;
  $E_{\text{QG},2} \gtrsim 6.9 \times 10^{11}$ GeV from multi-TeV
  gamma-ray bursts). Because `weyl`'s centered stencil has zero
  linear-$k$ error and only a smooth quadratic $(ka)^2$ tail, it
  passes cleanly as long as the lattice spacing is smaller than
  $\sim 10^{-15}$ m (cavities) or $\sim 1.7 \times 10^{-27}$ m
  (LHAASO — far smaller than collider scales, yet still roughly
  eight orders of magnitude larger than the Planck length).
- **Cassini solar-conjunction tracking:** Cassini pinned the
  Shapiro light-delay parameter to
  $\gamma_{\text{PPN}} - 1 = (2.1 \pm 2.3) \times 10^{-5}$.
  `weyl`'s bilateral handshake forces $\gamma_{\text{PPN}} = 1$ at
  linear order, with only a tiny quadratic gradient term of order
  $10^{-38}$ at solar-system field strengths.
- **Landauer calorimetry:** Trapped-ion experiments measure
  $\sim k_B T \ln 2$ per erased bit. `weyl` reproduces the exact
  *structure* (zero heat paid means zero erasure; erasure scales
  strictly with paid heat), and since `v5.4` carries a calibrated
  temperature scale (a microcanonical demon bath whose site-mean
  energy, log-slope, and field equipartition thermometers agree
  within ~2%), the lattice now measures the constant itself in
  lattice units: a live detector fires at the Boltzmann fraction
  $2^{-c}$ for latch price $E_{\mathrm{res}} = c\,T \ln 2$,
  crossing 50% at the Landauer point (W36).
- **LAGEOS & LARES satellites (honest miss):** Around spinning
  Earth, frame dragging falls off as $J / r^3$. On a periodic
  $32^3$ box, an unscreened gravity equation has no solution with a
  single net source, so `weyl` deliberately uses a Yukawa-screened
  kernel with range $\ell = 5$ cells. Direction and chirality
  match; the far-field power law does not, and the audit flags it
  openly as qualitative only.

---

## 9 · How to Read Papers I–V and the Engine Rulebooks

You do not have to read the whole site in order. Pick the question
you care about and jump straight in:

- **Paper I — *The Lattice Ledger*** (`moore26`, [Cartan's
  Cascade](/cascade-demo)): *best after Chapters 1, 6, 8.* Asks how
  much thermodynamics, electric circuitry (Ohm's law, Kirchhoff's
  rules, Z-pinch, Faraday induction), and optical coherence you can
  squeeze out of a strict local transaction grid — and measures the
  exact walls ($S = 2.000$ spacelike ceiling, idle 720° bit,
  work-odometer clock) where plain per-site arrays stop.
  [Page](/moore26-paper1) · [PDF](/preprints/paper1-moore26.pdf) ·
  [rules](/ref/moore26-rules.html)
- **Paper II — *The Second Sheet*** (`bravais`, [Dirac's
  Belt](/belt-demo)): *best after Chapters 1, 4, 6.* Upgrades each
  cell to a 96-state rotation-and-parity frame ($O_h^D$), earning
  $720^\circ$ spinors, spectral shell ladders, funded Maxwell
  demons, dynamic $\mathbb{Z}_2$ vison wakes, and heralded Bell
  swapping — pinpointing the quantum gap to joint-state
  factorizability. [Page](/bravais-paper2) ·
  [PDF](/preprints/paper2-bravais.pdf)
- **Paper III — *The Measurement Floor*** (`bravais` M6–M9): *best
  after Chapters 4, 7, 8.* Dismantles the quantum measurement
  oracle in seven concrete steps — Stern–Gerlach link analyzers,
  symmetry-forced coupling, deterministic microstate Born
  statistics, deferred collapse, and coherent field-record
  fringes — plus six real audit escapes.
  [Page](/bravais-paper3) · [PDF](/preprints/paper3-measurement.pdf)
- **Paper IV — *The Closed 36-Byte Loop*** (`bravais3`, [Dirac's
  Belt v3](/belt3-demo)): *best after Chapters 1, 3, 4.* Packs a
  float-free 16-bit Dirac wave, the 112/16/2 fermion-doubling
  stencil census, pointwise $1/\gamma$ proper time, and a sealed
  wave↔matter↔gauge energy loop into 36 bytes per site.
  [Page](/bravais-paper4) · [PDF](/preprints/paper4-closed-loop.pdf)
  · [rules](/ref/bravais3-rules.html)
- **Paper V — *The 384-Byte Counterexample*** (`weyl` v5.5,
  [Wilson's Flux](/flux-demo)): *best after Chapters 2, 3, 5, 7,
  8.* The sharpest standalone entry point. Retires five earlier
  belief hacks to unify electromagnetism and weak-field gravity
  into the $2 \times 2$ link-handshake mirror (forcing
  $\gamma_{\text{PPN}} = 1$ with zero dials), turns collapse,
  Englert complementarity ($V^2 + D^2 = 1.000$), and delayed-choice
  erasure into local heat accounting, and confronts LHAASO,
  cavities, Cassini, Landauer, and LAGEOS head-on. Every C register
  and function name is mapped in its Appendix B Rosetta Stone.
  [Page](/weyl-paper5) · [PDF](/preprints/paper5-weyl.pdf) ·
  [bounds](/weyl-bounds) · [rules](/ref/weyl-rules.html)
- **Engine rulebooks** ([meso3](/ref/meso3-rules.html),
  [moore26](/ref/moore26-rules.html),
  [bravais3](/ref/bravais3-rules.html),
  [weyl](/ref/weyl-rules.html)): skip these on your first pass.
  Come back whenever you want the exact byte map, tick execution
  order, and runtime knobs under the hood.

---

## 10 · The Master Jargon Decoder Ring

Keep this table open in a second tab whenever a preprint throws a
specialist term at you.

| Textbook term | Plain meaning | Chapter & live demo |
|---|---|---|
| **ADM shift ($\boldsymbol{\beta}$)** | a one-way speed bias on links sourced by spinning energy, dragging everything along with the spin | ch. 5 · `flux` ([frame drag](/flux-demo?sc=framedrag)) |
| **Aharonov–Bohm effect** | shifting an interference fringe by enclosing link twists between two paths that never touch the field | ch. 2 · `flux` ([ab ports](/flux-demo?sc=abports)) |
| **annihilation** | a `+q/−q` pair converting its bound circulation back into symmetric EM radiation — the return leg of the EM↔matter cycle | `flux` ([annihilation](/flux-demo?sc=annihilation) · W34 · v5.3) |
| **Bell / CHSH score ($S$)** | a 4-angle correlation test: classical local lists cap at $2.000$; quantum mechanics reaches $2.828$ | ch. 6 · `belt` (`swap`) |
| **bilateral handshake** | every hop needs consent from both sender and receiver clocks, squaring the slowdown to $\alpha^2$ | ch. 5 · `flux` ([gravity](/flux-demo?sc=gravity)) |
| **Born rule** | measurement outcome odds equal the squared wave amplitude (or branch norm) | ch. 7 · Paper III |
| **bound orbit / capture** | a grazing `+q/−q` flyby winding `~183°` into a bound pair before annihilation can claim it — then radiating half its energy when annihilation is armed | `flux` ([orbit](/flux-demo?sc=orbit) · W35 · v5.3) |
| **Carnot bound ($1 - T_c/T_h$)** | the hard ceiling on converting heat into work, enforced by requiring cold-side entropy dumping | ch. 1 · Paper I |
| **charge conjugation ($C(\psi)$)** | swapping a particle into its antimatter twin so it reads every link phase with the opposite sign | ch. 4 · `flux` ([cyclotron](/flux-demo?sc=cyclotron)) |
| **chiral bispinor ($L, R$)** | two massless left- and right-handed wave halves trading places to create mass and an internal clock | ch. 3 · `flux` ([boost](/flux-demo?sc=boost)) |
| **coboundary** | re-zeroing clocks at each cell without changing any closed-loop sum — pure coordinate change | ch. 2 · Papers II, V |
| **contractive update** | integer math that can only round energy downward (into a tracked heat bank), never mint it | ch. 1 · Paper IV |
| **decoherence** | losing interference when phase history leaks into an environment or thermal bath | ch. 7 · `flux` ([quantum eraser](/flux-demo?sc=eraser)) |
| **delayed-choice quantum eraser** | sorting a vanished fringe back into complementary fringes by measuring a reversible tag *after* recombination | ch. 7 · `flux` ([quantum eraser](/flux-demo?sc=eraser)) |
| **Dirac / Weyl fermion** | a relativistic spin-½ matter wave; massless = Weyl, massive (chiral-coupled) = Dirac | ch. 3 · Papers IV, V |
| **Englert complementarity** | the exact trade-off $V^2 + D^2 \le 1$ between fringe visibility and which-path knowledge | ch. 7 · `flux` ([quantum eraser](/flux-demo?sc=eraser)) |
| **entanglement swapping & herald** | correlating two distant particles via a local joint measurement on their twins, conditioned on the 2-bit outcome message | ch. 6 · `belt` (`swap`) |
| **exchange statistics / ℤ₂ link parity (`Z2L`)** | identical carriers colliding on a shared vertex anticommute on a 1-bit-per-link parity plane — bosons bunch (HOM `P_b = 1`), aligned fermions antibunch (`P_a = 1`), a singlet bunches, a vison or `π`-flux flips fermion→boson, funded + thermal erasure to `0.5` | W37 · v5.5 |
| **fermion doublers** | extra species copies forced by periodic cubic-grid geometry (Nielsen–Ninomiya theorem) | ch. 3 · Paper IV |
| **gauge potential ($A$) / Peierls phase** | the twist angle stored on a link between two neighboring cells | ch. 2 · `flux` ([cyclotron](/flux-demo?sc=cyclotron)) |
| **Gauss's law** | exact bookkeeping tying every hop of charge to the matching field change on the crossed link | ch. 2 · `flux` ([rutherford](/flux-demo?sc=rutherford)) |
| **Higgs screening ($m_W$)** | a local background field giving a gauge force a short exponential range instead of a $1/r^2$ tail | ch. 4 · Paper V §6 |
| **holonomy** | the net twist accumulated by carrying a state all the way around a closed loop of links | ch. 2, 4 · `flux` ([ab ports](/flux-demo?sc=abports)) |
| **Landauer's principle** | recording or erasing information irreversibly costs a real thermodynamic payment in heat | ch. 7 · `flux` ([quantum eraser](/flux-demo?sc=eraser)) |
| **lapse ($\alpha$)** | the local tick rate of time at a cell ($1$ flat, $<1$ slowed, $0$ frozen) | ch. 5 · `flux` ([gravity](/flux-demo?sc=gravity)) |
| **Leggett–Garg ($LG_4$)** | a Bell-like test run in *time* on one object, showing measurements disturb what they read | ch. 6 · Paper II |
| **Lorentz dilation ($1/\gamma$)** | slowing of a moving particle's internal clock as it spends its speed budget crossing space | ch. 3 · `flux` ([boost](/flux-demo?sc=boost&layer=propertime)) |
| **Lorentz-invariance violation** | tiny energy- or direction-dependent light-speed shifts expected of a discrete grid, bounded by cavities & LHAASO | ch. 8 · [bounds](/weyl-bounds) |
| **magnetic monopole** | an isolated magnetic pole where wrapped link phases jump a full $2\pi$ turn inside a single cube | ch. 2 · `flux` ([monopole](/flux-demo?sc=monopole)) |
| **Maxwell's demon** | a one-way sorting gate that only works while fueled and fails open when its wallet empties | ch. 1 · `belt` (`turnstile`) |
| **microcanonical (Creutz) bath** | a per-site demon purse `E_d = heat·W_QUANT + waveRem` giving a calibrated temperature — three independent reads lock within ~2%, and live `WALL_DET` clicks cross ~50% at the Landauer threshold `E_res = T·ln2` | ch. 7 · W36 · v5.4 |
| **non-Abelian ($SU(2)_L$)** | link rotations whose order matters, letting the field carry its own charge and self-interact | ch. 4 · `flux` ([weak SU(2)](/flux-demo?sc=weak)) |
| **parity ($g/u$) & parity violation** | mirror-image symmetry — and nature's habit of letting the weak force talk only to left-handed waves | ch. 4 · `flux` ([weak SU(2)](/flux-demo?sc=weak)) |
| **Pound–Rebka redshift** | lower observed frequency from a slower-ticking clock deeper in a gravity well | ch. 5 · `flux` ([instruments](/flux-demo?sc=instruments)) |
| **PPN $\gamma$ ($\gamma_{\text{PPN}}=1$)** | whether space curvature doubles light bending over clock slowdown alone | ch. 5 · `flux` ([gravity](/flux-demo?sc=gravity)) |
| **PR-box ($S = 4.000$)** | an idealized super-quantum correlation ceiling — stronger than nature's $2.828$ | ch. 6 · Papers II, IV |
| **screened Poisson / Yukawa tail** | a field that dies exponentially past a cutoff $\ell$ rather than stretching as $1/r$ | ch. 8 · [bounds](/weyl-bounds) |
| **Shapiro delay** | extra arrival time for a light pulse crossing a slower-cadence gravity well | ch. 5 · `flux` ([gravity](/flux-demo?sc=gravity)) |
| **spinor ($720^\circ$ sheet)** | a quantum orientation state that flips sign after one $360^\circ$ turn and resets after two | ch. 4 · `belt` (`wake`) |
| **vison** | one frustrated plaquette carrying a $\mathbb{Z}_2$ sign twist — the discrete atom of flux | ch. 4 · `belt` (`wake`) |
| **weak equivalence principle** | heavy and light falling identically because gravity acts through shared local clock geometry | ch. 5 · `flux` ([gravity](/flux-demo?sc=gravity)) |
| **vacuum breakdown / Schwinger pairs** | a strong enough electric field buying matter out of empty space | `flux` ([schwinger](/flux-demo?sc=schwinger) · W32 · Engine v5.1) |

---

*Companion pages: [weyl Tour](/weyl-tour) ·
[moore26 Tour](/moore26-tour) ·
[Nature → Substrate](/nature-translation) ·
[Transaction Ledger](/transaction-ledger) ·
[Engineering Patterns](/engineering-patterns) ·
[Redactions](/interference/archive/redactions)*
