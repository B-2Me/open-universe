// dirac-minimal.mjs — minimal Weyl doubling at the 1-hop/tick ceiling.
//
// Three 1-hop/tick architectures, one census + transport table.
// KEY FACT (why Arm 1 is a control, not a collapse): at mu=0 the
// mass coin is absent, so spreading the 6 FCC substeps over 6 ticks
// leaves the 6-tick Floquet monodromy BIT-IDENTICAL to dirac-fcc's
// 1-tick product — same 112 nodes; only the causal ceiling changes.
//
//   Arm 1 — FCC 6-axis cycling: one edge axis per tick, 6-tick
//           period.  Expect: v<=1 hop/tick cone, census UNCHANGED
//           (112 nodes, 56/56) — wraparound survives cycling.
//   Arm 2 — bipartite cubic face-hop: Z^3 odd<->even, cycle
//           S_x -> S_y -> S_z, one face hop/tick.
//           S_a^L(k)=e^{-i k_a s_a}, S_a^R(k)=e^{+i k_a s_a}.
//           Expect: isotropic small-k Dirac, ~16 nodes —
//           {0,pi}^3 (chi=+1) and {+-pi/2}^3 (chi=-1).
//   Arm 3 — half-step (stay-or-hop): one spin projection hops
//           +e_a, the other stays — halves the SU(2) angle.
//           S_a^L(k)=e^{-ik_a/2} e^{-i(k_a/2)s_a}, R conjugate.
//           Expect: absolute N-N floor — 2 nodes (Gamma chi=+1,
//           R=(pi,pi,pi) chi=-1), constant (1/2,1/2,1/2)/cycle
//           frame drift (tilted cone, still <=1 hop/tick).
//           CENSUS CATCH: at R, U_L -> -i I (scalar phase, not
//           +-I) — gap must use the COMPLEX trace modulus
//           1 - |tr/2|, never 1 - |trRe/2|.
//
// Cells:
//   A. census per arm (Bloch monodromy, chi = sgn det v_ij)
//   B. dispersion vs continuum + light-cone/drift transport
//      (real space, per arm)
//
// Usage: node script/rellink/dirac-minimal.mjs [--cell=AB]
//        [--mesh=41] [--D=24] [--mu=0.3]
import {eigVec} from './lib/rlcore.mjs';

const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','AB');
const PI=Math.PI,MU=+arg('mu',0.3);

// ---------- complex 2x2 helpers ----------
const smul=(a,b)=>{const r=[0,0,0,0],i=[0,0,0,0];
  for(let x=0;x<2;x++)for(let y=0;y<2;y++){let re=0,im=0;
    for(let z=0;z<2;z++){re+=a.r[x*2+z]*b.r[z*2+y]-a.i[x*2+z]*b.i[z*2+y];
      im+=a.r[x*2+z]*b.i[z*2+y]+a.i[x*2+z]*b.r[z*2+y];}
    r[x*2+y]=re;i[x*2+y]=im;}return{r,i};};
const nexp=(n,t,s)=>{const c=Math.cos(t),g=s*Math.sin(t),[nx,ny,nz]=n;
  return{r:[c,g*ny,-g*ny,c],i:[g*nz,g*nx,g*nx,-g*nz]};};
// multiply m2 by unit-modulus scalar (sr+isi)
const smulC=(sr,si,W)=>({
  r:W.r.map((v,j)=>sr*v-si*W.i[j]),i:W.r.map((v,j)=>sr*W.i[j]+si*v)});
const dag=W=>({r:[W.r[0],W.r[2],W.r[1],W.r[3]],i:[-W.i[0],-W.i[2],-W.i[1],-W.i[3]]});
const trC=W=>[(W.r[0]+W.r[3])/2,(W.i[0]+W.i[3])/2];
const bComp=(W,j)=>j===0?(W.i[1]+W.i[2])/2
             :j===1?(W.r[1]-W.r[2])/2
             :(W.i[0]-W.i[3])/2;
const det3=J=>J[0][0]*(J[1][1]*J[2][2]-J[1][2]*J[2][1])
             -J[0][1]*(J[1][0]*J[2][2]-J[1][2]*J[2][0])
             +J[0][2]*(J[1][0]*J[2][1]-J[1][1]*J[2][0]);

// ---------- arm drivers: per-block CYCLE monodromy (mu=0) ----------
const EAX=[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
const NS=EAX.map(e=>e.map(v=>v/Math.SQRT2));
const FAX=[[1,0,0],[0,1,0],[0,0,1]];   // cartesian face axes x,y,z

const armBlock={
  // Arm 1: identical product to dirac-fcc WL/WR (spread over 6 ticks)
  A1:(k,chir)=>{let W={r:[1,0,0,1],i:[0,0,0,0]};
    for(let i=5;i>=0;i--){const th=k[0]*EAX[i][0]+k[1]*EAX[i][1]+k[2]*EAX[i][2];
      W=smul(nexp(NS[i],th,chir==='L'?-1:+1),W);}return W;},
  // Arm 2: prod_a exp(-/+ i k_a sigma_a)
  A2:(k,chir)=>{let W={r:[1,0,0,1],i:[0,0,0,0]};
    for(let a=2;a>=0;a--)W=smul(nexp(FAX[a],k[a],chir==='L'?-1:+1),W);
    return W;},
  // Arm 3: prod_a e^{-ik_a/2} exp(-/+ i (k_a/2) sigma_a)
  A3:(k,chir)=>{let W={r:[1,0,0,1],i:[0,0,0,0]};
    for(let a=2;a>=0;a--){
      const ph=k[a]/2,W2=nexp(FAX[a],ph,chir==='L'?-1:+1);
      W=smul(smulC(Math.cos(-ph),Math.sin(-ph),W2),W);}return W;},
};
const ARMINFO={
  A1:{name:'FCC 6-axis cycle',period:6,bcc:true, cone:'6x slower (2*sqrt2/6=0.471/tick)'},
  A2:{name:'bipartite face-hop',period:3,bcc:false,cone:'<=1 face hop/tick'},
  A3:{name:'half-step stay-or-hop',period:3,bcc:false,cone:'<=1 hop/tick + (1/2,1/2,1/2)/cycle drift'},
};

// ---------- census on the L-block monodromy ----------
const census=(Ufun,bcc)=>{
  const g=k=>{const[tr,ti]=trC(Ufun(k,'L'));
    return 1-Math.hypot(tr,ti);};
  const M=+arg('mesh',61),tol=+arg('tol',0.05);
  const seeds=[];
  for(let x=0;x<M;x++)for(let y=0;y<M;y++)for(let z=0;z<M;z++){
    const k=[-PI+2*PI*(x+0.5)/M,-PI+2*PI*(y+0.5)/M,-PI+2*PI*(z+0.5)/M];
    if(g(k)>tol)continue;let min=true;
    for(let d=0;d<3&&min;d++)for(const s of[-1,1]){
      const k2=k.slice();k2[d]+=s*2*PI/M;
      // torus wrap not needed for minima interior to the cell
      if(g(k2)<g(k)){min=false;}}
    if(min)seeds.push(k);}
  const kept=[];
  for(const seed of seeds){const k=seed.slice();let st=2*PI/M;
    for(let it=0;it<400;it++){let moved=false;
      for(let d=0;d<3;d++)for(const s of[-1,1]){
        const k2=k.slice();k2[d]+=s*st;
        if(g(k2)<g(k)){k[d]=k2[d];moved=true;}}
      if(!moved)st/=2;if(st<1e-13)break;}
    if(g(k)<1e-9){
      // dedupe on the BZ torus (and mod reciprocal lattice for A1)
      const eq=(a,b)=>{
        if(bcc){const r=[];
          for(let d=0;d<3;d++){let t=((a[d]-b[d])/PI)%2;t=((t%2)+2)%2;r.push(t);}
          return r.every(t=>t<1e-3||t>2-1e-3)||r.every(t=>Math.abs(t-1)<1e-3);}
        const r=[];
        for(let d=0;d<3;d++){let t=((a[d]-b[d])/PI)%2;t=((t%2)+2)%2;r.push(t);}
        return r.every(t=>t<1e-3||t>2-1e-3);};
      if(kept.every(o=>!eq(k,o)))kept.push(k);}}
  // chirality per node: U(k*+dq) U(k*)^-1 ~ I + i dq_i v_ij sigma_j
  const chi=k=>{const U0=Ufun(k,'L'),U0d=dag(U0),J=[];
    for(let i=0;i<3;i++){const kq=k.slice();kq[i]+=1e-4;
      const D=smul(Ufun(kq,'L'),U0d);
      J.push([bComp(D,0)/1e-4,bComp(D,1)/1e-4,bComp(D,2)/1e-4]);}
    return det3(J);};
  // quasienergy of the node (all eigenphases coincide at a node:
  // +-I -> 0/pi, +-iI -> pi/2) — report the actual angle
  const sector=k=>{const A=Array.from({length:4},()=>new Float64Array(4));
    const W=Ufun(k,'L');
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){
      const hre=(W.r[x*2+y]+W.r[y*2+x])/2,him=(W.i[x*2+y]-W.i[y*2+x])/2;
      A[x][y]=hre;A[x][y+2]=-him;A[x+2][y]=him;A[x+2][y+2]=hre;}
    const om=eigVec(A).values.map(v=>Math.acos(Math.max(-1,Math.min(1,v))));
    return om[0];};
  const rows=kept.map(k=>({k,chi:Math.sign(chi(k)),sec:sector(k)}));
  return{kept:rows,nseeds:seeds.length};};

if(CELLS.includes('A')){
  console.log(`=== A cycle-monodromy census per arm (mesh=${+arg('mesh',41)}^3) ===`);
  for(const id of['A1','A2','A3']){
    const{kept,nseeds}=census(armBlock[id],ARMINFO[id].bcc);
    const np=kept.filter(n=>n.chi>0).length,nn=kept.length-np;
    const s0=kept.filter(n=>n.sec<0.5).length,
          sP=kept.filter(n=>PI-n.sec<0.5).length,
          sM=kept.length-s0-sP;
    console.log(`   ${id} ${ARMINFO[id].name} (period ${ARMINFO[id].period}): `+
      `${nseeds} seeds -> ${kept.length} nodes  chi ${np}+/${nn}-  `+
      `sectors w~0:${s0} w~pi:${sP} mid:${sM}`);
    for(const n of kept.slice(0,6))
      console.log(`      k=(${n.k.map(v=>(v/PI).toFixed(3)).join(',')})pi `+
        `chi=${n.chi>0?'+':'-'}1 w=${(n.sec/PI).toFixed(3)}pi`);
    if(kept.length>6)console.log(`      ... +${kept.length-6} more`);}
}

/* ==================== B. dispersion + transport ==================== */
if(CELLS.includes('B')){
  // 4x4 complex helpers for the mu>0 cycle monodromy
  const mul4=(A,B)=>{const r=new Float64Array(16),i=new Float64Array(16);
    for(let x=0;x<4;x++)for(let y=0;y<4;y++){let re=0,im=0;
      for(let z=0;z<4;z++){re+=A.r[x*4+z]*B.r[z*4+y]-A.i[x*4+z]*B.i[z*4+y];
        im+=A.r[x*4+z]*B.i[z*4+y]+A.i[x*4+z]*B.r[z*4+y];}
      r[x*4+y]=re;i[x*4+y]=im;}return{r,i};};
  // block-diag(S_L,S_R) * mass coin, per tick
  const tickBloch=(Ufun,k,mu,step)=>{const c=Math.cos(mu),s=Math.sin(mu);
    const L=Ufun.sub(k,'L',step),R=Ufun.sub(k,'R',step);
    const r=new Float64Array(16),i=new Float64Array(16);
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){
      r[x*4+y]=c*L.r[x*2+y];i[x*4+y]=c*L.i[x*2+y];
      r[x*4+2+y]=s*L.i[x*2+y];i[x*4+2+y]=-s*L.r[x*2+y];
      r[8+x*4+y]=s*R.i[x*2+y];i[8+x*4+y]=-s*R.r[x*2+y];
      r[8+x*4+2+y]=c*R.r[x*2+y];i[8+x*4+2+y]=c*R.i[x*2+y];}
    return{r,i};};
  const om4=W=>{const A=Array.from({length:8},()=>new Float64Array(8));
    for(let x=0;x<4;x++)for(let y=0;y<4;y++){
      const hre=(W.r[x*4+y]+W.r[y*4+x])/2,him=(W.i[x*4+y]-W.i[y*4+x])/2;
      A[x][y]=hre;A[x][y+4]=-him;A[x+4][y]=him;A[x+4][y+4]=hre;}
    return eigVec(A).values.map(v=>Math.acos(Math.max(-1,Math.min(1,v))));};

  // per-TICK Bloch substeps per arm
  const SUB={
    // arm1: tick t applies axis (t mod 6)
    A1:{sub:(k,chir,st)=>{const a=st%6;
        const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
        return nexp(NS[a],th,chir==='L'?-1:+1);},period:6},
    // arm2: tick t applies face axis (t mod 3)
    A2:{sub:(k,chir,st)=>{const a=st%3;
        return nexp(FAX[a],k[a],chir==='L'?-1:+1);},period:3},
    // arm3: half-step face hop (t mod 3)
    A3:{sub:(k,chir,st)=>{const a=st%3,ph=k[a]/2;
        return smulC(Math.cos(-ph),Math.sin(-ph),
          nexp(FAX[a],ph,chir==='L'?-1:+1));},period:3},
  };
  const cycU=(id,k,mu)=>{const{sub,period}=SUB[id];
    const W={r:new Float64Array(16),i:new Float64Array(16)};
    for(let d=0;d<4;d++)W.r[d*4+d]=1;
    for(let st=0;st<period;st++){const W2=mul4(tickBloch({sub},k,mu,st),W);
      W.r.set(W2.r);W.i.set(W2.i);}
    return W;};

  console.log(`\n=== B1 dispersion: cycle eigenphases vs Dirac law (mu=${MU}) ===`);
  for(const id of['A1','A2','A3']){
    const row=[0,0.05,0.15,0.30].map(k0=>{
      const om=om4(cycU(id,[k0,0,0],MU)).filter(w=>w>1e-9).sort((a,b)=>a-b);
      const wmin=om.length?om[0]:0;
      const per=ARMINFO[id].period;
      // per-cycle Dirac: coin applied every tick -> mu_cyc = period*mu;
      // half-step accumulates k_a/2 per axis tick (k along x-hat)
      const keff=id==='A3'?k0/2:k0;
      const pred=Math.sqrt(keff*keff+(per*MU)*(per*MU));
      // A3's common scalar phase e^{-i(kx+ky+kz)/2} shifts every
      // eigenphase by -k/2 (the frame drift in the spectrum) —
      // strip it to compare the Dirac part
      const wadj=id==='A3'?wmin+k0/2:wmin;
      return `k=${k0.toFixed(2)}:w_cyc=${wmin.toFixed(4)} `+
        `${id==='A3'?`drift-stripped=${wadj.toFixed(4)} `:''}pred=${pred.toFixed(4)}`;});
    console.log(`   ${id}: ${row.join('  ')}`);}

  // ---------- real-space transport ----------
  console.log('\n=== B2 transport: front speed + centroid drift (real space) ===');
  const Dg=+arg('D',24);
  // Z^3 grid for arms 2/3 (all parities — face hops flip it);
  // FCC even-parity grid for arm1
  const mkFCC=()=>{const s=[],ix=new Map();
    for(let z=0;z<Dg;z++)for(let y=0;y<Dg;y++)for(let x=0;x<Dg;x++)
      if(((x+y+z)&1)===0){ix.set(x+','+y+','+z,s.length);s.push([x,y,z]);}
    return{s,ix};};
  const mkCUB=()=>{const s=[],ix=new Map();
    for(let z=0;z<Dg;z++)for(let y=0;y<Dg;y++)for(let x=0;x<Dg;x++)
      {ix.set(x+','+y+','+z,s.length);s.push([x,y,z]);}
    return{s,ix};};
  // Pauli projectors P+ / P- per cartesian axis (real-space, complex)
  const PPM=a=>{const P={p:{},m:{}};
    if(a===0){P.p={r:[0.5,0.5,0.5,0.5],i:[0,0,0,0]};P.m={r:[0.5,-0.5,-0.5,0.5],i:[0,0,0,0]};}
    if(a===1){P.p={r:[0.5,0,0,0.5],i:[0,-0.5,0.5,0]};P.m={r:[0.5,0,0,0.5],i:[0,0.5,-0.5,0]};}
    if(a===2){P.p={r:[1,0,0,0],i:[0,0,0,0]};P.m={r:[0,0,0,1],i:[0,0,0,0]};}
    return P;};
  const pmul2=(M,b)=>[
    M.r[0]*b[0]-M.i[0]*b[1]+M.r[1]*b[2]-M.i[1]*b[3],
    M.r[0]*b[1]+M.i[0]*b[0]+M.r[1]*b[3]+M.i[1]*b[2],
    M.r[2]*b[0]-M.i[2]*b[1]+M.r[3]*b[2]-M.i[3]*b[3],
    M.r[2]*b[1]+M.i[2]*b[0]+M.r[3]*b[3]+M.i[3]*b[2]];

  const run=(id)=>{
    const cub=id!=='A1';
    const{s:gr,ix}=cub?mkCUB():mkFCC();
    const N=gr.length;
    const at=(x,y,z)=>ix.get(((x%Dg)+Dg)%Dg+','+((y%Dg)+Dg)%Dg+','+((z%Dg)+Dg)%Dg);
    const st=new Float64Array(N*8);
    const ci=at(Dg>>1,Dg>>1,Dg>>1);st[ci*8]=1;
    const coin=mu=>{const c=Math.cos(mu),s=Math.sin(mu);
      for(let x=0;x<N;x++){const b=x*8;
        for(let t=0;t<4;t+=2){const lr=st[b+t],li=st[b+t+1],rr=st[b+4+t],ri=st[b+4+t+1];
          st[b+t]=c*lr+s*ri;st[b+t+1]=c*li-s*rr;
          st[b+4+t]=c*rr+s*li;st[b+4+t+1]=c*ri-s*lr;}}};
    const PAX=NS.map(n=>{const[nx,ny,nz]=n;
      return{pr:[(1+nz)/2,nx/2,nx/2,(1-nz)/2],pi:[0,-ny/2,ny/2,0]};});
    const pm4=(P,b)=>{const[b0r,b0i,b1r,b1i]=b;return[
      P.pr[0]*b0r-P.pi[0]*b0i+P.pr[1]*b1r-P.pi[1]*b1i,
      P.pr[0]*b0i+P.pi[0]*b0r+P.pr[1]*b1i+P.pi[1]*b1r,
      P.pr[2]*b0r-P.pi[2]*b0i+P.pr[3]*b1r-P.pi[3]*b1i,
      P.pr[2]*b0i+P.pi[2]*b0r+P.pr[3]*b1i+P.pi[3]*b1r];};
    const tickFCC=a=>{const e=EAX[a],P=PAX[a];
      const Pm={pr:[1-P.pr[0],-P.pr[1],-P.pr[2],1-P.pr[3]],
                pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};
      const out=new Float64Array(N*8);
      for(let s=0;s<N;s++){const[x,y,z]=gr[s];
        const mi=at(x-e[0],y-e[1],z-e[2]),pi=at(x+e[0],y+e[1],z+e[2]);
        const a1=pm4(P,st.slice(mi*8,mi*8+4)),b1=pm4(Pm,st.slice(pi*8,pi*8+4));
        const a2=pm4(P,st.slice(pi*8+4,pi*8+8)),b2=pm4(Pm,st.slice(mi*8+4,mi*8+8));
        for(let t=0;t<4;t++){out[s*8+t]=a1[t]+b1[t];out[s*8+4+t]=a2[t]+b2[t];}}
      st.set(out);};
    const tickFACE=(a,half)=>{const e=FAX[a],PP=PPM(a);
      const out=new Float64Array(N*8);
      for(let s=0;s<N;s++){const[x,y,z]=gr[s];
        const mi=at(x-e[0],y-e[1],z-e[2]),pi=at(x+e[0],y+e[1],z+e[2]);
        if(half){
          // L: sigma+ hops +e, sigma- stays;  R: sigma- hops +e, sigma+ stays
          const l1=pmul2(PP.p,st.slice(mi*8,mi*8+4)),l0=pmul2(PP.m,st.slice(s*8,s*8+4));
          const r1=pmul2(PP.m,st.slice(mi*8+4,mi*8+8)),r0=pmul2(PP.p,st.slice(s*8+4,s*8+8));
          for(let t=0;t<4;t++){out[s*8+t]=l1[t]+l0[t];out[s*8+4+t]=r1[t]+r0[t];}
        }else{
          // L: sigma+ -> +e, sigma- -> -e ; R: swapped
          const l1=pmul2(PP.p,st.slice(mi*8,mi*8+4)),l0=pmul2(PP.m,st.slice(pi*8,pi*8+4));
          const r1=pmul2(PP.m,st.slice(mi*8+4,mi*8+8)),r0=pmul2(PP.p,st.slice(pi*8+4,pi*8+8));
          for(let t=0;t<4;t++){out[s*8+t]=l1[t]+l0[t];out[s*8+4+t]=r1[t]+r0[t];}}}
      st.set(out);};
    const meas=()=>{let rmax=0,c=[0,0,0],n=0;
      for(let s=0;s<N;s++){const[x,y,z]=gr[s];let p=0;
        for(let t=0;t<8;t++)p+=st[s*8+t]**2;n+=p;
        if(p>1e-6){const r=Math.sqrt((x-Dg/2)**2+(y-Dg/2)**2+(z-Dg/2)**2);
          if(r>rmax)rmax=r;}
        for(let d=0;d<3;d++){let cc=[x,y,z][d]-Dg/2;
          if(cc>Dg/2)cc-=Dg;if(cc<-Dg/2)cc+=Dg;c[d]+=p*cc;}}
      return{rmax,c:c.map(v=>v/n),n};};
    const period=ARMINFO[id].period;
    const trace=[];
    for(let cy=0;cy<=Math.min(6,Math.floor((Dg/2-2)/2));cy++){
      if(cy>0)for(let stp=0;stp<period;stp++){
        coin(MU);
        if(id==='A1')tickFCC(stp%6);else tickFACE(stp%3,id==='A3');}
      trace.push(meas());}
    const Tcy=trace.length-1;
    const drift=trace[Tcy].c;
    console.log(`   ${id} ${ARMINFO[id].name}: `+
      `r_max/cycle=[${trace.map(m=>m.rmax.toFixed(1)).join(',')}] `+
      `drift/cycle=(${drift.map(v=>(v/Tcy).toFixed(3)).join(',')}) `+
      `norm=${trace[Tcy].n.toFixed(4)}`);};
  for(const id of['A1','A2','A3'])run(id);
}
