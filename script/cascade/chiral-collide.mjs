// chiral-collide.mjs — the chiral collision arm.  moore26's own
// rule: "same bondPar sign can't co-occupy; bondPar=0 merges
// freely (no chirality = no identity)" — the head-on fusion in
// incip-probe was the ABSENCE of chirality, not generic contact
// physics.  With qParCore ON and members carrying bondPar!=0:
//   same-sign: hops landing on massed like-handed occupancy are
//     REFUSED (ev76) — Pauli at the composite level.
//   opposite:  range-2 face-axis annihilation (scar burn).
//   par=0:     baseline — should reproduce the fusion.
//
// MEASURED (dca13c9): head-on same-sign still fuses (ev76=0) —
// simultaneous co-landing beats the occupancy check.  Gemini's
// parity refinement: the gap closes 2 cells/tick, so
//   EVEN initial gap -> both aim at the same EMPTY midpoint
//     (co-land, fuse, no refusal possible)
//   ODD initial gap -> each aims at the other's OCCUPIED cell
//     (simultaneous ev76 on both wings — bounce/stall/deflect?)
// --bsh=N shifts B along the diagonal by N to flip gap parity.
//
// --geo=:
//   headon  same {1,1,0} lane converging (--bsh parity offset)
//   glance  A +{1,1,0} vs B -{1,-1,0} (pair4) crossing at 90deg
//   parked  A driven into stationary same-sign B (the measured
//           non-destructive contact: refusal interface + co-move)
//
// --geo=headon --par=0|same|opp --bsh=N --ticks=20
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES} from '../rellink/lib/rlcore.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const GEO=ARG.geo||'headon', PAR=ARG.par||'same',
      BSH=parseInt(ARG.bsh||'0'), TICKS=parseInt(ARG.ticks||'20');
const W=64, C=W/2;
const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
if(PAR!=='0') q._moore26_parcore_set(1);

const seedW=(cx,cy,dir,bp,pair)=>{
  const mem=[];
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,cy,C,c,64);
  for(const x of[cx-2,cx,cx+2]){
    q._moore26_mass_set(x,cy,C,200);
    if(dir)q._moore26_momentum_at_set(x,cy,C,pair,3200*dir);
    if(bp)q._moore26_bondpar_set(x,cy,C,bp);
    mem.push([x,cy,C]);}
  return mem;};

const bpA=PAR==='0'?0:+1, bpB=PAR==='0'?0:PAR==='opp'?-1:+1;
let memA,memB;
if(GEO==='headon'){memA=seedW(21,22,1,bpA,3);memB=seedW(37+BSH,38+BSH,-1,bpB,3);}
else if(GEO==='glance'){memA=seedW(21,22,1,bpA,3);memB=seedW(30+BSH,44,-1,bpB,4);}
else{memA=seedW(21,22,1,bpA,3);memB=seedW(31,30,0,bpB,3);}
const wA=memA.map(p=>({pos:[...p]})), wB=memB.map(p=>({pos:[...p]}));
console.log(`=== chiral-collide: geo=${GEO} par=${PAR} bsh=${BSH} (parcore=${PAR!=='0'?1:0}) ===`);
console.log(`  A bp=${bpA} @(${memA[1]}) pair3  B bp=${bpB} @(${memB[1]}) pair${GEO==='glance'?4:3}${GEO==='parked'?' parked':''}`);

const follow=last=>{
  let best=last.slice(),bm=q._moore26_mass_get(last[0],last[1],last[2]);
  for(let c=0;c<12;c++){
    const np=[last[0]+EDGES[c][0],last[1]+EDGES[c][1],last[2]+EDGES[c][2]];
    if(np[0]<0||np[1]<0||np[2]<0||np[0]>=W||np[1]>=W||np[2]>=W)continue;
    const m=q._moore26_mass_get(np[0],np[1],np[2]);
    if(m>bm){bm=m;best=np;}}
  return{pos:best,M:bm};};
const trackWing=mems=>{
  let M=0,pos=[0,0,0],mv=0;
  for(const m of mems){
    const f=follow(m.pos);M+=f.M;
    if(f.pos.some((v,i)=>v!==m.pos[i]))mv++;
    m.pos=f.pos;for(let k=0;k<3;k++)pos[k]+=f.pos[k];}
  return{pos:pos.map(v=>v/mems.length),M,mv};};

console.log('  t |    sep | mA/mB  | mvA/mvB | ev76 | cA/cB (cum hops)');
let hA=0,hB=0;
for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const tA=trackWing(wA),tB=trackWing(wB);
  if(tA.mv)hA++;if(tB.mv)hB++;
  const sep=Math.hypot(tA.pos[0]-tB.pos[0],tA.pos[1]-tB.pos[1],tA.pos[2]-tB.pos[2]);
  console.log(`${String(t).padStart(3)} | ${sep.toFixed(1).padStart(6)} | ${tA.M}/${tB.M} | ${tA.mv}/${tB.mv}     | ${ev(q,76)}   | ${hA}/${hB}`);
}
console.log('reading: ev76>0 = exclusion fired.  Odd-gap head-on:');
console.log('simultaneous mutual refusal — does the pair bounce,');
console.log('stall in place, or deflect onto side channels?');
