// kernel — the coupling kernel: how far does influence reach per
// channel? If gravity = the medium's memory, the kernel IS the
// gravity function. Measured on 64^3:
//  ballistic : sustained ch6 beam, packet flux vs distance
//             (early=virgin-vacuum extinction, late=self-paved)
//  well      : eikonal cone amplitude vs r from a mass source
//  thermal   : heat diffusion vs distance
//  stigmergic: winding lane left alone — decay = memory depth (time)
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const W=64;
const idx=(x,y,z)=>(x&(W-1))+((y&(W-1))<<6)+((z&(W-1))<<12);
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

q._moore26_init(64,64,64);
q._moore26_mode_ledger_set(1);
q._moore26_lens_set(1);
q._moore26_wellmode_set(1,512);

q._moore26_mass_set(48,32,32,8192);            // well source
for(let d=8;d<=20;d++)                          // stigmergic lane, no traffic
  q._moore26_winding_set(8+d,48,32,6,200);

const pk=(x,y,z)=>{const b=q._moore26_state_pointer()+idx(x,y,z)*nb;
  let s=0;for(let c=0;c<26;c++)s+=U8()[b+OFF.packet+c];return s;};
const wl=(x,y,z)=>U16()[(q._moore26_state_pointer()+idx(x,y,z)*nb+OFF.well)>>1];
const ht=(x,y,z)=>U16()[(q._moore26_state_pointer()+idx(x,y,z)*nb+OFF.heat)>>1];
const wd=(x,y,z,c)=>U16()[(q._moore26_state_pointer()+idx(x,y,z)*nb+OFF.winding+c*2)>>1];

const beamProbe=t=>{
  const out=[];for(let d=2;d<=16;d+=2)out.push(pk(8+d,8+d,32));
  console.log(`beam pk@t${t}:`,out.map(v=>String(v).padStart(4)).join(' '));};
const laneProbe=()=>{
  const out=[];for(let d=8;d<=20;d+=2)out.push(wd(8+d,48,32,6));
  console.log('lane w6 :',out.map(v=>String(v).padStart(4)).join(' '));};

for(let t=1;t<=300;t++){
  q._moore26_packet_set(8,8,32,6,255);q._moore26_packet_nu_set(8,8,32,6,80);
  q._moore26_heat_set(40,56,32,65535);
  q._moore26_tick();
  if(t===30)beamProbe(30);
}
beamProbe(300);
console.log('--- well amplitude vs r ---');
for(let d=1;d<=24;d++)if(d<=8||d%4===0)
  console.log(' r='+String(d).padStart(2),' well='+wl(48-d,32,32));
console.log('--- heat vs r (from x=40 source) ---');
for(let d=1;d<=12;d++)if(d<=6||d%2===0)
  console.log(' r='+String(d).padStart(2),' heat='+ht(40-d,56,32));
laneProbe();
