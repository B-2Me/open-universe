import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64,C=32;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
q._moore26_res_emit_set(1);
// driven emitter: pump all 6 pairs back to wT each tick -> mono-energetic beam
let wT=400;
q._moore26_mass_set(C,C,C,2000);
const pump=()=>{for(let c=6;c<18;c++)q._moore26_winding_set(C,C,C,c,wT);};
pump();
// per-window fresh spectrum in shell r in [2,10]
const scanWin=()=>{const h={};
  const p=q._moore26_state_pointer(),u8=new Uint8Array(q.wasmMemory.buffer);
  let E=0,N=0;
  for(let z=22;z<=42;z++)for(let y=22;y<=42;y++)for(let x=22;x<=42;x++){
    const r=Math.hypot(x-C,y-C,z-C);if(r<2||r>10)continue;
    const b=p+((z*W+y)*W+x)*nb;
    for(let c=6;c<18;c++){const pk=u8[b+OFF.packet+c];
      if(pk){const nu=u8[b+OFF.packetNu+c];h[nu]=(h[nu]||0)+pk;E+=pk*nu;N+=pk;}}}
  return{h,E,N};};
const hist=h=>Object.keys(h).map(Number).sort((a,b)=>h[b]-h[a]).slice(0,6).map(k=>`${k}:${h[k]}`).join(' ');
const meanN=h=>{let s=0,n=0;for(const k in h){s+=k*h[k];n+=h[k];}return n?(s/n).toFixed(1):'-';};
console.log('DRIVEN emitter sweep: hold w, measure in-flight nu');
for(const w of[400,300,500,600]){
  wT=w;
  let tot={};
  for(let t=0;t<600;t++){
    pump();
    const s=scanWin();
    for(const k in s.h)tot[k]=(tot[k]||0)+s.h[k];
    q._moore26_tick();
  }
  console.log(`w=${w} predicted line=${w>>2} | mean emitted nu=${meanN(tot)} | spectrum: ${hist(tot)}`);
}
