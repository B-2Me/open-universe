// selfpave — does a lump wear the ground it crosses? If yes,
// each successive kick in the same direction should go farther:
// the body paves its own rails. Kick -> crawl -> re-kick x5,
// track per-kick displacement + winding deposited on the path.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const CELLS=[[0,0],[2,0],[0,2],[2,2]],LX=8,LY=14;

q._moore26_init(32,32,32);
q._moore26_mode_ledger_set(1);
for(const[dx,dy]of CELLS){
  q._moore26_mass_set(LX+dx,LY+dy,16,2048);
  for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
    q._moore26_winding_set(LX+dx,LY+dy,16,c,w);
}
function cen(){
  const p=q._moore26_state_pointer(),u16=U16();
  let m=0,cx=0,cy=0;
  for(let y=10;y<=24;y++)for(let x=4;x<=30;x++){
    const b=p+idx(x,y,16)*nb,mm=u16[(b+OFF.mass)>>1];
    m+=mm;cx+=mm*x;cy+=mm*y;
  }
  return m?{x:cx/m,y:cy/m,s:(cx+cy)/m}:{x:0,y:0,s:0};
}
function kick(){   // recentered on the lump's live centroid
  const c=cen(),K=Math.round(c.x),J=Math.round(c.y);
  for(let dz=-1;dz<=1;dz++)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const kx=K+dx,ky=J+dy,kz=16+dz,odd=((kx+ky+kz)&1)!==0;
    q._moore26_momentum_at_set(kx,ky,kz,3,odd?3200:400);
  }
  q._moore26_momentum_set(255);
}
function wear(){   // winding on the path cells the lump crossed
  const p=q._moore26_state_pointer(),u16=U16();
  let w6=0,w7=0;
  for(let d=6;d<=16;d++){const b=p+idx(LX+d,LY+d,16)*nb;
    w6+=u16[(b+OFF.winding+6*2)>>1];w7+=u16[(b+OFF.winding+7*2)>>1];}
  return{w6,w7};
}
console.log('pre-wear:',JSON.stringify(wear()));
const c0=cen().s;
for(let k=1;k<=5;k++){
  kick();
  for(let t=0;t<150;t++)q._moore26_tick();
  console.log('kick',k,' cumDrift='+(cen().s-c0).toFixed(2),
    ' pathWear:',JSON.stringify(wear()));
}
