// amnesia — what does vacuum memory actually buy?
// Same sustained ch6 beam. Each tick, wipe all winding+heat on
// cells WITHOUT mass — the vacuum forgets instantly. If reach
// collapses to the ~7-hop burst limit, vacuum records ARE the
// reach (and the fm program requires them). If the beam still
// arrives, carriers suffice alone.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const U8=()=>new Uint8Array(q.wasmMemory.buffer);

function wipe(){
  const p=q._moore26_state_pointer(),u16=U16();
  for(let i=0;i<32*32*32;i++){
    const b=p+i*nb;
    if(u16[(b+OFF.mass)>>1])continue;
    for(let c=0;c<26;c++)u16[(b+OFF.winding+c*2)>>1]=0;
  }
}
function flux(x){const p=q._moore26_state_pointer(),u8=U8();
  let s=0;const b=p+idx(x,x,16)*nb;
  for(let c=0;c<26;c++)s+=u8[b+OFF.packet+c];return s;}
function run(tag,amnesia){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  for(let t=1;t<=200;t++){
    q._moore26_packet_set(8,8,16,6,255);q._moore26_packet_nu_set(8,8,16,6,80);
    q._moore26_tick();
    if(amnesia)wipe();
  }
  const out=[];for(let d=2;d<=16;d+=2)out.push(flux(8+d));
  console.log(tag,'pk@d2..16:',out.map(v=>String(v).padStart(4)).join(' '));
}
run('memory  ',false);
run('amnesia ',true);
