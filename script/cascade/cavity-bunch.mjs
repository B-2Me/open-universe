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
// Straight torus ring: channel 6 = (1,1,0) diagonal wraps the 32^3
// torus in 32 hops. No corners — radiate re-emits on the armed
// channel and it lands on the next ring node. C=32; nu=32 -> 1024
// = 4*256 admitted. All cells (k,k,16) are even (sum 2k+16).
const ring = []; for (let k = 0; k < 32; k++) ring.push({ x: k, y: k, z: 16, c: 6 });
// Deep pave: w=600/300 -> line = w>>4 = 37 > nu*=32 — the mode sits
// BELOW the ladder's ground line (waveguide below cutoff): can't
// rung-cascade (needs nu>line), can't confirm-deposit (nu<line),
// can't stimulate (geo_gap=75 != 32). Only TTL radiative decay —
// which under modeLedger re-emits at mode nu on the ring channel.
const PAIR = c => { const lo = c & ~1; return c & 1 ? { ch: [lo, lo+1], w: [300, 600] } : { ch: [lo, lo+1], w: [600, 300] }; };
const pave = () => { for (const n of ring) { const { ch, w } = PAIR(n.c);
  q._moore26_winding_set(n.x, n.y, n.z, ch[0], w[0]); q._moore26_winding_set(n.x, n.y, n.z, ch[1], w[1]); } };
const thermo = () => { for (const n of ring) q._moore26_heat_set(n.x, n.y, n.z, H); };
const clampMode = () => { for (const n of ring) {
  q._moore26_packet_set(n.x, n.y, n.z, n.c, OCC); q._moore26_packet_nu_set(n.x, n.y, n.z, n.c, NU); } };
const ringHist = () => { const h = {}, mh = {}; let stand = 0;
  for (const n of ring) for (let c = 6; c <= 17; c++) {
    const p = Number(q._moore26_packet_get(n.x, n.y, n.z, c));
    if (p) { const nu = Number(q._moore26_packet_nu_get(n.x, n.y, n.z, c)); h[nu] = (h[nu] || 0) + p; }
    const s = Number(q._moore26_incipient_get(n.x, n.y, n.z, c));
    if (s) { stand += s;
      const mnu = Number(q._moore26_incipient_nu_get(n.x, n.y, n.z, c));
      mh[mnu] = (mh[mnu] || 0) + s; } }
  return { h, stand, mh }; };
const show = ({ h, stand, mh }) => { const ks = Object.keys(h).map(Number).sort((a,b)=>a-b);
  let tot=0, peak=-1, mx=0; for(const k of ks){tot+=h[k];if(h[k]>mx){mx=h[k];peak=k}}
  const atMode = ks.filter(k=>k>=NU-2&&k<=NU+2).reduce((s,k)=>s+h[k],0);
  const bins={}; for(const k of ks)bins[Math.floor(k/4)*4]=(bins[Math.floor(k/4)*4]||0)+h[k];
  const bk=Object.keys(bins).map(Number).sort((a,b)=>a-b);
  const mk = Object.keys(mh).map(Number).sort((a,b)=>a-b);
  const mAtMode = mk.filter(k=>k>=NU-2&&k<=NU+2).reduce((s,k)=>s+mh[k],0);
  const mbins={}; for(const k of mk)mbins[Math.floor(k/8)*8]=(mbins[Math.floor(k/8)*8]||0)+mh[k];
  const mbk=Object.keys(mbins).map(Number).sort((a,b)=>a-b);
  return `tot=${tot} nu*±2=${atMode} peak=${peak} standing=${stand} cloud@nu*=${mAtMode} cloud8=[${mbk.slice(0,10).map(k=>k+':'+mbins[k]).join(' ')}] bins4=[${bk.slice(0,12).map(k=>k+':'+bins[k]).join(' ')}]`; };
const cavityGates = rail => {
  q._moore26_merge_gate_set(48); q._moore26_merge_min_set(8);
  q._moore26_rail_gate_set(rail);                     // 0 = let offers arm (rail bypass skips arming)
  q._moore26_catch_gate_set(2);
  q._moore26_incip_ttl_set(40);                       // standing window ~ lap 32
  q._moore26_arm_burst_set(8);                        // arm 8 quanta/channel/tick — cloud builds faster
};

console.log(`straight torus ring C=32, nu*=${NU} admitted (32*32=1024=4*256), OCC=${OCC}`);
for (const [tag, spec, mode, ml, bc] of [
  ['M clamp no-bunch (15)     ', 15, 'clamp', 0, 0],
  ['M clamp bunch    (31)     ', 31, 'clamp', 0, 0],
  ['R ring+ML no-bunch (15)   ', 15, 'ring', 1, 0],
  ['R ring+ML bunch    (31)   ', 31, 'ring', 1, 0],
  ['R ring+ML+BC no-bunch(15) ', 15, 'ring', 1, 1],
  ['R ring+ML+BC bunch   (31) ', 31, 'ring', 1, 1],
]) {
  q._moore26_init(N, N, N);
  cavityGates(mode === 'ring' ? 0 : 64);
  q._moore26_mode_ledger_set(ml);
  q._moore26_bound_cond_set(bc);
  q._moore26_vac_rate_set(4);
  q._moore26_vac_spec_set(spec);
  pave();
  const e51 = Number(q._moore26_events(51));
  const t0 = () => { for (const n of ring) {
    q._moore26_packet_set(n.x, n.y, n.z, n.c, OCC); q._moore26_packet_nu_set(n.x, n.y, n.z, n.c, NU); } };
  if (mode === 'ring') t0();                        // single train — measure self-sustainment
  for (let t = 0; t < TICKS; t++) {
    thermo(); pave();
    if (mode === 'clamp') clampMode();
    q._moore26_tick();
    if (mode === 'ring' && (t === 49 || t === 199))
      console.log(`  ${tag} t=${t + 1}: ${show(ringHist())}`);
  }
  console.log(`${tag}: ${show(ringHist())}  minted ev51=${Number(q._moore26_events(51)) - e51}`);
}
