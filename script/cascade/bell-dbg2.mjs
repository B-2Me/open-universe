import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
T();
m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(0); m._moore26_arm_burst_set(8);
const det=cells[20];
// set det phase=100, probe op=160 (d=60 in-window) vs op=16*? -> sweep born k
for(let k=0;k<16;k++){
  m._moore26_phase_set(...det,100);
  CH.forEach(c=>{const s=[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2]];
    m._moore26_packet_set(...s,c,4);m._moore26_packet_nu_set(...s,c,16);
    setBorn(...s,c,(QT-k)&255);});
  T();
  // report per-channel incip + incipOp
  const armed=CH.map(c=>[c,m._moore26_incipient_get(...det,c),m._moore26_incipop_get?m._moore26_incipop_get(...det,c):-1])
    .filter(([c,i])=>i>0);
  console.log(`k=${k} op_target=${(16*(k+1))&255} det_ph=100 | armed: ${armed.map(([c,i,o])=>`ch${c}(${i})op${o}`).join(' ')||'none'}`);
}
