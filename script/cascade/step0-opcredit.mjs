import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const credited=(p,op)=>{let s=0;for(let c=0;c<26;c++)
  if(m._moore26_incipient_get(...p,c)>0&&m._moore26_incipop_get(...p,c)===op)s++;return s;};
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T(); return cells;
}
m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(0); m._moore26_arm_burst_set(8);
// simulate 10 burst trials on one fixture WITHOUT drain — watch stray arms
// vs credited arms at target op
const cells=frac();
const det=cells[1],ph=(p)=>m._moore26_phase_get(...p)&255;
m._moore26_phase_set(...det,0);
for(let tr=0;tr<8;tr++){
  const op=16*4; // op=64: |0-64|=64 in-window boundary
  CH.forEach(c=>{const s=[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2]];
    m._moore26_packet_set(...s,c,8);m._moore26_packet_nu_set(...s,c,16);
    setBorn(...s,c,(QT-3)&255);});  // age=4 -> op=64
  T();
  // list armed ops
  const ops=[];for(let c=0;c<26;c++)if(m._moore26_incipient_get(...det,c)>0)ops.push(m._moore26_incipop_get(...det,c));
  console.log(`tr${tr}: inc=${inc(det)} credited(op64)=${credited(det,64)} ops=[${ops}]`);
}
