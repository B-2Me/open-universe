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
//   --quant=N      int16 coeff grid (1/N, sat +-32768/N); STRICTLY
//                  CONTRACTIVE Math.trunc + true norm-delta x^2-q^2
//                  banked to desc_heat (round mints norm past
//                  Tsirelson: 2.8286; trunc: 2.8281 < 2sqrt2).
//                  Bit-depth cliff = pure staircase 4*trunc(.7071*N)/N:
//                  N>=256 -> 2.8281; 64->2.8125; 32/16->2.75;
//                  8->2.5; <=4 -> 2.0 (classical bound).  {X,Z}op
//                  EXACTLY 0 at all depths; eraser 0.9994 ~ float.
//   --lblmax=M     bounded birth-tag space with dead-id recycling.
//                  Census (live-id requirement): pair+2 records=4,
//                  swap=8, bath=4+nb.  lblmax=4 -> S=2.8284 exact;
//                  lblmax=6 swap -> 191/200 lblExhaust drops (honest
//                  register exhaustion).  Tags live ~subsystem
//                  lifetime within a trial — recycling matters across
//                  subsystem death (persistent lattice).
//
// MEASURED (algebra): S=2.8284 / uncond=0.0000 / E_cond exact /
//   {X,Z}=0 / K=inf eraser->1.0000, K=16->0.989, K=4->0.910 /
//   recoil S: 2.83,2.16,1.73,1.51,1.414 at eta=0..1 /
//   detleak: S(lam)=sqrt2(1+cos^2 lam) EXACT at all lam.
//
// MEASURED (engine, frozen v3.0.0, D=16, unbonded walkers):
//   clean corridor bell=psi: met=400/400, S_fix=2.8284.
//   transport: bax=14/13/12 -> S_fix 2.828/0/2.828 — one extra hop
//     flips one cell sector (180deg-about-x holonomy), exact match
//     to bell-v5-coinc's rotI law but carried IN the descriptor.
//   --readrot=0 (frame-locked readout wire) vs 1 (spin-coupled):
//     same signature, different cell sector — readout convention.
//   --nS=48 soup: 397/400 met, S=2.8284 (soup has no descriptors;
//     bath affects survival/geometry only — carrier-env GATE
//     coupling not yet wired).
//   --probe=engine  : descriptors mounted on unbonded bravais3
//       walkers (bond=-1, bondTab dormant); native F-holonomy
//       rotates descriptors in flight; analyzer/bench/counter
//       geometry identical to bell-v5-coinc.
//   --probe=engine --setup=2: HERALDED SWAP on the lattice —
//       two mints x=2/x=14 row (5,5), B/C walk inward to BSM
//       slab x=8 (CNOT+HAD+copies -> single herald courier,
//       <=c transit to counter x=10-12), A/D outward to
//       benches (t=4, before BSM at t=6 — delayed choice).
//       16-projector Born sampler -> single-shot clicks.
//       Parked/filed walkers are TRAPPED (ke=0 -> frozen F):
//       filed records cannot be re-scrambled; BSM requires
//       TRUE co-location posOf(B)==posOf(C) (G1 honest).
//       Wire parity gamma = STATIC corridor calibration:
//       measured once at fixed settings (zc at 0,0 ; xc at
//       90,90) on the canonical geometry, then applied to
//       every trial — never recomputed per trial (that
//       would be an oracle erasing real transport noise).
//       Herald-aware CHSH S=|mz(Ez45-Ez135)+mx(Ex45+Ex135)|.
//       MEASURED n=1200 canonical: cal=(+1,+1), met=1077,
//       neg=0, S_uncond=0.108, S_cond=2.82/2.81/2.82/2.90.
//       FALSIFICATION --bx=1 (B odd hop parity): cal still
//       (+1,+1), S_cond collapses to 0.01-0.09 — the flip
//       lands in the zz channel, cancels the xx channel.
//       sweep=0 conditioned E = +-1.0000 exactly.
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
// --quant=N: int16 fixed-point registers — coefficients rounded to
// the 1/N grid (N=8192 ~ Q2.13), saturated at +-32768/N; rounding
// residue banked into desc_heat like K-cap evictions (sealed
// side-ledger, same G3 pattern).  Quantize-on-write only: canon is
// the single write point for stored descriptors; meeting-time
// readout products stay exact.
const QUANT=+arg('quant',0);
// Math.trunc (toward zero): STRICTLY CONTRACTIVE — Math.round
// mints norm past the Tsirelson bound (cos45*8192=5792.62 ->
// 5793 -> S=2.8286 > 2sqrt2); truncation gives 5792 -> S=2.8281.
// Ledger banks the TRUE squared-norm delta x^2 - q^2 (>=0 under
// trunc), not (x-q)^2 — the latter undercounts ~19000x at Q2.13.
const qint=x=>{if(!QUANT)return x;
  const m=Math.min(Math.max(Math.trunc(x*QUANT),-32768),32767),q=m/QUANT;
  HEAT.v+=x*x-q*q;return q;};
function canon(o,K,heat){
  const m=new Map();
  for(const t of o){const k=wkey(t.w);const e=m.get(k);
    if(e)e.c=[e.c[0]+t.c[0],e.c[1]+t.c[1]];else m.set(k,{c:[...t.c],w:t.w});}
  let a=[...m.values()].filter(t=>Math.hypot(t.c[0],t.c[1])>1e-12);
  // K-cap eviction: drop smallest |c|, book |c|^2 to desc_heat (G3)
  if(K>0&&a.length>K){
    a.sort((x,y)=>Math.hypot(x.c[0],x.c[1])-Math.hypot(y.c[0],y.c[1]));
    while(a.length>K){const d=a.shift();heat.v+=d.c[0]*d.c[0]+d.c[1]*d.c[1];}}
  if(QUANT){for(const t of a){t.c[0]=qint(t.c[0]);t.c[1]=qint(t.c[1]);}
    a=a.filter(t=>t.c[0]!==0||t.c[1]!==0);}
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
let LBL=0;
// --lblmax=M: bounded local label space — birth tags recycle.
// Once M mints are used, a dead id (absent from every word in
// every subsystem's Z/X/Y ops) is reused; if none is dead the
// mint throws lblExhaust (hard register exhaustion -> drop).
const LBLMAX=+arg('lblmax',0);
const LMAX={v:0};              // max concurrent live-label census
const liveIds=()=>{const s=new Set();
  for(const I of DESC.values())for(const k of['Z','X','Y'])
    for(const t of I[k])for(const l of t.w.keys())s.add(l);
  return s;};
const nlab=()=>{
  if(!LBLMAX||LBL<LBLMAX)return ++LBL;
  const live=liveIds();LMAX.v=Math.max(LMAX.v,live.size);
  for(let i=1;i<=LBLMAX;i++)if(!live.has(i))return i;
  return -1;};
const DESC=new Map();
const HEAT={v:0};
const KMAX={v:0};
let K=+arg('K',0);   // 0 = uncapped; mutable for sweeps
function subNew(id){
  const l=nlab();if(l<0)throw new Error('lblExhaust:'+id);
  DESC.set(id,{l,Z:O(new Map([[l,'Z']])),X:O(new Map([[l,'X']])),
               Y:O(new Map([[l,'Y']]))});
  return id;}
// entangled pair birth on two fresh labels (|Phi+> sector):
//   Z_A=x1 X_A=z1 x2 Y_A=-y1 x2 ; Z_B=x1 z2 X_B=x2 Y_B=x1 y2
function mintPair(idA,idB){
  const l1=nlab(),l2=nlab();
  if(l1<0||l2<0)throw new Error('lblExhaust:'+idA+','+idB);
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
// label-exhaustion -> honest drop (bounded register ran out)
const tryTrial=f=>{try{return f()}catch(e){
  if(String(e).includes('lblExhaust'))return{dropped:true,why:'lbl'};
  throw e;}};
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
// ---------- probe=engine : descriptors on unbonded bravais3 walkers ----------
// setup=1 (default): direct pair corridor — see MEASURED above.
// setup=2: HERALDED SWAP on lattice — the bondTab-free composability
// test.  Two independent mints at x=2 and x=14 (row y=z=5):
//   A -> -x to bench at x=14 (wraps), record continues -x to ctr
//   B -> +x to BSM slab at x=8
//   C -> -x to BSM slab at x=8
//   D -> +x to bench at x=2, record continues +x to ctr
// B,C co-occupy the mid cell (different F -> exclusion permits),
// fire CNOT(B,C)+HAD(B)+copies -> herald courier walker carries
// (H1,H2) descriptors +x to counter slab x in {10,11,12}.  A and
// D bench at t=4, BSM at t=6 — delayed-choice ordering built in.
// Readout: 16-outcome projector table at the meeting (Gemini's
// formula) — genuine single-shot (oA,oD,mz,mx) clicks, P>=0
// assertion = live positivity audit under K-cap.
// Each carrier's (X,Y,Z) op-triple is transported by the native
// per-hop frame update h_step = F_prev^{-1} F_now — a signed
// permutation (2O is Clifford -> ZERO growth in K).  The bench
// couples carrier->detector descriptor at the analyzer site; the
// record rides the carrier to the counter slab.  --readrot=0 parks
// the bench record's frame (locked cable) vs rotating with F.
if(PROBE==='engine'){
  const file=fileURLToPath(new URL('../../docs/public/wasm/belt/bravais3.js',import.meta.url));
  const src=readFileSync(file,'utf8');
  const mod={exports:{}};
  new Function('module','exports','require','__dirname','__filename',src)(
    mod,mod.exports,require,dirname(file),file);
  const M=await(mod.exports.createBravais3||mod.exports)({});
  const g=n=>M[`_bravais3_${n}`];
  const{EL,CAY,INV}=R;
  const bmul=(a,b)=>(CAY[a>>1][b>>1]<<1)|((a^b)&1);
  const binv=a=>(INV[a>>1]<<1)|(a&1);
  const rotI=(f,v)=>{
    const q=EL[f>>1];const w=q[0],x=-q[1],y=-q[2],z=-q[3];
    const tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);
    return[v[0]+w*tx+(y*tz-z*ty),v[1]+w*ty+(z*tx-x*tz),v[2]+w*tz+(x*ty-y*tx)];};
  // signed permutation of (X,Y,Z) from a BV element (PE ignored:
  // sheet flips are central — invisible to the spin triple).
  const XYZ=['X','Y','Z'];
  const bvperm=f=>{
    const e=[[1,0,0],[0,1,0],[0,0,1]];
    return e.map(v=>{const r=rotI(f,v);
      for(let j=0;j<3;j++)if(Math.abs(r[j])>0.5)return[Math.sign(r[j])|0||1,j];
      throw new Error('non-Clifford transport?');});};
  // transport a subsystem's op triple by a signed permutation —
  // pure pointer shuffle + sign: zero monomial growth.
  const transport=(id,f)=>{
    const I=DESC.get(id),p=bvperm(f);
    const n=[0,1,2].map(i=>oscale(I[XYZ[p[i][1]]],p[i][0]));
    I.X=n[0];I.Y=n[1];I.Z=n[2];};
  const DD=16,axis=th=>[Math.sin(th),0,Math.cos(th)];
  const N=+arg('n',400),T=+arg('T',16);
  const SWEEP=arg('sweep',null);
  const bax=+arg('bax',14),aax=+arg('aax',6);
  const READROT=+arg('readrot',1); // does the bench record rotate with F?
  let PAIRSEQ=0;
  if(arg('setup','1')==='1'){
  function etrial(seed,aAng,bAng,T){
    DESC.clear();POS.clear();LBL=0;KMAX.v=0;HEAT.v=0;
    g('init')(DD,DD,DD,seed);
    g('gauge_mode')(1,8);g('couple_mode')(1,0);g('setmu')(0.3);
    const nSoup=+arg('nS',0);
    for(let i=0;i<nSoup;i++){
      const x=1+Math.floor(rnd()*14),y=3+Math.floor(rnd()*10),z=3+Math.floor(rnd()*10);
      const w=g('seed_walker')(x,y,z,2*bit());
      if(w>=0){g('wset')(w,5,-1);g('wset')(w,8,16+Math.floor(rnd()*33));}}
    const rho=+arg('wall',0);
    if(rho>0)for(let x=3;x<=15;x++)if(rnd()<rho)g('link_flip')(x,5,5,0);
    // mint: two unbonded walkers at (2,5,5), descriptor pair born
    const wa=g('seed_walker')(2,5,5,2*Math.floor(rnd()*48)),
          wb=g('seed_walker')(2,5,5,2*Math.floor(rnd()*48));
    if(wa<0||wb<0)return null;
    g('wset')(wa,5,0);g('wset')(wb,5,1);
    g('wset')(wa,8,+arg('wke',2048));g('wset')(wb,8,+arg('wke',2048));
    if(+arg('wmass',0)>0){g('wset')(wa,6,+arg('wmass'));g('wset')(wb,6,+arg('wmass'));}
    const pid=++PAIRSEQ;
    mintPair('c'+wa,'c'+wb); // DH pair descriptors (labels fresh)
    const Fp={};Fp[wa]=g('walker_get')(wa,3);Fp[wb]=g('walker_get')(wb,3);
    const rec={};
    const posOf=w=>`${g('walker_get')(w,0)},${g('walker_get')(w,1)},${g('walker_get')(w,2)}`;
    POS.set('c'+wa,posOf(wa));POS.set('c'+wb,posOf(wb));
    let res=null;const file={};
    const inCtr=(w,side)=>{
      const x=g('walker_get')(w,0),y=g('walker_get')(w,1),z=g('walker_get')(w,2);
      if(y!==5||z!==5)return false;
      return side==='A'?x>=9&&x<=10:x>=10&&x<=11;};
    for(let t=0;t<T&&!res;t++){
      g('tick')();
      // transport: per-hop holonomy rotates each carrier's triple
      for(const w of[wa,wb]){
        const fn=g('walker_get')(w,3);
        const h=bmul(binv(Fp[w]),fn);
        if(fn!==Fp[w]){transport('c'+w,h);Fp[w]=fn;}
        POS.set('c'+w,posOf(w));
        if(rec[w]&&READROT){ // bench record descriptor rides back
          const hid='D'+w;if(DESC.get(hid)){transport(hid,h);POS.set(hid,posOf(w));}}}
      // bench: at the analyzer site couple carrier->detector desc
      for(const[w,ang,site]of[[wa,aAng,aax],[wb,bAng,bax]]){
        if(!rec[w]&&g('walker_get')(w,0)===site){
          const hid='D'+w;subNew(hid);POS.set(hid,posOf(w));
          interact('c'+w,hid,()=>{
            RY('c'+w,ang);CNOT('c'+w,hid);},posOf(w));
          rec[w]={axis:ang,t:t,pid};}}
      // counter slab filing
      for(const[w,side]of[[wa,'A'],[wb,'B']]){
        if(rec[w]&&!(w in file)&&inCtr(w,side)){
          g('wset')(w,5,-1);
          file[w]={t:t,pid};}}
      if(wa in file&&wb in file&&file[wa].pid===file[wb].pid){
        const E=oeval(omul(DESC.get('D'+wa).Z,DESC.get('D'+wb).Z));
        res={E,lat:Math.abs(file[wa].t-file[wb].t),tMet:t,
             kmax:KMAX.v,heat:HEAT.v};}}
    if(!res)return{dropped:true};
    return res;}
  const Es={},nC={};let met=0;const drops={};
  const Ls=[],Ts=[];
  for(let t=0;t<N;t++){
    let a,b,ak,bk;
    if(SWEEP!==null){a=0;b=+SWEEP*Math.PI/180;ak='0';bk=SWEEP;}
    else{const ai=bit(),bi2=bit();
      a=ai*Math.PI/2;b=Math.PI/4+bi2*Math.PI/2;
      ak=ai?'x':'z';bk=bi2?'135':'45';}
    const r=tryTrial(()=>etrial(6000+t,a,b,T));
    if(!r)continue;
    if(r.dropped){drops.why=(drops.why||0)+1;continue;}
    met++;LMAX.v=Math.max(LMAX.v,liveIds().size);
    const k=ak+','+bk;
    Es[k]=(Es[k]||0)+r.E;nC[k]=(nC[k]||0)+1;Ls.push(r.lat);Ts.push(r.tMet);}
  const e={};for(const k in Es)e[k]=Es[k]/nC[k];
  console.log(`met=${met}/${N}  bell=${arg('bell','phi')}${QUANT?' quant='+QUANT:''}${LBLMAX?' lblmax='+LBLMAX+' LMAX='+LMAX.v:''}  E:`,Object.fromEntries(Object.entries(e).map(([k,v])=>[k,+v.toFixed(3)])));
  if(Ts.length)console.log(`tMet=${(Ts.reduce((a,b)=>a+b)/Ts.length).toFixed(1)} lat=${(Ls.reduce((a,b)=>a+b)/Ls.length).toFixed(1)}`);
  if(SWEEP===null){
    const fx=k=>e[k]||0;
    const Sfix=Math.abs(fx('x,45')+fx('x,135')+fx('z,45')-fx('z,135'));
    console.log(`S_fix=${Sfix.toFixed(4)}  (2sqrt2=2.828)`);}
  }
  // ================= heralded entanglement swap =================
  if(arg('setup','1')==='2'){
    const BSX=+arg('bsx',8),       // B-C meeting slab
          CTRA=+arg('ctra',10),CTRB=+arg('ctrb',12), // counter slab
          BENCHA=+arg('bena',14), // A bench (A going -x from 2)
          BENCHD=+arg('bend',2);  // D bench (D going +x from 14)
    // STATIC corridor calibration: the herald bits' meaning rides
    // transported wire parity (Q8 sign flips per x/y hop).  A lab
    // measures this convention ONCE per apparatus geometry and
    // applies it to every run — recomputing it per trial would
    // silently un-flip genuine scrambling (Pattern #2 oracle).
    let AZ=1,AX=1;
    function stri(seed,thA,thD,T,bx){
      DESC.clear();POS.clear();LBL=0;KMAX.v=0;HEAT.v=0;
      g('init')(DD,DD,DD,seed);
      g('gauge_mode')(1,8);g('couple_mode')(1,0);g('setmu')(0.3);
      const nSoup=+arg('nS',0);
      for(let i=0;i<nSoup;i++){
        const x=1+Math.floor(rnd()*14),y=3+Math.floor(rnd()*10),z=3+Math.floor(rnd()*10);
        const w=g('seed_walker')(x,y,z,2*bit());
        if(w>=0){g('wset')(w,5,-1);g('wset')(w,8,16+Math.floor(rnd()*33));}}
      // two independent pair mints — A,B at x=bx ; C,D at x=14
      const BX=bx!==undefined?bx:+arg('bx',2);
      const wa=g('seed_walker')(2,5,5,2*Math.floor(rnd()*48)),
            wb=g('seed_walker')(BX,5,5,2*Math.floor(rnd()*48)),
            wc=g('seed_walker')(14,5,5,2*Math.floor(rnd()*48)),
            wd=g('seed_walker')(14,5,5,2*Math.floor(rnd()*48));
      if(wa<0||wb<0||wc<0||wd<0)return null;
      g('wset')(wa,5,1);g('wset')(wb,5,0); // A -x, B +x
      g('wset')(wc,5,1);g('wset')(wd,5,0); // C -x, D +x
      for(const w of[wa,wb,wc,wd]){
        g('wset')(w,8,+arg('wke',2048));
        if(+arg('wmass',0)>0)g('wset')(w,6,+arg('wmass'));}
      mintPair('A','B');mintPair('C','D'); // DH descriptors
      const Fp={},car={A:wa,B:wb,C:wc,D:wd};
      const posOf=w=>`${g('walker_get')(w,0)},${g('walker_get')(w,1)},${g('walker_get')(w,2)}`;
      for(const id of['A','B','C','D'])POS.set(id,posOf(car[id]));
      for(const w of[wa,wb,wc,wd])Fp[w]=g('walker_get')(w,3);
      let bsm=false,hw=-1;
      const rec={},file={},parked={};
      const site=(w)=>`${g('walker_get')(w,0)},5,5`;
      const onRow=w=>g('walker_get')(w,1)===5&&g('walker_get')(w,2)===5;
      let res=null;
      for(let t=0;t<T&&!res;t++){
        g('tick')();
        // transport every descriptor-carrying walker by hop holonomy
        const carriers=[['A',wa],['B',wb],['C',wc],['D',wd]];
        if(hw>=0)carriers.push(['H',hw]);
        for(const[id,w]of carriers){
          const fn=g('walker_get')(w,3),h=bmul(binv(Fp[w]),fn);
          if(fn!==Fp[w]){
            if(id==='H'){if(READROT&&file.H===undefined){transport('H1',h);transport('H2',h);}}
            else transport(id,h);
            Fp[w]=fn;}
          if(id==='H'){POS.set('H1',site(w));POS.set('H2',site(w));}
          else POS.set(id,site(w));
          // bench records ride their wing walkers until filing
          if(rec[id]&&READROT&&file[id]===undefined){const hid='D'+id;
            if(DESC.get(hid)){transport(hid,h);POS.set(hid,site(w));}}}
        // benches: A at BENCHA going -x, D at BENCHD going +x
        for(const[id,w,ang,site]of[
            ['A',wa,thA,BENCHA],['D',wd,thD,BENCHD]]){
          if(!rec[id]&&g('walker_get')(w,0)===site&&onRow(w)){
            const hid='D'+id;subNew(hid);POS.set(hid,posOf(w));
            interact(id,hid,()=>{RY(id,ang);CNOT(id,hid);},posOf(w));
            rec[id]={t};}}
        // BSM: B,C trapped at the mid slab (ke=0 -> hop_rate=0:
        // frozen in place, F stops evolving, descriptor transport
        // halts).  Fire ONLY on true physical co-location — the
        // G1 interact() assertion then bites honestly.
        for(const[id,w,face]of[['B',wb,'lo'],['C',wc,'hi']]){
          if(!bsm&&!parked[id]&&onRow(w)){
            const x=g('walker_get')(w,0);
            const hit=face==='lo'?x>=BSX:x<=BSX;
            if(hit){g('wset')(w,8,0);parked[id]=t;}}}
        if(!bsm&&parked.B!==undefined&&parked.C!==undefined
           &&posOf(wb)===posOf(wc)){
          const mid=posOf(wb);
          hw=g('seed_walker')(g('walker_get')(wb,0),5,5,2*Math.floor(rnd()*48));
          if(hw<0)return{dropped:true,why:'heraldseed'};
          g('wset')(hw,5,0);g('wset')(hw,8,+arg('wke',2048));
          if(+arg('wmass',0)>0)g('wset')(hw,6,+arg('wmass'));
          subNew('H1');subNew('H2');
          POS.set('H1',mid);POS.set('H2',mid);Fp[hw]=g('walker_get')(hw,3);
          interact('B','C',()=>{CNOT('B','C');},mid);
          interact('B','H2',()=>{HAD('B');CNOT('B','H2');},mid);
          interact('C','H1',()=>{CNOT('C','H1');},mid);
          bsm=t;}
        // counter filing: herald courier + wing records trap at
        // slab (ke=0 -> frozen register; filed records cannot be
        // re-scrambled by post-arrival wandering)
        const inCtr=(w,face)=>{const x=g('walker_get')(w,0);
          if(!onRow(w))return false;
          return face==='lo'?x>=CTRA&&x<=CTRA+1:x>=CTRB-1&&x<=CTRB;};
        if(hw>=0&&!file.H&&inCtr(hw,'lo')){g('wset')(hw,8,0);file.H=t;}
        for(const[id,w]of[['A',wa],['D',wd]])
          if(rec[id]&&!file[id]&&inCtr(w,id==='A'?'hi':'lo')){
            g('wset')(w,8,0);file[id]=t;}
        if(file.H!==undefined&&file.A!==undefined&&file.D!==undefined){
          // meeting: 16-outcome projector table -> single-shot click
          const ZA=DESC.get('DA').Z,ZD=DESC.get('DD').Z,
                H1=DESC.get('H1').Z,H2=DESC.get('H2').Z,one=O(new Map());
          // wire parity folded via the STATIC corridor calibration
          // (AZ/AX measured once before the run — below).  zc/xc
          // are the raw projector coefficients, exported so the
          // calibrator can read the convention off a fixed-setting
          // trial; recomputing the convention per trial would be an
          // oracle that silently erases real transport noise.
          const zc=oeval(omul(omul(ZA,ZD),H1)),
                xc=oeval(omul(omul(ZA,ZD),H2));
          const probs=[];
          let neg=false;
          for(const oa of[1,-1])for(const od of[1,-1])
            for(const mz of[1,-1])for(const mx of[1,-1]){
              const P=omul(omul(
                oadd(oscale(one,0.5),oscale(ZA,0.5*oa)),
                oadd(oscale(one,0.5),oscale(ZD,0.5*od))),
                omul(oadd(oscale(one,0.5),oscale(H1,0.5*mz)),
                     oadd(oscale(one,0.5),oscale(H2,0.5*mx))));
              const p=oeval(P);if(p<-1e-9)neg=true;
              probs.push([Math.max(0,p),oa,od,mz,mx]);}
          const tot=probs.reduce((s,p)=>s+p[0],0);
          let rr=rnd()*tot,pick=probs[15];
          for(const p of probs){rr-=p[0];if(rr<=0){pick=p;break;}}
          if(+arg('dump',0)){
            console.log('  probs:',probs.map(p=>p[0].toFixed(4)).join(' '),'tot='+tot.toFixed(3),'pick='+pick.slice(1).join(','));}
          LMAX.v=Math.max(LMAX.v,liveIds().size);
          res={oa:pick[1],od:pick[2],mz:pick[3]*AZ,mx:pick[4]*AX,
               zc,xc,neg,ll:liveIds().size,
               tBs:bsm,lat:Math.max(file.A,file.D,file.H)-
                    Math.min(file.A,file.D,file.H),tMet:t,
               kmax:KMAX.v,heat:HEAT.v};
          if(+arg('dump',0)){const ws=o=>o.map(t=>'['+[...t.w.entries()].sort().map(x=>x[0]+x[1]).join(',')+']:'+t.c[0].toFixed(3)+(t.c[1]?(t.c[1]>0?'+':'')+t.c[1].toFixed(3)+'i':''));
            console.log('  Z_DA:',ws(DESC.get('DA').Z));
            console.log('  Z_DD:',ws(DESC.get('DD').Z));
            console.log('  H1  :',ws(DESC.get('H1').Z));
            console.log('  H2  :',ws(DESC.get('H2').Z));
            const pcond=omul(omul(ZA,ZD),omul(H1,H2));
            console.log('  uncond <ZAZD>='+oeval(omul(ZA,ZD)).toFixed(3),' <ZAZD H1H2>='+oeval(pcond).toFixed(3));}}}
      if(!res)return{dropped:true,bsm};
      return res;}
    // calibrate once on the canonical geometry (bx=2): zc at
    // (0,0) reads gamma_z; xc at (90,90) reads gamma_x.  The
    // constants then stay fixed for the whole run — asymmetric
    // paths (--bx), soup hits and wmass jitter show up honestly
    // as degraded S_cond instead of being calibrated away.
    const TCAL=+arg('T',24);
    AZ=0;AX=0;
    for(let i=0;(AZ===0||AX===0)&&i<16;i++){
      if(AZ===0){const c=tryTrial(()=>stri(880000+i,0,0,TCAL,2));
        if(c&&!c.dropped&&Math.abs(c.zc)>1e-9)AZ=Math.sign(c.zc);}
      if(AX===0){const c=tryTrial(()=>stri(881000+i,Math.PI/2,Math.PI/2,TCAL,2));
        if(c&&!c.dropped&&Math.abs(c.xc)>1e-9)AX=Math.sign(c.xc);}}
    AZ=AZ||1;AX=AX||1;
    console.log(`corridor calibration: gamma_z=${AZ} gamma_x=${AX}`);
    const cells={},ccnt={},mzc={},un={},unN={};
    let met=0,drops=0,negs=0,dlbl=0;const Ls=[],Ts=[];
    for(let t=0;t<N;t++){
      let a,b,ak,bk;
      if(SWEEP!==null){a=0;b=+SWEEP*Math.PI/180;ak='0';bk=SWEEP;}
      else{const ai=bit(),bi2=bit();
        a=ai*Math.PI/2;b=Math.PI/4+bi2*Math.PI/2;
        ak=ai?'x':'z';bk=bi2?'135':'45';}
      const r=tryTrial(()=>stri(9000+t,a,b,+arg('T',24)));
      if(!r)continue;
      if(r.dropped){drops++;if(r.why==='lbl')dlbl++;continue;}
      met++;if(r.neg)negs++;
      const k=ak+','+bk,hk=r.mz+','+r.mx,jk=k+';'+hk;
      mzc[hk]=(mzc[hk]||0)+1;
      ccnt[jk]=(ccnt[jk]||0)+1;
      cells[jk]=(cells[jk]||0)+r.oa*r.od;
      un[k]=(un[k]||0)+r.oa*r.od;unN[k]=(unN[k]||0)+1;
      Ls.push(r.lat);Ts.push(r.tMet);}
    const eC={};for(const k in cells)eC[k]=cells[k]/ccnt[k];
    const eU={};for(const k in un)eU[k]=un[k]/unN[k];
    console.log(`met=${met}/${N} drops=${drops}${dlbl?' (lblExhaust='+dlbl+')':''} neg=${negs} LMAX=${LMAX.v}${QUANT?' quant='+QUANT:''}${LBLMAX?' lblmax='+LBLMAX:''}  herald counts:`,mzc);
    console.log('unconditioned E:',Object.fromEntries(Object.entries(eU).map(([k,v])=>[k,+v.toFixed(3)])));
    // S_uncond and per-sector conditioned S on the canonical quad
    const q=['z,45','z,135','x,45','x,135'];
    const Sun=Math.abs((eU['x,45']||0)+(eU['x,135']||0)+(eU['z,45']||0)-(eU['z,135']||0));
    console.log(`S_uncond=${Sun.toFixed(4)}`);
    if(SWEEP!==null){
      for(const hk of Object.keys(mzc).sort())
        console.log(`  herald ${hk}: n=${mzc[hk]} E_cond=${(eC[Object.keys(eU)[0]+';'+hk]||0).toFixed(4)}`);}
    else for(const hk of Object.keys(mzc).sort()){
      const E=q.map(c=>eC[c+';'+hk]||0);
      // herald-aware CHSH: each sector is a different Bell state —
      // fold its effective bits into the sign pattern.
      const[emz,emx]=hk.split(',').map(Number);
      const S=Math.abs(emz*(E[0]-E[1])+emx*(E[2]+E[3]));
      console.log(`  herald ${hk}: n=${mzc[hk]} E_cells=${E.map(v=>v.toFixed(3))} S_cond=${S.toFixed(4)}`);}
    if(Ts.length)console.log(`tMet=${(Ts.reduce((a,b)=>a+b)/Ts.length).toFixed(1)} condWindow=${(Ls.reduce((a,b)=>a+b)/Ls.length).toFixed(1)}`);
  }
}
