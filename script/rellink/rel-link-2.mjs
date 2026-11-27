// rel-link-2.mjs — Arm B: relational books vs Bell/contextuality bounds.
// Forked off the frozen rel-link-1 baseline (be2de9a); group tables and
// spectral machinery come from ./lib/rlcore.mjs.
//
// Cells (the collaboration's falsification matrix):
//   A. LHV orbit optimum — exact E(delta) on the 2O orbit, max-CHSH
//      search over all 48^4 setting quadruples (predicted bound S<=2)
//   B. lattice fresh pairs — delivery check: minted twin frames
//      transported apart under independent walks (decorrelation datum)
//   C. conduit-resident book — outcome-parity stamp propagating
//      link-per-tick along a maintained corridor (moore26 collar
//      analog): S(dt) and dNS(dt) sweep + severance control
//   D. sequential element reads — order-swap on the second read
//      (exact over all 48 frames; -e commutator invisible to masked
//      reads, visible to live-sheet — the carrier-split echo)
//   E. mode-projection reads — site x multiplet projectors on the
//      13-site FCC ball's {2,2,4} alphabet: the substrate's first
//      genuinely non-commuting measurement pair
// Usage: node script/rellink/rel-link-2.mjs [--trials=4000] [--T=10]
import {EL,NE,CAY,INV,mul,GEN,EDGES,GAUGE,edgeIdx,ord,
        DCLASS,sheetBit,qmul,qconj,mkOp,eigVec,cluster,ballAdj}
  from './lib/rlcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||4242);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};

// ---------- the readout: detector = compose setting element, then bin ----------
// partition: rotation image of body-diagonal (1,1,1) — each of the 24
// orientations maps it to one of 8 signed diagonals; z-sign gives a
// balanced 12/12 orientation bit.
const ROTZ=(()=>{const m=new Array(24).fill(0);
  for(let f=0;f<48;f++){
    const v=qmul(qmul(EL[f],[0,1,1,1]),qconj(EL[f]));
    const d=DCLASS(f);if(m[d]===0)m[d]=v[3]>0?1:-1;
  }
  return m;})();
if(ROTZ.reduce((s,b)=>s+b,0)!==0)throw new Error('partition unbalanced');
// masked (rotation-level): outcome depends on doublet class only.
// live-sheet: conjugate lifts get opposite outcomes (sensitive to sheet).
const outMasked=f=>ROTZ[DCLASS(f)];
const outLive  =f=>ROTZ[DCLASS(f)]*sheetBit(f);

console.log('=== rel-link-2 : Arm B — books vs bounds ===');
console.log(`partition: body-diagonal z-sign -> ${ROTZ.filter(b=>b>0).length}+/${ROTZ.filter(b=>b<0).length}- orientations (balanced)`);

// ---------- cell A: exact LHV orbit optimum ----------
// Joint record F_B = R * F_A.  E(a,b) = mean_F out(F)·out(delta·F),
// delta = g_b * R * g_a^-1.  Exact ensemble average over all 48 frames.
const Eof=(delta,out)=>{let s=0;
  for(let f=0;f<48;f++)s+=out(f)*out(mul(delta,f));
  return s/48;};
// two settings are the SAME observable iff out(g·f)===out(h·f) for all f
// — e.g. conjugate lifts (h=-e·g) are identical under masked reads.
const obsTable=out=>{const T=[];
  for(let g=0;g<48;g++){T[g]=[];for(let h=0;h<48;h++){
    let eq=true;for(let f=0;f<48;f++)
      if(out(mul(g,f))!==out(mul(h,f))){eq=false;break;}
    T[g][h]=eq;}}
  return T;};
const search=(R,out,needDistinct)=>{
  const E=new Array(48);for(let d=0;d<48;d++)E[d]=Eof(d,out);
  const OT=needDistinct?obsTable(out):null;
  let sMax=-1,arg4=null;
  for(let a0=0;a0<48;a0++)for(let a1=0;a1<48;a1++){
    if(needDistinct&&OT[a0][a1])continue;
    for(let b0=0;b0<48;b0++)for(let b1=0;b1<48;b1++){
      if(needDistinct&&OT[b0][b1])continue;
      const d=[mul(mul(b0,R),INV[a0]),mul(mul(b1,R),INV[a0]),
               mul(mul(b0,R),INV[a1]),mul(mul(b1,R),INV[a1])];
      if(needDistinct&&new Set(d).size<4)continue;
      const S=Math.abs(E[d[0]]-E[d[1]])+Math.abs(E[d[2]]+E[d[3]]);
      if(S>sMax){sMax=S;arg4=[a0,a1,b0,b1];}
    }
  }
  return {E,sMax,arg4};};
const RBONDS=[{name:'k (oriented)',R:GEN.xy},{name:'-e (sheet-only)',R:NE},{name:'diag20',R:20}];
for(const {name,R} of RBONDS){
  for(const [lbl,out] of [['masked',outMasked],['live-sheet',outLive]]){
    const {E,sMax,arg4}=search(R,out,false);
    const {sMax:sD,arg4:aD}=search(R,out,true);
    const distinct=new Set(E.map(x=>x.toFixed(6))).size;
    let conjMax=0;for(let d=0;d<48;d++)
      conjMax=Math.max(conjMax,Math.abs(E[d]-E[mul(NE,d)]));
    console.log(`A ${name} ${lbl}: |E| values=${distinct} | max|E(d)-E(-d)|=${conjMax.toFixed(3)} | S_max=${sMax.toFixed(4)} at [${arg4}] | distinct-delta S=${sD.toFixed(4)} at [${aD}]`);
  }
}
// E(delta) orbit curve for the oriented bond (masked): the LHV
// correlator as a function on the 24-orientation orbit
{
  const {E}=search(GEN.xy,outMasked,false);
  const byClass={};for(let d=0;d<48;d++){const c=DCLASS(d);
    if(byClass[c]===undefined)byClass[c]=E[d];}
  console.log(`\nA orbit curve E(delta) masked, by orientation class:`);
  console.log('  '+Object.entries(byClass).map(([c,v])=>`${c}:${v.toFixed(3)}`).join('  '));
}

// ---------- cell B: lattice fresh pairs — delivery check ----------
{
  const N=16,wrap=v=>((v%N)+N)%N,K=+arg('trials',4000);
  const R=GEN.xy;
  const spawns=[];
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++)
    if(((x+y+z)&1)===0)spawns.push([x,y,z]);
  const {sMax,arg4}=search(R,outMasked,true);
  const aset=[arg4[0],arg4[1]],bset=[arg4[2],arg4[3]];
  for(const T of[0,+arg('T',10)]){
    const Emeas={},cnt={};let seps=0;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){Emeas[[i,j]]=0;cnt[[i,j]]=0;}
    for(let t=0;t<K;t++){
      const sp=spawns[(rnd()*spawns.length)|0];
      const FA=(rnd()*48)|0,FB=mul(R,FA);
      const wA={p:[...sp],F:FA,prevC:-1},wB={p:[...sp],F:FB,prevC:-1};
      for(let tt=0;tt<T;tt++)for(const w of[wA,wB]){
        let c;do{c=(rnd()*12)|0;}while(c===w.prevC);
        const e=EDGES[c];
        w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
        w.F=mul(w.F,GAUGE[c]);w.prevC=c^1;
      }
      let dd=0;for(let a=0;a<3;a++){let d=Math.abs(wA.p[a]-wB.p[a]);d=Math.min(d,N-d);dd+=d*d;}
      seps+=Math.sqrt(dd);
      const i=(rnd()*2)|0,j=(rnd()*2)|0;
      const oA=outMasked(mul(aset[i],wA.F)),oB=outMasked(mul(bset[j],wB.F));
      Emeas[[i,j]]+=oA*oB;cnt[[i,j]]++;
    }
    const Eij={};for(const k2 of Object.keys(Emeas))Eij[k2]=Emeas[k2]/cnt[k2];
    const S=Math.abs(Eij['0,0']-Eij['0,1'])+Math.abs(Eij['1,0']+Eij['1,1']);
    console.log(`\nB lattice fresh pairs T=${T}: K=${K} | mean wing sep ${(seps/K).toFixed(1)} links`);
    console.log(`  delivered S=${S.toFixed(4)} | oracle S_max(distinct)=${sMax.toFixed(4)} at [${arg4}]`);
    console.log(`  ${T===0?'T=0 sanity — delivered = minted record':'transported — independent path holonomies decorrelate the joint record'}`);
  }
}

// ---------- cell C: conduit-resident book (collar analog) ----------
// Straight corridor A<->B through the lattice (sep links per wing);
// transporter records maintained.  A's read stamps its OUTCOME PARITY
// into the tip link (element gA if +, gA^-1 if -); the stamp walks one
// link per tick toward B.  B reads its book before/after arrival.
// dt sweep reproduces the moore26 spacelike->timelike transition.
{
  const N=16,wrap=v=>((v%N)+N)%N;
  const key=(x,y,z)=>(wrap(z)*N+wrap(y))*N+wrap(x);
  const lk=(k,c)=>k*12+c;
  const R=GEN.xy,dirA=0,dirB=1;
  const {arg4}=search(R,outMasked,true);
  const aset=[arg4[0],arg4[1]],bset=[arg4[2],arg4[3]];
  const SEP=+arg('sep',8),K2=+arg('ctrials',4000);
  // post-arrival correlator: oB = out(gB·u0·gA·stampBit), u0 = the
  // corridor's recorded transporter = GAUGE[dirB].  f(a,b) is a
  // {-1,0,+1} function on 2O^2 — search it for the signal-channel
  // CHSH optimum (PR-box corner would be S=4).
  const u0=GAUGE[dirB];
  const fSig=(a,b)=>0.5*(outMasked(mul(mul(mul(b,u0),a),2))
                        -outMasked(mul(mul(mul(b,u0),a),0)));
  let sSig=-1,argSig=null;
  for(let a0=0;a0<48;a0++)for(let a1=0;a1<48;a1++)
    for(let b0=0;b0<48;b0++)for(let b1=0;b1<48;b1++){
      const S=Math.abs(fSig(a0,b0)-fSig(a0,b1))+Math.abs(fSig(a1,b0)+fSig(a1,b1));
      if(S>sSig){sSig=S;argSig=[a0,a1,b0,b1];}
    }
  console.log(`\nC signal-channel search: max S over f(a,b)=1/2[out(b·u·a·i)-out(b·u·a)] = ${sSig.toFixed(4)} at [${argSig}]`);
  const leg=(dt,severed,quad)=>{
    const as=[quad[0],quad[1]],bs=[quad[2],quad[3]];
    const Eij={},cnt={},margB={};
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){Eij[[i,j]]=0;cnt[[i,j]]=0;margB[[i,j]]=0;}
    for(let t=0;t<K2;t++){
      const trailEl=new Map();
      const wA={p:[8,8,8],F:(rnd()*48)|0,path:[]};
      const wB={p:[8,8,8],F:0,path:[]};
      wB.F=mul(R,wA.F);
      for(let s=0;s<SEP;s++){
        for(const [w,c] of[[wA,dirA],[wB,dirB]]){
          const e=EDGES[c],k=key(...w.p);
          w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
          w.F=mul(w.F,GAUGE[c]);
          w.path.push({k:key(...w.p),c:c^1});
          trailEl.set(lk(key(...w.p),c^1),GAUGE[c]);
          trailEl.set(lk(k,c),GAUGE[c]);
        }
      }
      const i=(rnd()*2)|0,j=(rnd()*2)|0;
      const gA=as[i],oA=outMasked(mul(gA,wA.F));
      // stamp = applied setting modulated by OUTCOME parity:
      // gA*(i if +, e if -) — i flips the readout bit so the record
      // carries distinguishable content through any (gA,gB) pair.
      const stamp=mul(gA,oA>0?2:0);
      let oB;
      if(dt>=SEP&&!severed){
        // stamp reached B's tip link — B reads the conduit record
        const k0=lk(wB.path[0].k,wB.path[0].c);
        oB=outMasked(mul(bs[j],mul(trailEl.get(k0),stamp)));
      }else{
        oB=outMasked(mul(bs[j],wB.F));           // endpoint-book read only
      }
      Eij[[i,j]]+=oA*oB;margB[[i,j]]+=oB;cnt[[i,j]]++;
    }
    const E2={};for(const k2 of Object.keys(Eij))E2[k2]=Eij[k2]/cnt[k2];
    const S=Math.abs(E2['0,0']-E2['0,1'])+Math.abs(E2['1,0']+E2['1,1']);
    let dNS=0;
    for(let j=0;j<2;j++)
      dNS=Math.max(dNS,Math.abs(margB[[0,j]]/cnt[[0,j]]-margB[[1,j]]/cnt[[1,j]])/2);
    return {S,dNS};
  };
  console.log(`\nC conduit book (sep=${SEP}/wing, maintained; stamp walks 1 link/tick):`);
  console.log(`   book settings [${[...aset,...bset]}] | signal settings [${argSig}]`);
  console.log('   dt   S(dt)    dNS(dt)   note');
  for(const dt of[...new Set([0,2,4,6,SEP])]){
    const arrived=dt>=SEP;
    const {S,dNS}=leg(dt,false,arrived?argSig:arg4);
    console.log(`  ${String(dt).padStart(3)}  ${S.toFixed(4)}  ${dNS.toFixed(4)}   ${arrived?'stamp ARRIVED — signal-channel settings':'pre-arrival (endpoint book)'}`);
  }
  const sv=leg(SEP+2,true,arg4);
  console.log(`  ${SEP+2}  ${sv.S.toFixed(4)}   —        SEVERED conduit control (stamp never arrives)`);
}

// ---------- cell D: sequential element reads (exact, all 48 frames) ----------
{
  const pairs=[['k,h=j (anticommute)',GEN.xy,GEN.xz],
               ['k,h=e (commute)',GEN.xy,0],
               ['i,h=k (differ by -e)',2,GEN.xy],
               ['diag20,h=k',20,GEN.xy]];
  console.log('\nD sequential element reads (exact over all 48 frames):');
  for(const [lbl,g,h] of pairs){
    const gh=mul(g,h),hg=mul(h,g);
    const comm=gh===hg,center=mul(INV[gh],hg)===NE;
    let flipM=0,flipL=0;
    for(let F=0;F<48;F++){
      const m2=outMasked(mul(h,mul(g,F))),n2=outMasked(mul(g,mul(h,F)));
      const l2=outLive(mul(h,mul(g,F))),k2=outLive(mul(g,mul(h,F)));
      if(m2!==n2)flipM++;if(l2!==k2)flipL++;
    }
    console.log(`  ${lbl}: gh${comm?'=':''}${comm?'':'!'}=hg${!comm?(center?' (commutator=-e, center)':' (commutator non-central)'):''}`);
    console.log(`     2nd-read order-flips: masked ${flipM}/48, live-sheet ${flipL}/48`);
  }
}

// ---------- cell E: mode-projection reads (site x multiplet) ----------
{
  const adj=ballAdj(2),M=mkOp(adj,true);
  const {values,vectors}=eigVec(M);
  const cl=cluster(values);
  const n=values.length;
  const projs=cl.map(([lam,m2,i0])=>{
    const P=Array.from({length:n},()=>new Float64Array(n));
    for(let e=i0;e<i0+m2;e++){const v=vectors[e];
      for(let r=0;r<n;r++)for(let c=0;c<n;c++)P[r][c]+=v[r]*v[c];}
    return P;
  });
  const site=x=>{const S=new Float64Array(n);for(let r=0;r<4;r++)S[4*x+r]=1;return S;};
  // [P,S_x] is nonzero on the off-block P[r][j], j in site block
  const commNorm=(P,x)=>{let s=0;
    for(let r=0;r<n;r++){if(r>=4*x&&r<4*x+4)continue;
      for(let c=0;c<4;c++)s+=P[r][4*x+c]*P[r][4*x+c];}
    return Math.sqrt(2*s);};
  console.log(`\nE mode-projection alphabet (13-site ball, ${cl.length} multiplets):`);
  console.log(`  clusters: ${cl.map(([l,m2])=>`l=${l.toFixed(3)}x${m2/2}c`).join('  ')}`);
  let cMax=0,cArg=null;
  for(let i=0;i<projs.length;i++)for(let x=0;x<13;x++){
    const cn=commNorm(projs[i],x);if(cn>cMax){cMax=cn;cArg=[i,x];}}
  console.log(`  max ||[P_i,S_x]||_F = ${cMax.toFixed(3)} at multiplet ${cArg?cArg[0]:'-'}, site ${cArg?cArg[1]:'-'} -> ${cMax>0.05?'NON-COMMUTING (incompatible reads exist)':'commuting'}`);
  const psi0=new Float64Array(n).fill(1/Math.sqrt(n));
  const applyP=(P,v)=>{const o=new Float64Array(n);
    for(let r=0;r<n;r++)for(let c=0;c<n;c++)o[r]+=P[r][c]*v[c];return o;};
  const before=projs.map(P=>{const u=applyP(P,psi0);
    return u.reduce((s,x)=>s+x*x,0);});
  // unrecorded site measurement -> dephased mixture, then multiplet probs
  const after=new Array(projs.length).fill(0);
  for(let x=0;x<13;x++){
    const sv=psi0.map((v,r)=>(r>=4*x&&r<4*x+4)?v:0);
    for(let i=0;i<projs.length;i++){
      const u=applyP(projs[i],sv);
      after[i]+=u.reduce((s,v)=>s+v*v,0);}
  }
  let l1=0;for(let i=0;i<projs.length;i++)l1+=Math.abs(after[i]-before[i]);
  console.log(`  multiplet probs (pure psi0):       [${before.map(p=>p.toFixed(3)).join(' ')}]`);
  console.log(`  after unrecorded site-read:        [${after.map(p=>p.toFixed(3)).join(' ')}]  (L1 shift ${l1.toFixed(3)})`);
  // ordered reads on the max-commutator pair: probability content of
  // P_i(S_x psi) vs S_x(P_i psi) — the two orders carry different mass
  const x0=cArg?cArg[1]:0,i0=cArg?cArg[0]:0;
  const sxp=psi0.map((v,r)=>(r>=4*x0&&r<4*x0+4)?v:0);
  const pMS=applyP(projs[i0],sxp);                  // site first, then multiplet
  const pSP=applyP(projs[i0],psi0).map((v,r)=>(r>=4*x0&&r<4*x0+4)?v:0); // multiplet first, then site
  console.log(`  order witness (multiplet ${i0} x site ${x0}): |P·S psi0|^2=${pMS.reduce((s,v)=>s+v*v,0).toFixed(4)} vs |S·P psi0|^2=${pSP.reduce((s,v)=>s+v*v,0).toFixed(4)} — sequential reads are not interchangeable`);
}

// ---------- capability map ----------
console.log(`
=== capability map ===
  fresh pairs (endpoint book, iso'd)   S<=2.000  LHV — 48 states change nothing
  transported pairs (no conduit)       decorrelate — records don't survive transit
  conduit book, pre-arrival            endpoint-LHV; post-arrival -> signaling
  element sequential reads             order-sensitive iff commutator non-central;
                                       -e invisible to masked reads (sheet only)
  mode-projection reads                NON-COMMUTING — site x multiplet alphabet
Missing ingredient stands: a non-factorizable record with unbounded
reach cannot live on a strictly local zero-storage substrate.`);
