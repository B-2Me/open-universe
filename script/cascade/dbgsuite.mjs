import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const SZ=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*SZ+y)*SZ+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
m._moore26_phase_gate_set(64);m._moore26_phase_sync_set(1);
m._moore26_offer_torque_set(2);m._moore26_arm_burst_set(8);
for(let tr=0;tr<4;tr++){
  const dx=2*(tr%2),dy=0,dz=2*tr;
  const head=[6+dx,6+dy,16+dz];
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();T();T();
  const detA=cells[1],detB=cells[20];
  console.log(`tr${tr} detA=${detA} phA=${m._moore26_phase_get(...detA)} detB=${detB} phB=${m._moore26_phase_get(...detB)}`);
  const op=48,k=2;
  const srcs=CH.map(c=>[detA[0]-V[c][0],detA[1]-V[c][1],detA[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{
    if(m._moore26_winding_get(...detA,c)<16)m._moore26_winding_set(...detA,c,32);
    m._moore26_packet_set(x,y,z,c,4);m._moore26_packet_nu_set(x,y,z,c,16);
    setBorn(x,y,z,c,(QT-k)&255);});
  T();
  const ops=[],left=[];
  for(let c=0;c<26;c++){const ic=m._moore26_incipient_get(...detA,c);
    if(ic>0)ops.push(`${c}:${m._moore26_incipop_get(...detA,c)}`);
    const pc=m._moore26_packet_get(...detA,c);if(pc>0)left.push(`${c}:${pc}/nu${m._moore26_packet_nu_get(...detA,c)}`);}
  console.log(`  arms=[${ops.join(' ')}]  leftoverPkts=[${left.join(' ')}]`);
}
