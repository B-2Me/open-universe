/* casimir — does an ambient quanta bath produce Le Sage / Casimir-style
 * shadowing attraction between two bare knots, and does the same bath
 * brake a coasting knot (the Le Sage drag trap)?
 *
 * moore26 has NO vacuum fluctuation injector: qVacRate is thermal
 * re-emission from HOT nodes (h>qVacFloor), qVacPol is a wave on
 * committed conduits only. So the ambient bath is harness-synthesized:
 * each tick injects K packets at deterministic-random interior cells on
 * random edge channels (isotropic in position + direction), booked as
 * E_in by the harness. Occupied channels are skipped via raw read —
 * injected energy is exactly what we put in.
 *
 * Mechanism under test: confirmed offers kick momentum[pair] in the
 * packet's travel direction (force-probe/density-force). A knot absorbs
 * bath quanta -> anisotropic flux across a knot pair -> net inward push
 * = shadowing attraction. Same absorption on a moving knot = leading-
 * face headwind = Le Sage drag.
 *
 * Arms:  pair  = two knots d=8 + bath      pairv = same, bath off
 *        solo  = one knot + bath (drift noise floor)
 *        drag  = one knot + diagonal p0 + bath   dragv = same, bath off
 *
 * Run: node script/cascade/casimir.mjs [--arms=pair,solo] [--n=600]
 *      [--k=48] [--nu=16] [--d=8] [--p0=20000]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32, TICKS = +arg('n', 600), SHELL = 3, LO = SHELL, HI = N - 1 - SHELL;
const K = +arg('k', 48), NU = +arg('nu', 16), D = +arg('d', 8), P0 = +arg('p0', 20000);
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const I32 = () => new Int32Array(q.wasmMemory.buffer);

let rs = 555;                                   // deterministic LCG
const rnd = () => (rs = (rs * 1103515245 + 12345) & 0x7fffffff);

/* knot positions on the x axis, mid-plane, even parity */
const CY = 16, CZ = 16;
const XA = 16 - D / 2, XB = 16 + D / 2;

function seedScene(arm) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);                   // ours is the only bath
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(SHELL);
  q._moore26_heat_flow_set(4);
  q._moore26_wearsplit_set(1);
  rs = 555;
  const pair = arm === 'pair' || arm === 'pairv';
  if (pair) { q._moore26_mass_set(XA, CY, CZ, 512); q._moore26_mass_set(XB, CY, CZ, 512); }
  else q._moore26_mass_set(16, CY, CZ, 512);
  if (arm === 'drag' || arm === 'dragv')
    q._moore26_momentum_at_set(16, CY, CZ, 3, P0);   // pair3 = (1,1,0) diagonal
}

/* isotropic bath: K injections/tick on random interior cells, random
 * edge channel (6..17), skip occupied channels — schedule is state-
 * independent so every arm sees bit-identical injection energy. */
function bath() {
  const p = q._moore26_state_pointer(), u8 = U8();
  for (let i = 0; i < K; i++) {
    const x = LO + (rnd() % (HI - LO + 1));
    const y = LO + (rnd() % (HI - LO + 1));
    const z = LO + (rnd() % (HI - LO + 1));
    const c = 6 + (rnd() % 12);
    const b = p + idx(x, y, z) * nb;
    if (u8[b + OFF.packet + c]) continue;       // don't stomp live traffic
    q._moore26_packet_set(x, y, z, c, 1);
    q._moore26_packet_nu_set(x, y, z, c, NU);
  }
}

/* knot tracking — cells with mass >= 256, split left/right of x=16 */
function knots() {
  const p = q._moore26_state_pointer(), u16 = U16();
  const acc = [[0, 0, 0, 0], [0, 0, 0, 0]];     // [n, sx, sy, sz] per side
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
      if (m >= 256) {
        const s = x < 16 ? 0 : 1;
        acc[s][0]++; acc[s][1] += x; acc[s][2] += y; acc[s][3] += z;
      }
    }
  return acc.map(a => a[0] ? [a[1] / a[0], a[2] / a[0], a[3] / a[0], a[0]] : null);
}

/* gap shadow: packet occupancy in the slab between the knots vs two
 * equal-size flanking slabs outside them (the mode-exclusion probe) */
function shadow() {
  const p = q._moore26_state_pointer(), u8 = U8();
  const slab = (x0, x1) => {
    let n = 0, vol = 0;
    for (let z = CZ - 2; z <= CZ + 2; z++) for (let y = CY - 2; y <= CY + 2; y++)
      for (let x = x0; x <= x1; x++) {
        for (let c = 6; c < 18; c++) n += u8[p + idx(x, y, z) * nb + OFF.packet + c];
        vol++;
      }
    return n / vol;
  };
  const gap = slab(XA + 1, XB - 1);
  const lo = slab(XA - (D - 1), XA - 1), hi = slab(XB + 1, XB + D - 1);
  return { gap, out: (lo + hi) / 2 };
}

function census() {
  const p = q._moore26_state_pointer(), u16 = U16(), u8 = U8(), i32 = I32();
  let m = 0, w = 0, h = 0, pk = 0, cg = 0, psq = 0;
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const b = p + idx(x, y, z) * nb;
      m += u16[(b + OFF.mass) >> 1]; h += u16[(b + OFF.heat) >> 1];
      cg += i32[(b + OFF.charge) >> 2];
      for (let c = 0; c < 26; c++) {
        w += u16[(b + OFF.winding + 2 * c) >> 1];
        pk += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
      }
      for (let e = 0; e < 13; e++) { const v = i32[(b + OFF.momentum + 4 * e) >> 2]; psq += v * v; }
    }
  return { m, w, h, pk, cg, psq };
}
const F = c => `m=${c.m} w=${c.w} h=${c.h} pk=${c.pk} cg=${c.cg} |p|²=${c.psq}`;

function run(arm) {
  seedScene(arm);
  const wet = arm !== 'pairv' && arm !== 'dragv';
  for (let t = 1; t <= TICKS; t++) {
    if (wet) bath();
    q._moore26_tick();
    if (t % 200 === 0) {
      const kk = knots(), sh = (arm === 'pair' || arm === 'pairv') ? shadow() : null;
      const pos = kk.filter(Boolean).map(a => a.slice(0, 3).map(v => v.toFixed(1)).join(',')).join(' | ');
      console.log(`  ${arm} t=${t} [${pos}] ${sh ? `gap=${sh.gap.toFixed(2)} out=${sh.out.toFixed(2)} ` : ''}${F(census())}`);
    }
  }
  const kk = knots(), c = census();
  const line = { arm, knots: kk.filter(Boolean).map(a => a.slice(0, 3)), c };
  if (arm === 'pair' || arm === 'pairv') {
    const d0 = XB - XA, d1 = kk[0] && kk[1] ? kk[1][0] - kk[0][0] : NaN;
    line.drift = { d0, d1, dd: d1 - d0 };
    const sh = shadow(); line.gap = sh.gap; line.out = sh.out;
  }
  if (arm === 'drag' || arm === 'dragv') {
    const k = kk[0] || kk[1];
    line.disp = k ? [k[0] - 16, k[1] - CY] : null;
  }
  return line;
}

const ARMS = arg('arms', 'pair,pairv,solo,drag,dragv').split(',');
console.log(`=== casimir: bath K=${K}/tick nu=${NU}, knots d=${D}, n=${TICKS}, N=${N} ===`);
const R = {};
for (const a of ARMS) R[a] = run(a);
if (R.pair && R.pairv)
  console.log(`\nshadowing: pair dd=${R.pair.drift.dd?.toFixed(2)} vs pairv dd=${R.pairv.drift.dd?.toFixed(2)}  gap/out ratio=${(R.pair.gap / R.pair.out).toFixed(3)}`);
if (R.solo) console.log(`solo drift noise: ${JSON.stringify(R.solo.knots)}`);
if (R.drag && R.dragv)
  console.log(`Le Sage drag: bath disp=${JSON.stringify(R.drag.disp)} vs vacuum disp=${JSON.stringify(R.dragv.disp)}`);
