import{loadM26,nodeOff}from'file:///C:/src/github.com/nater0000/open-universe/script/lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=32,D=32,z=16;
q._moore26_init(W,W,D);
q._moore26_confine_set(200);q._moore26_catch_gate_set(2);q._moore26_evap_shift_set(0);
q._moore26_vac_rate_set(0);q._moore26_grav_rad_set(0);
const L=14,x0=8,y0=16;
for(let k=0;k<L;k++){
  q._moore26_winding_set(x0+k,y0+k,z,6,200);
  q._moore26_winding_set(x0+k,y0+k,z,7,200);
}
q._moore26_mass_set(x0-1,y0-1,z,64);
q._moore26_mass_set(x0+L,y0+L,z,64);
console.log('seed check mass=',q._moore26_mass_get(x0-1,y0-1,z));

const census=()=>{
  const p=q._moore26_state_pointer();
  const u8=new Uint8Array(q.wasmMemory.buffer),u16=new Uint16Array(q.wasmMemory.buffer),i16=new Int16Array(q.wasmMemory.buffer);
  let windTube=0,windAll=0,mass=0,mf=0,cf=0,heat=0,pkE=0;
  for(let s=0;s<W*W*D;s++){
    const b=p+s*nb;
    for(let c=0;c<26;c++){
      windAll+=u16[(b+OFF.winding>>1)+c];
      mf+=u16[(b+OFF.massFlight>>1)+c];
      const cfv=i16[(b+OFF.chargeFlight>>1)+c];cf+=cfv<0?-cfv:cfv;
      const pk=u8[b+OFF.packet+c];if(pk)pkE+=pk*u8[b+OFF.packetNu+c];
    }
    mass+=u16[(b+OFF.mass)>>1];heat+=u16[(b+OFF.heat)>>1];
    // tube band: cells within 1 of the diagonal line x0..x0+L at y=x-x0+y0
    const si=s,x=si%W,y=(si>>5)%W,zz=si>>10;
    if(zz===z&&y-(x-x0+y0)>=-1&&y-(x-x0+y0)<=1&&x>=x0-2&&x<=x0+L+2)
      windTube+=u16[(b+OFF.winding>>1)+6]+u16[(b+OFF.winding>>1)+7];
  }
  return{windTube,windAll,mass,mf,cf,heat,pkE};
};
const c0=census();
console.log(`BEFORE tubeW=${c0.windTube} allW=${c0.windAll} mass=${c0.mass}`);
for(let t=0;t<40;t++){
  q._moore26_tick();
  if(t<2||t===5||t===20||t===39){
    const c=census();
    console.log(`t${String(t).padStart(3)} tubeW=${c.windTube} mass=${c.mass} mf=${c.mf} |cf|=${c.cf} heat=${c.heat} pkE=${c.pkE} | drained=${c0.windTube-c.windTube} released=${c.mass+c.mf+c.cf-128}`);
  }
}
