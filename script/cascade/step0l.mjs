import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
m._moore26_clear(); m._moore26_breakkick_set(4);
for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
m._moore26_tick();
const e=[];
for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
const a=e[0];
m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
for(let t=0;t<3;t++)m._moore26_tick();
const pkt=(x,y,z,c)=>m._moore26_packet_get?m._moore26_packet_get(x,y,z,c):-9;
const inc=(x,y,z)=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(x,y,z,c);return s;};
const sat=m._moore26_sat_get?(x,y,z)=>m._moore26_sat_get(x,y,z):()=>-9;
console.log(`A=${a} ph=${ph(...a)} mass=${m._moore26_mass_get(...a)} sat=${sat(...a)}`);
const src=[7,9,16];
console.log(`src=${src} sat=${sat(...src)} mass=${m._moore26_mass_get(...src)}`);
for(let t=0;t<8;t++){
  m._moore26_packet_set(...src,8,1); m._moore26_packet_nu_set(...src,8,16);
  m._moore26_tick();
  console.log(`t${t}: pkt@src8=${pkt(...src,8)} pkt@A8=${pkt(...a,8)} inc@src=${inc(...src)} inc@A=${inc(a)}`);
}
