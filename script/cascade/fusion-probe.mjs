/* fusion-probe — dump the per-cell register profile of a post-fusion
 * remnant vs a relaxed lone ball, to locate where the binding-energy
 * excess physically sits (which register, which cells, how deep).
 * Same seeding/settings as mass-audit --arm=collide arm A. */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q);
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`));
  return m ? m.split('=')[1] : d; };
const DIM = 64, nb = q._moore26_node_size();
const didx = (x, y, z) => x + y * DIM + z * DIM * DIM;
const U16 = () => new Uint16Array(q.wasmMemory.buffer);

const P = +arg('p', 800), R = 3, T = +arg('n', 60), MODE = arg('mode', 'fuse');
initM26(q, DIM, DIM, DIM);
q._moore26_momentum_set(255);
q._moore26_recoil_law_set(0);
q._moore26_visc_set(0);
q._moore26_energy_mass_set(1);
q._moore26_vac_flight_set(1);
q._moore26_skeleton_shift_set(6);
q._moore26_bond_share_set(4);
q._moore26_openbox_set(1);
q._moore26_mode_ledger_set(1);
q._moore26_rung_shift_set(1);
q._moore26_vol_route_set(1);
q._moore26_fuse_gamma_set(+arg('fg', 0));
q._moore26_parcore_set(0);
q._moore26_vac_rate_set(64);
q._moore26_vac_floor_set(128);

const BM = 256, BW = 96;
const spots = MODE === 'fuse' ? [[16, 16, 32], [44, 44, 32]] : [[30, 30, 32]];
for (const [cx, cy, cz] of spots)
  for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
    const dx = x - cx, dy = y - cy, dz = z - cz;
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const odd = ((x + y + z) & 1) === 1;
    if (odd) for (let e = 3; e < 9; e++) {
      q._moore26_winding_set(x, y, z, 2 * e, BW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, BW);
    }
    if (odd) q._moore26_mass_set(x, y, z, BM);
  }
const A = [16, 16, 32], B = [44, 44, 32];
const censusAt = (cx, cy, cz, rr) => {
  const sp = q._moore26_state_pointer(), u16 = U16();
  let m = 0, sx = 0, sy = 0;
  for (let z = Math.max(0, cz - rr); z <= Math.min(DIM - 1, cz + rr); z++)
    for (let y = Math.max(0, cy - rr); y <= Math.min(DIM - 1, cy + rr); y++)
      for (let x = Math.max(0, cx - rr); x <= Math.min(DIM - 1, cx + rr); x++) {
        const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
        if (mm >= 100) { m += mm; sx += mm * x; sy += mm * y; }
      }
  return m ? { m, x: sx / m, y: sy / m } : { m: 0, x: cx, y: cy };
};
let ax = A[0], ay = A[1], bx = B[0], by = B[1];
const RAMP = 10;
for (let t = 1; t <= T; t++) {
  if (MODE === 'fuse' && t <= RAMP) {
    const ca = censusAt(Math.round(ax), Math.round(ay), 32, R + 3),
          cb = censusAt(Math.round(bx), Math.round(by), 32, R + 3);
    if (ca.m) { ax = ca.x; ay = ca.y; }
    if (cb.m) { bx = cb.x; by = cb.y; }
    for (const [ox, oy, sgn] of [[Math.round(ax), Math.round(ay), +1],
                                 [Math.round(bx), Math.round(by), -1]])
      for (let z = 32 - R - 3; z <= 32 + R + 3; z++)
        for (let y = Math.max(0, oy - R - 3); y <= Math.min(DIM - 1, oy + R + 3); y++)
          for (let x = Math.max(0, ox - R - 3); x <= Math.min(DIM - 1, ox + R + 3); x++) {
            const dx = x - ox, dy = y - oy, dz = z - 32;
            if (dx * dx + dy * dy + dz * dz > (R + 3) * (R + 3)) continue;
            if (q._moore26_mass_get(x, y, z) < 100) continue;
            q._moore26_momentum_at_set(x, y, z, 3, sgn * P);
          }
  }
  q._moore26_tick();
}

/* per-cell dump: every cell with mass>=100 OR winding-total>=64.
 * tv = committed pair-min volume (site_unwind's floor metric). */
const sp = q._moore26_state_pointer(), u16 = U16();
const rows = [];
for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
  const b = sp + didx(x, y, z) * nb, mm = u16[(b + OFF.mass) >> 1];
  let wtot = 0, tv = 0;
  for (let e = 0; e < 13; e++) {
    const a = u16[(b + OFF.winding + 2 * (2 * e)) >> 1],
          bb = u16[(b + OFF.winding + 2 * (2 * e + 1)) >> 1];
    wtot += a + bb;
    const m2 = a < bb ? a : bb;
    if (m2 >= 32) tv += m2;
  }
  const h = u16[(b + OFF.heat) >> 1], sb = u16[(b + OFF.strainBank) >> 1];
  let pm = 0;
  for (let e = 0; e < 13; e++) pm += Math.abs(u16[(b + OFF.momentum + 2 * e) >> 1] << 16 >> 16);
  if (mm >= 100 || wtot >= 64)
    rows.push({ x, y, z, par: (x + y + z) & 1, m: mm, tv, w: wtot, h, sb, pm });
}
rows.sort((a, b2) => b2.m - a.m || b2.tv - a.tv);
console.log(`=== fusion-probe mode=${MODE} p=${P} t=${T} — ${rows.length} cells ===`);
console.log(' x,y,z     par  mass    tv    wtot   heat  strain   |p|');
for (const r of rows.slice(0, +arg('rows', 60)))
  console.log(` (${r.x},${r.y},${r.z}) ${r.par}  ${String(r.m).padStart(5)} ${String(r.tv).padStart(6)} ${String(r.w).padStart(6)} ${String(r.h).padStart(5)} ${String(r.sb).padStart(6)} ${String(r.pm).padStart(6)}`);
const tvs = rows.map(r => r.tv).filter(v => v > 0);
console.log(`tv: n=${tvs.length} min=${Math.min(...tvs)} max=${Math.max(...tvs)} ` +
  `mean=${(tvs.reduce((a, b2) => a + b2, 0) / (tvs.length || 1)).toFixed(0)}`);
console.log(`exp[0..3]=${[0, 1, 2, 3].map(i => q._moore26_export_get(i)).join(',')} ` +
  `ev29=${q._moore26_events(29)} ev52=${q._moore26_events(52)} ev76=${q._moore26_events(76)} ` +
  `ev95=${q._moore26_events(95)}`);
