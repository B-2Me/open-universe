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
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T(); return cells;
}
function burst(det,chans,k,cnt){
  const srcs=chans.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,cnt);m._moore26_packet_nu_set(x,y,z,c,16);});
  if(k>=0)srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
  T();
  return inc(det)>0?1:0;
}
// settled remnant: p_fresh vs (k, count) matrix
for(const cnt of [1,4,8]){
  const line=[];
  for(const k of [2,7,15]){   // op=48 in-window, op=128 out, op=0 in-window
    let hits=0,N=60;
    for(let i=0;i<N;i++){const cells=frac();m._moore26_phase_gate_set(64);m._moore26_phase_sync_set(1);
      for(let t=0;t<3;t++)T();hits+=burst(cells[1],CH,k,cnt);}
    line.push(`k${k}:${(hits/N).toFixed(2)}`);
  }
  console.log(`cnt=${cnt}: ${line.join(' ')}`);
}
// torque calibration with count-boosted probes
console.log('--- torque: op=48 burst at c1, track phi at c1 & c20 ---');
for(const tq of [0,4,8]){
  for(const k of [2,7]){
    const cells=frac();
    m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
    if(m._moore26_offer_torque_set)m._moore26_offer_torque_set(tq);
    for(let t=0;t<3;t++)T();
    const det=cells[1],far=cells[20];
    const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
    srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,8);m._moore26_packet_nu_set(x,y,z,c,16);});
    srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
    T();
    const armed=inc(det);
    const ser=[];for(let t=0;t<6;t++){T();ser.push(`${ph(...det)}/${ph(...far)}`);}
    console.log(`tq=${tq} op=${(16*(k+1))&255}: armed=${armed} [c1/c20]=${ser.join(' ')}`);
  }
}
