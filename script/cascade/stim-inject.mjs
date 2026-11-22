import{loadM26,nodeOff}from'../lib/m26.mjs';
const trial=async(rxW,injNu)=>{
  const q=await loadM26();
  const OFF=nodeOff(q),nb=q._moore26_node_size();
  const W=32,D=32,X=16;
  q._moore26_init(W,W,D);
  q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
  q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
  q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
  q._moore26_res_emit_set(1);
  for(let c=6;c<18;c++)q._moore26_winding_set(X,X,X,c,rxW);
  q._moore26_mass_set(X,X,X,300);
  // inject offer on ch8 (edge pair) with nu=injNu
  q._moore26_incipient_set(X,X,X,8,1);
  {const p=q._moore26_state_pointer(),u8=new Uint8Array(q.wasmMemory.buffer);
   u8[p+((X*W+X)*W+X)*nb+OFF.incipNu+8]=injNu;}
  const e17_0=q._moore26_events(17);
  const rw=()=>{const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer);
    const b=p+((X*W+X)*W+X)*nb;let w=0;
    for(let c=0;c<26;c++)w+=u16[(b+OFF.winding>>1)+c];return w;};
  const w0=rw();
  const seen={};
  for(let t=0;t<400;t++){
    const p=q._moore26_state_pointer(),u8=new Uint8Array(q.wasmMemory.buffer);
    for(let z=10;z<=22;z++)for(let y=10;y<=22;y++)for(let x=10;x<=22;x++){
      const b=p+((z*W+y)*W+x)*nb;
      for(let c=6;c<18;c++){const pk=u8[b+OFF.packet+c];
        if(pk){const nu=u8[b+OFF.packetNu+c];seen[nu]=(seen[nu]||0)+pk;}}}
    q._moore26_tick();
  }
  const top=Object.keys(seen).map(Number).sort((a,b)=>seen[b]-seen[a]).slice(0,4).map(k=>`${k}:${seen[k]}`).join(' ');
  console.log(`rx w=${rxW} (gap=${rxW>>2}) + inject nu=${injNu}: ev17=${q._moore26_events(17)-e17_0} | winding ${w0}->${rw()} | emitted pk-nu: ${top||'-'}`);
};
await trial(400,100);  // in-band: expect stim -> clone pair at nu100
await trial(400,50);   // out-of-band at same receiver
await trial(200,50);   // in-band for w200 receiver (gap=50)
await trial(200,100);  // out-of-band for w200
