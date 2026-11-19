// beamcross — energy forcing energy: two beams crossing at a shared
// cell. Measure per-arm downstream flux vs single-beam control
// (mutual opacity tax = attenuation) and the wear written at the
// crossing (streams mass-ifying each other's routes).
//   armA: ch6 {+1,+1,0} diagonal through (16,16,16)
//   armB: ch8 {+1,-1,0} through the same cell
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const put=(x,y,z,fid,v)=>{new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid]=v;};
const get=(x,y,z,fid)=>new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid];
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

const A_SRC=[[10,10],[11,11],[12,12],[13,13],[14,14]];   // ch6 feeds
const B_SRC=[[10,22],[11,21],[12,20],[13,19],[14,18]];   // ch8 feeds
const A_DET=[[20,20],[21,21],[22,22],[23,23]];           // downstream A
const B_DET=[[20,12],[21,11],[22,10],[23,9]];            // downstream B

function flux(dets,c){
  const p=ptr(),u8=U8();let s=0;
  for(const[x,y]of dets)s+=u8[p+idx(x,y,16)*nb+OFF.packet+c]*u8[p+idx(x,y,16)*nb+OFF.packetNu+c];
  return s;
}
function wind(x,y,c){
  const p=ptr(),u16=U16();
  return u16[(p+idx(x,y,16)*nb+OFF.winding)/2+c];
}
function run(onA,onB,ticks){
  q._moore26_clear();
  for(const[ux,uy]of A_SRC)if(onA)q._moore26_heat_set(ux,uy,16,1);
  for(const[ux,uy]of B_SRC)if(onB)q._moore26_heat_set(ux,uy,16,1);
  let fa=0,fb=0;
  for(let t=0;t<ticks;t++){
    if(onA)for(const[ux,uy]of A_SRC){put(ux,uy,16,OFF.packet+6,255);put(ux,uy,16,OFF.packetNu+6,32);}
    if(onB)for(const[ux,uy]of B_SRC){put(ux,uy,16,OFF.packet+8,255);put(ux,uy,16,OFF.packetNu+8,32);}
    q._moore26_tick();
    if(t>=ticks-30){fa+=flux(A_DET,6);fb+=flux(B_DET,8);}
  }
  return{fa,fb,wx6:wind(16,16,6),wx8:wind(16,16,8)};
}
q._moore26_init(32,32,32);
const T=200;
const a=run(1,0,T),b=run(0,1,T),x=run(1,1,T);
console.log(`armA alone: det-flux ${a.fa}  crossWear6=${a.wx6} 8=${a.wx8}`);
console.log(`armB alone: det-flux ${b.fb}  crossWear6=${b.wx6} 8=${b.wx8}`);
console.log(`crossed   : det-flux A=${x.fa} (${(100*x.fa/a.fa).toFixed(1)}%) B=${x.fb} (${(100*x.fb/b.fb).toFixed(1)}%)  wear6=${x.wx6} wear8=${x.wx8}`);
