/* frame-rw.mjs — Rauch–Werner sheet test for the moore26 2O frame
 * channel (qFrameGate). Equal-length path interference: two packets
 * walk the SAME number of hops with the SAME nu/age to the SAME
 * absorber, differing ONLY in edge ORDER — the non-abelian double
 * cover records the difference.
 *
 *   ch6 = ( 1, 1, 0)   ch8 = ( 1,-1, 0)   ch10 = ( 1, 0, 1)
 *   ch12 = ( 1, 0,-1)   (fcc edge channels)
 *   Arm A (360°):  P1 = ch6,ch8 -> frame g6*g8 = -k
 *                  P2 = ch8,ch6 -> frame g8*g6 = +k   dF=-e: DECLINE
 *   Arm C (turn):  P3 = ch10,ch12 -> g10*g12 = +j, dF = kj = -i:
 *                  a ROTATED history, not conjugate — ADMIT under the
 *                  true double-cover gate (dF==-e only); an exact-
 *                  match gate would wrongly decline this arm.
 *   Arm B (720°):  P1 = ch6,ch8,ch6,ch8 -> (-k)^2 = -e
 *                  P2 = ch8,ch6,ch8,ch6 -> ( k)^2 = -e   dF=+e: ADMIT
 *
 * Determinism: catch_gate=1 makes every arrived packet arm as an
 * incipient the same tick — intermediate nodes are read via
 * incip_frame_get and the packet re-seeded onward, so the ENGINE
 * accumulates the sheet through real hops. Lanes pre-worn to
 * winding=256 + qRailGate -> rail=1 (decay/drip dead); sigma=255
 * leaves only a ~1/256 arm-skip (walk() reports dead if it hits).
 * qMergeGate=32 runs LIVE throughout — equal-op paths pass the op
 * gate, proving the sheet split is frame physics, not phase.
 *
 * Run: node script/cascade/frame-rw.mjs
 */
import { loadM26, initM26 } from '../lib/m26.mjs';

const M = await loadM26();
const N = 16;
const ev = i => Number(M._moore26_events(i));
const w = (x, y, z) => [(x + N) % N, (y + N) % N, (z + N) % N];

// FCC edge channels used
const VEC = { 6: [1, 1, 0], 8: [1, -1, 0], 10: [1, 0, 1], 12: [1, 0, -1] };
const NU = 8;

function setup(gate) {
  M._moore26_init(N, N, N);
  M._moore26_catch_gate_set(1);      // every arrived offer arms
  M._moore26_rail_gate_set(16);      // winding>=16 -> rail: decay/drip dead
  M._moore26_rail_sigma_set(255);    // bypass ~never (1/256)
  M._moore26_incip_ttl_set(249);     // standing cloud outlives the arm
  M._moore26_merge_min_set(256);     // arbitration only at massive nodes
  M._moore26_merge_gate_set(32);     // op-phase gate LIVE — orthogonality
  M._moore26_frame_gate_set(gate);
}

// pre-wear a lane: packet arriving at (x,y,z) on channel c rides a
// worn rail -> decay exempt, drip dead.
const pave = (x, y, z, c) =>
  M._moore26_winding_set(...w(x, y, z), c, 256);

/* Walk one packet through a channel sequence. Each hop: the packet
 * is seeded on channel seq[i] at the current node with the frame
 * accumulated so far; the tick carries it along seq[i]'s edge into
 * the next node, where it arms (catch=1) and its frozen incipFrame
 * is read back — the sheet the ENGINE built — then cleared and the
 * packet re-seeded on the next channel. At the last node the packet
 * is left to the absorber's gate. Returns {frame, armed} at the
 * terminus (frame=-1 if a packet died in flight). */
function walk(seq) {
  let [x, y, z] = w(0, 0, 0);
  let frame = 0;               // +e — no history
  for (let i = 0; i < seq.length; i++) {
    const c = seq[i];
    M._moore26_packet_set(x, y, z, c, 1);
    M._moore26_packet_nu_set(x, y, z, c, NU);
    M._moore26_packet_frame_set(x, y, z, c, frame);
    const [nx, ny, nz] = w(x + VEC[c][0], y + VEC[c][1], z + VEC[c][2]);
    M._moore26_tick();
    const inc = M._moore26_incipient_get(nx, ny, nz, c);
    const pk = M._moore26_packet_get(nx, ny, nz, c);
    if (!inc && i + 1 < seq.length)
      return { frame: -1, armed: 0,
        dead: `hop ${i} ch${c} inc=0 pkt@${nx},${ny},${nz}=${pk}` };
    if (inc) {
      frame = M._moore26_incip_frame_get(nx, ny, nz, c);
      if (i + 1 < seq.length)
        M._moore26_incipient_set(nx, ny, nz, c, 0);
    } else {
      // last hop: declined (consumed) or parked — the caller reads
      // ev50/ev52 to tell which; the arriving frame still booked.
      frame = M._moore26_packet_frame_get(nx, ny, nz, c);
    }
    [x, y, z] = [nx, ny, nz];
  }
  const last = seq[seq.length - 1];
  return { frame, armed: M._moore26_incipient_get(x, y, z, last) };
}

console.log('frame-rw: equal-length Rauch-Werner test of the 2O sheet gate\n');
console.log('expected frames: P1(6,8)=-k=7  P2(8,6)=+k=6  P^2=(±k)^2=-e=1\n');

/* ---------------- ARM A: 2-hop order swap (360 deg) ---------------- */
{
  setup(1);
  // standing path P1 = 6->8 to absorber (2,0,0)
  pave(1, 1, 0, 6); pave(2, 0, 0, 8);
  M._moore26_mass_set(2, 0, 0, 512);
  const p1 = walk([6, 8]);
  console.log(`A/P1 [6,8] -> (2,0,0): frame=${p1.frame} armed=${p1.armed}`);

  // probe path P2 = 8->6, same length/age/nu
  pave(1, -1, 0, 8); pave(2, 0, 0, 6);
  const e50 = ev(50), e52 = ev(52), h0 = M._moore26_heat_get(2, 0, 0);
  const p2 = walk([8, 6]);
  const dh = M._moore26_heat_get(2, 0, 0) - h0;
  console.log(`A/P2 [8,6] -> (2,0,0): frame=${p2.frame} armed=${p2.armed}` +
    `  ev50+${ev(50) - e50} ev52+${ev(52) - e52} heat+${dh}`);
  const aPass = p1.frame === 7 && p2.frame === 6 &&
    p1.armed > 0 && p2.armed === 0 && ev(50) - e50 >= 1 && dh >= NU;
  console.log(`ARM A: ${aPass ? 'PASS' : 'FAIL'} — conjugate sheets ` +
    `(dF=-e) decline while same-length/same-op admits control`);

  // control: gate off -> P2 must admit (registers inert)
  setup(0);
  pave(1, 1, 0, 6); pave(2, 0, 0, 8); pave(1, -1, 0, 8); pave(2, 0, 0, 6);
  M._moore26_mass_set(2, 0, 0, 512);
  const c1 = walk([6, 8]);
  const c2 = walk([8, 6]);
  console.log(`A/control gate=0: P1 frame=${c1.frame} armed=${c1.armed}` +
    `  P2 frame=${c2.frame} armed=${c2.armed}` +
    `  ${c2.armed > 0 ? 'PASS' : 'FAIL'}`);
}

/* ------- ARM C: rotated-history discriminator ([10,12] vs [6,8]) ------- */
{
  setup(1);
  pave(1, 1, 0, 6); pave(2, 0, 0, 8);
  M._moore26_mass_set(2, 0, 0, 512);
  const p1 = walk([6, 8]);
  console.log(`C/P1 [6,8] -> (2,0,0): frame=${p1.frame} armed=${p1.armed}`);

  // P3 = [10,12]: same length/age/op, lands g10*g12 = +j (frame 4);
  // dF = (k)(j) = -i (frame 3) — a 90-degree-rotated history, NOT
  // the conjugate sheet. Double-cover gate admits; an exact-match
  // gate would decline (the bug this arm exists to discriminate).
  pave(1, 0, 1, 10); pave(2, 0, 0, 12);
  const e50 = ev(50), e52 = ev(52);
  const p3 = walk([10, 12]);
  console.log(`C/P3 [10,12] -> (2,0,0): frame=${p3.frame} armed=${p3.armed}` +
    `  ev50+${ev(50) - e50} ev52+${ev(52) - e52}`);
  const cPass = p1.frame === 7 && p3.frame === 4 &&
    p1.armed > 0 && p3.armed > 0 && ev(50) - e50 === 0;
  console.log(`ARM C: ${cPass ? 'PASS' : 'FAIL'} — rotated history ` +
    `(dF=-i, a real turn, not -e) admits: the gate reads the ` +
    `double cover, not exact equality`);
}

/* ------------- ARM B: 4-hop double swap (720 deg) ------------- */
{
  setup(1);
  pave(1, 1, 0, 6); pave(2, 0, 0, 8); pave(3, 1, 0, 6); pave(4, 0, 0, 8);
  M._moore26_mass_set(4, 0, 0, 512);
  const p1 = walk([6, 8, 6, 8]);
  console.log(`B/P1 [6,8,6,8] -> (4,0,0): frame=${p1.frame} armed=${p1.armed}`);

  pave(1, -1, 0, 8); pave(2, 0, 0, 6); pave(3, -1, 0, 8); pave(4, 0, 0, 6);
  const e50 = ev(50), e52 = ev(52);
  const p2 = walk([8, 6, 8, 6]);
  console.log(`B/P2 [8,6,8,6] -> (4,0,0): frame=${p2.frame} armed=${p2.armed}` +
    `  ev50+${ev(50) - e50} ev52+${ev(52) - e52}`);
  const bPass = p1.frame === 1 && p2.frame === 1 &&
    p1.armed > 0 && p2.armed > 0 && ev(50) - e50 === 0;
  console.log(`ARM B: ${bPass ? 'PASS' : 'FAIL'} — 720° returns to the ` +
    `same sheet (dF=+e): constructive admission restored`);
}
