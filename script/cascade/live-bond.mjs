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
// Usage: node script/cascade/live-bond.mjs [--arm=opp] [--ticks=40]
import {loadM26, initM26} from '../lib/m26.mjs';
import {EDGES, GAUGE} from '../rellink/lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,concurrence,
        Eab,maxCHSH,chshOn,marginal} from '../rellink/lib/wave2.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const ARM=ARG.arm||'opp', TICKS=parseInt(ARG.ticks||'40');
const W=64, C=W/2;
const QUAD0=[0,1,3,4];                    // canonical T=0 quadruple
const TAU=Math.PI/8;

const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(4);

// ---------- seed two x-elongated walkers, 6-cell member gap ----------
// A centre (25,30), B centre (35,30): A.right (27,30) to B.left
// (33,30) — non-adjacent, non-interacting at birth.  The mint is
// the side-ledger's post-collision record.
const seedWalker=(cx,cy,dir)=>{
  const mem=[[cx-2,cy,C],[cx,cy,C],[cx+2,cy,C]];
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,cy,C,c,64);
  for(const [x,y,z] of mem){
    q._moore26_mass_set(x,y,z,200);
    q._moore26_momentum_at_set(x,y,z,3,3200*dir);}
  return mem;};
const dirA=1, dirB=ARM==='opp'?-1:ARM==='par'?1:0;
const memA=seedWalker(25,30,dirA), memB=seedWalker(35,30,dirB);

// ---------- wing tracker: triad mass-centroid in a +-4 window ----------
// Disjoint windows from birth (gap 6 > halfwidth 4).  Identity =
// the mass body — the window re-centres on the measured centroid
// each tick, so tracking survives complete cell turnover.
const track=last=>{
  const[lx,ly,lz]=last.map(Math.round);let M=0,sx=0,sy=0,sz=0;
  for(let dz=-4;dz<=4;dz++)for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const x=lx+dx,y=ly+dy,z=lz+dz;
    if(x<0||y<0||z<0||x>=W||y>=W||z>=W)continue;
    const m=q._moore26_mass_get(x,y,z);
    if(m>=40){M+=m;sx+=x*m;sy+=y*m;sz+=z*m;}}
  return M?{pos:[sx/M,sy/M,sz/M],M}:null;};
const snap=p=>p.map(v=>Math.round(v));
const edgeOf=d=>{for(let c=0;c<12;c++)
  if(EDGES[c][0]===d[0]&&EDGES[c][1]===d[1]&&EDGES[c][2]===d[2])return c;
  return -1;};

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

let pA=snap(memA[1]),pB=snap(memB[1]);     // centres: whole-triad anchors
console.log('=== live-bond: entity-anchored ledger on live moore26 ===');
console.log(`arm=${ARM}  A ${dirA>0?'+':'-'}{1,1,0} @(${pA})  B ${dirB>0?'+':dirB<0?'-':'0'}{1,1,0} @(${pB})`);
console.log('t=0  post-collision mint: canonical singlet in side ledger (C=1.000)');
console.log('   t |   sep | hops A/B | dn | stall | carrier mA/mB | S_fix | S_max | maxMarg');

for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const tA=track(pA),tB=track(pB);
  for(const[side,tr,pp]of[['A',tA,pA],['B',tB,pB]]){
    if(!tr){bond['stall'+side]++;continue;}
    const np=snap(tr.pos);
    const d=[np[0]-pp[0],np[1]-pp[1],np[2]-pp[2]];
    const c=edgeOf(d);
    if(c>=0){wing(side,c);bond['hops'+side]++;}
    else if(d[0]||d[1]||d[2])bond['anom'+side]++;
    else bond['stall'+side]++;
    pp[0]=np[0];pp[1]=np[1];pp[2]=np[2];}
  const dn=bond.hopsA-bond.hopsB;
  const sep=tA&&tB?Math.hypot(tA.pos[0]-tB.pos[0],tA.pos[1]-tB.pos[1],tA.pos[2]-tB.pos[2]):-1;
  const E=(a,b)=>Eab(bond.psi,a,b);
  const mA=marginal(bond.psi,'A'),mB=marginal(bond.psi,'B');
  const mx=Math.max(...mA.map(Math.abs),...mB.map(Math.abs));
  console.log(`  ${String(t).padStart(2)} | ${sep.toFixed(1).padStart(5)} | ${bond.hopsA}/${bond.hopsB}     | ${String(dn).padStart(2)} | ${bond.stallA+bond.stallB}     | ${(tA?tA.M:0).toFixed(0)}/${(tB?tB.M:0).toFixed(0)}        | ${chshOn(E,QUAD0).toFixed(4)} | ${maxCHSH(E).toFixed(4)} | ${mx.toExponential(1)}`);
}
console.log(`\nfinal: hops A=${bond.hopsA} (${JSON.stringify(bond.chanA)})  B=${bond.hopsB} (${JSON.stringify(bond.chanB)})  anomalies ${bond.anomA}+${bond.anomB}`);
console.log('reading: S_fix tracks hop-parity — even nA-nB keeps');
console.log('the canonical singlet (order-4 shield), odd dn rotates');
console.log('it one-sided.  The stall/dn columns are the engine\'s');
console.log('real dephasing noise, not a synthetic coin.');
