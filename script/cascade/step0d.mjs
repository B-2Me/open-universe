import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<15;s++){
    const p=[8+s,8+s,16];
    m._moore26_winding_set(...p,6,255); m._moore26_winding_set(...p,7,255);
    cells.push(p);
  }
  m._moore26_tick();
  const ends=[];
  for(let s=-2;s<=17;s++){const p=[8+s,8+s,16]; if(inb(...p)&&m._moore26_mass_get(...p)>0)ends.push(p);}
  return {cells,ends};
}
// arm test at remnant cell (10,10,16): probe on ch6 at (9,9,16)
// repeat probe N=32 ticks (persistent injection each tick, count attempts)
{
  const {cells,ends}=frac();
  m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
  const det=cells[2]; // (10,10,16)
  let arms=0;
  for(let t=0;t<64;t++){
    m._moore26_packet_set(9,9,16,6,1);
    m._moore26_packet_nu_set(9,9,16,6,16);
    m._moore26_tick();
    if(m._moore26_incipient_get(...det,6)>0)arms++;
  }
  console.log(`remnant c2 ${det}: armed ${arms}/64 ticks, phase=${ph(...det)}`);
}
// endpoint arm test: probe on ch7 at (9,9,16) -> (8,8,16) ch7
{
  const {cells,ends}=frac();
  m._moore26_phase_gate_set(64);
  const e=ends[0];
  let arms=0;
  for(let t=0;t<64;t++){
    m._moore26_packet_set(9,9,16,7,1);
    m._moore26_packet_nu_set(9,9,16,7,16);
    m._moore26_tick();
    if(m._moore26_incipient_get(...e,7)>0)arms++;
  }
  console.log(`endpoint ${e}: armed ${arms}/64, phase=${ph(...e)} mass=${m._moore26_mass_get(...e)}`);
}
// and does the remnant cell phase track endpoint phase under seeding?
{
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<15;s++){
    const p=[8+s,8+s,16];
    m._moore26_winding_set(...p,6,255); m._moore26_winding_set(...p,7,255);
    m._moore26_phase_set(...p,200);
    cells.push(p);
  }
  m._moore26_tick();
  for(let t=0;t<10;t++)m._moore26_tick();
  const ends=[];
  for(let s=-2;s<=17;s++){const p=[8+s,8+s,16]; if(inb(...p)&&m._moore26_mass_get(...p)>0)ends.push(p);}
  console.log(`seeded 200 +10t: ends=${ends.map(e=>ph(...e))} remnant=${cells.slice(0,15).map(p=>ph(...p)).join(',')}`);
}
