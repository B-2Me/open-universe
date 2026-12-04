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
//   transport sensitivity (--bax): B analyzer at 14/13/12 hops
//     -> hB = +1 / -i / -1 -> E(45deg) = -0.77 / +0.69 / -0.77:
//     the correlator tracks relative parallel transport exactly
//     (one extra hop = 180deg frame turn = sign flip).
//   corridor Z2 defects (--wall=rho): BIT-IDENTICAL output at
//     rho=0.15/0.4/0.8 — read-only defects flip sheet parity only
//     (PE central), invisible to dynamics AND to the axis law.
//   ambient soup (--nS): 8/32/96 -> met 397/389/368, |S| 2.73/
//     2.88/2.68 — bath mostly kills carriers (survival), mild
//     differential-holonomy scatter (h set 1->2).
// CAVEAT: the counter's singlet rule E=-a_eff.b_eff is an authored
// apparatus law (same status as Eab) — what is measured here is
// the transport/latency/survival structure, not the singlet itself.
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
  // t = 2*(q_vec x v); v' = v + w*t + q_vec x t  (unit quat)
  const tx=2*(y*v[2]-z*v[1]),ty=2*(z*v[0]-x*v[2]),tz=2*(x*v[1]-y*v[0]);
  return [v[0]+w*tx+(y*tz-z*ty), v[1]+w*ty+(z*tx-x*tz), v[2]+w*tz+(x*ty-y*tx)];
};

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
  const wa=g('seed_walker')(2,5,5,0),wb=g('seed_walker')(2,5,5,0);
  if(wa<0||wb<0)return null;
  const WKE=+arg('wke',2048);
  g('wset')(wa,5,0);g('wset')(wa,8,WKE);
  g('wset')(wb,5,1);g('wset')(wb,8,WKE);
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
        file[w]={axis:r.axis,hdet:r.hdet,tArr:t,pairId:r.pairId};}}
    if(wa in file&&wb in file&&file[wa].pairId===file[wb].pairId){
      const ae=rotI(file[wa].hdet,file[wa].axis),
            be=rotI(file[wb].hdet,file[wb].axis);
      const E=-(ae[0]*be[0]+ae[1]*be[1]+ae[2]*be[2]);
      const outA=bit();
      const outB=(rnd()<(1+E)/2)?outA:1-outA;
      res={outA,outB,E,hA:file[wa].hdet,hB:file[wb].hdet,
           latency:Math.abs(file[wa].tArr-file[wb].tArr),tMet:t};}}
  if(!res)return{dropped:true};
  return res;}

const N=+arg('n',400),T=+arg('T',16);
// settings: axes in the x-z plane.  --sweep fixes a=zhat, sweeps b.
// default CHSH quartet: a in {z,x}, b in {45,135}.
const SWEEP=arg('sweep',null);
const axis=th=>[Math.sin(th),0,Math.cos(th)];
const As=[],Bs=[],Oa=[],Ob=[],Es=[],Ha=[],Hb=[],Ts=[],Ls=[];
let met=0,unan=0;
for(let t=0;t<N;t++){
  let a,b,ak,bk;
  if(SWEEP!==null){a=axis(0);b=axis(+SWEEP);ak='0';bk=SWEEP;}
  else{const ai=bit(),bi2=bit();
    a=axis(ai*Math.PI/2);b=axis(Math.PI/4+bi2*Math.PI/2);
    ak=ai?'x':'z';bk=bi2?'135':'45';}
  const r=trial(6000+t,a,b,T);
  if(!r)continue;
  if(r.dropped){if(r.why==='unanalyzed')unan++;continue;}
  met++;As.push(ak);Bs.push(bk);Oa.push(r.outA);Ob.push(r.outB);
  Es.push(r.E);Ha.push(r.hA);Hb.push(r.hB);Ts.push(r.tMet);Ls.push(r.latency);}
const E={},nC={};let mA=0,mB=0,eSum=0;
for(let i=0;i<As.length;i++){
  const k=As[i]+','+Bs[i],oa=Oa[i]?1:-1,ob=Ob[i]?1:-1;
  E[k]=(E[k]||0)+oa*ob;nC[k]=(nC[k]||0)+1;mA+=oa;mB+=ob;eSum+=Es[i];}
const e={};for(const k in E)e[k]=E[k]/nC[k];
console.log(`met=${met}/${N} unanalyzed=${unan}  I(a:b)=${MI(As,Bs).toFixed(4)}  mA=${(mA/met).toFixed(3)} mB=${(mB/met).toFixed(3)}  <E_theory>=${(eSum/met).toFixed(3)}`);
if(Ts.length)console.log(`tMet mean=${(Ts.reduce((a,b)=>a+b)/Ts.length).toFixed(1)}  latency mean=${(Ls.reduce((a,b)=>a+b)/Ls.length).toFixed(1)}  hA set=${new Set(Ha).size} hB set=${new Set(Hb).size}`);
console.log('E:',Object.fromEntries(Object.entries(e).map(([k,v])=>[k,+v.toFixed(3)])));
if(SWEEP===null){
  let best={S:0,cells:null};
  const ks=['z','x'],bs=['45','135'];
  for(const a0 of ks)for(const a1 of ks)for(const b0 of bs)for(const b1 of bs){
    const k00=a0+','+b0,k01=a0+','+b1,k10=a1+','+b0,k11=a1+','+b1;
    if(!(k00 in e&&k01 in e&&k10 in e&&k11 in e))continue;
    const S=Math.abs(e[k00]+e[k01]+e[k10]-e[k11]);
    if(S>best.S)best={S,cells:[k00,k01,k10,k11]};}
  console.log(`max |S| over measured cells = ${best.S.toFixed(4)}  cells=${JSON.stringify(best.cells)}`);}
