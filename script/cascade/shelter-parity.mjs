import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
for(let c=6;c<18;c++)q._moore26_winding_set(16,32,32,c,300);
q._moore26_mass_set(16,32,32,2000);   // even (sum=80)
for(let c=6;c<18;c++)q._moore26_winding_set(33,32,32,c,300);
q._moore26_mass_set(33,32,32,2000);   // odd  (sum=97)
const ev=(...ids)=>ids.map(i=>`ev${i}=${q._moore26_events(i)}`).join(' ');
const census=(cx)=>{
  const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer),u8=new Uint8Array(q.wasmMemory.buffer);
  let mass=0,wind=0,heat=0,pkE=0;
  for(let z=28;z<=36;z++)for(let y=28;y<=36;y++)for(let x=cx-5;x<=cx+5;x++){
    const b=p+((z*W+y)*W+x)*nb;
    mass+=u16[(b+OFF.mass)>>1];heat+=u16[(b+OFF.heat)>>1];
    for(let c=0;c<26;c++){wind+=u16[(b+OFF.winding>>1)+c];
      pkE+=u8[b+OFF.packet+c]*u8[b+OFF.packetNu+c];}
  }
  return{mass,wind,heat,pkE};
};
console.log('t | EVEN seed | ODD seed | events(29,42,52)');
for(let t=0;t<=1200;t++){
  if(t%200===0){
    const e=census(16),o=census(33);
    console.log(`t${String(t).padStart(4)} | E m=${e.mass} w=${e.wind} h=${e.heat} pk=${e.pkE} | O m=${o.mass} w=${o.wind} h=${o.heat} pk=${o.pkE} | ${ev(29,42,52)}`);
  }
  q._moore26_tick();
}
