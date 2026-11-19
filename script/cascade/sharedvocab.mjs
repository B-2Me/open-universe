// sharedvocab — do two objects that exchange develop a shared
// spectral vocabulary on their FACING surfaces?
// Two lumps 10 cells apart on the {1,1,0} diagonal, specMem on.
// Census heard modes (incip w/ incipNu) per object, split facing-
// vs back-side cells, and report the nu histograms.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

function seedLump(cx,cy){
  for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]]){
    q._moore26_mass_set(cx+dx,cy+dy,16,2048);
    q._moore26_winding_set(cx+dx,cy+dy,16,6,150);
    q._moore26_winding_set(cx+dx,cy+dy,16,7,200);
    q._moore26_winding_set(cx+dx,cy+dy,16,8,120);
    q._moore26_winding_set(cx+dx,cy+dy,16,9,120);
  }
}
function modes(x0,x1){   // census incip modes in a box -> nu histogram
  const p=ptr(),u8=U8();const h={};
  for(let z=12;z<20;z++)for(let y=x0-3;y<x1+3;y++)for(let x=x0-3;x<x1+3;x++){
    if(y<0||y>31||x<0||x>31)continue;
    const b=p+idx(x,y,z)*nb;
    for(let c=0;c<26;c++){
      const n=u8[b+OFF.incip+c];if(!n)continue;
      const nu=u8[b+OFF.incipNu+c]&0x7f;if(!nu)continue;
      h[nu]=(h[nu]||0)+n;
    }
  }
  return h;
}
const fmt=h=>{
  const e=Object.entries(h).sort((a,b)=>b[1]-a[1]).slice(0,8);
  const tot=Object.values(h).reduce((s,v)=>s+v,0);
  return`tot=${tot} ${e.map(([n,v])=>`nu${n}:${v}`).join(' ')}`;
};

q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
q._moore26_spec_mem_set(typeof SPEC==='undefined'?255:SPEC);
q._moore26_bound_cond_set(1);
seedLump(14,14);            // A at (14..18)diag, B at (24..28)
seedLump(24,24);
for(let t=0;t<500;t++){
  for(let i=0;i<7;i++)q._moore26_heat_set(18+i,18+i,16,65535);
  q._moore26_tick();
}
{ // diagnostics: did anything move or emit?
  const p=ptr(),u8=U8(),u16=U16();
  let pk=0,mass=0,wind=0;const nh={};
  for(let i=0;i<32*32*32;i++){const b=p+i*nb;
    mass+=u16[(b+OFF.mass)>>1];
    for(let c=0;c<26;c++){const n=u8[b+OFF.packet+c];if(n){pk+=n;const nu=u8[b+OFF.packetNu+c];nh[nu]=(nh[nu]||0)+n;}
      wind+=u16[(b+OFF.winding+c*2)>>1];}}
  console.log('diag mass='+mass+' packets='+pk+' winding='+wind+' nuHist:',JSON.stringify(nh));
}
// facing = the half of each object's box toward the partner
console.log('A facing-B cells (x+y>34):',fmt(modes(19,23)));
console.log('A back cells    (x+y<=34):',fmt(modes(11,15)));
console.log('B facing-A cells (x+y<50):',fmt(modes(21,25)));
console.log('B back cells    (x+y>=50):',fmt(modes(27,31)));
