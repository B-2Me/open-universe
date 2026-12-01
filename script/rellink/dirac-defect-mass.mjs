// dirac-defect-mass.mjs — emergent mass from sparse binary Z2 defects.
//
// dirac-fcc.mjs at mu=0 (massless 3D FCC Weyl walk, zero continuous
// parameters) with the uniform coin exp(-i mu tau_x) replaced by
// sparse, binary, parameter-free defects at density rho_d.
//
// DEFECT TYPES (the -iTx vs bare-Tx control is built in):
//   -iTx:  L' = -i R, R' = -i L   (det=+1 in SU(2), mu=pi/2 limit of
//          the mass coin — the physical binary defect)
//   Tx:    L' = R, R' = L         (det=-1; its symmetric eigenstate
//          pins an omega=0 mode — predicted NO gap: control arm)
//
// Cells:
//   A. periodic supercell Bloch — one defect per L^3 supercell
//      (rho = 1/4 at L=2, 1/32 at L=4), exact eigenphase gap across
//      the folded BZ at BOTH quasienergy edges (omega->0 AND pi —
//      the clean walk has 112 nodes at both sectors, so a real gap
//      must open everywhere, not just at k=0)
//   B. disordered bath clock — random site defects at rho_d, k=0
//      uniform-L seed, FFT of n_L(t)/n: coherent 2m_eff peak vs
//      dephased washout
//   C. ballistic mass vs Anderson diffusion — shell/core transport
//      profile of a wavepacket through the bath vs uniform-coin
//      reference at mu = m_eff (pre-wrap window on a D=64 torus —
//      the front runs ~4.5 sites/tick so sigma saturates fast)
//   D. link-resident Z2 gauge field — the bravais vison sign field:
//      amplitude x -1 crossing a defected link. A *chirality* flip
//      on a single link is provably non-unitary in the vertex
//      formulation (P/Pm completeness fails: M+' M- = iTx != I) —
//      measured: norm explodes x1.1/tick. The scalar sign commutes
//      through projectors so it IS unitary — but it cannot mix
//      L/R, so a flat n_L(t) is the predicted (negative) control.
//
// Usage: node script/rellink/dirac-defect-mass.mjs [--cell=ABCD]
//        [--D=32] [--L=4] [--kmesh=3] [--T=200]
import {eigVec} from './lib/rlcore.mjs';

const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');
const PI=Math.PI;
const EAX=[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const NS=EAX.map(e=>e.map(v=>v/Math.SQRT2));
const AX=[0,1,2,3,4,5];
// deterministic RNG (mulberry32)
const mkRng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);
  t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

// ---------- complex 2x2 helpers (from dirac-fcc.mjs) ----------
const m2=(r,i)=>({r,i});
const I2=()=>m2([1,0,0,1],[0,0,0,0]);
const smul=(a,b)=>{const r=[0,0,0,0],i=[0,0,0,0];
  for(let x=0;x<2;x++)for(let y=0;y<2;y++){let re=0,im=0;
    for(let z=0;z<2;z++){re+=a.r[x*2+z]*b.r[z*2+y]-a.i[x*2+z]*b.i[z*2+y];
      im+=a.r[x*2+z]*b.i[z*2+y]+a.i[x*2+z]*b.r[z*2+y];}
    r[x*2+y]=re;i[x*2+y]=im;}return m2(r,i);};
const nexp=(n,t,s)=>{const c=Math.cos(t),g=s*Math.sin(t),[nx,ny,nz]=n;
  return m2([c,g*ny,-g*ny,c],[g*nz,g*nx,g*nx,-g*nz]);};
const WL=(k)=>{let W=I2();
  for(let i=AX.length-1;i>=0;i--){const a=AX[i];
    const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
    W=smul(nexp(NS[a],th,-1),W);}
  return W;};
// quasienergies of a complex 4N-dim unitary W {r,i} via the
// Hermitian part (W+Wd)/2 embedded in real-8N symmetric
const omegasBig=(W,dim)=>{const A=Array.from({length:2*dim},()=>new Float64Array(2*dim));
  for(let x=0;x<dim;x++)for(let y=0;y<dim;y++){
    const hre=(W.r[x*dim+y]+W.r[y*dim+x])/2, him=(W.i[x*dim+y]-W.i[y*dim+x])/2;
    A[x][y]=hre;A[x][y+dim]=-him;A[x+dim][y]=him;A[x+dim][y+dim]=hre;}
  return eigVec(A).values.map(v=>Math.acos(Math.max(-1,Math.min(1,v))));};
// projectors P± per axis
const PAXIS=NS.map(n=>{const[nx,ny,nz]=n;
  return{pr:[(1+nz)/2,nx/2,nx/2,(1-nz)/2],pi:[0,-ny/2,ny/2,0]};});
const pmul=(P,b)=>{const[b0r,b0i,b1r,b1i]=b;return[
  P.pr[0]*b0r-P.pi[0]*b0i+P.pr[1]*b1r-P.pi[1]*b1i,
  P.pr[0]*b0i+P.pi[0]*b0r+P.pr[1]*b1i+P.pi[1]*b1r,
  P.pr[2]*b0r-P.pi[2]*b0i+P.pr[3]*b1r-P.pi[3]*b1i,
  P.pr[2]*b0i+P.pi[2]*b0r+P.pr[3]*b1i+P.pi[3]*b1r];};

// ---------- real-space grid factory (even sublattice, torus) ----------
const D=+arg('D',32);
const mkGrid=(Dg)=>{
  const sites=[];const siteIdx=new Map();
  for(let z=0;z<Dg;z++)for(let y=0;y<Dg;y++)for(let x=0;x<Dg;x++)
    if(((x+y+z)&1)===0){siteIdx.set(x+','+y+','+z,sites.length);sites.push([x,y,z]);}
  const N=sites.length;
  const mkpsi=()=>new Float64Array(N*8); // [L0r L0i L1r L1i | R0r R0i R1r R1i]
  const at=(x,y,z)=>siteIdx.get(((x%Dg)+Dg)%Dg+','+((y%Dg)+Dg)%Dg+','+((z%Dg)+Dg)%Dg);

  // defect coins: siteDef[s] = 0 none | 1 = -iTx | 2 = bare Tx
  const coinD=(psi,siteDef)=>{
    const out=psi.slice();
    if(!siteDef)return out;
    for(let s=0;s<N;s++){const t=siteDef[s];if(!t)continue;const b=s*8;
      for(let c=0;c<4;c+=2){
        const lr=psi[b+c],li=psi[b+c+1],rr=psi[b+4+c],ri=psi[b+4+c+1];
        if(t===1){out[b+c]=ri;out[b+c+1]=-rr;out[b+4+c]=li;out[b+4+c+1]=-lr;}
        else{out[b+c]=rr;out[b+c+1]=ri;out[b+4+c]=lr;out[b+4+c+1]=li;}}}
    return out;};

  // substep with optional Z2 link gauge: linkDef[s*6+a]=1 multiplies
  // by -1 any amplitude crossing undirected link {s, s+e_a}. Scalar
  // sign commutes through the projectors -> substep stays unitary.
  const substepD=(psi,a,linkDef)=>{
    const out=new Float64Array(N*8),P=PAXIS[a],e=EAX[a];
    const Pm={pr:[1-P.pr[0],-P.pr[1],-P.pr[2],1-P.pr[3]],
              pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};
    const add=(s,chir,c,neg)=>{
      const off=s*8+chir*4,sgn=neg?-1:1;
      for(let t=0;t<4;t+=2){out[off+t]+=sgn*c[t];out[off+t+1]+=sgn*c[t+1];}};
    for(let s=0;s<N;s++){const[x,y,z]=sites[s];
      const mi=at(x-e[0],y-e[1],z-e[2]),pi=at(x+e[0],y+e[1],z+e[2]);
      if(mi===undefined||pi===undefined)continue;
      const dm=linkDef?linkDef[mi*6+a]:0, ds=linkDef?linkDef[s*6+a]:0;
      add(s,0,pmul(P,psi.slice(mi*8,mi*8+4)),dm);      // L P+ from mi (+e_a)
      add(s,0,pmul(Pm,psi.slice(pi*8,pi*8+4)),ds);     // L P- from pi (-e_a)
      add(s,1,pmul(P,psi.slice(pi*8+4,pi*8+8)),ds);    // R P+ from pi (-e_a)
      add(s,1,pmul(Pm,psi.slice(mi*8+4,mi*8+8)),dm);}  // R P- from mi (+e_a)
    return out;};
  const stepD=(psi,siteDef,linkDef)=>{
    let p=coinD(psi,siteDef);
    for(let i=AX.length-1;i>=0;i--)p=substepD(p,AX[i],linkDef);
    return p;};
  // uniform-coin reference step (clean comparison for Cell C)
  const coin=(psi,mu)=>{const c=Math.cos(mu),s=Math.sin(mu),out=psi.slice();
    for(let x=0;x<N;x++){const b=x*8;
      for(let t=0;t<4;t+=2){const lr=psi[b+t],li=psi[b+t+1],rr=psi[b+4+t],ri=psi[b+4+t+1];
        out[b+t]=c*lr+s*ri;out[b+t+1]=c*li-s*rr;
        out[b+4+t]=c*rr+s*li;out[b+4+t+1]=c*ri-s*lr;}}
    return out;};
  const stepU=(psi,mu)=>{let p=coin(psi,mu);
    for(let i=AX.length-1;i>=0;i--)p=substepD(p,AX[i],null);return p;};
  const measure=psi=>{let n=0,nL=0,cx=[0,0,0],r2=0;
    for(let s=0;s<N;s++){const[x,y,z]=sites[s];let p=0;
      for(let t=0;t<8;t++)p+=psi[s*8+t]**2;n+=p;
      nL+=psi[s*8]**2+psi[s*8+1]**2+psi[s*8+2]**2+psi[s*8+3]**2;
      for(let d=0;d<3;d++){let c=[x,y,z][d]-Dg/2;if(c>Dg/2)c-=Dg;if(c<-Dg/2)c+=Dg;cx[d]+=p*c;}
      r2+=p*(x-Dg/2)**2;}
    return{n,nL,cx:cx.map(v=>v/n),r2:r2/n};};
  return{Dg,sites,N,at,mkpsi,coinD,substepD,stepD,coin,stepU,measure};};
const G=mkGrid(D);
const{mkpsi,stepD,stepU,measure}=G;
const sites=G.sites,N=G.N;

/* ================= A. periodic supercell Bloch ================= */
if(CELLS.includes('A')){
  console.log('=== A supercell Bloch gap — one defect per L^3 supercell ===');
  // supercell even sites, wrap mod L
  const buildSC=(L,defType)=>{
    const sc=[];const scIdx=new Map();
    for(let z=0;z<L;z++)for(let y=0;y<L;y++)for(let x=0;x<L;x++)
      if(((x+y+z)&1)===0){scIdx.set(x+','+y+','+z,sc.length);sc.push([x,y,z]);}
    const ns=sc.length,dim=4*ns;
    const widx=(x,y,z)=>scIdx.get(((x%L)+L)%L+','+((y%L)+L)%L+','+((z%L)+L)%L);
    // one tick on a 4ns-component state {re,im interleaved? use flat}
    // state layout: Float64Array(8*ns): [L0r L0i L1r L1i R0r R0i R1r R1i] per site
    const tick=(st,k)=>{
      const s2=st.slice();
      // defect coin at site 0
      if(defType){const b=0;
        for(let c=0;c<4;c+=2){
          const lr=s2[b+c],li=s2[b+c+1],rr=s2[b+4+c],ri=s2[b+4+c+1];
          if(defType===1){s2[b+c]=ri;s2[b+c+1]=-rr;s2[b+4+c]=li;s2[b+4+c+1]=-lr;}
          else{s2[b+c]=rr;s2[b+c+1]=ri;s2[b+4+c]=lr;s2[b+4+c+1]=li;}}}
      for(let i=AX.length-1;i>=0;i--){const a=AX[i],e=EAX[a],P=PAXIS[a];
        const Pm={pr:[1-P.pr[0],-P.pr[1],-P.pr[2],1-P.pr[3]],
                  pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};
        const out=new Float64Array(8*ns);
        for(let s=0;s<ns;s++){const[x,y,z]=sc[s];
          const mi=widx(x-e[0],y-e[1],z-e[2]),pi=widx(x+e[0],y+e[1],z+e[2]);
          const[xm,ym,zm]=sc[mi],[xp,yp,zp]=sc[pi];
          // Bloch phases: hop displacement vs wrapped delta
          const dm=[xm+e[0]-x,ym+e[1]-y,zm+e[2]-z];
          const dp=[xp-e[0]-x,yp-e[1]-y,zp-e[2]-z];
          const pm=[Math.cos(k[0]*dm[0]+k[1]*dm[1]+k[2]*dm[2]),
                    Math.sin(k[0]*dm[0]+k[1]*dm[1]+k[2]*dm[2])];
          const pp=[Math.cos(k[0]*dp[0]+k[1]*dp[1]+k[2]*dp[2]),
                    Math.sin(k[0]*dp[0]+k[1]*dp[1]+k[2]*dp[2])];
          const cadd=(st2,ph)=>{
            const q=[st2[0]*ph[0]-st2[1]*ph[1],st2[0]*ph[1]+st2[1]*ph[0],
                     st2[2]*ph[0]-st2[3]*ph[1],st2[2]*ph[1]+st2[3]*ph[0]];
            return q;};
          const a1=cadd(pmul(P,s2.slice(mi*8,mi*8+4)),pm);
          const b1=cadd(pmul(Pm,s2.slice(pi*8,pi*8+4)),pp);
          const a2=cadd(pmul(P,s2.slice(pi*8+4,pi*8+8)),pp);
          const b2=cadd(pmul(Pm,s2.slice(mi*8+4,mi*8+8)),pm);
          for(let t=0;t<4;t++){out[s*8+t]=a1[t]+b1[t];out[s*8+4+t]=a2[t]+b2[t];}}
        s2.set(out);}
      return s2;};
    return{ns,dim,sc,tick};};
  // W_sc column-wise per k (phases depend on k -> rebuild cols each k)
  const gapAt=(sc,k)=>{
    const{ns,dim,tick}=sc;
    const W={r:new Float64Array(dim*dim),i:new Float64Array(dim*dim)};
    for(let j=0;j<dim;j++){
      const st=new Float64Array(8*ns),s0=j>>2,c=j&3;
      st[s0*8+c*2]=1;
      const r=tick(st,k);
      for(let s=0;s<ns;s++)for(let cc=0;cc<4;cc++){
        W.r[(s*4+cc)*dim+j]=r[s*8+cc*2];W.i[(s*4+cc)*dim+j]=r[s*8+cc*2+1];}}
    const om=omegasBig(W,dim).sort((a,b)=>a-b);
    // spectral-edge gap: closest quasienergy to 0 or pi
    let d=Infinity;for(const w of om)d=Math.min(d,w,PI-w);
    return{d,lo:om[0],hi:om[om.length-1]};};
  for(const L of [2,4]){
    const rho=1/(L*L*L/2);
    const km=+arg('kmesh',3);
    for(const dt of [1,2]){
      const sc=buildSC(L,dt);
      let gmin=Infinity,at=null;
      for(let ix=0;ix<km;ix++)for(let iy=0;iy<km;iy++)for(let iz=0;iz<km;iz++){
        const k=[-PI/L+2*PI/L*ix/(km-1),-PI/L+2*PI/L*iy/(km-1),-PI/L+2*PI/L*iz/(km-1)];
        const{d}=gapAt(sc,k);
        if(d<gmin){gmin=d;at=k;}}
      const meff=PI/2*rho;
      console.log(`   L=${L} rho=${rho.toFixed(4)} defect=${dt===1?'-iTx':'Tx '}: `+
        `min edge-gap over ${km}^3 folded-BZ = ${gmin.toFixed(4)} `+
        `(m_eff pred=${meff.toFixed(4)}, ratio=${(gmin/meff).toFixed(2)}) `+
        `at k=(${at.map(v=>(v/PI).toFixed(3)).join(',')})pi`);
    }
    if(arg('diag',0)){
      // wiring check: do the Gamma-point eigenphases differ with/without the defect?
      for(const dt of [0,1,2]){
        const sc0=buildSC(L,dt);
        // rebuild gapAt internals to get full omegas
        const{ns,dim,tick}=sc0;
        const W={r:new Float64Array(dim*dim),i:new Float64Array(dim*dim)};
        for(let j=0;j<dim;j++){
          const st=new Float64Array(8*ns),s0=j>>2,c=j&3;
          st[s0*8+c*2]=1;const r=tick(st,[0,0,0]);
          for(let s=0;s<ns;s++)for(let cc=0;cc<4;cc++){
            W.r[(s*4+cc)*dim+j]=r[s*8+cc*2];W.i[(s*4+cc)*dim+j]=r[s*8+cc*2+1];}}
        const om=omegasBig(W,dim).sort((a,b)=>a-b);
        console.log(`     diag L=${L} dt=${dt} Gamma omegas (6 nearest edges): `+
          om.slice(0,3).map(v=>v.toFixed(4)).join(',')+' | '+
          om.slice(-3).map(v=>v.toFixed(4)).join(','));}
    }
  }
}

/* ============== B. disordered bath clock ============== */
if(CELLS.includes('B')){
  console.log(`\n=== B disordered binary bath clock (D=${D}) ===`);
  console.log('   uniform k=0 pure-L seed; FFT of n_L(t)/n — coherent 2m_eff peak?');
  const T=+arg('T',200);
  for(const rho of [0,0.02,0.05,0.10,0.20]){
    for(const dt of (rho===0?[1]:[1,2])){
      const rnd=mkRng(12345);
      const siteDef=new Uint8Array(N);
      let nd=0;for(let s=0;s<N;s++)if(rnd()<rho){siteDef[s]=dt;nd++;}
      const psi=mkpsi();for(let s=0;s<N;s++)psi[s*8]=1;
      const ser=[];const p=psi;
      for(let t=0;t<T;t++){ser.push(measure(p).nL/N);
        const q=stepD(p,siteDef,null);p.set(q);}
      const mean=ser.reduce((a,b)=>a+b)/T;for(let t=0;t<T;t++)ser[t]-=mean;
      const pk=[];let med=0;
      for(let kk=1;kk<T/2;kk++){let re=0,im=0;
        for(let t=0;t<T;t++){const wnd=0.5-0.5*Math.cos(2*PI*t/T);
          re+=ser[t]*wnd*Math.cos(2*PI*kk*t/T);im-=ser[t]*wnd*Math.sin(2*PI*kk*t/T);}
        const pw=re*re+im*im;pk.push([pw,kk]);med+=pw;}
      pk.sort((a,b)=>b[0]-a[0]);med/=pk.length;
      const meff=PI/2*nd/N;
      const top3=pk.slice(0,3).map(p=>`w=${(2*PI*p[1]/T).toFixed(3)}`).join(' ');
      console.log(`   rho=${rho} defect=${dt===1?'-iTx':'Tx '} (n=${nd}, m_pred=${meff.toFixed(3)}): `+
        `FFT peak w=${(2*PI*pk[0][1]/T).toFixed(4)} prom=${(pk[0][0]/med).toFixed(1)}x `+
        `[${top3}] n_L_end=${(ser[T-1]+mean).toFixed(3)}`);
    }
  }
}

/* ===== C. transport law: bath vs uniform-coin (kill switch) ===== */
if(CELLS.includes('C')){
  const CD=+arg('CD',64),CT=+arg('CT',10);
  const GC=mkGrid(CD),NC=GC.N;
  console.log(`\n=== C packet shell/core profile: defect bath vs uniform-coin (D=${CD}) ===`);
  console.log('   front ~4.5 sites/tick wraps the torus by t~' +
    `${Math.floor(CD/9)}; window is pre-wrap. P_core = norm inside r<8.`);
  console.log('   massive => core retention + slower shell evacuation vs mu=0;');
  console.log('   diffusive/localized => profile fails to match uniform-m_eff.');
  const kmom=+arg('k',4)*2*PI/CD;
  for(const rho of [0.05,0.20]){
    const rnd=mkRng(999);
    const siteDef=new Uint8Array(NC);
    for(let s=0;s<NC;s++)if(rnd()<rho)siteDef[s]=1;
    const seed=()=>{const psi=GC.mkpsi();let nrm=0;
      for(let s=0;s<NC;s++){const[x,y,z]=GC.sites[s];
        const r2=(x-CD/2)**2+(y-CD/2)**2+(z-CD/2)**2;
        const g=Math.exp(-r2/12.5),ph=kmom*x;
        psi[s*8]=g*Math.cos(ph);psi[s*8+1]=g*Math.sin(ph);nrm+=g*g;}
      for(let t=0;t<NC*8;t++)psi[t]/=Math.sqrt(nrm);return psi;};
    // shell profile: P(r<8), P(8<=r<16), P(r>=16), sigma_x, core L/R mix
    const prof=psi=>{let c0=0,c1=0,r2=0,cL=0;
      for(let s=0;s<NC;s++){const[x,y,z]=GC.sites[s];let p=0;
        for(let t=0;t<8;t++)p+=psi[s*8+t]**2;
        const r=Math.sqrt((x-CD/2)**2+(y-CD/2)**2+(z-CD/2)**2);
        if(r<8){c0+=p;cL+=psi[s*8]**2+psi[s*8+1]**2+psi[s*8+2]**2+psi[s*8+3]**2;}
        else if(r<16)c1+=p;
        r2+=p*(x-CD/2)**2;}
      return{core:c0,mid:c1,r2,coreL:c0>1e-9?cL/c0:0};};
    const run=(label,stepFn)=>{
      const psi=seed();const tr=[];
      for(let t=0;t<CT;t++){tr.push(prof(psi));
        const q=stepFn(psi);psi.set(q);}
      const last=tr[CT-1];
      console.log(`   rho=${rho} ${label}: `+
        `P_core=[${tr.map(m=>m.core.toFixed(2)).join(',')}] `+
        `coreL=[${tr.map(m=>m.coreL.toFixed(2)).join(',')}] `+
        `sig_x(T)=${Math.sqrt(last.r2).toFixed(2)}`);
      return last.core;};
    run('-iTx bath   ',p=>GC.stepD(p,siteDef,null));
    run('bare Tx bath',p=>{const sd=new Uint8Array(NC);
      for(let s=0;s<NC;s++)sd[s]=siteDef[s]?2:0;return GC.stepD(p,sd,null);});
    const meff=PI/2*rho;
    run(`uniform mu=${meff.toFixed(3)}`,p=>GC.stepU(p,meff));
    run('uniform mu=pi/2 ',p=>GC.stepU(p,PI/2));
    run('uniform mu=0 ',p=>GC.stepU(p,0));
  }
}

/* ===== D. link-resident Z2 sign gauge (bravais vison field) ===== */
if(CELLS.includes('D')){
  console.log(`\n=== D link Z2 sign gauge — the unitary bravais vison field (D=${D}) ===`);
  console.log('   (sign flips cannot mix L/R: n_L flat = predicted negative control)');
  const T=+arg('T',200);
  for(const rho of [0,0.05,0.20]){
    const rnd=mkRng(777);
    const linkDef=new Uint8Array(N*6);
    let nd=0;for(let s=0;s<N;s++)for(let a=0;a<6;a++)
      if(rnd()<rho){linkDef[s*6+a]=1;nd++;}
    const psi=mkpsi();for(let s=0;s<N;s++)psi[s*8]=1;
    const ser=[];const p=psi;
    for(let t=0;t<T;t++){ser.push(measure(p).nL/N);
      const q=stepD(p,null,linkDef);p.set(q);}
    const mean=ser.reduce((a,b)=>a+b)/T;for(let t=0;t<T;t++)ser[t]-=mean;
    const pk=[];let med=0;
    for(let kk=1;kk<T/2;kk++){let re=0,im=0;
      for(let t=0;t<T;t++){const wnd=0.5-0.5*Math.cos(2*PI*t/T);
        re+=ser[t]*wnd*Math.cos(2*PI*kk*t/T);im-=ser[t]*wnd*Math.sin(2*PI*kk*t/T);}
      const pw=re*re+im*im;pk.push([pw,kk]);med+=pw;}
    pk.sort((a,b)=>b[0]-a[0]);med/=pk.length;
    // link density: each site has 6 outbound links; per-link density rho
    const meff=PI/2*nd/(N*6);
    console.log(`   rho=${rho} links=${nd} (m_pred~${meff.toFixed(3)}): `+
      `FFT peak w=${(2*PI*pk[0][1]/T).toFixed(4)} prom=${(pk[0][0]/med).toFixed(1)}x `+
      `n_L_end=${(ser[T-1]+mean).toFixed(3)}`);
  }
}
