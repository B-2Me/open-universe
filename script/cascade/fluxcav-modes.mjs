import { loadM26, initM26, nodeOff } from '../lib/m26.mjs';
const q = await loadM26();
const OFF = nodeOff(q);
const W=64,N=W,idx=(x,y,z)=>x+y*N+z*N*N,nb=q._moore26_node_size();
const I16=()=>new Int16Array(q.wasmMemory.buffer);
/* map u_in/u_out over (L, T0): a resonance ridge along
 * lambda(T0) = 2L/n proves discrete cavity modes control
 * transmission, not absorption. */
let rs0=1;
console.log('      T0=32  T0=48  T0=64  T0=96');
for (const L of [4,6,8,10,12,16,20]) {
  const row=[];
  for (const T0 of [32,48,64,96]) {
    initM26(q,W,W,W);
    q._moore26_vac_pol_set(3);q._moore26_field_react_set(0);
    q._moore26_wall_press_set(0);q._moore26_wall_stall_set(0);q._moore26_momentum_set(255);
    const wire=[];for(let k=0;k<40;k++)wire.push([12+k,12+k,16]);
    for(const c of wire){q._moore26_winding_set(...c,6,64);q._moore26_winding_set(...c,7,64);}
    const i1=12,i2=i1+L,KAP=0.3,AMP=400;
    let rs=rs0;const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
    const interior=wire.slice(i1+1,i2), exterior=wire.slice(1,i1).concat(wire.slice(i2+1,39));
    /* exterior excludes the driven end links — their forced
     * fluxV^2 (~3*AMP^2) inflated u_out 1.5-1.7x and GREW with L,
     * faking an L-trend (audit catch, fluxcasimir3) */
    const clamp=(c)=>{for(let a=0;a<3;a++){
      q._moore26_flux_set(...c,a,Math.round(q._moore26_flux_get(...c,a)*(1-KAP)));
      q._moore26_fluxv_set(...c,a,Math.round(q._moore26_fluxv_get(...c,a)*(1-KAP)));}};
    let eIn=0,eOut=0,n=0;
    for(let t=1;t<=350;t++){
      for(let a=0;a<3;a++){
        const drv=AMP*Math.sin(2*Math.PI*t/T0+a*2.1);
        q._moore26_fluxv_set(...wire[0],a,Math.round(drv));
        q._moore26_fluxv_set(...wire[39],a,Math.round(drv));
      }
      clamp(wire[i1]);clamp(wire[i2]);
      q._moore26_tick();
      if(t>130){
        const p=q._moore26_state_pointer(),i16=I16();
        const fv2=(c)=>{const b=p+idx(...c)*nb;let s=0;
          for(let a=0;a<3;a++){const v=i16[(b+OFF.fluxV+2*a)>>1];s+=v*v;}return s;};
        for(const c of interior)eIn+=fv2(c);
        for(const c of exterior)eOut+=fv2(c);
        n++;
      }
    }
    row.push((eIn/(interior.length||1)/(eOut/exterior.length||1)).toFixed(3));
  }
  console.log(`  L=${String(L).padStart(2)}   ${row.join('   ')}`);
}
