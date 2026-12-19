/* mass-audit — the MIT/NIST + Ji protocol on the moore26 ledger.
 * The "what is mass" push-back: Phase-1c hop gate (pr=|p|*255/mass)
 * and the gravitational well source (nw+=o->mass) read ONLY o->mass.
 * A knot's energy census is ~71.5% winding/bank — how much does each
 * register actually weigh? m_inert != E_rest, measured as a spectrum.
 *
 *   --arm=weigh   inertial + gravitational audit. R=3 lumps on 64^3
 *   under a SUSTAINED pair-3 drive (re-minted each tick — one-shot
 *   kicks saturate the hop gate into a fixed ~5.4-cell displacement
 *   independent of mass and kick). v~1/M => tracks o->mass; v~1/E =>
 *   tracks total energy. Plus a qAttract wellmax audit per config.
 *   --arm=defect  MIT/NIST sealed-ledger bind: two R=3 wound lumps
 *   merged by beam vice (one-shot kicks never merge — they scatter).
 *   Ledgers at parts/post-crush/final split formation (vice-pumped)
 *   from free-radiation (clean) windows; BFS-component Ji radial
 *   profile of the grown remnant; save/restore weigh A/B — wound
 *   remnant vs the same object de-wound.
 *   --arm=carrier single odd knot hop-gate probe (the cleanest
 *   inertia read): wound vs equiM vs bare flight distance. With
 *   --em=1 (qEnergyMass) E_rest gates per hop, but mass hands off
 *   100%/hop while winding bleeds >>shift — in-flight weight loss
 *   unless --skel=3 migrates the skeleton whole (wound==equiM).
 *   --arm=radial  authored-lump CONTROL: seeded charge + qChargeFlow
 *   on a painted lump — shows authored registers never redistribute
 *   (the grown-remnant profile in defect is the real Ji arm).
 *   --arm=rad     radiative defect: hot wound lump (or --cell=1
 *   single-cell starburst radiator) grinds winding->heat->packets
 *   out openbox; em=1 wellmax should track E_rest decline 1:1
 *   with escaped nu while em=0 stays mass-flat (MIT/NIST sign).
 *
 * node script/cascade/mass-audit.mjs --arm=weigh,defect,radial
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 32;
const nb = q._moore26_node_size();
const U16 = () => new Uint16Array(q.wasmMemory.buffer);
const U8 = () => new Uint8Array(q.wasmMemory.buffer);
const s16 = v => v > 32767 ? v - 65536 : v;   /* charge is int16 — raw u16 reads mis-sign */
const M0 = 2048;

/* R-ball lump (thrust-probe recipe): mass/site + winding/site on
 * edge pairs 3-5 (channels 6-11). This geometry translates under
 * the standard 3^3 momentum kick — flat patches just evaporate.
 * oddOnly paints only (x+y+z)-odd sites — the matter sublattice —
 * for the falsify arm's sublattice-isolation control. */
function lump(cx, cy, cz, mass, wsite, R = 3, oddOnly = 0) {
  let n = 0;
  for (let dz = -R; dz <= R; dz++) for (let dy = -R; dy <= R; dy++)
    for (let dx = -R; dx <= R; dx++) {
      if (dx * dx + dy * dy + dz * dz > R * R) continue;
      if (oddOnly && !(((cx + dx) + (cy + dy) + (cz + dz)) & 1)) continue;
      q._moore26_mass_set(cx + dx, cy + dy, cz + dz, mass);
      if (wsite) for (let e = 3; e < 6; e++) {
        q._moore26_winding_set(cx + dx, cy + dy, cz + dz, 2 * e, wsite);
        q._moore26_winding_set(cx + dx, cy + dy, cz + dz, 2 * e + 1, wsite);
      }
      n++;
    }
  return n;
}
const W64 = 64, C64 = W64 >> 1;
function lumpGet(x, y, z) { return q._moore26_mass_get(x, y, z); }
function driftRun(tag, mass, wind, ticks, opt = {}) {
  /* sustained-drive weigh on a 64^3 box (the kick geometry needs
   * room): pair-3 momentum field re-minted on mass cells each tick
   * at amplitude A — the lump surfs at terminal v ~ A/M^0.73.
   * opt.oddOnly: paint matter sublattice only; opt.recoil: qRecoilLaw. */
  const A = +arg('drive', 256);
  q._moore26_init(W64, W64, W64);
  q._moore26_momentum_set(255);
  q._moore26_recoil_law_set(opt.recoil ?? 4);   /* explicit per-run: tuners persist across _moore26_init */
  lump(C64, C64, C64, mass, wind, 3, opt.oddOnly);
  for (let t = 0; t < 10; t++) q._moore26_tick();
  const c0 = centroidX();
  for (let t = 0; t < ticks; t++) {
    for (let z = 0; z < W64; z++) for (let y = 0; y < W64; y++)
      for (let x = 0; x < W64; x++)
        if (lumpGet(x, y, z) >= 100)
          q._moore26_momentum_at_set(x, y, z, 3, A);
    q._moore26_tick();
  }
  const d = centroidX() - c0;
  const e = mass + 6 * wind;
  console.log(`  ${tag.padEnd(8)} M/site=${mass} W/site=${wind} E/site=${e} ` +
    `drift=${d.toFixed(2)} v=${(d / ticks).toFixed(3)}/tick ` +
    `v*M=${(d / ticks * mass).toFixed(0)} v*E=${(d / ticks * e).toFixed(0)}`);
  return { v: d / ticks, m: mass, e };
}
function centroidX() {
  let n = 0, d = 0;
  for (let z = 0; z < W64; z++) for (let y = 0; y < W64; y++)
    for (let x = 0; x < W64; x++) {
      const m = lumpGet(x, y, z); n += x * m; d += m;
    }
  return d ? n / d : -1;
}
let DIM = N;                                 /* arm-local grid size */
const didx = (x, y, z) => x + y * DIM + z * DIM * DIM;
function centroidAll(lo, hi) {
  const p = q._moore26_state_pointer(), u16 = U16();
  let m = 0, sx = 0, sy = 0, sz = 0, cells = 0;
  for (let z = lo; z <= hi; z++) for (let y = lo; y <= hi; y++)
    for (let x = lo; x <= hi; x++) {
      const mm = u16[(p + didx(x, y, z) * nb + OFF.mass) >> 1];
      if (mm >= 100) { m += mm; sx += mm * x; sy += mm * y; sz += mm * z; cells++; }
    }
  return m ? { m, cx: sx / m, cy: sy / m, cz: sz / m, cells } : null;
}

function wellRun(tag, mass, wind) {
  /* gravitational-source audit: well only computes with qAttract on.
   * Peak well depth the lump sources — if winding gravitated, wound
   * would sit between bare and equiM. */
  q._moore26_init(W64, W64, W64);
  q._moore26_momentum_set(255);
  q._moore26_attract_set(1);
  lump(C64, C64, C64, mass, wind);
  for (let t = 0; t < 12; t++) q._moore26_tick();
  let wmax = 0;
  for (let z = 0; z < W64; z++) for (let y = 0; y < W64; y++)
    for (let x = 0; x < W64; x++) {
      const w = q._moore26_well_get(x, y, z);
      if (w > wmax) wmax = w;
    }
  console.log(`  ${tag.padEnd(8)} M/site=${mass} W/site=${wind} E/site=${mass + 6 * wind} wellmax=${wmax}`);
  return wmax;
}

/* ---------- arm=weigh ---------- */
const MW = 256, WW = 96;                  /* thrust-probe site values */
function armWeigh() {
  const T = +arg('n', 80);
  q._moore26_energy_mass_set(+arg('em', 0));
  q._moore26_skeleton_shift_set(+arg('skel', 0));
  console.log(`=== weigh: sustained pair-3 drive (A=${+arg('drive',256)}) on a 64^3 box, ${T}t, em=${+arg('em',0)} ===`);
  console.log('  (v~1/M => inertia tracks o->mass; v~1/E => tracks total energy)');
  driftRun('bare',    MW, 0, T);           // mass only
  driftRun('wound',   MW, WW, T);          // same mass + winding (E=832)
  driftRun('equiM',   MW + 6 * WW, 0, T);  // E=832 all in mass
  driftRun('heavy',   MW * 4, WW, T);      // E=1600 mass-heavy
  driftRun('equiM2',  MW * 4 + 6 * WW, 0, T);
  driftRun('maxM',    MW * 8, 0, T);       // mass-sweep endpoint
  console.log('  --- gravitational source audit (qAttract=1, well field) ---');
  wellRun('bare',   MW, 0);
  wellRun('wound',  MW, WW);
  wellRun('equiM',  MW + 6 * WW, 0);
  wellRun('heavy',  MW * 4, WW);
  wellRun('equiM2', MW * 4 + 6 * WW, 0);
}

/* ---------- arm=falsify ----------
 * Code audit flagged three confounds in weigh/defect:
 * (a) "winding inertia" may be the EVEN-cell recoil-boundary launch
 *     block: interior even cells whose trailing cell carries
 *     winding>=qCommitMin(32) on the launch pair never emit massFlight
 *     (moore26.c:3581) — a binary threshold at W=32, not energy-
 *     proportional inertia. The odd hop gate reads only o->mass.
 * (b) the "1:1 crush conversion" is qRecoilLaw=4 funded trail paving
 *     (moore26.c:3228: hop -> mass--, winding++).
 * (c) "dewound evaporation" is the unblocked even-cell spray below
 *     the mass>=100 census floor — no evaporation channel was on.
 * Probes: (a) W-step at fixed M — smooth scaling says inertia, a
 * discontinuous step at W=32 says threshold; (b) odd-only lump with
 * qRecoilLaw=0 — v(wound)==v(bare) means odd-sublattice winding
 * carries zero inertia (consistent with the well's 0.000). */
function armFalsify() {
  const T = +arg('n', 80);
  q._moore26_energy_mass_set(+arg('em', 0));
  q._moore26_skeleton_shift_set(+arg('skel', 0));
  console.log(`=== falsify: winding inertia vs commitMin launch-block, ${T}t, em=${+arg('em',0)} ===`);
  console.log('  (a) W-step at M=256 — step at W=32 => threshold block, not inertia');
  for (const w of [0, 24, 32, 48, 96, 256])
    driftRun(`W${String(w).padStart(3)}`, MW, w, T);
  driftRun('bare1k', 1024, 0, T);            /* missing baseline for 'heavy' */
  console.log('  (b) odd-only lump, qRecoilLaw=0 — v(wound)==v(bare) => odd winding inertia = 0');
  driftRun('odd-b256',  MW,   0,  T, { oddOnly: 1, recoil: 0 });
  driftRun('odd-w256',  MW,   WW, T, { oddOnly: 1, recoil: 0 });
  driftRun('odd-b1k',   1024, 0,  T, { oddOnly: 1, recoil: 0 });
  driftRun('odd-w1k',   1024, WW, T, { oddOnly: 1, recoil: 0 });
  q._moore26_recoil_law_set(4);
}

/* ---------- arm=carrier ----------
 * Single odd-sublattice knot: one cell with mass + winding on edge
 * pairs 3-5, pair-3 momentum re-minted at the launch site each tick.
 * The hop gate pr=|p|*255/m0 resolves per hop — under --em=1, m0 is
 * E_rest, so a wound carrier should hop at the equiM rate IF its
 * skeleton migrates with it. It doesn't at default: mass hands off
 * in full (k=o->mass) while winding bleeds only >>shift (1/8 edge,
 * 1/64 interior) per hop — a moving carrier sheds its E_rest within
 * 2-3 hops and flies at bare speed (in-flight weight loss). --skel
 * opens qSkeletonShift: at 3 the bleed is >>0 = full handoff and
 * wound lands exactly on equiM. Wall-saturated runs (cx=63 on a
 * 64-box) are inconclusive — drop --p or --n. */
function carrierRun(tag, mass, wind, p, T) {
  DIM = 64;
  initM26(q, DIM, DIM, DIM);
  q._moore26_momentum_set(255);
  q._moore26_recoil_law_set(0);
  q._moore26_energy_mass_set(+arg('em', 0));
  q._moore26_skeleton_shift_set(+arg('skel', 0));
  const cx = 21, cy = 20, cz = 32;        /* odd-sum site: matter sublattice */
  q._moore26_mass_set(cx, cy, cz, mass);
  if (wind) for (let e = 3; e < 6; e++) {
    q._moore26_winding_set(cx, cy, cz, 2 * e, wind);
    q._moore26_winding_set(cx, cy, cz, 2 * e + 1, wind);
  }
  const track = +arg('track', 0);
  for (let t = 0; t < T; t++) {
    q._moore26_momentum_at_set(cx, cy, cz, 3, p);
    q._moore26_tick();
    if (track && (t + 1) % 15 === 0) {
      /* skeleton-lag trace: find the carrier (max-mass cell), read
       * its remaining winding + E_rest, and total box winding — does
       * the skeleton keep up with the mass handoff? */
      const sp2 = q._moore26_state_pointer(), u2 = U16();
      let mx = 0, mi = 0, wtot = 0;
      for (let i = 0; i < DIM * DIM * DIM; i++) {
        const m = u2[(sp2 + i * nb + OFF.mass) >> 1];
        if (m > mx) { mx = m; mi = i; }
        for (let c = 0; c < 26; c++) wtot += u2[(sp2 + i * nb + OFF.winding + 2 * c) >> 1];
      }
      const b2 = sp2 + mi * nb;
      let w = 0;
      for (let c = 0; c < 26; c++) w += u2[(b2 + OFF.winding + 2 * c) >> 1];
      const E = mx + w + u2[(b2 + OFF.heat) >> 1] + u2[(b2 + OFF.strainBank) >> 1];
      console.log(`    t=${t + 1} carrier x=${mi % DIM} m=${mx} cellW=${w} E_rest=${E} boxW=${wtot}`);
    }
  }
  const sp = q._moore26_state_pointer(), u16 = U16();
  let tot = 0, sx = 0, cells = 0;
  for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++)
    for (let x = 0; x < DIM; x++) {
      const m = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
      if (m >= 50) { tot += m; sx += m * x; cells++; }
    }
  console.log(`  ${tag.padEnd(6)} M=${mass} W=${wind} E=${mass + 6 * wind} p=${p}: ` +
    `cells=${cells} totM=${tot} cx=${tot ? (sx / tot).toFixed(2) : '-'} (start x=${cx})`);
}
function armCarrier() {
  const T = +arg('n', 150), P = +arg('p', 128);
  console.log(`=== carrier: single odd knot, em=${+arg('em', 0)} skel=${+arg('skel', 0)}, ${T}t, p=${P} ===`);
  console.log('  (wound==equiM => in-flight E_rest inertia; wound==bare => skeleton shed)');
  carrierRun('bare',  MW, 0, P, T);
  carrierRun('wound', MW, WW, P, T);
  carrierRun('equiM', MW + 6 * WW, 0, P, T);
}

/* ---------- arm=ball ----------
 * Moving-COMPOSITE integrity probe (the multi-cell version of
 * carrier): a wound ball radius R — odd cells mass=BM, ALL cells
 * committed winding=BW on the 6 edge pairs — driven +x by momentum
 * minted every tick on every live mass cell inside the tracking
 * sphere (pairs 3+4 = the two {±1,±1,0} diagonals -> net +x).
 * Reads whether the composite travels intact:
 *   cells  = mass>=100 cell count (spray detector)
 *   rms    = mass-weighted RMS radius (expansion/shear detector)
 *   wRet   = winding inside r<=R+2 of centroid / initial total
 *            (skeleton co-migration — the carrier arm's failure)
 *   E_knot = mass+winding+heat+strainBank inside the sphere
 * Sweep: --skel={0,3,4,6} x --bs={0,4} at --em=1 --vf=1, v~0.3-0.5c.
 */
function ballRun(skel, bs, R, p, T) {
  DIM = 64;
  initM26(q, DIM, DIM, DIM);
  q._moore26_momentum_set(255);
  q._moore26_recoil_law_set(0);
  q._moore26_energy_mass_set(1);
  q._moore26_vac_flight_set(+arg('vf', 1));
  q._moore26_skeleton_shift_set(skel);
  q._moore26_bond_share_set(bs);
  q._moore26_vol_route_set(+arg('volroute', 0));
  /* drive geometry: 'x' splits p into pair3(+1,+1,0)+pair4(+1,-1,0)
   * for net +x — needs volRoute=1 to vector-sum; under volRoute=0's
   * strict `a>best` argmax pair 3 wins EVERY tick (850>0 beats
   * 850>850=false) so the ball climbs +y as fast as +x. 'diag' puts
   * the whole p on pair 3 — pure (+1,+1,0) flight, the clean
   * single-axis high-speed test. */
  const DIR = arg('dir', 'x');
  const BM = +arg('bm', 256), BW = +arg('bw', 96);
  const CX = +arg('cx', DIR === 'diag' ? 16 : 20),
        CY = +arg('cy', DIR === 'diag' ? 16 : 32), CZ = 32;
  const massCells = [];
  let w0 = 0, w0o = 0;
  for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
    const dx = x - CX, dy = y - CY, dz = z - CZ;
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const odd = ((x + y + z) & 1) === 1;
    for (let e = 3; e < 9; e++) {           /* committed skeleton */
      q._moore26_winding_set(x, y, z, 2 * e, BW);
      q._moore26_winding_set(x, y, z, 2 * e + 1, BW);
      w0 += 2 * BW;
      if (odd) w0o += 2 * BW;               /* mobile share only —
       * even cells never hop in Phase 1c, so their winding stays
       * parked at CX=20 and caps the all-cell wRet near ~0.55 */
    }
    if (odd) { q._moore26_mass_set(x, y, z, BM); massCells.push([x, y, z]); }
  }
  const p3 = DIR === 'diag' ? p : Math.round(p / 2),
        p4 = DIR === 'diag' ? 0 : p - p3;
  /* survey centered on the LIVE 3D centroid — pass 1 censuses mass
   * (centroid + cell count + whole-grid boxW); pass 2 integrates
   * w/wo/E inside r<=R+2 around (cxm,cym,czm). The old static-sphere
   * signature let the ball walk out of frame at high v (E=0 was an
   * EMPTY sphere while grid mass stayed 17408 — a camera bug read
   * as skeleton stripping). */
  const survey = () => {
    const sp = q._moore26_state_pointer(), u16 = U16();
    let m = 0, sx = 0, sy = 0, sz = 0, r2 = 0, cells = 0, boxW = 0;
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const b = sp + didx(x, y, z) * nb, mm = u16[(b + OFF.mass) >> 1];
      if (mm >= 100) { m += mm; sx += mm * x; sy += mm * y; sz += mm * z; cells++; }
      for (let c = 0; c < 26; c++) boxW += u16[(b + OFF.winding + 2 * c) >> 1];
    }
    if (!m) return { m: 0, cx: CX, cy: CY, cz: CZ, cells, rms: 0, w: 0, wo: 0, boxW, E: 0 };
    const cxm = sx / m, cym = sy / m, czm = sz / m;
    const rr = R + 2;
    let w = 0, wo = 0, E = 0;
    for (let z = Math.max(0, Math.floor(czm - rr)); z <= Math.min(DIM - 1, Math.ceil(czm + rr)); z++)
      for (let y = Math.max(0, Math.floor(cym - rr)); y <= Math.min(DIM - 1, Math.ceil(cym + rr)); y++)
        for (let x = Math.max(0, Math.floor(cxm - rr)); x <= Math.min(DIM - 1, Math.ceil(cxm + rr)); x++) {
          const dx = x - cxm, dy = y - cym, dz = z - czm;
          if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
          const b = sp + didx(x, y, z) * nb, mm = u16[(b + OFF.mass) >> 1];
          let cw = 0;
          for (let c = 0; c < 26; c++) cw += u16[(b + OFF.winding + 2 * c) >> 1];
          w += cw;
          if ((x + y + z) & 1) wo += cw;      /* odd-cell winding inside
           * the sphere: the skeleton that actually co-migrated */
          E += mm + cw + u16[(b + OFF.heat) >> 1] + u16[(b + OFF.strainBank) >> 1];
        }
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
      if (mm >= 100) r2 += mm * ((x - cxm) ** 2 + (y - cym) ** 2 + (z - czm) ** 2);
    }
    return { m, cx: cxm, cy: cym, cz: czm, cells, rms: Math.sqrt(r2 / m), w, wo, boxW, E };
  };
  let cx = CX, cy = CY, cz = CZ, last = null, vsum = 0, vn = 0;
  for (let t = 0; t < T; t++) {
    /* sustained drive: re-mint momentum on EVERY live mass cell
     * inside the tracking sphere — the external-field convention.
     * The sphere center follows the surveyed centroid EVERY tick
     * (per-epoch updates let a 0.4c ball exit the r<=5 window). */
    const rr = R + 2;
    for (let z = Math.max(0, cz - rr); z <= Math.min(DIM - 1, cz + rr); z++)
      for (let y = Math.max(0, cy - rr); y <= Math.min(DIM - 1, cy + rr); y++)
        for (let x = Math.max(0, cx - rr); x <= Math.min(DIM - 1, cx + rr); x++) {
          const dx = x - cx, dy = y - cy, dz = z - cz;
          if (dx * dx + dy * dy + dz * dz > rr * rr) continue;
          if (q._moore26_mass_get(x, y, z) < 100) continue;
          q._moore26_momentum_at_set(x, y, z, 3, p3);
          if (p4) q._moore26_momentum_at_set(x, y, z, 4, p4);
        }
    q._moore26_tick();
    const s = survey();
    if (s.m) { cx = Math.round(s.cx); cy = Math.round(s.cy); cz = Math.round(s.cz); }
    if ((t + 1) % 10 === 0) {
      if (last) { vsum += s.cx - last.cx; vn++; }
      console.log(`    t=${t + 1} x=${s.cx.toFixed(1)} y=${s.cy.toFixed(1)} cells=${s.cells} rms=${s.rms.toFixed(1)} wRet=${(s.w / w0).toFixed(2)} wO=${(s.wo / w0o).toFixed(2)} boxW=${(s.boxW / w0).toFixed(2)} E=${s.E} m=${s.m}`);
      last = s;
    }
  }
  const f = last || survey();
  console.log(`  skel=${skel} bs=${bs} dir=${DIR} volRoute=${+arg('volroute', 0)} R=${R} p=${p}: ` +
    `v=${(vsum / vn).toFixed(3)} cells=${massCells.length}->${f.cells} wRet=${(f.w / w0).toFixed(2)} ` +
    `wO=${(f.wo / w0o).toFixed(2)} boxW=${(f.boxW / w0).toFixed(2)} E=${f.E} rms=${f.rms.toFixed(1)} y=${f.cy.toFixed(1)}`);
}
function armBall() {
  const T = +arg('n', 60), P = +arg('p', 170), R = +arg('r', 3);
  console.log(`=== ball: moving R=${R} composite, em=1 vf=${+arg('vf', 1)}, ${T}t, p=${P}/cell (skel x bs sweep) ===`);
  console.log('  (intact = cells stable + rms flat + wRet~1 + E held; spray = cells>>init, wRet->0)');
  for (const skel of arg('skels', '0,1,2,3,4,6').split(',').map(Number))
    for (const bs of arg('bss', '0,4').split(',').map(Number))
      ballRun(skel, bs, R, P, T);
}

/* ---------- arm=collide ----------
 * Two R-ball composites head-on at ~0.9c along the (+1,+1,0) lane —
 * the intact-flight window found by --arm=ball: saturating drive
 * makes every odd cell hop every tick, sh=0 full handoff keeps wO
 * ~0.9 for ~19 cells. Ramp-and-release: each ball is momentum-minted
 * inside ITS OWN tracking sphere for `ramp` ticks only (a global
 * sphere would collapse to the midpoint at contact and keep minting
 * INTO the collision — the single-ball camera bug's two-body twin),
 * then coasts with zero external energy input so the post-impact
 * ledger (bound/heat/pknu/exp) stays hermetic.
 * Fragment bookkeeping: project mass onto s=x+y (the flight
 * coordinate — A moves +s, B moves -s) in three bands; pass-through
 * piles mass on both far sides, fusion pools it at s~60, bounce
 * sends it back. Plus impact-sphere (r<=8 @ MID) cells/rms/wO/E and
 * whole-box deltas incl. qExport[0..3]. */
function collideRun(tag, opts) {
  const { bpA = 0, bpB = 0, parCore = 0, recon = 0, reconRad = 0, capGate = 1,
          rl = 0, p = 1700, ramp = 10, T = 60, R = 3,
          hf = 0, vr = 64, vfl = 128 } = opts;
  DIM = 64;
  initM26(q, DIM, DIM, DIM);
  q._moore26_momentum_set(255);
  q._moore26_recoil_law_set(rl);
  q._moore26_visc_set(0);
  q._moore26_energy_mass_set(1);
  q._moore26_vac_flight_set(+arg('vf', 1));
  q._moore26_skeleton_shift_set(+arg('skel', 6));
  q._moore26_bond_share_set(+arg('bs', 0));
  q._moore26_openbox_set(1);
  q._moore26_mode_ledger_set(1);
  q._moore26_rung_shift_set(1);
  /* unconditional: q* globals persist across _moore26_init — a
   * conditional setter leaks the previous arm's dial (b0 once ran
   * b1's parCore=1 bit-identically BECAUSE of that leak) */
  q._moore26_parcore_set(parCore);
  q._moore26_recon_set(recon);
  q._moore26_reconrad_set(reconRad);
  q._moore26_capgate_set(capGate);   /* recon needs capGate==2 to fire at all */
  q._moore26_heat_flow_set(hf);      /* odd->even heat conduction — the
   * annihilation heat lands on odd cells but thermal re-emission
   * (qVacRate) only reads even cells; hf>0 bridges the trap */
  q._moore26_vol_route_set(+arg('volroute', 0)); /* lockstep rate draw —
   * mid-band approach needs coherent hops or the balls shear en route */
  q._moore26_fuse_gamma_set(+arg('fg', 0));      /* n+p->d+gamma: held
   * over-massed cells radiate their unbindable surplus as packets */
  q._moore26_vac_rate_set(vr);
  q._moore26_vac_floor_set(vfl);
  const BM = +arg('bm', 256), BW = +arg('bw', 96), ODDW = +arg('oddw', 0);
  const A = [16, 16, 32], B = [44, 44, 32], MID = [30, 30, 32];
  let w0o = 0;
  for (const [cx, cy, cz, bp] of [[...A, bpA], [...B, bpB]])
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const dx = x - cx, dy = y - cy, dz = z - cz;
      if (dx * dx + dy * dy + dz * dz > R * R) continue;
      const odd = ((x + y + z) & 1) === 1;
      /* oddw=1: skip winding on massless even cells — each painted
       * even cell sits at tv=6*96=576 > qGroundFloor=512 and Phase 6
       * unwinds it into packets+heat from t=1, a stationary
       * background floor that pollutes pk/exp[0]/dHeat */
      if (odd || !ODDW)
        for (let e = 3; e < 9; e++) {
          q._moore26_winding_set(x, y, z, 2 * e, BW);
          q._moore26_winding_set(x, y, z, 2 * e + 1, BW);
          if (odd) w0o += 2 * BW;
        }
      if (odd) { q._moore26_mass_set(x, y, z, BM); if (bp) q._moore26_bondpar_set(x, y, z, bp); }
    }
  /* per-ball centroid census inside r<=rr (drive tracking during
   * ramp — spheres stay disjoint until ~t=12 at 28-cell start gap) */
  const censusAt = (cx, cy, cz, rr) => {
    const sp = q._moore26_state_pointer(), u16 = U16();
    let m = 0, sx = 0, sy = 0, sz = 0;
    for (let z = Math.max(0, cz - rr); z <= Math.min(DIM - 1, cz + rr); z++)
      for (let y = Math.max(0, cy - rr); y <= Math.min(DIM - 1, cy + rr); y++)
        for (let x = Math.max(0, cx - rr); x <= Math.min(DIM - 1, cx + rr); x++) {
          const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
          if (mm >= 100) { m += mm; sx += mm * x; sy += mm * y; sz += mm * z; }
        }
    return m ? { m, x: sx / m, y: sy / m, z: sz / m } : { m: 0, x: cx, y: cy, z: cz };
  };
  /* whole-grid census: s=x+y band masses, impact-sphere (r<=8 @ MID)
   * cells/rms/wo/E, box heat + packet + packetNu + winding totals */
  const impact = () => {
    const sp = q._moore26_state_pointer(), u16 = U16(), u8 = new Uint8Array(q.wasmMemory.buffer);
    let mLo = 0, mMid = 0, mHi = 0, m = 0, mAll = 0, boxW = 0, boxH = 0, pk = 0, pknu = 0,
        iCells = 0, iW = 0, iWo = 0, iE = 0;
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const b = sp + didx(x, y, z) * nb, mm = u16[(b + OFF.mass) >> 1];
      mAll += mm;
      if (mm >= 100) {
        m += mm;
        const s = x + y;
        if (s < 52) mLo += mm; else if (s > 68) mHi += mm; else mMid += mm;
      }
      let cw = 0;
      for (let c = 0; c < 26; c++) {
        cw += u16[(b + OFF.winding + 2 * c) >> 1];
        pk += u8[b + OFF.packet + c];
        /* packet[c]==0 doesn't clear packetNu — unmasked pkNu sums
         * stale footprints on emptied cells, not live packet energy */
        pknu += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
      }
      boxW += cw;
      boxH += u16[(b + OFF.heat) >> 1];
      const dx = x - MID[0], dy = y - MID[1], dz = z - MID[2];
      if (dx * dx + dy * dy + dz * dz <= 64) {
        iW += cw; iCells += mm >= 100 ? 1 : 0;
        if ((x + y + z) & 1) iWo += cw;
        iE += mm + cw + u16[(b + OFF.heat) >> 1] + u16[(b + OFF.strainBank) >> 1];
      }
    }
    return { m, mAll, mLo, mMid, mHi, boxW, boxH, pk, pknu, iCells, iW, iWo, iE };
  };
  let ax = A[0], ay = A[1], bx = B[0], by = B[1];
  const e0 = [0, 1, 2, 3].map(i => q._moore26_export_get(i));
  let pre = null;
  console.log(`  --- ${tag} ---`);
  for (let t = 1; t <= T; t++) {
    if (t <= ramp) {
      /* ramp drive: mint inside EACH ball's own sphere — the two-
       * body version of the centroid-tracking convention */
      const ca = censusAt(Math.round(ax), Math.round(ay), A[2], R + 3),
            cb = censusAt(Math.round(bx), Math.round(by), B[2], R + 3);
      if (ca.m) { ax = ca.x; ay = ca.y; }
      if (cb.m) { bx = cb.x; by = cb.y; }
      for (const [ox, oy, sgn] of [[Math.round(ax), Math.round(ay), +1], [Math.round(bx), Math.round(by), -1]])
        for (let z = A[2] - R - 3; z <= A[2] + R + 3; z++)
          for (let y = Math.max(0, oy - R - 3); y <= Math.min(DIM - 1, oy + R + 3); y++)
            for (let x = Math.max(0, ox - R - 3); x <= Math.min(DIM - 1, ox + R + 3); x++) {
              const dx = x - ox, dy = y - oy, dz = z - A[2];
              if (dx * dx + dy * dy + dz * dz > (R + 3) * (R + 3)) continue;
              if (q._moore26_mass_get(x, y, z) < 100) continue;
              q._moore26_momentum_at_set(x, y, z, 3, sgn * p);
            }
    }
    q._moore26_tick();
    if (t === ramp) pre = impact();
    if (t % 10 === 0 || t === ramp) {
      const s = impact(), ex = [0, 1, 2, 3].map(i => q._moore26_export_get(i) - e0[i]);
      console.log(`    t=${t} bands=${s.mLo}|${s.mMid}|${s.mHi} mAll=${s.mAll} iCells=${s.iCells} iW=${s.iW} iE=${s.iE} ` +
        `boxW=${s.boxW} boxH=${s.boxH} pk=${s.pk} pknu=${s.pknu} exp=${ex.join(',')} ` +
        `ev76=${q._moore26_events(76)} ev29=${q._moore26_events(29)}`);
    }
  }
  const f = impact(), ex = [0, 1, 2, 3].map(i => q._moore26_export_get(i) - e0[i]);
  const d = pre ? { dW: f.iW - pre.iW, dH: f.boxH - pre.boxH, dE: f.iE - pre.iE } : { dW: 0, dH: 0, dE: 0 };
  console.log(`  ${tag}: post-impact bands lo/mid/hi=${f.mLo}|${f.mMid}|${f.mHi} mAll=${f.mAll} ` +
    `iCells=${f.iCells} iWo=${(f.iWo / w0o).toFixed(2)} dHeat=${d.dH} dPknu=${f.pknu} ` +
    `exp[nu,m,heat,q]=${ex.join(',')}`);
}

function armCollide() {
  const T = +arg('n', 60), P = +arg('p', 1700), R = +arg('r', 3),
        RAMP = +arg('ramp', 10), RL = +arg('rl', 0);
  const which = new Set(arg('arms', 'a,b1,b0,bm,c').split(','));
  console.log(`=== collide: two R=${R} composites head-on ~0.9c diag, ramp=${RAMP}t, ${T}t, p=${P} ===`);
  console.log('  (bands = mass in s=x+y: <52 | 52-68 | >68 — fusion pools mid, pass-through piles both sides)');
  if (which.has('ctrl')) collideRun('ctrl p=0',        { p: 0, ramp: 0, T, R, rl: RL });
  if (which.has('a'))  collideRun('A neutral',         { p: P, ramp: RAMP, T, R, rl: RL });
  if (which.has('b1')) collideRun('B same parCore',    { p: P, ramp: RAMP, T, R, rl: RL, bpA: 127, bpB: 127, parCore: 1 });
  if (which.has('b0')) collideRun('B same pc0',        { p: P, ramp: RAMP, T, R, rl: RL, bpA: 127, bpB: 127, parCore: 0 });
  if (which.has('bm')) collideRun('B conj parCore',    { p: P, ramp: RAMP, T, R, rl: RL, bpA: 127, bpB: -127, parCore: 1 });
  if (which.has('c'))  collideRun('C recon4+rad cg2',  { p: P, ramp: RAMP, T, R, rl: RL, recon: 4, reconRad: 1, capGate: 2 });
  if (which.has('ctrlc')) collideRun('ctrlc p=0 recon cg2', { p: 0, ramp: 0, T, R, rl: RL, recon: 4, reconRad: 1, capGate: 2 });
  if (which.has('bmh'))  collideRun('B conj hf4+vr',      { p: P, ramp: RAMP, T, R, rl: RL, bpA: 127, bpB: -127, parCore: 1, hf: 4, vr: +arg('vr', 12), vfl: +arg('vfl', 128) });
  if (which.has('bmh0')) collideRun('B conj hf0+vr',      { p: P, ramp: RAMP, T, R, rl: RL, bpA: 127, bpB: -127, parCore: 1, hf: 0, vr: +arg('vr', 12), vfl: +arg('vfl', 128) });
}

/* ---------- arm=coulomb ----------
 * Free-space static Coulomb: the signed `elec` field (charge-sourced
 * Jacobi twin of the mass well — retarded, zero-mean) + qElecPush
 * depositing F=-q*grad(elec) as momentum on charged odd cells.
 * Sub-arms (--arms=...):
 *   field — one massless +q at (33,32,32): map elec(r) along +x and
 *     the (+1,+1,0) diag at three epochs; checks the retarded cone
 *     (~1 cell/tick reach) and the ~q/r screened-Coulomb profile.
 *   pp / pn / p0 — two light-mass charged odd cells at
 *     (25,32,32) and (39,32,32) (sep 14 = 1.4fm): same-sign repel,
 *     opposite attract, charge-vs-neutral one-sided pull. Per-halfbox
 *     mass centroids => sep(t) => accel vs separation.
 *   ctrl — identical masses, no charge: the drift floor.
 * Dials: --esrc (source gain, 0=off), --ediff, --eleak (Yukawa range
 * ~sqrt(2^leak*diff/26) cells — leak>=14 for 1-5fm reach), --epush,
 * --qc (painted charge), --m0 (test-charge mass). */
function coulombRun(tag, opts) {
  const { mode = 'pair', qA = 0, qB = 0, T = 80, SETTLE = +arg('settle', 0) } = opts;
  DIM = 64;
  initM26(q, DIM, DIM, DIM);
  q._moore26_momentum_set(255);
  /* unconditional — q* globals persist across init */
  q._moore26_elec_tune_set(+arg('esrc', 8), +arg('ediff', 104), +arg('eleak', 14));
  /* mode-aware epush default: anchored/tracked arms need it on */
  const ANCHORED = (mode === 'flaw' || mode === 'ruth' || mode === 'ruth1');
  const EPUSH = +arg('epush', ANCHORED ? 1 : 0);
  q._moore26_elecpush_set(SETTLE ? 0 : EPUSH);
  q._moore26_openbox_set(+arg('openbox', 1));   /* required for the
   * elec ground plane: phi=0 on shell instead of torus wraparound */
  q._moore26_wellpush_set(0);                   /* wp arms leak otherwise */
  q._moore26_vol_route_set(mode === 'ruth1' ? +arg('volroute', 1) : 0);
  /* vol_route=1 in ruth1: with the deterministic field, a pure -y
   * repulsion deposits identical momentum on pairs 7 (0,-1,-1) and
   * 8 (0,-1,+1); qVolRoute=0's strict a>best argmax always hands the
   * tie to pair 7, z-stepping the cell off the symmetry plane. */
  /* intact-band defaults for the moving arms (ruth/ruth1/wpush ran
   * bare-mass before: em=0 saturated p=400 to 0.9c, skel=0 shed the
   * skeleton instantly, rl=4 burned mass per hop — all three caused
   * the t~60-90 composite dissolution) */
  const MOVING = (mode === 'ruth' || mode === 'ruth1' || mode === 'wpush');
  q._moore26_energy_mass_set(+arg('em', MOVING ? 1 : 0));
  q._moore26_skeleton_shift_set(+arg('skel', MOVING ? 6 : 0));
  q._moore26_recoil_law_set(+arg('rl', MOVING ? 0 : 4));
  const M0 = +arg('m0', 256), QC = +arg('qc', 64);
  const P1 = [33, 32, 32], A = [25, 32, 32], B = [39, 32, 32];
  if (mode === 'field') {
    q._moore26_charge_set(...P1, QC);
  } else if (mode === 'flaw') {
    /* anchored force law, SINGLE-PROBE + LIVE NEWTON-III: source at
     * ODD box center (31,32,32) — distance ~31 from every wall — and
     * the probe at EVEN --flawr keeps BOTH cells odd (31+even+64 odd).
     * F_source reads the real Newton-III reaction. Massless =>
     * momentum integrates F exactly; qp<<QC keeps back-reaction ~0.
     * SETTLE gates epush on AFTER the diffusion front fills — a
     * t=0-start integrates the transient (measured F*r^2 sag at
     * ediff=104/t=260 matched the exact 3D transient factor). */
    const FR = +arg('flawr', 6), QP = +arg('qp', 1);
    if (!((31 + FR + 64) & 1)) {
      console.log('    [flaw] probe parity is EVEN — push gate dead, F=0; use even --flawr');
    }
    q._moore26_charge_set(31, 32, 32, QC);
    q._moore26_charge_set(31 + FR, 32, 32, QP);
    q._moore26_elecpush_set(SETTLE ? 0 : EPUSH);
  } else if (mode === 'ruth') {
    /* Rutherford arm: anchored heavy target charge (massless — its own
     * momentum is inert bookkeeping) at TGT vs a moving R-ball carrying
     * light per-cell charge. F_target/F_self ~ Q/(q*r^2) so the mutual
     * force beats the self-wake runaway by ~Q/q. */
    /* QP = per-arm sign x CLI magnitude — `opts.qp ?? arg` was a
     * silent-arg bug (armCoulomb always passes qp, so --qp=8 was
     * ignored and "±8" runs actually ran at ±1). */
    const QS = +arg('qs', 1000), QP = (opts.qp ?? 1) * +arg('qp', 1), R = +arg('r', 3),
          BM = +arg('bm', 256), BW = +arg('bw', 96);
    /* ball launches from B0 on the y=x+K diagonal and flies +pair3
     * toward the target at (26,32): default (10,10) gives the y=x
     * line, passing |32-26|/sqrt(2) ~ 4.2 cells off — real b, real
     * flight-in. SOURCE parity doesn't matter (only pushed cells
     * must be odd). --bx/--by move the launch point along the line. */
    const B0 = [+arg('bx', 10), +arg('by', 10), 32];
    q._moore26_charge_set(26, 32, 32, QS);
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const dx = x - B0[0], dy = y - B0[1], dz = z - B0[2];
      if (dx * dx + dy * dy + dz * dz > R * R) continue;
      if (!((x + y + z) & 1)) continue;   /* odd cells only */
      q._moore26_mass_set(x, y, z, BM);
      for (let e = 3; e < 9; e++) {
        q._moore26_winding_set(x, y, z, 2 * e, BW);
        q._moore26_winding_set(x, y, z, 2 * e + 1, BW);
      }
      if (QP) q._moore26_charge_set(x, y, z, QP);
    }
    /* push on from t=0: ball self-force ~esrc*qp is negligible next to
     * the qs=1000 target field; no settle needed — the target's field
     * reaches the flight line before the ball does (~t=15-20) */
    q._moore26_elecpush_set(EPUSH);
  } else if (mode === 'ruth1') {
    /* single-projectile Rutherford: ONE light charged mass cell driven
     * +pair3 past an anchored heavy target — no composite to shear.
     * Launch (9,10,32) odd, flight line y=x+1; target (26,32,32) sits
     * ABOVE the line, so qp=+1 is repelled toward -y,-z (barrier
     * reflection) and -1 is pulled toward +y,+z — 0 = straight ctrl. */
    const QS = +arg('qs', 1000), QP = (opts.qp ?? 1) * +arg('qp', 1), M0 = +arg('m0', 256);
    q._moore26_charge_set(26, 32, 32, QS);
    q._moore26_mass_set(9, 10, 32, M0);
    if (QP) q._moore26_charge_set(9, 10, 32, QP);
    q._moore26_elecpush_set(EPUSH);
  } else if (mode === 'wpush') {
    /* qWellPush self-wake check: SAME lone-cell drive as ruth1 but on
     * the MASS well instead of elec — gravity's lagging hill pulls
     * BACKWARD (self-braking drag) where qElecPush pushes forward
     * (runaway). wp=0 is the no-field control. */
    q._moore26_mass_set(9, 10, 32, +arg('m0', 256));
    q._moore26_wellpush_set(opts.wp ?? +arg('wp', 0));
  } else {
    if (qA) { q._moore26_charge_set(...A, qA * QC); q._moore26_mass_set(...A, M0); }
    if (qB) { q._moore26_charge_set(...B, qB * QC); q._moore26_mass_set(...B, M0); }
    if (!qA) q._moore26_mass_set(...A, M0);
    if (!qB) q._moore26_mass_set(...B, M0);
  }
  /* half-box mass centroid (pair arms) */
  const halfCent = (lo) => {
    const sp = q._moore26_state_pointer(), u16 = U16();
    let m = 0, sx = 0;
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++)
      for (let x = lo ? 0 : 32; x < (lo ? 32 : DIM); x++) {
        const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
        if (mm >= 100) { m += mm; sx += mm * x; }
      }
    return m ? sx / m : NaN;
  };
  const profile = (dx, dy, dz, rmax) => {
    const out = [];
    for (let r = 1; r <= rmax; r++)
      out.push(q._moore26_elec_get(P1[0] + dx * r, P1[1] + dy * r, P1[2] + dz * r));
    return out;
  };
  console.log(`  --- ${tag} ---`);
  /* flaw probes read momentum after `settle` ticks of field build —
   * massless charges never move so p = force integral, no settle gate */
  if (mode === 'flaw') {
    /* settle with epush OFF (field fills), then re-enable and
     * integrate only the post-settle T ticks — this branch returns
     * before the shared re-enable below, so it must flip epush
     * itself. */
    for (let t = 1; t <= SETTLE; t++) q._moore26_tick();
    if (SETTLE) q._moore26_elecpush_set(EPUSH);
    for (let t = 1; t <= T; t++) q._moore26_tick();
    const sp = q._moore26_state_pointer(),
          i32 = new Int32Array(q.wasmMemory.buffer),
          CV = e => [q._moore26_cvc(2 * e, 0), q._moore26_cvc(2 * e, 1), q._moore26_cvc(2 * e, 2)];
    const fx = (x, y, z) => {
      const b = sp + didx(x, y, z) * nb + OFF.momentum;
      let f = 0;
      for (let e = 0; e < 13; e++) f += i32[(b >> 2) + e] * CV(e)[0];
      return f;
    };
    const FR = +arg('flawr', 6);
    /* source on odd box-center (31,32,32) — F_source is the LIVE
     * Newton-III reaction (F_src/F_probe should = -QC/qp). */
    console.log(`    probe r=${FR}: F_probe=${fx(31 + FR, 32, 32)} (integrated p_x) ` +
      `F_source=${fx(31, 32, 32)} (reaction) elec@probe=${q._moore26_elec_get(31 + FR, 32, 32)} ` +
      `elec@src=${q._moore26_elec_get(31, 32, 32)} F*r^2=${fx(31 + FR, 32, 32) * FR * FR}`);
    return;
  }
  /* ruth1: track the single projectile cell (mass>=100 argmax) */
  const projCent = () => {
    const sp = q._moore26_state_pointer(), u16 = U16();
    let bm = 0, bx = 0, by = 0, bz = 0;
    for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
      const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
      if (mm > bm) { bm = mm; bx = x; by = y; bz = z; }
    }
    return { m: bm, x: bx, y: by, z: bz };
  };
  /* ruth: ramp drive +pair3 inside the ball's own tracking sphere,
   * coast after; centroid census + impact-sphere cells at the target.
   * Launch site matches the paint block's --bx/--by. */
  let rax = +arg('bx', 10), ray = +arg('by', 10);
  const ballCent = () => {
    const sp = q._moore26_state_pointer(), u16 = U16(), rr = 8;
    let m = 0, sx = 0, sy = 0, sz = 0;
    for (let z = Math.max(0, 32 - rr); z <= Math.min(DIM - 1, 32 + rr); z++)
      for (let y = Math.max(0, Math.round(ray) - rr); y <= Math.min(DIM - 1, Math.round(ray) + rr); y++)
        for (let x = Math.max(0, Math.round(rax) - rr); x <= Math.min(DIM - 1, Math.round(rax) + rr); x++) {
          const mm = u16[(sp + didx(x, y, z) * nb + OFF.mass) >> 1];
          if (mm >= 100) { m += mm; sx += mm * x; sy += mm * y; sz += mm * z; }
        }
    return m ? { m, x: sx / m, y: sy / m, z: sz / m } : { m: 0, x: rax, y: ray, z: A[2] };
  };
  /* settle: let the retarded field reach steady state BEFORE the push
   * (self-shoulder ~src*q/r with Jacobi rounding jitter) while the
   * partner's field is still propagating in at 1 cell/tick; pushing
   * during the transient reads self-noise, not the inter-charge
   * gradient. epush is enabled only after `settle` ticks. */
  for (let t = 1; t <= SETTLE; t++) q._moore26_tick();
  if (SETTLE) q._moore26_elecpush_set(EPUSH);
  for (let t = 1; t <= T; t++) {
    q._moore26_tick();
    if (mode === 'field') {
      if (t === 5 || t === 15 || t === 40 || t === T) {
        const px = profile(1, 0, 0, Math.min(28, DIM - 1 - P1[0])),
              pd = profile(1, 1, 0, 20);
        /* discrete gradient grad(r)=elec(r-1)-elec(r+1) — the true
         * single-source force proxy (zero probe back-reaction, unlike
         * the flaw momentum read). r=1's upstream is the source cell. */
        const e0c = q._moore26_elec_get(...P1),
              gx = [e0c, ...px].map((v, i, a) => i + 2 < a.length ? a[i] - a[i + 2] : null)
                                 .filter(v => v !== null);
        console.log(`    t=${t} elec(+x r=1..${px.length}): ${px.join(',')}`);
        console.log(`    t=${t} grad(+x r=1..${gx.length}): ${gx.join(',')}`);
        console.log(`    t=${t} elec(diag r=1..20): ${pd.join(',')}`);
      }
    } else if (mode === 'ruth1' || mode === 'wpush') {
      const RAMP = +arg('ramp', 15), PD = +arg('p', 80);
      if (t <= RAMP && projCent().m >= 100) {
        const c = projCent();
        q._moore26_momentum_at_set(c.x, c.y, c.z, 3, PD);
      }
      if (t % 4 === 0 || t === T) {
        const c = projCent();
        console.log(`    t=${t} proj=(${c.x},${c.y},${c.z}) m=${c.m}`);
      }
    } else if (mode === 'ruth') {
      /* slow drive: --p=400 ~0.1-0.2c keeps the composite intact AND
       * lets the target field reach it (p=1700 overshot the whole
       * interaction zone and sprayed before the field arrived) */
      const RAMP = +arg('ramp', 10), PD = +arg('p', 400), RR = 8;
      /* camera follows the ball EVERY tick — it used to freeze at
       * t=RAMP, so a coasting ctrl ball flew out of the fixed census
       * sphere and read as "dissolution" */
      {
        const c = ballCent();
        if (c.m) { rax = c.x; ray = c.y; }
      }
      if (t <= RAMP) {
        for (let z = A[2] - RR; z <= A[2] + RR; z++)
          for (let y = Math.max(0, Math.round(ray) - RR); y <= Math.min(DIM - 1, Math.round(ray) + RR); y++)
            for (let x = Math.max(0, Math.round(rax) - RR); x <= Math.min(DIM - 1, Math.round(rax) + RR); x++) {
              const dx = x - Math.round(rax), dy = y - Math.round(ray), dz = z - A[2];
              if (dx * dx + dy * dy + dz * dz > RR * RR) continue;
              if (q._moore26_mass_get(x, y, z) < 100) continue;
              q._moore26_momentum_at_set(x, y, z, 3, PD);
            }
      }
      if (t % 5 === 0 || t === T) {
        const c = ballCent();
        /* impact-sphere census at the target cell */
        const sp = q._moore26_state_pointer(), u16 = U16();
        let im = 0, iw = 0;
        for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++) for (let x = 0; x < DIM; x++) {
          const dx = x - 26, dy = y - 32, dz = z - 32;
          if (dx * dx + dy * dy + dz * dz > 36) continue;
          const b = sp + didx(x, y, z) * nb;
          im += u16[(b + OFF.mass) >> 1];
          for (let cc = 0; cc < 26; cc++) iw += u16[(b + OFF.winding + 2 * cc) >> 1];
        }
        console.log(`    t=${t} ball=(${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)}) m=${c.m} tgtM=${im} tgtW=${iw}`);
      }
    } else if (t % 10 === 0 || t === 2 || t === T) {
      const ca = halfCent(1), cb = halfCent(0);
      console.log(`    t=${t} sep=${(cb - ca).toFixed(2)} cLo=${ca.toFixed(2)} cHi=${cb.toFixed(2)}`);
    }
  }
  if (mode === 'field') {
    const px = profile(1, 0, 0, 28);
    console.log(`  ${tag}: final +x profile ${px.join(',')}`);
  }
}

function armCoulomb() {
  const T = +arg('n', 80), QC = +arg('qc', 64);
  const which = new Set(arg('arms', 'field,pp,pn,p0,ctrl').split(','));
  console.log(`=== coulomb: signed elec field, esrc=${+arg('esrc', 8)} epush=${+arg('epush', 0)} eleak=${+arg('eleak', 14)} qc=${QC}, ${T}t ===`);
  if (which.has('field')) coulombRun('field +q profile', { mode: 'field', T });
  if (which.has('flaw'))  coulombRun('flaw F(r) anchored', { mode: 'flaw', T, SETTLE: +arg('settle', 200) });
  if (which.has('ctrl'))  coulombRun('ctrl no-charge', { qA: 0, qB: 0, T });
  if (which.has('pp'))    coulombRun('pp +/+',         { qA: +1, qB: +1, T });
  if (which.has('pn'))    coulombRun('pn +/-',         { qA: +1, qB: -1, T });
  if (which.has('p0'))    coulombRun('p0 +/0',         { qA: +1, qB: 0, T });
  if (which.has('ruth+'))  coulombRun('ruth qp=+1',     { mode: 'ruth', T, qp: +1 });
  if (which.has('ruth-'))  coulombRun('ruth qp=-1',     { mode: 'ruth', T, qp: -1 });
  if (which.has('ruth0'))  coulombRun('ruth qp=0 ctrl', { mode: 'ruth', T, qp: 0 });
  if (which.has('r1+'))    coulombRun('ruth1 qp=+1',    { mode: 'ruth1', T, qp: +1 });
  if (which.has('r1-'))    coulombRun('ruth1 qp=-1',    { mode: 'ruth1', T, qp: -1 });
  if (which.has('r10'))    coulombRun('ruth1 qp=0',     { mode: 'ruth1', T, qp: 0 });
  if (which.has('wp0'))    coulombRun('wpush wp=0',     { mode: 'wpush', T, qp: 0, wp: 0 });
  if (which.has('wp4'))    coulombRun('wpush wp=4',     { mode: 'wpush', T, qp: 0, wp: 4 });
  if (which.has('wp8'))    coulombRun('wpush wp=8',     { mode: 'wpush', T, qp: 0, wp: 8 });
  if (which.has('wp10'))   coulombRun('wpush wp=10',    { mode: 'wpush', T, qp: 0, wp: 10 });
}

/* ---------- arm=rad ----------
 * Radiative mass defect under qEnergyMass. A HOT wound lump sits
 * still (no drive) while its skeleton is converted winding->heat
 * (qMutFric, rate ~ heat*mf>>8 per lane) and the heat re-emits as
 * packets (qVacFloor thermal re-radiation) that fly out openbox ->
 * exp[0]. The lump radiates NON-mass energy — the exact register
 * em=0's well cannot see. Prediction: em=0 wellmax stays pinned
 * to mass (radiation invisible); em=1 wellmax tracks E_rest =
 * m+Σw+h+bk, so Delta m_grav = -E_rad — the MIT/NIST defect that
 * the crush window couldn't produce (it had no radiation channel).
 * Per-epoch: lump-region E_rest decomposition, wellmax, exports. */
function armRad() {
  DIM = +arg('cell', 0) ? +arg('dim', 16) : 64;
  const C = DIM >> 1, LO = +arg('cell', 0) ? 2 : C - 8,
        HI = +arg('cell', 0) ? DIM - 3 : C + 8;
  const T = +arg('n', 300), EPOCH = +arg('epoch', 25), H0 = +arg('heat', 200);
  const cellLedger = () => {
    const p = q._moore26_state_pointer(), u16 = U16();
    let m = 0, w = 0, h = 0, bk = 0, wmax = 0;
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        const b = p + didx(x, y, z) * nb;
        m += u16[(b + OFF.mass) >> 1];
        h += u16[(b + OFF.heat) >> 1];
        bk += u16[(b + OFF.strainBank) >> 1];
        for (let c = 0; c < 26; c++) w += u16[(b + OFF.winding + 2 * c) >> 1];
        const wl = u16[(b + OFF.well) >> 1]; if (wl > wmax) wmax = wl;
      }
    return { m, w, h, bk, wmax, E: m + w + h + bk };
  };
  console.log(`=== rad: hot wound lump radiates skeleton->heat->packets, ` +
    `mutfric=${+arg('mf', 64)} heat0=${H0} vacrate=${+arg('vr', 1)} floor=${+arg('vf', 128)}, ${T}t ===`);
  for (const em of [+arg('em', 0), 1]) {
    initM26(q, DIM, DIM, DIM);
    q._moore26_vac_rate_set(+arg('vr', 1));
    q._moore26_vac_floor_set(+arg('vf', 128));
    q._moore26_momentum_set(255);
    q._moore26_openbox_set(1);
    q._moore26_mutfric_set(+arg('mf', 64));
    q._moore26_attract_set(1);
    q._moore26_energy_mass_set(em);
    q._moore26_skeleton_shift_set(+arg('skel', 0));
    if (+arg('cell', 0)) {
      /* single-cell radiator: one EVEN cell (odd cells skip the whole
       * transport/emission phase — moore26.c:1328) with mass +
       * skeleton + heat in a SMALL box (--dim, default 16^3 → ~7
       * hops to the openbox face; virgin-lane drip ~1/7/hop → ~1/3
       * of mints escape). Wired antennas FAIL here: committed rays
       * condense mass into an opaque pipe that both conducts the
       * knot's mass out (exp[1]) and thermalizes minted packets
       * (exp[0]=0) — vacuum is the lossless waveguide's opposite. */
      const cx = C, cy = C, cz = C;
      q._moore26_mass_set(cx, cy, cz, MW);
      for (let e = 3; e < 6; e++) {
        q._moore26_winding_set(cx, cy, cz, 2 * e, WW);
        q._moore26_winding_set(cx, cy, cz, 2 * e + 1, WW);
      }
      q._moore26_heat_set(cx, cy, cz, H0);
    } else {
      lump(C, C, C, MW, WW);
      /* seed heat on the lump's cells — bootstrap for mutfric + the
       * thermal re-emission supply */
      for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
        for (let x = LO; x <= HI; x++)
          if (q._moore26_mass_get(x, y, z) > 0)
            q._moore26_heat_set(x, y, z, H0);
    }
    console.log(`  --- em=${em} ---`);
    for (let t = 1; t <= T; t++) {
      q._moore26_tick();
      if (t % EPOCH === 0 || t === 1) {
        const L = cellLedger();
        console.log(`  t=${String(t).padStart(3)} E=${L.E} (m=${L.m} w=${L.w} h=${L.h} bk=${L.bk}) ` +
          `wellmax=${L.wmax} exp=[${Number(q._moore26_export_get(0))},` +
          `${Number(q._moore26_export_get(1))},${Number(q._moore26_export_get(2))}]`);
      }
    }
  }
}

/* ---------- arm=gdrop ----------
 * Galileo drop under qWellPush. A LINEAR well ramp is painted raw
 * (state_pointer IS grid_current; no well_set export): well=slope*x
 * is harmonic, so the Jacobi step leaves it fixed with leak=0. Three
 * knots release on odd cells at x=24 and drift toward the deep end.
 * Post-fix the push deposits momentum ∝ EREST(o)·slope while the hop
 * gate's inertia reads the same E_rest under em=1 — push/inertia
 * cancel for every composition: universal free fall. Pre-fix em=1
 * pushed on bare mass while the gate divided by E_rest — a wound
 * knot would fall ~mass/E_rest ≈ 0.31g. Expect wound ≡ bare ≡ equiM
 * under BOTH em (that IS the Galileo statement on this substrate). */
function armGdrop() {
  DIM = 64;
  const T = +arg('n', 150), SLOPE = +arg('slope', 200),
        EPOCH = +arg('epoch', 25);
  const PARTS = [
    ['bare',  MW, 0,  24, 29],
    ['wound', MW, WW, 24, 33],
    ['equiM', MW + 6 * WW, 0, 24, 37],
  ];
  console.log(`=== gdrop: linear well ramp slope=${SLOPE} wp=${+arg('wp', 8)}, ` +
    `em=${+arg('em', 0)}&1, ${T}t — universal free fall = all three fall together ===`);
  for (const em of [+arg('em', 0), 1]) {
    initM26(q, DIM, DIM, DIM);
    q._moore26_momentum_set(255);
    q._moore26_welltune_set(104, 0);      /* leak=0: painted ramp holds */
    q._moore26_wellpush_set(+arg('wp', 8));
    q._moore26_energy_mass_set(em);
    q._moore26_skeleton_shift_set(+arg('skel', 0));
    { const p = q._moore26_state_pointer(), u16 = U16();
      for (let z = 0; z < DIM; z++) for (let y = 0; y < DIM; y++)
        for (let x = 0; x < DIM; x++)
          u16[(p + didx(x, y, z) * nb + OFF.well) >> 1] = SLOPE * x; }
    for (const [, m, w, x, y] of PARTS) {
      if (+arg('lump', 0)) lump(x, y, 32, m, w, +arg('lump', 1));
      else {
        q._moore26_mass_set(x, y, 32, m);
        if (w) for (let e = 3; e < 6; e++) {
          q._moore26_winding_set(x, y, 32, 2 * e, w);
          q._moore26_winding_set(x, y, 32, 2 * e + 1, w);
        }
      }
    }
    console.log(`  --- em=${em} ---`);
    for (let t = 1; t <= T; t++) {
      q._moore26_tick();
      if (t % EPOCH === 0 || t === 1) {
        const p = q._moore26_state_pointer(), u16 = U16();
        let line = `  t=${String(t).padStart(3)}`;
        for (const [tag, , , x0, y0] of PARTS) {
          /* mass-weighted centroid along the ramp: a pure-x gradient
           * projects onto 8 of 13 pair axes, so the knot sprays in a
           * fan — the centroid along ∇w is the Galileo observable */
          let tm = 0, sx = 0;
          for (let dy = -3; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++)
            for (let x = 2; x < DIM - 2; x++) {
              const mm = u16[(p + didx(x, y0 + dy, 32 + dz) * nb + OFF.mass) >> 1];
              if (mm > 0) { tm += mm; sx += mm * x; }
            }
          line += `  ${tag}:cx=${tm ? (sx / tm).toFixed(1) : '-'} m=${tm}`;
        }
        console.log(line);
      }
    }
  }
}

/* ---------- arm=defect ---------- */
function ledger(lo, hi) {
  const p = q._moore26_state_pointer(), u16 = U16(), u8 = U8();
  const L = { mass: 0, wind: 0, heat: 0, pknu: 0, mfly: 0, chg: 0 };
  for (let z = lo; z <= hi; z++) for (let y = lo; y <= hi; y++)
    for (let x = lo; x <= hi; x++) {
      const b = p + didx(x, y, z) * nb;
      L.mass += u16[(b + OFF.mass) >> 1];
      L.heat += u16[(b + OFF.heat) >> 1];
      L.chg += Math.abs(s16(u16[(b + OFF.charge) >> 1]));
      for (let c = 0; c < 26; c++) {
        L.wind += u16[(b + OFF.winding + 2 * c) >> 1];
        L.mfly += u16[(b + OFF.massFlight + 2 * c) >> 1];
        L.pknu += u8[b + OFF.packet + c] * u8[b + OFF.packetNu + c];
      }
    }
  L.exp = [0, 1, 2, 3].map(i => Number(q._moore26_export_get(i)));
  return L;
}
/* sustained pair-3 drive on every massive cell; returns drift/tick */
function driveWeigh(A, ticks, lo, hi) {
  const c0 = centroidAll(lo, hi);
  for (let t = 0; t < ticks; t++) {
    const p = q._moore26_state_pointer(), u16 = U16();
    for (let z = lo; z <= hi; z++) for (let y = lo; y <= hi; y++)
      for (let x = lo; x <= hi; x++)
        if (u16[(p + didx(x, y, z) * nb + OFF.mass) >> 1] >= 100)
          q._moore26_momentum_at_set(x, y, z, 3, A);
    q._moore26_tick();
  }
  const c1 = centroidAll(lo, hi);
  return c1 && c0 ? { v: (c1.cx - c0.cx) / ticks, c: c1 } : { v: 0, c: c1 };
}
/* zero the winding register on every cell that carries it */
function dewind(lo, hi) {
  const p = q._moore26_state_pointer(), u16 = U16();
  for (let z = lo; z <= hi; z++) for (let y = lo; y <= hi; y++)
    for (let x = lo; x <= hi; x++) {
      const b = p + didx(x, y, z) * nb;
      for (let c = 0; c < 26; c++)
        if (u16[(b + OFF.winding + 2 * c) >> 1])
          q._moore26_winding_set(x, y, z, c, 0);
    }
}

function armDefect() {
  DIM = 64;
  const C = DIM >> 1, LO = 2, HI = DIM - 3, CUT = +arg('cut', 150),
        T = +arg('n', 350), A = +arg('drive', 256);
  initM26(q, DIM, DIM, DIM);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(1);
  q._moore26_recoil_law_set(+arg('recoil', 4));   /* --recoil=0 shows
    the books without funded trail paving (1:1 mass->winding per hop) */
  q._moore26_energy_mass_set(+arg('em', 0));
  q._moore26_skeleton_shift_set(+arg('skel', 0));
  /* two R=3 wound lumps (thrust-probe recipe) 24 apart on x, beam
   * vice squeezes them together — binding energy releases DURING the
   * crush, so the reference ledger is the pristine t=0 state. */
  lump(C - 12, C, C, MW, WW);
  lump(C + 12, C, C, MW, WW);
  const Lpre = ledger(LO, HI);
  console.log(`=== defect: merge 2x R3 wound lumps on 64^3, vice cut@${CUT}, ${T}t ===`);
  let Lcut = null;
  for (let t = 1; t <= T; t++) {
    if (t <= CUT) {
      const pp = q._moore26_state_pointer(), uu = U16();
      for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
        for (let x = LO; x <= HI; x++)
          if (uu[(pp + didx(x, y, z) * nb + OFF.mass) >> 1] >= 100)
            q._moore26_momentum_at_set(x, y, z, 4, x < C ? 4000 : -4000);
    }
    q._moore26_tick();
    if (t === CUT) Lcut = ledger(LO, HI);
  }
  const L1 = ledger(LO, HI);
  /* two windows: formation (pre->cut, vice pumps energy in — dirty)
   * and free radiation (cut->end, no input — the clean MIT/NIST
   * window: release = bound lost net of intact escape = emitted). */
  for (const [tag, A0, A1] of [['formation', Lpre, Lcut], ['free-rad', Lcut, L1]]) {
    const dE = A1.exp.map((e, i) => e - A0.exp[i]);
    const dM = (A1.mass + A1.mfly) - (A0.mass + A0.mfly), dW = A1.wind - A0.wind;
    const dH = A1.heat - A0.heat, dP = A1.pknu - A0.pknu;
    const release = -(dM + dW) - dE[1];
    const emitted = dP + dE[0] + dH + dE[2];
    console.log(`  ${tag}: Δbound=${dM + dW} (M ${dM}, W ${dW}) Δheat=${dH} Δpknu=${dP} ` +
      `Δexp=[${dE}] |chg|=${A0.chg}->${A1.chg}`);
    console.log(`      release=${release} emitted=${emitted} resid=${release - emitted}`);
  }
  /* grown-remnant radial profile — the Ji arm on a real bound object
   * (crush-minted charge included), not an authored lump. BFS from the
   * densest cell over the bound component so shed fragments in flight
   * don't inflate the radii. */
  {
    const p = q._moore26_state_pointer(), u16 = U16();
    const live = (x, y, z) => {
      const b = p + didx(x, y, z) * nb;
      let w = 0; for (let c = 0; c < 26; c++) w += u16[(b + OFF.winding + 2 * c) >> 1];
      return u16[(b + OFF.mass) >> 1] >= 40 || w >= 40;
    };
    let seed = -1, smax = 0;
    for (let z = LO; z <= HI; z++) for (let y = LO; y <= HI; y++)
      for (let x = LO; x <= HI; x++) {
        const b = p + didx(x, y, z) * nb;
        const m = u16[(b + OFF.mass) >> 1];
        if (m > smax) { smax = m; seed = didx(x, y, z); }
      }
    const comp = new Set(), stack = [seed];
    while (stack.length) {
      const i = stack.pop();
      if (comp.has(i)) continue;
      const x = i % DIM, y = (i / DIM | 0) % DIM, z = i / (DIM * DIM) | 0;
      if (x < LO || x > HI || y < LO || y > HI || z < LO || z > HI || !live(x, y, z)) continue;
      comp.add(i);
      for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) stack.push(i + dx + dy * DIM + dz * DIM * DIM);
    }
    let tm = 0, cx = 0, cy = 0, cz = 0;
    for (const i of comp) {
      const m = u16[(p + i * nb + OFF.mass) >> 1];
      const x = i % DIM, y = (i / DIM | 0) % DIM, z = i / (DIM * DIM) | 0;
      tm += m; cx += m * x; cy += m * y; cz += m * z;
    }
    if (tm) {
      cx /= tm; cy /= tm; cz /= tm;
      const r = { mass: [], wind: [], chg: [], bank: [] };
      for (const i of comp) {
        const b = p + i * nb;
        const x = i % DIM, y = (i / DIM | 0) % DIM, z = i / (DIM * DIM) | 0;
        const rr = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2;
        const m = u16[(b + OFF.mass) >> 1];
        let w = 0; for (let c = 0; c < 26; c++) w += u16[(b + OFF.winding + 2 * c) >> 1];
        const ch = Math.abs(s16(u16[(b + OFF.charge) >> 1]));
        const bk = u16[(b + OFF.strainBank) >> 1];
        if (m >= 40) r.mass.push([m, rr]);
        if (w >= 40) r.wind.push([w, rr]);
        if (ch >= 4) r.chg.push([ch, rr]);
        if (bk >= 4) r.bank.push([bk, rr]);
      }
      const rms = a => { let s = 0, n = 0; for (const [w, rr] of a) { s += w * rr; n += w; }
        return n ? Math.sqrt(s / n).toFixed(2) : '-'; };
      console.log(`  remnant radii (component=${comp.size} cells): r_mass=${rms(r.mass)} ` +
        `r_wind=${rms(r.wind)} r_chg=${rms(r.chg)} r_bank=${rms(r.bank)}  (JLab: scaffolding<charge?)`);
    }
  }
  /* remnant weigh A/B — save/restore the merged state: identical
   * starting condition, winding on vs zeroed. If the de-wound remnant
   * can't hold together, winding is load-bearing structure, not
   * inert ballast. */
  const wsum = L1.wind;
  q._moore26_save();
  const r1 = driveWeigh(A, +arg('weighn', 80), LO, HI);
  q._moore26_restore();
  dewind(LO, HI);
  const r2 = driveWeigh(A, +arg('weighn', 80), LO, HI);
  const m1 = r1.c ? r1.c.m : 0, m2 = r2.c ? r2.c.m : 0;
  console.log(`  remnant: cells=${r1.c ? r1.c.cells : 0} M=${m1} W=${wsum} (W/M=${m1 ? (wsum / m1).toFixed(1) : '?'})`);
  console.log(`  weigh A/B: v_wound=${r1.v.toFixed(3)} (M1=${m1}) ` +
    `v_dewound=${r2.v.toFixed(3)} (M2=${m2}${m2 ? '' : ' — evaporated: winding load-bearing'})`);
}

/* ---------- arm=radial ---------- */
function armRadial() {
  DIM = N;
  const T = +arg('n', 500);
  initM26(q, N, N, N);
  q._moore26_vac_rate_set(0);
  q._moore26_momentum_set(255);
  q._moore26_mode_ledger_set(1);
  q._moore26_openbox_set(1);
  q._moore26_charge_flow_set(8);   /* charge diffuses odd->odd on
    committed conduits — without this r_chg just echoes authoring */
  /* CONTROL: an authored lump never evolves — seeded charge stays
   * where painted even with qChargeFlow. The real Ji measurement is
   * the grown-remnant profile in --arm=defect; this arm is the null
   * baseline showing authored registers don't redistribute. */
  lump(16, 16, 16, M0, WW);
  for (const [x, y] of [[16, 18], [16, 19], [17, 18]])
    q._moore26_charge_set(x, y, 16, 300);
  console.log(`=== radial(control): R3 authored lump, qChargeFlow=8, ${T}t ===`);
  for (let t = 1; t <= T; t++) {
    q._moore26_tick();
    if (t === 1 || t === 10 || t === 50 || t === 200 || t === T) {
      const p = q._moore26_state_pointer(), u16 = U16();
      let tm = 0, cx = 0, cy = 0, cz = 0;
      const r = { mass: [], wind: [], chg: [], bank: [] };
      for (let z = 8; z <= 24; z++) for (let y = 8; y <= 24; y++)
        for (let x = 8; x <= 24; x++) {
          const m = u16[(p + didx(x, y, z) * nb + OFF.mass) >> 1];
          if (m >= 200) { tm += m; cx += m * x; cy += m * y; cz += m * z; }
        }
      if (!tm) { console.log(`  t=${t} knot gone`); break; }
      cx /= tm; cy /= tm; cz /= tm;
      for (let z = 8; z <= 24; z++) for (let y = 8; y <= 24; y++)
        for (let x = 8; x <= 24; x++) {
          const b = p + didx(x, y, z) * nb;
          const rr = (x - cx) * (x - cx) + (y - cy) * (y - cy) + (z - cz) * (z - cz);
          const m = u16[(b + OFF.mass) >> 1];
          let w = 0; for (let c = 0; c < 26; c++) w += u16[(b + OFF.winding + 2 * c) >> 1];
          const ch = Math.abs(s16(u16[(b + OFF.charge) >> 1]));
          const bk = u16[(b + OFF.strainBank) >> 1];
          if (m >= 40) r.mass.push([m, rr]);
          if (w >= 40) r.wind.push([w, rr]);
          if (ch >= 4)  r.chg.push([ch, rr]);
          if (bk >= 4)  r.bank.push([bk, rr]);
        }
      const rms = arr => { let s = 0, n = 0; for (const [w, rr] of arr) { s += w * rr; n += w; }
        return n ? Math.sqrt(s / n).toFixed(2) : '-'; };
      console.log(`  t=${String(t).padStart(3)} r_mass=${rms(r.mass)} r_wind=${rms(r.wind)} ` +
        `r_chg=${rms(r.chg)} r_bank=${rms(r.bank)}  (JLab: scaffolding<charge?)`);
    }
  }
}

console.log(`=== mass-audit: m_inert vs E_rest + MIT/NIST defect + Ji radial ===`);
for (const a of arg('arm', 'weigh').split(','))
  ({ weigh: armWeigh, falsify: armFalsify, defect: armDefect, radial: armRadial, carrier: armCarrier, ball: armBall, collide: armCollide, coulomb: armCoulomb, rad: armRad, gdrop: armGdrop })[a]();
