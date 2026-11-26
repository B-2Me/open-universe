import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const V={6:[1,1,0],7:[-1,-1,0],8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
m._moore26_tick();
for(let t=0;t<3;t++)m._moore26_tick();
const det=cells[1];
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const pk=p=>{let s=0;for(let c=6;c<18;c++)s+=m._moore26_packet_get?m._moore26_packet_get(...p,c):0;return s;};
console.log(`det=${det} winding=${m._moore26_winding_get(...det,6)}`);
// burst on 10 channels aimed at det, no born write (natural op=nu*age)
const srcs=[8,9,10,11,12,13,14,15,16,17].map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
m._moore26_phase_gate_set(200);
for(let t=0;t<6;t++){
  m._moore26_tick();
  console.log(`t${t}: inc=${inc(det)} pkt=${pk(det)}`);
}
// same with catch=1 to bypass roll
m._moore26_catch_gate_set(1);
srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
for(let t=0;t<4;t++){
  m._moore26_tick();
  console.log(`c1 t${t}: inc=${inc(det)} pkt=${pk(det)}`);
}
