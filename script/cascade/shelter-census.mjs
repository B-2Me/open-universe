import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
for(let c=6;c<18;c++)q._moore26_winding_set(16,32,32,c,300);
q._moore26_mass_set(16,32,32,2000);                       // A sheltered
for(let c=6;c<18;c++)q._moore26_winding_set(32,32,32,c,150);
q._moore26_mass_set(32,32,32,2000);                       // B self-shelter
for(let c=6;c<18;c++)q._moore26_winding_set(48,32,32,c,300);
q._moore26_mass_set(48,32,32,2000);                       // C sheltered dup
const ev=(...ids)=>ids.map(i=>`ev${i}=${q._moore26_events(i)}`).join(' ');
const census=(cx)=>{
  const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer),u8=new Uint8Array(q.wasmMemory.buffer);
  let mass=0,wind=0,heat=0,minPair=0;
  for(let z=28;z<=36;z++)for(let y=28;y<=36;y++)for(let x=cx-4;x<=cx+4;x++){
    const b=p+((z*W+y)*W+x)*nb;
    mass+=u16[(b+OFF.mass)>>1];heat+=u16[(b+OFF.heat)>>1];
    for(let c=0;c<26;c++)wind+=u16[(b+OFF.winding>>1)+c];
  }
  const b=p+((32*W+32)*W+cx)*nb;
  for(let e=0;e<13;e++){const m=Math.min(u16[(b+OFF.winding>>1)+2*e],u16[(b+OFF.winding>>1)+2*e+1]);if(m>minPair)minPair=m;}
  return{mass,wind,heat,minPair};
};
console.log('t | A(sheltered w300) | B(self-shelter w150) | C(sheltered dup) | events');
for(let t=0;t<=2000;t++){
  if(t%200===0){
    const a=census(16),b=census(32),c=census(48);
    console.log(`t${String(t).padStart(4)} | A m=${a.mass} w=${a.wind} min=${a.minPair} | B m=${b.mass} w=${b.wind} min=${b.minPair} | C m=${c.mass} w=${c.wind} min=${c.minPair} | ${ev(29,42,52)}`);
  }
  q._moore26_tick();
}
