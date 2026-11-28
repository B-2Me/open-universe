// rel-link-6.mjs — the temporal arm: S=2sqrt2 from ONE local register?
import {eigVec} from './lib/rlcore.mjs';
// The spatial Bell arm is closed (joint singlet needed -> no local
// register hosts it).  The TEMPORAL version is different: a sequence
// of non-commuting projective reads on a single register carries the
// same algebra — LG4 (4-time Leggett-Garg / temporal CHSH) with
// classical macrorealism bound 2 and projective maximum 2sqrt2.
// No tensor product, no spatial separation — the conservation law
// enforced over TIME instead of across wings.
// Honest caveat measured inside the run: the mechanism IS
// invasiveness — each read mutates the state feeding the next one,
// so this is contextuality, not nonlocality.
// Cells:
//   A. algebraic bound — LG4 for sign(J_n) sequential reads on the
//      multiplet wave: E_ij = a_i·a_j exactly (spin-1/2).
//   B. simulated projective sequence on a single C2 (spin-1/2) wave:
//      collapse-update after each read; LG4 over axis quadruples of
//      the 13 FCC axes; also verifies state-independence.
//   C. CONTROL — same protocol on the classical 2O frame register
//      with NON-INVASIVE reads (outcome = sign of frame's rotation
//      axis projected on the axis, no state mutation): macrorealist
//      bound S <= 2 must hold.
//   D. invasiveness audit — P(A3 flip | intervening read at t2) vs
//      the no-read counterfactual: the mutation is the mechanism.
//   E. spin-3/2 arm — same protocol on the Gamma8 wave (sign(J_n)
//      for j=3/2: the sequential correlator is NOT state-independent
//      — measure what the richer multiplet gives).
// Usage: node script/rellink/rel-link-6.mjs [--trials=N]

// ---------- tiny complex helpers ----------
const cm=(re,im=0)=>({re,im});
const czero=n=>Array.from({length:n},()=>Array.from({length:n},()=>cm(0,0)));
const cmatvec=(A,v)=>A.map(r=>{let re=0,im=0;
  for(let j=0;j<v.length;j++){re+=r[j].re*v[j].re-r[j].im*v[j].im;
    im+=r[j].re*v[j].im+r[j].im*v[j].re;}return cm(re,im);});
const cnorm=v=>Math.sqrt(v.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0));

// ---------- the 13 FCC axes ----------
const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
          [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
const AN=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
const ANAME=['x','y','z','xy+','xy-','xz+','xz-','yz+','yz-','+++','++-','+-+','-++'];

// ---------- spin generators ----------
const s05=0.5,s3=Math.sqrt(3);
const J6=[
  [[cm(0),cm(s05)],[cm(s05),cm(0)]],
  [[cm(0),cm(0,-s05)],[cm(0,s05),cm(0)]],
  [[cm(s05),cm(0)],[cm(0),cm(-s05)]]];
const J8=(()=>{const z=czero(4),x=czero(4),y=czero(4);
  const Jp=czero(4);Jp[0][1]=cm(s3);Jp[1][2]=cm(2);Jp[2][3]=cm(s3);
  const Jm=czero(4);for(let i=0;i<4;i++)for(let j=0;j<4;j++)Jm[i][j]=cm(Jp[j][i].re,-Jp[j][i].im);
  for(let i=0;i<4;i++){z[i][i]=cm(1.5-i);
    for(let j=0;j<4;j++){
      x[i][j]=cm(0.5*(Jp[i][j].re+Jm[i][j].re));
      y[i][j]=cm(-0.5*(Jp[i][j].re-Jm[i][j].re));   // Jy=(Jp-Jm)/2i : real Jp -> im -i/2*(Jp-Jm)
    }}
  // y entries are pure imaginary: re=0, im=-(Jp-Jm)/2 — build properly:
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    const d=Jp[i][j].re-Jm[i][j].re;y[i][j]=cm(0,-0.5*d);}
  return[x,y,z];})();
// observable A_n = n.J — for spin-1/2 eigenvalues +-1/2; sign gives +-1.
// For the LG arm the measured dichotomic outcome is sign of the
// spin along n: projectors P_+ = sum over m_n>0 |m><m|.
const Jn=(J,n)=>{const d=J[0].length,M=czero(d);
  for(let a=0;a<3;a++)for(let i=0;i<d;i++)for(let j=0;j<d;j++)
    M[i][j]=cm(M[i][j].re+n[a]*J[a][i][j].re,
              M[i][j].im+n[a]*J[a][i][j].im);
  return M;};

// projective read of axis n on wave psi (complex d-vector):
// returns {outcome +-1, collapsed psi}.  P+ = projection onto the
// positive-eigenvalue eigenspace of J_n.  For spin-1/2: P_+ = (I+2Jn)/2
// is WRONG for j>1/2 — use eigendecomp via power method?  For j=1/2
// J_n has eigenvalues +-1/2 -> P+ = (I + 2 Jn)/2.  For j=3/2 we need
// the true eigendecomp — reuse the real-symmetric Jacobi on the
// realified matrix.
const realify=A=>{const n=A.length,R=Array.from({length:2*n},()=>new Float64Array(2*n));
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    R[i][j]=A[i][j].re;R[i][j+n]=-A[i][j].im;R[i+n][j]=A[i][j].im;R[i+n][j+n]=A[i][j].re;}
  return R;};
const projector=(Jn_)=>{   // complex dxd -> complex dxd projector onto J_n>0
  const d=Jn_.length,R=realify(Jn_);
  const {values,vectors}=eigVec(R);
  const P=czero(d);
  // real-space projector onto positive eigenspace, then complexify:
  // realified rep [[X,-Y],[Y,X]] -> P = X + iY, so Y = -RP[i][j+d]
  const RP=Array.from({length:2*d},()=>new Float64Array(2*d));
  for(let e=0;e<2*d;e++){if(values[e]<=1e-9)continue;const v=vectors[e];
    for(let i=0;i<2*d;i++)for(let j=0;j<2*d;j++)RP[i][j]+=v[i]*v[j];}
  for(let i=0;i<d;i++)for(let j=0;j<d;j++)
    P[i][j]=cm(RP[i][j],-RP[i][j+d]);   // [[X,-Y],[Y,X]] -> P=X+iY => Y=-RP[i][j+d]
  return P;};
const projectors=(J)=>AN.map(n=>projector(Jn(J,n)));

const read=(psi,P)=>{   // projective read: P = P+; outcome +1 w.p. ||P psi||^2
  const w=cmatvec(P,psi);
  const p=w.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0);
  const out=Math.random()<p?1:-1;
  const res=out===1?w:psi.map((x,i)=>cm(x.re-w[i].re,x.im-w[i].im));
  const nr=cnorm(res)||1e-300;
  return{outcome:out,psi:res.map(x=>cm(x.re/nr,x.im/nr))};};

// ---------- LG4 protocol ----------
// axes sequence for the coplanar maximum: z(0), xz+(45), x(90), xz-(135)
const SEQ=[2,5,0,6];    // z, xz+, x, xz-  -> relAngles 45,45,45,135
const TR=parseInt(process.argv.find(a=>a.startsWith('--trials='))?.slice(9)||'40000');

const runArm=(P,name,d)=>{
  // E_ij over the 4-time sequence: for each consecutive pair + the
  // (1,4) pair, run fresh trials measuring ONLY those two reads.
  const pair=(i,j)=>{
    let s=0;
    for(let t=0;t<TR;t++){
      let psi=Array.from({length:d},()=>cm(Math.random()-.5,Math.random()-.5));
      const nr=cnorm(psi);psi=psi.map(x=>cm(x.re/nr,x.im/nr));
      const r1=read(psi,P[SEQ[i]]);
      const r2=read(r1.psi,P[SEQ[j]]);
      s+=r1.outcome*r2.outcome;}
    return s/TR;};
  const E12=pair(0,1),E23=pair(1,2),E34=pair(2,3),E14=pair(0,3);
  const S=E12+E23+E34-E14;
  console.log(`  ${name}: E=[${[E12,E23,E34,E14].map(v=>v.toFixed(4)).join(', ')}]  LG4 = ${S.toFixed(4)}`);
  return{E:[E12,E23,E34,E14],S};};

console.log('=== rel-link-6 : the temporal arm — LG4 on one register ===');
console.log(`   sequence z -> xz+ -> x -> xz- (angles 45,45,45,135), trials/pair=${TR}`);
console.log(`   classical macrorealism bound: S<=2 ; projective max: 2.8284\n`);

console.log('A. algebraic prediction (E_ij = a_i·a_j):');
const dot=(i,j)=>AN[SEQ[i]][0]*AN[SEQ[j]][0]+AN[SEQ[i]][1]*AN[SEQ[j]][1]+AN[SEQ[i]][2]*AN[SEQ[j]][2];
const pE=[dot(0,1),dot(1,2),dot(2,3),dot(0,3)];
console.log(`   E=[${pE.map(v=>v.toFixed(4)).join(', ')}]  LG4 = ${(pE[0]+pE[1]+pE[2]-pE[3]).toFixed(4)}`);

console.log('\nB. projective sequence on a single Gamma6 (spin-1/2) wave:');
const P6=projectors(J6);
runArm(P6,'Gamma6',2);

console.log('\nC. CONTROL — classical 2O frame, NON-INVASIVE reads:');
// classical register: rotation axis u of frame element; read axis n
// returns sign(u·n), state UNCHANGED.  All 4 bits pre-existing ->
// LG4 <= 2 by algebra.  Sample u uniformly on the sphere.
{
  let s=0;
  for(let t=0;t<TR;t++){
    const u=[Math.random()-.5,Math.random()-.5,Math.random()-.5];
    const un=Math.hypot(...u);u.forEach((x,i)=>u[i]=x/un);
    const o=SEQ.map(k=>Math.sign(u[0]*AN[k][0]+u[1]*AN[k][1]+u[2]*AN[k][2])||1);
    s+=o[0]*o[1]+o[1]*o[2]+o[2]*o[3]-o[0]*o[3];}
  console.log(`  LG4 (mean over random u) = ${(s/TR).toFixed(4)}  — bounded by 2 per-sample: TRUE macrorealist cap`);
  // per-sample bound check
  let worst=0;
  for(let t=0;t<TR*5;t++){
    const u=[Math.random()-.5,Math.random()-.5,Math.random()-.5];
    const un=Math.hypot(...u);u.forEach((x,i)=>u[i]=x/un);
    const o=SEQ.map(k=>Math.sign(u[0]*AN[k][0]+u[1]*AN[k][1]+u[2]*AN[k][2])||1);
    worst=Math.max(worst,Math.abs(o[0]*o[1]+o[1]*o[2]+o[2]*o[3]-o[0]*o[3]));}
  console.log(`  max per-sample |LG4| over ${TR*5} draws = ${worst}  (algebraic bound 2)`);}

console.log('\nD. invasiveness audit — the mechanism IS the mutation:');
{
  // P(A3=-1) with vs without the intervening A2 read, same psi
  let dif=0;
  for(let t=0;t<TR;t++){
    let psi=[cm(Math.random()-.5,Math.random()-.5),cm(Math.random()-.5,Math.random()-.5)];
    const nr=cnorm(psi);psi=psi.map(x=>cm(x.re/nr,x.im/nr));
    // with intervening read: collapse by P2 first
    const r2=read(psi,P6[SEQ[1]]);
    const w3=cmatvec(P6[SEQ[2]],r2.psi);
    const pWith=w3.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0);
    const w3b=cmatvec(P6[SEQ[2]],psi);
    const pWithout=w3b.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0);
    dif+=Math.abs(pWith-pWithout);}
  console.log(`  mean |P(A3+ | read A2) - P(A3+ | no read)| = ${(dif/TR).toFixed(4)}  (0 = non-invasive)`);}

console.log('\nE. Gamma8 (spin-3/2) arm — richer multiplet, same protocol:');
const P8=projectors(J8);
runArm(P8,'Gamma8',4);

console.log(`
  reading: arm B reproduces the projective 2sqrt2 on ONE local
  register — but ONLY because reads mutate the state (cell D).
  This is contextuality, not nonlocality: it answers 'what does
  the substrate's sequential conservation carry', NOT 'can two
  spacelike wings correlate'.  Spatial S>2 still requires the
  joint singlet — measured separately at fef0650/cb4ab6c.`);
