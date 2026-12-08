/* volcasimir — VOLUMETRIC thermal Casimir probe (pure JS, zero
 * rebuild). Tests the missing-L-law hypothesis: previous Casimir
 * runs (fluxcasimir3, membrane-casimir) rim-drove the bath THROUGH
 * leaky walls → radiation shadows, not mode counting. Here every
 * cell gets its own white-noise fluxV kick (volumetric bath) and
 * the walls are HARD Dirichlet (flux=fluxV=0 clamped every tick —
 * zero leakage, zero shadow), so both sides of a wall sit in the
 * same local temperature and the only difference across the wall
 * is which standing modes the boundary allows.
 *
 * Equipartition predictions (classical thermal Casimir / Lifshitz):
 *   - kinetic half (what qWavePress reads today, fluxV^2):
 *       K_in/K_out ~= 1 flat vs L — blind by equipartition.
 *   - spatial-strain half ((grad flux)^2 at a flux=0 wall, i.e.
 *     flux^2 one link off the wall):
 *       1D: S_in/S_out ~= (1-1/L)/(1-1/L_ext) ~= 1-1/L.
 *     1-wall control: S_in/S_out ~= 1 (no shadow possible).
 *
 * --sheet=0 (default): 64-link committed chain (ch6,7=64) along
 *   a=(1,1,0); walls i1,i2=i1+L plus endpoints 0,63 clamped →
 *   exterior segments are long reference cavities (L_ext >= 20).
 * --sheet=1: 31×31 committed sheet on basis a=(1,1,0), b=(1,-1,0)
 *   centered (32,32,ZW); every cell committed via ch6,7=64 →
 *   interior deg=4. Two wall LINES at m=±L/2 spanning all n,
 *   plus the m=±15 rims clamped → two strip exteriors of width
 *   15-L/2. Probes average S/K over transverse cells n∈[-6,6].
 *
 * qVacPol=3, wave_press/react OFF (raw register readout).
 *
 * Run: node script/cascade/volcasimir.mjs [--sheet=1]
 *   [--Ls=2,3,4,6,8,12,16] [--amp=200] [--settle=500]
 *   [--ticks=3500] [--i1=24] [--seed=1] [--walls=2] [--dimz=8]
 */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const DZ = +arg('dimz', 8), ZW = DZ >> 1, nb = q._moore26_node_size();
const idx = (x, y, z) => x + y * 64 + z * 64 * 64;
const I16 = () => new Int16Array(q.wasmMemory.buffer);
let rs0 = (+arg('seed', 1)) >>> 0 || 1;

const SHEET = +arg('sheet', 0);
const AMP = +arg('amp', 200), SETTLE = +arg('settle', 500), TICKS = +arg('ticks', 3500);
const EMBATH = +arg('embath', 0), BATHHEAT = +arg('heat', 20000);
const ISOTHERM = +arg('isotherm', 1);   /* 0: heat seeded once,
   * never re-pinned — tests the self-sustaining fluxV-Langevin
   * thermostat (no JS reservoir crutch) */
const I1 = +arg('i1', 24), NWALLS = +arg('walls', 2), VS = +arg('vs', 3);
const LS = arg('Ls', '2,3,4,6,8,12,16').split(',').map(Number);

/* cell list + wall/probe index sets, built per L */
function build(L) {
  const cells = [], walls = new Set(), probes = [];
  if (!SHEET) {
    const i2 = I1 + L;
    for (let k = 0; k < 64; k++) cells.push([k, k, ZW]);
    for (const k of [0, I1, 63]) walls.add(k);
    if (NWALLS >= 2) walls.add(i2);
    probes.push({ tag: 'i1', out: [I1 - 1], inn: [I1 + 1], Lext: I1 });
    if (NWALLS >= 2)
      probes.push({ tag: 'i2', out: [i2 + 1], inn: [i2 - 1], Lext: 63 - i2 });
  } else {
    const m1 = -(L >> 1), m2 = L - (L >> 1);   /* symmetric: m2-m1=L */
    const at = new Map();
    for (let m = -15; m <= 15; m++) for (let n = -15; n <= 15; n++) {
      at.set(m + ',' + n, cells.length);
      cells.push([32 + m + n, 32 + m - n, ZW]);
    }
    for (let m = -15; m <= 15; m++) for (let n = -15; n <= 15; n++)
      if (Math.abs(m) === 15 || m === m1 || (NWALLS >= 2 && m === m2))
        walls.add(at.get(m + ',' + n));
    const band = m => { const s = []; for (let n = -6; n <= 6; n++) s.push(at.get(m + ',' + n)); return s; };
    probes.push({ tag: 'm1', out: band(m1 - 1), inn: band(m1 + 1), Lext: 15 + m1 });
    if (NWALLS >= 2)
      probes.push({ tag: 'm2', out: band(m2 + 1), inn: band(m2 - 1), Lext: 15 - m2 });
  }
  return { cells, walls, probes };
}

const reg3 = (i16, b, off) => {
  let s = 0;
  for (let a = 0; a < 3; a++) { const v = i16[(b + off + 2 * a) >> 1]; s += v * v; }
  return s;
};

function run(L) {
  const { cells, walls, probes } = build(L);
  initM26(q, 64, 64, DZ);
  q._moore26_vac_rate_set(0);   /* heat>floor would boil packets
    * that ride the winding THROUGH the clamped walls */
  q._moore26_vac_pol_set(VS);
  q._moore26_field_react_set(0);
  q._moore26_wave_press_set(0);
  for (let k = 0; k < cells.length; k++) {
    const c = cells[k];
    q._moore26_winding_set(...c, 6, 64); q._moore26_winding_set(...c, 7, 64);
    /* native bath: heat-gated kicks in-engine (|k|>>7 funded,
     * |f|>>6 pays back). Walls stay COLD — a hot wall would kick
     * itself mid-tick and leak through the Dirichlet clamp */
    if (EMBATH && !walls.has(k)) q._moore26_heat_set(...c, BATHHEAT);
  }
  if (EMBATH && q._moore26_embath_set) q._moore26_embath_set(EMBATH);
  let rs = rs0;
  const rnd = () => { rs ^= rs << 13; rs ^= rs >>> 17; rs ^= rs << 5; return (rs >>> 0) / 4294967296; };
  let n = 0, maxF = 0;
  const acc = probes.map(() => ({ so: 0, si: 0, ko: 0, ki: 0, ho: 0, hi: 0 }));
  for (let t = 1; t <= TICKS; t++) {
    /* volumetric bath: independent white kick to fluxV[0..2] on
     * every non-wall cell — the SAME bath in and out. --embath>0
     * replaces the JS kicks with the in-engine thermostat
     * (heat-gated, funded); walls still clamped either way. */
    const sp = q._moore26_state_pointer(), i16 = I16();
    for (let k = 0; k < cells.length; k++) {
      const b = sp + idx(...cells[k]) * nb;
      if (walls.has(k)) {   /* hard Dirichlet clamp */
        for (let a = 0; a < 3; a++) {
          i16[(b + OFF.flux + 2 * a) >> 1] = 0;
          i16[(b + OFF.fluxV + 2 * a) >> 1] = 0;
        }
        continue;
      }
      if (EMBATH) {
        if (ISOTHERM) {   /* isothermal reservoir: re-pin heat so
          * the native kicks all run at the same local T */
          const u16 = new Uint16Array(q.wasmMemory.buffer);
          u16[(b + OFF.heat) >> 1] = BATHHEAT;
        }
        continue;
      }
      for (let a = 0; a < 3; a++) {
        const o = (b + OFF.fluxV + 2 * a) >> 1;
        const v = i16[o] + Math.round(AMP * (2 * rnd() - 1));
        i16[o] = v > 32767 ? 32767 : v < -32768 ? -32768 : v;
      }
    }
    q._moore26_tick();
    if (t <= SETTLE) continue;
    const p2 = q._moore26_state_pointer(), j16 = I16();
    const u16 = new Uint16Array(q.wasmMemory.buffer);
    probes.forEach((pr, i) => {
      for (const k of pr.out) { const b = p2 + idx(...cells[k]) * nb;
        acc[i].so += reg3(j16, b, OFF.flux); acc[i].ko += reg3(j16, b, OFF.fluxV);
        acc[i].ho += u16[(b + OFF.heat) >> 1]; }
      for (const k of pr.inn) { const b = p2 + idx(...cells[k]) * nb;
        acc[i].si += reg3(j16, b, OFF.flux); acc[i].ki += reg3(j16, b, OFF.fluxV);
        acc[i].hi += u16[(b + OFF.heat) >> 1]; }
    });
    for (let k = 0; k < cells.length; k++) {
      const b = p2 + idx(...cells[k]) * nb;
      for (let a = 0; a < 3; a++) {
        const f = Math.abs(j16[(b + OFF.flux + 2 * a) >> 1]);
        if (f > maxF) maxF = f;
      }
    }
    n++;
  }
  const line = acc.map((a, i) => {
    const pr = probes[i], no = pr.out.length, ni = pr.inn.length;
    const So = a.so / (n * no), Si = a.si / (n * ni), Ko = a.ko / (n * no), Ki = a.ki / (n * ni);
    const Ho = a.ho / (n * no), Hi = a.hi / (n * ni);
    const pred = ((1 - 1 / L) / (1 - 1 / pr.Lext)).toFixed(3);
    /* embath scales kick^2 ~ heat -> local EM temperature T ~ h:
     * S/h is the T-normalized strain; its in/out ratio is the
     * mode-counting law at LOCAL reservoir temperature */
    const tnorm = EMBATH ? ` Tn(S/h)=${((Si / Hi) / (So / Ho)).toFixed(3)} h_in/out=${(Hi / Ho).toFixed(3)}` : '';
    return ` ${pr.tag}[Lext=${pr.Lext},n=${no}/${ni}] S_out=${So.toFixed(0)} S_in=${Si.toFixed(0)} ` +
      `S_in/out=${(Si / So).toFixed(3)}(pred ${pred}) K_in/out=${(Ki / Ko).toFixed(3)}${tnorm}`;
  }).join('\n   ');
  console.log(`  L=${String(L).padStart(2)} walls=${NWALLS} sheet=${SHEET}\n  ${line}\n` +
    `    max|flux|=${maxF}${maxF > 30000 ? '  **CLAMPED**' : ''}`);
}
console.log(`=== volcasimir: volumetric white bath + hard Dirichlet walls ===`);
console.log(`    ${SHEET ? 'sheet=31x31 deg4' : 'wire=64 links'} a=(1,1,0) z=${ZW} (${DZ} deep), ` +
  `i1=${I1}, amp=${AMP}, vs=${VS}, ${TICKS}t (avg after ${SETTLE})`);
for (const L of LS) run(L);
