/* interferometer v3 — spectral fringe. Same-geometry two-stream
 * interference: A stream (ch6, nu=16, dense) dominates the detector
 * cloud; B stream (ch7, sparse) arrives with phase op_B = nu_B*L_B.
 * Merge gate admits B iff |op_B - op_A| <= gate (circular) — else
 * thermalizes. Sweep nu_B -> B survival fringes in nu-space:
 * delta_op = L_B*(nu_B-16) mod 256, destructive at 128.
 * L_B = 24 hops -> dips predicted at nu_B ~ 10.7 and ~21.3.
 * Census: surviving ch7 packets + detHeat + ev50. gate=0 control. */
import { loadM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q), NS = q._moore26_node_size();
const idx = (x,y,z) => (z*32+y)*32+x;
const heap = () => new Uint8Array(q.wasmMemory.buffer, q._moore26_state_pointer(), NS*32*32*32);
const pokeBorn = (x,y,z,c,v) => { heap()[idx(x,y,z)*NS + OFF.packetBorn + c] = v&255; };
const ring = []; for (let k = 0; k < 32; k++) ring.push([k, k, 16]);
const SRC = 16, DET = 24, TICKS = 300;

function run(nuB, gate) {
  q._moore26_init(32,32,32);
  q._moore26_rail_gate_set(0);
  q._moore26_arm_burst_set(4);           /* dense enough cloud, not saturated */
  q._moore26_cap_base_set(64);           /* headroom so offers reach the merge gate */
  q._moore26_merge_gate_set(gate);
  q._moore26_merge_min_set(1);
  q._moore26_vac_rate_set(0);
  q._moore26_mode_ledger_set(1);
  for (const [x,y,z] of ring) {
    q._moore26_winding_set(x,y,z,6,64); q._moore26_winding_set(x,y,z,7,64);
  }
  const [dx,dy,dz] = ring[DET];
  q._moore26_mass_set(dx,dy,dz,32);
  const e50 = Number(q._moore26_events(50));
  const [sx,sy,sz] = ring[SRC];
  let injected = 0;
  for (let t = 0; t < TICKS; t++) {
    if (!q._moore26_packet_get(sx,sy,sz,6)) {          /* steady A feed */
      q._moore26_packet_set(sx,sy,sz,6,2); q._moore26_packet_nu_set(sx,sy,sz,6,16);
      q._moore26_packet_par_set(sx,sy,sz,6,2); pokeBorn(sx,sy,sz,6,t&255);
    }
    if ((t&3)===0 && !q._moore26_packet_get(sx,sy,sz,7)) {
      q._moore26_packet_set(sx,sy,sz,7,1); q._moore26_packet_nu_set(sx,sy,sz,7,nuB);
      q._moore26_packet_par_set(sx,sy,sz,7,-1); pokeBorn(sx,sy,sz,7,t&255);
      injected++;
    }
    q._moore26_tick();
  }
  let bsurv = 0;
  for (const [x,y,z] of ring) bsurv += Number(q._moore26_packet_get(x,y,z,7));
  const dh = Number(q._moore26_heat_get(dx,dy,dz));
  const dop = (24*(nuB-16))&255;
  return { nuB, dop, bsurv, injected, dh, th: Number(q._moore26_events(50))-e50 };
}
console.log(' nuB  dOp  B-surv/inj  detHeat  ev50   (gate=32)');
for (const nb of [8,10,11,12,14,16,18,20,21,22,24]) {
  const r = run(nb, 32);
  console.log(`  ${String(r.nuB).padStart(2)}  ${String(r.dop).padStart(3)}    ${r.bsurv}/${r.injected}      ${r.dh}     ${r.th}`);
}
console.log('control gate=0:');
for (const nb of [10,16,21]) {
  const r = run(nb, 0);
  console.log(`  ${String(r.nuB).padStart(2)}  ${String(r.dop).padStart(3)}    ${r.bsurv}/${r.injected}      ${r.dh}     ${r.th}`);
}
