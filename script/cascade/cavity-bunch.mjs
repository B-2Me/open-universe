// cavity-bunch.mjs — Bose final-state selection under SUSTAINED
// occupation. The (1+n) term now lives where nature puts it: the
// emitted quantum picks its mode weighted by (1+occupation) and
// JOINS at the mode's nu — occupation = packets + standing cloud
// (incipients). Empty modes get the spontaneous unit-step walk.
//
//   M-arm: occupation clamp — ring channels held at n packets @ nu*
//          (mode thermostat). Mechanism check: do emissions land at
//          nu* on occupied channels?
//   R-arm: real ring — injected train at the admitted mode
//          (nu*C≡0 mod 256) with full cavity gates recirculates;
//          does circulation sustain n enough to self-bite?
// Signature: nu* excess on ring channels vs bunch-off control.
import { loadM26 } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, TICKS = 500, H = 2048, NU = 32, OCC = 10;
const CV = [,,,,,, [1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
const SIDE = [6, 8, 7, 9];
const PAIR = c => { const lo = c & ~1; return c & 1 ? { ch: [lo, lo+1], w: [100, 200] } : { ch: [lo, lo+1], w: [200, 100] }; };
function buildRing(r, cx, cy, z) {
  const nodes = []; let x = cx - r, y = cy;
  for (let s = 0; s < 4; s++) { const c = SIDE[s], v = CV[c];
    for (let i = 0; i < r; i++) { nodes.push({ x, y, z, c }); x += v[0]; y += v[1]; } }
  return nodes;
}
const ring = buildRing(6, 16, 16, 16);   // C=24; nu=32 -> 32*24=768=3*256 admitted
const pave = () => { for (const n of ring) { const { ch, w } = PAIR(n.c);
  q._moore26_winding_set(n.x, n.y, n.z, ch[0], w[0]); q._moore26_winding_set(n.x, n.y, n.z, ch[1], w[1]); } };
const thermo = () => { for (const n of ring) q._moore26_heat_set(n.x, n.y, n.z, H); };
const clampMode = () => { for (const n of ring) {
  q._moore26_packet_set(n.x, n.y, n.z, n.c, OCC); q._moore26_packet_nu_set(n.x, n.y, n.z, n.c, NU); } };
const ringHist = () => { const h = {};
  for (const n of ring) for (let c = 6; c <= 17; c++) {
    const p = Number(q._moore26_packet_get(n.x, n.y, n.z, c));
    if (p) { const nu = Number(q._moore26_packet_nu_get(n.x, n.y, n.z, c)); h[nu] = (h[nu] || 0) + p; } }
  return h; };
const show = h => { const ks = Object.keys(h).map(Number).sort((a,b)=>a-b);
  let tot=0, peak=-1, mx=0; for(const k of ks){tot+=h[k];if(h[k]>mx){mx=h[k];peak=k}}
  const atMode = ks.filter(k=>k>=NU-2&&k<=NU+2).reduce((s,k)=>s+h[k],0);
  const bins={}; for(const k of ks)bins[Math.floor(k/4)*4]=(bins[Math.floor(k/4)*4]||0)+h[k];
  const bk=Object.keys(bins).map(Number).sort((a,b)=>a-b);
  return `tot=${tot} nu*±2=${atMode} peak=${peak} bins4=[${bk.slice(0,12).map(k=>k+':'+bins[k]).join(' ')}]`; };
const cavityGates = () => {
  q._moore26_merge_gate_set(48); q._moore26_merge_min_set(8);
  q._moore26_rail_gate_set(64);  q._moore26_catch_gate_set(2);
  q._moore26_incip_ttl_set(40);                       // standing window >= lap 24
};

console.log(`ring C=24, nu*=${NU} admitted (32*24=768=3*256), OCC=${OCC}`);
for (const [tag, spec, mode] of [
  ['M clamp no-bunch (15)', 15, 'clamp'],
  ['M clamp bunch    (31)', 31, 'clamp'],
  ['R ring  no-bunch (15)', 15, 'ring'],
  ['R ring  bunch    (31)', 31, 'ring'],
]) {
  q._moore26_init(N, N, N);
  cavityGates();
  q._moore26_vac_rate_set(4);
  q._moore26_vac_spec_set(spec);
  pave();
  const e51 = Number(q._moore26_events(51));
  for (let t = 0; t < TICKS; t++) {
    thermo(); pave();
    if (mode === 'clamp') clampMode();
    else if (t % 8 === 0)     // sustained train at admitted mode
      for (const n of ring) { q._moore26_packet_set(n.x, n.y, n.z, n.c, 2); q._moore26_packet_nu_set(n.x, n.y, n.z, n.c, NU); }
    q._moore26_tick();
  }
  console.log(`${tag}: ${show(ringHist())}  minted ev51=${Number(q._moore26_events(51)) - e51}`);
}
