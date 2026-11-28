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
// MEASURED (dca13c9/7bba095): head-on outcome is set by INITIAL
// GAP PARITY — the gap closes 2 cells/tick, so
//   EVEN gap -> both aim at the same EMPTY midpoint (co-land,
//     fuse, ev76=0)
//   ODD gap (--bsh=±1) -> each aims at the other's OCCUPIED cell:
//     MUTUAL EXCLUSION STANDOFF, ev76 ~6/tick forever, sep 1.4,
//     masses frozen — perpetual contact, no recoil (qParCore is a
//     hop-veto, not an elastic force).
//
// --geo=:
//   headon  same {1,1,0} lane converging (--bsh parity offset)
//   cross   TRANSIENT PERPENDICULAR CROSSING — A x-elongated on
//     pair 3 (+{1,1,0}) vs B ROTATED 90deg about z (y-elongated)
//     on pair 4 (+{1,-1,0}), timed to cross.  ev76 fires as a
//     1-tick transient switch (A aims at B-occupied cell) instead
//     of a deadlock, then B steps clear on its perpendicular
//     lane and both recede ballistically — the native
//     contact -> MINT -> separate -> audit loop:
//     first tick with ev76>0 mints the canonical singlet in the
//     side-car bondTab; post-mint hops feed u6(g_c) per wing.
//   parked  A driven into stationary same-sign B (measured:
//           refusal interface -> co-moving sustained contact)
//
// --geo=cross --par=same --bdir=±1 --ticks=30
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES, GAUGE} from '../rellink/lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,Eab,maxCHSH,chshOn,
        marginal} from '../rellink/lib/wave2.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const GEO=ARG.geo||'headon', PAR=ARG.par||'same',
      BSH=parseInt(ARG.bsh||'0'), TICKS=parseInt(ARG.ticks||'20'),
      BDIR=parseInt(ARG.bdir||'1');
const W=64, C=W/2;
const QUAD0=[0,1,3,4], TAU=Math.PI/8;
const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(4);
if(PAR!=='0') q._moore26_parcore_set(1);

// ax='x': members at cx±2, conduits cx±1 (cruises pair 3 = {1,1,0})
// ax='y': ROTATED — members at cy±2, conduits cy±1 (pair 4 = {1,-1,0})
const seedW=(cx,cy,dir,bp,pair,ax)=>{
  const mem=[];
  const ks=ax==='x'?[[cx-1,cy],[cx+1,cy]]:[[cx,cy-1],[cx,cy+1]];
  for(const[kx,ky]of ks)
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,ky,C,c,64);
  const xs=ax==='x'?[cx-2,cx,cx+2]:[cx,cx,cx],
        ys=ax==='x'?[cy,cy,cy]:[cy-2,cy,cy+2];
  for(let i=0;i<3;i++){
    const x=xs[i],y=ys[i];
    q._moore26_mass_set(x,y,C,200);
    if(dir)q._moore26_momentum_at_set(x,y,C,pair,3200*dir);
    if(bp)q._moore26_bondpar_set(x,y,C,bp);
    mem.push([x,y,C]);}
  return mem;};

const bpA=PAR==='0'?0:+1, bpB=PAR==='0'?0:PAR==='opp'?-1:+1;
let memA,memB;
if(GEO==='headon'){memA=seedW(21,22,1,bpA,3,'x');memB=seedW(37+BSH,38+BSH,-1,bpB,3,'x');}
else if(GEO==='cross'){
  // SUBLATTICE RULE: members must sit on odd x+y+z sites (edge
  // connectivity lives on one FCC sublattice); cx+cy must be odd
  // with C even.  (18,18) never launches — measured parked drain.
  // A +{1,1,0} from (18,19): pos ~ (18+t,19+t)
  // B dir{1,-1,0} from (18,45): pos ~ (18+t,45-t) -> cross t=13 @(31,32)
  memA=seedW(18,19,1,bpA,3,'x');
  memB=seedW(18+BSH,45,BDIR,bpB,4,'y');}
else{memA=seedW(21,22,1,bpA,3,'x');memB=seedW(31,30,0,bpB,3,'x');}
const wA=memA.map(p=>({pos:[...p]})), wB=memB.map(p=>({pos:[...p]}));
console.log(`=== chiral-collide: geo=${GEO} par=${PAR} bsh=${BSH} bdir=${BDIR} (parcore=${PAR!=='0'?1:0}) ===`);
console.log(`  A bp=${bpA} @(${memA[1]}) pair3/x  B bp=${bpB} @(${memB[1]}) pair${GEO==='cross'?4:3}/${GEO==='cross'?'y':'x'}${GEO==='parked'?' parked':''}`);

const follow=last=>{
  let best=last.slice(),bm=q._moore26_mass_get(last[0],last[1],last[2]);
  for(let c=0;c<12;c++){
    const np=[last[0]+EDGES[c][0],last[1]+EDGES[c][1],last[2]+EDGES[c][2]];
    if(np[0]<0||np[1]<0||np[2]<0||np[0]>=W||np[1]>=W||np[2]>=W)continue;
    const m=q._moore26_mass_get(np[0],np[1],np[2]);
    if(m>bm){bm=m;best=np;}}
  return{pos:best,M:bm};};
const edgeOf=d=>{for(let c=0;c<12;c++)
  if(EDGES[c][0]===d[0]&&EDGES[c][1]===d[1]&&EDGES[c][2]===d[2])return c;
  return -1;};
// per-member provenance tracking + wing hop channel (majority vote)
const trackWing=mems=>{
  let M=0,vote={},pos=[0,0,0];
  for(const m of mems){
    const f=follow(m.pos);M+=f.M;
    const d=[f.pos[0]-m.pos[0],f.pos[1]-m.pos[1],f.pos[2]-m.pos[2]];
    const c=edgeOf(d);
    if(d[0]||d[1]||d[2])vote[c>=0?c:'x']=(vote[c>=0?c:'x']||0)+1;
    m.pos=f.pos;for(let k=0;k<3;k++)pos[k]+=f.pos[k];}
  pos=pos.map(v=>v/mems.length);
  let top=null,topn=0;for(const k in vote)if(vote[k]>topn){top=k;topn=vote[k];}
  const chan=(topn===mems.length&&top!=='x'&&top!==null)?+top
            :(topn===0?-2:-1);
  return{pos,M,chan,vote};};

// ---- side-car bond ledger: mint at first ev76>0 tick (cross) or
// t=0 (contact arms audit the transport law only when minted) ----
const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]];
const bond={psi:null,hopsA:0,hopsB:0,mintT:-1};
const wing=(side,ch)=>{
  const U=u6(GAUGE[ch]);
  bond.psi=cmatvec(side==='A'?pairOp(U,I2):pairOp(I2,U),bond.psi);
  bond['hops'+side]++;};

console.log('  t |    sep | mA/mB  | mv | ev76 | mint | dn | S_fix | S_max');
for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const tA=trackWing(wA),tB=trackWing(wB);
  const e76=ev(q,76);
  if(bond.psi===null&&GEO==='cross'&&e76>0){
    bond.psi=cmatvec(pairOp(g,I2),
             exch(tprod([cm(1),cm(0)],[cm(0),cm(1)]),TAU));
    bond.mintT=t;}
  const minted=bond.psi!==null;
  if(minted){
    if(tA.chan>=0)wing('A',tA.chan);
    if(tB.chan>=0)wing('B',tB.chan);}
  const dn=bond.hopsA-bond.hopsB;
  const sep=Math.hypot(tA.pos[0]-tB.pos[0],tA.pos[1]-tB.pos[1],tA.pos[2]-tB.pos[2]);
  let sf='   -  ',sm='   -  ';
  if(minted){
    const E=(a,b)=>Eab(bond.psi,a,b);
    sf=chshOn(E,QUAD0).toFixed(4);sm=maxCHSH(E).toFixed(4);}
  console.log(`${String(t).padStart(3)} | ${sep.toFixed(1).padStart(6)} | ${tA.M}/${tB.M} | ${tA.chan>=0?1:0}/${tB.chan>=0?1:0} | ${e76}   | ${bond.mintT===t?'MINT':minted?'  on':'  -  '} | ${String(dn).padStart(2)} | ${sf} | ${sm}`);
}
console.log('cross reading: ev76 transient -> mint, then B steps');
console.log('clear on its perpendicular lane and both recede.');
console.log('perpendicular rails are NOT a reverse pair — expect');
console.log('S_fix period-2 (canonical even dn, 0 odd); S_max is the');
console.log('invariant under the one-sided rotation.');
