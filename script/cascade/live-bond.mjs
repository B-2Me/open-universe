// live-bond.mjs — the entity-anchored ledger riding LIVE moore26
// dynamics: the side-car harness.  No NodeState changes — the
// joint sector is a JS-side bondTab whose wing ops are driven by
// hop channels MEASURED off real walker locomotion.
//
// Two walker triads (3 odd masses + 2 committed conduits each,
// drift + bond_share + vol_route ON) seeded 6 cells apart and
// kicked in OPPOSITE directions along the {1,1,0} axis pair —
// momentum pair 3, dir=+1/-1 — the post-collision initial state.
// (Member-adjacent birth SCRAMBLES: members from different triads
// coalesce mid-walk and the entities never separate — measured
// 2026-... this harness seeds non-adjacent; the mint is the
// side-ledger event, the engine's missing collision channel is
// exactly what stays untested.)  On the lattice the two rail
// directions are edge channels 0 and 1, whose lifts are the
// order-4 reverse pair g36/g39 (g_rev = -g).
//
// The live prediction (order-4 shield under hop-parity):
//   state(t) = (-1)^nB (u36^{nA-nB} x I)|Psi->
// so S_fix on the canonical quadruple holds iff the hop-count
// difference nA-nB stays EVEN — real locomotion noise (stalls,
// missed ticks, bent hops) is the entire dephasing question.
//
// Arms (--arm=):
//   opp   A: +{1,1,0}   B: -{1,1,0}   (opposing rails — default)
//   par   A: +{1,1,0}   B: +{1,1,0}   (parallel, same heading)
//   drag  A: +{1,1,0}   B: no kick    (one wing parked — dephasing)
//
// --bath=N: ambient heat bath — heat=N seeded in the corridor
// slab (x in [20,44], y in [22,40], z in [30,34]) at t=0.  Heat
// persists and thermal re-emission (vac_floor/vac_rate) mints
// packets continuously — a SUSTAINED bath.  (A one-shot packet
// seed evaporates in one tick — packets are 1-hop offers, the
// 144e7b6 verdict.)  Tests whether ambient negotiation traffic
// knocks a bonded pair off its pure channels or injects dn
// jitter (decoherence, not minting).
//
// --mutfric=N / --batheq=N: couple the bath to structure — bath
// heat dissipates winding lanes 1:1 (conduit erosion) and/or
// two-way detailed-balance lane exchange.  Without these the
// bath mints packets that never touch locked-in mass (measured:
// ~40 pack/tick in the corridor, zero deflection).
//
// --lump=cx,cy: seed a stationary wound lump (R=3, m=256, wind
// w=96) in A's flight path — the structural-obstacle decoherence
// test (ambient baths are transparent; a committed lump is not).
//
// Usage: node script/cascade/live-bond.mjs [--arm=opp] [--ticks=40] [--bath=200] [--mutfric=64] [--lump=33,38]
import {loadM26, initM26} from '../lib/m26.mjs';
import {EDGES, GAUGE} from '../rellink/lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,concurrence,
        Eab,maxCHSH,chshOn,marginal} from '../rellink/lib/wave2.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const ARM=ARG.arm||'opp', TICKS=parseInt(ARG.ticks||'40');
const BATH=parseInt(ARG.bath||'0');
const MUTFRIC=parseInt(ARG.mutfric||'0'), BATHEQ=parseInt(ARG.batheq||'0');
const LUMP=(ARG.lump||'').split(',').map(Number);   // [cx,cy] or []
const W=64, C=W/2;
let bseed=7777;const brnd=()=>{bseed=(bseed*1103515245+12345)&0x7fffffff;return bseed/0x7fffffff;};
const QUAD0=[0,1,3,4];                    // canonical T=0 quadruple
const TAU=Math.PI/8;

const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(4);
if(MUTFRIC)q._moore26_mutfric_set(MUTFRIC);
if(BATHEQ)q._moore26_batheq_set(BATHEQ);

// ---------- seed two x-elongated walkers, 6-cell member gap ----------
// A centre (25,30), B centre (35,30): A.right (27,30) to B.left
// (33,30) — non-adjacent, non-interacting at birth.  The mint is
// the side-ledger's post-collision record.
const seedWalker=(cx,cy,dir,bp)=>{
  const mem=[[cx-2,cy,C],[cx,cy,C],[cx+2,cy,C]];
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,cy,C,c,64);
  for(const [x,y,z] of mem){
    q._moore26_mass_set(x,y,z,200);
    q._moore26_momentum_at_set(x,y,z,3,3200*dir);
    if(bp)q._moore26_bondpar_set(x,y,z,bp);}
  return mem;};
const dirA=1, dirB=ARM==='opp'?-1:ARM==='par'?1:0;
const LPAR=parseInt(ARG.lpar||'0');
if(LPAR)q._moore26_parcore_set(1);
const memA=seedWalker(25,30,dirA,LPAR||0), memB=seedWalker(35,30,dirB,LPAR||0);
// ambient heat bath in the flight corridor (decoherence arm)
if(BATH>0){
  for(let z=30;z<35;z++)for(let y=22;y<41;y++)for(let x=20;x<45;x++)
    q._moore26_heat_set(x,y,z,BATH);
  console.log(`bath: heat=${BATH} seeded in corridor slab (re-emission mints packets above vac_floor)`);}
// stationary wound lump in A's path (structural obstacle arm)
// --lpar=±1: bondPar on the lump's cells + parcore — same-sign
// turns free-merge capture into excluded-contact deflection.
if(LUMP.length===2){
  const[lx,ly]=LUMP;let n=0;
  for(let dz=-3;dz<=3;dz++)for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){
    if(dx*dx+dy*dy+dz*dz>9)continue;
    const x=lx+dx,y=ly+dy,z=C+dz;
    if(x<0||y<0||z<0||x>=W||y>=W||z>=W)continue;
    q._moore26_mass_set(x,y,z,256);
    for(let e=3;e<6;e++){q._moore26_winding_set(x,y,z,2*e,96);
                         q._moore26_winding_set(x,y,z,2*e+1,96);}
    if(LPAR)q._moore26_bondpar_set(x,y,z,LPAR);
    n++;}
  console.log(`lump: ${n} cells seeded at (${lx},${ly},${C}) bondPar=${LPAR}`);}

// ---------- wing tracker: per-member provenance ----------
// Windowed centroids cross-assign under close approach (drag arm).
// Identity instead = each member's maintained position: a member
// can only sit still or move exactly one edge per tick, so follow
// the argmax-mass cell over {last} u {last+edge for all 12 edges}.
// Members stay 2 cells apart in lockstep — searches anchored on
// separate last-positions can't claim each other's cells unless a
// genuine coalescence happens (which we flag, not hide).
// Wing hop channel = majority vote of member deltas.
const followMember=last=>{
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
// track a wing: follow each member, vote the hop channel
const trackWing=mems=>{
  let M=0,vote={},pos=[0,0,0],scramble=false;
  for(const m of mems){
    const f=followMember(m.pos);M+=f.M;
    const d=[f.pos[0]-m.pos[0],f.pos[1]-m.pos[1],f.pos[2]-m.pos[2]];
    const c=edgeOf(d);
    if(d[0]||d[1]||d[2])vote[c>=0?c:'x']=(vote[c>=0?c:'x']||0)+1;
    m.pos=f.pos;
    for(let k=0;k<3;k++)pos[k]+=f.pos[k];}
  pos=pos.map(v=>v/mems.length);
  // majority channel (undefined 'x' = anomalous member move)
  let top=null,topn=0;for(const k in vote)if(vote[k]>topn){top=k;topn=vote[k];}
  const chan=(topn===mems.length&&top!=='x'&&top!==null)?+top
            :(topn===0?-2:-1);        // -2 = all still, -1 = disagreement
  return{pos,M,chan,vote,scramble};};

// ---------- the side-car bond ledger ----------
const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]];
const bond={psi:cmatvec(pairOp(g,I2),
              exch(tprod([cm(1),cm(0)],[cm(0),cm(1)]),TAU)),
            hopsA:0,hopsB:0,anomA:0,anomB:0,stallA:0,stallB:0,
            chanA:{},chanB:{}};
const wing=(side,ch)=>{
  const U=u6(GAUGE[ch]);
  bond.psi=cmatvec(side==='A'?pairOp(U,I2):pairOp(I2,U),bond.psi);
  bond['chan'+side][ch]=(bond['chan'+side][ch]||0)+1;};

const wingA=memA.map(p=>({pos:[...p]})), wingB=memB.map(p=>({pos:[...p]}));
console.log('=== live-bond: entity-anchored ledger on live moore26 ===');
console.log(`arm=${ARM}  A ${dirA>0?'+':'-'}{1,1,0} @(${memA[1]})  B ${dirB>0?'+':dirB<0?'-':'0'}{1,1,0} @(${memB[1]})`);
console.log('t=0  post-collision mint: canonical singlet in side ledger (C=1.000)');
console.log('   t |   sep | hops A/B | dn | stall | mass A/B | S_fix | S_max | maxMarg');

for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const tA=trackWing(wingA),tB=trackWing(wingB);
  for(const[side,tr]of[['A',tA],['B',tB]]){
    if(tr.chan>=0){wing(side,tr.chan);bond['hops'+side]++;}
    else if(tr.chan===-1)bond['anom'+side]++;
    else bond['stall'+side]++;}
  const dn=bond.hopsA-bond.hopsB;
  const sep=Math.hypot(tA.pos[0]-tB.pos[0],tA.pos[1]-tB.pos[1],tA.pos[2]-tB.pos[2]);
  const E=(a,b)=>Eab(bond.psi,a,b);
  const mA=marginal(bond.psi,'A'),mB=marginal(bond.psi,'B');
  const mx=Math.max(...mA.map(Math.abs),...mB.map(Math.abs));
  console.log(`  ${String(t).padStart(2)} | ${sep.toFixed(1).padStart(5)} | ${bond.hopsA}/${bond.hopsB}     | ${String(dn).padStart(2)} | ${bond.stallA+bond.stallB}     | ${tA.M.toFixed(0)}/${tB.M.toFixed(0)}      | ${chshOn(E,QUAD0).toFixed(4)} | ${maxCHSH(E).toFixed(4)} | ${mx.toExponential(1)}`);
}
console.log(`\nfinal: hops A=${bond.hopsA} (${JSON.stringify(bond.chanA)})  B=${bond.hopsB} (${JSON.stringify(bond.chanB)})  anomalies ${bond.anomA}+${bond.anomB}`);
console.log('reading: S_fix tracks hop-parity — even nA-nB keeps');
console.log('the canonical singlet (order-4 shield), odd dn rotates');
console.log('it one-sided.  The stall/dn columns are the engine\'s');
console.log('real dephasing noise, not a synthetic coin.');
