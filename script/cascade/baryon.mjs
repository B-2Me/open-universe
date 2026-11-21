import{loadM26,nodeOff}from'file:///C:/src/github.com/nater0000/open-universe/script/lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q),nb=q._moore26_node_size();
const W=64,D=64;
q._moore26_init(W,W,D);
q._moore26_mode_ledger_set(1);q._moore26_confine_set(200);
q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
q._moore26_evap_shift_set(0);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
const packN=N=>{
  const off=[];
  for(let z=-3;z<=3;z++)for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++)
    off.push([x,y,z,x*x+y*y+z*z]);
  off.sort((a,b)=>a[3]-b[3]);
  return off.slice(0,N).map(o=>[o[0],o[1],o[2]]);
};
const clusters=[[14,32],[30,32],[46,32],[58,32]];
const Ns=[1,2,3,6];
Ns.forEach((N,i)=>{
  const[cx,cy]=clusters[i],offs=packN(N);
  for(const[dx,dy,dz]of offs){
    const x=cx+dx*2,y=cy+dy*2,z=32+dz*2;
    for(let c=6;c<18;c++)q._moore26_winding_set(x,y,z,c,300);
    q._moore26_mass_set(x,y,z,512);
    new Int8Array(q.wasmMemory.buffer)[q._moore26_state_pointer()+((z*W+y)*W+x)*nb+OFF.bondPar]=127;
  }
});
// full-dress census: mass cells, committed cells (winding>=64 any ch), incipient cloud cells
const probe=(cx,cy)=>{
  const p=q._moore26_state_pointer(),u16=new Uint16Array(q.wasmMemory.buffer),u8=new Uint8Array(q.wasmMemory.buffer);
  let mcells=[],mTot=0,dc=[],ic=0;
  for(let z=24;z<40;z++)for(let y=cy-10;y<cy+10;y++)for(let x=cx-10;x<cx+10;x++){
    const b=p+((z*W+y)*W+x)*nb;
    const m=u16[(b+OFF.mass)>>1];
    if(m>32){mcells.push([x,y,z,m]);mTot+=m;}
    let w=0;for(let c=6;c<18;c++)w+=u16[(b+OFF.winding>>1)+c];
    if(w>=128)dc.push([x,y,z,w]);
    for(let c=0;c<26;c++)ic+=u8[b+OFF.incip+c];
  }
  const rmsOf=(cells,wt)=>{
    if(!cells.length)return 0;
    const s=cells.reduce((a,c)=>a+c[3],0);
    const mx=cells.reduce((a,c)=>a+c[0]*c[3],0)/s,my=cells.reduce((a,c)=>a+c[1]*c[3],0)/s,mz=cells.reduce((a,c)=>a+c[2]*c[3],0)/s;
    return Math.sqrt(cells.reduce((a,c)=>a+c[3]*((c[0]-mx)**2+(c[1]-my)**2+(c[2]-mz)**2),0)/s);
  };
  return{n:mcells.length,mtot:mTot,mrms:rmsOf(mcells,1),dn:dc.length,drms:rmsOf(dc,1),ic};
};
console.log('N | t | lumps M mRMS | dressN dRMS | incips | M/N M-GeV(@0.5) M-GeV(@1.4)');
for(let t=0;t<=800;t++){
  if((t===200||t===400||t===800)){
    Ns.forEach((N,i)=>{
      const r=probe(...clusters[i]);
      console.log(`N=${N} t${t} L=${r.n} M=${r.mtot} mRMS=${r.mrms.toFixed(2)} dress=${r.dn}@R${r.drms.toFixed(2)} ic=${r.ic} | ${(r.mtot/N).toFixed(0)}u ${(r.mtot*0.0005).toFixed(2)}GeV ${(r.mtot*0.0014).toFixed(2)}GeV`);
    });
    console.log('---');
  }
  q._moore26_tick();
}
