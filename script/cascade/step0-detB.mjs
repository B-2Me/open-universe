import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const pk=p=>{let s=0;for(let c=6;c<18;c++)s+=m._moore26_packet_get(...p,c);return s;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
m._moore26_tick();
const dA=cells[1],dB=cells[20];
console.log(`detA=${dA} w=${m._moore26_winding_get(...dA,6)} | detB=${dB} w=${m._moore26_winding_get(...dB,6)} ph=${ph(...dB)}`);
m._moore26_phase_gate_set(64); m._moore26_arm_burst_set(8);
const burst=(det,op)=>{const k=((op>>4)-1)&15;
  CH.forEach(c=>{const s=[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2]];
    m._moore26_packet_set(...s,c,8);m._moore26_packet_nu_set(...s,c,16);setBorn(...s,c,((m._moore26_tick_get?0:0)-k)&255);});};
// born needs actual qTick — use raw: skip born (op=nu*1=16 in-window anyway vs ph 0)
CH.forEach(c=>{const s=[dB[0]-V[c][0],dB[1]-V[c][1],dB[2]-V[c][2]];
  m._moore26_packet_set(...s,c,8);m._moore26_packet_nu_set(...s,c,16);});
m._moore26_tick();
console.log(`post-tick detB: inc=${inc(dB)} pkt=${pk(dB)} ph=${ph(...dB)}`);
const s8=[dB[0]-V[8][0],dB[1]-V[8][1],dB[2]-V[8][2]];
console.log(`src8=${s8} pktAfter=${pk(s8)}`);
