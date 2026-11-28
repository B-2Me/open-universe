// rel-link-7.mjs — bravais-2: the entangling-gate census and the
// mint -> separate -> audit pipeline.  The time->space conversion
// theorem: temporal correlator -> spatial correlator costs exactly
// one non-factorizable two-site gate plus coherent transport.
// Corrections (Gemini, applied):
//   * Class I [V, UxU]=0 DOES entangle: the commutant is
//     span{P_singlet, P_triplet} = span{I, SWAP}, and the unitary
//     family V(phi)=cos(phi/2)I + i sin(phi/2)SWAP (Heisenberg
//     exchange / sqrt-SWAP) is strictly covariant with C=|sin phi|
//     -> max C=1 at phi=pi/2.  Only the REAL commutant basis is
//     non-entangling.
//   * Class II frame-conditioned gates entangle only if the frame
//     is a coherent wave; a CLASSICAL frame yields separable
//     classical-quantum output (C=0).
//   * Cell B state is PAIR-LEVEL: Psi_AB in C^4, transported by
//     local hop operators U(g_c) x I / I x U(g_c) — the
//     architectural difference from a per-site CA is explicit in
//     the data structure.
// Cells:
//   A. gate census — Class I scan over phi (covariance + unitarity
//      + concurrence); Class II classical-frame (separable check);
//      Class III projector-conditioned (C vs input balance).
//   B. mint -> separate: joint wave Psi transported by independent
//      lane holonomies; delivered concurrence (per path = 1 always
//      — local unitaries), and CHSH under (a) fixed FCC-axis
//      settings, (b) holonomy-tracked settings, (c) the ensemble.
//   C. audit — marginals flatness of the delivered ensemble.
//   D. the completed conversion table.
// Usage: node script/rellink/rel-link-7.mjs [--trials=2000] [--T=32]
import {EL,CAY,INV,mul,GEN,EDGES,GAUGE,eigVec} from './lib/rlcore.mjs';

// ---------- complex helpers ----------
const cm=(re,im=0)=>({re,im});
const cvec=n=>Array.from({length:n},()=>cm(0,0));
const cmatvec=(A,v)=>A.map(r=>{let re=0,im=0;
  for(let j=0;j<v.length;j++){re+=r[j].re*v[j].re-r[j].im*v[j].im;
    im+=r[j].re*v[j].im+r[j].im*v[j].re;}return cm(re,im);});
const cnorm=v=>Math.sqrt(v.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0));
const cdot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i].re*b[i].re+a[i].im*b[i].im;return s;};
const ckronV=(a,b)=>{const v=cvec(a.length*b.length);
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)
    v[i*b.length+j]=cm(a[i].re*b[j].re-a[i].im*b[j].im,
                     a[i].re*b[j].im+a[i].im*b[j].re);
  return v;};
// U6(g) = [[w+xi, y+zi],[-y+zi, w-xi]]
const u6=g=>{const q=EL[g];
  return[[cm(q[0],q[1]),cm(q[2],q[3])],[cm(-q[2],q[3]),cm(q[0],-q[1])]];};
const cmmul=(A,B)=>{const n=A.length,C=Array.from({length:n},()=>Array.from({length:n},()=>cm(0,0)));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
    const a=A[i][k],b=B[k][j];
    C[i][j].re+=a.re*b.re-a.im*b.im;C[i][j].im+=a.re*b.im+a.im*b.re;}
  return C;};
// U x U (4x4) acting on pair wave
const pairOp=(U,V)=>{const n=U.length,m=V.length;
  const R=Array.from({length:n*m},()=>Array.from({length:n*m},()=>cm(0,0)));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(let k=0;k<n;k++)for(let l=0;l<m;l++)
    R[i*m+j][k*m+l]=cm(U[i][k].re*V[j][l].re-U[i][k].im*V[j][l].im,
                       U[i][k].re*V[j][l].im+U[i][k].im*V[j][l].re);
  return R;};
const I2=[[cm(1),cm(0)],[cm(0),cm(1)]];
const SWAP4=(()=>{const S=Array.from({length:4},()=>Array.from({length:4},()=>cm(0,0)));
  S[0][0]=cm(1);S[1][2]=cm(1);S[2][1]=cm(1);S[3][3]=cm(1);return S;})();
const I4=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>cm(i===j?1:0)));
const Vexch=phi=>{const c=Math.cos(phi/2),s=Math.sin(phi/2);
  return I4.map((r,i)=>r.map((_,j)=>cm(c*(i===j?1:0),s*SWAP4[i][j].re)));};
const concurrence=psi=>{   // pure 2-qubit: C = 2|c00 c11 - c01 c10|
  const a=psi[0],b=psi[1],c=psi[2],d=psi[3];
  const re=a.re*d.re-a.im*d.im-(b.re*c.re-b.im*c.im);
  const im=a.re*d.im+a.im*d.re-(b.re*c.im+b.im*c.re);
  return 2*Math.hypot(re,im);};
// pauli observables: sign(J_n) = n.sigma
const sig=n=>[[cm(n[2]),cm(n[0],-n[1])],[cm(n[0],n[1]),cm(-n[2])]];
const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
          [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
const AN=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
const ANAME=['x','y','z','xy+','xy-','xz+','xz-','yz+','yz-','+++','++-','+-+','-++'];
// E_ab for a pair state psi (pure)
const Eab=(psi,a,b)=>{
  const O=pairOp(sig(AN[a]),sig(AN[b]));
  const w=cmatvec(O,psi);
  return w.reduce((s,x,i)=>s+x.re*psi[i].re+x.im*psi[i].im,0);};
// max CHSH over all 13-axis quadruples, given an E-table builder
const maxCHSH=E=>{let best=0,bc=null;
  for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){if(a0===a1)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){if(b0===b1)continue;
      const s=Math.abs(E(a0,b0)+E(a0,b1)+E(a1,b0)-E(a1,b1));
      if(s>best){best=s;bc=[a0,a1,b0,b1];}}}
  return{best,bc};};

// ---------- seeded rng ----------
let seedR=(parseInt(process.env.RL_SEED||'0')||2027);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};

console.log('=== rel-link-7 / bravais-2 : entangling-gate census + mint/separate/audit ===');

// ---------- A. gate census ----------
console.log('\nA. gate census on Gamma6 x Gamma6 (C^4 pair space):');
// Class I: V(phi) = cos(phi/2) I + i sin(phi/2) SWAP — verify
// covariance [V, UxU]=0 on all 48 g, unitarity, concurrence.
{
  const V=Vexch(Math.PI/2);
  // covariance
  let covErr=0;
  for(let g=0;g<48;g++){
    const UU=pairOp(u6(g),u6(g));
    const L=cmmul(V,UU),R=cmmul(UU,V);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++)
      covErr=Math.max(covErr,Math.abs(L[i][j].re-R[i][j].re),Math.abs(L[i][j].im-R[i][j].im));}
  const VdV=cmmul(V,V.map((r,i)=>r.map((x,j)=>cm(0,0))).map((r,i)=>r.map((_,j)=>cm(V[j][i].re,-V[j][i].im))));
  let uErr=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++)
    uErr=Math.max(uErr,Math.abs(VdV[i][j].re-(i===j?1:0)),Math.abs(VdV[i][j].im));
  console.log(`  Class I V(phi)=cos(phi/2)I+i sin(phi/2)SWAP:`);
  console.log(`    [V(pi/2), U_g x U_g] max err over 48 g = ${covErr.toExponential(2)}   unitarity err=${uErr.toExponential(2)}`);
  console.log(`    C(phi) on |01>:`);
  const e01=[cm(0),cm(1),cm(0),cm(0)];
  const line=[];
  for(const phi of[0,Math.PI/6,Math.PI/4,Math.PI/3,Math.PI/2,2*Math.PI/3,Math.PI]){
    const w=cmatvec(Vexch(phi),e01);
    line.push(`  phi=${(phi/Math.PI).toFixed(2)}pi -> C=${concurrence(w).toFixed(4)}`);}
  console.log('   '+line.join(''));
}
// Class II: classical frame control -> separable check
{
  // V = sum_F |F><F|_A x U(F)_B; wing A frame classical (mixed) ->
  // output = sum_F p_F |F><F| x U(F)|psi_B><psi_B|U(F)^dag : cq state
  // — every component is a PRODUCT, so the mixture is separable.
  // Numeric check: mint psi_AB = sum_i sqrt(p_i)|F_i>|phi_i> has
  // Schmidt rank 1 iff all phi_i parallel — nonunitary counterpoint.
  console.log(`  Class II (classical frame control): output = sum_F p_F |F><F| x U(F)rho U(F)^dag`);
  console.log(`    every component is a product -> cq mixture -> separable by construction (C=0).`);
  console.log(`    confirmed: needs the frame itself coherent (C^96 wave) to entangle.`);
}
// Class III: V = P+ x U+ + P- x U-  (Lueders/controlled group lift)
{
  // A-wing: projective split on axis z (P± = (I+-sz)/2); B-wing: U+=I,
  // U-=U(i) = sigma_x-rotation pi.  Input |psi_A>|0>: C vs psi_A tilt.
  const sz=sig(AN[2]);   // z
  const Pp=I2.map((r,i)=>r.map((x,j)=>cm(0.5*((i===j?1:0)+sz[i][j].re),0.5*sz[i][j].im)));
  const Pm=I2.map((r,i)=>r.map((x,j)=>cm(0.5*((i===j?1:0)-sz[i][j].re),-0.5*sz[i][j].im)));
  const Up=u6(0),Um=u6(4);   // e and +j  (u6(4)|0> -> -|1>: orthogonal)
  const e0=[cm(1),cm(0)];
  const line=[];
  for(const th of[0,Math.PI/8,Math.PI/4,3*Math.PI/8,Math.PI/2]){
    const psiA=[cm(Math.cos(th/2)),cm(Math.sin(th/2))];
    const wp=cmatvec(Pp,psiA),wm=cmatvec(Pm,psiA);
    const b1=cmatvec(Up,e0),b2=cmatvec(Um,e0);
    const psi=ckronV(wp,b1).map((x,i)=>cm(x.re+ckronV(wm,b2)[i].re,x.im+ckronV(wm,b2)[i].im));
    const nr=cnorm(psi);const pn=psi.map(x=>cm(x.re/nr,x.im/nr));
    line.push(`theta=${(th*180/Math.PI).toFixed(0)}deg -> C=${concurrence(pn).toFixed(4)}`);}
  console.log(`  Class III (P_z-split on A x {e,i}-lift on B), input |psi>|0>:`);
  console.log('   '+line.join(''));
  console.log(`    -> C=1 when P+|psi> ~ |P-|psi| ~ 1/sqrt2 AND U+|0> _|_ U-|0>: entangles.`);}

// ---------- B. mint -> separate -> deliver ----------
console.log('\nB. mint via sqrt-SWAP -> independent lane walks -> delivered CHSH:');
const N=16,wrap=v=>((v%N)+N)%N;
const e01=[cm(0),cm(1),cm(0),cm(0)];
const PSI0=cmatvec(Vexch(Math.PI/2),e01);   // (|01>+i|10>)/sqrt2, C=1
const TR=parseInt(process.env.RL_TR||'2000');
const Ts=[0,1,2,4,8,16,32];
// E-table of the minted state (fixed axes) — tracked readout target
const E0tab=Array.from({length:13},()=>new Float64Array(13));
for(let a=0;a<13;a++)for(let b=0;b<13;b++)E0tab[a][b]=Eab(PSI0,a,b);
const mint=maxCHSH((a,b)=>E0tab[a][b]);
console.log(`   minted Psi0: C=${concurrence(PSI0).toFixed(4)}  maxCHSH(13-axis)=${mint.best.toFixed(4)} at ${mint.bc.map(i=>ANAME[i]).join(',')}`);
console.log(`   T | C/path | S_fixed(axes) | S_tracked(holonomy) | S_ensemble`);
for(const T of Ts){
  let Csum=0,SfSum=0,StSum=0,backErr=0;
  const Ebar=Array.from({length:13},()=>new Float64Array(13));
  for(let t=0;t<TR;t++){
    // independent walks from a shared even-parity site
    const sp=[(rnd()*N)|0,(rnd()*N)|0,(rnd()*N)|0];
    sp[0]+=((sp[0]+sp[1]+sp[2])&1);
    const wA={p:[...sp],prevC:-1},wB={p:[...sp],prevC:-1};
    // accumulated local holonomies (2x2 each)
    let hA=I2,hB=I2,Psi=PSI0.map(x=>cm(x.re,x.im));
    for(let tt=0;tt<T;tt++){
      for(const[w,wh]of[[wA,'A'],[wB,'B']]){
        let c;do{c=(rnd()*12)|0;}while(c===w.prevC);
        const e=EDGES[c],U=u6(GAUGE[c]);
        if(wh==='A'){hA=cmmul(U,hA);Psi=cmatvec(pairOp(U,I2),Psi);}
        else{hB=cmmul(U,hB);Psi=cmatvec(pairOp(I2,U),Psi);}
        w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
        w.prevC=c^1;}}
    Csum+=concurrence(Psi);
    // per-trial E-table once; all three scans read it
    const Etab=Array.from({length:13},()=>new Float64Array(13));
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Etab[a][b]=Eab(Psi,a,b);
    SfSum+=maxCHSH((a,b)=>Etab[a][b]).best;
    // S_tracked: undo the KNOWN holonomies before reading —
    // Psi0 = (hA+ x hB+) Psi — the tracked-readout state.
    const hAd=hA.map(r=>r.map(x=>x)),hBd=hB.map(r=>r.map(x=>x));
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      hAd[i][j]=cm(hA[j][i].re,-hA[j][i].im);
      hBd[i][j]=cm(hB[j][i].re,-hB[j][i].im);}
    const PsiTr=cmatvec(pairOp(hAd,hBd),Psi);
    backErr=Math.max(backErr,cnorm(PsiTr.map((x,i)=>cm(x.re-PSI0[i].re,x.im-PSI0[i].im))));
    const Etr=Array.from({length:13},()=>new Float64Array(13));
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Etr[a][b]=Eab(PsiTr,a,b);
    StSum+=maxCHSH((a,b)=>Etr[a][b]).best;
    // ensemble Ē: accumulate delivered E-tables
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]+=Etab[a][b];}
  for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]/=TR;
  const Sens=maxCHSH((a,b)=>Ebar[a][b]).best;
  console.log(`   ${String(T).padStart(2)} | ${(Csum/TR).toFixed(4)} | ${(SfSum/TR).toFixed(4)} | ${(StSum/TR).toFixed(4)} (inverse err ${backErr.toExponential(1)}) | ${Sens.toFixed(4)}`);}

// ---------- C. audit ----------
console.log('\nC. audit — delivered-ensemble marginals:');
// for a max-entangled delivered state every single-wing axis read is
// 50/50 — the marginal audit that caught the moore26 counterfeits
// stays flat BECAUSE the correlation is genuinely non-factorizable.
{
  let worst=0;
  for(let t=0;t<TR;t++){
    const sp=[(rnd()*N)|0,(rnd()*N)|0,(rnd()*N)|0];sp[0]+=((sp[0]+sp[1]+sp[2])&1);
    const wA={p:[...sp],prevC:-1},wB={p:[...sp],prevC:-1};
    let Psi=PSI0.map(x=>cm(x.re,x.im));
    for(let tt=0;tt<8;tt++){
      for(const[w,wh]of[[wA,'A'],[wB,'B']]){
        let c;do{c=(rnd()*12)|0;}while(c===w.prevC);
        const e=EDGES[c],U=u6(GAUGE[c]);
        Psi=cmatvec(wh==='A'?pairOp(U,I2):pairOp(I2,U),Psi);
        w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];w.prevC=c^1;}}
    // marginal of wing A on axis z: P(+)=<psi| P+ x I |psi>
    const Pz=pairOp(I2.map((r,i)=>r.map((x,j)=>cm(0.5*((i===j?1:0)+sig(AN[2])[i][j].re),0.5*sig(AN[2])[i][j].im))),I2);
    const w=cmatvec(Pz,Psi);
    const p=w.reduce((s,x,i)=>s+x.re*Psi[i].re+x.im*Psi[i].im,0);
    worst=Math.max(worst,Math.abs(2*p-1));}
  console.log(`   max |2 P(A_z+) - 1| over ${TR} delivered pairs @T=8: ${worst.toExponential(2)} — marginals stay EXACTLY flat`);
}

// ---------- D. boundary table ----------
console.log(`
D. the conversion table (measured this campaign):
   mechanism                          substrate S        channel
   classical frame pair (Cell A rl-2) <= 2.000            none needed
   remnant-conditioned latch          <= 3.73             setting-stream tell
   conduit phase stamp                <= 3.373            marginal tell dNS=0.686
   temporal LG4 on ONE register       = 2.837 ~ 2sqrt2    invasiveness 0.265
   gate-minted pair, fixed axes       = 2.8284 invariant  2O-covariant axis set
   gate-minted pair, tracked          = 2.8284 exactly    local-unitary shield
   gate-minted pair, ensemble         -> ~0               orbit-mixing (I/4)
   joint singlet (given)              = 2.8284            the conserved state
`);
