import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<15;s++){
  const p=[8+s,8+s,16];
  m._moore26_winding_set(...p,6,255); m._moore26_winding_set(...p,7,255);
  cells.push(p);
}
m._moore26_tick();
// find endpoints
const ends=[];
for(let s=-2;s<=17;s++){const p=[8+s,8+s,16]; if(inb(...p)&&m._moore26_mass_get(...p)>0)ends.push(p);}
console.log('endpoints:',ends.map(e=>`${e} ph=${ph(...e)}`));
// remnant cells near each end: cells[1..3] and cells[11..13]
console.log('remnant phases:',cells.map((p,i)=>`c${i}:${ph(...p)}w${m._moore26_winding_get(...p,6)}`).join(' '));
// probe arm test: packet on ch6 at (9,9,16)->arrives cells[2]=(10,10,16)
m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
m._moore26_packet_set(9,9,16,6,1);
if(m._moore26_packet_nu_set)m._moore26_packet_nu_set(9,9,16,6,16);
const det=cells[2];
m._moore26_tick();
console.log(`probe->remnant c2 ${det}: incip=${m._moore26_incipient_get(...det)} phase=${ph(...det)}`);
// also test the endpoint-adjacent remnant cell on the far side
const det2=cells[12];
m._moore26_packet_set(det2[0]-1,det2[1]-1,det2[2],6,1);
if(m._moore26_packet_nu_set)m._moore26_packet_nu_set(det2[0]-1,det2[1]-1,det2[2],6,16);
m._moore26_tick();
console.log(`probe->remnant c12 ${det2}: incip=${m._moore26_incipient_get(...det2)} phase=${ph(...det2)}`);
