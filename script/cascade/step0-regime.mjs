import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
// op=48: k=2; op=208: k=12. single sustained burst at c1, watch c20.
for(const k of [2,12]){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
  m._moore26_arm_burst_set(8); m._moore26_offer_torque_set(2);
  for(let t=0;t<2;t++)T();
  const det=cells[1],far=cells[20];
  const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  console.log(`op=${(16*(k+1))&255} (k=${k}):`);
  for(let t=0;t<8;t++){
    srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,4);m._moore26_packet_nu_set(x,y,z,c,16);});
    srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
    T();
    const a=ph(...det),b=ph(...far);
    console.log(`  t${t}: inc=${inc(det)} c1=${a}(${a&255}) c20=${b}(${b&255})`);
  }
}
