// bvcore.mjs — the O_h^D = 2O × C2 register (the locked "2Oh"
// convention) built on rlcore's frozen 2O tables.
// Elements: 96 pairs (g, p) with g in 2O (index 0..47) and
// p in {0,1}; product (g,p)(h,q) = (g·h, p^q^) since P is CENTRAL
// and P² = +e.  Element index = 2*g + p, so P = index 1.
// Split: {Gamma_g, Gamma_u} parity pairs — rep(g,p) = p ? -R(g) : R(g).
import {CAY,INV,mul} from './rlcore.mjs';

export const BVCAY=[],BVINV=[];
for(let a=0;a<96;a++){BVCAY[a]=[];for(let b=0;b<96;b++){
  const ga=a>>1,pa=a&1,gb=b>>1,pb=b&1;
  BVCAY[a][b]=(CAY[ga][gb]<<1)|(pa^pb);}}
for(let a=0;a<96;a++){const g=a>>1,p=a&1;
  BVINV[a]=(INV[g]<<1)|p;}                // (g,p)^-1 = (g^-1, p) since P²=+e

export const bmul=(a,b)=>BVCAY[a][b];
export const PE=1;                        // P = (e,1) — the central inversion
export const bord=g=>{let n=1,f=g;while(f!==0){f=bmul(f,g);n++;if(n>24)return -1;}return n;};
export const parBit=g=>g&1;               // the C2 factor
export const grp=g=>g>>1;                 // the 2O factor

// ---- subgroup machinery on arbitrary order-N table ----
// subset as a pair of BigInt words or plain BigInt bitmask
export const maskOf=els=>{let m=0n;for(const e of els)m|=1n<<BigInt(e);return m;};
export const elsOf=m=>{const out=[];let i=0,mm=m;while(mm){if(mm&1n)out.push(i);mm>>=1n;i++;}return out;};
// closure of a subset under the table — BFS until stable
export const closure=(seed,TAB,N)=>{
  let S=maskOf(seed)|1n;                  // always contains identity
  let changed=true;
  while(changed){changed=false;
    const els=elsOf(S);
    for(const a of els)for(const b of els){
      const c=TAB[a][b];
      if(!(S>>BigInt(c)&1n)){S|=1n<<BigInt(c);changed=true;}}
  }
  return S;};
// all subgroups: seed with singletons, saturate under +element closure
export const subgroups=(TAB,N)=>{
  const seen=new Set();const out=[];
  const push=m=>{const k=m.toString();if(!seen.has(k)){seen.add(k);out.push(m);}};
  push(1n);
  for(let g=0;g<N;g++)push(closure([g],TAB,N));
  let qi=1;
  while(qi<out.length){
    const S=out[qi++];const els=elsOf(S);
    for(let g=0;g<N;g++){
      if(S>>BigInt(g)&1n)continue;
      push(closure([...els,g],TAB,N));}}
  return out;};
// left cosets of subgroup S (bitmask): partition of the group
export const cosets=(S,TAB,N)=>{
  const seen=new Uint8Array(N);const out=[];
  for(let g=0;g<N;g++){if(seen[g])continue;
    const c=[];const sels=elsOf(S);
    for(const h of sels){const c2=TAB[g][h];seen[c2]=1;c.push(c2);}
    out.push(c);}
  return out;};
// character of 2O ≅ S4 sign (permutation parity on the 4 body
// diagonals) — the nontrivial order-2 quotient; kernel = 2T (24 els).
// Computed combinatorially: chi(g) = +1 iff g maps to even perm.
// 2O -> O ≅ S4 via rotation action on {d1..d4} diagonals.
export const chi2O=(EL)=>{
  const D=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];   // 4 diagonals
  const qrot=(q,v)=>{const u=[0,v[0],v[1],v[2]];
    const r=[q[0],-q[1],-q[2],-q[3]];
    const t=[0,0,0,0];
    // q*u*q^-1 via qmul
    const qmul=(p,s)=>[
      p[0]*s[0]-p[1]*s[1]-p[2]*s[2]-p[3]*s[3],
      p[0]*s[1]+p[1]*s[0]+p[2]*s[3]-p[3]*s[2],
      p[0]*s[2]-p[1]*s[3]+p[2]*s[0]+p[3]*s[1],
      p[0]*s[3]+p[1]*s[2]-p[2]*s[1]+p[3]*s[0]];
    const w=qmul(qmul(q,u),r);return[w[1],w[2],w[3]];};
  const chi=new Int8Array(48);
  for(let i=0;i<48;i++){
    // permutation of the 4 diagonals (as unoriented lines)
    const perm=[];
    for(const d of D){
      const r=qrot(EL[i],d);
      let best=-1,bd=-1e9;
      for(let k=0;k<4;k++){           // diagonals are UNORIENTED lines: match |dot|
        const dd=Math.abs(r[0]*D[k][0]+r[1]*D[k][1]+r[2]*D[k][2]);
        if(dd>bd){bd=dd;best=k;}}
      perm.push(best);}
    // permutation parity
    let inv=0;for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)if(perm[a]>perm[b])inv++;
    chi[i]=(inv%2)?-1:1;}
  return chi;};
