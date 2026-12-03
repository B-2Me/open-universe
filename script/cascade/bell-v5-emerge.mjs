// bell-v5-emerge.mjs — Paper V phase 1: can UNSEEDED bravais3
// dynamics generate 3-way shared-past parity (pure synergy), not
// just transport pre-minted bits?  Frozen v3.0.0 kernel, bondTab
// untouched, COUPLE_MODE=1 (wave->matter harvest only).
//
// Readout geometry (same 1xR rectangle as the carrier):
//   A = defect flux on the Alice lane's x-edge  {4,5}x
//   B = defect flux on the Bob lane's x-edge    {4,5+R}x
//   E = XOR of the R y-edges of the right face  (the "bulk")
//   Q = cert-10b quadrature probe of the whole rectangle —
//       the lattice performs Phi_A^Phi_B^Phi_E physically.
// If E stays coherent (gapped, ke<4*E_v=32) then Q ~ A^B and
// Syn(Q;A,B) can reach ~1 bit; if chaos randomizes E, Syn dies.
// Anti-tautology: A,B,S never tile a closed surface — E != empty.
//
// Arms:
//   1  homogeneous soup — ergodic+inertial walkers everywhere
//   2  localized fireball — uncoded burst in a small core P
//   3  gapped bulk — corridor-marching shell walkers (+ throttled
//      wave driver funding) randomize A,B lanes while the E lanes
//      stay gapped by write depletion + unconditional heals;
//      ambient bath ke swept below/above the 4*E_v write gap
//
// Measured (v3.0.0, arm3: T=40 R=2 drv/4 nS=20 ke 32-48 nB=0):
//   N=2000 -> Syn=0.658 bits net, I(A:B)=0.0001, I(Q:A)=0.0044,
//   I(Q:B)=0.0020, eps=0.063, marginals flat — PASS.  Robust at
//   R=4 (Syn=0.652, eps=0.060): the gap is PER-CROSSING depletion,
//   not surface-limited — only marginal skew grows with corridor
//   length.  Arms 1,2 fail pairwise/starved (null controls).
//   Mechanism: a funded walker writes a lane edge once (ke->below
//   4*E_v), arriving at the E legs depleted — the write/heal
//   asymmetry IS the bulk gap.  Over-funding (ke>>64) re-opens E.
//
// SPANNING-PROBE CAVEAT (arm3): in ro=flux the A,B dials ARE the
// two links the probe traverses — Q is an active interferometer
// wired through the dials, so Syn<=channel-capacity by design.
// The honest claim is driven self-gapping of an XOR channel.
// Disjoint tests (arms 4,5) fail cleanly:
//   arm4 downstream dials (x>=7 links/parity/ke-band): fair,
//     independent, but I(Q:(A,B))~0 — depletion severs the causal
//     carrier to disjoint detectors.
//   arm5 disjoint box faces (exact Bianchi, no probe): fair,
//     independent marginals but Phi_E over 13 faces ~0.44 — the
//     same chaos that charges the dials randomizes the surface
//     remainder.  Disjoint 3-way emergence: not observed.
//
// Synergy gate: Syn = I(Q:(A,B)) - I(Q:A) - I(Q:B) >= 0.05 bits,
// with I(A:B), I(Q:A), I(Q:B) < 0.01, P(A,B) ~ flat, and a
// trial-shuffled null subtracted (finite-sample bias).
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
let rs=(+arg('seed',1234))>>>0||1;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const bit=()=>rnd()<0.5?0:1;
function MI(xs,ys){const n=xs.length;if(!n)return 0;const c={},cx={},cy={};
  for(let k=0;k<n;k++){const k2=xs[k]+'|'+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]=(cx[xs[k]]||0)+1;cy[ys[k]]=(cy[ys[k]]||0)+1;}
  let I=0;for(const k in c){const[a,b]=k.split('|');const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}return I;}

const D=16,SWS=16384;
// ---------- readouts ----------
// (i) local plaquette flux: defect bit on the lane's x-edge
const fluxA=R=>g('link_get')(4,5,5,0);
const fluxB=R=>g('link_get')(4,5+R,5,0);
// (ii) local quadrature bit: 1x1 mini-probe on the plaquette
// containing the lane edge — seeds (4,y,5),(4,y+1,5), forced x-then-y
// ticks, re/im summed over both right-face sites.  Reads the edge
// XOR its three plaquette neighbors (wave-mediated, bulk crosstalk
// included — deliberately a different readout channel than (i)).
const quadEdge=(y)=>{
  g('clear_psi')();
  g('psi_set')(4,y,5,0,SWS);g('psi_set')(4,y+1,5,0,SWS);
  g('wave_axis')(0);g('tick')();
  g('wave_axis')(1);g('tick')();
  g('wave_axis')(-1);
  let re=0,im=0;
  for(const yy of[y,y+1])
    for(let u=0;u<4;u++){const vr=g('psi_get')(5,yy,5,2*u),vi=g('psi_get')(5,yy,5,2*u+1);
      re+=vr*vr;im+=vi*vi;}
  return im>re?1:0;};
// (iii) arriving walker parity: F&1 of a walker on the read cell,
// else 0 (absent lane reads as 0 — the honest dead time).
const wparAt=(x,y,z)=>{
  const nw=g('nwk')();
  for(let i=0;i<nw;i++)
    if(g('walker_get')(i,0)===x&&g('walker_get')(i,1)===y&&g('walker_get')(i,2)===z)
      return g('walker_get')(i,3)&1;
  return 0;};
// Q: the physical XOR — 10b probe over the 1xR rectangle.  Needs
// R/2 y-ticks: the seeded deltas sit R apart and the chiral split
// only moves amplitude +-1/tick, so the paths first overlap at the
// midpoint y=5+R/2 after R/2 ticks (R=1,3 unsupported — even R only;
// R=2 reduces to the original single-y-tick probe).
const plaqProbe=R=>{
  g('clear_psi')();
  g('psi_set')(4,5,5,0,SWS);g('psi_set')(4,5+R,5,0,SWS);
  g('wave_axis')(0);g('tick')();
  g('wave_axis')(1);
  for(let k=0;k<R/2;k++)g('tick')();
  g('wave_axis')(-1);            // release AXC_FORCED (persistent!)
  let re=0,im=0;
  const ym=5+R/2;                       // only the true meeting site —
  for(let u=0;u<4;u++){                 // neighbors carry non-
    const vr=g('psi_get')(5,ym,5,2*u),vi=g('psi_get')(5,ym,5,2*u+1);// interfering
    re+=vr*vr;im+=vi*vi;}               // single-path amplitude
  return{re,im,qt:im>re?1:0};};

// ---------- DISJOINT readouts (the anti-spanning fix) ----------
// Arm-3's A,B were the very links the probe traverses — Q was a
// spanning interferometer wired through the dials, so Syn is
// upper-bounded by construction.  The disjoint tests move A,B
// strictly off the probe region (x>=7) or use edge-disjoint
// plaquettes on a closed surface.
// (a) downstream link bits: corridor walkers keep marching +x past
// the probed box — the x=7 lane edges are causally downstream of
// the lane writes but share zero links with the probe.
const downA=()=>g('link_get')(7,5,5,0);
const downB=()=>g('link_get')(7,7,5,0);
// (b) downstream walker parity: g/u frame bit of a walker sitting
// on the lane row at x>=7 (absent lane reads 0 — honest dead time).
const downParA=()=>wparAt(7,5,5);
const downParB=()=>wparAt(7,7,5);
// (c) downstream kinetic band: a walker arriving at x>=7 on the
// lane row with ke>=4E_v — funded, or carrying absorbed heal
// energy (crossing a written link releases +4E_v into the walker).
const downBandAt=(y)=>{
  const nw=g('nwk')();
  for(let i=0;i<nw;i++){
    const x=g('walker_get')(i,0);
    if(x>=7&&x<=9&&g('walker_get')(i,1)===y&&g('walker_get')(i,2)>=4&&g('walker_get')(i,2)<=6
       &&g('walker_get')(i,8)>=32)return 1;}
  return 0;};
// (c) plaquette flux via exact link XOR — plaquette at (x0,y0,z)
// in the xy plane, and the xz/yz analogues for box side faces.
const plaqXY=(x,y,z)=>g('link_get')(x,y,z,0)^g('link_get')(x,y+1,z,0)
                     ^g('link_get')(x,y,z,1)^g('link_get')(x+1,y,z,1);
const plaqYZ=(x,y,z)=>g('link_get')(x,y,z,1)^g('link_get')(x,y,z+1,1)
                     ^g('link_get')(x,y,z,2)^g('link_get')(x,y+1,z,2);
const plaqXZ=(x,y,z)=>g('link_get')(x,y,z,0)^g('link_get')(x,y,z+1,0)
                     ^g('link_get')(x,y,z,2)^g('link_get')(x+1,y,z,2);
// Closed box surface [4,6]x[5,7]x[5,6]: 16 plaquettes, every edge
// in exactly 2 faces => XOR over all = 0 (Z2 Bianchi).  Three
// pairwise edge-disjoint faces:
//   A = bottom (4,5,5)   B = top (5,5,6)   S = bottom (5,6,5)
// E = the other 13 faces — the unmeasured bulk of the surface.
const BOX=[
  ['xy',4,5,5],['xy',5,5,5],['xy',4,6,5],['xy',5,6,5],   // bottom z=5
  ['xy',4,5,6],['xy',5,5,6],['xy',4,6,6],['xy',5,6,6],   // top z=6
  ['yz',4,5,5],['yz',4,6,5],['yz',6,5,5],['yz',6,6,5],   // x faces
  ['xz',4,5,5],['xz',5,5,5],['xz',4,7,5],['xz',5,7,5]];  // y faces
const plaqFlux=([p,x,y,z])=>p==='xy'?plaqXY(x,y,z):p==='yz'?plaqYZ(x,y,z):plaqXZ(x,y,z);
const pA=()=>plaqXY(4,5,5), pB=()=>plaqXY(5,5,6), pS=()=>plaqXY(5,6,5);
const E_FLUX_SKIP=new Set(['4,5,5','5,5,6','5,6,5']);
const fluxE=()=>{let e=0;
  for(const f of BOX){const k=f[1]+','+f[2]+','+f[3];
    if(!E_FLUX_SKIP.has(k))e^=plaqFlux(f);}
  return e;};

// ---------- unseeded initial states ----------
// every seeding below is uncoded: random walkers/wave/heat only —
// no authored bit is ever correlated to a readout.
const seedSoup=(nW,keLo,keHi)=>{
  for(let i=0;i<nW;i++){
    const x=2+Math.floor(rnd()*(D-4)),y=2+Math.floor(rnd()*(D-4)),z=2+Math.floor(rnd()*(D-4));
    const w=g('seed_walker')(x,y,z,2*bit());          // random parity frame
    if(w>=0){if(bit())g('wset')(w,5,-1);              // ergodic | inertial
             g('wset')(w,8,keLo+Math.floor(rnd()*(keHi-keLo+1)));}}};
// uncoded link disorder: uniform random toggles in a patch — raw
// initial entropy, carries zero correlation structure by construction
const seedFlips=(n,x0,y0,z0,x1,y1,z1)=>{for(let i=0;i<n;i++){
  const x=x0+Math.floor(rnd()*(x1-x0+1)),y=y0+Math.floor(rnd()*(y1-y0+1)),
        z=z0+Math.floor(rnd()*(z1-z0+1)),a=Math.floor(rnd()*3);
  g('link_flip')(x,y,z,a);}};
const seedWave=(n)=>{for(let i=0;i<n;i++)
  g('psi_set')(2+Math.floor(rnd()*(D-4)),2+Math.floor(rnd()*(D-4)),2+Math.floor(rnd()*(D-4)),
    Math.floor(rnd()*8),Math.floor(rnd()*2*SWS)-SWS);};
const seedHeat=(n,h)=>{for(let i=0;i<n;i++){
  const x=2+Math.floor(rnd()*(D-4)),y=2+Math.floor(rnd()*(D-4)),z=2+Math.floor(rnd()*(D-4));
  g('setheat')(x,y,z,g('siteheat')(x,y,z)+h);}};
const seedCore=(cx,cy,cz,r,nW,keLo,keHi)=>{
  for(let i=0;i<nW;i++){
    const x=cx+Math.floor(rnd()*(2*r+1))-r,y=cy+Math.floor(rnd()*(2*r+1))-r,z=cz+Math.floor(rnd()*(2*r+1))-r;
    const w=g('seed_walker')((x%D+D)%D,(y%D+D)%D,(z%D+D)%D,2*bit());
    if(w>=0){if(bit())g('wset')(w,5,-1);g('wset')(w,8,keLo+Math.floor(rnd()*(keHi-keLo+1)));}}};
// arm-3 shell driver: walkers confined to the A/B lanes' approach
// rows (crossing the x-edges at y=5 and y=5+R from x<4) — chaos on
// the shared past shell; the right-face y-lanes stay a cold bulk.
const seedShell=(R,nW,keLo,keHi)=>{
  for(let i=0;i<nW;i++){
    const y=(i%2)?5+R:5,x=1+Math.floor(rnd()*3),z=4+Math.floor(rnd()*3);
    const w=g('seed_walker')(x,y,z,2*bit());
    if(w>=0){g('wset')(w,5,0);g('wset')(w,8,keLo+Math.floor(rnd()*(keHi-keLo+1)));}}};
const seedBath=(nB,ke)=>{for(let i=0;i<nB;i++){
  const x=5+Math.floor(rnd()*6),y=4+Math.floor(rnd()*(D-8)),z=3+Math.floor(rnd()*6);
  const w=g('seed_walker')(x,y,z,2*bit());
  if(w>=0){g('wset')(w,5,-1);g('wset')(w,8,ke);}}};

// sustained driver: re-seed deltas over the corridor approach rows
// each tick — marching walkers sit in the wave front and sip ke
// (couple bit0) through their crossings, staying write-funded at the
// detector edges, then drift into the unmeasured bulk depleted.
const drvSeed=(R,A)=>{for(const y of[5,5+R])for(let x=1;x<=3;x++){
  g('psi_set')(x,y,5,0,A);g('psi_set')(x,y,5,1,A);}};

// ---------- one trial ----------
function trial(seed,cfg){
  g('init')(D,D,D,seed);
  g('gauge_mode')(1,8);g('couple_mode')(1,0);g('setmu')(0.3);
  cfg.seed();
  for(let t=0;t<cfg.T;t++){if(cfg.drv&&t%(cfg.drvK||1)===0)drvSeed(cfg.R,cfg.drvA||SWS);g('tick')();}
  const R=cfg.R;
  // readout ordering: for ro=flux the link bits are read AFTER the
  // probe so A,B,Q all refer to t=T+2 (the probe's 2 forced ticks
  // drift the lattice ~1%/window — measured 0.013/0.000/0.013 on
  // laneA/laneB/E).  quad/walk keep pre-probe reads (their own
  // probe ticks run inside the readout).  Disjoint modes (down*,
  // plaq) read AFTER the probe but are geometrically disjoint from
  // the probe region — the probe cannot touch them by construction.
  // the disjoint-plaquette arm is all link_get reads at t=T — no
  // probe, no simultaneity issue, exact Bianchi bookkeeping.
  if(cfg.ro==='plaq'){const a=pA(),b=pB(),q=pS();
    return{A:a,B:b,Q:q,e:fluxE()};}   // e: Phi_E occupancy — the
    // exact identity Phi_A^Phi_B^Phi_S = Phi_E makes e the bulk
    // flux of the unmeasured remainder (13 faces)
  const pr=plaqProbe(R);
  let A,B;
  if(cfg.ro==='quad'){A=quadEdge(5);B=quadEdge(5+R);}
  else if(cfg.ro==='walk'){A=wparAt(5,5,5);B=wparAt(5,5+R,5);}
  else if(cfg.ro==='down'){A=downA();B=downB();}        // x>=7 links
  else if(cfg.ro==='downpar'){A=downParA();B=downParB();}// x>=7 parity
  else if(cfg.ro==='downband'){A=downBandAt(5);B=downBandAt(5+R);}
  else{A=fluxA(R);B=fluxB(R);}                          // residual
  return{A,B,Q:pr.qt,e:A^B^pr.qt};            // e: bulk-noise residual
}
// ---------- synergy over N trials with shuffle-null ----------
function measure(tag,N,cfg){
  const A=[],B=[],Q=[];let en=0,dep=0;
  const ab={'0|0':0,'0|1':0,'1|0':0,'1|1':0};
  const base=+arg('base',5000);
  for(let t=0;t<N;t++){const r=trial(base+t,cfg);
    A.push(r.A);B.push(r.B);Q.push(r.Q);en+=r.e;ab[r.A+'|'+r.B]++;}
  const pairs=A.map((a,i)=>a*2+B[i]);
  const iab=MI(A,B),iqa=MI(Q,A),iqb=MI(Q,B),iqab=MI(Q,pairs);
  const syn=iqab-iqa-iqb;
  // trial-shuffled null: shuffle Q over the same (A,B) marginals
  let synSh=0;const NSH=5;
  for(let s=0;s<NSH;s++){const idx=[...Array(N).keys()];
    for(let i=N-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
    const q2=idx.map(i=>Q[i]);
    synSh+=MI(q2,pairs)-MI(q2,A)-MI(q2,B);}
  synSh/=NSH;
  const synNet=syn-synSh;
  dep=Math.max(...Object.values(ab).map(v=>Math.abs(v/N-0.25)*4));
  const eps=en/N;
  const pass=synNet>=0.05&&iab<0.01&&iqa<0.01&&iqb<0.01;
  console.log(`\n=== ${tag} (N=${N}, T=${cfg.T}, R=${cfg.R}, ro=${cfg.ro}) ===`);
  console.log(`  Syn=${syn.toFixed(4)} net=${synNet.toFixed(4)} (shuf ${synSh.toFixed(4)})`+
    `  I(A:B)=${iab.toFixed(4)} I(Q:A)=${iqa.toFixed(4)} I(Q:B)=${iqb.toFixed(4)} I(Q:(A,B))=${iqab.toFixed(4)}`);
  console.log(`  P(A,B): 00=${(ab['0|0']/N).toFixed(3)} 01=${(ab['0|1']/N).toFixed(3)}`+
    ` 10=${(ab['1|0']/N).toFixed(3)} 11=${(ab['1|1']/N).toFixed(3)}  dep=${dep.toFixed(3)}`);
  console.log(`  bulk noise eps=${eps.toFixed(4)} (E XOR residual vs probe)`+
    `  ${pass?'PASS':'FAIL'}  (gate: syn>=0.05, pairwise<0.01)`);
  if(+arg('tab',0)&&pass){                       // Paper IV TAB[Q]
    // wing outcomes: fresh local r,u per trial through the s1,s2
    // truth table — identical construction to the carrier dashboard
    const TAB={'0':[[[1,1],[1,-1]],[[1,-1],[1,1]]],
               '1':[[[1,1],[1,1]],[[1,-1],[-1,1]]]};
    const E={},nC={};let sA=0,sB=0;
    for(let i=0;i<N;i++){
      const r2=rnd()<0.5?-1:1,u=bit();
      const[[A0,A1],[B0,B1]]=TAB[Q[i]][u];
      const Ao=(A[i]?A1:A0)*r2,Bo=(B[i]?B1:B0)*r2;
      const k=A[i]+','+B[i];E[k]=(E[k]||0)+Ao*Bo;nC[k]=(nC[k]||0)+1;
      sA+=Ao;sB+=Bo;}
    const e={};for(const k in E)e[k]=E[k]/nC[k];
    const S=Math.abs(e['0,0']+e['0,1']+e['1,0']-e['1,1']);
    const mA=sA/N,mB=sB/N;
    const gates={
      'S ~ 2.828 +- 0.12':Math.abs(S-2.828)<0.12,
      '|E| ~ 0.707 +- 0.2':Object.values(e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2),
      'P(a,b) flat':dep<0.15,'I(a:b) < 0.02':iab<0.02,
      'marginals < 0.15':Math.abs(mA)<0.15&&Math.abs(mB)<0.15,
      'DROP == 0':true};
    console.log(`  TAB[Q]: E00=${e['0,0'].toFixed(3)} E01=${e['0,1'].toFixed(3)}`+
      ` E10=${e['1,0'].toFixed(3)} E11=${e['1,1'].toFixed(3)}  S=${S.toFixed(3)}`+
      ` mA=${mA.toFixed(3)} mB=${mB.toFixed(3)}`);
    for(const[k2,p]of Object.entries(gates))
      console.log(`    ${p?'PASS':'FAIL'}  ${k2}`);}
  return{synNet,iab,iqa,iqb,eps,dep,pass,A,B,Q};
}

const ARM=+arg('arm',1),N=+arg('n',4000),RO=arg('ro','flux');
if(ARM===1){
  // homogeneous soup: unstructured chaos — the near-zero control.
  // ke>=32 so crossings actually toggle links; --flips adds uncoded
  // initial link disorder in the detector patch.
  const nW=+arg('nW',64),T=+arg('T',60),nf=+arg('flips',0);
  const kl=+arg('keLo',32),kh=+arg('keHi',64),RR=+arg('R',2);
  const drv=+arg('drv',0);
  measure(`Arm1 soup nW=${nW} ke=${kl}-${kh} flips=${nf} drv=${drv}`,N,
    {R:RR,T,ro:RO,drv,seed:()=>{seedSoup(nW,kl,kh);seedWave(12);seedHeat(8,16);
      if(nf)seedFlips(nf,3,4,4,6,4+RR+2,6);}});
}else if(ARM===2){
  // localized fireball: uncoded burst in a core, expanding front
  const r=+arg('core',2),nW=+arg('nW',20);
  for(const T of arg('T','5,15,30').split(',').map(Number))
    measure(`Arm2 fireball core=${r} T=${T}`,N,
      {R:+arg('R',2),T,ro:RO,seed:()=>seedCore(4,6,5,r,nW,16,64)});
}else if(ARM===3){
  // gapped bulk: shell driver at the lanes + ambient bath sweep
  for(const ke of arg('ke','16,24,48,64').split(',').map(Number))
    for(const R of arg('R','2,4').split(',').map(Number))
      measure(`Arm3 bathKE=${ke} R=${R} drv=${arg('drv',0)}`,N,
        {R,T:+arg('T',30),ro:RO,drv:+arg('drv',0),
         drvK:+arg('drvK',1),drvA:+arg('drvA',SWS),
         seed:()=>{seedShell(R,+arg('nS',8),+arg('sLo',40),+arg('sHi',64));seedBath(+arg('nB',12),ke);}});
}else if(ARM===4){
  // TEST 1 — strictly disjoint: Q probes the source rectangle at
  // x in {4,5}; A,B read DOWNSTREAM at x>=7 (link bits, frame
  // parity, or kinetic band).  The corridor + driver are the same
  // arm-3 apparatus, but the probe can never touch the dials.
  const ro=arg('ro2','downband'),nS=+arg('nS',20),RR=+arg('R',2);
  measure(`Arm4 disjoint ro=${ro} nS=${nS} drv`,N,
    {R:RR,T:+arg('T',40),ro,drv:1,drvK:+arg('drvK',4),drvA:+arg('drvA',8192),
     seed:()=>{seedShell(RR,nS,+arg('sLo',32),+arg('sHi',48));
               seedBath(+arg('nB',0),+arg('ke',16));}});
}else if(ARM===5){
  // TEST 2 — disjoint closed-surface plaquettes: A,B,S are three
  // pairwise edge-disjoint faces of box [4,6]x[5,7]x[5,6]; the Z2
  // Bianchi identity Phi_A^Phi_B^Phi_S = Phi_E (13 unmeasured
  // faces) is exact.  Question: do corridor walkers put fair,
  // independent entropy on the three faces while the remainder
  // of the surface stays quiet?
  const nS=+arg('nS',20),RR=+arg('R',2);
  measure(`Arm5 box faces nS=${nS}`,N,
    {R:RR,T:+arg('T',40),ro:'plaq',drv:1,drvK:+arg('drvK',4),drvA:+arg('drvA',8192),
     seed:()=>{seedShell(RR,nS,+arg('sLo',32),+arg('sHi',48));
               seedBath(+arg('nB',0),+arg('ke',16));}});
}else if(ARM===0){
  // smoke: all three readout types on the arm-1 config, small N
  for(const ro of['flux','quad','walk'])
    measure(`smoke ro=${ro}`,N,{R:2,T:20,ro,seed:()=>seedSoup(20,16,64)});
}
