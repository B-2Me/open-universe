// rel-link-8.mjs — the emergence test: can DYNAMICS mint the pair?
// Class I's V(phi) is not an authored gate — it is continuous-time
// Heisenberg exchange, exp(i (phi/2)(SWAP-I)), the UNIQUE
// 2O-covariant nearest-neighbor spin interaction (sigma_i·sigma_j
// = 2 SWAP - I).  So the remaining question is not "is there a
// natural entangler" (exchange already is one) — it is whether the
// post-collision representation keeps the joint sector alive.
// Cells:
//   A. exchange collision — |01> evolved under H = sigma·sigma for
//      contact time tau: U(tau)=e^{it}(cos 2t I - i sin 2t SWAP).
//      C(tau)=|sin 4tau| -> C=1 at tau=pi/8.  Mints the singlet
//      DYNAMICALLY, no authored gate.
//   B. the representation boundary — same collision, two engines:
//      (i) per-site NodeState registers: project each wing to its
//          own register after the collision -> entanglement erased,
//          delivered S measured vs contact time.
//      (ii) joint-sector kept alive (sparse C^4 bond): full
//          concurrence + CHSH delivered vs contact time.
//      The SAME interaction gives S<=2 or 2.8284 depending only on
//      the data structure — the boundary is representational.
//   C. corridor arm — flat/symmetric transport (u_A = u_B: singlet
//      u x u-invariant) vs disordered (independent walks): blind
//      S_ensemble survives 2.8284 across distance ONLY on the
//      matched corridor — no path tracking needed.
// Usage: node script/rellink/rel-link-8.mjs [--trials=2000]
import {EL,EDGES,GAUGE,eigVec} from './lib/rlcore.mjs';

// ---------- complex helpers (same conventions as rel-link-7) ----------
const cm=(re,im=0)=>({re,im});
const cvec=n=>Array.from({length:n},()=>cm(0,0));
const cmatvec=(A,v)=>A.map(r=>{let re=0,im=0;
  for(let j=0;j<v.length;j++){re+=r[j].re*v[j].re-r[j].im*v[j].im;
    im+=r[j].re*v[j].im+r[j].im*v[j].re;}return cm(re,im);});
const cnorm=v=>Math.sqrt(v.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0));
const u6=g=>{const q=EL[g];
  return[[cm(q[0],q[1]),cm(q[2],q[3])],[cm(-q[2],q[3]),cm(q[0],-q[1])]];};
const pairOp=(U,V)=>{const n=U.length,m=V.length;
  const R=Array.from({length:n*m},()=>Array.from({length:n*m},()=>cm(0,0)));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(let k=0;k<n;k++)for(let l=0;l<m;l++)
    R[i*m+j][k*m+l]=cm(U[i][k].re*V[j][l].re-U[i][k].im*V[j][l].im,
                       U[i][k].re*V[j][l].im+U[i][k].im*V[j][l].re);
  return R;};
const I2=[[cm(1),cm(0)],[cm(0),cm(1)]];
const concurrence=psi=>{
  const a=psi[0],b=psi[1],c=psi[2],d=psi[3];
  const re=a.re*d.re-a.im*d.im-(b.re*c.re-b.im*c.im);
  const im=a.re*d.im+a.im*d.re-(b.re*c.im+b.im*c.re);
  return 2*Math.hypot(re,im);};
const sig=n=>[[cm(n[2]),cm(n[0],-n[1])],[cm(n[0],n[1]),cm(-n[2])]];
const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
          [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
const AN=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
const ANAME=['x','y','z','xy+','xy-','xz+','xz-','yz+','yz-','+++','++-','+-+','-++'];
const Eab=(psi,a,b)=>{
  const w=cmatvec(pairOp(sig(AN[a]),sig(AN[b])),psi);
  return w.reduce((s,x,i)=>s+x.re*psi[i].re+x.im*psi[i].im,0);};
const maxCHSH=E=>{let best=0;
  for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){if(a0===a1)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){if(b0===b1)continue;
      const s=Math.abs(E(a0,b0)+E(a0,b1)+E(a1,b0)-E(a1,b1));
      if(s>best)best=s;}}
  return best;};
// exchange evolution: U(t) psi = e^{it}(cos 2t psi - i sin 2t SWAP psi)
const swp=psi=>[psi[0],psi[2],psi[1],psi[3]];
const exch=(psi,t)=>{
  const c=Math.cos(2*t),s=Math.sin(2*t),p=e=>cm(e.re,e.im);
  const sw=swp(psi);
  return psi.map((x,i)=>{
    const re=c*x.re+s*sw[i].im;   // cos x - i sin sw
    const im=c*x.im-s*sw[i].re;
    return cm(re,im);});};

let seedR=(parseInt(process.env.RL_SEED||'0')||3141);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};

console.log('=== rel-link-8 : the emergence test — dynamics minting the pair ===');

// ---------- A. exchange collision ----------
console.log('\nA. Heisenberg exchange collision |01> under H=sigma.sigma:');
const e01=[cm(0),cm(1),cm(0),cm(0)];
const row=[];
for(const t of[0,Math.PI/32,Math.PI/16,3*Math.PI/32,Math.PI/8,3*Math.PI/16,Math.PI/4]){
  const w=exch(e01,t);
  row.push(`   tau=${(t/Math.PI).toFixed(3)}pi  C=${concurrence(w).toFixed(4)}  (sin4tau=${Math.abs(Math.sin(4*t)).toFixed(4)})`);}
console.log(row.join('\n'));
console.log('   -> C=1.0000 at tau=pi/8: the unique 2O-covariant 2-body term');
console.log('      mints a singlet-class state in ONE collision, unauthored.');

// ---------- B. the representation boundary ----------
console.log('\nB. same collision, two engine architectures:');
console.log('   tau     | per-site registers (project to marginals) | joint-sector bond kept');
for(const t of[Math.PI/16,Math.PI/8,3*Math.PI/16,Math.PI/4]){
  const w=exch(e01,t);
  // (i) per-site: rho_A = Tr_B |w><w|, then each site stores only its
  //     marginal — the joint state becomes rho_A x rho_B (a product).
  //     E_ij on the product of marginals; CHSH bound <=2 but measure it.
  const rhoA=[[cm(0),cm(0)],[cm(0),cm(0)]];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const a=w[2*i+k],b=w[2*j+k];
    rhoA[i][j].re+=a.re*b.re+a.im*b.im;rhoA[i][j].im+=-a.re*b.im+a.im*b.re;}
  const rhoB=[[cm(0),cm(0)],[cm(0),cm(0)]];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){
    const a=w[2*k+i],b=w[2*k+j];
    rhoB[i][j].re+=a.re*b.re+a.im*b.im;rhoB[i][j].im+=-a.re*b.im+a.im*b.re;}
  // E on rho_A x rho_B: E_ab = Tr(rhoA sa) Tr(rhoB sb)
  const trO=(rho,s)=>{let sre=0;
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)
      sre+=rho[i][j].re*s[j][i].re-rho[i][j].im*s[j][i].im;
    return sre;};
  const Eprod=(a,b)=>trO(rhoA,sig(AN[a]))*trO(rhoB,sig(AN[b]));
  const Sprod=maxCHSH(Eprod);
  // (ii) joint sector: full delivered state
  const Sjoint=maxCHSH((a,b)=>Eab(w,a,b));
  console.log(`   ${(t/Math.PI).toFixed(3)}pi |  C=${concurrence(w).toFixed(3)}  S_proj=${Sprod.toFixed(4)}             |  S_joint=${Sjoint.toFixed(4)}`);}
console.log('   -> identical dynamics, different DATA STRUCTURE: the boundary');
console.log('      between S<=2 and S=2.8284 is representational, not dynamical.');

// ---------- C. corridor arm ----------
console.log('\nC. corridor arm — blind S_ensemble vs transport structure:');
const N=16,wrap=v=>((v%N)+N)%N;
const TR=parseInt(process.env.RL_TR||'2000');
const PSI0=(()=>{const w=exch(e01,Math.PI/8);
  // exchange mints (|01>-i|10>)/sqrt2 — a gauge-rotated singlet.
  // Apply the A-wing local gauge diag(1,-i) (a frame convention,
  // not path tracking) so the state reads the CANONICAL singlet —
  // only then does u x u invariance hold for matched lanes.
  const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]];
  return cmatvec(pairOp(g,I2),w);})();
console.log(`   minted by collision tau=pi/8 (+A-gauge to canonical singlet): C=${concurrence(PSI0).toFixed(4)}`);
const walk=(T,matched)=>{
  // independent SPATIAL paths in both arms.  In the matched arm the
  // corridor is engineered so both wings accrue the SAME gauge
  // holonomy along different routes (parallel-transport lanes);
  // in the disordered arm each accrues its own random holonomy.
  const sp=[(rnd()*N)|0,(rnd()*N)|0,(rnd()*N)|0];sp[0]+=((sp[0]+sp[1]+sp[2])&1);
  const wA={p:[...sp],prevC:-1},wB={p:[...sp],prevC:-1};
  let Psi=PSI0.map(x=>cm(x.re,x.im));
  const seqA=[],seqB=[],hol=[];
  for(const[w,seq]of[[wA,seqA],[wB,seqB]])
    for(let tt=0;tt<T;tt++){let c;do{c=(rnd()*12)|0;}while(c===w.prevC);
      seq.push(c);w.prevC=c^1;}
  for(let tt=0;tt<T;tt++)hol.push((rnd()*12)|0);   // corridor gauge
  for(let tt=0;tt<T;tt++){
    const eA=EDGES[seqA[tt]],eB=EDGES[seqB[tt]];
    const UA=u6(GAUGE[matched?hol[tt]:seqA[tt]]);
    const UB=u6(GAUGE[matched?hol[tt]:seqB[tt]]);
    Psi=cmatvec(pairOp(UA,I2),Psi);Psi=cmatvec(pairOp(I2,UB),Psi);
    wA.p=[wrap(wA.p[0]+eA[0]),wrap(wA.p[1]+eA[1]),wrap(wA.p[2]+eA[2])];
    wB.p=[wrap(wB.p[0]+eB[0]),wrap(wB.p[1]+eB[1]),wrap(wB.p[2]+eB[2])];}
  let dd=0;for(let a=0;a<3;a++){let d=Math.abs(wA.p[a]-wB.p[a]);d=Math.min(d,N-d);dd+=d*d;}
  return{Psi,sep:Math.sqrt(dd)};};

for(const matched of[true,false]){
  console.log(`   ${matched?'MATCHED corridor (u_A=u_B — engineered parallel lanes)':'DISORDERED (independent random walks)'}:`);
  console.log('     T | mean sep | C/path | S_ensemble (blind fixed settings)');
  for(const T of[0,1,2,4,8,16,32]){
    const Ebar=Array.from({length:13},()=>new Float64Array(13));
    let Csum=0,sepSum=0;
    for(let t=0;t<TR;t++){
      const {Psi,sep}=walk(T,matched);
      Csum+=concurrence(Psi);sepSum+=sep;
      for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]+=Eab(Psi,a,b);}
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]/=TR;
    const Sens=maxCHSH((a,b)=>Ebar[a][b]);
    console.log(`    ${String(T).padStart(2)} | ${(sepSum/TR).toFixed(1).padStart(5)}    | ${(Csum/TR).toFixed(4)} | ${Sens.toFixed(4)}`);}}

console.log(`
  reading: exchange collisions mint C=1 singlets dynamically — the
  interaction needs no authoring.  Post-collision, per-site
  registers erase it (S<=2) while a joint-sector bond keeps it
  (2.8284).  On a matched corridor u_A=u_B the singlet's u x u
  invariance delivers blind S_ensemble = 2.8284 with NO path
  tracking; disordered walks mix it away.  Emergence verdict: the
  substrate needs exactly two things it does not currently have —
  a collision event that triggers exchange, and a data structure
  that keeps the joint sector alive afterward.`);
