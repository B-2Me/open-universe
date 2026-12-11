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
//   --mode=decoh arms (qDescDecoh, dial=(mode<<8)|ang; ang in 1/256
//   turns, --ang=N): density-driven bath kicks on desc records —
//   occ>0 even neighbors each kick once/tick with a deterministic
//   site tag. 'parked' = lone carrier at (8,8,9), occ=0 strict
//   vacuum immunity; 'vacdc' = singlet + decoh on, conduit-only
//   occupancy (1 kick/tick baseline); 'zdeph' = +SLAB of 6 mass
//   cells ringing B (~7 kicks/tick) -> X/Y contract decay,
//   dot -12 -> -4; 'iso' = mode 2 -> all blocks decay, dot -> 0.
//
//   --mode=desc arms (qDescForce): dot comes from the desc contraction
//   C_AB=<X_A X_B+Y_A Y_B+Z_A Z_B> on shared birth tags instead of
//   M26DOT[dF]. Encodings (u8 tags): product states use DISTINCT tags
//   (unique-tag X/Y terms contract to 0 on |0>); entangled states share
//   tag L with amp signs carrying the correlations:
//     prod-uu |up up>  C=+1  dot=+4 repel   (tA!=tB product)
//     prod-ud |up dn>  C=-1  dot=-4 attract, 128 nu shed
//     trip0   |T_0>    C=+1  dot=+4 (ZZ=-1, XX=YY=+1 -> net +1)
//     singlet |Psi->   C=-3  dot=-12: 3x attract, 192 nu shed
//                                  (exp0=184; conduit decommits at w=24<32)
//     trans   rigid translation: uu records, fA=fB=20 -> C invariant
//     rotflip singlet with fA=6 (pi about z) -> C flips to +1 (T_0)
//     off     singlet records + qDescForce=0 -> M26DOT[+e]=+4 repel
//
//   node script/cascade/spin-dimer.mjs [--sc=10] [--em=1] [--ticks=40]
//                                     [--mass=2048] [--w0=120] [--gf=120]
//                                     [--mode=desc]
import { loadM26, initM26 } from '../lib/m26.mjs';
import * as D from '../lib/desc.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const SC = +arg('sc', 10), EM = +arg('em', 1), T = +arg('ticks', 40);
const M0 = +arg('mass', 2048), W0 = +arg('w0', 120), GF = +arg('gf', 120);
const MODE = arg('mode', 'frames');
const A = [13, 16, 16], B = [15, 16, 16], CJ = [14, 16, 16];
/* desc encodings — {a, w:Map(tag->Pauli)} term objects */
const TA = 11, TB = 22, L = 33;
const T1 = (tag, p, a = 1) => ({ a, w: new Map([[tag, p]]) });
const MK = {
  uu:   () => [{ X: [T1(TA, 'X')], Z: [T1(TA, 'Z')] },
               { X: [T1(TB, 'X')], Z: [T1(TB, 'Z')] }],
  ud:   () => [{ X: [T1(TA, 'X')], Z: [T1(TA, 'Z')] },
               { X: [T1(TB, 'X')], Z: [T1(TB, 'Z', -1)] }],
  trip: () => [{ X: [T1(L, 'X')], Y: [T1(L, 'Y')], Z: [T1(L, 'Z')] },
               { X: [T1(L, 'X')], Y: [T1(L, 'Y')], Z: [T1(L, 'Z', -1)] }],
  sing: () => [{ X: [T1(L, 'X')], Y: [T1(L, 'Y')], Z: [T1(L, 'Z')] },
               { X: [T1(L, 'X', -1)], Y: [T1(L, 'Y', -1)], Z: [T1(L, 'Z', -1)] }],
};
/* qDescDecoh arms — deco dial = (mode<<8)|angle: angle in 1/256
 * turns (ang=16 -> 22.5 deg/kick), mode 1 = Z-deph, 2 = isotropic.
 * SLAB: mass cells ringing B — B's 26-nbr shell mixes even
 * face/corner cells with ODD edge cells (16,15,16 is odd — still
 * a valid edge-neighbor of B, occupancy only needs mass>0) ->
 * B sees ~7 material neighbors/tick vs A's 1 (CJ only), so decay
 * rate is density-driven ~7:1. 'parked' mints a lone
 * desc carrier at (8,8,9) — occ=0 strict vacuum immunity probe
 * (record must stay byte-exact, ev87=0). */
const SLAB = [[16, 16, 16], [15, 15, 16], [15, 17, 16], [15, 16, 15], [15, 16, 17], [16, 15, 16]];
const PC = [8, 8, 9], ANG = +arg('ang', 16);
const ARMS = MODE === 'decoh' ? [
  { tag: 'vac',    fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing', deco: 0, slab: 0 },
  { tag: 'vacdc',  fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing', deco: 1, slab: 0 },
  { tag: 'parked', fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing', deco: 1, slab: 0, parked: 1 },
  { tag: 'zdeph',  fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing', deco: 1, slab: 1 },
  { tag: 'zrot',   fa: 40, fb: 40, sc: SC, df: 1, mk: 'sing', deco: 1, slab: 1 },
  { tag: 'iso',    fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing', deco: 2, slab: 1 },
] : MODE === 'desc' ? [
  { tag: 'prod-uu', fa: 0, fb: 0, sc: SC, df: 1, mk: 'uu' },
  { tag: 'prod-ud', fa: 0, fb: 0, sc: SC, df: 1, mk: 'ud' },
  { tag: 'trip0',   fa: 0, fb: 0, sc: SC, df: 1, mk: 'trip' },
  { tag: 'singlet', fa: 0, fb: 0, sc: SC, df: 1, mk: 'sing' },
  { tag: 'trans',   fa: 20, fb: 20, sc: SC, df: 1, mk: 'uu' },
  { tag: 'rotflip', fa: 6, fb: 0, sc: SC, df: 1, mk: 'sing' },
  { tag: 'off',     fa: 0, fb: 0, sc: SC, df: 0, mk: 'sing' },
] : [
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
  q._moore26_desc_force_set(arm.df || 0);
  q._moore26_desc_decoh_set(arm.deco ? (arm.deco << 8) | ANG : 0);
  q._moore26_mass_set(...A, M0); q._moore26_mass_set(...B, M0);
  if (arm.slab) for (const s of SLAB) q._moore26_mass_set(...s, 200);
  let pc0 = null;
  if (arm.parked) {
    const DB = D.descBytes(q);
    q._moore26_mass_set(...PC, 400);
    D.dset(q, ...PC, D.packDesc(MK.sing()[0], DB));
    pc0 = Buffer.from(D.dget(q, ...PC));
  }
  if (arm.mk) {
    const DB = D.descBytes(q);
    const [dA, dB] = MK[arm.mk]();
    D.dset(q, ...A, D.packDesc(dA, DB)); D.dset(q, ...B, D.packDesc(dB, DB));
  }
  q._moore26_winding_set(...CJ, 0, W0); q._moore26_winding_set(...CJ, 1, W0);
  q._moore26_odd_frame_set(...A, arm.fa); q._moore26_odd_frame_set(...B, arm.fb);
  console.log(`  --- ${arm.tag} (fA=${arm.fa} fB=${arm.fb} sc=${arm.sc}) ---`);
  for (let t = 0; t <= T; t++) {
    if (t) q._moore26_tick();
    if (t % 8 === 0 || t === T) {
      const c = census();
      const w0 = q._moore26_winding_get(...CJ, 0), w1 = q._moore26_winding_get(...CJ, 1),
            ht = q._moore26_heat_get(...CJ), wl = q._moore26_well_get(...CJ);
      const ev87 = q._moore26_events(87);
      console.log(`    t=${t} FA=${fx(...A)} FB=${fx(...B)} | cond w0=${w0} w1=${w1} heat=${ht} well=${wl} | Ebox=${c.eb} nuFly=${c.nuFly} exp0=${c.exp0} Etot=${c.eb + c.nuFly + Number(c.exp0)} wmax=${c.wmax} wsum=${c.wsum} | mTot=${c.mTot} ev87=${ev87}${c.pos}`);
    }
  }
  if (arm.parked) {
    const pc1 = Buffer.from(D.dget(q, ...PC));
    console.log(`    parked desc: ${pc1.equals(pc0) ? 'BYTE-EXACT (occ=0 no-op)' : 'CHANGED'} ev87=${q._moore26_events(87)}`);
  }
}
