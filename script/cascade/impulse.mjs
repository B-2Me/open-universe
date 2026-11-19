// impulse — causal channel budget. One event at A: sudden mass
// (sources the well field) + a packet burst along ch6.
// Field probes at d=1..6 along +x face (orthogonal to beam);
// packet probe at d=2,4 along the beam diagonal.
// Run: node impulse.mjs   (eikonal)   MODE=0 for Jacobi
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const AX=12,Y=16,Z=16;
const MODE=typeof WMODE==='undefined'?1:WMODE;

q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
q._moore26_lens_set(1);              // field computation ON
q._moore26_wellmode_set(MODE,512);   // 1=eikonal cone, 0=Jacobi
q._moore26_mass_set(AX,Y,Z,8192);
q._moore26_packet_set(AX,Y,Z,6,40);q._moore26_packet_nu_set(AX,Y,Z,6,60);

const P=()=>q._moore26_state_pointer();
const well=(x,y,z)=>U16()[(P()+idx(x,y,z)*nb+OFF.well)>>1];
const pk=(x,y,z)=>{const b=P()+idx(x,y,z)*nb;let s=0;for(let c=0;c<26;c++)s+=U8()[b+OFF.packet+c];return s;};

const ds=[1,2,3,4,5,6];
const firstW={},firstP={};
console.log('mode='+MODE+'  t | well@d1..d6 | beam pk@13,17 / 14,18 / 16,20');
for(let t=1;t<=40;t++){
  q._moore26_tick();
  const ws=ds.map(d=>well(AX+d,Y,Z));
  const b2=pk(AX+2,Y+2,Z),b4=pk(AX+4,Y+4,Z),b6=pk(AX+6,Y+6,Z);
  ds.forEach((d,i)=>{if(ws[i]&&!firstW[d])firstW[d]=t;});
  if(b2&&!firstP[2])firstP[2]=t;if(b4&&!firstP[4])firstP[4]=t;if(b6&&!firstP[6])firstP[6]=t;
  if(t<=12||t%10===0)console.log(String(t).padStart(3),
    '|',ws.map(w=>String(w).padStart(5)).join(' '),'|',b2,b4,b6);
}
console.log('firstWell:',JSON.stringify(firstW),'firstPk:',JSON.stringify(firstP));
