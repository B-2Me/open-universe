import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
const V={6:[1,1,0],7:[-1,-1,0],8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
function frac(){m._moore26_clear();m._moore26_breakkick_set(4);
  for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
  m._moore26_tick();
  const e=[];for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}return e;}
const inc=(x,y,z)=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(x,y,z,c);return s;};
const e=frac(); const a=e[0];
m._moore26_phase_gate_set(200); m._moore26_catch_gate_set(1);
for(let t=0;t<3;t++)m._moore26_tick();
for(const c in V){
  const v=V[c];
  const src=[a[0]-v[0],a[1]-v[1],a[2]-v[2]];
  if(!inb(...src)){console.log(`ch${c}: src oob`);continue;}
  m._moore26_packet_set(...src,+c,1); m._moore26_packet_nu_set(...src,+c,16);
  m._moore26_tick();
  console.log(`ch${c} src=${src}: inc@A=${inc(a)} pkt@A=${m._moore26_packet_get(...a,+c)}`);
}
