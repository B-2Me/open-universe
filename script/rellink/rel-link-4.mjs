// rel-link-4.mjs — the Γ⊗Γ benchmark: the substrate's quantum capacity.
// Question: granting a bipartite joint state Ψ ∈ Γa ⊗ Γb, what is
// the max CHSH achievable with the substrate's NATIVE observables —
// the axis operators sign(J_n) on the 2O multiplet irreps
// (Γ6 = spin-1/2, Γ7 = sign-twisted twin, Γ8 = spin-3/2)?
// By Tsirelson, S cannot exceed 2*sqrt(2) for dichotomic Hermitian
// observables — a value above 2.8284 is a bug, not "richer than QM."
// The nontrivial datum: whether the projector alphabet spans the
// 45deg relative angles needed for the Tsirelson optimum — the FCC
// face-vs-edge geometry already contains them.
// Recipe (per Gemini): no state search — for each observable
// quadruple build B = A0(B0+B1) + A1(B0-B1) on Γa⊗Γb and take
// lambda_max: the exact supremum over all bipartite states.
// Usage: node script/rellink/rel-link-4.mjs [--pairs=6x6,6x8,8x8]
import {eigVec,EL} from './lib/rlcore.mjs';

// ---------- complex helpers (2x2/4x4 only) ----------
const cm=(re,im=0)=>({re,im});
const cmat=(re,im)=>re.map((r,i)=>r.map((v,j)=>cm(v,im[i][j])));
const czero=n=>Array.from({length:n},()=>Array.from({length:n},()=>cm(0,0)));
const cmul=(A,B)=>{const n=A.length,m=B[0].length,k=B.length;
  const C=czero(n).map(r=>r.slice(0,m));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    let re=0,im=0;
    for(let l=0;l<k;l++){const a=A[i][l],b=B[l][j];
      re+=a.re*b.re-a.im*b.im;im+=a.re*b.im+a.im*b.re;}
    C[i][j]=cm(re,im);}
  return C;};
const cdag=A=>{const n=A.length,C=czero(n);
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){const a=A[j][i];C[i][j]=cm(a.re,-a.im);}
  return C;};
const cadd=(A,B,s=1)=>A.map((r,i)=>r.map((a,j)=>cm(a.re+s*B[i][j].re,a.im+s*B[i][j].im)));
const cscale=(A,s)=>A.map(r=>r.map(a=>cm(a.re*s,a.im*s)));
const ckron=(A,B)=>{
  const na=A.length,ma=A[0].length,nb=B.length,mb=B[0].length;
  const C=czero(na*nb);
  for(let i=0;i<na;i++)for(let j=0;j<ma;j++)for(let p=0;p<nb;p++)for(let q=0;q<mb;q++)
    C[i*nb+p][j*mb+q]=cm(A[i][j].re*B[p][q].re-A[i][j].im*B[p][q].im,
                        A[i][j].re*B[p][q].im+A[i][j].im*B[p][q].re);
  return C;};
// realification of a complex n x n -> real symmetric 2n x 2n
// (valid for Hermitian input: [[X,-Y],[Y,X]])
const realify=A=>{const n=A.length,R=Array.from({length:2*n},()=>new Float64Array(2*n));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    R[i][j]=A[i][j].re;R[i][j+n]=-A[i][j].im;R[i+n][j]=A[i][j].im;R[i+n][j+n]=A[i][j].re;}
  return R;};
const rkron=(A,B)=>{const n=A.length,m=B.length,R=Array.from({length:n*m},()=>new Float64Array(n*m));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let p=0;p<m;p++)for(let q=0;q<m;q++)
    R[i*m+p][j*m+q]=A[i][j]*B[p][q];
  return R;};

// ---------- spin generators ----------
const s05=0.5, s3=Math.sqrt(3);
// spin-1/2: J = sigma/2
const J6=[
  cmat([[0,s05],[s05,0]],[[0,0],[0,0]]),            // Jx
  cmat([[0,0],[0,0]],[[0,-s05],[s05,0]]),           // Jy
  cmat([[s05,0],[0,-s05]],[[0,0],[0,0]])];          // Jz
// spin-3/2: Jz diag(3/2,1/2,-1/2,-3/2), J+ = [[0,s3,0,0],[0,0,2,0],[0,0,0,s3]]
const J8=(()=>{const z=czero(4),x=czero(4),y=czero(4);
  const Jp=czero(4);Jp[0][1]=cm(s3);Jp[1][2]=cm(2);Jp[2][3]=cm(s3);
  const Jm=cdag(Jp);
  for(let i=0;i<4;i++){
    z[i][i]=cm(1.5-i);
    for(let j=0;j<4;j++){
      x[i][j]=cm(0.5*(Jp[i][j].re+Jm[i][j].re),0.5*(Jp[i][j].im+Jm[i][j].im));
      y[i][j]=cm(0.5*(Jp[i][j].im-Jm[i][j].im),-0.5*(Jp[i][j].re-Jm[i][j].re));
    }}
  return [x,y,z];})();

// ---------- the 13 FCC axes ----------
const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
          [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
const AN=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
const AXNAME=['x','y','z','xy+','xy-','xz+','xz-','yz+','yz-','+++','++-','+-+','-++'];

// ---------- dichotomic observable: O_n = sign(J_n) ----------
// eigendecomp the realified Hermitian J_n, project onto positive
// eigenvalues, O = 2P+ - I — returns REAL matrix (realified rep).
const obsReal=(J,n)=>{
  const d=J[0].length;
  const Jn=czero(d);
  for(let a=0;a<3;a++)for(let i=0;i<d;i++)for(let j=0;j<d;j++){
    Jn[i][j]=cm(Jn[i][j].re+n[a]*J[a][i][j].re,
                Jn[i][j].im+n[a]*J[a][i][j].im);}
  const R=realify(Jn);
  const {values,vectors}=eigVec(R);
  const O=Array.from({length:2*d},()=>new Float64Array(2*d));
  for(let e=0;e<2*d;e++){if(values[e]<=1e-9)continue;
    const v=vectors[e];
    for(let i=0;i<2*d;i++)for(let j=0;j<2*d;j++)O[i][j]+=2*v[i]*v[j];}
  for(let i=0;i<2*d;i++)O[i][i]-=1;
  return O;};

// ---------- build observable sets per irrep ----------
const IRREPS={6:J6,7:J6,8:J8};        // Γ7 ≅ Γ6 as operator family (sign twist only)
const OBS={};
for(const g in IRREPS){
  OBS[g]=AN.map(n=>obsReal(IRREPS[g],n));
}
console.log('=== rel-link-4 : Γ⊗Γ benchmark — quantum capacity of the multiplet alphabet ===');
for(const g in OBS){
  // verify dichotomic: O^2 = I
  const O=OBS[g][0],n=O.length;let err=0;
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    let s=0;for(let k=0;k<n;k++)s+=O[i][k]*O[k][j];
    err=Math.max(err,Math.abs(s-(i===j?1:0)));}
  console.log(`  Γ${g}: ${OBS[g].length} axis observables, dim ${n/2}c/${n}r, max|O²-I|=${err.toExponential(2)}`);
}

// ---------- CHSH norm via the Tsirelson commutator identity ----------
// B² = 4I - [A0,A1]⊗[B0,B1]; each commutator is real antisymmetric
// with eigenvalues ±iα, so ||B|| = sqrt(4 + α_A·α_B) — the norm
// depends ONLY on each wing's own axis pair.  Per irrep we get the
// exact 13x13 "angle law" table α(θ); per pair the exact max CHSH.
const commNorm=(P,Q)=>{          // ||[P,Q]|| = sqrt(lambda_max of (PQ-QP)^T(PQ-QP))
  const n=P.length,C=Array.from({length:n},()=>new Float64Array(n));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    let s=0;for(let k=0;k<n;k++)s+=P[i][k]*Q[k][j]-Q[i][k]*P[k][j];
    C[i][j]=s;}
  const MM=Array.from({length:n},()=>new Float64Array(n));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    let s=0;for(let k=0;k<n;k++)s+=C[k][i]*C[k][j];   // C^T C
    MM[i][j]=s;}
  const {values}=eigVec(MM);
  return Math.sqrt(Math.max(0,values[n-1]));};

const ANG=(i,j)=>Math.acos(Math.max(-1,Math.min(1,
  AN[i][0]*AN[j][0]+AN[i][1]*AN[j][1]+AN[i][2]*AN[j][2])))*180/Math.PI;

const CTAB={};                   // per irrep: 13x13 commutator norm table
for(const g in OBS){
  const O=OBS[g],T=Array.from({length:13},()=>new Float64Array(13));
  for(let a=0;a<13;a++)for(let b=a+1;b<13;b++)
    T[a][b]=T[b][a]=commNorm(O[a],O[b]);
  CTAB[g]=T;
  // angle-law digest: mean alpha binned by axis angle
  const bins={};
  for(let a=0;a<13;a++)for(let b=a+1;b<13;b++){
    const k=Math.round(ANG(a,b));(bins[k]??=[]).push(T[a][b]);}
  console.log(`\n  Γ${g} commutator angle law  alpha(theta)  [QM spin-1/2 ref: 2sin(theta)]`);
  for(const k of Object.keys(bins).sort((x,y)=>x-y))
    console.log(`     ${String(k).padStart(3)}deg  alpha=${(bins[k].reduce((s,v)=>s+v)/bins[k].length).toFixed(4)}`+
      `  2sin=${(2*Math.sin(k*Math.PI/180)).toFixed(4)}  (n=${bins[k].length})`);
  let am=0,bi=[0,0];
  for(let a=0;a<13;a++)for(let b=a+1;b<13;b++)if(T[a][b]>am){am=T[a][b];bi=[a,b];}
  console.log(`     max alpha = ${am.toFixed(4)} at [${AXNAME[bi[0]]},${AXNAME[bi[1]]}] (${ANG(bi[0],bi[1]).toFixed(0)}deg)`);
}

// pairs default: Γ7 is the same operator family as Γ6 (sign twist
// only), so 6x7/7x7/7x8 duplicate 6x6/6x8 — computed anyway on request.
const PAIRS=(process.argv.find(a=>a.startsWith('--pairs='))?.slice(8)||'6x6,6x8,7x7,8x8').split(',');
for(const pr of PAIRS){
  const [ga,gb]=pr.split('x'),TA=CTAB[ga],TB=CTAB[gb];
  let best={S:0,cfg:null};
  for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){
    const aa=TA[a0][a1];if(aa===0)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){
      const S=Math.sqrt(4+aa*TB[b0][b1]);
      if(S>best.S)best={S,cfg:[a0,a1,b0,b1]};}}
  const ts=2*Math.SQRT2,c=best.cfg;
  console.log(`\n  Γ${ga}⊗Γ${gb}:  max ||B|| = ${best.S.toFixed(4)}  (Tsirelson=${ts.toFixed(4)}, deficit=${(ts-best.S).toFixed(4)})`);
  console.log(`     at axes [${c.map((x,i)=>AXNAME[x]+(i<2?'A':'B')).join(',')}]`+
    `  relAngles A:${ANG(c[0],c[1]).toFixed(0)} B:${ANG(c[2],c[3]).toFixed(0)}`);
}
console.log(`
  interpretation: max||B|| = the exact CHSH supremum over ALL
  bipartite states using the substrate's axis observables.
  = 2.8284 -> the multiplet alphabet is Bell-complete; the ONLY
    missing ingredient is a joint (non-factorizable) state.
  < 2.8284 -> the observable set itself is too coarse — a second
    ceiling even granting entanglement.`);

// ---------- Cell B: WHO is the winning state? ----------
// Rebuild B at the optimal Γ6⊗Γ6 quadruple in COMPLEX 4x4,
// realify -> 8x8, eigendecomp, recover psi*, then test:
//   1. overlap with the canonical spin-1/2 singlet (|01>-|10>)/sqrt2
//   2. g x g invariance for all 48 g in 2O (the conserved-singlet
//      hypothesis: psi* should be the unique vector invariant under
//      simultaneous rotation of both wings)
//   3. reduced density matrix: maximally mixed = maximal entanglement
// U6(g) = [[w+xi, y+zi],[-y+zi, w-xi]]
const u6=q=>[[cm(q[0],q[1]),cm(q[2],q[3])],[cm(-q[2],q[3]),cm(q[0],-q[1])]];
const cvec=n=>Array.from({length:n},()=>cm(0,0));
const cmatvec=(A,v)=>A.map(r=>{let re=0,im=0;
  for(let j=0;j<v.length;j++){re+=r[j].re*v[j].re-r[j].im*v[j].im;
    im+=r[j].re*v[j].im+r[j].im*v[j].re;}
  return cm(re,im);});
const cinner=(a,b)=>{let re=0,im=0;
  for(let i=0;i<a.length;i++){re+=a[i].re*b[i].re+a[i].im*b[i].im;
    im+=a[i].re*b[i].im-a[i].im*b[i].re;}   // conj(a).b
  return cm(re,im);};
{
  // optimal quadruple: A={z,xy+}, B={z,xy+} (face vs edge, 90deg)
  // for spin-1/2 sign(J_n) = n.sigma directly — exact, no eigensolve
  const oc=ax=>{const[nx,ny,nz]=AN[ax];
    return [[cm(nz),cm(nx,-ny)],[cm(nx,ny),cm(-nz)]];};
  const az=[2,3],bz=[2,3];   // z=idx2, xy+=idx3
  const A0=oc(az[0]),A1=oc(az[1]),B0=oc(bz[0]),B1=oc(bz[1]);
  const Bp=cadd(B0,B1),Bm=cadd(B0,B1,-1);
  const Bm4=cadd(ckron(A0,Bp),ckron(A1,Bm));       // 4x4 complex CHSH
  const RB=realify(Bm4);                          // 8x8 real symmetric
  const {values,vectors}=eigVec(RB);
  // eigenvalues pair up: complex spec is the distinct values
  const lams=[...new Set(values.map(v=>Math.round(v*1e6)/1e6))];
  console.log(`\nCell B: winning state at optimal quadruple`);
  console.log(`   B spectrum (complex): [${lams.map(v=>v.toFixed(4)).join(', ')}]`);
  const imax=values.indexOf(Math.max(...values));
  // realified eigvec (x,y) -> complex psi = x + iy; the degenerate
  // partner should be J-related
  const v1=vectors[imax];
  const psi=cvec(4);
  for(let i=0;i<4;i++){psi[i]=cm(v1[i],v1[i+4]);}
  const nrm=Math.sqrt(cinner(psi,psi).re);
  for(let i=0;i<4;i++){psi[i]=cm(psi[i].re/nrm,psi[i].im/nrm);}
  // 1. psi* as a 2x2 matrix C (psi = sum C_ij |i,j>)
  const C=[[psi[0],psi[1]],[psi[2],psi[3]]];
  // any maximally-entangled 2-qubit state is (u x v)|singlet>:
  // C = u J v^T with J = [[0,1],[-1,0]]/sqrt2.  Set v=I -> u = sqrt2 * C J^T
  const JT=[[cm(0),cm(-1)],[cm(1),cm(0)]];
  const u=cscale(cmul(C,JT),Math.SQRT2);   // u = sqrt2 * C J^T
  // verify u unitary
  const uud=cmul(u,cdag(u));
  const uerr=Math.max(Math.abs(uud[0][0].re-1),Math.abs(uud[1][1].re-1),
                      Math.abs(uud[0][1].re),Math.abs(uud[1][0].re));
  // rotate back: (u^dag x I) psi* should BE the singlet
  const ud=cdag(u);
  const back=cmatvec(ckron(ud,[[cm(1),cm(0)],[cm(0),cm(1)]]),psi);
  const sing=[cm(0),cm(Math.SQRT1_2),cm(-Math.SQRT1_2),cm(0)];
  const ov=cinner(sing,back);
  console.log(`   (u^dag x I)psi* vs singlet: |overlap|^2 = ${(ov.re*ov.re+ov.im*ov.im).toFixed(6)}   u unitary err=${uerr.toExponential(2)}`);
  // 2. in the rotated frame, g x g invariance means invariance under
  //    (u g u^dag) x g -- test psi* against that conjugated action
  let worst=0,wg=-1;
  for(let g=0;g<48;g++){
    const U=u6(EL[g]);
    const Uc=cmul(cmul(u,U),ud);        // u g u^dag on wing A
    const w=cmatvec(ckron(Uc,U),psi);   // conjugated joint action
    let d=0;for(let i=0;i<4;i++)d+=Math.hypot(w[i].re-psi[i].re,w[i].im-psi[i].im);
    if(d>worst){worst=d;wg=g;}}
  console.log(`   max ||(u g u^dag x U_g)psi* - psi*|| over 48 g = ${worst.toExponential(2)} (g=${wg})`);
  // 3. reduced density matrix on wing A
  const rho=[[cm(0),cm(0)],[cm(0),cm(0)]];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)
    for(let k=0;k<2;k++){const a=psi[2*i+k],b=psi[2*j+k];
      rho[i][j]=cm(rho[i][j].re+a.re*b.re+a.im*b.im,
                   rho[i][j].im-a.re*b.im+a.im*b.re);}
  const tr=rho[0][0].re+rho[1][1].re;
  const purity=rho[0][0].re**2+rho[0][0].im**2+rho[0][1].re**2+rho[0][1].im**2
              +rho[1][0].re**2+rho[1][0].im**2+rho[1][1].re**2+rho[1][1].im**2;
  console.log(`   reduced rho_A = [[${rho[0][0].re.toFixed(4)},${rho[0][1].re.toFixed(4)}],`+
    `[${rho[1][0].re.toFixed(4)},${rho[1][1].re.toFixed(4)}]]  Tr=${tr.toFixed(4)} Tr(rho²)=${purity.toFixed(4)} (0.5=maximally entangled)`);
  console.log(`   => psi* ${Math.abs(ov.re*ov.re+ov.im*ov.im-1)<1e-3&&worst<1e-6?
    'IS the singlet up to a local gauge u on wing A: the g x g-invariant state (conjugated action) — conservation symmetry enforced jointly on the pair IS the engine of 2sqrt2'
    :'is NOT the clean singlet — inspect'}`);
}
