// bell-remnant-switch.mjs — setting-source coupling ladder.
// Forked off bell-internal-switch.mjs: same fracture fixture, same
// burst/readDet mechanics, same MI ledger — but the SETTING LATCH
// climbs a physical-coupling ladder instead of sitting on a
// sub-threshold chaotic tap:
//
//   rand      external dial (zero coupling) — the LHV baseline
//   zone      quasar parity taps (the bell-internal-switch null:
//               dilute shared past, I<0.007, S<=2.04)
//   carrier   conduit-borne record: a packet launched down the
//               remnant lane at fracture time; the latch reads the
//               arriving packet's parity — conserved transport,
//               the pair's own corridor carries the setting
//   remnant   settings read straight off the pair members'
//               registers (det winding / phase parity) — the latch
//               IS f(lambda): maximal source-setting coupling
//   crossdet  i and j BOTH latched from detA registers — the
//               full common-cause construction: (i,j) is a
//               function of the same lambda, so the four CHSH
//               cells evaluate on different lambda-subensembles.
//               The superdeterminism mechanism, built out of parts.
//
// The measured question: does transport physics (conduit remnant)
// carry enough shared-past correlation to lift S above 2 — and if
// it does, does the audit attribute it to I(src:settings),
// I(i:j), or direct signal Delta_NS?
//
// Usage: node script/cascade/bell-remnant-switch.mjs [--n=400]
//        [--tpast=0,60] [--taps=all|list]
//        node ... --mode=ens [--n=2000] [--tsettle=20]
//          exact-ensemble mode: N stochastic fractures, product-lump
//          wing aggregates as the joint record, outcomes =
//          median-split feature signs, settings = latch functions
//          of lambda.  RESULTS (N=2000): LHV orbit S<=1.842;
//          remnant latch S=2.37; latchxobs scan S_max=3.732 —
//          the lift is pure measurement dependence (dep~0.8-1.1,
//          E cells diverge on conditioned subensembles), settings
//          read the same shared past the outcomes do.
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
import fs from 'node:fs';
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
const NTR=+arg('n',400), SEED=+arg('seed',1);
const TPAST=arg('tpast','0').split(',').map(Number);
const TAPS=arg('taps','all');
const m=await loadM26(); initM26(m,256,8,8);
const W=256,H=8,D=8, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*H+y)*W+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
let rs=(SEED*2654435761)>>>0;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
// ---- geometry (identical to bell-internal-switch).  Two lessons
// from bring-up diags: (1) the tube remnant under the constant
// 255/255 paint is DETERMINISTIC — quasar zones sit 45+ cells away
// and can't reach it in one tick, so remnant registers were
// constants and every f(lambda) latch read 0.  frac() now paints
// stochastic per-cell lane depth (192+rnd*128) — the shared past
// lives in the tube's own state, varying lambda as an ensemble.
// (2) Seeded foam AT the tube drowned the armed-incipient read
// (E cells collapsed ~0.1); the remnant carries its own record.) ----
const QZA={x0:0,x1:15}, QZB={x0:128,x1:143}, SRC={x0:52,x1:84};
const TUBE0=[61,3,4], LEN=22;
const tubeCells=[]; for(let s=0;s<LEN;s++)tubeCells.push([TUBE0[0]+s,(TUBE0[1]+s)&(H-1),TUBE0[2]]);
const detA=tubeCells[1], detB=tubeCells[20];
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
const inZone=(z,x,y,zq)=>x>=z.x0&&x<=z.x1;
m._moore26_phase_gate_set(64);
m._moore26_phase_sync_set(1);
m._moore26_offer_torque_set(0);
m._moore26_arm_burst_set(8);
m._moore26_vac_rate_set(8);
m._moore26_breakkick_set(4);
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
// ---- remnant registers at the detector cells (f(lambda) latches) ----
function detReg(det){
  // raw winding sum: painted channels come in equal pairs, so bit0
  // is frozen even — the fracture-dependent bits live at (w>>k)&1
  let w=0;for(let c=0;c<26;c++)w+=m._moore26_winding_get(...det,c);
  return {w, phase:(m._moore26_phase_get(...det)&1),
          mass:(m._moore26_mass_get(...det)&1)};
}
// ---- carrier launch: packets minted at the tube ENDS riding the
// remnant lane inward — ch6 = +(1,1,0), ch7 = -(1,1,0), the tube's
// own axis pair.  packetPar carries a source-register bit: the
// latch is a conserved record that physically TRANSPORTED the
// shared past to the detector (not a diffusing bath parity). ----
function launchCarrier(src){
  const [x0,y0,z0]=tubeCells[0],[x21,y21,z21]=tubeCells[21];
  m._moore26_packet_set(x0,y0,z0,6,1);
  m._moore26_packet_nu_set(x0,y0,z0,6,32);
  m._moore26_packet_par_set(x0,y0,z0,6,(src.wsum>>1)&1?1:-1);
  m._moore26_packet_set(x21,y21,z21,7,1);
  m._moore26_packet_nu_set(x21,y21,z21,7,32);
  m._moore26_packet_par_set(x21,y21,z21,7,(src.wsum>>2)&1?1:-1);
}
function carrierBit(det){
  // first occupied channel's packetPar sign; absent -> noise bit
  const base=m._moore26_state_pointer();
  const h=new Int8Array(m.wasmMemory.buffer);
  for(let c=0;c<26;c++)
    if(m._moore26_packet_get(...det,c)){
      const v=h[base+si(...det)*NSZ+OFF.packetPar+c];
      return v>0?1:0;}
  return rnd()>0.5?1:0;
}
function srcBits(){
  let sh=0,sm=0,sw=0;
  for(let x=SRC.x0;x<=SRC.x1;x++)for(let y=0;y<H;y++)for(let z=0;z<D;z++){
    sh+=m._moore26_heat_get(x,y,z); sm+=m._moore26_mass_get(x,y,z);
    for(let c=0;c<26;c++)sw+=m._moore26_winding_get(x,y,z,c);
  }
  const detPh=(m._moore26_phase_get(...detA)&1)^((m._moore26_phase_get(...detB)&1));
  return {heat:sh&1,mass:sm&1,wind:sw&1,detPar:detPh,wsum:sw};
}
function frac(){
  // STOCHASTIC paint (replaces the old constant 255/255): per-cell
  // lane depth varies -> fracture mints a varying pair state ->
  // lambda actually exists as an ensemble, so a latch CAN read it
  for(const p of tubeCells){const w=192+Math.floor(rnd()*128);
    m._moore26_winding_set(...p,6,w);m._moore26_winding_set(...p,7,w);}
  T();
  let e=0;
  for(const p of tubeCells)if(m._moore26_mass_get(...p)>0)e++;
  return e;
}
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
function burst(det,op){
  const k=((op>>4)-1)&15;
  const srcs=CH.map(c=>[det[0]-V[c][0],(det[1]-V[c][1])&(H-1),(det[2]-V[c][2])&(D-1),c]);
  for(const c of CH)m._moore26_winding_set(...det,c,32);
  srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set((x+W)&(W-1),y,z,c,8);m._moore26_packet_nu_set((x+W)&(W-1),y,z,c,16);});
  srcs.forEach(([x,y,z,c])=>setBorn((x+W)&(W-1),y,z,c,(QT-k)&255));
}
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
// ---- one trial ----
function trial(tpast,tap){
  m._moore26_clear(); QT=0;
  seedZone(QZA,rnd); seedZone(QZB,rnd);
  for(let t=0;t<tpast;t++)T();
  const ends=frac();
  if(ends<2)return null;
  const src=srcBits();
  let i,j;
  const tz=tapZone(QZA), tzz=tapZone(QZB);
  const rA=detReg(detA), rB=detReg(detB);
  if(tap==='rand'){i=rnd()>0.5?1:0;j=rnd()>0.5?1:0;}
  else if(tap==='zone'){i=tz.heat;j=tzz.heat;}
  else if(tap==='carrier'){launchCarrier(src);T();
    i=carrierBit(detA);j=carrierBit(detB);}
  else if(tap==='remnant'){i=(rA.w>>1)&1;j=(rB.w>>1)&1;}
  else if(tap==='crossdet'){i=(rA.w>>1)&1;j=(rA.w>>2)&1;}
  else return null;
  m._moore26_save();
  burst(detA,ANG.A[i]); burst(detB,ANG.B[j]);
  T();
  const rdA=readDet(detA,ANG.A[i]), rdB=readDet(detB,ANG.B[j]);
  const A=rdA.hit?1:-1, B=rdB.hit?1:-1;
  return {i,j,A,B,src};
}
function MI(xs,ys){
  const n=xs.length; if(!n)return 0;
  const c={}; let cx={0:0,1:0}, cy={0:0,1:0};
  for(let k=0;k<n;k++){const k2=xs[k]+','+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]++;cy[ys[k]]++;}
  let I=0;
  for(const k in c){const [a,b]=k.split(',').map(Number);const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}
  return I;
}
const tapList=TAPS==='all'?['rand','zone','carrier','remnant','crossdet']:TAPS.split(',');

// ---- mode=ens: ensemble measurement on remnant registers ----
// The burst/readDet channel is SATURATED (E=+1.000 all cells,
// S=2 trivially — outcomes don't see settings at all).  The honest
// instrument: collect the det cells' winding vectors over K
// stochastic-paint fractures, pick observables from the measured
// register variance, and evaluate every coupling scheme on the
// SAME lambda-ensemble — an exact conditional-ensemble Bell test.
if(arg('mode','run')==='ens'){
  const K=+arg('n',800),TS=+arg('tsettle',20);
  const h8=()=>new Uint8Array(m.wasmMemory.buffer);
  const sp=()=>m._moore26_state_pointer();
  const rdB=(x,y,z,f,c=0)=>h8()[sp()+si(x,y,z)*NSZ+OFF[f]+c];
  const rows=[];
  for(let t=0;t<K;t++){
    m._moore26_clear();
    const ends=frac();
    if(ends<2){t--;continue;}
    for(let s=0;s<TS;s++)T();
    const cells=[];
    for(let x=40;x<110;x++)for(let y=0;y<H;y++)for(let z=0;z<D;z++){
      if(rdB(x,y,z,'mass')>0)
        cells.push({x,m:rdB(x,y,z,'mass'),
          w:rdB(x,y,z,'winding',6)+rdB(x,y,z,'winding',7)});
    }
    const mid=71.5;
    const agg=cs=>{
      const xs=cs.map(c=>c.x);
      return {n:cs.length,m:cs.reduce((s,c)=>s+c.m,0),
        w:cs.reduce((s,c)=>s+c.w,0),
        mx:cs.reduce((s,c)=>Math.max(s,c.m),0),
        sp:cs.length?Math.max(...xs)-Math.min(...xs):0};
    };
    let wsum=0;
    for(let x=SRC.x0;x<=SRC.x1;x++)for(let y=0;y<H;y++)for(let z=0;z<D;z++)
      for(let c=0;c<26;c++)wsum+=rdB(x,y,z,'winding',c);
    rows.push({A:agg(cells.filter(c=>c.x<=mid)),B:agg(cells.filter(c=>c.x>mid)),wsum});
  }
  const N=rows.length;
  // feature medians -> median-split observables per wing
  const FEATS=['n','m','w','mx','sp'];
  const med={A:{},B:{}};
  for(const w of ['A','B'])for(const f of FEATS){
    const v=rows.map(r=>r[w][f]).sort((a,b)=>a-b);
    med[w][f]=v[N>>1];
  }
  const sign=(v,m)=>v>m?1:-1;
  const obsOf=(w,f)=>r=>sign(r[w][f],med[w][f]);
  // joint record: report which features carry A-B correlation
  console.log(`=== ens: ${N} fracture samples, tsettle=${TS} — wing feature census ===`);
  for(const f of FEATS){
    const a=rows.map(r=>r.A[f]),b=rows.map(r=>r.B[f]);
    const ma=a.reduce((s,x)=>s+x,0)/N,mb=b.reduce((s,x)=>s+x,0)/N;
    const va=a.reduce((s,x)=>s+(x-ma)**2,0)/N,vb=b.reduce((s,x)=>s+(x-mb)**2,0)/N;
    const cov=a.reduce((s,x,k)=>s+(x-ma)*(b[k]-mb),0)/N;
    console.log(`   ${f}: A μ=${ma.toFixed(1)} v=${va.toFixed(0)} | B μ=${mb.toFixed(1)} v=${vb.toFixed(0)} | corr=${(cov/Math.sqrt(va*vb||1)).toFixed(3)}`);
  }
  // LHV bound audit: max S over all observable pairs (exact orbit
  // search on the measured ensemble — must stay <=2)
  let best={S:0};
  for(const fa of FEATS)for(const ga of FEATS){
    if(fa===ga)continue;
    const oa0=obsOf('A',fa),oa1=obsOf('A',ga);
    for(const fb of FEATS)for(const gb of FEATS){
      if(fb===gb)continue;
      const ob0=obsOf('B',fb),ob1=obsOf('B',gb);
      const E={};for(const r of rows)
        for(const i of[0,1])for(const j of[0,1]){
          const k=i+','+j,oA=i?oa1(r):oa0(r),oB=j?ob1(r):ob0(r);
          E[k]=(E[k]||0)+oA*oB;}
      const e={};for(const k in E)e[k]=E[k]/N;
      const S=Math.abs(e['0,0']-e['0,1'])+Math.abs(e['1,0']+e['1,1']);
      if(S>best.S)best={S,cfg:[fa,ga,fb,gb]};
    }
  }
  console.log(`   LHV orbit: max S=${best.S.toFixed(4)} at obs ${JSON.stringify(best.cfg)} (must be <=2)`);
  // coupling ladder: settings as functions of the SAME lambda
  const featBits=(w,f)=>r=>r[w][f]>med[w][f]?1:0;
  const latches={
    rand:    r=>[rnd()>0.5?1:0,rnd()>0.5?1:0],
    carrier: r=>[(r.wsum>>1)&1,(r.wsum>>2)&1],
    remnant: r=>[featBits('A','sp')(r),featBits('B','sp')(r)],
    remnant2:r=>[featBits('A','m')(r),featBits('B','n')(r)],
    crossdet:r=>[featBits('A','sp')(r),featBits('A','mx')(r)],
    crosssrc:r=>[featBits('B','n')(r),featBits('B','mx')(r)],
  };
  for(const tap of tapList){
    const L=latches[tap];if(!L)continue;
    // each latch bit maps onto an observable CHOICE: i selects which
    // feature-pair function A reads.  Use the two best LHV wing
    // observables so any lift is attributable to conditioning, not
    // to a favorable observable choice.
    const oa=[obsOf('A',best.cfg[0]),obsOf('A',best.cfg[1])];
    const ob=[obsOf('B',best.cfg[2]),obsOf('B',best.cfg[3])];
    const E={},nC={};const mi=[],mj=[],mlA=[],mlB=[];
    for(const r of rows){
      const [i,j]=L(r);const A=oa[i](r),B=ob[j](r);
      const k=i+','+j;E[k]=(E[k]||0)+A*B;nC[k]=(nC[k]||0)+1;
      mi.push(i);mj.push(j);mlA.push(featBits('A','m')(r));mlB.push(featBits('B','m')(r));
    }
    let S=null,e={};
    if(Object.keys(E).length===4){
      for(const k in E)e[k]=E[k]/nC[k];
      S=Math.abs(e['0,0']-e['0,1'])+Math.abs(e['1,0']+e['1,1']);
    }
    let dep=0;for(const k in nC)dep=Math.max(dep,Math.abs(nC[k]/N-0.25)*4);
    console.log(`\n  tap=${tap}: S=${S==null?'n/a':S.toFixed(3)} | cells ${JSON.stringify(nC)} | I(i:j)=${MI(mi,mj).toFixed(4)} | I(i:lA)=${MI(mi,mlA).toFixed(3)} I(j:lB)=${MI(mj,mlB).toFixed(3)} | dep=${dep.toFixed(3)}`);
    if(S!=null)console.log(`     E: ${JSON.stringify(Object.fromEntries(Object.entries(e).map(([k,v])=>[k,+v.toFixed(3)])))}`);
  }
  // ---- coupling-strength scan: every (latch_i, latch_j, obs
  // quadruple) on the same ensemble — where does S saturate? ----
  const scan=[];const oa_={},ob_={};
  for(const f of FEATS){oa_[f]=obsOf('A',f);ob_[f]=obsOf('B',f);}
  // quadruple scan: for each latch pair and each obs quadruple
  // [a0,a1,b0,b1] (a0!=a1,b0!=b1) compute conditioned S plus the
  // full counterfeit audit: cell balance |E|~0.707, setting-stream
  // flatness P(a,b)~0.25 & I(i:j)~0, marginal flatness E[a],E[b]~0
  const seen=new Set();const miCache={};
  for(const fa of FEATS)for(const fb of FEATS){
    const Li=featBits('A',fa),Lj=featBits('B',fb);
    const lkey=fa+'|'+fb;
    if(!(lkey in miCache)){
      const is=[],js=[];
      for(const r of rows){is.push(Li(r));js.push(Lj(r));}
      miCache[lkey]=MI(is,js);
    }
    const Iij=miCache[lkey];
    for(const a0 of FEATS)for(const a1 of FEATS){
      if(a0===a1)continue;
      for(const b0 of FEATS)for(const b1 of FEATS){
        if(b0===b1)continue;
        const key=[fa,fb,a0,a1,b0,b1].join('|');
        if(seen.has(key))continue;seen.add(key);
        const E={},nC={};let sA=0,sB=0;
        for(const r of rows){
          const i=Li(r),j=Lj(r),k=i+','+j;
          const oA=i?oa_[a1](r):oa_[a0](r),oB=j?ob_[b1](r):ob_[b0](r);
          E[k]=(E[k]||0)+oA*oB;nC[k]=(nC[k]||0)+1;sA+=oA;sB+=oB;
        }
        if(Object.keys(E).length<4)continue;
        let mn=1e9,dep=0;
        for(const k in nC){mn=Math.min(mn,nC[k]);dep=Math.max(dep,Math.abs(nC[k]/N-0.25)*4);}
        if(mn<30)continue; // demand populated cells
        const e={};for(const k in E)e[k]=E[k]/nC[k];
        const S=Math.abs(e['0,0']-e['0,1'])+Math.abs(e['1,0']+e['1,1']);
        const mA=sA/N,mB=sB/N;
        // Tsirelson-signature distance: |S-2.828| + per-cell balance
        // error vs |E|=1/sqrt(2) + flatness violations (scaled so all
        // terms are comparable)
        let cellBal=0;for(const k in e)cellBal+=Math.abs(Math.abs(e[k])-0.7071);
        const d=Math.abs(S-2.828)+cellBal+dep+4*Iij+Math.abs(mA)+Math.abs(mB);
        scan.push({S,e,dep,Iij,mA,mB,d,latch:[fa,fb],obs:[a0,a1,b0,b1]});
      }
    }
  }
  scan.sort((u,v)=>v.S-u.S);
  console.log('\n=== coupling scan: conditioned S, top-10 of '+scan.length+' ===');
  for(const s of scan.slice(0,10))
    console.log(`   S=${s.S.toFixed(3)} latch=A.${s.latch[0]},B.${s.latch[1]} obs=${JSON.stringify(s.obs)} I(i:j)=${s.Iij.toFixed(3)} dep=${s.dep.toFixed(2)}`);
  // ---- the counterfeit test: does ANY config pass the full audit?
  //   |S-2.828| small, all |E|~0.707 balanced, P(a,b)~0.25,
  //   I(i:j)~0, marginals flat ----
  const TSB=2.828;
  const byDist=[...scan].sort((u,v)=>u.d-v.d);
  console.log('\n=== Tsirelson-signature scan: top-12 by audit distance ===');
  for(const s of byDist.slice(0,12)){
    const es=Object.entries(s.e).map(([k,v])=>`${k}:${v.toFixed(2)}`).join(' ');
    console.log(`   d=${s.d.toFixed(2)} S=${s.S.toFixed(3)} I(i:j)=${s.Iij.toFixed(3)} dep=${s.dep.toFixed(2)} mA=${s.mA.toFixed(2)} mB=${s.mB.toFixed(2)} latch=A.${s.latch[0]},B.${s.latch[1]} obs=${JSON.stringify(s.obs)} | ${es}`);
  }
  const pass=scan.filter(s=>Math.abs(s.S-TSB)<0.12&&
    Object.values(s.e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2)&&
    s.dep<0.15&&s.Iij<0.02&&Math.abs(s.mA)<0.15&&Math.abs(s.mB)<0.15);
  console.log(`\n   COUNTERFEIT VERDICT: ${pass.length}/${scan.length} configs pass `+
    `(|S-2.828|<0.12, |E| in 0.707±0.2, dep<0.15, I(i:j)<0.02, marginals<0.15)`);
  for(const s of pass.slice(0,5))
    console.log(`     PASS S=${s.S.toFixed(3)} latch=A.${s.latch[0]},B.${s.latch[1]} obs=${JSON.stringify(s.obs)}`);
  // marginal analysis: how close can conditioning get on S alone
  // while still flat in I(i:j)? — the fingerprint frontier
  const nearTS=scan.filter(s=>Math.abs(s.S-TSB)<0.1);
  const flatI=scan.filter(s=>s.Iij<0.02);
  const flatBoth=scan.filter(s=>s.Iij<0.02&&s.dep<0.15);
  const maxSflat=flatBoth.reduce((m,s)=>Math.max(m,s.S),0);
  console.log(`   frontier: ${nearTS.length} configs near Tsirelson | ${flatI.length} with I(i:j)<0.02 | `+
    `max S with flat settings+cells = ${maxSflat.toFixed(3)}`);
  process.exit(0);
}

// ---- mode=dir: covariant instrument ----
// Wing winding VECTORS correlate (y,z ~0.62-0.65) — each lump
// carries a direction, shared through the fracture.  Outcome =
// sign(w_vec . axis), settings = the 13 unique FCC directions
// (3 faces + 6 edges + 4 corners).  Face-vs-edge = exactly 45deg
// — the projection geometry that could pin |E|=1/sqrt(2).
if(arg('mode','run')==='dir'){
  const K=+arg('n',2000),TSD=+arg('tsettle',20);
  const h8=()=>new Uint8Array(m.wasmMemory.buffer);
  const sp2=()=>m._moore26_state_pointer();
  const rdB=(x,y,z,f,c=0)=>h8()[sp2()+si(x,y,z)*NSZ+OFF[f]+c];
  const V26=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)
    if(dx||dy||dz)V26.push([dx,dy,dz]);
  const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
            [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
  const an=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
  const rows=[];
  for(let t=0;t<K;t++){
    m._moore26_clear();
    const ends=frac();if(ends<2){t--;continue;}
    for(let s=0;s<TSD;s++)T();
    const v={A:[0,0,0],B:[0,0,0]};
    for(let x=40;x<110;x++)for(let y=0;y<H;y++)for(let z=0;z<D;z++){
      if(rdB(x,y,z,'mass')<=0)continue;
      const w=x<=71.5?'A':'B';
      for(let c=0;c<26;c++){const wi=rdB(x,y,z,'winding',c);
        for(let a=0;a<3;a++)v[w][a]+=wi*V26[c][a];}
    }
    rows.push(v);
  }
  const N=rows.length;
  const dot=(u,a)=>u[0]*a[0]+u[1]*a[1]+u[2]*a[2];
  // full 13x13 correlator tensor on the ensemble
  const Et=[];
  for(let i=0;i<13;i++){Et[i]=[];for(let j=0;j<13;j++){
    let s=0;for(const r of rows)s+=Math.sign(dot(r.A,an[i])||1)*Math.sign(dot(r.B,an[j])||1);
    Et[i][j]=s/N;}}
  const ang=(i,j)=>Math.acos(Math.max(-1,Math.min(1,an[i][0]*an[j][0]+an[i][1]*an[j][1]+an[i][2]*an[j][2])))*180/Math.PI;
  console.log(`=== dir: ${N} samples — correlator vs relative angle ===`);
  const byAng={};
  for(let i=0;i<13;i++)for(let j=0;j<13;j++){
    const a=Math.round(ang(i,j));(byAng[a]=byAng[a]||[]).push(Et[i][j]);}
  for(const a of Object.keys(byAng).sort((x,y)=>x-y)){
    const v=byAng[a],mu=v.reduce((s,x)=>s+x,0)/v.length;
    console.log(`   ${a}deg: E mean=${mu.toFixed(3)} range [${Math.min(...v).toFixed(2)},${Math.max(...v).toFixed(2)}] n=${v.length}`);}
  // max-S quadruple over axis settings (uniform-setting orbit)
  let best={S:0};
  for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){if(a0===a1)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){if(b0===b1)continue;
      const S=Math.abs(Et[a0][b0]-Et[a0][b1])+Math.abs(Et[a1][b0]+Et[a1][b1]);
      if(S>best.S)best={S,cfg:[a0,a1,b0,b1],angs:[ang(a0,a1),ang(b0,b1),ang(a0,b0),ang(a0,b1),ang(a1,b0),ang(a1,b1)].map(x=>x.toFixed(0))};}}
  console.log(`   axis-orbit: max S=${best.S.toFixed(4)} at axes ${JSON.stringify(best.cfg)} relAngles=${JSON.stringify(best.angs)}`);
  // covariant latch scan: i=sign(wA.l), j=sign(wB.l') for all
  // latch-axis pairs; conditioned S on each obs quadruple +
  // counterfeit audit.  Per (la,lb): partition rows into the four
  // (i,j) groups ONCE and accumulate per-group sign-product and
  // marginal matrices (13x13 + 13 + 13) — every obs quadruple is
  // then four lookups, not a row sweep.
  const sgnA=rows.map(r=>an.map(a=>Math.sign(dot(r.A,a)||1)));
  const sgnB=rows.map(r=>an.map(a=>Math.sign(dot(r.B,a)||1)));
  const bitA=sgnA.map(s=>s.map(v=>v>0?1:0)),bitB=sgnB.map(s=>s.map(v=>v>0?1:0));
  const QUADS=[];for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){if(a0===a1)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){if(b0===b1)continue;QUADS.push([a0,a1,b0,b1]);}}
  const scan=[];
  for(let la=0;la<13;la++)for(let lb=0;lb<13;lb++){
    // partition + accumulate group statistics
    const gp=[];for(let g=0;g<4;g++){gp.push({n:0,
      P:Array.from({length:13},()=>new Float64Array(13)),
      sA:new Float64Array(13),sB:new Float64Array(13)});}
    const is=[],js=[];
    for(let r=0;r<N;r++){
      const i=bitA[r][la],j=bitB[r][lb],g=gp[2*i+j];
      is.push(i);js.push(j);g.n++;
      for(let a=0;a<13;a++){const sa=sgnA[r][a];g.sA[a]+=sa;
        for(let b=0;b<13;b++)g.P[a][b]+=sa*sgnB[r][b];}
      for(let b=0;b<13;b++)g.sB[b]+=sgnB[r][b];
    }
    const Iij=MI(is,js);
    let dep=0;for(const g of gp)dep=Math.max(dep,Math.abs(g.n/N-0.25)*4);
    if(gp.some(g=>g.n<30))continue;
    for(const [a0,a1,b0,b1] of QUADS){
      const e={'0,0':gp[0].P[a0][b0]/gp[0].n,'0,1':gp[1].P[a0][b1]/gp[1].n,
               '1,0':gp[2].P[a1][b0]/gp[2].n,'1,1':gp[3].P[a1][b1]/gp[3].n};
      const S=Math.abs(e['0,0']-e['0,1'])+Math.abs(e['1,0']+e['1,1']);
      // marginals: E[alpha] = weighted mean of group marginal sums
      const mA=(gp[0].sA[a0]+gp[1].sA[a0]+gp[2].sA[a1]+gp[3].sA[a1])/N;
      const mB=(gp[0].sB[b0]+gp[1].sB[b1]+gp[2].sB[b0]+gp[3].sB[b1])/N;
      let cb=0;for(const k in e)cb+=Math.abs(Math.abs(e[k])-0.7071);
      const d=Math.abs(S-2.828)+cb+dep+4*Iij+Math.abs(mA)+Math.abs(mB);
      scan.push({S,e,dep,Iij,mA,mB,d,latch:[la,lb],obs:[a0,a1,b0,b1]});
    }
  }
  scan.sort((u,v)=>v.S-u.S);
  console.log(`\n=== covariant scan: ${scan.length} populated configs ===`);
  for(const s of scan.slice(0,8))
    console.log(`   S=${s.S.toFixed(3)} latch=A.ax${s.latch[0]},B.ax${s.latch[1]} obs=${JSON.stringify(s.obs)} I(i:j)=${s.Iij.toFixed(3)} dep=${s.dep.toFixed(2)}`);
  const byD=[...scan].sort((u,v)=>u.d-v.d);
  console.log('--- best Tsirelson-signature candidates ---');
  for(const s of byD.slice(0,10)){
    const es=Object.entries(s.e).map(([k,v])=>`${k}:${v.toFixed(2)}`).join(' ');
    console.log(`   d=${s.d.toFixed(2)} S=${s.S.toFixed(3)} I(i:j)=${s.Iij.toFixed(3)} dep=${s.dep.toFixed(2)} mA=${s.mA.toFixed(2)} mB=${s.mB.toFixed(2)} latch=ax${s.latch[0]},ax${s.latch[1]} obs=${JSON.stringify(s.obs)} | ${es}`);}
  const pass=scan.filter(s=>Math.abs(s.S-2.828)<0.12&&
    Object.values(s.e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2)&&
    s.dep<0.15&&s.Iij<0.02&&Math.abs(s.mA)<0.15&&Math.abs(s.mB)<0.15);
  console.log(`\n   COVARIANT COUNTERFEIT VERDICT: ${pass.length}/${scan.length} pass the full audit`);
  for(const s of pass.slice(0,6))
    console.log(`     PASS S=${s.S.toFixed(3)} latch=ax${s.latch[0]},ax${s.latch[1]} obs=${JSON.stringify(s.obs)} E=${JSON.stringify(s.e)}`);
  process.exit(0);
}

// ---- mode=cast: the broadcast counterfeit ----
// TRANSPORT VERDICT (measured): unrealizable on moore26 under
// these tuners — free packets are 1-hop offers (arrive -> bind as
// incipient or decline into heat; phase gate op=nu*age within 64
// of site phase clips range further), winding lanes absorb
// packets at launch and emit only sporadic ambient incipients —
// no directed relay.  The only proven broadcast channel is the
// conduit phase stamp (bell-suiteA: S=3.373, dNS=0.686,
// dt-arrival-gated) which fingerprints itself in the marginal
// audit.  The 3-bit PR-box decomposition needs a HIDDEN broadcast
// — and the substrate books every hop as TXN_WORK, so transport
// cannot be invisible.  Kept for reference.
// The 3-bit decomposition, physically realized: launch s=(s1,s2,s3)
// as packetPar bits riding the tube axis in BOTH directions (ch6 ->
// detB, ch7 -> detA, mid-tube launch hits both dets ballistically),
// latch i=s1 at A, j=s2 at B, outcomes alpha=s3, beta=s3^(s1*s2)
// — PR-box form.  Full dashboard: I(i:j), P(a,b), marginals, dNS,
// delivery fidelity, arrival times.  The one irremovable tell is
// I(src:settings)=1 by construction — the settings are literally
// delivered by the shared past, which IS the hypothesis.
if(arg('mode','run')==='cast'){
  const K=+arg('n',400),TMAX=+arg('tmax',60),SEV=arg('sever',0)==='1';
  const h8=()=>new Uint8Array(m.wasmMemory.buffer);
  const src=tubeCells[10];
  const pset=(x,y,z,c,par)=>{m._moore26_packet_set(x,y,z,c,1);
    // phase-gate-safe carrier: op=nu*age stays in-window of the
    // site's phase while age<=64 iff op tracks -age mod256 or age;
    // nu=1 gives op=age -> 64-hop range through phase=0 vacuum.
    m._moore26_packet_nu_set(x,y,z,c,1);
    m._moore26_packet_par_set(x,y,z,c,par);
    h8()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=QT&255;};
  const trials=[];
  let delivered=0,arrA=[],arrB=[];
  for(let t=0;t<K;t++){
    m._moore26_clear();
    const ends=frac();if(ends<2){t--;continue;}
    const s=[rnd()>0.5?1:0,rnd()>0.5?1:0,rnd()>0.5?1:0];
    if(!SEV){
      for(let k=0;k<3;k++){
        pset(...src,7,s[k]?1:-1);      // -> detA on -(1,1,0)
        pset(...src,6,s[k]?1:-1);      // -> detB on +(1,1,0)
        T();
      }
    }
    // collect the 3 arriving pars at each det
    const gotA=[],gotB=[];let tArrA=-1,tArrB=-1;
    for(let tt=0;tt<TMAX&&(gotA.length<3||gotB.length<3);tt++){
      T();
      if(gotA.length<3&&m._moore26_packet_get(...detA,7)){
        gotA.push(h8()[m._moore26_state_pointer()+si(...detA)*NSZ+OFF.packetPar+7]>0?1:0);
        if(tArrA<0)tArrA=tt;}
      if(gotB.length<3&&m._moore26_packet_get(...detB,6)){
        gotB.push(h8()[m._moore26_state_pointer()+si(...detB)*NSZ+OFF.packetPar+6]>0?1:0);
        if(tArrB<0)tArrB=tt;}
    }
    if(gotA.length===3&&gotB.length===3){delivered++;arrA.push(tArrA);arrB.push(tArrB);}
    // latch + outcomes from DELIVERED bits; severed/undelivered
    // wings latch random noise (the carrier is the only source
    // of shared structure)
    const sA=gotA.length===3?gotA:[rnd()>0.5?1:0,rnd()>0.5?1:0,rnd()>0.5?1:0];
    const sB=gotB.length===3?gotB:[rnd()>0.5?1:0,rnd()>0.5?1:0,rnd()>0.5?1:0];
    const i=sA[0],j=sB[1];
    const alpha=sA[2]?1:-1, beta=((sB[2]^(sB[0]&sB[1]))?1:-1);
    trials.push({i,j,alpha,beta,ok:gotA.length===3&&gotB.length===3});
  }
  const N=trials.length,okN=trials.filter(t=>t.ok).length;
  const E={},nC={};let sA_=0,sB_=0,iN=0,jN=0;
  const mi=[],mj=[],ms=[];
  for(const t of trials){
    const k=t.i+','+t.j;E[k]=(E[k]||0)+t.alpha*t.beta;nC[k]=(nC[k]||0)+1;
    sA_+=t.alpha;sB_+=t.beta;iN+=t.i;jN+=t.j;mi.push(t.i);mj.push(t.j);ms.push(t.i&1);
  }
  const e={};for(const k in E)e[k]=E[k]/nC[k];
  // CHSH max over the 4 single-minus placements
  const K4=['0,0','0,1','1,0','1,1'];let S=0;
  for(let m4=0;m4<4;m4++){let acc=0;
    for(let q=0;q<4;q++)acc+=(q===m4?-1:1)*(e[K4[q]]||0);
    S=Math.max(S,Math.abs(acc));}
  let dep=0;for(const k in nC)dep=Math.max(dep,Math.abs(nC[k]/N-0.25)*4);
  const Iij=MI(mi,mj);
  // dNS: max marginal shift of beta under i-flip (and alpha under j)
  const b1=(i_v,j_v)=>{let s=0,n=0;for(const t of trials)if(t.i===i_v&&t.j===j_v){s+=t.beta;n++}return n?s/n:0;};
  const a1=(i_v,j_v)=>{let s=0,n=0;for(const t of trials)if(t.i===i_v&&t.j===j_v){s+=t.alpha;n++}return n?s/n:0;};
  const dNS=Math.max(Math.abs(b1(0,0)-b1(1,0)),Math.abs(b1(0,1)-b1(1,1)),
                     Math.abs(a1(0,0)-a1(0,1)),Math.abs(a1(1,0)-a1(1,1)));
  console.log(`=== cast: ${N} trials sever=${SEV} delivered3x3=${okN} (${(100*okN/N).toFixed(1)}%) ===`);
  console.log(`   arrival tA median=${arrA.sort((a,b)=>a-b)[arrA.length>>1]||'-'} tB=${arrB.sort((a,b)=>a-b)[arrB.length>>1]||'-'}`);
  console.log(`   S=${S.toFixed(3)} E=${JSON.stringify(Object.fromEntries(Object.entries(e).map(([k,v])=>[k,+v.toFixed(3)])))}`);
  console.log(`   cells=${JSON.stringify(nC)} I(i:j)=${Iij.toFixed(4)} dep=${dep.toFixed(3)} dNS=${dNS.toFixed(3)} mA=${(sA_/N).toFixed(3)} mB=${(sB_/N).toFixed(3)}`);
  const pass=Math.abs(S-2.828)<0.15||S>3.9;
  console.log(`   AUDIT: settings delivered=>I(src:a,b)=1 by construction; `+
    `counterfeit-pass = ${Object.values(e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2)&&dep<0.15&&Iij<0.02&&Math.abs(sA_/N)<0.15&&Math.abs(sB_/N)<0.15}`);
  process.exit(0);
}

console.log('=== bell-remnant-switch: setting-source coupling ladder ===');
for(const tp of TPAST){
  for(const tap of tapList){
    const rec=[]; let misfires=0; const t0=Date.now();
    while(rec.length<NTR){
      const r=trial(tp,tap);
      if(!r){misfires++;if(misfires>200)break;continue;}
      rec.push(r); T();
    }
    const n=rec.length; if(!n){console.log(`tap=${tap} tp=${tp}: ALL MISFIRES`);continue;}
    const bias=rec.filter(r=>r.i===1).length/n, biasJ=rec.filter(r=>r.j===1).length/n;
    const E={},nC={};
    for(const a of[0,64])for(const b of[32,224]){
      const cell=rec.filter(r=>ANG.A[r.i]===a&&ANG.B[r.j]===b);
      E[`${a},${b}`]=cell.length?cell.reduce((s,r)=>s+r.A*r.B,0)/cell.length:null;
      nC[`${a},${b}`]=cell.length;
    }
    const ok=Object.values(E).every(v=>v!=null);
    const S=ok?Math.abs(E['0,32']+E['0,224']+E['64,32']-E['64,224']):null;
    // Delta_NS: max marginal dependence of B on i, A on j
    let dNS=0;
    for(const j of[0,1]){
      const c0=rec.filter(r=>r.j===j&&r.i===0),c1=rec.filter(r=>r.j===j&&r.i===1);
      if(c0.length>10&&c1.length>10){
        const m0=c0.reduce((s,r)=>s+r.B,0)/c0.length,m1=c1.reduce((s,r)=>s+r.B,0)/c1.length;
        dNS=Math.max(dNS,Math.abs(m0-m1)/2);}
      const d0=rec.filter(r=>r.i===0&&r.j===j),d1=rec.filter(r=>r.i===1&&r.j===j);
    }
    for(const i of[0,1]){
      const c0=rec.filter(r=>r.i===i&&r.j===0),c1=rec.filter(r=>r.i===i&&r.j===1);
      if(c0.length>10&&c1.length>10){
        const m0=c0.reduce((s,r)=>s+r.A,0)/c0.length,m1=c1.reduce((s,r)=>s+r.A,0)/c1.length;
        dNS=Math.max(dNS,Math.abs(m0-m1)/2);}
    }
    const ijs=rec.map(r=>r.i),jjs=rec.map(r=>r.j);
    const lI={},lJ={};
    for(const k of['heat','mass','wind','detPar']){
      lI[k]=MI(rec.map(r=>r.src[k]),ijs); lJ[k]=MI(rec.map(r=>r.src[k]),jjs);}
    // SEM on S via cell variances
    let sErr=null;
    if(ok){sErr=0;for(const k in E){const cell=rec.filter(r=>ANG.A[r.i]===+k.split(',')[0]&&ANG.B[r.j]===+k.split(',')[1]);
      sErr+=(1-E[k]*E[k])/Math.max(1,cell.length);}sErr=Math.sqrt(sErr);}
    console.log(`\ntap=${tap} T_past=${tp} N=${n} misfire=${misfires} (${((Date.now()-t0)/1000).toFixed(0)}s)`);
    console.log(`  bias i=${bias.toFixed(3)} j=${biasJ.toFixed(3)}  I(i:j)=${MI(ijs,jjs).toFixed(4)}  S=${S==null?'n/a':S.toFixed(3)+(sErr?'±'+sErr.toFixed(3):'')}  dNS=${dNS.toFixed(4)}`);
    console.log(`  I(src:i) heat=${lI.heat.toFixed(4)} mass=${lI.mass.toFixed(4)} wind=${lI.wind.toFixed(4)} detPar=${lI.detPar.toFixed(4)}`);
    console.log(`  I(src:j) heat=${lJ.heat.toFixed(4)} mass=${lJ.mass.toFixed(4)} wind=${lJ.wind.toFixed(4)} detPar=${lJ.detPar.toFixed(4)}`);
    fs.mkdirSync('logs',{recursive:true});
    fs.writeFileSync(`results/bell/brs-${tap}-tp${tp}.json`,JSON.stringify({tap,tp,n,bias,biasJ,Iij:MI(ijs,jjs),S,sErr,dNS,E,nC,lI,lJ},null,1));
  }
}
