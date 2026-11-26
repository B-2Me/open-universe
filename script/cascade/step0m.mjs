import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
m._moore26_clear(); m._moore26_breakkick_set(4);
for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
m._moore26_tick();
const e=[];
for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
const a=e[0];
m._moore26_phase_gate_set(64); m._moore26_catch_gate_set(1); // roll always passes
for(let t=0;t<3;t++)m._moore26_tick();
const inc=(x,y,z)=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(x,y,z,c);return s;};
for(let t=0;t<6;t++){
  m._moore26_packet_set(7,9,16,8,1); m._moore26_packet_nu_set(7,9,16,8,16);
  m._moore26_tick();
  console.log(`t${t}: inc@A=${inc(a)} mass=${m._moore26_mass_get(...a)}`);
}
// remnant for contrast, same catch=1
const inc2=()=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(10,10,16,c);return s;};
for(let t=0;t<4;t++){
  m._moore26_packet_set(9,9,16,6,1); m._moore26_packet_nu_set(9,9,16,6,16);
  m._moore26_tick();
  console.log(`remnant t${t}: inc=${inc2()}`);
}
