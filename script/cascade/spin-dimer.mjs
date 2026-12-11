// spin-dimer.mjs — qSpinCouple prototype: two massive odd cells bound
// across ONE committed conduit feel a hyperfine exchange force from
// their relative 2O frame dF=fA^-1*fB, dot=M26DOT[dF].
//
//   A=(13,16,16) B=(15,16,16) odd, mass=2048 (stays parked through
//   t~24 at sc=10; below the u16 well clamp under welltune(28,3)).
//   Conduit (14,16,16) even, committed via face pair w0=w1=120 —
//   MEISSNER-LOCKED: 120 < qSat=128 so Phase-4 conduction is OFF and
//   site_level=1 (recapture 1/16), and ground_floor=120 so controls
//   shed exactly nothing (floor=GF-16*|dot|=56 for updn).
//
//   arms: updn (0/1 -> dot=-4 attract + conduit shed->photon),
//         upup (0/0 -> dot=+4 repel), orth (0/2 -> dot=0 ctrl),
//         off (same as updn but sc=0).
//
//   The defect shed radiates TRANSPORTING edge packets (nu=s,
//   rotating channel). With qVacFlight=1 + qOpenBox=1 they cross the
//   box losslessly — node_opaque_flight now gates winding opacity on
//   >=qCommitMin, so 1-unit transit trails no longer self-pave a
//   -1nu/hop wake. Ledger: Ebox + nuFly + export[0] = const; updn
//   should export ~115-128 of its 128 emitted nu.
//
//   node script/cascade/spin-dimer.mjs [--sc=10] [--em=1] [--ticks=40]
//                                     [--mass=2048] [--w0=120] [--gf=120]
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const SC = +arg('sc', 10), EM = +arg('em', 1), T = +arg('ticks', 40);
const M0 = +arg('mass', 2048), W0 = +arg('w0', 120), GF = +arg('gf', 120);
const A = [13, 16, 16], B = [15, 16, 16], CJ = [14, 16, 16];
const ARMS = [
  { tag: 'updn', fa: 0, fb: 1, sc: SC },   /* dF=-e  dot=-4 attract+shed */
  { tag: 'upup', fa: 0, fb: 0, sc: SC },   /* dF=+e  dot=+4 repel       */
  { tag: 'orth', fa: 0, fb: 2, sc: SC },   /* dF=i   dot=0  control     */
  { tag: 'off',  fa: 0, fb: 1, sc: 0 },    /* dial-off control          */
];
/* x-axis transport pairs 3..6 — sum signed momentum = Fx integral */
const fx = (x, y, z) => { let f = 0; for (const e of [3, 4, 5, 6]) f += q._moore26_momentum_at_get(x, y, z, e); return f; };
/* full-grid ledger census: E_box (mass+winding+heat), nu in flight,
 * exported photon nu, max + total well, live mass positions */
function census() {
  let eb = 0, nuFly = 0, wmax = 0, wsum = 0, mTot = 0, pos = '';
  for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const m = q._moore26_mass_get(x, y, z); eb += m;
    if (m >= 50) { mTot += m; pos += ` (${x},${y},${z})${m}`; }
    for (let c = 0; c < 26; c++) eb += q._moore26_winding_get(x, y, z, c);
    for (let c = 6; c < 18; c++) { const p = q._moore26_packet_get(x, y, z, c); if (p) nuFly += p * q._moore26_packet_nu_get(x, y, z, c); }
    eb += q._moore26_heat_get(x, y, z);
    const w = q._moore26_well_get(x, y, z); if (w > wmax) wmax = w; wsum += w;
  }
  return { eb, nuFly, exp0: q._moore26_export_get(0), wmax, wsum, mTot, pos };
}
console.log(`=== spin-dimer: A=${A} B=${B} conduit=${CJ} sc=${SC} em=${EM} mass=${M0} w0=${W0} gf=${GF} vf=1 openbox=1 attract=1 welltune(28,3) ===`);
for (const arm of ARMS) {
  initM26(q, 32, 32, 32);
  q._moore26_momentum_set(255);
  q._moore26_spin_couple_set(arm.sc);
  q._moore26_energy_mass_set(EM);
  q._moore26_vac_flight_set(1);
  q._moore26_openbox_set(1);
  q._moore26_attract_set(1);
  q._moore26_ground_floor_set(GF);
  q._moore26_welltune_set(28, 3);
  q._moore26_mass_set(...A, M0); q._moore26_mass_set(...B, M0);
  q._moore26_winding_set(...CJ, 0, W0); q._moore26_winding_set(...CJ, 1, W0);
  q._moore26_odd_frame_set(...A, arm.fa); q._moore26_odd_frame_set(...B, arm.fb);
  console.log(`  --- ${arm.tag} (fA=${arm.fa} fB=${arm.fb} sc=${arm.sc}) ---`);
  for (let t = 0; t <= T; t++) {
    if (t) q._moore26_tick();
    if (t % 8 === 0 || t === T) {
      const c = census();
      const w0 = q._moore26_winding_get(...CJ, 0), w1 = q._moore26_winding_get(...CJ, 1),
            ht = q._moore26_heat_get(...CJ), wl = q._moore26_well_get(...CJ);
      console.log(`    t=${t} FA=${fx(...A)} FB=${fx(...B)} | cond w0=${w0} w1=${w1} heat=${ht} well=${wl} | Ebox=${c.eb} nuFly=${c.nuFly} exp0=${c.exp0} Etot=${c.eb + c.nuFly + Number(c.exp0)} wmax=${c.wmax} wsum=${c.wsum} | mTot=${c.mTot}${c.pos}`);
    }
  }
}
