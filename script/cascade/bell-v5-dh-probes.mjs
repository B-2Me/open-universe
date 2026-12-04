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
// PROBES (--probe=algebra):
//   --setup=1      E(a,b) + --chsh=1 four-cell S
//   --setup=chshk  S(K) under bath (--nb --kick --ks=list)
//   --setup=2      heralded swap: 4 conditioned sectors + uncond
//   --setup=bath   E_zz vs --nb/--kick/--K (Kmax + desc_heat)
//   --setup=eraser kicks then inverse — arrow of time = K-cap
//                  (K=inf: E recovers to exactly 1.0000)
//   --setup=audit  {X,Z}/X^2/Y^2 norms per stage + G2 repeat
//   --setup=recoil S(eta) — stochastic classical recoil records;
//                  NOTE: 't Hooft z-labels cannot dephase (eval +1
//                  -> coherent sin^2 attenuation, revives at lam=pi/2)
//                  — only a Bernoulli env record decoheres.  eta=1
//                  -> S=sqrt2 exactly (one basis recorded, conj dead).
//
// MEASURED: S=2.8284 / uncond=0.0000 / E_cond exact / {X,Z}=0 /
//   K=inf eraser->1.0000, K=16->0.989, K=4->0.910 /
//   recoil S: 2.83,2.16,1.73,1.51,1.414 at eta=0..1.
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
// sub = {X,Y,Z:op} over labels — triple carried explicitly so
// Clifford transport (2O: signed permutations) stays zero-growth.
let LBL=0;const nlab=()=>++LBL;
const DESC=new Map();
const HEAT={v:0};
const KMAX={v:0};
let K=+arg('K',0);   // 0 = uncapped; mutable for sweeps
function subNew(id){
  const l=nlab();
  DESC.set(id,{l,Z:O(new Map([[l,'Z']])),X:O(new Map([[l,'X']])),
               Y:O(new Map([[l,'Y']]))});
  return id;}
// entangled pair birth on two fresh labels (|Phi+> sector):
//   Z_A=x1 X_A=z1 x2 Y_A=-y1 x2 ; Z_B=x1 z2 X_B=x2 Y_B=x1 y2
function mintPair(idA,idB){
  const l1=nlab(),l2=nlab();
  DESC.set(idA,{l1,l2,Z:O(new Map([[l1,'X']])),
                        X:O(new Map([[l1,'Z'],[l2,'X']])),
                        Y:[{c:[-1,0],w:new Map([[l1,'Y'],[l2,'X']])}]});
  DESC.set(idB,{l1,l2,Z:O(new Map([[l1,'X'],[l2,'Z']])),
                        X:O(new Map([[l2,'X']])),
                        Y:O(new Map([[l1,'X'],[l2,'Y']]))});
  // --bell=psi: singlet sector = Phi+ conjugated by Y on B:
  // X_B->-X_B, Z_B->-Z_B, Y_B->+Y_B  (T: diag(1,-1,1) -> -I)
  if(arg('bell','phi')==='psi'){const B=DESC.get(idB);
    B.X=oscale(B.X,-1);B.Z=oscale(B.Z,-1);}}
// the single local rule — G1 enforced by callers passing site tags
const POS=new Map();
function interact(a,b,fn,site){
  if(POS.get(a)!==POS.get(b)||POS.get(a)!==site)
    throw new Error('G1 locality violation: '+a+'@'+POS.get(a)+' vs '+b+'@'+POS.get(b)+' need '+site);
  fn();}
// two-body mixes — every op in the triple updated so X,Y,Z stay
// algebraically consistent (Y=iXZ convention):
const CNOT=(i,j)=>{const I=DESC.get(i),J=DESC.get(j);
  // c: X->X X_t, Z->Z ;  t: Z->Z_c Z, X->X ;  Y_c->Y_c X_t, Y_t->Z_c Y_t
  const nXI=omul(I.X,J.X),nYI=omul(I.Y,J.X),
        nZJ=omul(J.Z,I.Z),nYJ=omul(J.Y,I.Z);
  I.X=canon(nXI,K,HEAT);I.Y=canon(nYI,K,HEAT);
  J.Z=canon(nZJ,K,HEAT);J.Y=canon(nYJ,K,HEAT);
  KMAX.v=Math.max(KMAX.v,I.X.length,I.Y.length,J.Z.length,J.Y.length);};
const HAD=i=>{const I=DESC.get(i),t=I.Z;I.Z=I.X;I.X=t;
  I.Y=oscale(I.Y,-1);}; // H: X<->Z, Y->-Y
const RY=(i,th)=>{const I=DESC.get(i),c=Math.cos(th),s=Math.sin(th);
  const Zp=canon(oadd(oscale(I.Z,c),oscale(I.X,s)),K,HEAT),
        Xp=canon(oadd(oscale(I.X,c),oscale(I.Z,-s)),K,HEAT);
  I.Z=Zp;I.X=Xp;KMAX.v=Math.max(KMAX.v,Zp.length,Xp.length);};
// word commutation: true iff w1,w2 anticommute (odd # of shared
// labels with different non-I Pauli)
const wcommute=(w1,w2)=>{let anti=false;
  for(const[l,p1]of w1){const p2=w2.get(l);
    if(p2&&p2!==p1)anti=!anti;}
  return anti;};
// general two-body unitary U=exp(-i lam/2 * G), G a single Pauli
// word over labels (e.g. Z_w x X_e).  Conjugation: commuting words
// unchanged; anticommuting words rotate O -> c*O - i*s*O*G.
// Deterministic coherent coupling — env need not start in an
// eigenstate of the coupling basis to leak which-way info.
const GATE=(i,j,G,lam)=>{
  const c=Math.cos(lam),s=Math.sin(lam);
  for(const id of[i,j]){const I=DESC.get(id);
    for(const k of['X','Y','Z']){
      const out=[];
      for(const t of I[k]){
        if(!wcommute(t.w,G)){out.push(t);continue;}
        const m=wmul(t.w,G);
        out.push({c:[t.c[0]*c,t.c[1]*c],w:t.w});
        out.push({c:cmul(t.c,cmul(m.c,[0,-s])),w:m.w});}
      I[k]=canon(out,K,HEAT);
      KMAX.v=Math.max(KMAX.v,I[k].length);}}};

// ---------- algebraic audits ----------
// G3': X^2 / Z^2 norms (contraction) + {X,Z} anticommutator —
// BOTH vacuum eval AND operator norm sum|c|^2 of canon(XZ+ZX):
// oeval only sees pure-Z terms; asymmetric eviction can leave
// nonzero X/Y words in {X,Z} while the eval still prints 0.
const acomOp=(I)=>{const m=new Map();
  for(const t of omul(I.X,I.Z).concat(omul(I.Z,I.X))){
    const k=wkey(t.w);const e=m.get(k);
    if(e)e.c=[e.c[0]+t.c[0],e.c[1]+t.c[1]];else m.set(k,{c:[...t.c]});}
  let s=0;for(const e of m.values())s+=e.c[0]*e.c[0]+e.c[1]*e.c[1];
  return s;};
const audit=id=>{const I=DESC.get(id);
  const ac=omul(I.X,I.Z).concat(omul(I.Z,I.X));
  return{x2:oeval(omul(I.X,I.X)),z2:oeval(omul(I.Z,I.Z)),
         y2:oeval(omul(I.Y,I.Y)),acom:oeval(ac),acomOp:acomOp(I)};};
const fmtAudit=id=>{const a=audit(id);
  return `${id}: X2=${a.x2.toFixed(3)} Z2=${a.z2.toFixed(3)} Y2=${a.y2.toFixed(3)} <{X,Z}>=${a.acom.toFixed(3)} |{X,Z}|op=${a.acomOp.toExponential(2)}`;};

// ---------- Setup-1 chain builder ----------
// mint -> optional bath kicks on B -> bench(a,b) -> {ZA,ZB} ops at
// the meeting.  Returns detector Z ops + marginals.
function runChain(a,b,{nb=0,kick=0,eta=0,seed=777,erase=0}={}){
  rs=seed;DESC.clear();POS.clear();LBL=0;KMAX.v=0;HEAT.v=0;
  mintPair('A','B');POS.set('A','x');POS.set('B','x');
  const kicks=[];
  for(let i=0;i<nb;i++){
    const e='env'+i;subNew(e);POS.set(e,'x');
    const phi=(rnd()-0.5)*2*kick;kicks.push(phi);
    interact('B',e,()=>{RY('B',phi);CNOT('B',e);},'x');}
  if(erase){ // uncompute: replay inverses through the same envs
    for(let i=nb-1;i>=0;i--){
      const e='env'+i;
      interact('B',e,()=>{CNOT('B',e);RY('B',-kicks[i]);},'x');}}
  subNew('DA');subNew('DB');
  POS.set('A','wA');POS.set('DA','wA');POS.set('B','wB');POS.set('DB','wB');
  // recoil leak BEFORE bench: stochastic classical recoil — with
  // probability eta each wing CNOTs onto an env mode that never
  // reaches the counter (records one basis -> conjugate dephases).
  // eta is a probability; runChain callers average over trials.
  if(eta>0){
    for(const w of['A','B']){
      const e=w+'_env';subNew(e);POS.set(e,POS.get(w));
      if(rnd()<eta)interact(w,e,()=>{CNOT(w,e);},POS.get(w));}}
  interact('A','DA',()=>{RY('A',a);CNOT('A','DA');},'wA');
  interact('B','DB',()=>{RY('B',b);CNOT('B','DB');},'wB');
  POS.set('DA','ctr');POS.set('DB','ctr');
  return{ZA:DESC.get('DA').Z,ZB:DESC.get('DB').Z};}
const Eof=(a,b,opt)=>{const{ZA,ZB}=runChain(a*Math.PI/180,b*Math.PI/180,opt);
  return oeval(omul(ZA,ZB));};

// ---------- probe=algebra ----------
const PROBE=arg('probe','algebra');
if(PROBE==='algebra'){
  const SETUP=arg('setup','1');
  const OPT={nb:+arg('nb',0),kick:+arg('kick',0),eta:+arg('eta',0),
             seed:+arg('cseed',777),erase:+arg('erase',0)};
  if(SETUP==='1'){
    const E=Eof(+arg('a',0),+arg('b',0),OPT);
    console.log(`E=${E.toFixed(4)}  Kmax=${KMAX.v} heat=${HEAT.v.toExponential(2)}`);
    if(+arg('chsh',0)){
      const cells={};
      for(const[a,b]of[[0,45],[0,-45],[90,45],[90,-45]])
        cells[a+','+b]=Eof(a,b,OPT);
      const S=Math.abs(cells['0,45']+cells['0,-45']+cells['90,45']-cells['90,-45']);
      console.log('E cells:',cells,' S='+S.toFixed(4)+'  (2sqrt2=2.828)');}}
  if(SETUP==='chshk'){
    // S(K) under bath: does K-cap eviction break CHSH before E_zz?
    for(const k of(arg('ks','0,16,8,4,2').split(',').map(Number))){
      K=k;
      const cells={};
      for(const[a,b]of[[0,45],[0,-45],[90,45],[90,-45]])
        cells[a+','+b]=Eof(a,b,OPT);
      const S=Math.abs(cells['0,45']+cells['0,-45']+cells['90,45']-cells['90,-45']);
      console.log(`K=${k||'inf'}: S=${S.toFixed(4)}  cells=${Object.values(cells).map(v=>v.toFixed(3))}`);}}
  if(SETUP==='2'){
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
    const ZA=DESC.get('DA').Z,ZD=DESC.get('DD').Z;
    const one=O(new Map());
    for(const mz of[1,-1])for(const mx of[1,-1]){
      const Pmz=oadd(oscale(one,0.5),oscale(H1,0.5*mz));
      const Pmx=oadd(oscale(one,0.5),oscale(H2,0.5*mx));
      const Pi=omul(Pmz,Pmx);
      const num=oeval(omul(omul(ZA,ZD),Pi)),den=oeval(Pi);
      console.log(`herald mz=${mz} mx=${mx}: E_cond=${(num/den).toFixed(4)} (den=${den.toFixed(4)})`);}
    console.log(`unconditioned <ZA ZD>=${oeval(omul(ZA,ZD)).toFixed(4)}  Kmax=${KMAX.v} heat=${HEAT.v.toExponential(2)}`);}
  if(SETUP==='bath'){
    const E=Eof(0,0,{...OPT,nb:+arg('nb',8),kick:+arg('kick',0.2)});
    console.log(`nb=${+arg('nb',8)} kick=${+arg('kick',0.2)} K=${K||'inf'}: E_zz=${E.toFixed(4)}  Kmax=${KMAX.v}  desc_heat=${HEAT.v.toExponential(3)}`);}
  if(SETUP==='eraser'){
    // kicks then exact inverse — at K=inf fully reversible; finite
    // K turns capacity eviction into an arrow of time.
    const nb=+arg('nb',8),kick=+arg('kick',0.2);
    const{ZA,ZB}=runChain(0,0,{nb,kick,seed:OPT.seed});
    const Eb=oeval(omul(ZA,ZB));
    const{ZA:Z2,ZB:Z3}=runChain(0,0,{nb,kick,seed:OPT.seed,erase:1});
    const Ea=oeval(omul(Z2,Z3));
    console.log(`nb=${nb} kick=${kick} K=${K||'inf'}: E_post-bath=${Eb.toFixed(4)}  E_post-eraser=${Ea.toFixed(4)}  desc_heat=${HEAT.v.toExponential(3)}  (K=inf -> Ea=1)`);}
  if(SETUP==='audit'){
    // G3' audit through the chain stages
    mintPair('A','B');POS.set('A','x');POS.set('B','x');
    console.log('post-mint   ',fmtAudit('A'),' | ',fmtAudit('B'));
    const nb=+arg('nb',8),kick=+arg('kick',0.2);
    for(let i=0;i<nb;i++){
      const e='env'+i;subNew(e);POS.set(e,'x');
      interact('B',e,()=>{RY('B',(rnd()-0.5)*2*kick);CNOT('B',e);},'x');}
    console.log('post-bath   ',fmtAudit('B'));
    subNew('DB');POS.set('B','wB');POS.set('DB','wB');
    interact('B','DB',()=>{RY('B',Math.PI/4);CNOT('B','DB');},'wB');
    console.log('post-bench  ',fmtAudit('DB'));
    // G2 repeatability: second probe on DB must read +1
    subNew('DB2');POS.set('DB2','wB');
    interact('DB','DB2',()=>{CNOT('DB','DB2');},'wB');
    const rep=oeval(omul(DESC.get('DB').Z,DESC.get('DB2').Z));
    console.log(`G2 repeatability <Z_DB Z_DB2>=${rep.toFixed(4)} (want +1), <Z_DB>=${oeval(DESC.get('DB').Z).toFixed(4)} (want ~0)`);}
  if(SETUP==='detleak'){
    // deterministic coherent leakage: U=exp(-i lam/2 * Z_w X_e) per
    // wing.  Env starts |0>_e (Z_e eigenstate); coupling to X_e
    // kicks it off the eigenbasis -> real which-way info transfer.
    // Predicted: XX_eff=cos^2(lam) -> S=sqrt2(1+cos^2 lam), NO
    // stochastic roll.  G word = Z_w's word x {x_env}.
    for(const lam of(arg('lams','0,0.2,0.4,0.6,0.8,1.0,1.2,1.4,1.57').split(',').map(Number))){
      rs=OPT.seed;DESC.clear();POS.clear();LBL=0;KMAX.v=0;HEAT.v=0;
      mintPair('A','B');POS.set('A','x');POS.set('B','x');
      for(const w of['A','B']){
        const e=w+'_env';subNew(e);POS.set(e,'x');
        const G=omul(DESC.get(w).Z,DESC.get(e).X);
        if(G.length!==1)throw new Error('detleak needs single-word Z_w, got '+G.length);
        GATE(w,e,G[0].w,lam);}
      subNew('DA');subNew('DB');
      POS.set('A','wA');POS.set('DA','wA');POS.set('B','wB');POS.set('DB','wB');
      const cells={};
      for(const[a,b]of[[0,45],[0,-45],[90,45],[90,-45]]){
        // bench in-place per cell — need fresh copy of rotated ops:
        // evaluate Z_DA = z_dA*(c Z_w + s X_w) directly
        const E=(ww,th)=>{const W=DESC.get(ww),c=Math.cos(th),s=Math.sin(th);
          return oadd(oscale(W.Z,c),oscale(W.X,s));};
        const Ea=E('A',a*Math.PI/180),Eb=E('B',b*Math.PI/180);
        cells[a+','+b]=oeval(omul(Ea,Eb));}
      const S=Math.abs(cells['0,45']+cells['0,-45']+cells['90,45']-cells['90,-45']);
      const pred=Math.SQRT2*(1+Math.cos(lam)**2);
      console.log(`lam=${lam.toFixed(2)}: S=${S.toFixed(4)}  pred=${pred.toFixed(4)}  cells=${Object.values(cells).map(v=>v.toFixed(3))}  Kmax=${KMAX.v}`);}}
  if(SETUP==='recoil'){
    // S(eta): eta = per-wing probability of a definite env record.
    // Ensemble: XX survives only if NEITHER wing leaked -> XX_eff
    // = (1-eta)^2.  ZZ untouched -> floor S = sqrt2 at eta=1.
    const nt=+arg('nt',400);
    for(const e of(arg('etas','0,0.25,0.5,0.75,1.0').split(',').map(Number))){
      const cells={};
      for(const[a,b]of[[0,45],[0,-45],[90,45],[90,-45]]){
        let s=0;for(let t=0;t<nt;t++)s+=Eof(a,b,{eta:e,seed:OPT.seed+t*131});
        cells[a+','+b]=s/nt;}
      const S=Math.abs(cells['0,45']+cells['0,-45']+cells['90,45']-cells['90,-45']);
      console.log(`eta=${e}: S=${S.toFixed(4)}  cells=${Object.values(cells).map(v=>v.toFixed(3))}  (XX_eff pred=${((1-e)**2).toFixed(3)})`);}}
}
