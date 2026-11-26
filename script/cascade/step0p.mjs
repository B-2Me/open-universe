import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
const V={6:[1,1,0],7:[-1,-1,0],8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
m._moore26_tick();
for(let t=0;t<3;t++)m._moore26_tick();
const det=cells[2]; // (10,10,16) remnant
const inc=()=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...det,c);return s;};
const ph=()=>m._moore26_phase_get(...det)&511;
// sustained m=6 probes per tick at det, natural catch — count ticks with inc>0
const pr=[];
for(const c of [8,10,12,14,16,17]){
  const v=V[c]; pr.push([det[0]-v[0],det[1]-v[1],det[2]-v[2],+c]);
}
m._moore26_phase_gate_set(64);
let armT=0, pers=[];
for(let t=0;t<96;t++){
  pr.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
  m._moore26_tick();
  const i=inc(); if(i>0)armT++;
  if(t<12)pers.push(i);
}
console.log(`det=${det} ph=${ph()} | ticks with inc>0: ${armT}/96 | first 12 inc sums: ${pers}`);
// single-channel contrast
let arm1=0;
for(let t=0;t<64;t++){
  m._moore26_packet_set(9,9,16,6,1); m._moore26_packet_nu_set(9,9,16,6,16);
  m._moore26_tick(); if(inc()>0)arm1++;
}
console.log(`single ch6: ${arm1}/64`);
