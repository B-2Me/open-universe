import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const pkall=p=>{let o=[];for(let c=6;c<18;c++){const v=m._moore26_packet_get(...p,c);if(v)o.push(`${c}:${v}`);}return o.join(',')||'0';};
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
T();
m._moore26_phase_gate_set(64);
for(let t=0;t<3;t++)T();
const det=cells[1]; // (7,7,16)
const src=[6,8,16]; // ch8 source (det - {1,-1,0})
// inject single probe, watch det packet + incip over the tick boundary
m._moore26_packet_set(...src,8,1); m._moore26_packet_nu_set(...src,8,16);
setBorn(...src,8,(QT-14)&255);
console.log(`pre: src pkt=${pkall(src)} det pkt=${pkall(det)} det inc=${inc(det)}`);
T();
console.log(`post1: src pkt=${pkall(src)} det pkt=${pkall(det)} det inc=${inc(det)}`);
// where did it go? check det's other channels + downstream
const V={8:[1,-1,0]};
T();T();
console.log(`post3: det pkt=${pkall(det)} det inc=${inc(det)}`);
// now without settle for contrast on a FRESH fracture
m._moore26_clear(); m._moore26_breakkick_set(4);
const c2=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);c2.push(p);}
T();
const d2=c2[1], s2=[6,8,16];
m._moore26_packet_set(...s2,8,1); m._moore26_packet_nu_set(...s2,8,16);
T();
console.log(`nosettle post1: src pkt=${pkall(s2)} det pkt=${pkall(d2)} inc=${inc(d2)}`);
