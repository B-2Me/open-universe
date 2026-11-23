// batheq-test.mjs — thermal occupation: does the two-way bath exchange
// (qBathEq) produce a SEED-INDEPENDENT lane-content fixed point w̄(T)?
//
// Arms:
//   cold      — bathEq armed, no heat: must do nothing (T→0 immunity)
//   oneway    — mutfric only + hot thermostat: erosion, no floor
//               (diagnostic: the asymmetry half of the ensemble)
//   twoway    — bathEq + hot thermostat: w̄ = heat>>qBathEq target
//   conserve  — twoway, NO thermostat (closed bath): ledger audit —
//               winding↔heat 1:1 (modulo the −1/128 calibrated sink)
//
// Each arm runs at seed depth 300 AND 512. If the t-end depth
// histogram peaks coincide across seeds, w̄(T) is a bath-set
// attractor, not a formation remnant. ev79 = erosion events,
// ev80 = bath investments.
import { loadM26, each3 } from '../lib/m26.mjs';

const q = await loadM26();
const N = 32, TICKS = 900, SEEDS = [300, 512];
const arg = (k, d) => {
  const a = process.argv.find(a => a.startsWith(`--${k}=`));
  return a ? a.split('=')[1] : d;
};
const HEAT = parseInt(arg('heat', '2048'));   // bath T
const BSHIFT = parseInt(arg('bathshift', '4')); // w̄ = heat>>shift
const MFRIC = parseInt(arg('mutfric', '64'));
const WB = HEAT >> BSHIFT;

const seedGas = (depth) => {
  each3(N, (x, y, z) => {
    if ((x + y + z) & 1) return;              // even conduits only
    q._moore26_winding_set(x, y, z, 6, depth);
  });
};
const thermostat = () => {
  each3(N, (x, y, z) => {
    if ((x + y + z) & 1) return;
    q._moore26_heat_set(x, y, z, HEAT);
  });
};
const hist = () => {
  const h = {};
  each3(N, (x, y, z) => {
    const w = Number(q._moore26_winding_get(x, y, z, 6));
    if (w) h[w] = (h[w] || 0) + 1;
  });
  return h;
};
const totals = () => {
  let wind = 0, heat = 0;
  each3(N, (x, y, z) => {
    wind += Number(q._moore26_winding_get(x, y, z, 6));
    heat += Number(q._moore26_heat_get(x, y, z));
  });
  return { wind, heat };
};
const show = (h) => {
  const keys = Object.keys(h).map(Number).sort((a, b) => a - b);
  if (!keys.length) return '(empty)';
  let peak = keys[0];
  for (const k of keys) if (h[k] > h[peak]) peak = k;
  const top = keys.map(k => [k, h[k]]).sort((a, b) => b[1] - a[1]).slice(0, 6);
  return `peak=${peak} n=${keys.reduce((s, k) => s + h[k], 0)} top=[${top.map(([k, v]) => `${k}:${v}`).join(' ')}]`;
};

const arm = (name, { thermo, mf, be }) => {
  for (const depth of SEEDS) {
    q._moore26_init(N, N, N);
    q._moore26_vac_rate_set(0);            // silence re-emission: isolate lane<->bath
    q._moore26_mutfric_set(mf);
    q._moore26_batheq_set(be);
    seedGas(depth);
    if (!thermo) each3(N, (x, y, z) => { if (!((x + y + z) & 1)) q._moore26_heat_set(x, y, z, HEAT); });
    const h0 = hist(), t0 = totals();
    for (let t = 0; t < TICKS; t++) {
      if (thermo) thermostat();
      q._moore26_tick();
    }
    const h1 = hist(), t1 = totals();
    console.log(`${name} seed=${depth}  t0{${show(h0)}}  t${TICKS}{${show(h1)}}`);
    console.log(`   tot wind ${t0.wind}->${t1.wind} heat ${t0.heat}->${t1.heat}  ev79=${q._moore26_events(79)} ev80=${q._moore26_events(80)}`);
  }
};

console.log(`bathEq test: HEAT=${HEAT} w̄=heat>>${BSHIFT}=${WB} mutfric=${MFRIC} ticks=${TICKS}`);
for (const depth of SEEDS) {
  q._moore26_init(N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_batheq_set(BSHIFT);
  seedGas(depth);
  const h0 = hist();
  for (let t = 0; t < TICKS; t++) q._moore26_tick();
  console.log(`COLD0    seed=${depth}  t0{${show(h0)}}  t${TICKS}{${show(hist())}}  ev79=${q._moore26_events(79)} ev80=${q._moore26_events(80)}`);
}
arm('ONEWAY  ', { thermo: true, mf: MFRIC, be: 0 });
arm('TWOWAY  ', { thermo: true, mf: 0, be: BSHIFT });
arm('CONSERVE', { thermo: false, mf: 0, be: BSHIFT });
