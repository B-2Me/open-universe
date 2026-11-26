// torque calibration: quiet remnant phi=0, burst at c1 op~48 (in-window)
// vs op=128 (decline). measure dphi at c1 and far remnant end over 6 ticks.
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[...Object.keys(V)].map(Number);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T(); return cells;
}
// op=48: born=QT-k with 16(k+1)=48 -> k=2. op=128: k=7.
function run(torque,k,N){
  const d1s=[],d2s=[];
  for(let i=0;i<N;i++){
    const cells=frac();
    m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
    m._moore26_offer_torque_set(torque);
    for(let t=0;t<3;t++)T();
    const c1=cells[1], c20=cells[20];
    const a0=ph(...c1),b0=ph(...c20);
    const srcs=CH.map(c=>[c1[0]-V[c][0],c1[1]-V[c][1],c1[2]-V[c][2],c]);
    srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
    srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
    T();
    const armed=inc(c1);
    const ser=[];
    for(let t=0;t<6;t++){T();ser.push([ph(...c1),ph(...c20)]);}
    d1s.push(ser.map(([a])=>a)); d2s.push(ser.map(([,b])=>b));
    if(i===0)console.log(`tq${torque} k${k}: armed=${armed} serA=${ser.map(s=>s[0])} serB=${ser.map(s=>s[1])}`);
  }
}
for(const tq of [0,4]){run(tq,2,4);run(tq,7,4);}
