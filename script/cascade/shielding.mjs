// shielding — is interior mass screened from the bath?
// Dense 5x5 mass slab at x=20..24,y=18..22 (z=16); sustained bath
// line at x=18 west of it. Census per-column heat/incip/packet
// inside the slab vs a vacuum reference column east.
// Also: does a mass source's `well` permeate the slab?
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
q._moore26_lens_set(1);
q._moore26_wellmode_set(1,512);
for(let x=20;x<=24;x++)for(let y=18;y<=22;y++){
  q._moore26_mass_set(x,y,16,2048);
  q._moore26_winding_set(x,y,16,6,100);q._moore26_winding_set(x,y,16,7,150);
}
q._moore26_mass_set(14,20,16,8192);   // well source, 6 west of slab

const col=(x,tag)=>{const p=q._moore26_state_pointer(),u8=U8(),u16=U16();
  let h=0,inc=0,pk=0,w=0,m=0;
  for(let y=18;y<=22;y++){const b=p+idx(x,y,16)*nb;
    h+=u16[(b+OFF.heat)>>1];w+=u16[(b+OFF.well)>>1];m+=u16[(b+OFF.mass)>>1];
    for(let c=0;c<26;c++){inc+=u8[b+OFF.incip+c];pk+=u8[b+OFF.packet+c];}}
  console.log(tag,'x='+x,'mass='+m,'heat='+h,'incip='+inc,'pk='+pk,'well='+w);};

for(let t=0;t<300;t++){
  for(let y=18;y<=22;y++)q._moore26_heat_set(18,y,16,65535); // bath line
  q._moore26_tick();
}
console.log('--- inside slab, west->east ---');
for(const x of[20,21,22,23,24])col(x,'slab');
console.log('--- outside ---');
col(18,'bath');col(26,'east');col(17,'vac-west');
