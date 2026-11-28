// wave2.mjs — the Gamma6 wave sector shared algebra: C^2 spinors,
// the C^4 pair sector, exchange evolution, and CHSH readout.
// Lifted from rel-link-7/8 (which keep frozen inline copies for
// reproducibility of those runs); used by the ledger harnesses.
import {EL} from './rlcore.mjs';

export const cm=(re,im=0)=>({re,im});
export const cvec=n=>Array.from({length:n},()=>cm(0,0));
export const cmatvec=(A,v)=>A.map(r=>{let re=0,im=0;
  for(let j=0;j<v.length;j++){re+=r[j].re*v[j].re-r[j].im*v[j].im;
    im+=r[j].re*v[j].im+r[j].im*v[j].re;}return cm(re,im);});
export const cnorm=v=>Math.sqrt(v.reduce((s,x)=>s+x.re*x.re+x.im*x.im,0));
// spinor rep of 2O element g (the Gamma6 action)
export const u6=g=>{const q=EL[g];
  return[[cm(q[0],q[1]),cm(q[2],q[3])],[cm(-q[2],q[3]),cm(q[0],-q[1])]];};
// Kronecker product of complex matrices
export const pairOp=(U,V)=>{const n=U.length,m=V.length;
  const R=Array.from({length:n*m},()=>Array.from({length:n*m},()=>cm(0,0)));
  for(let i=0;i<n;i++)for(let j=0;j<m;j++)for(let k=0;k<n;k++)for(let l=0;l<m;l++)
    R[i*m+j][k*m+l]=cm(U[i][k].re*V[j][l].re-U[i][k].im*V[j][l].im,
                       U[i][k].re*V[j][l].im+U[i][k].im*V[j][l].re);
  return R;};
export const I2=[[cm(1),cm(0)],[cm(0),cm(1)]];

// |a> x |b> in C^4
export const tprod=(a,b)=>{
  const out=cvec(4);
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)
    out[i*2+j]=cm(a[i].re*b[j].re-a[i].im*b[j].im,
                  a[i].re*b[j].im+a[i].im*b[j].re);
  return out;};

export const concurrence=psi=>{
  const a=psi[0],b=psi[1],c=psi[2],d=psi[3];
  const re=a.re*d.re-a.im*d.im-(b.re*c.re-b.im*c.im);
  const im=a.re*d.im+a.im*d.re-(b.re*c.im+b.im*c.re);
  return 2*Math.hypot(re,im);};

// the 13-axis alphabet (2O-closed: faces, edges, diagonals of the cube)
export const sig=n=>[[cm(n[2]),cm(n[0],-n[1])],[cm(n[0],n[1]),cm(-n[2])]];
export const AX=[[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
          [0,1,1],[0,1,-1],[1,1,1],[1,1,-1],[1,-1,1],[-1,1,1]];
export const AN=AX.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);});
export const ANAME=['x','y','z','xy+','xy-','xz+','xz-','yz+','yz-','+++','++-','+-+','-++'];

export const Eab=(psi,a,b)=>{
  const w=cmatvec(pairOp(sig(AN[a]),sig(AN[b])),psi);
  return w.reduce((s,x,i)=>s+x.re*psi[i].re+x.im*psi[i].im,0);};
export const chshOn=(E,[a0,a1,b0,b1])=>
  Math.abs(E(a0,b0)+E(a0,b1)+E(a1,b0)-E(a1,b1));
export const argCHSH=E=>{let best=0,quad=null;
  for(let a0=0;a0<13;a0++)for(let a1=0;a1<13;a1++){if(a0===a1)continue;
    for(let b0=0;b0<13;b0++)for(let b1=0;b1<13;b1++){if(b0===b1)continue;
      const s=chshOn(E,[a0,a1,b0,b1]);
      if(s>best){best=s;quad=[a0,a1,b0,b1];}}}
  return{best,quad};};
export const maxCHSH=E=>argCHSH(E).best;

// per-wing marginal <sigma_n> over the 13-axis alphabet — the per-site
// observable that must stay flat for a maximally-entangled bond
export const marginal=(psi,wing)=>{
  const out=[];
  for(const n of AN){
    const U=wing==='A'?pairOp(sig(n),I2):pairOp(I2,sig(n));
    const w=cmatvec(U,psi);
    out.push(w.reduce((s,x,i)=>s+x.re*psi[i].re+x.im*psi[i].im,0));}
  return out;};

// exchange evolution: U(t) psi = e^{it}(cos 2t psi - i sin 2t SWAP psi)
// (Heisenberg H = sigma.sigma — the unique 2O-covariant 2-body term)
export const swp=psi=>[psi[0],psi[2],psi[1],psi[3]];
export const exch=(psi,t)=>{
  const c=Math.cos(2*t),s=Math.sin(2*t);
  const sw=swp(psi);
  return psi.map((x,i)=>{
    const re=c*x.re+s*sw[i].im;   // cos x - i sin sw
    const im=c*x.im-s*sw[i].re;
    return cm(re,im);});};
