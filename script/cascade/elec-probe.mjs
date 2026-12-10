import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q);
const nb = q._moore26_node_size(), DIM = 64;
initM26(q, DIM, DIM, DIM);
q._moore26_momentum_set(255);
q._moore26_elec_tune_set(32,32,14);
const QA = process.argv[2]===undefined?64:+process.argv[2], QB = process.argv[3]===undefined?64:+process.argv[3];
const SETTLE = +process.argv[4] || 80, EP = +process.argv[5] || 4;
q._moore26_charge_set(25,32,32,QA); q._moore26_mass_set(25,32,32,256);
if (QB) { q._moore26_charge_set(39,32,32,QB); q._moore26_mass_set(39,32,32,256); }
const didx=(x,y,z)=>(z*DIM+y)*DIM+x;
const u16 = () => new Uint16Array(q.wasmMemory.buffer);
const i16 = () => new Int16Array(q.wasmMemory.buffer);
const census = () => {
  const sp = q._moore26_state_pointer(), u = u16(), i = i16();
  const out = [];
  for (let z=0;z<DIM;z++) for (let y=0;y<DIM;y++) for (let x=0;x<DIM;x++) {
    const b=sp+didx(x,y,z)*nb, mm=u[(b+OFF.mass)>>1];
    if (mm>=100) {
      const ch=i[(b+OFF.charge)>>1];
      const ptot=[...new Int32Array(q.wasmMemory.buffer,b+OFF.momentum,13)].reduce((a,v)=>a+Math.abs(v),0);
      out.push(`(${x},${y},${z}) m${mm} q${ch} |p|${ptot} elec${i[(b+OFF.elec)>>1]}`);
    }
  }
  return out;
};
for (let t=1;t<=SETTLE;t++) q._moore26_tick();
q._moore26_elecpush_set(EP);
console.log(`settled ${SETTLE}t: elec@A=${q._moore26_elec_get(25,32,32)} elec@B=${q._moore26_elec_get(39,32,32)} elec@mid=${q._moore26_elec_get(32,32,32)}`);
console.log(`  axis field along x from A: ${[1,2,4,8,13].map(r=>q._moore26_elec_get(25+r,32,32)).join(',')}`);
for (let t=1;t<=80;t++) {
  q._moore26_tick();
  if (t===1||t===5||t%10===0) {
    const c=census();
    console.log(`t=${t} cells=${c.length}: ${c.slice(0,6).join(' | ')}`);
  }
}
