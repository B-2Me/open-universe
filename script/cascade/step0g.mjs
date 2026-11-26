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
const e=[];
for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
const a=e[0];
m._moore26_phase_gate_set(64);
for(let t=0;t<3;t++)m._moore26_tick();
// state at endpoint A
let incipSum=0,incips=[];
for(let c=0;c<26;c++){const v=m._moore26_incipient_get(...a,c);incips.push(v);incipSum+=v;}
console.log(`A=${a} phase=${ph(...a)} mass=${m._moore26_mass_get(...a)} incip[0..25]=${incips} sum=${incipSum}`);
console.log(`winding6=${m._moore26_winding_get(...a,6)} winding7=${m._moore26_winding_get(...a,7)}`);
console.log(`charge=${m._moore26_charge_get?m._moore26_charge_get(...a):'n/a'} geo_gap=${m._moore26_geo_gap?m._moore26_geo_gap(...a):'n/a'}`);
// single probe ch8 at (7,9,16) — check packet survives transit
m._moore26_packet_set(7,9,16,8,1); m._moore26_packet_nu_set(7,9,16,8,60);
console.log(`pre-tick packet at source: ${m._moore26_packet_get?m._moore26_packet_get(7,9,16,8):'n/a'}`);
m._moore26_tick();
console.log(`post-tick: packet@A ch8=${m._moore26_packet_get?m._moore26_packet_get(...a,8):'n/a'} incip@A ch8=${m._moore26_incipient_get(...a,8)}`);
console.log(`post incips: ${[...Array(26)].map((_,c)=>m._moore26_incipient_get(...a,c))}`);
// remnant cell (10,10,16) retest — proven arable
m._moore26_packet_set(9,9,16,6,1); m._moore26_packet_nu_set(9,9,16,6,60);
m._moore26_tick();
console.log(`remnant c2 incip ch6=${m._moore26_incipient_get(10,10,16,6)}`);
