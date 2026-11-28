// rel-link-11.mjs — the entity-anchored ledger: the pair bond
// keyed by ENTITY HANDLES, not site coordinates.
//
// The category fix: every earlier harness anchored the bond on
// (siteA, siteB) — but sites don't move and winding can't hop.
// moore26's own architecture shows the alternative: the walker
// triad is "a relation, not a transported object" — composite
// identity persists while cells turn over.  So:
//
//   bondTab : (entityA, entityB) -> {psi:C^4, born}
//
// The bond record NEVER moves — the entities move (self-locomotion
// on momentum rails) and the wings stay referenced by identity.
//
// THE MINT — adjacency, not co-location: exchange is a nearest-
// neighbor interaction.  Two wave-bearing members on ADJACENT
// sites bond; the wings never co-locate — they are born already
// separated by the lane offset.  This also gives the corridor
// arm its clean form: two entities on parallel rails hopping the
// SAME channel each tick accrue u_A = u_B exactly — the matched
// corridor is literally two momentum seeds on parallel lanes.
//
// Entities are composite triads (3 member sites along an axis —
// the moore26 walker shape) moving in lockstep along a momentum
// channel; one member carries the Gamma6 wave psi.  Internal
// conduits give the entity its maintained-relation identity.
//
// Cells:
//   A. mobility cert — triad lockstep over a 32-hop rail: member
//      geometry invariant, identity persistent, range linear.
//   B. delivery — S_ensemble vs T on three arms:
//        parallel rails (matched u_A=u_B every hop, lane offset
//          separation from birth),
//        diverging rails (fixed different channels — deterministic
//          gauge mismatch, ballistic separation),
//        disordered walks (independent random channels).
//   C. audit — per-wing marginals + the representational boundary:
//      joint-sector S vs per-site-marginal S on the same bonds,
//      plus ledger residency (O(#bonds), wings are handles).
//
// Usage: node script/rellink/rel-link-11.mjs   (RL_TR, RL_SEED)
import {EDGES,GAUGE,mul} from './lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,concurrence,
        Eab,maxCHSH,argCHSH,chshOn,marginal} from './lib/wave2.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||9001);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const N=24,wrap=v=>((v%N)+N)%N;
const TR=parseInt(process.env.RL_TR||'2000');
const TAU=Math.PI/8;

// ---------- entity: composite triad with a Gamma6 wave ----------
// members at p, p+eAxis, p+2*eAxis (3 cells along axis); psi rides
// the entity (conceptually the center member); momentum = rail
// channel; every member hops the same channel (lockstep).
const mkEnt=(p,axis,dir)=>({
  p:[...p],axis,dir,
  F:(rnd()*48)|0, psi:null, bond:-1, wing:null});
const members=e=>{const a=EDGES[e.axis];
  return[e.p,[wrap(e.p[0]+a[0]),wrap(e.p[1]+a[1]),wrap(e.p[2]+a[2])],
         [wrap(e.p[0]+2*a[0]),wrap(e.p[1]+2*a[1]),wrap(e.p[2]+2*a[2])]];};

// ---------- the entity-anchored ledger ----------
const ledger={
  bonds:new Map(),nextId:0,mints:0,dissolved:0,
  mint(eA,eB,sector){
    let psi=exch(tprod(eA.psi,eB.psi),TAU);
    if(sector){
      const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]];
      psi=cmatvec(pairOp(g,I2),psi);}
    const id=this.nextId++;
    this.bonds.set(id,{psi,eA,eB,born:0,hops:0});
    eA.bond=id;eA.wing='A';eA.psi=null;
    eB.bond=id;eB.wing='B';eB.psi=null;
    this.mints++;return id;},
  hop(e,c){
    const v=EDGES[c];
    e.p=[wrap(e.p[0]+v[0]),wrap(e.p[1]+v[1]),wrap(e.p[2]+v[2])];
    e.F=mul(e.F,GAUGE[c]);
    if(e.bond>=0){                            // wing op on ITS side
      const b=this.bonds.get(e.bond);
      const U=u6(GAUGE[c]);
      b.psi=cmatvec(e.wing==='A'?pairOp(U,I2):pairOp(I2,U),b.psi);
      b.hops++;}},
  dissolve(id){this.bonds.delete(id);this.dissolved++;},
};

// adjacency: wave members on the same site or one edge apart
const adjacent=(eA,eB)=>{
  const a=eA.p,b=eB.p;
  for(const v of EDGES)
    if(wrap(a[0]+v[0])===b[0]&&wrap(a[1]+v[1])===b[1]&&wrap(a[2]+v[2])===b[2])
      return true;
  return a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2];};

console.log('=== rel-link-11 : entity-anchored pair bonds ===');
console.log(`mint on ADJACENCY (nearest-neighbor exchange, tau=${TAU.toFixed(4)}), TR=${TR}\n`);

// ---------- A. mobility cert ----------
console.log('A. mobility cert — triad lockstep on a rail:');
{
  const e=mkEnt([4,4,4],0,6);                 // elongation axis e0, rail ch6
  const m0=members(e);
  const sep0=Math.hypot(m0[2][0]-m0[0][0],m0[2][1]-m0[0][1],m0[2][2]-m0[0][2]);
  for(let t=0;t<32;t++)ledger.hop(e,6);
  const m1=members(e);
  const sep1=Math.hypot(
    ((m1[2][0]-m1[0][0]+N/2)%N)-N/2,
    ((m1[2][1]-m1[0][1]+N/2)%N)-N/2,
    ((m1[2][2]-m1[0][2]+N/2)%N)-N/2);
  const range=Math.hypot(...e.p.map((v,i)=>(((v-4)+N/2)%N)-N/2));
  console.log(`   32 hops on ch6: member-span ${sep0.toFixed(2)} -> ${sep1.toFixed(2)} (lockstep invariant)`);
  console.log(`   range traveled ${range.toFixed(1)} links — entity identity persists while sites turn over`);
}

// ---------- B. delivery ----------
// Each trial: two entities on lanes offset by a perpendicular edge,
// aligned longitudinally so wave members are adjacent at mint.
// Rails: matched -> same channel every hop; diverging -> fixed but
// different channels; disordered -> independent random channels.
const runPair=(T,arm)=>{
  // lanes offset by EDGES[0]; centers aligned on x
  const lane=EDGES[0];
  const eA=mkEnt([4,4,4],2,6),                // axis e2 (yz-ish?—any)
        eB=mkEnt([wrap(4+lane[0]),wrap(4+lane[1]),wrap(4+lane[2])],2,6);
  eA.psi=[cm(1),cm(0)];eB.psi=[cm(0),cm(1)];
  const adj=adjacent(eA,eB);
  if(!adj)return null;
  const id=ledger.mint(eA,eB,arm!=='raw');
  // arm-specific channel schedules
  const seqA=[],seqB=[];
  for(let t=0;t<T;t++){
    if(arm==='matched'){seqA.push(6);seqB.push(6);}
    else if(arm==='opposing'){seqA.push(6);seqB.push(7);}  // head-on +v/-v
    else if(arm==='diverging'){seqA.push(6);seqB.push(10);}
    else{let c;do{c=(rnd()*12)|0;}while(c===(seqA[t-1]^1));seqA.push(c);
         do{c=(rnd()*12)|0;}while(c===(seqB[t-1]^1));seqB.push(c);}
  }
  for(let t=0;t<T;t++){ledger.hop(eA,seqA[t]);ledger.hop(eB,seqB[t]);}
  const bond=ledger.bonds.get(id);
  const a=eA.p,b=eB.p;
  let dd=0;for(let k=0;k<3;k++){let d=Math.abs(a[k]-b[k]);d=Math.min(d,N-d);dd+=d*d;}
  const out={psi:bond.psi,sep:Math.sqrt(dd)};
  ledger.dissolve(id);
  return out;};

const measure=(T,arm)=>{
  const Ebar=Array.from({length:13},()=>new Float64Array(13));
  let Csum=0,sepSum=0,mSum=0,ok=0;
  for(let t=0;t<TR;t++){
    const r=runPair(T,arm);if(!r)continue;ok++;
    Csum+=concurrence(r.psi);sepSum+=r.sep;
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]+=Eab(r.psi,a,b);
    const mA=marginal(r.psi,'A'),mB=marginal(r.psi,'B');
    mSum+=Math.max(...mA.map(Math.abs),...mB.map(Math.abs));}
  for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]/=Math.max(ok,1);
  return{Ebar,C:Csum/ok,sep:sepSum/ok,m:mSum/ok};};

console.log('\nB. delivery — blind S_ensemble vs T (adjacency mint):');
console.log('   S_max = CHSH maximised over the 13-axis alphabet per T;');
console.log('   S_fix = the T=0 optimal quadruple HELD FIXED (true blind-detector test)');
for(const [label,arm]of[['parallel rails (matched)','matched'],
                        ['opposing rails (+v/-v) ','opposing'],
                        ['diverging rails        ','diverging'],
                        ['disordered walks       ','disordered']]){
  const m0=measure(0,arm);
  const quad0=argCHSH((x,y)=>m0.Ebar[x][y]).quad;
  console.log(`   ${label}:  quad0=[${quad0}]`);
  console.log('     T | mean sep | C/path | S_max | S_fix | max|marginal|');
  for(const T of[0,1,2,3,4,5,7,8,16,32]){
    const mr=T===0?m0:measure(T,arm);
    const E=(x,y)=>mr.Ebar[x][y];
    console.log(`    ${String(T).padStart(2)} | ${mr.sep.toFixed(1).padStart(5)}    | ${mr.C.toFixed(4)} | ${maxCHSH(E).toFixed(4)} | ${chshOn(E,quad0).toFixed(4)} | ${mr.m.toExponential(1)}`);}
}

// ---------- C. audit ----------
console.log('\nC. the representational boundary inside the entity-anchored ledger:');
{
  const Ebar=Array.from({length:13},()=>new Float64Array(13));
  const Emarg=Array.from({length:13},()=>new Float64Array(13));
  const T=16;let ok=0;
  for(let t=0;t<TR;t++){
    const r=runPair(T,'matched');if(!r)continue;ok++;
    const mA=marginal(r.psi,'A'),mB=marginal(r.psi,'B');
    for(let a=0;a<13;a++)for(let b=0;b<13;b++){
      Ebar[a][b]+=Eab(r.psi,a,b);
      Emarg[a][b]+=mA[a]*mB[b];}}
  for(let a=0;a<13;a++)for(let b=0;b<13;b++){Ebar[a][b]/=ok;Emarg[a][b]/=ok;}
  console.log(`   T=${T} parallel rails: joint-sector S = ${maxCHSH((x,y)=>Ebar[x][y]).toFixed(4)}`);
  console.log(`   same bonds, per-site-marginal readout: S_proj = ${maxCHSH((x,y)=>Emarg[x][y]).toFixed(4)}`);
  console.log(`   ledger totals: mints=${ledger.mints} dissolved=${ledger.dissolved} resident=${ledger.bonds.size}`);
}

console.log(`
  reading: the bond key is an entity pair — the record never
  moves because the entities move themselves.  Adjacency minting
  means wings are born already-separated on parallel lanes; the
  matched corridor is then literally two momentum seeds on the
  same rail channel (u_A=u_B per hop, no engineering).  The
  opposing arm tests the order-4 lift bonus: every reverse pair
  satisfies g_rev = g^-1 = -g, so head-on separation acts on the
  singlet as (U x U(-g))|Psi-> = -|Psi-> — fixed T=0 detectors
  should hold 2.8284 with NO axis tracking while wings separate
  at 2 cells/tick.  S_fix vs S_max separates true invariance from
  readout compensation on the diverging arm.  What the engine
  still needs: an entity provenance tag surviving hops (mass is
  fungible — composite relation IS the identity).`);
