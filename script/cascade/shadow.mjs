// shadow — does a lump shade the bath for the body behind it?
// Directed ch6 beam at (12,16) rides the +diag through lump1
// (14..16,18..20) onto lump2 (20..22,24..26).
// Measure lump2's accumulated momentum[3] with lump1 present vs
// removed: the deficit is the shadow depth — the existence test
// for bath-mediated (Le Sage) pairwise force.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

function lump(cells,cx,cy){
  for(const[dx,dy]of cells){
    q._moore26_mass_set(cx+dx,cy+dy,16,2048);
    for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(cx+dx,cy+dy,16,c,w);
  }
}
const L2=[[0,0],[2,0],[0,2],[2,2]];
function mom2(){   // momentum[3] on lump2's box
  let s=0;
  for(let y=23;y<=27;y++)for(let x=19;x<=23;x++)
    s+=q._moore26_momentum_at_get(x,y,16,3);
  return s;
}
function heat2(){
  const p=q._moore26_state_pointer(),u16=U16();let s=0;
  for(let y=23;y<=27;y++)for(let x=19;x<=23;x++)
    s+=u16[(p+idx(x,y,16)*nb+OFF.heat)>>1];
  return s;
}
function run(tag,withL1){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  lump(L2,20,24);
  if(withL1)lump(L2,14,18);
  for(let t=0;t<400;t++){
    q._moore26_packet_set(12,16,16,6,255);q._moore26_packet_nu_set(12,16,16,6,80);
    q._moore26_tick();
  }
  console.log(tag.padEnd(8),'mom3@L2='+mom2(),' heat@L2='+heat2());
}
run('open',false);
run('shadowed',true);
