// pushbath — does a shared bath move two lumps?
// A at (14..18)diag, B at (24..28)diag on the {1,1,0} pair (momentum[3]).
// Three baths: GAP (radiation between them — pushes apart if momentum
// transfers, pulls together if shadowing dominates), OUTER (behind each
// lump — pushes both toward the gap), NONE (control).
// Measure: signed momentum[3] sum per lump, mass centroid drift, heat.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const U32=()=>new Uint32Array(q.wasmMemory.buffer);

function seedLump(cx,cy){
  for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]]){
    q._moore26_mass_set(cx+dx,cy+dy,16,2048);
    q._moore26_winding_set(cx+dx,cy+dy,16,6,150);
    q._moore26_winding_set(cx+dx,cy+dy,16,7,200);
    q._moore26_winding_set(cx+dx,cy+dy,16,8,120);
    q._moore26_winding_set(cx+dx,cy+dy,16,9,120);
  }
}
// census over a lump's box -> {mom3, mass, cx(+y) centroid, heat}
function census(x0,x1){
  const p=q._moore26_state_pointer(),u16=U16();
  let m3=0,m=0,cs=0,h=0,n=0;
  for(let z=14;z<18;z++)for(let y=x0-2;y<x1+3;y++)for(let x=x0-2;x<x1+3;x++){
    if(x<0||x>31||y<0||y>31)continue;
    const b=p+idx(x,y,z)*nb;
    const mm=u16[(b+OFF.mass)>>1];
    m+=mm;cs+=mm*(x+y);h+=u16[(b+OFF.heat)>>1];
    m3+=q._moore26_momentum_at_get(x,y,z,3);n++;
  }
  return{m3,m,cen:m?(cs/m).toFixed(2):0,h};
}
function run(tag,bath){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  q._moore26_momentum_set(255);   // drift ON — deposited momentum can move
  seedLump(14,14);seedLump(24,24);
  const A0=census(11,19),B0=census(21,29);
  for(let t=0;t<300;t++){
    bath();
    q._moore26_tick();
  }
  const A=census(11,19),B=census(21,29);
  // +m3 on A = pushed +diag (toward B); +m3 on B = pushed +diag (away)
  const push=(a,b)=>`m3 A=${a.m3} B=${b.m3}`;
  console.log(tag.padEnd(6),
    push(A,B).padEnd(20),
    'dcen A='+(A.cen-A0.cen).toFixed(2),'B='+(B.cen-B0.cen).toFixed(2),
    'heatA='+A.h,'heatB='+B.h,'massA='+A.m,'massB='+B.m);
}
run('none',()=>{});
run('gap',()=>{for(let i=0;i<5;i++)q._moore26_heat_set(19+i,19+i,16,65535);});
run('outer',()=>{for(let i=0;i<4;i++){
  q._moore26_heat_set(9+i,9+i,16,65535);
  q._moore26_heat_set(28+i,28+i,16,65535);}});
