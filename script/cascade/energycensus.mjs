// energycensus — partition the total ledger into the six energy
// forms over time, in two runs:
//   radiate: hot bath alone — energy cycles flight<->thermalized
//   object : committed lump under beam — negotiation/banked spike
//            should precede any commitment (the "closing stream")
// forms: flight (packet*nu + massFlight), nego (incip*nu),
//        commit (winding + mass), bank (strainBank),
//        field (well), therm (heat)
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const N=32;
const sz=()=>q._moore26_node_size();
const ptr=()=>q._moore26_state_pointer();

function census(){
  const p=ptr(),U8=new Uint8Array(q.wasmMemory.buffer),
        U16=new Uint16Array(q.wasmMemory.buffer),nb=sz();
  const f={flight:0,nego:0,commit:0,bank:0,field:0,therm:0,mass:0};
  for(let i=0;i<N*N*N;i++){
    const b=p+i*nb;
    for(let c=0;c<26;c++){
      f.flight+=U8[b+OFF.packet+c]*U8[b+OFF.packetNu+c];
      f.flight+=U16[(b+OFF.massFlight)/2+c];
      f.nego+=U8[b+OFF.incip+c]*(U8[b+OFF.incipNu+c]&0x7f);
      f.commit+=U16[(b+OFF.winding)/2+c];
    }
    f.mass+=U16[(b+OFF.mass)/2];
    f.bank+=U16[(b+OFF.strainBank)/2];
    f.field+=U16[(b+OFF.well)/2];
    f.therm+=U16[(b+OFF.heat)/2];
  }
  f.commit+=f.mass;
  return f;
}
const row=(t,f)=>{
  const tot=f.flight+f.nego+f.commit+f.bank+f.field+f.therm||1;
  const pc=v=>(100*v/tot).toFixed(1).padStart(5);
  console.log(`t${String(t).padStart(4)} | flight ${pc(f.flight)}% nego ${pc(f.nego)}% commit ${pc(f.commit)}% bank ${pc(f.bank)}% field ${pc(f.field)}% therm ${pc(f.therm)}% | mass ${f.mass} tot ${tot}`);
};

const SC=process.argv[2]||'radiate';
q._moore26_init(N,N,N);
q._moore26_mode_ledger_set(1);

if(SC==='tube'){
  // two mass cores + saturated winding tube on the {1,1,0} edge
  // pair (ch6/7) — string-break mints +128 mass per endpoint:
  // the committed->mass channel, formation in a bottle
  const c0=16,h=7;
  q._moore26_mass_set(c0-h,c0-h,c0,512);
  q._moore26_mass_set(c0+h,c0+h,c0,512);
  for(let i=-h;i<=h;i++){
    q._moore26_winding_set(c0+i,c0+i,c0,6,128);
    q._moore26_winding_set(c0+i,c0+i,c0,7,128);
  }
  row(-1,census());
  for(let t=0;t<300;t++){q._moore26_tick();if(t%20<1)row(t,census());}
}else if(SC==='radiate'){
  // hot pocket -> thermal re-emission fills flight, decay returns it
  q._moore26_heat_set(16,16,16,60000);
  for(let t=0;t<200;t++){q._moore26_tick();if(t%20<1)row(t,census());}
}else{
  // anchor lump: 2x2 mass + committed winding; beam feeds it on ch6
  for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]]){
    q._moore26_mass_set(16+dx,16+dy,16,2048);
    q._moore26_winding_set(16+dx,16+dy,16,6,150);
    q._moore26_winding_set(16+dx,16+dy,16,7,200);
    q._moore26_winding_set(16+dx,16+dy,16,8,120);
    q._moore26_winding_set(16+dx,16+dy,16,9,120);
  }
  const idx=(x,y,z)=>(x&(N-1))+((y&(N-1))<<5)+((z&(N-1))<<10);
  const u8=()=>new Uint8Array(q.wasmMemory.buffer);
  const put=(x,y,z,fid,v)=>{u8()[ptr()+idx(x,y,z)*sz()+fid]=v;};
  for(let t=0;t<300;t++){
    // sustained ch6 beam upstream of the lump
    for(const[ux,uy]of[[11,12],[12,12],[13,13],[11,13]]){
      put(ux,uy,16,OFF.packet+6,120);put(ux,uy,16,OFF.packetNu+6,32);
      if(t===0)q._moore26_heat_set(ux,uy,16,1);
    }
    q._moore26_tick();
    if(t%20<1)row(t,census());
  }
}
