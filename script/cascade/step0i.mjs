import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
m._moore26_clear(); m._moore26_breakkick_set(4);
for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
m._moore26_tick();
const e=[];
for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
const a=e[0];
m._moore26_phase_gate_set(200); // wide open
for(let t=0;t<3;t++)m._moore26_tick();
const incsum=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
// 64 ticks of probes at endpoint, count ticks with incip>0 + track packet location
let armTicks=0,fly=0;
for(let t=0;t<64;t++){
  m._moore26_packet_set(7,9,16,8,1); m._moore26_packet_nu_set(7,9,16,8,16);
  m._moore26_tick();
  if(incsum(a)>0)armTicks++;
  let p=0;for(let c=6;c<18;c++)p+=m._moore26_packet_get(...a,c);
  fly+=p;
}
console.log(`endpoint: armTicks=${armTicks}/64  packetRegSum(total over run)=${fly}`);
// same for remnant cell for contrast
m._moore26_clear(); m._moore26_breakkick_set(4);
for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
m._moore26_tick();
for(let t=0;t<3;t++)m._moore26_tick();
let arm2=0;
for(let t=0;t<64;t++){
  m._moore26_packet_set(9,9,16,6,1); m._moore26_packet_nu_set(9,9,16,6,16);
  m._moore26_tick();
  if(incsum([10,10,16])>0)arm2++;
}
console.log(`remnant c2: armTicks=${arm2}/64`);
