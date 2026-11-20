// ledgeraudit — full-register ledger census on the cavity config.
// The runaway minted 58x seed mass. If the TOTAL ledger (mass +
// winding + heat + packets + massFlight + incip + strain) stays
// bounded, the "explosion" is register-shuffling; if the total
// itself grows, some conversion mints net energy. Per-register
// series shows which conversion pays and which is free.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const nb=q._moore26_node_size();
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const LO=12,HI=19,ILO=14,IHI=17;
function census(){
  const p=q._moore26_state_pointer(),u8=U8(),u16=U16();
  let mass=0,wind=0,heat=0,pk=0,mf=0,inc=0,strain=0,cells=0;
  for(let i=0;i<32*32*32;i++){
    const b=p+i*nb;
    mass+=u16[(b+OFF.mass)>>1];heat+=u16[(b+OFF.heat)>>1];
    strain+=u16[(b+OFF.strainBank)>>1];
    let live=u16[(b+OFF.mass)>>1];
    for(let c=0;c<26;c++){
      wind+=u16[(b+OFF.winding+c*2)>>1];
      mf+=u16[(b+OFF.massFlight+c*2)>>1];
      pk+=u8[b+OFF.packet+c];
      const ic=u8[b+OFF.incip+c];inc+=ic;live+=ic;
    }
    if(live)cells++;
  }
  const tot=mass+wind+heat+pk+mf+inc+strain;
  return{mass,wind,heat,pk,mf,inc,strain,cells,tot};
}
q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
q._moore26_evap_shift_set(2);q._moore26_confine_set(100);
q._moore26_wearsplit_set(typeof SPLIT==='undefined'||SPLIT?1:0);
for(let z=LO;z<=HI;z++)for(let y=LO;y<=HI;y++)for(let x=LO;x<=HI;x++){
  const w=(x===LO||x===HI||y===LO||y===HI||z===LO||z===HI);
  if(w)q._moore26_mass_set(x,y,z,256);
}
for(let z=ILO;z<=IHI;z++)for(let y=ILO;y<=IHI;y++)for(let x=ILO;x<=IHI;x++)
  q._moore26_mass_set(x,y,z,128);
console.log('t | mass wind heat pk mf inc strain cells | TOTAL');
console.log(0,census());
for(let t=1;t<=600;t++){q._moore26_tick();
  if([25,50,75,100,150,200,300,400,500,600].includes(t)){
    const c=census();
    console.log(t,'|',c.mass,c.wind,c.heat,c.pk,c.mf,c.inc,c.strain,c.cells,'|',c.tot,
      '| ev23='+q._moore26_events(23),'ev4='+q._moore26_events(4),
      'ev9='+q._moore26_events(9),'ev20='+q._moore26_events(20));
  }
}
