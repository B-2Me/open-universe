// lanedrag — is motion-drag medium or internal?
// Same 4-cell lump, same demo kick. Three substrates:
//   virgin : empty lattice ahead
//   lane   : ch6/ch7 winding paved along the +diag path (rails?)
//   cross  : ch8/ch9 winding paved along the path (wrong-direction control)
// Track: centroid drift + total momentum[3] magnitude on lump cells
// (does momentum transfer to the medium or just decay in place?)
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const CELLS=[[0,0],[2,0],[0,2],[2,2]],LX=8,LY=14;

function lump(){
  for(const[dx,dy]of CELLS){
    q._moore26_mass_set(LX+dx,LY+dy,16,2048);
    for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(LX+dx,LY+dy,16,c,w);
  }
}
function pave(chs){   // winding lane along the lump's +diag path
  for(let d=6;d<=16;d++)for(const c of chs)
    q._moore26_winding_set(LX+d,LY+d,16,c,220);
}
function kick(){
  const C=LX+2;
  for(let dz=-1;dz<=1;dz++)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const kx=C+dx,ky=LY+2+dy,kz=16+dz,odd=((kx+ky+kz)&1)!==0;
    q._moore26_momentum_at_set(kx,ky,kz,3,odd?3200:400);
  }
  q._moore26_momentum_set(255);
}
function stats(){
  const p=q._moore26_state_pointer(),u16=U16();
  let m=0,cs=0,pm=0;
  for(let y=10;y<=24;y++)for(let x=4;x<=30;x++){
    const b=p+idx(x,y,16)*nb,mm=u16[(b+OFF.mass)>>1];
    m+=mm;cs+=mm*(x+y);
    pm+=Math.abs(q._moore26_momentum_at_get(x,y,16,3));
  }
  return{m,cen:m?cs/m:0,pm};
}
function run(tag,paveFn){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  lump();if(paveFn)paveFn();kick();
  const c0=stats().cen;
  const out=[];
  for(let t=1;t<=400;t++){
    q._moore26_tick();
    if(t%80===0){const s=stats();out.push(`t${t}:d=${(s.cen-c0).toFixed(2)} pm=${s.pm}`);}
  }
  console.log(tag.padEnd(7),out.join('  '));
}
run('virgin',null);
run('lane',()=>pave([6,7]));
run('cross',()=>pave([8,9]));
run('offset',()=>{   // parallel lane 6 cells OFF the path
  for(let d=6;d<=16;d++)for(const c of[6,7])
    q._moore26_winding_set(LX+d+3,LY+d-3,16,c,220);
});
