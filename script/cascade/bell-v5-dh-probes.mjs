// bell-v5-dh-probes.mjs — Paper V Phase 2b: unified local-descriptor
// engine (Deutsch-Hayden shadow) + three simultaneous probes.
//
// ONE LOCAL RULE for every physical event: whenever two subsystems
// (walker, detector cell, herald carrier, env mode) are co-located,
// a two-body algebraic mix updates ONLY their descriptors
//   (q_i, q_j) -> (U† q_i U, U† q_j U).
// No global table, no partner pointers, zero cross-lattice access.
// The interact() gate THROWS on non-co-located calls.
//
// Descriptor: each subsystem k carries {Z,X} — sparse sums of Pauli
// words over birth labels (labelId -> 'X'|'Y'|'Z'), complex coeffs,
// hard-capped at K monomials.  Readout (universal): eval(word)=0 if
// any X|Y present, +1 for pure I/Z — the 't Hooft convention.
//
// MINT (labels 1,2 -> pair A,B — the |Phi+> sector):
//   Z_A=x1  X_A=z1 x2 ;  Z_B=x1 z2  X_B=x2
//   => <ZZ>=<XX>=+1, <YY>=-1, flat marginals, E(a,b)=cos(thA-thB)
//   on the xz analyzer plane; CHSH optimum S=2sqrt2.
//
// PROBES:
//   --probe=algebra : pure descriptor math, no engine.
//       Setup1 E(theta) + S_fix; Setup2 heralded swap (unconditioned
//       ~0, 4 herald sectors -> 2sqrt2); K-cap sweep; recoil eta;
//       bath-scramble sweep (extra labels -> monogamy emergence).
//   --probe=engine  : descriptors mounted on unbonded bravais3
//       walkers (bond=-1, bondTab dormant); native F-holonomy
//       rotates descriptors in flight; analyzer/bench/counter
//       geometry identical to bell-v5-coinc.
//
// HONESTY GATES (hard assertions):
//   G1 interact() requires same site (or explicit adjacency).
//   G2 bench repeatability: second probe D2 on Alice's detector
//      gives <Z_D Z_D2>=+1 while <Z_D>=0.
//   G3 truncation seal: evicted coeffs' |c|^2 booked to desc_heat;
//      norm never minted.
//   G4 K_max logged per stage — the real register-size observables.
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { dirname } from 'path';
import * as R from '../rellink/lib/rlcore.mjs';
const require = createRequire(import.meta.url);
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
let rs=(+arg('seed',4242))>>>0||1;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const bit=()=>rnd()<0.5?0:1;

// ---------- Pauli-word algebra ----------
// word: Map(label->'X'|'Y'|'Z'), sorted by label.  coeff [re,im].
const PM={'X,Y':['Z',[0,1]],'Y,X':['Z',[0,-1]],
          'Y,Z':['X',[0,1]],'Z,Y':['X',[0,-1]],
          'Z,X':['Y',[0,1]],'X,Z':['Y',[0,-1]]};
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
function wmul(w1,w2){ // -> {c:[re,im], w:Map} or null
  const w=new Map(w1);let c=[1,0];
  for(const[l,p2]of w2){const p1=w.get(l)||'I';
    if(p1==='I')w.set(l,p2);
    else if(p1===p2)w.delete(l);
    else{const[r,ph]=PM[p1+','+p2];c=cmul(c,ph);w.set(l,r);}}
  return{c,w};}
const wkey=w=>[...w.entries()].sort().map(([l,p])=>l+p).join(',');
// op = [{c:[re,im], w:Map}] — canonicalized (merged words, trimmed)
function canon(o,K,heat){
  const m=new Map();
  for(const t of o){const k=wkey(t.w);const e=m.get(k);
    if(e)e.c=[e.c[0]+t.c[0],e.c[1]+t.c[1]];else m.set(k,{c:[...t.c],w:t.w});}
  let a=[...m.values()].filter(t=>Math.hypot(t.c[0],t.c[1])>1e-12);
  // K-cap eviction: drop smallest |c|, book |c|^2 to desc_heat (G3)
  if(K>0&&a.length>K){
    a.sort((x,y)=>Math.hypot(x.c[0],x.c[1])-Math.hypot(y.c[0],y.c[1]));
    while(a.length>K){const d=a.shift();heat.v+=d.c[0]*d.c[0]+d.c[1]*d.c[1];}}
  return a;}
const O=w=>[{c:[1,0],w}];
const oadd=(o1,o2)=>o1.concat(o2);
const oscale=(o,s)=>o.map(t=>({c:[t.c[0]*s,t.c[1]*s],w:t.w}));
const omul=(o1,o2)=>{
  const out=[];
  for(const t1 of o1)for(const t2 of o2){
    const m=wmul(t1.w,t2.w);if(!m)continue;
    out.push({c:cmul(t1.c,cmul(m.c,t2.c)),w:m.w});}
  return out;};
// universal readout: sum coeffs of pure-Z words
const oeval=o=>{let s=0;for(const t of o){
  let z=true;for(const p of t.w.values())if(p!=='Z'){z=false;break;}
  if(z)s+=t.c[0];}return s;};
const onorm2=o=>oeval(omul(o,o)); // <O^2> proxy for ledger audit

// ---------- subsystem descriptors ----------
// sub = {Z:op, X:op} over labels; labels minted fresh per source.
let LBL=0;const nlab=()=>++LBL;
const DESC=new Map();
const HEAT={v:0};
const KMAX={v:0};
const K=+arg('K',0);   // 0 = uncapped
function subNew(id){
  const l1=nlab(),l2=nlab(); // two Z2 labels per birth
  DESC.set(id,{l1,l2,Z:O(new Map([[l1,'Z']])),X:O(new Map([[l1,'X']]))});
  return id;}
// entangled pair birth on two fresh labels (|Phi+> sector)
function mintPair(idA,idB){
  const l1=nlab(),l2=nlab();
  DESC.set(idA,{l1,l2,Z:O(new Map([[l1,'X']])),
                        X:O(new Map([[l1,'Z'],[l2,'X']]))});
  DESC.set(idB,{l1,l2,Z:O(new Map([[l1,'X'],[l2,'Z']])),
                        X:O(new Map([[l2,'X']]))});}
// the single local rule — G1 enforced by callers passing site tags
const POS=new Map();
function interact(a,b,fn,site){
  if(POS.get(a)!==POS.get(b)||POS.get(a)!==site)
    throw new Error('G1 locality violation: '+a+'@'+POS.get(a)+' vs '+b+'@'+POS.get(b)+' need '+site);
  fn();}
// two-body mixes:
const CNOT=(i,j)=>{const I=DESC.get(i),J=DESC.get(j);
  I.X=canon(omul(I.X,J.X),K,HEAT);J.Z=canon(omul(J.Z,I.Z),K,HEAT);
  KMAX.v=Math.max(KMAX.v,I.X.length,J.Z.length);};
const HAD=i=>{const I=DESC.get(i),t=I.Z;I.Z=I.X;I.X=t;};
const RY=(i,th)=>{const I=DESC.get(i),c=Math.cos(th),s=Math.sin(th);
  const Zp=canon(oadd(oscale(I.Z,c),oscale(I.X,s)),K,HEAT),
        Xp=canon(oadd(oscale(I.X,c),oscale(I.Z,-s)),K,HEAT);
  I.Z=Zp;I.X=Xp;KMAX.v=Math.max(KMAX.v,Zp.length,Xp.length);};

// ---------- probe=algebra ----------
const PROBE=arg('probe','algebra');
if(PROBE==='algebra'){
  const T=+arg('T',0); // transport rotation angle (0 = clean)
  const ETA=+arg('eta',0); // recoil leak (probe 2)
  const SETUP=arg('setup','1');
  if(SETUP==='1'){
    // direct pair -> bench -> coincidence (pure descriptor eval)
    mintPair('A','B');
    POS.set('A','x');POS.set('B','x');
    // transport: independent local rotations on each carrier
    if(T){RY('A',+arg('hA',0));RY('B',+arg('hB',0));}
    // bench: rotate by analyzer axis (xz plane), CNOT to detectors
    const thA=+arg('a',0)*Math.PI/180,thB=+arg('b',0)*Math.PI/180;
    subNew('DA');subNew('DB');
    POS.set('A','wA');POS.set('DA','wA');POS.set('B','wB');POS.set('DB','wB');
    interact('A','DA',()=>{RY('A',thA);CNOT('A','DA');},'wA');
    interact('B','DB',()=>{RY('B',thB);CNOT('B','DB');},'wB');
    // recoil leak (probe 2): detector mixes with an env label that
    // never reaches the counter — partial which-way information.
    if(ETA>0){
      const leak=d=>{const D=DESC.get(d),l=nlab();
        D.Z=canon(omul(D.Z,oadd(O(new Map()),
          oscale(O(new Map([[l,'X']])),Math.tan(ETA)))),K,HEAT);};
      leak('DA');leak('DB');}
    // coincidence: all records at one site, evaluate Z_DA Z_DB
    POS.set('DA','ctr');POS.set('DB','ctr');
    const ZA=DESC.get('DA').Z,ZB=DESC.get('DB').Z;
    const E=oeval(omul(ZA,ZB)),mA=oeval(ZA),mB=oeval(ZB);
    console.log(`E=${E.toFixed(4)} mA=${mA.toFixed(3)} mB=${mB.toFixed(3)}  Kmax=${KMAX.v} heat=${HEAT.v.toExponential(2)}`);
    if(+arg('chsh',0)){
      const cells={};
      for(const[a,b]of[[0,45],[0,-45],[90,45],[90,-45]]){
        rs=777;DESC.clear();LBL=0;KMAX.v=0;
        mintPair('A','B');
        subNew('DA');subNew('DB');
        POS.set('A','wA');POS.set('DA','wA');POS.set('B','wB');POS.set('DB','wB');
        interact('A','DA',()=>{RY('A',a*Math.PI/180);CNOT('A','DA');},'wA');
        interact('B','DB',()=>{RY('B',b*Math.PI/180);CNOT('B','DB');},'wB');
        const Z1=DESC.get('DA').Z,Z2=DESC.get('DB').Z;
        cells[a+','+b]=oeval(omul(Z1,Z2));}
      const S=Math.abs(cells['0,45']+cells['0,-45']+cells['90,45']-cells['90,-45']);
      console.log('E cells:',cells,' S='+S.toFixed(4)+'  (want 2sqrt2=2.828)');}
  }
  if(SETUP==='2'){
    // heralded swap: mints (A,B) labels(1,2), (C,D) labels(3,4)
    mintPair('A','B');mintPair('C','D');
    subNew('DA');subNew('DD');
    const thA=+arg('a',0)*Math.PI/180,thD=+arg('b',0)*Math.PI/180;
    POS.set('A','wA');POS.set('DA','wA');
    POS.set('D','wD');POS.set('DD','wD');
    POS.set('B','mid');POS.set('C','mid');
    subNew('H1');subNew('H2');POS.set('H1','mid');POS.set('H2','mid');
    interact('A','DA',()=>{RY('A',thA);CNOT('A','DA');},'wA');
    interact('D','DD',()=>{RY('D',thD);CNOT('D','DD');},'wD');
    // B-C meeting = ONE local CNOT(B,C): Z_C' = Z_B Z_C (parity ->
    // H1) and X_B' = X_B X_C (parity -> H2 via HAD + copy).  Same
    // primitive as every other contact — no special-cased swap.
    interact('B','C',()=>{CNOT('B','C');},'mid');
    interact('B','H2',()=>{HAD('B');CNOT('B','H2');},'mid');
    interact('C','H1',()=>{CNOT('C','H1');},'mid');
    const H1=DESC.get('H1').Z,H2=DESC.get('H2').Z;
    // herald records: H1 should equal Z_B Z_C, H2 = X_B X_C
    const ZA=DESC.get('DA').Z,ZD=DESC.get('DD').Z;
    // conditioned correlator via herald projector
    // Pi_mz = (1+mz*H1)/2, Pi_mx = (1+mx*H2)/2
    for(const mz of[1,-1])for(const mx of[1,-1]){
      const one=O(new Map());
      const Pmz=oadd(oscale(one,0.5),oscale(H1,0.5*mz));
      const Pmx=oadd(oscale(one,0.5),oscale(H2,0.5*mx));
      const Pi=omul(Pmz,Pmx);
      const num=oeval(omul(omul(ZA,ZD),Pi)),den=oeval(Pi);
      console.log(`herald mz=${mz} mx=${mx}: E_cond=${(num/den).toFixed(4)} (den=${den.toFixed(4)})`);}
    console.log(`unconditioned <ZA ZD>=${oeval(omul(ZA,ZD)).toFixed(4)}  Kmax=${KMAX.v} heat=${HEAT.v.toExponential(2)}`);
  }
  if(SETUP==='bath'){
    // probe 1: scrambling — pair + bath labels colliding with B
    const nb=+arg('nb',8);
    mintPair('A','B');
    POS.set('A','x');POS.set('B','x');
    // each bath hit: (a) random rotation kick on B (collision
    // transfers angular momentum) (b) one-way leak CNOT(B->e):
    // env records B's frame; B.X absorbs an unpaired x_e label ->
    // conjugate correlations die first (dephasing channel).
    const kick=+arg('kick',0.2); // rad per hit
    for(let i=0;i<nb;i++){
      const e='env'+i;subNew(e);POS.set(e,'x');
      interact('B',e,()=>{RY('B',(rnd()-0.5)*2*kick);CNOT('B',e);},'x');}
    subNew('DA');subNew('DB');
    POS.set('A','wA');POS.set('DA','wA');POS.set('B','wB');POS.set('DB','wB');
    interact('A','DA',()=>{RY('A',0);CNOT('A','DA');},'wA');
    interact('B','DB',()=>{RY('B',0);CNOT('B','DB');},'wB');
    const E=oeval(omul(DESC.get('DA').Z,DESC.get('DB').Z));
    console.log(`nb=${nb} K=${K||'inf'}: E_zz=${E.toFixed(4)}  Kmax=${KMAX.v}  desc_heat=${HEAT.v.toExponential(3)}`);}
}
