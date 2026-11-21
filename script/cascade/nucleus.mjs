import{loadM26,nodeOff}from'file:///C:/src/github.com/nater0000/open-universe/script/lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);

// cluster layouts: N lumps packed adjacent (spacing 1) around a center
const packN=N=>{
  // compact near-cubic packing offsets
  const off=[];
  for(let z=-3;z<=3;z++)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)
    off.push([x,y,z,x*x+y*y+z*z]);
  off.sort((a,b)=>a[3]-b[3]);
  return off.slice(0,N).map(o=>[o[0],o[1],o[2]]);
};
const clusters=[[16,16],[48,16],[16,48],[48,48]];
const Ns=[1,4,8,12];
Ns.forEach((N,i)=>{
  const[cx,cy]=clusters[i],offs=packN(N);
  for(const[dx,dy,dz]of offs){
    const x=cx+dx*2,y=cy+dy*2,z=32+dz*2;   // spacing 2: room for dress, still near-contact
    for(let c=6;c<18;c++)q._moore26_winding_set(x,y,z,c,300);
    q._moore26_mass_set(x,y,z,512);
    const b=q._moore26_state_pointer()+((z*W+y)*W+x)*nb;
    new Int8Array(q.wasmMemory.buffer)[b+OFF.bondPar]=127;   // same chirality -> exclusion
  }
});
const probe=(cx,cy)=>{
  const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer),u8=new Uint8Array(q.wasmMemory.buffer);
  let cells=[],dress=0,dr2=0;
  for(let z=24;z<40;z++)for(let y=cy-8;y<cy+8;y++)for(let x=cx-8;x<cx+8;x++){
    const b=p+((z*W+y)*W+x)*nb;
    const m=u16[(b+OFF.mass)>>1];
    if(m>32)cells.push([x,y,z,m]);
    for(let c=6;c<18;c+=2)if(u16[(b+OFF.winding>>1)+c]>=64){dress++;dr2+=(x-cx)**2+(y-cy)**2+(z-32)**2;break;}
  }
  if(!cells.length)return{n:0};
  const mx=cells.reduce((s,c)=>s+c[0]*c[3],0)/cells.reduce((s,c)=>s+c[3],0);
  const my=cells.reduce((s,c)=>s+c[1]*c[3],0)/cells.reduce((s,c)=>s+c[3],0);
  const mz=cells.reduce((s,c)=>s+c[2]*c[3],0)/cells.reduce((s,c)=>s+c[3],0);
  let rms=0,mtot=0;for(const[x,y,z,m]of cells){rms+=m*((x-mx)**2+(y-my)**2+(z-mz)**2);mtot+=m;}
  return{n:cells.length,mtot,rms:Math.sqrt(rms/mtot),dress,drad:Math.sqrt(dr2/Math.max(1,dress))};
};
console.log('cluster | t | lumps | mass | massRMS | dressCells | dressRadius');
for(let t=0;t<=400;t++){
  if(t%100===0&&t>0){
    Ns.forEach((N,i)=>{
      const r=probe(...clusters[i]);
      if(r.n)console.log(`N=${N} t${t} lumps=${r.n} M=${r.mtot} mRMS=${r.rms.toFixed(2)} dress=${r.dress} dR=${r.drad.toFixed(2)} R/N^1/3=${(r.rms/Math.cbrt(r.n)).toFixed(2)}`);
    });
    console.log('---');
  }
  q._moore26_tick();
}
