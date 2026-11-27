// rlcore.mjs — shared 2O frame-register core for the rel-link family.
// Tables extracted verbatim from rel-link-1.mjs (frozen at be2de9a):
// the frozen baseline keeps its own inline copies as the control, so
// any drift here shows up as a mismatch against it, not silent rot.

// ---------- the binary octahedral group 2O (48 unit quaternions) ----------
// Layout: 0,1 = ±e (center) | 2..7 = ±i,±j,±k (order-4, face-π lifts)
// 8..19 = (±1±u)/√2 (order-8, face-±90 lifts) | 20..35 = (±1±i±j±k)/2
// (order-6, diagonal-120 lifts) | 36..47 = (±u±v)/√2 (order-4, edge-π lifts)
export const S2=Math.SQRT1_2, H=0.5;
export const EL=[];
EL.push([1,0,0,0],[-1,0,0,0]);                                    // 0,1
for(const ax of[1,2,3])for(const s of[1,-1]){const q=[0,0,0,0];q[ax]=s;EL.push(q);} // 2..7
for(const ax of[1,2,3])for(const s of[1,-1])for(const t of[1,-1]){const q=[s*S2,0,0,0];q[ax]=t*S2;EL.push(q);} // 8..19
for(let msk=0;msk<16;msk++)EL.push([msk&1?H:-H,msk&2?H:-H,msk&4?H:-H,msk&8?H:-H]); // 20..35
for(const [a,b] of[[1,2],[1,3],[2,3]])for(const s of[1,-1])for(const t of[1,-1]){const q=[0,0,0,0];q[a]=s*S2;q[b]=t*S2;EL.push(q);} // 36..47
if(EL.length!==48)throw new Error('2O enumeration failed: '+EL.length);
export const NE=1;                                   // index of -e (the shared sheet)
export const qmul=(p,q)=>[
  p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3],
  p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],
  p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1],
  p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
export const qconj=q=>[q[0],-q[1],-q[2],-q[3]];
export const nearest=q=>{let bi=-1,bd=1e9;for(let i=0;i<48;i++){let d=0;
  for(let c=0;c<4;c++)d=Math.max(d,Math.abs(q[c]-EL[i][c]));if(d<bd){bd=d;bi=i;}}
  if(bd>1e-6)throw new Error('non-closure: snap dist '+bd);
  return bi;};
// 48x48 Cayley table + inverse — every tick is an integer lookup
export const CAY=[],INV=[];
for(let a=0;a<48;a++){CAY[a]=[];for(let b=0;b<48;b++)CAY[a][b]=nearest(qmul(EL[a],EL[b]));}
for(let a=0;a<48;a++)INV[a]=nearest(qconj(EL[a]));
export const mul=(a,b)=>CAY[a][b];
// plane generators: circuit in xy->z(k), xz->y(j), yz->x(i)
export const GEN={xy:6,xz:4,yz:2};                    // +k=6, +j=4, +i=2
export const ord=g=>{let n=1,f=g;while(f!==0){f=mul(f,g);n++;if(n>16)return -1;}return n;};

// ---------- FCC edge graph ----------
export const EDGES=[[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
                    [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
                    [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
// edge-π gauge: direction c carries the 180°-rotation lift about ITS
// OWN axis.  Opposite directions are automatically inverses.
export const GAUGE=[36,39,37,38, 40,43,41,42, 44,47,45,46];
export const PLAQ={
  xy:[[1,1,0],[-1,1,0],[-1,-1,0],[1,-1,0]],
  xz:[[1,0,1],[-1,0,1],[-1,0,-1],[1,0,-1]],
  yz:[[0,1,1],[0,-1,1],[0,-1,-1],[0,1,-1]]};
export const TRIS=[
  [[1,1,0],[-1,0,1],[0,-1,-1]],
  [[1,1,0],[0,-1,1],[-1,0,-1]]];
export const edgeIdx=v=>{for(let i=0;i<12;i++)if(EDGES[i][0]===v[0]&&EDGES[i][1]===v[1]&&EDGES[i][2]===v[2])return i;return -1;};
export const holo=path=>{let f=0;for(const mv of path)f=mul(f,GAUGE[edgeIdx(mv)]);return f;};

// real 4x4 matrix of quaternion left-multiplication by q
export const Lq=q=>[
  [q[0],-q[1],-q[2],-q[3]],
  [q[1],q[0],-q[3],q[2]],
  [q[2],q[3],q[0],-q[1]],
  [q[3],-q[2],q[1],q[0]]];

// sheet partner of f (the −e doublet) and sheet bit convention:
// s(f)=+1 on the lower index of each {f,−f} pair, −1 on the upper.
export const partner=f=>mul(NE,f);
export const sheetBit=f=>(f<partner(f)?1:-1);
// 24 orientation doublet classes: index 0..23 by min(f,−f) rank.
export const DCLASS=(()=>{const m=new Map();let n=0;
  for(let f=0;f<48;f++){const d=Math.min(f,partner(f));
    if(!m.has(d))m.set(d,n++);}
  return f=>m.get(Math.min(f,partner(f)));})();

// ---------- gauged-operator linear algebra (spectral sector) ----------
// weighted adjacency -> real symmetric operator on n quaternions
export const mkOp=(adj,useGauge)=>{
  const n=adj.length;
  const M=Array.from({length:4*n},()=>new Float64Array(4*n));
  for(let x=0;x<n;x++){
    for(let r=0;r<4;r++)M[4*x+r][4*x+r]=adj[x].reduce((s,o)=>s+(o.w||1),0);
    for(const {j,c,w} of adj[x]){
      const U=Lq(useGauge?EL[GAUGE[c]]:[1,0,0,0]),ww=w||1;
      for(let r=0;r<4;r++)for(let s=0;s<4;s++)M[4*x+r][4*j+s]-=ww*U[r][s];
    }
  }
  return M;
};
// Jacobi eigensolver for real symmetric n x n — returns eigenvalues
// AND eigenvectors (columns of V), needed for projector reads.
export const eigVec=A=>{
  const n=A.length,a=A.map(r=>Float64Array.from(r));
  const V=Array.from({length:n},(_,i)=>{const r=new Float64Array(n);r[i]=1;return r;});
  for(let sweep=0;sweep<200;sweep++){
    let off=0;
    for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
      const apq=a[p][q];if(Math.abs(apq)<1e-13)continue;
      const th=(a[q][q]-a[p][p])/(2*apq);
      const t=th===0?1:Math.sign(th)/(Math.abs(th)+Math.sqrt(th*th+1));
      const cs=1/Math.sqrt(t*t+1),sn=t*cs;
      for(let k=0;k<n;k++){const akp=a[k][p],akq=a[k][q];
        a[k][p]=cs*akp-sn*akq;a[k][q]=sn*akp+cs*akq;
        const vkp=V[k][p],vkq=V[k][q];
        V[k][p]=cs*vkp-sn*vkq;V[k][q]=sn*vkp+cs*vkq;}
      for(let k=0;k<n;k++){const apk=a[p][k],aqk=a[q][k];
        a[p][k]=cs*apk-sn*aqk;a[q][k]=sn*apk+cs*aqk;}
      off+=apq*apq;
    }
    if(off<1e-20)break;
  }
  const idx=[...Array(n).keys()].sort((x,y)=>a[x][x]-a[y][y]);
  return {values:idx.map(i=>a[i][i]),
    vectors:idx.map(i=>Array.from({length:n},(_,k)=>V[k][i]))};
};
export const cluster=ev=>{const out=[];let i=0;
  while(i<ev.length){let j=i+1;
    while(j<ev.length&&Math.abs(ev[j]-ev[i])<1e-6*(1+Math.abs(ev[i])))j++;
    out.push([ev.slice(i,j).reduce((s,v)=>s+v,0)/(j-i),j-i,i]);i=j;}
  return out;};                                        // [lambda, mult, firstIdx]

// cuboctahedral shell adjacency (12 FCC edge vectors, perimeter edges)
export const SHELL=EDGES.map(e=>[e[0],e[1],e[2]]);
export const shellAdj=()=>{const sAdj=SHELL.map(()=>[]);
  for(let a=0;a<12;a++)for(let b=a+1;b<12;b++){
    const d=[SHELL[b][0]-SHELL[a][0],SHELL[b][1]-SHELL[a][1],SHELL[b][2]-SHELL[a][2]];
    const c=edgeIdx(d);
    if(c>=0){sAdj[a].push({j:b,c});sAdj[b].push({j:a,c:c^1});}
  }return sAdj;};
// 13-site FCC ball: core vertex + radial edge-π bonds, weight W
export const ballAdj=(W=2)=>{const sAdj=shellAdj().map(s=>s.map(o=>({...o})));
  sAdj.push([]);
  for(let x=0;x<12;x++){
    const c0=edgeIdx(SHELL[x]);
    sAdj[x].push({j:12,c:c0^1,w:W});
    sAdj[12].push({j:x,c:c0,w:W});
  }return sAdj;};
