import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
const si=(x,y,z)=>((z*S+y)*S+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
let QT=0;
const T=()=>{m._moore26_tick();QT++;};
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<15;s++){const p=[8+s,8+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  const e=[];
  for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
const probes=[[7,9,16,8],[9,7,16,6],[7,8,15,10],[9,8,17,11],[8,7,15,14],[8,9,17,15]];
function setBorn(x,y,z,c,val){const h=heap();h[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=val&255;}
function incAt(p){let s=0;for(let c=6;c<18;c++)s+=m._moore26_incipient_get(...p,c);return s;}
function trial(torque,probe,N){
  const dB=[],dA=[],arms=[];
  for(let i=0;i<N;i++){
    const {cells,e}=frac();
    m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
    m._moore26_offer_torque_set(torque);
    for(let t=0;t<3;t++)T();
    const a=e[0],b=e[1];
    const a0=ph(...a),b0=ph(...b);
    if(probe){
      // inject (grid_next), tick -> packet in current, write born, tick -> arrive+arm
      probes.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);});
      T();
      probes.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-4)&255)); // born=QT-4 -> age~5, op=16*5=80 <64? d=|0-80|=80>64 REJECT. use age=3 -> op=48 in-window
      probes.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-2)&255)); // age=3 -> op=48, d=48<64 OK
      T();
      arms.push(probes.reduce((s,[x,y,z,c])=>s+(m._moore26_incipient_get(...a,c)>0?1:0),0));
    } else {T();T();}
    for(let t=0;t<4;t++)T();
    let d1=((ph(...a)-a0+256)&511)-256, d2=((ph(...b)-b0+256)&511)-256;
    dA.push(d1);dB.push(d2);
  }
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const sd=a=>Math.sqrt(Math.max(0,mean(a.map(v=>v*v))-mean(a)**2));
  console.log(`tq=${torque} probe=${probe}: dA=${mean(dA).toFixed(1)}±${sd(dA).toFixed(1)} dB=${mean(dB).toFixed(1)}±${sd(dB).toFixed(1)}`+(probe?` arms=${mean(arms).toFixed(2)}/6`:''));
}
for(const t of [0,2,4,8]){trial(t,false,10);trial(t,true,10);}
