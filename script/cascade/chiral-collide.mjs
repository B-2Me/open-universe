// chiral-collide.mjs — the chiral collision arm.  moore26's own
// rule: "same bondPar sign can't co-occupy; bondPar=0 merges
// freely (no chirality = no identity)" — the head-on fusion in
// incip-probe was the ABSENCE of chirality, not generic contact
// physics.  With qParCore ON and members carrying bondPar!=0:
//   same-sign: hops landing on massed like-handed occupancy are
//     REFUSED (ev76) — Pauli at the composite level.  Candidate
//     non-destructive two-body contact channel (stall/bounce/
//     deflect instead of fuse).
//   opposite:  range-2 face-axis annihilation (scar burn).
//   par=0:     baseline — should reproduce the fusion.
//
// Members get bondpar_set; parcore_set(1) enables exclusion.
// Per-member provenance tracking (argmax over {last}+{last+edge}).
//
// --geo=headon|pass --par=0|same|opp [--ticks=20]
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES} from '../rellink/lib/rlcore.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const GEO=ARG.geo||'headon', PAR=ARG.par||'same', TICKS=parseInt(ARG.ticks||'20');
const W=64, C=W/2;
const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
if(PAR!=='0') q._moore26_parcore_set(1);

const seedW=(cx,cy,dir,bp)=>{
  const mem=[];
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,cy,C,c,64);
  for(const x of[cx-2,cx,cx+2]){
    q._moore26_mass_set(x,cy,C,200);
    q._moore26_momentum_at_set(x,cy,C,3,3200*dir);
    if(bp)q._moore26_bondpar_set(x,cy,C,bp);
    mem.push([x,cy,C]);}
  return mem;};

let memA,memB;
const bpA=PAR==='0'?0:+1, bpB=PAR==='0'?0:PAR==='opp'?-1:+1;
if(GEO==='headon'){memA=seedW(21,22,1,bpA);memB=seedW(37,38,-1,bpB);}
else{memA=seedW(21,22,1,bpA);memB=seedW(41,34,-1,bpB);}
const wA=memA.map(p=>({pos:[...p]})), wB=memB.map(p=>({pos:[...p]}));
console.log(`=== chiral-collide: geo=${GEO} par=${PAR} (parcore=${PAR!=='0'?1:0}) ===`);
console.log(`  A bondPar=+1 @(${memA[1]})  B bondPar=${PAR==='opp'?'-1':'+1'} @(${memB[1]})`);

const follow=last=>{
  let best=last.slice(),bm=q._moore26_mass_get(last[0],last[1],last[2]);
  for(let c=0;c<12;c++){
    const np=[last[0]+EDGES[c][0],last[1]+EDGES[c][1],last[2]+EDGES[c][2]];
    if(np[0]<0||np[1]<0||np[2]<0||np[0]>=W||np[1]>=W||np[2]>=W)continue;
    const m=q._moore26_mass_get(np[0],np[1],np[2]);
    if(m>bm){bm=m;best=np;}}
  return{pos:best,M:bm};};
const trackWing=mems=>{
  let M=0,pos=[0,0,0],hops=0;
  for(const m of mems){
    const f=follow(m.pos);M+=f.M;
    if(f.pos[0]!==m.pos[0]||f.pos[1]!==m.pos[1]||f.pos[2]!==m.pos[2])hops++;
    m.pos=f.pos;for(let k=0;k<3;k++)pos[k]+=f.pos[k];}
  return{pos:pos.map(v=>v/mems.length),M,hops};};

console.log('  t |    sep | mA/mB  | hopsA/B (cum) | ev76 refusals | bondPar held?');
let hA=0,hB=0;
for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const tA=trackWing(wA),tB=trackWing(wB);
  hA+=tA.hops>0?1:0;hB+=tB.hops>0?1:0;
  const sep=Math.hypot(tA.pos[0]-tB.pos[0],tA.pos[1]-tB.pos[1],tA.pos[2]-tB.pos[2]);
  // bondPar persistence: check each wing's centre member cell
  const bpA=q._moore26_bondpar_get(Math.round(wA[1].pos[0]),Math.round(wA[1].pos[1]),Math.round(wA[1].pos[2]));
  const bpB=q._moore26_bondpar_get(Math.round(wB[1].pos[0]),Math.round(wB[1].pos[1]),Math.round(wB[1].pos[2]));
  console.log(`${String(t).padStart(3)} | ${sep.toFixed(1).padStart(6)} | ${tA.M}/${tB.M} | ${hA}/${hB}          | ${ev(q,76)}            | ${bpA}/${bpB}`);
}
console.log('reading: par=0 should fuse (m~384 brick).  same-sign:');
console.log('exclusion keeps members intact — stall/deflect/bounce');
console.log('vs fuse.  opp: range-2 face-axis scar annihilation.');
