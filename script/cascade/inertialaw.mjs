// inertialaw — same impulse, different mass: does a lump's
// translation rate scale ~1/mass (real inertial law) or is it
// a threshold/no-motion phenomenon?
// Kick momentum[3]=K on every mass cell of the lump at t=0,
// measure centroid drift over 300t for 4-cell vs 8-cell lumps.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

function lump(cells,cx,cy){
  for(const[dx,dy]of cells){
    q._moore26_mass_set(cx+dx,cy+dy,16,2048);
    q._moore26_winding_set(cx+dx,cy+dy,16,6,150);
    q._moore26_winding_set(cx+dx,cy+dy,16,7,200);
    q._moore26_winding_set(cx+dx,cy+dy,16,8,120);
    q._moore26_winding_set(cx+dx,cy+dy,16,9,120);
  }
}
function cen(x0,x1,y0,y1){
  const p=q._moore26_state_pointer(),u16=U16();
  let m=0,cs=0;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    const b=p+idx(x,y,16)*nb,mm=u16[(b+OFF.mass)>>1];
    m+=mm;cs+=mm*(x+y);
  }
  return m?cs/m:0;
}
function trial(tag,cells,cx0){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  const cy=14,lx=cx0;
  lump(cells,lx,cy);
  const C=lx+2;
  for(let dz=-1;dz<=1;dz++)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const kx=C+dx,ky=cy+2+dy,kz=16+dz,odd=((kx+ky+kz)&1)!==0;
    q._moore26_momentum_at_set(kx,ky,kz,3,odd?3200:400);
  }
  q._moore26_momentum_set(255);
  const c0=cen(4,30,10,22);
  let track=[];
  for(let t=0;t<300;t++){q._moore26_tick();
    if(t%100===99)track.push((cen(4,30,10,22)-c0).toFixed(2));}
  const mass=cells.length*2048;
  console.log(tag,'mass='+mass,'kick=demo','drift(x+y):',track.join(' , '));
}
// 4-cell lump (2x2) vs 8-cell (2x4) — same per-cell kick
trial('small',[[0,0],[2,0],[0,2],[2,2]],8);
trial('big',[[0,0],[2,0],[0,2],[2,2],[4,0],[4,2],[6,0],[6,2]],8);
