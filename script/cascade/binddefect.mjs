/* binddefect — does binding cost or release trapped energy?
 * Two wound lumps on the ch6 (+1,+1,0) diagonal, driven together by
 * a sustained beam from an upstream launcher — radiation sailing,
 * the documented fast drive (knots surf downwind at ~1 cell/tick,
 * A sweeps into B and they merge).  The strain label is bondPar —
 * the node's own chirality record — giving three clean arms:
 *   opp   A=+, B=-  : opposite handedness -> annihilation path
 *   same  A=+, B=+  : Pauli exclusion -> repulsive control arm
 *   bare  A=0, B=0  : unhanded -> free merge baseline
 *
 * Sealed ledger (Gate 3): interior census per channel BEFORE and
 * AFTER, plus qOpenBox absorbing shell whose exits book qExport[]
 * (0=packet nu, 1=massFlight, 2=heat, 3=charge).  resid per
 * channel = before - (after + exported).  Clamp census every
 * sample: any cell at mass/heat 65535, packet 255, or sat!=0 is
 * reported — integer ceilings must not fake the defect.
 * Perturbation arm: at T_PERT the remnant gets one +x kick.
 *
 * Trapped-structure metric: mass+winding (beam pknu is a separate
 * channel and does not confound it).  "Before" is the beam-cut
 * census at T_CUT, "after" is the run's end — radiated = Δexport
 * plus minted heat in the window.
 *
 * Run: node script/cascade/binddefect.mjs [--n=400] [--arm=...]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 24, TICKS = +arg('n', 400), CUT = +arg('cut', 120), PERT = +arg('pert', 300);
const SHELL = 3, LO = SHELL, HI = N - 1 - SHELL;   // interior [3,20]
const idx = (x, y, z) => x + y * N + z * N * N;
const nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const inside = (x, y, z) => x >= LO && x <= HI && y >= LO && y <= HI && z >= LO && z <= HI;

function lump(cx, cy, bp) {  // 2x2 wound lump on even cells, z=12
  for (const [dx, dy] of [[0,0],[2,0],[0,2],[2,2]]) {
    const x = cx + dx, y = cy + dy;
    q._moore26_mass_set(x, y, 12, 2048);
    for (const [c, w] of [[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(x, y, 12, c, w);
    if (bp) q._moore26_bondpar_set(x, y, 12, bp);
  }
}
function beam() {  // weak sustained vice along the (1,-1,0) contact
  const p = q._moore26_state_pointer(), u16 = U16();   // edge = pair 4
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++)
      if (u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1] >= 200)
        q._moore26_momentum_at_set(x, y, z, 4, x < 11 ? 4000 : -4000);
}
function ledger() {
  const p = q._moore26_state_pointer(), u16 = U16(), u8 = U8();
  const L = { mass:0, wind:0, pknu:0, mfly:0, heat:0,
              clampM:0, clampH:0, clampP:0, sat:0 };
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const b = p + idx(x, y, z) * nb;
      const m = u16[(b + OFF.mass) >> 1], h = u16[(b + OFF.heat) >> 1];
      if (m >= 65535) L.clampM++;
      if (h >= 65535) L.clampH++;
      if (u8[b + OFF.sat]) L.sat++;
      L.mass += m; L.heat += h;
      for (let c = 0; c < 26; c++) {
        L.wind += u16[(b + OFF.winding + 2 * c) >> 1];
        L.mfly += u16[(b + OFF.massFlight + 2 * c) >> 1];
        if (u8[b + OFF.packet + c] >= 255) L.clampP++;
        L.pknu += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
      }
    }
  L.exp = [0,1,2,3].map(i => Number(q._moore26_export_get(i)));
  return L;
}
function sep() {
  const p = q._moore26_state_pointer(), u16 = U16();
  let mA = 0, sA = 0, mB = 0, sB = 0;
  for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
    for (let x = LO; x <= HI; x++) {
      const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
      if (m < 200) continue;
      if (x < 11) { mA += m; sA += m * x; } else { mB += m; sB += m * x; }
    }
  return mA && mB ? (sB / mB - sA / mA).toFixed(2) : 'merged';
}
const F = l => `m=${l.mass} w=${l.wind} h=${l.heat} pknu=${l.pknu} mf=${l.mfly}`;

function trial(arm) {
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(SHELL);
  const bpA = arm === 'bare' ? 0 : 1, bpB = arm === 'opp' ? -1 : bpA;
  lump(8, 8, bpA); lump(11, 9, bpB);             // both EVEN parity:
  // (10,10)<->(11,9) and (10,8)<->(11,9) are <110> edge contacts
  console.log(`\n=== arm=${arm}  bp=(${bpA},${bpB})  beam cut@${CUT} pert@${PERT} ===`);
  for (let t = 1; t <= TICKS; t++) {
    if (t <= CUT) beam();
    q._moore26_tick();
    if (t === PERT) {                             // perturbation: one +x kick
      const p = q._moore26_state_pointer(), u16 = U16();
      for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
        for (let x = LO; x <= HI; x++)
          if (u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1] >= 200)
            q._moore26_momentum_at_set(x, y, z, 3, 3200);
    }
    if (t === CUT || t === PERT || t % 100 === 0) {
      const L = ledger();
      if (t === CUT) L0ref = L;                   // baseline at beam-cut
      console.log(`  t=${String(t).padStart(3)}  ${F(L)}  exp=[${L.exp}]  clamps[M${L.clampM} H${L.clampH} P${L.clampP} sat${L.sat}] sep=${sep()} ev9=${q._moore26_events(9)} ev76=${q._moore26_events(76)}`);
    }
  }
  const L0 = L0ref, L1 = ledger();
  {  // post-run cell map: real co-location vs divider crossing
    const p = q._moore26_state_pointer(), u16 = U16(), cells = [];
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        const m = u16[(p + idx(x, y, z) * nb + OFF.mass) >> 1];
        if (m >= 200) cells.push(`(${x},${y},${z})m${m}bp${q._moore26_bondpar_get(x, y, z)}`);
      }
    console.log('  cells: ' + cells.join(' '));
  }
  const resid = {
    mass: (L0.mass + L0.mfly) - (L1.mass + L1.mfly) - (L1.exp[1] - L0.exp[1]),
    wind: L0.wind - L1.wind,
    heat: L0.heat - L1.heat - (L1.exp[2] - L0.exp[2]),
    pknu: L0.pknu - L1.pknu - (L1.exp[0] - L0.exp[0]),
  };
  console.log(`  FINAL  ${F(L1)}  exp=[${L1.exp}]`);
  console.log(`  resid(post-cut): mass=${resid.mass} wind=${resid.wind} heat=${resid.heat} pknu=${resid.pknu}  (0 = sealed)`);
  console.log(`  bind:  Δ(m+w)=${(L1.mass + L1.wind) - (L0.mass + L0.wind)}  Δheat=${L1.heat - L0.heat}  Δexp=[${L1.exp.map((e,i)=>e-L0.exp[i])}]`);
}
let L0ref = null;
const _ledger = ledger;
ledger = function () { const l = _ledger(); if (L0ref === null) L0ref = l; return l; };

console.log(`=== binddefect: 2x wound lumps on ch6 diag, beam sail, openbox=${SHELL}, ${TICKS}t ===`);
for (const a of arg('arm', 'opp,same,bare').split(',')) { L0ref = null; trial(a); }
