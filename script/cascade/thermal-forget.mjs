// thermal-forget.mjs — is the heat pool a FORGETTING POOL?
// Inject packet spectra of different SHAPE but the same POWER into a
// seeded heat bath. Absorbed nu -> heat (ev52); hot cells re-emit at
// nu = h>>3 (thermal re-emission). If the pool forgets, arms with
// different input nu but equal power must converge to the same bath
// heat and the same emitted spectrum. A different-power arm is the
// control: it must land on a DIFFERENT bath state.
//
// Arms (power = nu*count per tick):
//   A nu=16 x16  (256/t)   B nu=64 x4  (256/t)   C nu=128 x2 (256/t)
//   D nu=64 x8   (512/t — power control)
// Feed for 600t, then 300t quiet window — surviving in-flight packets
// are dominantly re-emission (feed packets absorb/decay). Emitted
// spectrum = packetNu histogram over all cells at end.
import { loadM26, each3, rng } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, H0 = 1024, FEED_T = 600, QUIET_T = 300;
const rand = rng(1234);
const EDGE = [6,7,8,9,10,11,12,13,14,15,16,17];

const seedBath = () => each3(N, (x, y, z) => {
  if (!((x + y + z) & 1)) q._moore26_heat_set(x, y, z, H0);
});
const inject = (nu, k) => {
  for (let i = 0; i < k; i++) {
    const x = (rand() % N) & ~1, y = (rand() % N) & ~1, z = (rand() % N) & ~1;
    const c = EDGE[rand() % 12];
    q._moore26_packet_set(x, y, z, c, 1);
    q._moore26_packet_nu_set(x, y, z, c, nu);
  }
};
const meanHeat = () => { let s = 0, n = 0; each3(N, (x, y, z) => { s += Number(q._moore26_heat_get(x, y, z)); n++; }); return Math.round(s / n); };
const nuHist = () => {
  const h = {};
  each3(N, (x, y, z) => {
    for (let c = 0; c < 26; c++) {
      const p = Number(q._moore26_packet_get(x, y, z, c));
      if (p) { const nu = Number(q._moore26_packet_nu_get(x, y, z, c)); h[nu] = (h[nu] || 0) + p; }
    }
  });
  return h;
};
const show = h => {
  const ks = Object.keys(h).map(Number).sort((a, b) => a - b);
  if (!ks.length) return '(empty)';
  let p = ks[0]; for (const k of ks) if (h[k] > h[p]) p = k;
  const top = ks.map(k => [k, h[k]]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  return `peak=${p} tot=${ks.reduce((s, k) => s + h[k], 0)} top=[${top.map(([k, v]) => `${k}:${v}`).join(' ')}]`;
};

for (const [tag, nu, k] of [['A nu=16 x16', 16, 16], ['B nu=64 x4 ', 64, 4], ['C nu=128x2 ', 128, 2], ['D nu=64 x8 ', 64, 8]]) {
  q._moore26_init(N, N, N);
  q._moore26_vac_rate_set(8);          // fast re-emission for signal
  seedBath();
  for (let t = 0; t < FEED_T; t++) { inject(nu, k); q._moore26_tick(); }
  const hFeed = meanHeat(), hMid = nuHist();
  for (let t = 0; t < QUIET_T; t++) q._moore26_tick();
  console.log(`${tag}: heat@feed=${hFeed} heat@end=${meanHeat()}  mid-spec{${show(hMid)}}  end-spec{${show(nuHist())}}  ev52=${q._moore26_events(52)}`);
}
