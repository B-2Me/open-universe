// clockgrad — the proper-time halo. A static lump, phase clocks ON
// (qPhaseSync+qPhaseAdv): does committed mass tick slower than vacuum,
// and how far does a bath-driven congestion gradient reach?
// localTime/tick rate at distance shells r=1..12 + inside the lump.
// Also ambient txnWork load profile (this tick's events) as the
// "routing load halo" proxy. Idle mass vs bathed mass.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const CX=16,CY=16,CZ=16;

function seedLump(){
  for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]]){
    q._moore26_mass_set(CX+dx,CY+dy,CZ,2048);
    for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(CX+dx,CY+dy,CZ,c,w);
  }
}
// mean localTime-rate & txnWork on a ring of radius r along axes
function ring(r){
  const p=q._moore26_state_pointer(),u8=U8();const u16=U16();
  const pts=[[r,0],[0,r],[-r,0],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]];
  let lt=0,tw=0,n=0;
  for(const[dx,dy]of pts){
    const b=p+idx(CX+dx,CY+dy,CZ)*nb;
    lt+=q._moore26_localtime_get(CX+dx,CY+dy,CZ);
    tw+=u8[b+OFF.txnWork];n++;
  }
  return{lt:lt/n,tw:tw/n};
}
function run(tag,bath){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  q._moore26_phase_sync_set(1);
  q._moore26_phase_adv_set(4);
  seedLump();
  for(let t=0;t<200;t++){if(bath)bath();q._moore26_tick();}
  console.log('---',tag,'---');
  let inside=0;for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]])
    inside+=q._moore26_localtime_get(CX+dx,CY+dy,CZ)/4;
  console.log('inside lump lt/tick-rate over 200t:',inside.toFixed(0));
  for(const r of[2,4,6,8,10,12]){
    const s=ring(r);
    console.log(' r='+String(r).padStart(2),' localTime='+s.lt.toFixed(0),
      '  work='+s.tw.toFixed(1));
  }
}
run('idle',null);
run('bathed',()=>{for(let i=0;i<7;i++)q._moore26_heat_set(8+i,8+i,CZ,65535);});
