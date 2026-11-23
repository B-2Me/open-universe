// spectral-forget.mjs — does qVacSpec make the pool's EMITTED spectrum
// a real distribution-level attractor?
//
// The point-map law (nu = h>>3) forgets by construction: every input
// collapses to one delta. The spectral law builds nu one ledger unit
// at a time — continue odds p = h*254/(h+K), K=1<<qVacSpec — giving
// geometric P(nu) with a bath-set scale. Test: different injected
// nu spectra on a MAINTAINED bath (thermostat — sealed baths die on
// the -1/128 drain before equilibrating, measured) must converge to
// the same exponential envelope. Feed nu is chosen ABOVE the expected
// envelope so feed spikes stay distinguishable from the attractor.
//
// Arms (thermostat H=2048, vac_rate=8, vacSpec=8 => p~0.886, mean~8.8):
//   A feed nu=192 x5/t   B feed nu=224 x5/t   C no feed (pure envelope)
//   D legacy point-map control (vacSpec=0, no feed): expect delta@255
import { loadM26, each3, rng } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, H = 2048, SPEC = 8, RATE = 8, TICKS = 600;
const rand = rng(1234);
const EDGE = [6,7,8,9,10,11,12,13,14,15,16,17];

const thermostat = () => each3(N, (x, y, z) => {
  if (!((x + y + z) & 1)) q._moore26_heat_set(x, y, z, H);
});
const inject = (nu, k) => {
  for (let i = 0; i < k; i++) {
    const x = (rand() % N) & ~1, y = (rand() % N) & ~1, z = (rand() % N) & ~1;
    const c = EDGE[rand() % 12];
    q._moore26_packet_set(x, y, z, c, 1);
    q._moore26_packet_nu_set(x, y, z, c, nu);
  }
};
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
// binned summary: feed-region spike (nu>=100) vs envelope (nu<100)
const summarize = h => {
  let env = 0, spike = 0, envW = 0, tot = 0;
  const bins = {};
  for (const [k, v] of Object.entries(h)) {
    const nu = +k; tot += v;
    if (nu >= 100) spike += v; else { env += v; envW += nu * v; }
    bins[Math.floor(nu / 4) * 4] = (bins[Math.floor(nu / 4) * 4] || 0) + v;
  }
  const bk = Object.keys(bins).map(Number).sort((a, b) => a - b);
  const bstr = bk.slice(0, 10).map(k => `${k}:${bins[k]}`).join(' ');
  return `tot=${tot} envelope(n<100)=${env} mean=${env ? (envW / env).toFixed(1) : '-'} spike(n>=100)=${spike}  bins4=[${bstr}]`;
};

for (const [tag, nu, k, spec] of [
  ['A feed nu=192', 192, 5, SPEC],
  ['B feed nu=224', 224, 5, SPEC],
  ['C pure pool ', 0, 0, SPEC],
  ['D point-map ', 0, 0, 0],
]) {
  q._moore26_init(N, N, N);
  q._moore26_vac_rate_set(RATE);
  q._moore26_vac_spec_set(spec);
  for (let t = 0; t < TICKS; t++) { thermostat(); if (k) inject(nu, k); q._moore26_tick(); }
  console.log(`${tag} spec=${spec}: ${summarize(nuHist())}  ev51=${q._moore26_events(51)} ev52=${q._moore26_events(52)}`);
}
