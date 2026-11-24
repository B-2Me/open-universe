/* recap-ensemble — ensemble statistics for the forbidden recapture.
 * rand_site is deterministic (site+salt+tick): "seeds" are
 * initial-condition variation — the detector sits at 12 different
 * ring positions (different si -> decorrelated rolls).
 * Per (seed, asym, mirror): detW growth = forbidden recaptures,
 * ev82 = tag declines. Report mean rate vs asym + CP mirror. */
import { loadM26 } from '../lib/m26.mjs';
const q = await loadM26();
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const TICKS = 200, SEEDS = 12;

function run(detIdx, asym, beamPar, detTag) {
  q._moore26_init(32,32,32);
  q._moore26_par_gate_set(1);
  q._moore26_par_flip_set(255);
  q._moore26_par_asym_set(asym);
  q._moore26_rail_sigma_set(64);
  q._moore26_vac_rate_set(0);
  q._moore26_mode_ledger_set(1);
  q._moore26_rail_gate_set(32);
  for (const [x,y,z] of ring) {
    q._moore26_winding_set(x,y,z,6,64); q._moore26_winding_set(x,y,z,7,64);
  }
  const [dx,dy,dz] = ring[detIdx];
  q._moore26_bondpar_set(dx,dy,dz,detTag);
  for (const [x,y,z] of ring) {
    q._moore26_packet_set(x,y,z,6,1); q._moore26_packet_nu_set(x,y,z,6,32);
    q._moore26_packet_par_set(x,y,z,6,beamPar);
  }
  const e82=Number(q._moore26_events(82));
  for (let t=0;t<TICKS;t++) q._moore26_tick();
  const dw=Number(q._moore26_winding_get(dx,dy,dz,6))+Number(q._moore26_winding_get(dx,dy,dz,7));
  return { recap: dw-128, declines: Number(q._moore26_events(82))-e82 };
}

console.log('asym  R+(+beam,-det)mean  R-(-beam,+det)mean  declines+/-');
for (const a of [0,64,128,192,255]) {
  let rp=0, rm=0, dp=0, dm=0;
  for (let s=0;s<SEEDS;s++) {
    const di=(s*5)%32;
    const r1=run(di,a,1,-127); rp+=r1.recap; dp+=r1.declines;
    const r2=run(di,a,-1,127); rm+=r2.recap; dm+=r2.declines;
  }
  console.log(`a=${String(a).padStart(3)}  ${(rp/SEEDS).toFixed(1)}  ${(rm/SEEDS).toFixed(1)}  ${(dp/SEEDS).toFixed(1)}/${(dm/SEEDS).toFixed(1)}`);
}
