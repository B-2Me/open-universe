import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
let rs=0x9e3779b9; const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
for(const detIdx of [1,3,5,10,18]){
  let hits=0,N=60;
  for(let i=0;i<N;i++){
    m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
    const cells=[];
    for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
    T(); m._moore26_phase_gate_set(64);
    const settle=Math.floor(rnd()*4); // tick jitter
    for(let t=0;t<settle;t++)T();
    const det=cells[detIdx];
    const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
    srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
    srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-14)&255));
    T();
    if(inc(det)>0)hits++;
  }
  console.log(`det=c${detIdx} (jittered): p_fresh=${(hits/N).toFixed(2)}`);
}
