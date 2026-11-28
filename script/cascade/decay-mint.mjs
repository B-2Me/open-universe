// decay-mint.mjs — the parent-decay Bell pair.  A >=12-node
// saturated {1,1,0} tube on the ODD sublattice (x-y=1 diagonal)
// fractures at t=1; with qBreakKick the endpoints mint a
// conjugate pair: endMass each, opposite momentum jets (bk=1 =>
// +-384), opposite charge +-8, conjugate bondPar +-127 — the
// engine's own q-qbar birth record.  The endpoints then recede
// on the +/-{1,1,0} rails (ch1/ch0 — the order-4 reverse pair,
// g_rev = -g): the OPPOSING-RAILS initial condition bb40ff1
// proved optimal, born from a native decay with zero shear.
//
// Side-car: mint the canonical singlet in bondTab at the
// fracture tick (ev6>0), then feed each endpoint's MEASURED hop
// channel into u6(g_c) per wing and audit S_fix/S_max as the
// daughters separate.  Single-cell wings -> trivial provenance
// (argmax mass within edge reach of last position).
//
// --ticks=48 --tube=13 --bk=1
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES, GAUGE} from '../rellink/lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,Eab,maxCHSH,chshOn,
        marginal} from '../rellink/lib/wave2.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const TICKS=parseInt(ARG.ticks||'48'), TUBE=parseInt(ARG.tube||'13'),
      BK=parseInt(ARG.bk||'1');
const W=64,C=W/2;
const QUAD0=[0,1,3,4], TAU=Math.PI/8;
const q=await loadM26();
initM26(q,W,W,W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(4);
q._moore26_breakkick_set(BK);

const h=TUBE>>1;
for(let i=-h;i<=h;i++){
  q._moore26_winding_set(C+i,C+i-1,C,6,128);
  q._moore26_winding_set(C+i,C+i-1,C,7,128);}
console.log(`=== decay-mint: ${TUBE}-node odd-sublattice tube, bk=${BK} ===`);

// endpoint trackers: A = -v head, B = +v tail (seed at endpoints)
const wA={pos:[C-h,C-h-1,C]}, wB={pos:[C+h,C+h-1,C]};
const follow=last=>{
  let best=last.slice(),bm=q._moore26_mass_get(...last);
  for(let c=0;c<12;c++){
    const np=[last[0]+EDGES[c][0],last[1]+EDGES[c][1],last[2]+EDGES[c][2]];
    if(np.some(v=>v<0||v>=W))continue;
    const m=q._moore26_mass_get(...np);
    if(m>bm){bm=m;best=np;}}
  return{pos:best,M:bm};};
const edgeOf=d=>{for(let c=0;c<12;c++)
  if(EDGES[c][0]===d[0]&&EDGES[c][1]===d[1]&&EDGES[c][2]===d[2])return c;
  return -1;};

const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]];
const bond={psi:null,hopsA:0,hopsB:0,chanA:{},chanB:{},mintT:-1};
const wing=(side,ch)=>{
  const U=u6(GAUGE[ch]);
  bond.psi=cmatvec(side==='A'?pairOp(U,I2):pairOp(I2,U),bond.psi);
  bond['hops'+side]++;
  bond['chan'+side][ch]=(bond['chan'+side][ch]||0)+1;};

console.log('   t |   sep | posA/posB | mA/mB | dn | S_fix | S_max | event');
for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  // fracture mint: first tick with ev6>0
  if(bond.psi===null&&ev(q,6)>0){
    bond.psi=cmatvec(pairOp(g,I2),
             exch(tprod([cm(1),cm(0)],[cm(0),cm(1)]),TAU));
    bond.mintT=t;}
  const fA=follow(wA.pos),fB=follow(wB.pos);
  const dA=[fA.pos[0]-wA.pos[0],fA.pos[1]-wA.pos[1],fA.pos[2]-wA.pos[2]],
        dB=[fB.pos[0]-wB.pos[0],fB.pos[1]-wB.pos[1],fB.pos[2]-wB.pos[2]];
  wA.pos=fA.pos;wB.pos=fB.pos;
  const cA=edgeOf(dA),cB=edgeOf(dB);
  if(bond.psi){
    if(cA>=0)wing('A',cA);
    if(cB>=0)wing('B',cB);}
  const dn=bond.hopsA-bond.hopsB;
  const sep=Math.hypot(fA.pos[0]-fB.pos[0],fA.pos[1]-fB.pos[1],fA.pos[2]-fB.pos[2]);
  let sf='   -  ',sm='   -  ';
  if(bond.psi){
    const E=(a,b)=>Eab(bond.psi,a,b);
    sf=chshOn(E,QUAD0).toFixed(4);sm=maxCHSH(E).toFixed(4);}
  console.log(`  ${String(t).padStart(2)} | ${sep.toFixed(1).padStart(5)} | (${wA.pos[0]-C},${wA.pos[1]-C+1})/(${wB.pos[0]-C},${wB.pos[1]-C+1}) | ${fA.M}/${fB.M} | ${String(dn).padStart(2)} | ${sf} | ${sm} | ${bond.mintT===t?'MINT ev6=1':''}`);
}
console.log(`final: hops A=${bond.hopsA} ${JSON.stringify(bond.chanA)}  B=${bond.hopsB} ${JSON.stringify(bond.chanB)}`);
console.log('reading: opposing rails = order-4 reverse pair.');
console.log('Pure ch1/ch0 streams -> S_fix pinned 2.8284 every');
console.log('tick regardless of dn (g_rev=-g shield).');
