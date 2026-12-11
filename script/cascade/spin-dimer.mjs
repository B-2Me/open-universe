// spin-dimer.mjs — qSpinCouple prototype: two massive odd cells bound
// across ONE committed conduit feel a hyperfine exchange force from
// their relative 2O frame dF=fA^-1*fB, dot=M26DOT[dF].
//
//   A=(13,16,16) B=(15,16,16) odd, mass=8192 (PINNED: |p| never
//   reaches the hop gate -> momentum[e] IS the force integral,
//   flaw-style). Conduit (14,16,16) even, committed via face pair
//   w0=w1=1024 (face channel 0 is the +x lane toward B — the
//   mass-defect shed register).
//
//   arms: updn (0/1 -> dot=-4 attract + conduit shed->heat),
//         upup (0/0 -> dot=+4 repel), orth (0/2 -> dot=0 ctrl),
//         off (same as updn but sc=0).
//   --em=1 turns qEnergyMass on -> shed heat evaporates (ev44) and the
//   bound-state E_rest/well drops = the Delta->N+gamma mass splitting.
//
//   node script/cascade/spin-dimer.mjs [--sc=8] [--em=1] [--ticks=40]
import { loadM26, initM26 } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();

const SC = +arg('sc', 8), EM = +arg('em', 1), T = +arg('ticks', 40);
const A = [13, 16, 16], B = [15, 16, 16], CJ = [14, 16, 16];
const ARMS = [
  { tag: 'updn', fa: 0, fb: 1, sc: SC },   /* dF=-e  dot=-4 attract+shed */
  { tag: 'upup', fa: 0, fb: 0, sc: SC },   /* dF=+e  dot=+4 repel       */
  { tag: 'orth', fa: 0, fb: 2, sc: SC },   /* dF=i   dot=0  control     */
  { tag: 'off',  fa: 0, fb: 1, sc: 0 },    /* dial-off control          */
];
/* x-axis transport pairs 3..6 — sum signed momentum = Fx integral */
const fx = (x, y, z) => { let f = 0; for (const e of [3, 4, 5, 6]) f += q._moore26_momentum_at_get(x, y, z, e); return f; };
console.log(`=== spin-dimer: A=${A} B=${B} conduit=${CJ} sc=${SC} em=${EM} mass=8192 (pinned) ===`);
for (const arm of ARMS) {
  initM26(q, 32, 32, 32);
  q._moore26_momentum_set(255);
  q._moore26_spin_couple_set(arm.sc);
  q._moore26_energy_mass_set(EM);
  q._moore26_mass_set(...A, 8192); q._moore26_mass_set(...B, 8192);
  q._moore26_winding_set(...CJ, 0, 1024); q._moore26_winding_set(...CJ, 1, 1024);
  q._moore26_odd_frame_set(...A, arm.fa); q._moore26_odd_frame_set(...B, arm.fb);
  console.log(`  --- ${arm.tag} (fA=${arm.fa} fB=${arm.fb} sc=${arm.sc}) ---`);
  for (let t = 0; t <= T; t++) {
    if (t) q._moore26_tick();
    if (t <= 12 ? t % 2 === 0 : t % 8 === 0) {
      /* full-grid mass census (cells may hop — the site read is not
       * the cell); pos = the (x,y,z) of every live mass cell */
      let mTot = 0, pos = '';
      for (let z = 0; z < 32; z++) for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
        const m = q._moore26_mass_get(x, y, z);
        if (m >= 100) { mTot += m; pos += ` (${x},${y},${z})${m}`; }
      }
      const w0 = q._moore26_winding_get(...CJ, 0), w1 = q._moore26_winding_get(...CJ, 1),
            ht = q._moore26_heat_get(...CJ),
            wl = q._moore26_well_get(...CJ);
      console.log(`    t=${t} FA=${fx(...A)} FB=${fx(...B)} | cond w0=${w0} w1=${w1} heat=${ht} well=${wl} | mTot=${mTot}${pos}`);
    }
  }
}
