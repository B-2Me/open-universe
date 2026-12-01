// dirac-fcc.mjs — 3D FCC Weyl/Dirac quantum walk (chiral bispinor).
//
// Per-site bispinor Psi_x = (psi_L, psi_R) in C^2 (+) C^2 — the
// rel-link-14 parity wave (g/u) re-read as chiral halves.
//
// Tick = mass coin M(mu)=exp(-i mu tau_x (x) I_2), then SIX SEQUENTIAL
// axis substeps a=0..5 over the FCC edge axes
//   e_a in {(1,1,0),(1,-1,0),(1,0,1),(1,0,-1),(0,1,1),(0,1,-1)}:
//   L block: P_{+n_a} hops +e_a,  P_{-n_a} hops -e_a
//   R block: P_{+n_a} hops -e_a,  P_{-n_a} hops +e_a
// (same projectors, opposite hop directions — flipping BOTH leaves
//  L and R identical: no mass gap.  This is the corrected spec.)
// Bloch symbol per axis: S_a(k)=exp(-i theta_a tau_z (x) n_a.sigma),
// theta_a = k.e_a — a true tau_z(x)n.sigma Weyl hop.
//
// Continuum: sum_a e_ai e_aj = 4 delta_ij -> small-k generator is
// isotropic Dirac, omega = +-sqrt(8k^2 + mu^2), cone speed 2sqrt2.
//
// Cells:
//   A. BZ census at mu=0 — quasienergy nodes (omega=0 and omega=pi)
//   B. Nielsen-Ninomiya chirality cert — signed chi per L-block node,
//      total must sum to 0
//   C. dispersion vs Dirac law + isotropy (mu>0, eigenphases via the
//      Hermitian part (W+Wd)/2 -> cos omega)
//   D. real-space checks: delta-seeded front expansion vs cone 2sqrt2,
//      k=0 zitterbewegung clock 2mu, helicity locking b_hat.k_hat per block
//
// Usage: node script/rellink/dirac-fcc.mjs [--cell=ABCD] [--D=32]
//        [--mesh=81] [--sub=6|3]  (--sub=3: primitive-basis doubler
//        collapse arm — 16 nodes 8/8, still N-N balanced)
import {eigVec} from './lib/rlcore.mjs';

const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');
const EAX=[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const NS=EAX.map(e=>e.map(v=>v/Math.SQRT2));
// substep axis set: 6 = full FCC axes (default), 3 = primitive basis
// [0,2,4] = (1,1,0),(1,0,1),(0,1,1) — doubler-collapse arm
const AX=+arg('sub',6)===6?[0,1,2,3,4,5]:[0,2,4];
const PI=Math.PI;

// ---------- complex 2x2 helpers: m = {r:[4],i:[4]} ----------
const m2=(r,i)=>({r,i});
const I2=()=>m2([1,0,0,1],[0,0,0,0]);
const smul=(a,b)=>{const r=[0,0,0,0],i=[0,0,0,0];
  for(let x=0;x<2;x++)for(let y=0;y<2;y++){let re=0,im=0;
    for(let z=0;z<2;z++){re+=a.r[x*2+z]*b.r[z*2+y]-a.i[x*2+z]*b.i[z*2+y];
      im+=a.r[x*2+z]*b.i[z*2+y]+a.i[x*2+z]*b.r[z*2+y];}
    r[x*2+y]=re;i[x*2+y]=im;}return m2(r,i);};
// exp(s i t n.sigma) = cos t I + s i sin t (n.sigma),  s=-1 -> exp(-i t n.sigma)
const nexp=(n,t,s)=>{const c=Math.cos(t),g=s*Math.sin(t),
  [nx,ny,nz]=n;
  return m2([c,g*ny,-g*ny,c],[g*nz,g*nx,g*nx,-g*nz]);};
// Pauli coefficients of a Hermitian 2x2 H = sum_j c_j sigma_j
//   cx=(H01+H10)/2  cy=Im(H10-H01)/2  cz=(H00-H11)/2
const hComp=(H,j)=>j===0?(H.r[1]+H.r[2])/2
             :j===1?(H.i[2]-H.i[1])/2
             :(H.r[0]-H.r[3])/2;
// rotation axis of SU(2) W = a I + i b.sigma
//   bx=(Im01+Im10)/2  by=(Re01-Re10)/2  bz=(Im00-Im11)/2
const bComp=(W,j)=>j===0?(W.i[1]+W.i[2])/2
             :j===1?(W.r[1]-W.r[2])/2
             :(W.i[0]-W.i[3])/2;

// ---------- Bloch symbol ----------
// L-block unitary product (substep 0 applied first => leftmost = last)
const WL=(k)=>{let W=I2();
  for(let i=AX.length-1;i>=0;i--){const a=AX[i];
    const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
    W=smul(nexp(NS[a],th,-1),W);}
  return W;};
const WR=(k)=>{let W=I2();
  for(let i=AX.length-1;i>=0;i--){const a=AX[i];
    const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
    W=smul(nexp(NS[a],th,+1),W);}
  return W;};
const cosA=W=>(W.r[0]+W.r[3])/2;          // SU(2): tr/2 = cos alpha

// full 4x4 complex W with mass coin — flat {r:[16],i:[16]}
const W4=(k,mu)=>{const L=WL(k),R=WR(k);
  const c=Math.cos(mu),s=Math.sin(mu);
  const r=new Float64Array(16),i=new Float64Array(16);
  // W = S * M:  M = [[cI, -is I],[-is I, cI]] -> blocks of W:
  //   W_LL = c S_L,  W_LR = -is S_L,  W_RL = -is S_R,  W_RR = c S_R
  for(let x=0;x<2;x++)for(let y=0;y<2;y++){
    r[x*4+y]=c*L.r[x*2+y];i[x*4+y]=c*L.i[x*2+y];
    r[x*4+2+y]=s*L.i[x*2+y];i[x*4+2+y]=-s*L.r[x*2+y];
    r[8+x*4+y]=s*R.i[x*2+y];i[8+x*4+y]=-s*R.r[x*2+y];
    r[8+x*4+2+y]=c*R.r[x*2+y];i[8+x*4+2+y]=c*R.i[x*2+y];}
  return{r,i};};
// quasienergies of unitary W4 via eig of (W+Wd)/2 (real-8 symmetric)
const omegas=W=>{const A=Array.from({length:8},()=>new Float64Array(8));
  for(let x=0;x<4;x++)for(let y=0;y<4;y++){
    const hre=(W.r[x*4+y]+W.r[y*4+x])/2, him=(W.i[x*4+y]-W.i[y*4+x])/2;
    A[x][y]=hre;A[x][y+4]=-him;A[x+4][y]=him;A[x+4][y+4]=hre;}
  return eigVec(A).values.map(v=>Math.acos(Math.max(-1,Math.min(1,v))));};

// ---------- census: BZ nodes (shared by cells A and B) ----------
const findNodes=()=>{
  const M=+arg('mesh',81);
  const gap=Array.from({length:M},()=>Array.from({length:M},()=>new Float64Array(M)));
  for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let z=0;z<M;z++){
    const k=[-PI+2*PI*x/M,-PI+2*PI*y/M,-PI+2*PI*z/M];
    gap[x][y][z]=1-Math.abs(cosA(WL(k)));}
  // local minima: gap < all 6 toroidal neighbors and gap < tol
  const tol=+arg('tol',0.02),seeds=[];
  for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let z=0;z<M;z++){
    const g=gap[x][y][z];if(g>tol)continue;let min=true;
    for(let d=0;d<3&&min;d++)for(const s of [-1,1]){
      const x2=(x+(d===0?s:0)+M)%M,y2=(y+(d===1?s:0)+M)%M,z2=(z+(d===2?s:0)+M)%M;
      if(gap[x2][y2][z2]<g){min=false;}}
    if(min)seeds.push([-PI+2*PI*x/M,-PI+2*PI*y/M,-PI+2*PI*z/M]);}
  // refine each minimum by coordinate descent; keep true nodes only
  const g=k=>1-Math.abs(cosA(WL(k)));
  const clusters=[];let nearMiss=Infinity;
  for(const seed of seeds){
    const k=seed.slice();let st=2*PI/M;
    for(let it=0;it<400;it++){let moved=false;
      for(let d=0;d<3;d++)for(const s of [-1,1]){
        const k2=k.slice();k2[d]+=s*st;
        if(g(k2)<g(k)){k[d]=k2[d];moved=true;}}
      if(!moved)st/=2;if(st<1e-13)break;}
    if(g(k)<1e-10)clusters.push(k);
    else{nearMiss=Math.min(nearMiss,g(k));}}
  // dedupe modulo the reciprocal lattice: spectrum is BCC-periodic
  // (W(k+G)=W(k) for G = pi*(a,b,c), a,b,c all-even or all-odd; the
  // primitive BZ has volume 4pi^3, so the cube holds 2 BZs).  Also
  // every node comes in a 4-fold orbit under (pi,0,0)-type shifts:
  // theta_a -> theta_a+pi on 4 of 6 axes -> W -> (-1)^4 W = W.
  // Equivalent iff all three residues of dk/pi mod 2 are equal
  // (all ~0 or all ~1).
  const recipEq=(a,b)=>{const r=[];
    for(let d=0;d<3;d++){let t=((a[d]-b[d])/PI)%2;t=((t%2)+2)%2;r.push(t);}
    const eq=r.every(t=>t<1e-4||t>2-1e-4)||r.every(t=>Math.abs(t-1)<1e-4);
    return eq;};
  const kept=[];
  for(const k of clusters){
    if(kept.every(o=>!recipEq(k,o)))kept.push(k);}
  return{kept,nseeds:seeds.length,nfound:clusters.length,nearMiss};};

if(CELLS.includes('A')){
  console.log(`=== A BZ census (mu=0, sub=${AX.length}): quasienergy nodes ===`);
  const{kept,nseeds,nfound,nearMiss}=findNodes();
  console.log(`   ${nseeds} mesh minima -> ${nfound} exact nodes -> ${kept.length} distinct mod reciprocal lattice (deepest non-node gap ${nearMiss.toExponential(2)})`);
  for(const k of kept){
    const ca=cosA(WL(k));
    console.log(`   k*=(${k.map(v=>(v/PI).toFixed(4)).join(',')})pi  tr/2=${ca.toFixed(8)}  omega=${ca>0?'0':'pi'}`);
  }
}

// ---------- B. chirality cert ----------
if(CELLS.includes('B')){
  console.log('\n=== B Nielsen-Ninomiya: signed chirality per node ===');
  const{kept}=findNodes();
  const dl=1e-3;let sum=0,zero=0,plus=0,minus=0;
  for(const k of kept){
    const s=Math.sign(cosA(WL(k)));
    const V=[];
    for(let i=0;i<3;i++){
      const kp=k.slice(),km=k.slice();kp[i]+=dl;km[i]-=dl;
      // v_i.sigma ~= i*s*(W(k+dl)-W(k-dl))/(2dl)
      const Wp=WL(kp),Wm=WL(km),Hi={r:[0,0,0,0],i:[0,0,0,0]};
      for(let t=0;t<4;t++){Hi.i[t]=s*(Wp.r[t]-Wm.r[t])/(2*dl);
        Hi.r[t]=-s*(Wp.i[t]-Wm.i[t])/(2*dl);}
      V.push([hComp(Hi,0),hComp(Hi,1),hComp(Hi,2)]);
    }
    const det=V[0][0]*(V[1][1]*V[2][2]-V[1][2]*V[2][1])
             -V[0][1]*(V[1][0]*V[2][2]-V[1][2]*V[2][0])
             +V[0][2]*(V[1][0]*V[2][1]-V[1][1]*V[2][0]);
    const chi=Math.sign(det);sum+=chi;
    if(chi===0)zero++;else if(chi>0)plus++;else minus++;
    console.log(`   k*=(${k.map(v=>(v/PI).toFixed(4)).join(',')})pi  omega=${s>0?0:'pi'}  det(v)=${det.toExponential(3)}  chi=${chi>0?'+1':chi<0?'-1':'0'}`);
  }
  console.log(`   ${kept.length} nodes: ${plus} chi=+1, ${minus} chi=-1, ${zero} degenerate — total chirality = ${sum}   ${sum===0?'PASS — Nielsen-Ninomiya satisfied':'FAIL'}`);
}

// ---------- C. dispersion + isotropy ----------
if(CELLS.includes('C')){
  console.log('\n=== C dispersion vs Dirac law  omega=sqrt(8k^2+mu^2) ===');
  for(const mu of [0.1,0.3]){
    console.log(`   mu=${mu}`);
    for(const dir of [[1,0,0],[1,1,0],[1,1,1]]){
      const nd=Math.hypot(...dir),n=dir.map(v=>v/nd);
      for(const kmag of [0.05,0.15,0.30]){
        const k=n.map(v=>v*kmag);
        const raw=omegas(W4(k,mu)).filter(w=>w>1e-6&&w<PI-1e-6).sort((a,b)=>a-b);
        const om=[];for(const o of raw)if(!om.some(p=>Math.abs(p-o)<1e-7))om.push(o);
        const wdir=Math.sqrt(8*kmag*kmag+mu*mu);
        console.log(`     k=${kmag.toFixed(2)}*(${n.map(v=>v.toFixed(2)).join(',')})  omega_lo=${om[0].toFixed(5)} omega_hi=${om[1]?.toFixed(5)}  dirac=${wdir.toFixed(5)}`);
      }
    }
  }
}

// ---------- D. real-space walk ----------
const D=+arg('D',32);
const idx=(x,y,z)=>(((z%D+D)%D)*D+((y%D+D)%D))*D+((x%D+D)%D);
const sites=[];const siteIdx=new Map();
for(let z=0;z<D;z++)for(let y=0;y<D;y++)for(let x=0;x<D;x++)
  if(((x+y+z)&1)===0){siteIdx.set(x+','+y+','+z,sites.length);sites.push([x,y,z]);}
const N=sites.length;
const mkpsi=()=>new Float64Array(N*8);   // [L0r L0i L1r L1i R0r R0i R1r R1i]
const PAXIS=NS.map(n=>{const[nx,ny,nz]=n;   // P+ = (I+n.s)/2
  return{pr:[(1+nz)/2,nx/2,nx/2,(1-nz)/2],pi:[0,-ny/2,ny/2,0]};});
// per-axis conditional shift — out-of-place
function substep(psi,a){
  const out=new Float64Array(N*8),P=PAXIS[a],e=EAX[a];
  const at=(x,y,z)=>siteIdx.get(((x%D)+D)%D+','+((y%D)+D)%D+','+((z%D)+D)%D);
  // P (flat re[4] im[4]) times complex 2-vector b[4]=[r0,i0,r1,i1]
  const pmul=(P,b)=>{const[b0r,b0i,b1r,b1i]=b;return[
    P.pr[0]*b0r-P.pi[0]*b0i+P.pr[1]*b1r-P.pi[1]*b1i,
    P.pr[0]*b0i+P.pi[0]*b0r+P.pr[1]*b1i+P.pi[1]*b1r,
    P.pr[2]*b0r-P.pi[2]*b0i+P.pr[3]*b1r-P.pi[3]*b1i,
    P.pr[2]*b0i+P.pi[2]*b0r+P.pr[3]*b1i+P.pi[3]*b1r];};
  const Pm={pr:[1-P.pr[0],-P.pr[1],-P.pr[2],1-P.pr[3]],
            pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};   // P- = I - P+
  for(let s=0;s<N;s++){const[x,y,z]=sites[s];
    const mi=at(x-e[0],y-e[1],z-e[2]),pi=at(x+e[0],y+e[1],z+e[2]);
    if(mi===undefined||pi===undefined)continue;
    // L: P+ from x-e, P- from x+e
    const a1=pmul(P,psi.slice(mi*8,mi*8+4));
    const b1=pmul(Pm,psi.slice(pi*8,pi*8+4));
    for(let t=0;t<4;t++)out[s*8+t]=a1[t]+b1[t];
    // R: P+ from x+e, P- from x-e
    const a2=pmul(P,psi.slice(pi*8+4,pi*8+8));
    const b2=pmul(Pm,psi.slice(mi*8+4,mi*8+8));
    for(let t=0;t<4;t++)out[s*8+4+t]=a2[t]+b2[t];}
  return out;}
function coin(psi,mu){const c=Math.cos(mu),s=Math.sin(mu),out=psi.slice();
  for(let x=0;x<N;x++){const b=x*8;
    for(let t=0;t<4;t+=2){const lr=psi[b+t],li=psi[b+t+1],rr=psi[b+4+t],ri=psi[b+4+t+1];
      out[b+t]=c*lr+s*ri;out[b+t+1]=c*li-s*rr;
      out[b+4+t]=c*rr+s*li;out[b+4+t+1]=c*ri-s*lr;}}
  return out;}
// substeps applied in reverse AX order so the real-space operator
// matches W = S_{AX[0]}...S_{AX[last]} * M
const step=(psi,mu)=>{let p=coin(psi,mu);for(let i=AX.length-1;i>=0;i--)p=substep(p,AX[i]);return p;};
const measure=psi=>{let n=0,nL=0,cx=[0,0,0];
  for(let s=0;s<N;s++){const[x,y,z]=sites[s];let p=0;
    for(let t=0;t<8;t++)p+=psi[s*8+t]**2;n+=p;
    nL+=psi[s*8]**2+psi[s*8+1]**2+psi[s*8+2]**2+psi[s*8+3]**2;
    for(let d=0;d<3;d++){let c=[x,y,z][d]-D/2;if(c>D/2)c-=D;if(c<-D/2)c+=D;cx[d]+=p*c;}}
  return{n,nL,cx:cx.map(v=>v/n)};};

if(CELLS.includes('D')){
  console.log('\n=== D real-space checks (D='+D+') ===');
  // --- cone front: delta-seeded packet, outermost front radius vs time ---
  // robust to band mixing: the front travels at max|v_g| = cone speed 2sqrt2
  for(const mu of [0.10,0.30]){
    const psi=mkpsi();
    const s0=siteIdx.get((D/2)+','+(D/2)+','+(D/2));
    psi[s0*8]=1;
    const T=+arg('T',6);
    for(let t=0;t<T;t++){const p=step(psi,mu);psi.set(p);}
    const rs=[];let pn=0;
    for(let s=0;s<N;s++){const[x,y,z]=sites[s];let p=0;
      for(let t=0;t<8;t++)p+=psi[s*8+t]**2;pn+=p;
      rs.push([p,Math.hypot(x-D/2,y-D/2,z-D/2)]);}
    rs.sort((a,b)=>a[1]-b[1]);
    let acc=0,r90=0;
    for(const[p,r]of rs){acc+=p;if(acc>=0.9*pn){r90=r;break;}}
    console.log(`   mu=${mu}: 90%-norm radius after ${T} ticks = ${r90.toFixed(2)}  front speed = ${(r90/T).toFixed(4)}  (cone 2sqrt2=${(2*Math.SQRT2).toFixed(4)})  norm=${pn.toFixed(4)}`);
  }
  // --- k=0 clock ---
  {
    const psi=mkpsi();for(let s=0;s<N;s++)psi[s*8]=1;
    const mu=0.3,T=300,ser=[];
    for(let t=0;t<T;t++){ser.push(measure(psi).nL/N);const p=step(psi,mu);psi.set(p);}
    const mean=ser.reduce((a,b)=>a+b)/T;for(let t=0;t<T;t++)ser[t]-=mean;
    const pk=[];
    for(let kk=1;kk<T/2;kk++){let re=0,im=0;
      for(let t=0;t<T;t++){const wnd=0.5-0.5*Math.cos(2*PI*t/T);
        re+=ser[t]*wnd*Math.cos(2*PI*kk*t/T);im-=ser[t]*wnd*Math.sin(2*PI*kk*t/T);}
      pk.push([re*re+im*im,kk]);}
    pk.sort((a,b)=>b[0]-a[0]);
    console.log(`   k=0 clock: FFT peak w=${(2*PI*pk[0][1]/T).toFixed(4)} (2mu=${(2*mu).toFixed(4)})`);
  }
  // --- helicity locking (k-space, no packet needed) ---
  console.log('   helicity axes b_hat.k_hat (L block / R block), mu=0:');
  for(const dir of [[1,0,0],[1,1,0],[1,1,1]]){
    const nd=Math.hypot(...dir),k=dir.map(v=>v*0.15/nd);
    const bl=[0,0,0],br=[0,0,0],Wl=WL(k),Wr=WR(k);
    // SU(2): W = a I + i b.sigma -> b via bComp
    for(let j=0;j<3;j++){bl[j]=bComp(Wl,j);br[j]=bComp(Wr,j);}
    const nb=Math.hypot(...bl),nb2=Math.hypot(...br);
    const dotL=bl.reduce((s,b,j)=>s+b*(k[j]/(0.15)),0)/nb;
    const dotR=br.reduce((s,b,j)=>s+b*(k[j]/(0.15)),0)/nb2;
    console.log(`     k_dir=(${dir.join(',')})  b_hat_L.k_hat=${dotL.toFixed(4)}  b_hat_R.k_hat=${dotR.toFixed(4)}`);
  }
}
