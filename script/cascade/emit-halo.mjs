import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64,C=32;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
q._moore26_res_emit_set(1);
q._moore26_mass_set(C,C,C,2000);
const pump=()=>{for(let c=6;c<18;c++)q._moore26_winding_set(C,C,C,c,400);};
pump();
// radial deposition profile: incips/packets by (r,nu), accumulated
const ring={};
for(let t=0;t<800;t++){
  pump();
  const p=q._moore26_state_pointer(),u8=new Uint8Array(q.wasmMemory.buffer);
  for(let z=24;z<=40;z++)for(let y=24;y<=40;y++)for(let x=24;x<=40;x++){
    const r=Math.round(Math.hypot(x-C,y-C,z-C));if(r<1||r>9)continue;
    const b=p+((z*W+y)*W+x)*nb;
    for(let c=6;c<18;c++){
      const ic=u8[b+OFF.incip+c],pk=u8[b+OFF.packet+c];
      if(ic){const k=`${r}:${u8[b+OFF.incipNu+c]}`;ring[k]=(ring[k]||0)+ic;}
      if(pk){const k=`${r}:${u8[b+OFF.packetNu+c]}`;ring[k]=(ring[k]||0)+pk;}
    }}
  q._moore26_tick();
}
// pivot: for each r, top nu bins
for(let r=1;r<=9;r++){
  const row=Object.keys(ring).filter(k=>+k.split(':')[0]===r)
    .map(k=>[+k.split(':')[1],ring[k]]).sort((a,b)=>b[1]-a[1]).slice(0,5);
  console.log(`r=${r}: ${row.map(([nu,n])=>`nu${nu}x${n}`).join(' ')||'(empty)'}`);
}
