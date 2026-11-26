import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const pk=p=>{let s=0;for(let c=6;c<18;c++)s+=m._moore26_packet_get(...p,c);return s;};
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
let rs=12345; const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const LEN=22;
function frac(head){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<LEN;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  const e=[];
  for(let s=-2;s<=LEN+2;s++){const p=[head[0]+s,head[1]+s,head[2]];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
function burst(det,op){
  const k=((op>>4)-1)&15;
  CH.forEach(c=>{const s=[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2]];
    m._moore26_packet_set(...s,c,8);m._moore26_packet_nu_set(...s,c,16);
    setBorn(...s,c,(QT-k)&255);});
}
m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(0); m._moore26_arm_burst_set(8);
for(let i=0;i<6;i++){
  const {cells,e}=frac([6,6,16]);
  const dA=cells[1],dB=cells[20];
  const lam=Math.floor(rnd()*512);
  cells.forEach(p=>m._moore26_phase_set(...p,lam));
  const a=16*Math.floor(rnd()*16),b=16*Math.floor(rnd()*16);
  burst(dA,a); burst(dB,b);
  T();
  let d=(lam&255)-b; d=Math.min(Math.abs(d),256-Math.abs(d));
  console.log(`lam=${lam} a=${a} b=${b} | incA=${inc(dA)} incB=${inc(dB)} | dB-b=${d} pktB=${pk(dB)} phB=${ph(...dB)}`);
  T();
}
