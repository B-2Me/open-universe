// WASM parity smoke for bravais3 M2: replicates the native cert-2 clock
// seal and the cert-10 AB sign flip through the createBravais3 factory.
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { dirname } from 'path';
const require = createRequire(import.meta.url);
const file = fileURLToPath(new URL('../../docs/public/wasm/belt/bravais3.js', import.meta.url));
const src = readFileSync(file, 'utf8');
const mod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
  mod, mod.exports, require, dirname(file), file);
const factory = mod.exports.createBravais3 || mod.exports;
const M = await factory({});
const g = (n) => M[`_bravais3_${n}`];
const SWS = 16384, D = 16;

// --- clock seal: uniform pure-L seed (0.7*SWS), 200 ticks ---
g('init')(D, D, D, 12345);
g('setmu')(0.3);
g('clear_psi')();
for (let z = 0; z < D; z++) for (let y = 0; y < D; y++) for (let x = 0; x < D; x++)
  g('psi_set')(x, y, z, 0, 11468);
const E0 = g('wave_E')();
for (let t = 0; t < 200; t++) g('tick')();
const resid = E0 - g('wave_E')() - g('wave_heat')();
console.log(`clock: resid=${resid} mints=${g('wave_mints')()} drain=${((E0-g('wave_E')())/E0).toFixed(4)}`);

// --- cert-10 AB flip: walker vison ring -> int16 wave sign ---
const seedUniform = () => {
  g('clear_psi')();
  for (let z = 0; z < D; z++) for (let y = 0; y < D; y++) for (let x = 0; x < D; x++)
    g('psi_set')(x, y, z, 0, SWS);
};
g('init')(D, D, D, 7);
g('gauge_mode')(1, 8);
g('setmu')(0.3);
const a = g('seed_walker')(4, 5, 5, 0), b = g('seed_walker')(3, 5, 5, 0);
g('wset')(a, 5, 0); g('wset')(a, 6, 12); g('wset')(a, 8, 64);
g('wset')(b, 5, 0); g('wset')(b, 6, 12); g('wset')(b, 8, 16);
g('wave_axis')(0);

const rd = (x, y, z) => Array.from({ length: 8 }, (_, u) => g('psi_get')(x, y, z, u));
seedUniform(); g('tick')();                              // t1: control
const wc0 = rd(5, 5, 5), wc1 = rd(6, 5, 5), wc2 = rd(7, 5, 5);
g('tick')();                                             // t2: ring1
const v2 = g('visons')();
seedUniform(); g('tick')();                              // t3: ring2 + probe
const v3 = g('visons')();
const wt0 = rd(5, 5, 5), wt1 = rd(6, 5, 5), wt2 = rd(7, 5, 5);
g('wset')(a, 5, 0); g('wset')(a, 4, -1); g('wset')(a, 9, 0);   // freeze A
g('tick')(); const v4 = g('visons')();                   // t4
g('tick')(); g('tick')(); const v5 = g('visons')();      // t5,t6
g('setwall')(7, 5, 5, 2);
seedUniform(); g('tick')();                              // t7: restore
const wr0 = rd(5, 5, 5), wr1 = rd(6, 5, 5), wr2 = rd(7, 5, 5);

const flip = wt0.every((v, u) => v === -wc0[u]);
const diff1 = wt1.some((v, u) => v !== wc1[u]);
const same2 = wt2.every((v, u) => v === wc2[u]);
const rest = wr0.every((v, u) => v === wc0[u]) && wr1.every((v, u) => v === wc1[u]) && wr2.every((v, u) => v === wc2[u]);
console.log(`AB: visons ${v2}/${v3}/${v4}/${v5}  flip=${flip} rotated=${diff1} clean=${same2} restored=${rest}`);
console.log(flip && rest && v2 === 4 && v3 === 8 && v5 === 0 && resid === 0
  ? 'WASM PARITY: PASS' : 'WASM PARITY: FAIL');
