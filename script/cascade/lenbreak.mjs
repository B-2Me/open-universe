import{loadM26}from'file:///C:/src/github.com/nater0000/open-universe/script/lib/m26.mjs';
const q=await loadM26();
const W=48;
console.log('Lseed  endMass(L)  endMass(R)  predicted 64*(len-1)');
for(const L of[13,15,18,21,24]){
  q._moore26_init(W,W,W);
  q._moore26_confine_set(200);q._moore26_catch_gate_set(2);q._moore26_evap_shift_set(0);
  const x0=6,y0=30,z=24;
  for(let k=0;k<L;k++){
    q._moore26_winding_set(x0+k,y0+k,z,6,200);
    q._moore26_winding_set(x0+k,y0+k,z,7,200);
  }
  q._moore26_mass_set(x0-1,y0-1,z,64);
  q._moore26_mass_set(x0+L,y0+L,z,64);
  let done=false;
  for(let t=0;t<80&&!done;t++){
    q._moore26_tick();
    // break detection: scan diagonal region for mass > 200
    for(let k=-2;k<L+3&&!done;k++){
      const m=q._moore26_mass_get(x0+k,y0+k,z);
      if(m>200){
        // find both endpoint-side maxima
        let hi=0,lo=0;
        for(let kk=-2;kk<L+3;kk++){
          const mm=q._moore26_mass_get(x0+kk,y0+kk,z);
          if(kk<L/2)hi=Math.max(hi,mm);else lo=Math.max(lo,mm);
        }
        console.log(`${L}   ${hi}   ${lo}   (${64*(L-1)})  broke@t${t}`);
        done=true;
      }
    }
  }
  if(!done)console.log(`${L}   no break in 80t`);
}
