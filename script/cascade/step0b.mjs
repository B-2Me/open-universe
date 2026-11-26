import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const mAt=(x,y,z)=>m._moore26_mass_get(x,y,z);
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
function frac(head,seedPh=null){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<15;s++){
    const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(p[0],p[1],p[2],6,255);
    m._moore26_winding_set(p[0],p[1],p[2],7,255);
    if(seedPh!==null)m._moore26_phase_set(p[0],p[1],p[2],seedPh);
    cells.push(p);
  }
  m._moore26_tick();
  const ends=[];
  for(let s=-2;s<=17;s++){
    const p=[head[0]+s,head[1]+s,head[2]];
    if(inb(...p)&&mAt(...p)>0)ends.push(p);
  }
  return {cells,ends};
}
console.log('=== even-head endpoint phase ===');
for(const seed of [null, 0, 128, 300, 511]){
  const {ends}=frac([8,8,16],seed);
  if(ends.length!==2){console.log(`seed=${seed}: no pair (${ends.length})`);continue;}
  const a=ph(...ends[0]),b=ph(...ends[1]);
  let d=(a-b)&255; if(d>128)d-=256;
  console.log(`seed=${seed}: phiA=${a} phiB=${b} dPhi=${d}`);
}
console.log('=== even-conduit poke ===');
{
  const {cells,ends}=frac([8,8,16],null);
  m._moore26_phase_sync_set(1);
  const a=ends[0],b=ends[1];
  m._moore26_phase_set(a[0],a[1],a[2],(ph(...a)+128)&511);
  let first=-1;
  for(let t=1;t<=20;t++){
    m._moore26_tick();
    if(first<0&&ph(...b)!==0)first=t;
  }
  console.log(`poke A+128 -> B at ${first<0?'never':first+'t'} (B=${ph(...b)}, A=${ph(...a)}, mid=${ph(...cells[7])})`);
}
console.log('=== probe arm at even endpoint ===');
{
  const {cells,ends}=frac([8,8,16],null);
  const e=ends[0];
  if(m._moore26_packet_set){
    m._moore26_packet_set(9,9,16,7,1);
    if(m._moore26_packet_nu_set)m._moore26_packet_nu_set(9,9,16,7,16);
    m._moore26_phase_gate_set(200);
    const before=m._moore26_incipient_get(e[0],e[1],e[2]);
    m._moore26_tick();
    console.log(`endpoint=${e} incip ${before} -> ${m._moore26_incipient_get(e[0],e[1],e[2])}`);
  } else console.log('no packet_set export');
}
