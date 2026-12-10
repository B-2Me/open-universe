// dedx.mjs — stopping power dE/dx: packet nu decrement per hop
// through committed structure vs bare vacuum (targets D.51).
//
// A probe rides ch6=(1,1,0) along corridor y-x=cj at z=16.
// --shots=S launches S probes on parallel corridors cj=c0,c0+2,...
//   (each corridor is an independent rand_site sequence — identical
//   re-runs are deterministic, shifted sites decorrelate the drip).
// Arm 'wire': committed cells (winding=64 on ch6,7) on corridor
//   segment k in [K0,K1] — the conduit lane ON the corridor.
// Arm 'slab': committed BLOCK of depth D cells around the corridor(s),
//   optional --mass=M material, --pave6=0 leaves ch6 lane unworn.
// Arm 'vac': nothing — the lone-quantum drip baseline.
// Per tick, track each corridor's strongest ch6 packet: (x, nu).
//   node script/cascade/dedx.mjs --arm=wire --k0=1 --k1=15 --nu=96
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TZ = 16;
const ARM = arg('arm', 'vac');
const K0 = +arg('k0', 10), K1 = +arg('k1', 20);   // corridor k: cell (6+k, 6+k+cj)
const WDEP = +arg('w', 64);                       // committed winding depth
const NU0 = +arg('nu', 96) | 0;
const V0 = +arg('v', 1) | 0;                          // packet count — swarm arm: the
                                                      // density tax (v*live)>>8 only bites v>1
const SHOTS = +arg('shots', 1) | 0;
const C0 = +arg('c0', 6);                         // first corridor y-x offset (even)
const offs = Array.from({ length: SHOTS }, (_, j) => C0 + 2 * j);

initM26(q, N, N, N);
q._moore26_vac_rate_set(0);
q._moore26_reflect_set(255);
if (+arg('vf', 0)) q._moore26_vac_flight_set(1);   /* lossless-vacuum
   flight inversion: 0 toll/drip/catch in bare cells, stochastic
   occupancy attenuation, toll fires only where medium present */
const nb = q._moore26_node_size();
const IDX = (x, y, z) => (z * N * N + y * N + x) * nb;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), nb * N * N * N);
const op = OFF.packet, on = OFF.packetNu;
const cell = (k, cj) => [6 + k, 6 + k + cj, TZ];

if (ARM === 'wire') {
  for (const cj of offs)
    for (let k = K0; k <= K1; k++) {
      const c = cell(k, cj);
      q._moore26_winding_set(...c, 6, WDEP); q._moore26_winding_set(...c, 7, WDEP);
    }
} else if (ARM === 'slab') {
  // committed block around each corridor on k in [K0,K1]
  const D = +arg('d', 2), MASS = +arg('mass', 0), PAVE6 = +arg('pave6', 1) > 0;
  const HHEAT = +arg('hheat', 0);   /* >0: thermal-bath arm — paint
    heat instead of winding (opacity under qVacFlight) */
  for (const cj of offs)
    for (let x = 6 + K0; x <= 6 + K1; x++)
      for (let y = x + cj - D; y <= x + cj + D; y++)
        for (let z = TZ; z <= TZ; z++) {
          if (x < 0 || y < 0 || z < 0 || x >= N || y >= N || z >= N) continue;
          if ((x + y + z) % 2 !== 0) continue;        // even cells only
          for (const ch of [6, 7, 8, 9, 10, 11, 12, 13])
            if (PAVE6 || ch !== 6) q._moore26_winding_set(x, y, z, ch, WDEP);
          if (MASS) q._moore26_mass_set(x, y, z, MASS);
          if (HHEAT) q._moore26_heat_set(x, y, z, HHEAT);
        }
}

for (const cj of offs) {
  q._moore26_packet_set(6, 6 + cj, TZ, 6, V0);
  q._moore26_packet_nu_set(6, 6 + cj, TZ, 6, NU0);
}
const trajs = offs.map(() => []);
for (let t = 0; t < 40; t++) {
  q._moore26_tick();
  const h = heap();
  for (let j = 0; j < SHOTS; j++) {
    const cj = offs[j];
    let bp = 0, bx = -1, bn = 0, bch = -1;
    for (let x = 0; x < N; x++) {
      const y = x + cj;
      if (y < 0 || y >= N) continue;
      const i = IDX(x, y, TZ);
      for (let c = 6; c < 18; c++) {
        const p = h[i + op + c], pn = h[i + on + c];
        if (p > bp && pn > 0) { bp = p; bx = x; bn = pn; bch = c; }
      }
    }
    if (bp > 0) trajs[j].push([bx, bn, bch, bp]);
  }
}
const fit = (pts, k) => {
  const m = pts.length; if (m < 3) return NaN;
  const sx = pts.reduce((s, p) => s + p[0], 0) / m, sy = pts.reduce((s, p) => s + p[k], 0) / m;
  let num = 0, den = 0;
  for (const p of pts) { num += (p[0] - sx) * (p[k] - sy); den += (p[0] - sx) ** 2; }
  return num / den;
};
console.log(`dedx arm=${ARM} k=[${K0},${K1}] w=${WDEP} nu0=${NU0} v0=${V0} shots=${SHOTS} c0=${C0}`);
let maxX = [], exitNu = [];
for (let j = 0; j < SHOTS; j++) {
  const tr = trajs[j];
  const cj = offs[j];
  console.log(`  corridor c=${cj}: ${tr.map(p => `x${p[0]}:nu${p[1]}/v${p[3]}`).join(' ')}${tr.length ? '' : ' (no packet)'}`);
  if (tr.length) { maxX.push(tr[tr.length - 1][0]); exitNu.push(tr[tr.length - 1][1]); }
  if (tr.length > 2) {
    const inSt = tr.filter(([x]) => x >= 6 + K0 && x <= 6 + K1);
    const cs = fit(inSt, 3);
    console.log(`    slope all=${fit(tr, 1).toFixed(3)}  in-struct=${isNaN(fit(inSt, 1)) ? 'n/a' : fit(inSt, 1).toFixed(3)} nu/link` +
      `  count: in-struct=${isNaN(cs) ? 'n/a' : cs.toFixed(2)} v/link  exit-v=${tr[tr.length - 1][3]}`);
  }
}
if (maxX.length)
  console.log(`  reach: mean max-x=${(maxX.reduce((a, b) => a + b, 0) / maxX.length).toFixed(1)}  exit nu: ${exitNu.join(',')}`);
