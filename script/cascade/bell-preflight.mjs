// bell-preflight.mjs v2 — corrected timing: inject+setBorn -> ONE tick -> read.
// born=QT-k at inject -> arrival age=k+1 -> op=16*(k+1) mod 256.
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={6:[1,1,0],7:[-1,-1,0],8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const OFFAX=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
function frac(head=[6,6,16],LEN=22){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<LEN;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  return {cells};
}
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
function burst(det,chans,k){
  const srcs=chans.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
  if(k>=0)srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
  T();
  return inc(det)>0?1:0;
}
// B. born-offset sweep (this IS the gate map + born-write verification)
{
  const res=[];
  for(let k=0;k<16;k++){
    let hits=0,N=80;
    for(let i=0;i<N;i++){const {cells}=frac();m._moore26_phase_gate_set(64);hits+=burst(cells[1],OFFAX,k);}
    res.push(`k${k}(op${(16*(k+1))&255}):${(hits/N).toFixed(2)}`);
  }
  console.log('B:',res.join(' '));
}
// C. m-sweep at k=15 (op=0)
for(const mm of [6,8,10]){
  let hits=0,N=80;
  for(let i=0;i<N;i++){const {cells}=frac();m._moore26_phase_gate_set(64);hits+=burst(cells[1],OFFAX.slice(0,mm),15);}
  console.log(`C m=${mm} op=0: p_fresh=${(hits/N).toFixed(3)}`);
}
// A. no-probe background
{
  let bg=0,N=60;
  for(let i=0;i<N;i++){const {cells}=frac();T();T();if(inc(cells[1])>0)bg++;}
  console.log(`A background no-probe: ${bg}/${N}`);
}
