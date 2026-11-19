import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
console.log('offsets:',JSON.stringify(OFF));
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
q._moore26_mass_set(12,16,16,2048);
q._moore26_packet_set(12,16,16,6,20);q._moore26_packet_nu_set(12,16,16,6,60);
const dump=(x,y,z,tag)=>{const b=q._moore26_state_pointer()+idx(x,y,z)*nb;const u8=U8(),u16=U16();
  const r={tag,mass:u16[(b+OFF.mass)>>1],well:u16[(b+OFF.well)>>1],heat:u16[(b+OFF.heat)>>1],pk:u8[b+OFF.packet+6],pkNu:u8[b+OFF.packetNu+6]};
  console.log(JSON.stringify(r));};
dump(12,16,16,'src@t0');
for(let t=1;t<=4;t++){q._moore26_tick();dump(12,16,16,'src@'+t);dump(13,17,16,'ch6-dest');dump(13,16,16,'face+');}
