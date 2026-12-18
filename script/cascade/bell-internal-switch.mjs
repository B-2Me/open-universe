// bell-internal-switch.mjs — internally-generated-settings Bell test.
// The closing arm of the moore26 Bell program: the detector settings are
// LATCHED from chaotic quasar zones inside the same lattice that mints
// the pair — zero external setting dials.  Tests whether the substrate's
// own shared past (open-zone conserved transport) can correlate (λ,i,j).
//
// Geometry: 256x8x8 toroidal bar.  Quasar A = x<16, Quasar B = x∈[128,144)
// (antipodal: min separation 112 cells both directions).  Source = a
// 22-cell ch6/7 saturated tube on the (1,1,0) diagonal starting x=61 —
// Phase-7 fracture mints the pair; remnant cells 1 & 20 are the detectors.
// Settings: latch bit i -> a ∈ {0,64}; j -> b ∈ {32,224} (the CHSH
// (+,+,+,-) coplanar quartet on the phase circle).
// Taps (which zone register feeds the bit): mass (conserved), phase,
// flux, heat (chaotic spectrum), rand (external control arm).
// Gates: perturbation-replay signalLeak=0 (save/restore at latch),
// butterfly flipRate∈[0.40,0.60] (1-bit zone perturbation at t=0),
// switch bias <1.5%, I(i:j)<0.002 at T_past=0 baseline.
// Usage: node script/cascade/bell-internal-switch.mjs --mode=pilot --n=500
//   modes: pilot (T_past=0 ensemble + gate summary), sweep (T_past list),
//   leak (replay pairs), butterfly (flip-rate vs T_past)
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
import fs from 'node:fs';
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
const MODE=arg('mode','pilot'), NTR=+arg('n',500), SEED=+arg('seed',1);
const TAP=arg('tap','all'), TPAST=arg('tpast','0');
const m=await loadM26(); initM26(m,256,8,8);
const W=256,H=8,D=8, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*H+y)*W+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
let rs=(SEED*2654435761)>>>0;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
// ---- geometry ----
const QZA={x0:0,x1:15}, QZB={x0:128,x1:143}, SRC={x0:52,x1:84};
const TUBE0=[61,3,4], LEN=22;
const tubeCells=[]; for(let s=0;s<LEN;s++)tubeCells.push([TUBE0[0]+s,(TUBE0[1]+s)&(H-1),TUBE0[2]]);
const detA=tubeCells[1], detB=tubeCells[20];
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
const inZone=(z,x,y,zq)=>x>=z.x0&&x<=z.x1;   // zone test (x-slab)
// ---- engine config (locked for the campaign) ----
m._moore26_phase_gate_set(64);
m._moore26_phase_sync_set(1);       // remnant phase wire stays live
m._moore26_offer_torque_set(0);
m._moore26_arm_burst_set(8);
m._moore26_vac_rate_set(8);         // hot quasar foam: ~128 mints/tick/zone
m._moore26_breakkick_set(4);
// ---- quasar seeding: all register classes live at t=0 ----
function seedZone(z,rngf){
  for(let x=z.x0;x<=z.x1;x++)for(let y=0;y<H;y++)for(let zq=0;zq<D;zq++){
    m._moore26_heat_set(x,y,zq,1000+Math.floor(rngf()*3000));
    m._moore26_mass_set(x,y,zq,Math.floor(rngf()*4));
    m._moore26_phase_set(x,y,zq,Math.floor(rngf()*512));
    m._moore26_flux_set(x,y,zq,0,Math.floor(rngf()*1000)-500);
    m._moore26_flux_set(x,y,zq,1,Math.floor(rngf()*1000)-500);
    m._moore26_flux_set(x,y,zq,2,Math.floor(rngf()*1000)-500);
    if(rngf()<0.25){
      const c=6+Math.floor(rngf()*12);
      m._moore26_packet_set(x,y,zq,c,1);
      m._moore26_packet_nu_set(x,y,zq,c,32+Math.floor(rngf()*64));
    }
  }
}
// ---- zone taps: one bit per register class ----
function tapZone(z){
  let mass=0,phase=0,flux=0,heat=0,pack=0;
  for(let x=z.x0;x<=z.x1;x++)for(let y=0;y<H;y++)for(let zq=0;zq<D;zq++){
    mass+=m._moore26_mass_get(x,y,zq);
    heat+=m._moore26_heat_get(x,y,zq);
    phase+=m._moore26_phase_get(x,y,zq)&255;
    for(let a=0;a<3;a++){const f=m._moore26_flux_get(x,y,zq,a);flux+=f<0?-f:f;}
    for(let c=0;c<26;c++)pack+=m._moore26_packet_get(x,y,zq,c);
  }
  return {mass:mass&1,phase:phase&1,flux:flux&1,heat:heat&1,pack:pack&1};
}
const TAPS=['mass','phase','flux','heat','pack'];
// ---- source observables (λ candidates, read post-fracture) ----
function srcBits(){
  let sh=0,sm=0,sw=0;
  for(let x=SRC.x0;x<=SRC.x1;x++)for(let y=0;y<H;y++)for(let z=0;z<D;z++){
    sh+=m._moore26_heat_get(x,y,z); sm+=m._moore26_mass_get(x,y,z);
    for(let c=0;c<26;c++)sw+=m._moore26_winding_get(x,y,z,c);
  }
  const detPh=(m._moore26_phase_get(...detA)&1)^((m._moore26_phase_get(...detB)&1));
  return {heat:sh&1,mass:sm&1,wind:sw&1,detPar:detPh};
}
// ---- fracture fixture (bell-arms pattern, painted at T_past) ----
function frac(){
  for(const p of tubeCells){m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
  T();
  let e=0;
  for(const p of tubeCells)if(m._moore26_mass_get(...p)>0)e++;
  return e;   // count of mass-bearing tube cells (endpoints)
}
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
function burst(det,op){
  const k=((op>>4)-1)&15;
  const srcs=CH.map(c=>[det[0]-V[c][0],(det[1]-V[c][1])&(H-1),(det[2]-V[c][2])&(D-1),c]);
  // pre-wear the ARRIVAL cell's channel (the wear-toll exemption keys on
  // the destination's lane): unworn lanes detune nu 16->15 and shift the
  // armed op off the 16-grid (bell-arms wear-toll note)
  for(const c of CH)m._moore26_winding_set(...det,c,32);
  srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set((x+W)&(W-1),y,z,c,8);m._moore26_packet_nu_set((x+W)&(W-1),y,z,c,16);});
  srcs.forEach(([x,y,z,c])=>setBorn((x+W)&(W-1),y,z,c,(QT-k)&255));
}
// readout: an armed incipient on a probe channel whose presented op
// MATCHES the burst's setting — bath-armed noise (random ops) is
// filtered by the match; count any-channel hits + raw arm rate.
function readDet(det,op){
  let hit=0,raw=0;
  for(const c of CH){
    const n=m._moore26_incipient_get(...det,c);
    raw+=n;
    if(n&&m._moore26_incipop_get(...det,c)===op)hit++;
  }
  return {hit:hit>0,raw};
}
const ANG={A:[0,64],B:[32,224]};
// ---- one trial: returns outcome + ledger row.
// perturbSeed: optional hook run right after zone seeding (butterfly).
// perturbB: flips Bob's latched setting before the burst (leak gate). ----
function trial(tpast,tap,perturbSeed,perturbB){
  m._moore26_clear(); QT=0;
  seedZone(QZA,rnd); seedZone(QZB,rnd);
  if(perturbSeed)perturbSeed();
  for(let t=0;t<tpast;t++)T();
  const ends=frac();
  if(ends<2)return null;                       // fracture misfire
  const src=srcBits();
  const tz=tapZone(QZA), tzz=tapZone(QZB);
  const i=tap==='rand'?(rnd()>0.5?1:0):tz[tap];
  const j=tap==='rand'?(rnd()>0.5?1:0):tzz[tap];
  m._moore26_save();
  burst(detA,ANG.A[i]); burst(detB,ANG.B[j^(perturbB?1:0)]);
  T();
  const rA=readDet(detA,ANG.A[i]), rB=readDet(detB,ANG.B[j^(perturbB?1:0)]);
  const A=rA.hit?1:-1, B=rB.hit?1:-1;
  return {i,j,A,B,src,tz,tzz,rawA:rA.raw,rawB:rB.raw};
}
// ---- mutual information on binary vars ----
function MI(xs,ys){
  const n=xs.length; if(!n)return 0;
  const c={}; let cx={0:0,1:0}, cy={0:0,1:0};
  for(let k=0;k<n;k++){const k2=xs[k]+','+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]++;cy[ys[k]]++;}
  let I=0;
  for(const k in c){const [a,b]=k.split(',').map(Number);const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}
  return I;
}
// ---- modes ----
if(MODE==='butterfly'){
  // flip rate of latched bit under a +1 heat perturbation at t=0
  const tps=arg('list','0,60,180').split(',').map(Number);
  for(const tp of tps){
    for(const tap of TAPS){
      let flips=0,ok=0;
      for(let t=0;t<Math.min(NTR,200);t++){
        const s=rs;
        const r1=trial(tp,tap,null,false);            // consumes seed stream
        if(!r1){continue;}
        rs=s;                                          // replay identical bath
        const r2=trial(tp,tap,()=>{                    // +1 heat on one cell
          m._moore26_heat_set(QZA.x0,0,0,m._moore26_heat_get(QZA.x0,0,0)+1);
        },false);
        if(!r2){continue;}
        if(r2.tz[tap]!==r1.tz[tap])flips++;
        ok++;
      }
      console.log(`butterfly tap=${tap} T_past=${tp}: flipRate=${ok?(flips/ok).toFixed(3):'n/a'} (n=${ok})`);
    }
  }
  process.exit(0);
}
if(MODE==='leak'){
  // perturbation-replay seal: same universe, Bob's setting flipped —
  // Alice's outcome must be bit-identical (spacelike seal).
  const tp=+TPAST;
  let mism=0,ok=0;
  for(let t=0;t<NTR;t++){
    const s=rs;
    const r1=trial(tp,TAP==='all'?'phase':TAP,null,false);
    if(!r1){continue;}
    rs=s;
    const r2=trial(tp,TAP==='all'?'phase':TAP,null,true);
    if(!r2){continue;}
    if(r2.A!==r1.A)mism++;
    ok++;
  }
  console.log(`signalLeak T_past=${tp}: A mismatches ${mism}/${ok} = ${ok?(mism/ok).toFixed(4):'n/a'}`);
  process.exit(0);
}
if(MODE==='dbg'){
  // one trial, verbose op readback
  const r=trial(+TPAST||0,'phase',null,false);
  if(r){
    console.log('i,j,A,B:',r.i,r.j,r.A,r.B,'rawA',r.rawA,'rawB',r.rawB);
    for(const c of CH){
      const n=m._moore26_incipient_get(...detA,c);
      if(n)console.log(`detA ch${c}: incip=${n} op=${m._moore26_incipop_get(...detA,c)}`);
    }
  }
  process.exit(0);
}
const tps=MODE==='sweep'?TPAST.split(',').map(Number):[0];
const taps=TAP==='all'?TAPS.concat('rand'):TAP.split(',');
for(const tp of tps){
  for(const tap of taps){
    const rec=[]; let misfires=0; const t0=Date.now();
    while(rec.length<NTR){
      const r=trial(tp,tap,null,false);
      if(!r){misfires++;if(misfires>50)break;continue;}
      rec.push(r); T(); // clear tick
    }
    // ensemble stats
    const n=rec.length;
    const bias=rec.filter(r=>r.i===1).length/n, biasJ=rec.filter(r=>r.j===1).length/n;
    const E={};
    for(const a of[0,64])for(const b of[32,224]){
      const cell=rec.filter(r=>ANG.A[r.i]===a&&ANG.B[r.j]===b);
      E[`${a},${b}`]=cell.length?cell.reduce((s,r)=>s+r.A*r.B,0)/cell.length:null;
    }
    const S=(E['0,32']!=null&&E['0,224']!=null&&E['64,32']!=null&&E['64,224']!=null)
      ?Math.abs(E['0,32']+E['0,224']+E['64,32']-E['64,224']):null;
    const ijs=rec.map(r=>r.i), jjs=rec.map(r=>r.j);
    const ledger={};
    for(const k of['heat','mass','wind','detPar'])ledger[k]=MI(rec.map(r=>r.src[k]),ijs);
    const ledgerJ={};
    for(const k of['heat','mass','wind','detPar'])ledgerJ[k]=MI(rec.map(r=>r.src[k]),jjs);
    const pA=rec.filter(r=>r.A>0).length/n;
    const rawArms=rec.reduce((s,r)=>s+r.rawA+r.rawB,0)/(2*n);
    console.log(`tap=${tap} T_past=${tp} N=${n} misfire=${misfires} (${((Date.now()-t0)/1000).toFixed(0)}s)`);
    console.log(`  bias i=${bias.toFixed(3)} j=${biasJ.toFixed(3)}  I(i:j)=${MI(ijs,jjs).toFixed(4)}  P(A+)=${pA.toFixed(3)}  rawArms/det=${rawArms.toFixed(1)}  S=${S==null?'n/a':S.toFixed(3)}`);
    console.log(`  I(src:i) heat=${ledger.heat.toFixed(4)} mass=${ledger.mass.toFixed(4)} wind=${ledger.wind.toFixed(4)} detPar=${ledger.detPar.toFixed(4)}`);
    console.log(`  I(src:j) heat=${ledgerJ.heat.toFixed(4)} mass=${ledgerJ.mass.toFixed(4)} wind=${ledgerJ.wind.toFixed(4)} detPar=${ledgerJ.detPar.toFixed(4)}`);
    fs.mkdirSync('logs',{recursive:true});
    fs.writeFileSync(`results/bell/bis-${tap}-tp${tp}.json`,JSON.stringify({tap,tpast:tp,n,bias,biasJ,Iij:MI(ijs,jjs),S,E,ledger,ledgerJ},null,1));
  }
}
