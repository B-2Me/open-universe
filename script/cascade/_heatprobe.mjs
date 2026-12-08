/* _heatprobe — dump heat + flux profile along the wire under embath.
 * Cold-wall version: walls (0,i1,i2,63) get NO heat seed — they must
 * not kick themselves mid-tick (softens the Dirichlet clamp). */
import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const q = await loadM26();
const OFF = nodeOff(q);
const N = 64, DZ = 8, ZW = 4;
const idx = (x,y,z) => x + y*N + z*N*N, nb = q._moore26_node_size();
const I16 = () => new Int16Array(q.wasmMemory.buffer);
const L = +arg('L', 8), TICKS = +arg('ticks', 1500), EMBATH = +arg('embath', 200), BHEAT = +arg('heat', 40000);
const I1 = 24, i2 = I1 + L;
const cells = []; for (let k = 0; k < 64; k++) cells.push([k, k, ZW]);
const walls = new Set([0, I1, i2, 63]);
initM26(q, 64, 64, DZ);
q._moore26_vac_pol_set(3); q._moore26_field_react_set(0); q._moore26_wave_press_set(0);
for (let k = 0; k < 64; k++) {
  const c = cells[k];
  q._moore26_winding_set(...c,6,64); q._moore26_winding_set(...c,7,64);
  if (!walls.has(k)) q._moore26_heat_set(...c,BHEAT);
}
q._moore26_embath_set(EMBATH);
for (let t = 1; t <= TICKS; t++) {
  const sp = q._moore26_state_pointer(), i16 = I16();
  for (const k of walls) {
    const b = sp + idx(...cells[k])*nb;
    for (let a = 0; a < 3; a++) { i16[(b+OFF.flux+2*a)>>1]=0; i16[(b+OFF.fluxV+2*a)>>1]=0; }
  }
  q._moore26_tick();
}
const sp = q._moore26_state_pointer(), i16 = I16(), u16 = new Uint16Array(q.wasmMemory.buffer);
let out = ' k: heat   f2(1e6) | ';
for (let k = 0; k < 64; k++) {
  const b = sp + idx(...cells[k])*nb;
  const h = u16[(b+OFF.heat)>>1];
  let f2 = 0; for (let a=0;a<3;a++){const v=i16[(b+OFF.flux+2*a)>>1];f2+=v*v;}
  out += `${k}:${walls.has(k)?'W':''}${h} ${(f2/1e6).toFixed(1)}  `;
  if (k%8===7) out += '\n                | ';
}
console.log(out);
