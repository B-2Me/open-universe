// bunch-test.mjs — is there a (1+n) bunching term on top of the
// spontaneous geometric floor?
//
// The stim path is the engine's existing Bose-analog: an offer with
// nu == geo_gap at a bound structure emits STIMULATOR+CLONE — 1 in,
// 2 out (resonance.mjs). Occupation at the line enhancing emission
// AT the line IS the bunching factor.
//
// PART 1 (Einstein A/B): wound emitter (6 committed pairs @128,
// pumped) probed at the line nu* at k quanta/tick via k distinct
// upstream cells. Emitted-at-line rate vs k: intercept = spontaneous
// (A), slope = stim coefficient (B). Plus off-resonant control.
//
// PART 2 (pool context): same emitter inside the spectral pool
// (thermostat H=2048, K=256, vacSpec=8). Does the emitted nu
// histogram show a spike at nu* above the geometric envelope — and
// does the pool's own low-nu tail stimulate (ev17>0 with no probe)?
import { loadM26 } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, K = [16, 16, 16], T = 200;
const CV = [,,,,,, [1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
const PAIRS = [6,7,8,9,10,11,12,13,14,15,16,17];
const seed = () => { for (const ch of PAIRS) q._moore26_winding_set(...K, ch, 128); };
const probe = (nu, k) => {
  for (let i = 0; i < k; i++) {           // k distinct upstream cells
    const c = 6 + i;
    q._moore26_packet_set(K[0]-CV[c][0], K[1]-CV[c][1], K[2]-CV[c][2], c, 1);
    q._moore26_packet_nu_set(K[0]-CV[c][0], K[1]-CV[c][1], K[2]-CV[c][2], c, nu);
  }
};
const nuCount = (nu) => {   // in-flight packets near the line, whole grid
  let n = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    for (let c = 0; c < 26; c++) {
      const p = Number(q._moore26_packet_get(x, y, z, c));
      if (p && Math.abs(Number(q._moore26_packet_nu_get(x, y, z, c)) - nu) <= 1) n += p;
    }
  return n;
};

// ---- find the line: sweep probe nu at k=1 ----
console.log('PART 1 — line sweep (k=1/tick, 60t each):');
for (let nu = 28; nu <= 36; nu++) {
  q._moore26_init(N, N, N);
  q._moore26_wear_decay_set(0); q._moore26_incip_ttl_set(249);
  q._moore26_vac_rate_set(0);
  seed();
  const e0 = Number(q._moore26_events(17));
  for (let t = 0; t < 60; t++) { seed(); probe(nu, 1); q._moore26_tick(); }
  const e1 = Number(q._moore26_events(17));
  if (e1 - e0) console.log(`  nu=${nu}: ev17=${e1 - e0}  <== LINE`);
}
const NU = 32;   // refine below if sweep says otherwise
console.log(`PART 1 — rate sweep at nu=${NU} (200t):`);
for (const k of [0, 1, 2, 4, 8, 12]) {
  q._moore26_init(N, N, N);
  q._moore26_wear_decay_set(0); q._moore26_incip_ttl_set(249);
  q._moore26_vac_rate_set(0);
  seed();
  const e0 = Number(q._moore26_events(17));
  for (let t = 0; t < T; t++) { seed(); probe(NU, k); q._moore26_tick(); }
  const e1 = Number(q._moore26_events(17));
  console.log(`  k=${String(k).padStart(2)}/tick: ev17=${e1 - e0}  in-flight@line=${nuCount(NU)}`);
}
console.log('  off-resonant control nu=40, k=8:');
{
  q._moore26_init(N, N, N);
  q._moore26_wear_decay_set(0); q._moore26_incip_ttl_set(249); q._moore26_vac_rate_set(0);
  seed();
  const e0 = Number(q._moore26_events(17));
  for (let t = 0; t < T; t++) { seed(); probe(40, 8); q._moore26_tick(); }
  console.log(`    ev17=${Number(q._moore26_events(17)) - e0} (should be ~0)`);
}
console.log('PART 2 — emitter inside spectral pool (H=2048 K=256 vacSpec=8, 400t):');
for (const [tag, k] of [['no probe   ', 0], ['probe nu* x4', 4], ['probe nu40x4', 4]]) {
  q._moore26_init(N, N, N);
  q._moore26_wear_decay_set(0); q._moore26_incip_ttl_set(249);
  q._moore26_vac_rate_set(8); q._moore26_vac_spec_set(8);
  seed();
  const thermo = () => { for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    if (!((x + y + z) & 1)) q._moore26_heat_set(x, y, z, 2048); };
  const e0 = Number(q._moore26_events(17));
  const nuProbe = tag.includes('nu40') ? 40 : NU;
  for (let t = 0; t < 400; t++) { thermo(); seed(); if (k) probe(nuProbe, k); q._moore26_tick(); }
  const e1 = Number(q._moore26_events(17));
  // nu histogram near the line
  const h = {};
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
    for (let c = 0; c < 26; c++) {
      const p = Number(q._moore26_packet_get(x, y, z, c));
      if (p) { const nu = Number(q._moore26_packet_nu_get(x, y, z, c)); h[nu] = (h[nu] || 0) + p; }
    }
  const band = [28, 29, 30, 31, 32, 33, 34, 35, 36].map(n => `${n}:${h[n] || 0}`).join(' ');
  console.log(`  ${tag}: ev17=${e1 - e0}  line-band=[${band}]`);
}
