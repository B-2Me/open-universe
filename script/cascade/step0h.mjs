import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
  m._moore26_tick();
  const e=[];
  for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return e;
}
// probe at endpoint on a NON-conduit channel, sweep nu (op) across the gate
const e=frac();
const a=e[0];
m._moore26_phase_gate_set(64);
for(let t=0;t<3;t++)m._moore26_tick();
console.log(`A phase=${ph(...a)} mass=${m._moore26_mass_get(...a)}`);
// read events counter if exported
const ev=n=>m._moore26_event_get?m._moore26_event_get(n):-1;
for(const nu of [16,60,200]){
  const m0=m._moore26_mass_get(...a), e5=ev(5);
  for(let t=0;t<32;t++){
    m._moore26_packet_set(7,9,16,8,1); m._moore26_packet_nu_set(7,9,16,8,nu);
    m._moore26_tick();
  }
  const m1=m._moore26_mass_get(...a);
  let inc=0;for(let c=0;c<26;c++)inc+=m._moore26_incipient_get(...a,c);
  console.log(`nu=${nu}: dmass=${m1-m0} incipSum=${inc} ev5(arms)=${ev(5)-e5>0?'+'+(ev(5)-e5):ev(5)-e5} phase=${ph(...a)}`);
}
