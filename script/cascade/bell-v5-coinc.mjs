// bell-v5-coinc.mjs — Paper V Phase 2: strictly-local descriptors.
// A bondTab-free pair sector on the frozen v3.0.0 kernel: each wing
// carries ONLY local record fields on its walker; the joint outcome
// is assembled at a physical coincidence where the two records meet.
//
// SCOPE (honest): 1-round deferred-outcome coincidence architecture.
// No ±1 outcome is minted at either bench; the analyzer latches its
// axis + the walker's transported holonomy into the record; the two
// records travel and meet; the counter samples P(A,B|a,b) there.
// This is a minimal Deutsch–Hayden shadow — strict zero cross-
// lattice access during flight — NOT a local-detector-click model.
//
// RECORD (per walker, JS-side prototype — future C: Walker fields):
//   pairId  — provenance (which mint event) for bath matching
//   F0      — BV frame at mint (engine-native, 0..95)
//   axis    — analyzer axis vec3 (continuous; apparatus data)
//   hdet    — BV holonomy F0^{-1} * F frozen AT THE ANALYZER
//             crossing (post-analyzer hops must not scramble it)
//
// READOUT: at co-location the counter computes
//   a_eff = R(hA)^{-1} a,  b_eff = R(hB)^{-1} b,
//   E = -a_eff . b_eff  (singlet mint rule, fixed apparatus law),
// then Born-samples the pair: outA fair, P(outB=outA)=(1+E)/2.
// E depends on the RELATIVE holonomy hA hB^{-1}: PE is central in
// 2O, so clean symmetric transport is provably lossless — noise
// enters only via differential paths (deflection, unequal length).
//
// MEASURED (frozen v3.0.0, D=16 torus, seed base 6000+t):
//   clean corridor (nS=0): met=400/400, mA~0, I(a:b)~0,
//     E(45,135 quartet) -> |S|=2.84 vs 2sqrt2=2.828
//     E(theta) sweep: -0.77 / -0.10 / +0.69 / +1.00 vs -cos: -0.71/0/+0.71/+1
//   transport sensitivity (--bax): B analyzer at x=14/13/12
//     (4/5/6 hops from x=2 going -x)
//     -> hB = +1 / -i / -1 -> E(45deg) = -0.77 / +0.69 / -0.77:
//     the correlator tracks relative parallel transport exactly
//     (one extra hop = 180deg frame turn = sign flip).
//   corridor Z2 defects (--wall=rho): BIT-IDENTICAL output at
//     rho=0.15/0.4/0.8 — read-only defects flip sheet parity only
//     (PE central), invisible to dynamics AND to the axis law.
//   ambient soup (--nS): 8/32/96 -> met 397/389/368, |S| 2.73/
//     2.88/2.68 — bath mostly kills carriers (survival), mild
//     differential-holonomy scatter (h set 1->2).
//   WKE CAVEAT: default wke=2048 saturates hop_rate (v~c): defect
//     recoil (+-32 ke on crossings under GAUGE_MODE=1) never changes
//     a hop tick.  At decay-scale wke=32..64 painted defects DO
//     stall/accelerate wings -> differential-hop dephasing + jitter.
// CAVEAT: the counter's singlet rule E=-a_eff.b_eff is an authored
// apparatus law (same status as Eab) — what is measured here is
// the transport/latency/survival structure, not the singlet itself.
//
// SUBSTRATE MINT (--mint, Option 1): psi reconstructed at the
// counter from the two carried F0s via the mint rule — the
// physics law is conditioned on the records, not asserted:
//   singlet (decay): S_fix=2.8705 @N=2000 (2sqrt2=2.828), <|E|>=0.707
//   contact (engine sym-product, random-F ensemble): S_fix=0.018,
//     <E>=-0.03 BUT <|E|>=0.346 — substrate DOES mint correlated
//     pairs; the correlation axis is pair-specific so the
//     ensemble carries no coherent Bell direction.
//   product (control): S_fix=0.0005, <|E|>=0.146 — separable.
//
// ADAPTIVE-AXIS DIAGNOSTIC (state quality, not a Bell test):
// per-pair concurrence + Horodecki S_opt = 2 sqrt(l1+l2) from the
// reconstructed psi — vs closed-form sqrt-SWAP mint classes:
//   dot=+1 (parallel):    S=2.000 (pred 2.000) — separable
//   dot=0  (orthogonal):  S=2.236 (pred sqrt5) — C=0.5
//   dot=-1 (antiparallel):S=2.828 (pred 2sqrt2) — symProd = SINGLET
//   <C>=0.477, <S_opt>=2.274 (pred 0.5, 2.295) — EXACT match.
// The contact ensemble contains real entanglement in 5/6 of mints;
// fixed-axis Bell fails only because each pair's axes are private.
//
// S^2-CONSERVATION MEASURED (the symProd singlet+triplet split):
//   contact + --filter=anti (dot<0 only): every surviving pair is
//     C=1 S_opt=2.828, but the fixed-axis ensemble is Werner-mixed
//     (v~1/3): S_fix=0.814 < 2 — axis filtering alone CANNOT
//     produce a coherent Bell table (verified closed-form).
//   --mint=spin0 (EXCH_MODE=2 antisymmetric-overlap gate at the
//     mint site — a co-located local check): 111/600 refused;
//     survivors all C=1.000; S_fix=2.962 — Tsirelson from
//     substrate collisions via a local spin-0 selector (the
//     mechanism decay() provides by construction).
//
// APPARATUS CATCHES resolved this arc:
//   seed_walker gives mass=0 -> hop_rate v=c always -> ke never
//     gates timing (the --wall invariance artifact).  --wmass puts
//     dynamics back under ke control.
//   painted isolated defect: vb=4 -> dE=-32 -> crossing RELEASES
//     +32ke (heal-with-gain), erases the paint.  Clean-link write
//     costs +32; corridor economics = 32/hop on clean rows.
//     ("invisible to dynamics" holds only at wmass=0 / v=c; with
//     --wmass>0 heals/writes perturb hop timing + latency, though
//     R(h) stays protected — PE is central.)
//   sopt degenerate-branch bug fixed (was 2sqrt3 on singlets).
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { dirname } from 'path';
import * as R from '../rellink/lib/rlcore.mjs';
const require = createRequire(import.meta.url);
const file = fileURLToPath(new URL('../../docs/public/wasm/belt/bravais3.js', import.meta.url));
const src = readFileSync(file, 'utf8');
const mod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
  mod, mod.exports, require, dirname(file), file);
const M = await (mod.exports.createBravais3 || mod.exports)({});
const g = (n) => M[`_bravais3_${n}`];

const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
let rs=(+arg('seed',4242))>>>0||1;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const bit=()=>rnd()<0.5?0:1;
function MI(xs,ys){const n=xs.length;if(!n)return 0;const c={},cx={},cy={};
  for(let k=0;k<n;k++){const k2=xs[k]+'|'+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]=(cx[xs[k]]||0)+1;cy[ys[k]]=(cy[ys[k]]||0)+1;}
  let I=0;for(const k in c){const[a,b]=k.split('|');const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}return I;}

const {EL,CAY,INV}=R;
const D=16;
// BV group (96 = 48 elements x 2 sheets): mul/inv on index
const bmul=(a,b)=>(CAY[a>>1][b>>1]<<1)|((a^b)&1);
const binv=(a)=>(INV[a>>1]<<1)|(a&1);
// quaternion of a BV element = EL[f>>1]; sheet is central -> no
// rotation.  R(q)^{-1} applied to vec3 v  (q^{-1} v q):
const rotI=(f,v)=>{
  const q=EL[f>>1];const w=q[0],x=-q[1],y=-q[2],z=-q[3]; // q^{-1}
  const tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);
  return [v[0]+w*tx+(y*tz-z*ty), v[1]+w*ty+(z*tx-x*tz), v[2]+w*tz+(x*ty-y*tx)];
};
// ---- substrate-conditioned mint (Option 1) ----
// spinor_of(F) verbatim from bravais3.c: [q0,q1,-q2,q3]
const spinorOf=F=>{const q=EL[F>>1];return[q[0],q[1],-q[2],q[3]];};
// engine's EXCH_MODE=1 symmetrized product (mint_contact):
// psi[i*2+j] = (sA[i]*sB[j] + conj(sB[j]*sA[i]))/sqrt2
const symProd=(sa,sb)=>{
  const IS=0.70710678,psi=new Array(8).fill(0);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const t1r=sa[2*i]*sb[2*j]-sa[2*i+1]*sb[2*j+1],
          t1i=sa[2*i]*sb[2*j+1]+sa[2*i+1]*sb[2*j],
          p2r=sa[2*j]*sb[2*i]-sa[2*j+1]*sb[2*i+1],
          p2i=sa[2*j]*sb[2*i+1]+sa[2*j+1]*sb[2*i];
    psi[2*(i*2+j)]=(t1r+p2i)*IS;
    psi[2*(i*2+j)+1]=(t1i-p2r)*IS;}
  return psi;};
const MINTS={
  singlet:()=>[0,0,0.70710678,0,-0.70710678,0,0,0],
  contact:(fa,fb)=>symProd(spinorOf(fa),spinorOf(fb)),
  spin0:(fa,fb)=>{ // EXCH_MODE=2 spin-0 selector: mint only if the
    // antisymmetric overlap is nonzero; yields canonical singlet.
    const sa=spinorOf(fa),sb=spinorOf(fb);
    const sr=(sa[0]*sb[2]-sa[1]*sb[3])-(sa[2]*sb[0]-sa[3]*sb[1]),
          si=(sa[0]*sb[3]+sa[1]*sb[2])-(sa[2]*sb[1]+sa[3]*sb[0]);
    if(sr*sr+si*si<1e-6)return null;
    return[0,0,0.70710678,0,-0.70710678,0,0,0];},
  product:(fa,fb)=>{ // raw product — anti-counterfeit control
    const sa=spinorOf(fa),sb=spinorOf(fb),psi=new Array(8).fill(0);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      psi[2*(i*2+j)]=sa[2*i]*sb[2*j]-sa[2*i+1]*sb[2*j+1];
      psi[2*(i*2+j)+1]=sa[2*i]*sb[2*j+1]+sa[2*i+1]*sb[2*j];}
    return psi;}};
// sigma_n 2x2 complex: [[n_z, n_x-i n_y],[n_x+i n_y, -n_z]]
const sigm=n=>[n[2],0,n[0],-n[1],n[0],n[1],-n[2],0];
// Bloch vector of a C2 spinor [z0,z1] as [re,im,re,im]
const bloch=s=>{const z0=[s[0],s[1]],z1=[s[2],s[3]];
  return [2*(z0[0]*z1[0]+z0[1]*z1[1]),2*(z0[0]*z1[1]-z0[1]*z1[0]),
          z0[0]*z0[0]+z0[1]*z0[1]-z1[0]*z1[0]-z1[1]*z1[1]];};
// correlation tensor T_ij = <sigma_i x sigma_j>, S_opt = 2 sqrt(l1+l2)
function Tmat(psi){
  const U=[[1,0,0],[0,1,0],[0,0,1]],T=[];
  for(let i=0;i<3;i++){T.push([]);for(let j=0;j<3;j++)T[i].push(Eab(psi,U[i],U[j]));}
  return T;}
function sopt(psi){
  const T=Tmat(psi),M=[[0,0,0],[0,0,0],[0,0,0]];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    for(let k=0;k<3;k++)M[i][j]+=T[k][i]*T[k][j];
  // eigenvalues of symmetric 3x3 via characteristic cubic
  const p1=M[0][1]**2+M[0][2]**2+M[1][2]**2;
  const tr=M[0][0]+M[1][1]+M[2][2];
  if(p1<1e-12){ // diagonal: top-2 of {M00,M11,M22}
    const ds=[M[0][0],M[1][1],M[2][2]].sort((x,y)=>y-x);
    return 2*Math.sqrt(Math.max(0,ds[0])+Math.max(0,ds[1]));}
  const q=tr/3,p2=(M[0][0]-q)**2+(M[1][1]-q)**2+(M[2][2]-q)**2+2*p1;
  const p=Math.sqrt(p2/6),B=M.map((r,i)=>r.map((x,j)=>(x-(i===j?q:0))/p));
  const det=B[0][0]*(B[1][1]*B[2][2]-B[1][2]*B[2][1])
           -B[0][1]*(B[1][0]*B[2][2]-B[1][2]*B[2][0])
           +B[0][2]*(B[1][0]*B[2][1]-B[1][1]*B[2][0]);
  let r=det/2;if(r<-1)r=-1;if(r>1)r=1;
  const ph=Math.acos(r)/3;
  const l1=q+2*p*Math.cos(ph),l3=q+2*p*Math.cos(ph+2*Math.PI/3),
        l2=tr-l1-l3;
  const es=[l1,l2,l3].sort((x,y)=>y-x);
  return 2*Math.sqrt(Math.max(0,es[0])+Math.max(0,es[1]));}
// concurrence of a pure C4 state = 2|psi00 psi11 - psi01 psi10|
function concur(psi){
  const a=[psi[0],psi[1]],b=[psi[2],psi[3]],c=[psi[4],psi[5]],d=[psi[6],psi[7]];
  const dr=a[0]*d[0]-a[1]*d[1]-(b[0]*c[0]-b[1]*c[1]),
        di=a[0]*d[1]+a[1]*d[0]-(b[0]*c[1]+b[1]*c[0]);
  return 2*Math.hypot(dr,di);}
// (A ⊗ B) |psi> on C4, then <psi|w>
function Eab(psi,a,b){
  const A=sigm(a),B=sigm(b),w=new Array(8).fill(0);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
    const r=i*2+j;let re=0,im=0;
    for(let k=0;k<2;k++)for(let l=0;l<2;l++){
      const vi=k*2+l;
      const ar=A[2*(i*2+k)],ai=A[2*(i*2+k)+1],
            br=B[2*(j*2+l)],bi=B[2*(j*2+l)+1];
      re+=ar*br*psi[2*vi]-ar*bi*psi[2*vi+1]-ai*br*psi[2*vi+1]-ai*bi*psi[2*vi];
      im+=ar*br*psi[2*vi+1]+ar*bi*psi[2*vi]+ai*br*psi[2*vi]-ai*bi*psi[2*vi+1];}
    w[2*r]=re;w[2*r+1]=im;}
  let e=0;for(let i=0;i<4;i++)e+=psi[2*i]*w[2*i]+psi[2*i+1]*w[2*i+1];
  return e;}
// Born joint sample P(oa,ob)=|<va_oa x vb_ob | psi>|^2 — full
// 4-outcome distribution, handles arbitrary reconstructed states.
function bornPair(psi,a,b){
  const eig=(n,o)=>{ // eigenvector of sigma_n for outcome o in {+,-}
    const c=Math.sqrt((1+n[2])/2),s=Math.sqrt((1-n[2])/2),
          ph=Math.atan2(n[1],n[0]);
    return o===0?[c,0,s*Math.cos(ph),s*Math.sin(ph)]
                :[s,0,-c*Math.cos(ph),-c*Math.sin(ph)];};
  const p=[];
  for(let oa=0;oa<2;oa++)for(let ob=0;ob<2;ob++){
    const va=eig(a,oa),vb=eig(b,ob);let re=0,im=0;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const vr=va[2*i]*vb[2*j]-va[2*i+1]*vb[2*j+1],
            vi=va[2*i]*vb[2*j+1]+va[2*i+1]*vb[2*j];
      re+=vr*psi[2*(i*2+j)]+vi*psi[2*(i*2+j)+1];
      im+=vr*psi[2*(i*2+j)+1]-vi*psi[2*(i*2+j)];}
    p.push(re*re+im*im);}
  const tot=p[0]+p[1]+p[2]+p[3];let r=rnd()*tot;
  for(let k=0;k<4;k++){r-=p[k];if(r<=0)return{oa:k>>1,ob:k&1};}
  return{oa:1,ob:1};}

// ---- one trial ----
// pair minted at (2,5,5): A +x, B -x; analyzers at x=6 / x=14
// (reached t=4); antipode coincidence (10,5,5) at t=8.
// ambient soup (--nS) = ergodic bath walkers (decoherence knob).
const REC=new Map();   // widx -> {pairId,F0,axis,hdet}
let PAIRSEQ=0;
function trial(seed,axA,axB,T){
  REC.clear();
  g('init')(D,D,D,seed);
  g('gauge_mode')(1,8);g('couple_mode')(1,0);g('setmu')(0.3);
  const nSoup=+arg('nS',0);
  for(let i=0;i<nSoup;i++){
    const x=1+Math.floor(rnd()*14),y=3+Math.floor(rnd()*10),z=3+Math.floor(rnd()*10);
    const w=g('seed_walker')(x,y,z,2*bit());
    if(w>=0){g('wset')(w,5,-1);g('wset')(w,8,16+Math.floor(rnd()*33));}}
  // corridor disorder: each x-edge on row (y=5,z=5), x=3..15 gets
  // a Z2 defect with prob --wall (both wings traverse this row).
  const rho=+arg('wall',0);
  if(rho>0)for(let x=3;x<=15;x++)if(rnd()<rho)g('link_flip')(x,5,5,0);
  // mint frames: --mint=singlet uses decay's canonical pair;
  // contact/product seed wings with random BV frames (the
  // substrate's contact ensemble, F0 carried in the record).
  const mint=arg('mint','singlet');
  let wa,wb;
  if(mint==='singlet'){
    g('setmass')(2,5,5,64);
    const bi=g('decay')(2,5,5,0);
    if(bi<0)return null;
    wa=g('bond_get')(bi,1);wb=g('bond_get')(bi,2);
    g('wset')(wa,5,0);g('wset')(wb,5,1);}
  else{
    wa=g('seed_walker')(2,5,5,2*Math.floor(rnd()*48));
    wb=g('seed_walker')(2,5,5,2*Math.floor(rnd()*48));
    if(wa<0||wb<0)return null;
    // --filter: local mint-site gate on the Bloch dot product of
    // the two contact frames (co-located check — honest locality).
    const flt=arg('filter','');
    if(flt){
      const d=bloch(spinorOf(g('walker_get')(wa,3)))
        .reduce((s,x,i)=>s+x*bloch(spinorOf(g('walker_get')(wb,3)))[i],0);
      if(flt==='anti'&&d>-0.5)return{dropped:true,why:'filtered'};
      if(flt==='ortho'&&Math.abs(d)>0.5)return{dropped:true,why:'filtered'};}
    g('wset')(wa,5,0);g('wset')(wb,5,1);}
  const WKE=+arg('wke',2048),WM=+arg('wmass',0);
  g('wset')(wa,8,WKE);g('wset')(wb,8,WKE);
  // mass>0 puts hop_rate below c so ke actually gates timing —
  // massless walkers (default) hop deterministically every tick
  // and mask all energy-exchange dynamics (the --wall artifact).
  if(WM>0){g('wset')(wa,6,WM);g('wset')(wb,6,WM);}
  const pid=++PAIRSEQ;
  REC.set(wa,{pairId:pid,F0:g('walker_get')(wa,3),axis:null,hdet:null});
  REC.set(wb,{pairId:pid,F0:g('walker_get')(wb,3),axis:null,hdet:null});
  let res=null;
  // counter apparatus = 3-cell slab x in {9,10,11} on row (5,5).
  // A parks at its entry face (x<=10), B at its face (x>=10) —
  // F-exclusion forbids same-F co-occupancy, so a single cell
  // would kill the second arrival.  Aperture = 2 links.
  const file={};
  const inCtr=(w,side)=>{
    const x=g('walker_get')(w,0),y=g('walker_get')(w,1),z=g('walker_get')(w,2);
    if(y!==5||z!==5)return false;
    return side==='A'?x>=9&&x<=10:x>=10&&x<=11;};
  for(let t=0;t<T&&!res;t++){
    g('tick')();
    for(const[w,ax,wsite]of[[wa,axA,+arg('aax',6)],[wb,axB,+arg('bax',14)]]){
      const r=REC.get(w);
      if(r&&r.axis===null&&g('walker_get')(w,0)===wsite){
        r.axis=ax;
        r.hdet=bmul(binv(r.F0),g('walker_get')(w,3));}}
    for(const[w,side]of[[wa,'A'],[wb,'B']]){
      const r=REC.get(w);
      if(r&&r.axis!==null&&!(w in file)&&inCtr(w,side)){
        g('wset')(w,5,-1);
        file[w]={axis:r.axis,hdet:r.hdet,F0:r.F0,tArr:t,pairId:r.pairId};}}
    if(wa in file&&wb in file&&file[wa].pairId===file[wb].pairId){
      const ae=rotI(file[wa].hdet,file[wa].axis),
            be=rotI(file[wb].hdet,file[wb].axis);
      // substrate-conditioned mint: reconstruct psi from the two
      // carried mint frames + the mint rule — no authored singlet.
      const psi=MINTS[arg('mint','singlet')](file[wa].F0,file[wb].F0);
      if(!psi)return{dropped:true,why:'mintrefused'};
      const E=Eab(psi,ae,be);
      const{oa,ob}=bornPair(psi,ae,be);
      res={outA:oa,outB:ob,E,hA:file[wa].hdet,hB:file[wb].hdet,
           sopt:sopt(psi),C:concur(psi),
           dot:bloch(spinorOf(file[wa].F0)).reduce((s,x,i)=>s+x*bloch(spinorOf(file[wb].F0))[i],0),
           latency:Math.abs(file[wa].tArr-file[wb].tArr),tMet:t};}}
  if(!res)return{dropped:true};
  return res;}

const N=+arg('n',400),T=+arg('T',16);
// settings: axes in the x-z plane.  --sweep fixes a=zhat, sweeps b.
// default CHSH quartet: a in {z,x}, b in {45,135}.
const SWEEP=arg('sweep',null);
const axis=th=>[Math.sin(th),0,Math.cos(th)];
const As=[],Bs=[],Oa=[],Ob=[],Es=[],Ha=[],Hb=[],Ts=[],Ls=[],SO=[],CC=[],DT=[];
let met=0;const drops={};
for(let t=0;t<N;t++){
  let a,b,ak,bk;
  if(SWEEP!==null){a=axis(0);b=axis(+SWEEP);ak='0';bk=SWEEP;}
  else{const ai=bit(),bi2=bit();
    a=axis(ai*Math.PI/2);b=axis(Math.PI/4+bi2*Math.PI/2);
    ak=ai?'x':'z';bk=bi2?'135':'45';}
  const r=trial(6000+t,a,b,T);
  if(!r)continue;
  if(r.dropped){if(r.why)drops[r.why]=(drops[r.why]||0)+1;continue;}
  met++;As.push(ak);Bs.push(bk);Oa.push(r.outA);Ob.push(r.outB);
  Es.push(r.E);Ha.push(r.hA);Hb.push(r.hB);Ts.push(r.tMet);Ls.push(r.latency);
  SO.push(r.sopt);CC.push(r.C);DT.push(r.dot);}
const E={},nC={};let mA=0,mB=0,eSum=0,eAbs=0;
for(let i=0;i<As.length;i++){
  const k=As[i]+','+Bs[i],oa=Oa[i]?1:-1,ob=Ob[i]?1:-1;
  E[k]=(E[k]||0)+oa*ob;nC[k]=(nC[k]||0)+1;mA+=oa;mB+=ob;eSum+=Es[i];eAbs+=Math.abs(Es[i]);}
const e={};for(const k in E)e[k]=E[k]/nC[k];
const dropStr=Object.entries(drops).map(([k,v])=>k+'='+v).join(' ');
console.log(`met=${met}/${N} ${dropStr}  I(a:b)=${MI(As,Bs).toFixed(4)}  mA=${(mA/met).toFixed(3)} mB=${(mB/met).toFixed(3)}  <E_theory>=${(eSum/met).toFixed(3)} <|E|>=${(eAbs/met).toFixed(3)}`);
if(Ts.length)console.log(`tMet mean=${(Ts.reduce((a,b)=>a+b)/Ts.length).toFixed(1)}  latency mean=${(Ls.reduce((a,b)=>a+b)/Ls.length).toFixed(1)}  hA set=${new Set(Ha).size} hB set=${new Set(Hb).size}`);
// adaptive-axis diagnostic (state quality, NOT a Bell test):
// per-pair concurrence C, optimal CHSH S_opt=2 sqrt(l1+l2), and
// the mint-Bloch dot product classes.  Closed-form prediction for
// the uniform-F0 contact ensemble (sqrt-SWAP mint):
//   dot=+1 (1/6): C=0, S=2.000 | dot=0 (4/6): C=0.5, S=sqrt5=2.236
//   dot=-1 (1/6): C=1, S=2sqrt2=2.828.  <C>=0.5, <S_opt>=2.295.
if(SO.length){
  const mean=a=>a.reduce((x,y)=>x+y)/a.length;
  const cls={'dot=+1':[0,0],'dot=0':[0,0],'dot=-1':[0,0]};
  for(let i=0;i<DT.length;i++){
    const k=DT[i]>0.5?'dot=+1':DT[i]<-0.5?'dot=-1':'dot=0';
    cls[k][0]++;cls[k][1]+=SO[i];}
  let line=`adaptive: <C>=${mean(CC).toFixed(3)} <S_opt>=${mean(SO).toFixed(3)} | `;
  for(const k in cls)if(cls[k][0])line+=`${k}: n=${cls[k][0]} S=${(cls[k][1]/cls[k][0]).toFixed(3)} `;
  console.log(line);}
console.log('E:',Object.fromEntries(Object.entries(e).map(([k,v])=>[k,+v.toFixed(3)])));
if(SWEEP===null){
  // S_fix: canonical singlet quadruple (no scan — unbiased)
  const fx=k=>e[k]||0;
  const Sfix=Math.abs(fx('x,45')+fx('x,135')+fx('z,45')-fx('z,135'));
  let best={S:0,cells:null};
  const ks=['z','x'],bs=['45','135'];
  for(const a0 of ks)for(const a1 of ks)for(const b0 of bs)for(const b1 of bs){
    const k00=a0+','+b0,k01=a0+','+b1,k10=a1+','+b0,k11=a1+','+b1;
    if(!(k00 in e&&k01 in e&&k10 in e&&k11 in e))continue;
    const S=Math.abs(e[k00]+e[k01]+e[k10]-e[k11]);
    if(S>best.S)best={S,cells:[k00,k01,k10,k11]};}
  console.log(`S_fix=${Sfix.toFixed(4)}  max|S| scan=${best.S.toFixed(4)}  cells=${JSON.stringify(best.cells)}`);}
