import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
for(let c=6;c<18;c++)q._moore26_winding_set(32,32,32,c,300);
q._moore26_mass_set(32,32,32,2000);
const ev=(...ids)=>ids.map(i=>`ev${i}=${q._moore26_events(i)}`).join(' ');
const scan=()=>{
  const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer);
  let cells=[],core={m:0,w:0};
  for(let z=28;z<=36;z++)for(let y=28;y<=36;y++)for(let x=28;x<=36;x++){
    const b=p+((z*W+y)*W+x)*nb;const m=u16[(b+OFF.mass)>>1];
    let w=0;for(let c=0;c<26;c++)w+=u16[(b+OFF.winding>>1)+c];
    if(m>0)cells.push([x-32,y-32,z-32,m,w]);
    if(x===32&&y===32&&z===32)core={m,w};
  }
  return{cells,core};
};
console.log('t | core(m,w) | massCells: [dx,dy,dz,m,w] | events(29,42,43,52,60,61)');
for(let t=0;t<=1500;t++){
  if(t%250===0){
    const s=scan();
    const map=s.cells.map(([x,y,z,m,w])=>`(${x},${y},${z})m${m}w${w}`).join(' ');
    console.log(`t${String(t).padStart(4)} | core m=${s.core.m} w=${s.core.w} | cells=${s.cells.length} ${map} | ${ev(29,42,43,52,60,61)}`);
  }
  q._moore26_tick();
}
