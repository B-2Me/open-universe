// lpar-probe.mjs — member-position dump for the chiral-lump flyby
// (does wing A deflect past an excluded lump or stall on it?)
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES} from '../rellink/lib/rlcore.mjs';
const W=64,C=W/2;
const q=await loadM26();initM26(q,W,W,W);
q._moore26_momentum_set(255);q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);q._moore26_parcore_set(1);
const seed=(cx,cy,dir,bp)=>{const mem=[];
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++)q._moore26_winding_set(kx,cy,C,c,64);
  for(const x of[cx-2,cx,cx+2]){
    q._moore26_mass_set(x,cy,C,200);
    q._moore26_momentum_at_set(x,cy,C,3,3200*dir);
    if(bp)q._moore26_bondpar_set(x,cy,C,bp);mem.push([x,cy,C]);}
  return mem;};
let ln=0;
for(let dz=-3;dz<=3;dz++)for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
  if(dx*dx+dy*dy+dz*dz>9)continue;
  const x=33+dx,y=38+dy,z=C+dz;
  q._moore26_mass_set(x,y,z,256);
  for(let e=3;e<6;e++){q._moore26_winding_set(x,y,z,2*e,96);
                     q._moore26_winding_set(x,y,z,2*e+1,96);}
  q._moore26_bondpar_set(x,y,z,1);ln++;}
console.log('lump cells:',ln);
const wA=seed(25,30,1,1).map(p=>({pos:[...p]}));
const wB=seed(35,30,-1,1).map(p=>({pos:[...p]}));
const follow=last=>{
  let best=last.slice(),bm=q._moore26_mass_get(...last);
  for(let c=0;c<12;c++){
    const np=[last[0]+EDGES[c][0],last[1]+EDGES[c][1],last[2]+EDGES[c][2]];
    if(np.some(v=>v<0||v>=W))continue;
    const m=q._moore26_mass_get(...np);if(m>bm){bm=m;best=np;}}
  return{pos:best,M:bm};};
for(let t=1;t<=24;t++){
  q._moore26_tick();
  const sA=wA.map(m=>{const f=follow(m.pos);m.pos=f.pos;return f;});
  console.log(String(t).padStart(2),
    'A:',sA.map(s=>`(${s.pos.join(',')})${s.M}`).join(' '),
    'ev76='+ev(q,76));
}
