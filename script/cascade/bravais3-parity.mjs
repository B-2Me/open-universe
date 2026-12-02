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

// --- cert-11 M3 mirror: two-way wave<->matter coupling ---
// combined invariant in wave units: 1 thermo quantum = 2^20
const WQ = 1 << 20;
const ledgerSum = () => 8*g('ledger_get')(0)+g('ledger_get')(1)+g('ledger_get')(2)
                      +g('ledger_get')(3)+g('ledger_get')(4)+g('ledger_get')(5);
const totalE = () => ledgerSum()*WQ + Math.round(g('wave_E')()) + Math.round(g('wave_heat')());
const park = (w) => {
  const x=g('walker_get')(w,0),y=g('walker_get')(w,1),z=g('walker_get')(w,2),
        ke=g('walker_get')(w,8);
  if(ke>0)g('setheat')(x,y,z,g('siteheat')(x,y,z)+ke);
  g('wset')(w,5,0);g('wset')(w,8,0);g('wset')(w,9,0);};

// 11a: wave -> ke -> vison -> wave AB readout
g('init')(D,D,D,55);
g('gauge_mode')(1,8); g('couple_mode')(3,20); g('couple_atten')(0);
g('setmu')(0.3); g('clear_psi')();
g('psi_set')(4,5,5,0,SWS); g('psi_set')(4,5,5,2,SWS);
const wa = g('seed_walker')(4,5,5,0);
g('wset')(wa,5,0); g('wset')(wa,6,12); g('wset')(wa,8,0);
const Ta0 = totalE();
let keMax = 0;
for (let t = 0; t < 30; t++) {
  g('tick')();
  keMax = Math.max(keMax, g('walker_get')(wa,8));
  if (g('walker_get')(wa,0) >= 6) { park(wa); break; }
}
const c11a = { keMax, vis: g('visons')(), e1: g('link_get')(4,5,5,0),
               resid: totalE()-Ta0, mints: g('wave_mints')() };
console.log(`11a: keMax=${c11a.keMax} visons=${c11a.vis} e1=${c11a.e1} resid=${c11a.resid} mints=${c11a.mints}`);

// 11b: stall -> heat -> wave radiation + clamp
g('init')(D,D,D,66);
g('couple_mode')(2,20); g('setmu')(0.3);
g('wall')(7,2);
const wb = g('seed_walker')(5,5,5,0);
g('wset')(wb,5,0); g('wset')(wb,6,12); g('wset')(wb,8,64);
const Tb0 = totalE();
let h0b = 0;
for (let t = 0; t < 30; t++) {
  g('tick')();
  if (g('siteheat')(6,5,5) > 0) { h0b = g('siteheat')(6,5,5); park(wb); break; }
}
for (let t = 0; t < 20; t++) g('tick')();
const c11b = { h0: h0b, h1: g('siteheat')(6,5,5), wE: g('wave_E')(),
               resid: totalE()-Tb0 };
console.log(`11b: heat ${c11b.h0}->${c11b.h1} wave_E=${c11b.wE.toFixed(0)} resid=${c11b.resid}`);

// 11c: 200-tick coupled gas
g('init')(D,D,D,88);
g('gauge_mode')(1,8); g('couple_mode')(3,20); g('couple_atten')(8192);
g('setmu')(0.3); g('clear_psi')();
g('psi_set')(4,5,5,0,SWS); g('psi_set')(5,6,5,1,SWS); g('psi_set')(9,9,9,4,12000);
g('heat_range')(8,15,48);
for (let i = 0; i < 8; i++) {
  const wi = g('seed_walker')(2+i%8, 3+(i*5)%10, 3+(i*3)%10, 2*(i%8));
  if (wi >= 0) { g('wset')(wi,5,-1); g('wset')(wi,8,64); }
}
g('seed_walker')(4,5,5,0);
const wI = g('nwk')()-1;
g('wset')(wI,5,0); g('wset')(wI,6,12); g('wset')(wI,8,0);
const Tc0 = totalE();
for (let t = 0; t < 200; t++) g('tick')();
const c11c = { resid: totalE()-Tc0, wE: g('wave_E')(), wH: g('wave_heat')(),
               vis: g('visons')(), mints: g('wave_mints')() };
console.log(`11c: resid=${c11c.resid} wave_E=${c11c.wE.toFixed(0)} WHEAT=${c11c.wH.toFixed(0)} visons=${c11c.vis} mints=${c11c.mints}`);

const m3ok = c11a.keMax>=32 && c11a.e1===1 && c11a.vis>=4 && c11a.resid===0 && c11a.mints===0
        && c11b.h0>0 && c11b.wE>0 && c11b.h1<c11b.h0 && c11b.resid===0
        && c11c.resid===0 && c11c.mints===0;
console.log(m3ok ? 'CERT11 WASM: PASS' : 'CERT11 WASM: FAIL');
