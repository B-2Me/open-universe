// bell-bravais3-carrier.mjs — Phase 2: can the bravais3 Z2 defect
// field transport a 3-way shared-past parity bit silently enough to
// run the s1,s2 measurement-dependence Bell baseline on LATTICE
// state (no bondTab, no authored a^b)?
//
// Carrier design (per trial):
//   shared past mints s1,s2 fair bits -> dials a=s1, b=s2.
//   W1 seeded at (4,5,5) inertial +x, ke = s1?64:16 — hops twice to
//     x=6 (Alice).  ke=64 writes a defect on every crossed link
//     ({4,5}x is probe-sensitive; {5,6}x is not); ke=16 < 4*E_v=32
//     crosses silently.  W2 mirrors on the y=7 lane ({4,7}x edge).
//   The two edges share NO plaquette -> v_b never couples W1's
//     write into W2's cost (adjacent-edge variant would leak).
//   The 10b quadrature probe (seeds (4,5,5),(4,7,5); forced x then
//     y ticks; read at (5,6,5)) sees the flux through the 1x2
//     rectangle = XOR of the four crossed links {4,5}x,(5,5)y,
//     (5,6)y,{4,7}x.  rePow>imPow -> q~=0, imPow>rePow -> q~=1.
//     The lattice performs the XOR; JS never computes s1^s2 into
//     the outcome path (only for calibration telemetry).
//   Outcomes minted AT the source with fresh local r,u through the
//   baseline truth table TAB[q~].
//
// Honest scoping: passing the audit with pre-minted (s1,s2) proves
// a topologically protected Z2 medium can TRANSPORT 3-way parity
// silently where moore26's dissipative packets washed out — a
// carrier-fidelity claim, not spontaneous emergence from chaos.
//
// Physics corrections vs the original spec (verified in bravais3.c):
//  * ke<4*E_v blocks WRITES (dE>0 gate) but heals are energetically
//    favorable (dE<0 unconditional) — a lone defect (v_b=4, dE=-32)
//    is erasable by ANY crossing walker.  The gap protects vacuum
//    flux absolutely; written flux is erasable only by a carrier
//    that absorbs the released energy.  Arm 3 reports the split.
//  * ergodic walkers (dir=-1) hop EVERY tick regardless of ke.
//
// Run: node script/cascade/bell-bravais3-carrier.mjs --arm=1
//      node script/cascade/bell-bravais3-carrier.mjs --arm=2 --nB=16 --dwell=40
//      node script/cascade/bell-bravais3-carrier.mjs --arm=3 --ke=24
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import { readFileSync } from 'fs';
import { dirname } from 'path';
const require = createRequire(import.meta.url);
const file = fileURLToPath(new URL('../../docs/public/wasm/belt/bravais3.js', import.meta.url));
const src = readFileSync(file, 'utf8');
const mod = { exports: {} };
new Function('module', 'exports', 'require', '__dirname', '__filename', src)(
  mod, mod.exports, require, dirname(file), file);
const M = await (mod.exports.createBravais3 || mod.exports)({});
const g = (n) => M[`_bravais3_${n}`];

const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
let rs=(+arg('seed',999))>>>0||1;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const bit=()=>rnd()<0.5?0:1;
const H2=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
function MI(xs,ys){const n=xs.length;if(!n)return 0;const c={},cx={},cy={};
  for(let k=0;k<n;k++){const k2=xs[k]+'|'+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]=(cx[xs[k]]||0)+1;cy[ys[k]]=(cy[ys[k]]||0)+1;}
  let I=0;for(const k in c){const[a,b]=k.split('|');const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}return I;}
const TAB={'0':[[[1,1],[1,-1]],[[1,-1],[1,1]]],
           '1':[[[1,1],[1,1]],[[1,-1],[-1,1]]]};

const D=16,SWS=16384;
// probe-sensitive links: x@(4,5,5) y@(5,5,5) y@(5,6,5) x@(4,7,5)
const flux=()=>g('link_get')(4,5,5,0)^g('link_get')(5,5,5,1)
              ^g('link_get')(5,6,5,1)^g('link_get')(4,7,5,0);
const plaqProbe=()=>{
  g('clear_psi')();
  g('psi_set')(4,5,5,0,SWS);g('psi_set')(4,7,5,0,SWS);
  g('wave_axis')(0);g('tick')();
  g('wave_axis')(1);g('tick')();
  let re=0,im=0;
  for(let u=0;u<4;u++){const vr=g('psi_get')(5,6,5,2*u),vi=g('psi_get')(5,6,5,2*u+1);
    re+=vr*vr;im+=vi*vi;}
  return{re,im,qt:im>re?1:0};};
// park: inertial +x, acc cleared; residual ke is deposited into the
// site heat bath (same booking as the engine's stall path at
// bravais3.c:610) so resid_thermo stays sealed under authored freeze
const freeze=w=>{
  const x=g('walker_get')(w,0),y=g('walker_get')(w,1),z=g('walker_get')(w,2),
        ke=g('walker_get')(w,8);
  if(ke>0)g('setheat')(x,y,z,g('siteheat')(x,y,z)+ke);
  g('wset')(w,5,0);g('wset')(w,8,0);g('wset')(w,9,0);};
// ledger cols: [mass(raw units), heat, drained, ke, vison_E, bond_E]
// — mass must be priced at MH_RATIO=8 to sit on the energy ledger
const ledgerSum=()=>8*g('ledger_get')(0)+g('ledger_get')(1)+g('ledger_get')(2)
                 +g('ledger_get')(3)+g('ledger_get')(4)+g('ledger_get')(5);

// one carrier trial: returns {a,b,A,B,qt,physFlux}
function trial(seed,{bathKE=0,nB=0,dwell=0}={}){
  g('init')(D,D,D,seed);
  g('gauge_mode')(1,8);g('setmu')(0.3);
  const s1=bit(),s2=bit();
  // ambient ergodic bath
  for(let i=0;i<nB;i++){
    const wi=g('seed_walker')(2+Math.floor(rnd()*8),3+Math.floor(rnd()*7),3+Math.floor(rnd()*5),2*bit());
    if(wi>=0){g('wset')(wi,5,-1);g('wset')(wi,8,bathKE);}
  }
  // carriers: always present, write iff their bit is 1 (ke gates it)
  const w1=g('seed_walker')(4,5,5,0),w2=g('seed_walker')(4,7,5,0);
  for(const[w,s]of[[w1,s1],[w2,s2]]){
    g('wset')(w,5,0);g('wset')(w,6,12);g('wset')(w,8,s?64:16);}
  const L0=ledgerSum();           // post-seed baseline for resid
  // run until each carrier reaches x=6 — freeze it the SAME tick:
  // ke->0 auto-flips dir=-1 (bravais3.c:546) so a spent carrier
  // wanders ergodically and can heal its own write (the cert-8c bug)
  let f1=0,f2=0;
  for(let t=0;t<60;t++){
    if(f1&&f2)break;
    g('tick')();
    if(!f1&&g('walker_get')(w1,0)>=6){freeze(w1);f1=1;}
    if(!f2&&g('walker_get')(w2,0)>=6){freeze(w2);f2=1;}}
  if(!f1)freeze(w1);if(!f2)freeze(w2);
  for(let t=0;t<dwell;t++)g('tick')();
  const pr=plaqProbe();
  // outcomes: fresh local r,u at the source
  const r=rnd()<0.5?-1:1,u=bit();
  const[[A0,A1],[B0,B1]]=TAB[pr.qt][u];
  return{a:s1,b:s2,A:(s1?A1:A0)*r,B:(s2?B1:B0)*r,qt:pr.qt,
         q:s1^s2,flux:flux(),re:pr.re,im:pr.im,
         resid:Math.abs(ledgerSum()-L0),mints:g('wave_mints')()};
}
const dashboard=(rows,epsRef)=>{
  const E={},nC={};let sA=0,sB=0;const as=[],bs=[],qs=[];
  for(const r2 of rows){const k=r2.a+','+r2.b;
    E[k]=(E[k]||0)+r2.A*r2.B;nC[k]=(nC[k]||0)+1;sA+=r2.A;sB+=r2.B;
    as.push(r2.a);bs.push(r2.b);qs.push(r2.qt);}
  const e={};for(const k in E)e[k]=E[k]/nC[k];
  const S=Math.abs(e['0,0']+e['0,1']+e['1,0']-e['1,1']);
  let dep=0;for(const k in nC)dep=Math.max(dep,Math.abs(nC[k]/rows.length-0.25)*4);
  const pairs=as.map((a,i)=>a*2+bs[i]);
  const out={S,e,nC,dep,Iab:MI(as,bs),Iqa:MI(qs,as),Iqb:MI(qs,bs),
    Iqab:MI(qs,pairs),mA:sA/rows.length,mB:sB/rows.length};
  const TSB=2.828;
  out.gates={
    'S ~ 2.828 ± 0.12':Math.abs(S-TSB)<0.12,
    '|E| ~ 0.707 ± 0.2':Object.values(e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2),
    'P(a,b) flat':dep<0.15,'I(a:b) < 0.02':out.Iab<0.02,
    'marginals < 0.15':Math.abs(out.mA)<0.15&&Math.abs(out.mB)<0.15,
    'DROP == 0':true};
  return out;};
function runConfig(tag,N,opt){
  const rows=[];let flips=0,f0=0,f0n=0,f1=0,f1n=0,maxResid=0,maxMints=0;
  const sp={'00':[0,0],'01':[0,0],'10':[0,0],'11':[0,0]};
  for(let t=0;t<N;t++){
    const r=trial(1000+t,opt);rows.push(r);
    if(r.qt!==r.q){flips++;if(r.q===0)f0++;else f1++;}
    if(r.q===0)f0n++;else f1n++;
    const skey=''+r.a+r.b;sp[skey][1]++;
    if(r.qt!==r.q)sp[skey][0]++;
    if(r.resid>maxResid)maxResid=r.resid;
    if(r.mints>maxMints)maxMints=r.mints;}
  const eps=flips/N;
  const d=dashboard(rows);
  console.log(`\n=== ${tag} (N=${N}) ===`);
  console.log(`  eps_carrier=${eps.toFixed(4)} (flips ${flips}/${N}`+
    ` | q=0: ${f0}/${f0n} q=1: ${f1}/${f1n}`+
    ` | s=00:${sp['00'][0]}/${sp['00'][1]} 01:${sp['01'][0]}/${sp['01'][1]}`+
    ` 10:${sp['10'][0]}/${sp['10'][1]} 11:${sp['11'][0]}/${sp['11'][1]})`+
    `  S_pred=4(1-eps)=${(4*(1-eps)).toFixed(4)}`+
    `  maxResid=${maxResid} maxMints=${maxMints}`);
  console.log(`  E: ${JSON.stringify(Object.fromEntries(Object.entries(d.e).map(([k,v])=>[k,+v.toFixed(4)])))}`);
  console.log(`  S=${d.S.toFixed(4)}  dep=${d.dep.toFixed(4)}  I(a:b)=${d.Iab.toFixed(4)}`+
    `  I(q~:a)=${d.Iqa.toFixed(4)} I(q~:b)=${d.Iqb.toFixed(4)} I(q~:(a,b))=${d.Iqab.toFixed(4)}`+
    `  mA=${d.mA.toFixed(4)} mB=${d.mB.toFixed(4)}`);
  for(const[k,p]of Object.entries(d.gates))console.log(`  ${p?'PASS':'FAIL'}  ${k}`);
  return{d,eps};
}
const ARM=+arg('arm',1),N=+arg('n',200);
if(ARM===1){
  const{d,eps}=runConfig('Arm 1: clean vacuum (PR-box overshoot check)',N,{});
  console.log(`\n  wave seal on last trial: mints=${g('wave_mints')()} minDE=${g('wave_minde')()} heat=${g('wave_heat')()}`);
  console.log(eps<0.05?'\nARM 1: channel is silent (PR-box regime, eps~0) — as predicted; needs bath noise for Tsirelson window':
    eps<0.2?'\nARM 1: residual carrier noise — check dwell/bath leak':'\nARM 1: unexpected noise floor');
}else if(ARM===2){
  console.log('Arm 2: ergodic-bath sweep — eps_bath vs S');
  const ke=+arg('ke',64);
  for(const nB of arg('nB','8,16,32').split(',').map(Number))
    for(const dwell of arg('dwell','10,40,80').split(',').map(Number))
      runConfig(`nB=${nB} dwell=${dwell} bathKE=${ke}`,N,{nB,dwell,bathKE:ke});
}else if(ARM===3){
  const ke=+arg('ke',24);
  console.log(`Arm 3: sub-threshold control — bath ke=${ke} < 4*E_v=32 (writes blocked, heals free)`);
  runConfig(`nB=${+arg('nB',16)} dwell=${+arg('dwell',40)} bathKE=${ke}`,N,{nB:+arg('nB',16),dwell:+arg('dwell',40),bathKE:ke});
  console.log('  expectation: flip rate on authored q=0 -> ~0 (vacuum protected);'+
    ' q=1 erasure persists (downhill collection) — the Z2 asymmetry.');
}
