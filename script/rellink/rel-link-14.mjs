// rel-link-14.mjs — bravais-6: O_h^D spectral defect scattering.
//
// THE PROMOTION: each site's wave psi_x in C^2 (Gamma6, a quaternion
// real-4-vector) is promoted to a parity BISPINOR
//   Psi_x = (psi_g, psi_u) in C^2 x C^2  ->  real-8-vector per site.
// Edge hops carry U_6(g_c) (x) I_2 on vacuum links and
// U_6(g_c) (x) tau_x on defect cuts (the x+0.5 link-defects of
// rel-link-13): tau_x swaps the g/u 4-blocks on crossing.
//
// THE SUBTLETY (why a bare cut is deceptive): in the
// psi_± = (psi_g ± psi_u)/sqrt2 basis every edge factor is a scalar
// +1 on psi_+ and ±1 on psi_-.  A cut-set that is a COBOUNDARY
// (every loop crosses it evenly) is pure gauge — psi_- -> -psi_- on
// one side erases it.  Genuine physics needs either
//   (a) closed-loop Z2 holonomy: an odd number of seams around a
//       cycle (Cell B), or
//   (b) a NON-COMMUTING barrier: the parityU onsite potential
//       V·|u><u| satisfies [tau_x, |u><u|] != 0, so the cut-vs-
//       barrier ORDER is physical (Cell C): gauging the cut away
//       turns V_u into V_g on one side — a different operator.
//
// Cells:
//   A. 12-site cuboctahedral shell + 13-site ball, real-8 operator:
//      flat spectrum = rel-link-1 ladder doubled exactly; +hemisphere
//      (coboundary) cut = IDENTICAL spectrum (gauge cert); +V_u on a
//      hemisphere = real parity splitting, mid-gap/interface modes.
//   B. thin FCC torus (8x2x2, even sublattice), seams 0/1/2 across
//      the x-cycle: 1 seam = Z2 flux (spectrum differs), 2 seams =
//      P^2=e restored (spectrum identical to 0).  Plus the strong
//      cert: full 8n spectrum = spec(L_+) union spec(L_-) where L_-
//      is the sign-twisted 4n operator.
//   C. open slab (16x4x4, periodic y/z, absorbing x-ends): pure-g
//      and pure-u packets vs flat | bare cut | V_u barrier |
//      composites [V_u|cut] and [cut|V_u].  Parity-resolved R/T.
//   D. cavity [cut4.5, V_u@5 ... V_u@11, cut11.5]: broadband FFT at
//      an interior probe vs no-cavity control — discrete confined
//      modes.
//
// Usage: node script/rellink/rel-link-14.mjs [--cell=ABCD] (RL_SEED)
import {EDGES,EL,GAUGE,Lq,edgeIdx,shellAdj,ballAdj,eigVec,cluster}
  from './lib/rlcore.mjs';
import {PE} from './lib/bvcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||555);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');

console.log('=== rel-link-14 : O_h^D spectral defect scattering ===\n');

// ---------- real-8 operator ----------
// adj[x] = [{j,c,w,cut}] ; pot[x] = V added on the u-block (parityU)
function mkOp8(adj,pot){
  const n=adj.length,M=Array.from({length:8*n},()=>new Float64Array(8*n));
  for(let x=0;x<n;x++){
    const deg=adj[x].reduce((s,o)=>s+(o.w||1),0);
    for(let r=0;r<4;r++){M[8*x+r][8*x+r]=deg;M[8*x+4+r][8*x+4+r]=deg+(pot?pot[x]:0);}
    for(const {j,c,w,cut} of adj[x]){
      const U=Lq(EL[GAUGE[c]]),ww=w||1;
      for(let r=0;r<4;r++)for(let s=0;s<4;s++){
        const v=-ww*U[r][s];
        if(!cut){M[8*x+r][8*j+s]+=v;M[8*x+4+r][8*j+4+s]+=v;}
        else{M[8*x+r][8*j+4+s]+=v;M[8*x+4+r][8*j+s]+=v;}
      }
    }
  }
  return M;
}
// 4n sector operator: sign=-1 flips hopping sign on cut edges (the
// psi_- sector); sign=+1 is L_+.
function mkOp4(adj,sign){
  const n=adj.length,M=Array.from({length:4*n},()=>new Float64Array(4*n));
  for(let x=0;x<n;x++){
    for(let r=0;r<4;r++)M[4*x+r][4*x+r]=adj[x].reduce((s,o)=>s+(o.w||1),0);
    for(const {j,c,w,cut} of adj[x]){
      const U=Lq(EL[GAUGE[c]]),ww=(w||1)*(cut?sign:1);
      for(let r=0;r<4;r++)for(let s=0;s<4;s++)M[4*x+r][4*j+s]-=ww*U[r][s];
    }
  }
  return M;
}
const maxDiff=(a,b)=>{let d=0;for(let i=0;i<a.length;i++)d=Math.max(d,Math.abs(a[i]-b[i]));return d;};
const showClusters=(ev,label)=>{const cl=cluster(ev);
  console.log(`   ${label}`);
  for(const [lam,m] of cl)console.log(`     ${lam.toFixed(6)}  x${m} real (x${(m/2).toFixed(1)} complex)`);
  return cl;};

// ---------- A. shell + ball ----------
if(CELLS.includes('A')){
  const sAdj=shellAdj();
  // hemisphere coboundary cut: edges between {x>0} and {x<=0}
  const SHELL=EDGES.map(e=>[e[0],e[1],e[2]]);
  const markHemi=adj=>adj.map((s,x)=>s.map(o=>
    ((SHELL[x][0]>0)!==(SHELL[o.j][0]>0))?{...o,cut:true}:{...o}));
  // V_u = +2 on the x<0 hemisphere sites (parityU shell)
  const potHemi=EDGES.map(e=>e[0]<0?2:0);
  const bAdj=ballAdj(2);
  const potBall=[...potHemi,0];
  const markBall=adj=>adj.map((s,x)=>s.map(o=>{
    const sx=x===12?0:SHELL[x][0],sj=o.j===12?0:SHELL[o.j][0];
    return ((sx>0)!==(sj>0))?{...o,cut:true}:{...o};}));

  console.log('A 12-site shell, real-8 operator (parity bispinor):');
  const evFlat=eigVec(mkOp8(sAdj)).values;
  const clFlat=showClusters(evFlat,'flat (expect rel-link-1 ladder x2):');
  const evHemi=eigVec(mkOp8(markHemi(sAdj))).values;
  console.log(`   hemisphere coboundary cut: max|spec-spec_flat| = ${maxDiff(evFlat,evHemi).toExponential(2)}  ${maxDiff(evFlat,evHemi)<1e-9?'PASS — pure gauge':'FAIL'}`);
  const evHemiV=eigVec(mkOp8(markHemi(sAdj),potHemi)).values;
  // potHemi sits entirely on x<0: gauging the cut (u-swap on x>0)
  // leaves it untouched, so cut+V_u == flat+V_u is EXPECTED ~0 —
  // that split is the barrier's own effect, NOT defect physics.
  const evV=eigVec(mkOp8(sAdj,potHemi)).values;
  console.log(`   sanity cut+V_u(x<0) vs flat+V_u(x<0): max|d_spec| = ${maxDiff(evV,evHemiV).toExponential(2)}  ${maxDiff(evV,evHemiV)<1e-9?'pure gauge as expected':'FAIL'}`);
  // STRADDLING test: V_u on y<0 exists on BOTH sides of the x>0
  // cut — the u-swap gauge maps V_u -> V_g on one side = different
  // operator.  cut+V vs flat+V difference = genuine [tau_x,P_u].
  const potY=EDGES.map(e=>e[1]<0?2:0);
  const evY=eigVec(mkOp8(sAdj,potY)).values;
  const evHemiY=eigVec(mkOp8(markHemi(sAdj),potY)).values;
  console.log(`   STRADDLE: V_u(y<0) flat vs +hemisphere-cut: max|d_spec| = ${maxDiff(evY,evHemiY).toFixed(6)}  ${maxDiff(evY,evHemiY)>1e-6?'NON-GAUGEABLE - real defect physics':'still gauge'}`);
  showClusters(evY,'flat + V_u(y<0):');
  showClusters(evHemiY,'cut  + V_u(y<0):');

  console.log('\nA 13-site ball (W=2):');
  const evB=eigVec(mkOp8(bAdj)).values;
  showClusters(evB,'flat ball (26 complex -> 52 complex doubled):');
  const evBV=eigVec(mkOp8(markBall(bAdj),potBall)).values;
  const evBC=eigVec(mkOp8(markBall(bAdj))).values;
  console.log(`   ball coboundary cut: max|spec-spec_flat| = ${maxDiff(evB,evBC).toExponential(2)}`);
  showClusters(evBV,'ball + V_u hemisphere:');
}

// ---------- thin FCC torus / slab adjacency ----------
// even sublattice on (Nx,Ny,Nz); periodic flags per axis.
function slabAdj(Nx,Ny,Nz,px,py,pz,seams){
  const sites=[],idx=new Map();
  for(let z=0;z<Nz;z++)for(let y=0;y<Ny;y++)for(let x=0;x<Nx;x++)
    if(((x+y+z)&1)===0){idx.set(x+','+y+','+z,sites.length);sites.push([x,y,z]);}
  const adj=sites.map(()=>[]);
  const wr=(v,N,p)=>p?((v%N)+N)%N:v;
  for(let i=0;i<sites.length;i++){
    const [x,y,z]=sites[i];
    for(let c=0;c<12;c++){
      const e=EDGES[c];
      const nx=wr(x+e[0],Nx,px),ny=wr(y+e[1],Ny,py),nz=wr(z+e[2],Nz,pz);
      if(!px&&(nx<0||nx>=Nx))continue;
      const j=idx.get(nx+','+ny+','+nz);
      if(j===undefined)continue;
      // seam id s: hop crosses boundary between x=s and x=s+1
      let cut=false;
      if(e[0]!==0&&seams){
        const seam=(x===Nx-1&&nx===0)||(x===0&&nx===Nx-1)?Nx-1:Math.min(x,nx);
        cut=seams.has(seam);
      }
      adj[i].push({j,c,w:1,cut});
    }
  }
  return {sites,adj};
}

// ---------- B. torus Z2 holonomy ----------
if(CELLS.includes('B')){
  const NX=8,NY=2,NZ=2;
  const t0=slabAdj(NX,NY,NZ,true,true,true,new Set());
  const t1=slabAdj(NX,NY,NZ,true,true,true,new Set([3]));
  const t2=slabAdj(NX,NY,NZ,true,true,true,new Set([3,7]));
  console.log(`\nB torus ${NX}x${NY}x${NZ} even sublattice: ${t0.sites.length} sites -> ${t0.sites.length*8} real dims`);
  const s0=eigVec(mkOp8(t0.adj)).values;
  const s1=eigVec(mkOp8(t1.adj)).values;
  const s2=eigVec(mkOp8(t2.adj)).values;
  console.log(`   0 vs 1 seam: max|d_spec| = ${maxDiff(s0,s1).toFixed(6)}  ${maxDiff(s0,s1)>1e-6?'Z2 flux REAL':'degenerate?'}`);
  console.log(`   0 vs 2 seams: max|d_spec| = ${maxDiff(s0,s2).toExponential(2)}  ${maxDiff(s0,s2)<1e-9?'PASS — P^2=e restored':'FAIL'}`);
  // strong cert: spec(L8) = spec(L_+) u spec(L_-)
  const sp=eigVec(mkOp4(t1.adj,1)).values;
  const sm=eigVec(mkOp4(t1.adj,-1)).values;
  const uni=[...sp,...sm].sort((a,b)=>a-b);
  console.log(`   spec(8n,1 seam) = spec(L_+) u spec(L_- twisted): max|diff| = ${maxDiff(s1,uni).toExponential(2)}  ${maxDiff(s1,uni)<1e-9?'PASS — sectors decouple as predicted':'FAIL'}`);
  showClusters(s0,'0-seam spectrum:');
  showClusters(s1,'1-seam spectrum (Z2 flux):');
}

// ---------- C. slab scattering ----------
function scatter(label,NX,seams,potFn,T,alpha){
  const NY=4,NZ=4;
  const {sites,adj}=slabAdj(NX,NY,NZ,false,true,true,seams);
  const n=sites.length;
  const pot=sites.map(([x])=>potFn?potFn(x):0);
  // neighbor index for L*psi application
  const run=sp=>{
    let cur=sites.map(()=>new Float64Array(8)),prev=sites.map(()=>new Float64Array(8));
    // pure-species Gaussian packet centered x=3, rightward-tilted init
    for(let i=0;i<n;i++){
      const x=sites[i][0],g=Math.exp(-((x-3)**2)/3);
      const off=sp*4;
      for(let r=0;r<4;r++){cur[i][off+r]=g*(r===0?1:0)*(0.9+0.2*rnd());
        prev[i][off+r]=(x>0?Math.exp(-((x-4)**2)/3):0)*(r===0?1:0)*(0.9+0.2*rnd());}
    }
    const abs={L:[0,0],R:[0,0]};            // drained probability by parity
    const drain=(v,i,side)=>{for(let r=0;r<4;r++){
      abs[side][0]+=v[i][r]**2;abs[side][1]+=v[i][4+r]**2;}};
    for(let t=0;t<T;t++){
      const nxt=sites.map((_,i)=>{
        const o=new Float64Array(8),deg=adj[i].reduce((s,e)=>s+(e.w||1),0);
        for(let r=0;r<4;r++){o[r]=deg*cur[i][r];o[4+r]=(deg+pot[i])*cur[i][4+r];}
        for(const {j,c,w,cut} of adj[i]){
          const U=Lq(EL[GAUGE[c]]),ww=w||1;
          for(let r=0;r<4;r++)for(let s=0;s<4;s++){
            const v=-ww*U[r][s];
            if(!cut){o[r]+=v*cur[j][s];o[4+r]+=v*cur[j][4+s];}
            else{o[r]+=v*cur[j][4+s];o[4+r]+=v*cur[j][s];}
          }
        }
        for(let r=0;r<8;r++)o[r]=2*cur[i][r]-prev[i][r]-alpha*o[r];
        return o;
      });
      // absorbing end planes x=0 and x=NX-1 (drain 30%/tick)
      for(let i=0;i<n;i++){const x=sites[i][0];
        if(x===0){drain(nxt,i,'L');nxt[i].fill(0);}
        if(x===NX-1){drain(nxt,i,'R');nxt[i].fill(0);}}
      prev=cur;cur=nxt;
    }
    let left=0;for(let i=0;i<n;i++)for(let r=0;r<8;r++)left+=cur[i][r]**2;
    return {...abs,left};
  };
  const R={};
  for(const [name,sp] of [['g',0],['u',1]]){
    const r=run(sp),tot=r.L[0]+r.L[1]+r.R[0]+r.R[1]+r.left;
    R[name]={Rg:r.L[0]/tot,Ru:r.L[1]/tot,Tg:r.R[0]/tot,Tu:r.R[1]/tot,res:r.left/tot};
  }
  console.log(`   ${label}`);
  console.log(`     g-incident: R_g=${R.g.Rg.toFixed(3)} R_u=${R.g.Ru.toFixed(3)} T_g=${R.g.Tg.toFixed(3)} T_u=${R.g.Tu.toFixed(3)} (res ${R.g.res.toFixed(3)})`);
  console.log(`     u-incident: R_g=${R.u.Rg.toFixed(3)} R_u=${R.u.Ru.toFixed(3)} T_g=${R.u.Tg.toFixed(3)} T_u=${R.u.Tu.toFixed(3)} (res ${R.u.res.toFixed(3)})`);
  return R;
}
// L*field application for the symplectic energy cert
function Lap(adj,pot,v){
  return adj.map((es,i)=>{
    const o=new Float64Array(8),deg=es.reduce((s,e)=>s+(e.w||1),0);
    for(let r=0;r<4;r++){o[r]=deg*v[i][r];o[4+r]=(deg+pot[i])*v[i][4+r];}
    for(const {j,c,w,cut} of es){
      const U=Lq(EL[GAUGE[c]]),ww=w||1;
      for(let r=0;r<4;r++)for(let s2=0;s2<4;s2++){
        const t=-ww*U[r][s2];
        if(!cut){o[r]+=t*v[j][s2];o[4+r]+=t*v[j][4+s2];}
        else{o[r]+=t*v[j][4+s2];o[4+r]+=t*v[j][s2];}
      }
    }
    return o;
  });
}
if(CELLS.includes('C')){
  const NX=16,T=+arg('trials',1500);
  console.log(`\nC slab ${NX}x4x4, drain boundaries, T=${T}`);
  // symplectic energy cert: E=||Psi_t-Psi_{t-1}||^2 + a<Psi_t,L Psi_{t-1}>
  {
    const {sites,adj}=slabAdj(8,4,4,true,true,true,new Set());
    const n=sites.length,pot=sites.map(()=>0),al=0.15;
    let cur=sites.map(()=>Float64Array.from({length:8},()=>rnd()-.5));
    let prev=cur.map(v=>v.slice());
    const E=(a,b)=>{const Lb=Lap(adj,pot,b);let e=0;
      for(let i=0;i<n;i++)for(let r=0;r<8;r++)e+=(a[i][r]-b[i][r])**2+al*a[i][r]*Lb[i][r];
      return e;};
    const E0=E(cur,prev);
    for(let t=0;t<2000;t++){
      const nxt=sites.map((_,i)=>{const o=new Float64Array(8),deg=adj[i].reduce((s,e)=>s+(e.w||1),0);
        for(let r=0;r<4;r++){o[r]=deg*cur[i][r];o[4+r]=deg*cur[i][4+r];}
        for(const {j,c,w,cut} of adj[i]){
          const U=Lq(EL[GAUGE[c]]);
          for(let r=0;r<4;r++)for(let s2=0;s2<4;s2++){const v=-U[r][s2];
            o[r]+=v*cur[j][s2];o[4+r]+=v*cur[j][4+s2];}
        }
        for(let r=0;r<8;r++)o[r]=2*cur[i][r]-prev[i][r]-al*o[r];
        return o;});
      prev=cur;cur=nxt;
    }
    console.log(`   symplectic cert (periodic 8x4x4, 2000t): E_T/E_0 = ${(E(cur,prev)/E0).toFixed(6)}  ${Math.abs(E(cur,prev)/E0-1)<1e-3?'PASS':'FAIL'}`);
  }
  // baseline-normalized: channels divided by the flat same-incident
  // T (the right-moving pulse); net R subtracts the backward launch.
  const flat=scatter('flat baseline',NX,new Set(),null,T,0.15);
  scatter('bare cut @7.5',NX,new Set([7]),null,T,0.15);
  const norm=(r,ref,sp)=>{
    const T0=sp===0?ref.g.Tg:ref.u.Tu,R0=sp===0?ref.g.Rg:ref.u.Ru;
    return {Rg:(r.Rg-(sp===0?R0:0))/T0,Ru:(r.Ru-(sp===1?R0:0))/T0,
      Tg:r.Tg/T0,Tu:r.Tu/T0};
  };
  console.log('   normalized to the flat right-moving pulse:');
  for(const V of [2,12,48]){
    const al=Math.min(0.15,3.5/(24+V));
    const wall=x=>x===7?V:0;
    const bar=scatter(`V_u=${V} barrier`,NX,new Set(),wall,T,al);
    const comp1=scatter(`[V_u=${V}|cut]`,NX,new Set([7]),wall,T,al);
    const comp2=scatter(`[cut|V_u=${V}]`,NX,new Set([6]),wall,T,al);
    for(const [tag,r] of [['V_u bar ',bar],['[V|cut] ',comp1],['[cut|V] ',comp2]]){
      const g=norm(r.g,flat,0),u=norm(r.u,flat,1);
      console.log(`   V=${String(V).padStart(2)} ${tag} g-in: Rnet=${g.Rg.toFixed(3)} T_g=${g.Tg.toFixed(3)} T_u=${g.Tu.toFixed(3)} | u-in: Rnet=${u.Ru.toFixed(3)} T_u=${u.Tu.toFixed(3)} T_g=${u.Tg.toFixed(3)}`);
    }
  }
}

// ---------- D. cavity resonances ----------
if(CELLS.includes('D')){
  const NX=16,T=+arg('trials',1200),al=0.15;
  const probe=(label,seams,potFn)=>{
    const {sites,adj}=slabAdj(NX,4,4,false,true,true,seams);
    const n=sites.length,pot=sites.map(([x])=>potFn?potFn(x):0);
    let cur=sites.map(()=>Float64Array.from({length:8},()=>rnd()-.5));
    let prev=cur.map(v=>v.slice());
    const probeI=sites.findIndex(([x])=>x===8);
    const series=[];
    for(let t=0;t<T;t++){
      const nxt=sites.map((_,i)=>{
        const o=new Float64Array(8),deg=adj[i].reduce((s,e)=>s+(e.w||1),0);
        for(let r=0;r<4;r++){o[r]=deg*cur[i][r];o[4+r]=(deg+pot[i])*cur[i][4+r];}
        for(const {j,c,w,cut} of adj[i]){
          const U=Lq(EL[GAUGE[c]]),ww=w||1;
          for(let r=0;r<4;r++)for(let s=0;s<4;s++){
            const v=-ww*U[r][s];
            if(!cut){o[r]+=v*cur[j][s];o[4+r]+=v*cur[j][4+s];}
            else{o[r]+=v*cur[j][4+s];o[4+r]+=v*cur[j][s];}
          }
        }
        for(let r=0;r<8;r++)o[r]=2*cur[i][r]-prev[i][r]-al*o[r];
        return o;
      });
      for(let i=0;i<n;i++){const x=sites[i][0];
        if(x===0||x===NX-1)nxt[i].fill(0);}
      prev=cur;cur=nxt;
      series.push(cur[probeI][4]);           // u-component probe inside
    }
    const Nf=512,spec=[];
    for(let k=1;k<Nf/2;k++){let re=0,im=0;
      for(let t=0;t<Nf;t++){const w=series[t]*(0.5-0.5*Math.cos(2*Math.PI*t/Nf));
        re+=w*Math.cos(2*Math.PI*k*t/Nf);im-=w*Math.sin(2*Math.PI*k*t/Nf);}
      spec.push(re*re+im*im);}
    const smax=Math.max(...spec);
    const peaks=spec.map((v,k)=>({k,v})).filter(o=>o.v>0.08*smax&&o.v>=spec[o.k-1]&&o.v>=spec[o.k+1]);
    console.log(`   ${label}: peaks w=[${peaks.map(o=>(2*Math.PI*o.k/Nf).toFixed(3)).join(', ')}]`);
    return peaks.length;
  };
  // Outer cuts {4.5,11.5} are a coboundary on the open slab — pure
  // gauge, equivalent to bare [V_u@5..V_u@11].  The DEFECT cavity
  // puts the cut INSIDE the walls (seam 8 = x8.5): gauging it maps
  // V_u@11 -> V_g@11, i.e. an asymmetric [V_u|V_g] cavity — genuine.
  console.log(`\nD probe x=8 u-component:`);
  probe('no-cavity control ',new Set(),null);
  probe('V_u walls only    ',new Set(),x=>(x===5||x===11)?2:0);
  probe('defect cavity     ',new Set([8]),x=>(x===5||x===11)?2:0);
}

console.log(`\nPE=${PE}  (link-defect convention: parity swap on cut crossings)`);
