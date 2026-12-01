// dirac-clock-int.mjs — Lorentz 1/gamma clock + integer bit-depth floor.
//
// Two falsifiable questions, partitioned by cell:
//
//   A. EXACT DISCRETE 1/gamma PROPER TIME (float reference)
//      On a positive-branch eigenpacket of the 1D checkerboard walk
//      W(k) = S(k) exp(-i mu tau_x), the Pauli expectations satisfy
//        <tau_z> = -v_g = -cos mu sin k / sin w
//        sqrt(<tau_x>^2 + <tau_y>^2) = sin mu / sin w = sqrt(1-v_g^2)
//      at EVERY (k,mu) — not just the continuum limit.  We measure
//      the local overlap <tau_x> = sum 2Re(psi_L* psi_R) and the
//      global coherence |sum 2 psi_L* psi_R| against the exact curve:
//      proper time Delta tau/Delta t = 1/gamma = sqrt(1 - v_g^2).
//      A2 cross-checks the same identity on the 3D FCC walk's
//      eigenpackets (W4 Bloch eigenvectors extracted by projecting
//      the Hermitian eigenspace with (W - e^{+iw}I)).
//
//   B. SIGNED FIXED-POINT BIT-DEPTH FLOOR  (B = 6..16)
//      Quantize the 1D walk to B-bit signed ints, scale S = 2^(B-2):
//        acc = c_fp*x + s_fp*y   (wide integer MAC)
//        out = trunc_to_zero(acc / S), clamp [-(2^(B-1))+1, 2^(B-1)-1]
//      Coefficients are guarded to keep the map a contraction:
//      c_fp^2 + s_fp^2 <= S^2 (else trunc-to-0 cannot mint norm).
//      Energy seal: E_wave = sum(int^2), Delta E booked to heat.
//      Gates: (1) Delta E >= 0 every tick + resid == 0;
//             (2) floor-shift (>> (B-2)) control counts norm-minting;
//             (3) coherence threshold — v_g, 1/gamma mixing, k=0
//             clock FFT, heat drain — vs bit depth.
//
//   C. 3D FCC int16 SPOT-CHECK (D=32, B=16, S=16384 = "16 bytes/site")
//      Quantized coin + all 6 substeps with trunc-to-0 heat booking;
//      checks Delta E, resid==0, the 2mu clock, and the cone front.
//
// Usage: node script/rellink/dirac-clock-int.mjs [--cell=ABC]
//        [--L=1024] [--T=200] [--D=32] [--mu=0.3]
import {eigVec} from './lib/rlcore.mjs';

const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABC');
const PI=Math.PI,MU=+arg('mu',0.3);

// ==================== 1D checkerboard float walk ====================
const L1=+arg('L',1024),T=+arg('T',200);
const mk=()=>({Lr:new Float64Array(L1),Li:new Float64Array(L1),
              Rr:new Float64Array(L1),Ri:new Float64Array(L1)});
function step1(st,mu){
  const{Lr,Li,Rr,Ri}=st,c=Math.cos(mu),s=Math.sin(mu);
  for(let x=0;x<L1;x++){const lr=Lr[x],li=Li[x],rr=Rr[x],ri=Ri[x];
    Lr[x]=c*lr+s*ri;Li[x]=c*li-s*rr;
    Rr[x]=c*rr+s*li;Ri[x]=c*ri-s*lr;}
  const a=Lr.slice(),b=Li.slice(),u=Rr.slice(),v=Ri.slice();
  for(let x=0;x<L1;x++){
    Lr[(x+L1-1)%L1]=a[x];Li[(x+L1-1)%L1]=b[x];
    Rr[(x+1)%L1]=u[x];    Ri[(x+1)%L1]=v[x];}
}
const stats1=st=>{let n=0,cx=0,nL=0;
  for(let x=0;x<L1;x++){const p=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;
    n+=p;nL+=st.Lr[x]**2+st.Li[x]**2;cx+=p*((x+L1/2)%L1-L1/2);}
  return{n,nL,cx:n>0?cx/n:0};};
// L/R Pauli overlaps: tx = <tau_x>, coh = |<tau_x>+i<tau_y>|
const coh1=st=>{let n=0,xr=0,xi=0;
  for(let x=0;x<L1;x++){const lr=st.Lr[x],li=st.Li[x],rr=st.Rr[x],ri=st.Ri[x];
    n+=lr*lr+li*li+rr*rr+ri*ri;
    xr+=2*(lr*rr+li*ri);xi+=2*(lr*ri-li*rr);}
  return{tx:xr/n,coh:Math.hypot(xr,xi)/n};};
// positive-branch eigenvector v=(1,rho)/norm, eigenphase +w
const eigvec1=(k,mu)=>{const c=Math.cos(mu),s=Math.sin(mu),
  w=Math.acos(Math.max(-1,Math.min(1,c*Math.cos(k))));
  const lamR=Math.cos(w),lamI=-Math.sin(w);
  const Ar=c*Math.cos(k),Ai=c*Math.sin(k);
  const Br=s*Math.sin(k),Bi=-s*Math.cos(k);
  const nr=lamR-Ar,ni=lamI-Ai,den=Br*Br+Bi*Bi;
  const rr=(nr*Br+ni*Bi)/den,ri=(ni*Br-nr*Bi)/den;
  const no=Math.sqrt(1+rr*rr+ri*ri);
  return{w,vLr:1/no,vLi:0,vRr:rr/no,vRi:ri/no};};
const seedPacket=(st,k,v,sig,x0)=>{let nrm=0;
  for(let x=0;x<L1;x++){const dx=((x+L1/2)%L1-L1/2)-x0,g=Math.exp(-dx*dx/(2*sig*sig));
    const ck=Math.cos(k*x),sk=Math.sin(k*x);
    st.Lr[x]=g*(ck*v.vLr-sk*v.vLi);st.Li[x]=g*(ck*v.vLi+sk*v.vLr);
    st.Rr[x]=g*(ck*v.vRr-sk*v.vRi);st.Ri[x]=g*(ck*v.vRi+sk*v.vRr);
    nrm+=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;}
  const iv=1/Math.sqrt(nrm);
  for(let x=0;x<L1;x++){st.Lr[x]*=iv;st.Li[x]*=iv;st.Rr[x]*=iv;st.Ri[x]*=iv;}};

// FFT peak helper (Hann window, detrended series)
const fftPeak=(ser)=>{const Tn=ser.length;
  const mean=ser.reduce((a,b)=>a+b,0)/Tn;
  let best=0,bk=0;
  for(let kk=1;kk<Tn/2;kk++){let re=0,im=0;
    for(let t=0;t<Tn;t++){const wnd=0.5-0.5*Math.cos(2*PI*t/Tn);
      re+=(ser[t]-mean)*wnd*Math.cos(2*PI*kk*t/Tn);
      im-=(ser[t]-mean)*wnd*Math.sin(2*PI*kk*t/Tn);}
    const p=re*re+im*im;if(p>best){best=p;bk=kk;}}
  return 2*PI*bk/Tn;};

/* ==================== Cell A. discrete 1/gamma ==================== */
if(CELLS.includes('A')){
  console.log('=== A1 discrete Lorentz clock: 1D checkerboard eigenpackets ===');
  console.log('   mu      k      v_meas   v_pred    |coh|_meas  sinw_pred  tx_meas  tx_pred');
  let worst=0;
  for(const mu of [0.10,0.30,0.60]){
    for(const k of [0.05,0.10,0.20,0.40,0.60]){
      const{w,...v}=eigvec1(k,mu);
      const st=mk();seedPacket(st,k,v,64,-200);
      const c0=stats1(st).cx,Td=120;
      for(let t=0;t<Td;t++)step1(st,mu);
      const vm=(stats1(st).cx-c0)/Td;
      const{tx,coh}=coh1(st);
      const sw=Math.sin(w);
      const vpred=Math.cos(mu)*Math.sin(k)/sw;
      const txp=Math.sin(mu)*Math.cos(k)/sw,cohp=sw>1e-9?Math.sin(mu)/sw:0;
      worst=Math.max(worst,Math.abs(coh-cohp));
      console.log(`   ${mu.toFixed(2)}   ${k.toFixed(2)}   ${vm.toFixed(5)}  ${vpred.toFixed(5)}   `+
        `${coh.toFixed(5)}   ${cohp.toFixed(5)}  ${tx.toFixed(5)}  ${txp.toFixed(5)}`);}
  }
  console.log(`   worst |coh| deviation from sin mu/sin w: ${worst.toExponential(2)}`);
  console.log('   1/gamma curve: sqrt(1-v^2) vs |coh|:');
  for(const mu of [0.10,0.30,0.60]){
    const row=[];
    for(const k of [0.10,0.30,0.50,0.70]){
      const{w,...v}=eigvec1(k,mu);
      const st=mk();seedPacket(st,k,v,64,-200);
      const c0=stats1(st).cx,Td=120;
      for(let t=0;t<Td;t++)step1(st,mu);
      const vm=(stats1(st).cx-c0)/Td;
      row.push(`v=${vm.toFixed(3)}->${coh1(st).coh.toFixed(3)}/`+
        `${Math.sqrt(Math.max(0,1-vm*vm)).toFixed(3)}`);}
    console.log(`   mu=${mu.toFixed(2)}  ${row.join('  ')}`);}

  // ---------- A2: 3D FCC eigenpacket cross-check ----------
  console.log('\n=== A2 cross-check: 3D FCC eigenpackets (W4 + mass coin) ===');
  const EAX=[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
  const NS=EAX.map(e=>e.map(v=>v/Math.SQRT2)),AX=[0,1,2,3,4,5];
  const I2=()=>({r:[1,0,0,1],i:[0,0,0,0]});
  const smul=(a,b)=>{const r=[0,0,0,0],i=[0,0,0,0];
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){let re=0,im=0;
      for(let z=0;z<2;z++){re+=a.r[x*2+z]*b.r[z*2+y]-a.i[x*2+z]*b.i[z*2+y];
        im+=a.r[x*2+z]*b.i[z*2+y]+a.i[x*2+z]*b.r[z*2+y];}
      r[x*2+y]=re;i[x*2+y]=im;}return{r,i};};
  const nexp=(n,t,s)=>{const c=Math.cos(t),g=s*Math.sin(t),[nx,ny,nz]=n;
    return{r:[c,g*ny,-g*ny,c],i:[g*nz,g*nx,g*nx,-g*nz]};};
  const WL=k=>{let W=I2();
    for(let i=AX.length-1;i>=0;i--){const a=AX[i];
      const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
      W=smul(nexp(NS[a],th,-1),W);}return W;};
  const WR=k=>{let W=I2();
    for(let i=AX.length-1;i>=0;i--){const a=AX[i];
      const th=k[0]*EAX[a][0]+k[1]*EAX[a][1]+k[2]*EAX[a][2];
      W=smul(nexp(NS[a],th,+1),W);}return W;};
  const W4=(k,mu)=>{const L=WL(k),R=WR(k),c=Math.cos(mu),s=Math.sin(mu);
    const r=new Float64Array(16),i=new Float64Array(16);
    for(let x=0;x<2;x++)for(let y=0;y<2;y++){
      r[x*4+y]=c*L.r[x*2+y];i[x*4+y]=c*L.i[x*2+y];
      r[x*4+2+y]=s*L.i[x*2+y];i[x*4+2+y]=-s*L.r[x*2+y];
      r[8+x*4+y]=s*R.i[x*2+y];i[8+x*4+y]=-s*R.r[x*2+y];
      r[8+x*4+2+y]=c*R.r[x*2+y];i[8+x*4+2+y]=c*R.i[x*2+y];}
    return{r,i};};
  // eigenpairs: eig of (W+Wd)/2 in real-8, then project to +w sector
  const eigW4=(k,mu)=>{const W=W4(k,mu);
    const A=Array.from({length:8},()=>new Float64Array(8));
    for(let x=0;x<4;x++)for(let y=0;y<4;y++){
      const hre=(W.r[x*4+y]+W.r[y*4+x])/2,him=(W.i[x*4+y]-W.i[y*4+x])/2;
      A[x][y]=hre;A[x][y+4]=-him;A[x+4][y]=him;A[x+4][y+4]=hre;}
    const ev=eigVec(A);
    // W * u (u = complex 4-vector from real-8 eigenvector)
    const Wmul=u=>{const o={r:new Float64Array(4),i:new Float64Array(4)};
      for(let x=0;x<4;x++)for(let y=0;y<4;y++){
        o.r[x]+=W.r[x*4+y]*u.r[y]-W.i[x*4+y]*u.i[y];
        o.i[x]+=W.r[x*4+y]*u.i[y]+W.i[x*4+y]*u.r[y];}
      return o;};
    const out=[];
    const seen=new Set();
    for(let j=0;j<8;j++){
      const w=Math.acos(Math.max(-1,Math.min(1,ev.values[j])));
      const tag=w.toFixed(9);if(seen.has(tag))continue;
      const u={r:Float64Array.from(ev.vectors[j].slice(0,4)),
               i:Float64Array.from(ev.vectors[j].slice(4,8))};
      // v+ = (W - e^{+iw}) u : projects out the -w component
      const Wu=Wmul(u),v={r:new Float64Array(4),i:new Float64Array(4)};
      const cr=Math.cos(w),ci=Math.sin(w);   // e^{+iw}
      let nrm=0;
      for(let x=0;x<4;x++){
        v.r[x]=Wu.r[x]-(cr*u.r[x]-ci*u.i[x]);
        v.i[x]=Wu.i[x]-(cr*u.i[x]+ci*u.r[x]);
        nrm+=v.r[x]**2+v.i[x]**2;}
      if(nrm<1e-6){seen.add(tag);continue;}   // u was pure -w; sibling covers it
      nrm=Math.sqrt(nrm);
      for(let x=0;x<4;x++){v.r[x]/=nrm;v.i[x]/=nrm;}
      // sanity: ||W v - e^{-iw} v|| should be ~0
      const Wv=Wmul(v);let err=0;
      for(let x=0;x<4;x++){
        const er=Wv.r[x]-(cr*v.r[x]+ci*v.i[x]);
        const ei=Wv.i[x]-(cr*v.i[x]-ci*v.r[x]);
        err+=er*er+ei*ei;}
      seen.add(tag);out.push({w,v,eigerr:Math.sqrt(err)});}
    return out;};
  // real-space grid (float) for the cross-check
  const Dg=+arg('D',32);
  const gsites=[],gIdx=new Map();
  for(let z=0;z<Dg;z++)for(let y=0;y<Dg;y++)for(let x=0;x<Dg;x++)
    if(((x+y+z)&1)===0){gIdx.set(x+','+y+','+z,gsites.length);gsites.push([x,y,z]);}
  const GN=gsites.length;
  const PAX=NS.map(n=>{const[nx,ny,nz]=n;
    return{pr:[(1+nz)/2,nx/2,nx/2,(1-nz)/2],pi:[0,-ny/2,ny/2,0]};});
  const pm=(P,b)=>{const[b0r,b0i,b1r,b1i]=b;return[
    P.pr[0]*b0r-P.pi[0]*b0i+P.pr[1]*b1r-P.pi[1]*b1i,
    P.pr[0]*b0i+P.pi[0]*b0r+P.pr[1]*b1i+P.pi[1]*b1r,
    P.pr[2]*b0r-P.pi[2]*b0i+P.pr[3]*b1r-P.pi[3]*b1i,
    P.pr[2]*b0i+P.pi[2]*b0r+P.pr[3]*b1i+P.pi[3]*b1r];};
  const gat=(x,y,z)=>gIdx.get(((x%Dg)+Dg)%Dg+','+((y%Dg)+Dg)%Dg+','+((z%Dg)+Dg)%Dg);
  const gstep=(p,mu)=>{const c=Math.cos(mu),s=Math.sin(mu);
    for(let x=0;x<GN;x++){const b=x*8;
      for(let t=0;t<4;t+=2){const lr=p[b+t],li=p[b+t+1],rr=p[b+4+t],ri=p[b+4+t+1];
        p[b+t]=c*lr+s*ri;p[b+t+1]=c*li-s*rr;
        p[b+4+t]=c*rr+s*li;p[b+4+t+1]=c*ri-s*lr;}}
    for(let i=AX.length-1;i>=0;i--){const a=AX[i],e=EAX[a],P=PAX[a];
      const Pm={pr:[1-P.pr[0],-P.pr[1],-P.pr[2],1-P.pr[3]],
                pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};
      const out=new Float64Array(GN*8);
      for(let s=0;s<GN;s++){const[x,y,z]=gsites[s];
        const mi=gat(x-e[0],y-e[1],z-e[2]),pi=gat(x+e[0],y+e[1],z+e[2]);
        const a1=pm(P,p.slice(mi*8,mi*8+4)),b1=pm(Pm,p.slice(pi*8,pi*8+4));
        const a2=pm(P,p.slice(pi*8+4,pi*8+8)),b2=pm(Pm,p.slice(mi*8+4,mi*8+8));
        for(let t=0;t<4;t++){out[s*8+t]=a1[t]+b1[t];out[s*8+4+t]=a2[t]+b2[t];}}
      p.set(out);}
    return p;};
  const gcoh=p=>{let n=0,xr=0,xi=0;
    for(let s=0;s<GN;s++){const b=s*8;
      for(let a=0;a<2;a++){const lr=p[b+a*2],li=p[b+a*2+1],rr=p[b+4+a*2],ri=p[b+4+a*2+1];
        n+=lr*lr+li*li+rr*rr+ri*ri;xr+=2*(lr*rr+li*ri);xi+=2*(lr*ri-li*rr);}}
    return Math.hypot(xr,xi)/n;};
  const gcx=p=>{let n=0,cx=0;
    for(let s=0;s<GN;s++){const[x]=gsites[s];let pp=0;
      for(let t=0;t<8;t++)pp+=p[s*8+t]**2;n+=pp;
      let c=x-Dg/2;if(c>Dg/2)c-=Dg;if(c<-Dg/2)c+=Dg;cx+=pp*c;}
    return n>0?cx/n:0;};
  console.log('   mu      k      w      v_meas    |coh|_meas  sinmu/sinw');
  for(const k0 of [0.05,0.15,0.30]){
    for(const{w,v,eigerr} of eigW4([k0,0,0],MU)){
      const psi=new Float64Array(GN*8);let nrm=0;
      for(let s=0;s<GN;s++){const[x,y,z]=gsites[s];
        const r2=(x-Dg/2)**2+(y-Dg/2)**2+(z-Dg/2)**2;
        const g=Math.exp(-r2/50),ph=k0*x;
        for(let c=0;c<4;c++){
          const re=v.r[c],im=v.i[c];
          psi[s*8+c*2]=g*(Math.cos(ph)*re-Math.sin(ph)*im);
          psi[s*8+c*2+1]=g*(Math.cos(ph)*im+Math.sin(ph)*re);}
        for(let t=0;t<8;t++)nrm+=psi[s*8+t]**2;}
      const iv=1/Math.sqrt(nrm);for(let t=0;t<GN*8;t++)psi[t]*=iv;
      const c0=gcx(psi),coh0=gcoh(psi),Td=Math.min(6,Math.floor(Dg/8));
      for(let t=0;t<Td;t++)gstep(psi,MU);
      const vm=(gcx(psi)-c0)/Td;
      console.log(`   ${MU.toFixed(2)}   ${k0.toFixed(2)}   ${w.toFixed(3)}   `+
        `${vm.toFixed(4)}   t0=${coh0.toFixed(4)} t${Td}=${gcoh(psi).toFixed(4)}  `+
        `pred=${(Math.sin(MU)/Math.sin(w)).toFixed(5)}  eerr=${eigerr.toExponential(1)}`);}
  }
}

/* ==================== Cell B. integer bit-depth floor ==================== */
if(CELLS.includes('B')){
  console.log('\n=== B fixed-point bit-depth sweep (1D checkerboard, mu=' + MU + ') ===');
  // build an integer walk at bit-depth B.  mode: 'trunc' | 'floor'
  const iwalk=(B,mode)=>{
    const S=1<<(B-2),LO=-(1<<(B-1))+1,HI=(1<<(B-1))-1;
    let cf=Math.round(Math.cos(MU)*S),sf=Math.round(Math.sin(MU)*S);
    // contraction guard: the 2x2 rotation must not expand norm
    while(cf*cf+sf*sf>S*S){
      if(Math.abs(cf)>=Math.abs(sf))cf-=Math.sign(cf);else sf-=Math.sign(sf);}
    const div=mode==='trunc'?Math.trunc:Math.floor;
    const q=v=>{const o=div(v/S);return o<LO?LO:o>HI?HI:o;};
    const st={Lr:new Int32Array(L1),Li:new Int32Array(L1),
              Rr:new Int32Array(L1),Ri:new Int32Array(L1)};
    const coin=()=>{const{Lr,Li,Rr,Ri}=st;
      for(let x=0;x<L1;x++){const lr=Lr[x],li=Li[x],rr=Rr[x],ri=Ri[x];
        Lr[x]=q(cf*lr+sf*ri);Li[x]=q(cf*li-sf*rr);
        Rr[x]=q(cf*rr+sf*li);Ri[x]=q(cf*ri-sf*lr);}};
    const shift=()=>{const{Lr,Li,Rr,Ri}=st;
      const a=Lr.slice(),b=Li.slice(),u=Rr.slice(),v=Ri.slice();
      for(let x=0;x<L1;x++){
        Lr[(x+L1-1)%L1]=a[x];Li[(x+L1-1)%L1]=b[x];
        Rr[(x+1)%L1]=u[x];    Ri[(x+1)%L1]=v[x];}};
    const E=()=>{let e=0;
      for(let x=0;x<L1;x++)e+=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;
      return e;};
    const stats=()=>{let n=0,cx=0,nL=0;
      for(let x=0;x<L1;x++){const p=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;
        n+=p;nL+=st.Lr[x]**2+st.Li[x]**2;cx+=p*((x+L1/2)%L1-L1/2);}
      return{n,nL,cx:n>0?cx/n:0};};
    const coh=()=>{let n=0,xr=0,xi=0;
      for(let x=0;x<L1;x++){const lr=st.Lr[x],li=st.Li[x],rr=st.Rr[x],ri=st.Ri[x];
        n+=lr*lr+li*li+rr*rr+ri*ri;
        xr+=2*(lr*rr+li*ri);xi+=2*(lr*ri-li*rr);}
      return n>0?Math.hypot(xr,xi)/n:0;};
    return{st,coin,shift,E,stats,coh,S,cf,sf,q};};

  console.log('   B    c_fp s_fp | clock_w(2mu) | v_g      |coh|    heat/E0  minDE  resid | floor: mint-ticks');
  for(const B of [6,8,10,12,14,16]){
    const rows=[];
    for(const mode of ['trunc','floor']){
      const w=iwalk(B,mode);
      // (a) clock: uniform pure-L seed
      for(let x=0;x<L1;x++)w.st.Lr[x]=Math.round(w.S*0.7);
      const E0=w.E();let heat=0,minDE=0,mint=0;
      const ser=[];
      for(let t=0;t<T;t++){const e0=w.E();
        w.coin();w.shift();const dE=e0-w.E();
        heat+=dE;if(dE<0)mint++;if(dE<minDE)minDE=dE;
        const s=w.stats();ser.push(s.n>0?s.nL/s.n:0);}
      const resid=E0-(w.E()+heat);
      // (b) eigenpacket drift + coherence
      const w2=iwalk(B,mode);
      const{w:om,...vv}=eigvec1(0.30,MU);
      {const sig=64;let nrm=0;
       for(let x=0;x<L1;x++){const dx=((x+L1/2)%L1-L1/2)+200,g=Math.exp(-dx*dx/(2*sig*sig));
         const ck=Math.cos(0.3*x),sk=Math.sin(0.3*x);
         w2.st.Lr[x]=Math.round(w2.S*g*(ck*vv.vLr-sk*vv.vLi));
         w2.st.Li[x]=Math.round(w2.S*g*(ck*vv.vLi+sk*vv.vLr));
         w2.st.Rr[x]=Math.round(w2.S*g*(ck*vv.vRr-sk*vv.vRi));
         w2.st.Ri[x]=Math.round(w2.S*g*(ck*vv.vRi+sk*vv.vRr));
         nrm+=w2.st.Lr[x]**2+w2.st.Li[x]**2+w2.st.Rr[x]**2+w2.st.Ri[x]**2;}
       const tgt=Math.round(w2.S*w2.S*0.5),sc=Math.sqrt(tgt/nrm);
       for(let x=0;x<L1;x++){w2.st.Lr[x]=Math.round(w2.st.Lr[x]*sc);
         w2.st.Li[x]=Math.round(w2.st.Li[x]*sc);
         w2.st.Rr[x]=Math.round(w2.st.Rr[x]*sc);
         w2.st.Ri[x]=Math.round(w2.st.Ri[x]*sc);}}
      const cc0=w2.stats().cx;
      for(let t=0;t<120;t++){w2.coin();w2.shift();}
      const vm=(w2.stats().cx-cc0)/120;
      const cohE=w2.coh();
      rows.push({mode,clk:fftPeak(ser),vm,cohE,
        heatFrac:heat/E0,minDE,mint,resid,cf:w.cf,sf:w.sf});}
    const[t,f]=rows;
    console.log(`   ${String(B).padStart(2)}  ${String(t.cf).padStart(4)} ${String(t.sf).padStart(4)} |`+
      ` ${t.clk.toFixed(4)} (${(2*MU).toFixed(4)}) | ${t.vm.toFixed(4)} | ${t.cohE.toFixed(4)} |`+
      ` ${(t.heatFrac).toFixed(4)} | ${String(t.minDE).padStart(4)} | ${t.resid} | mint-ticks=${f.mint} clk=${f.clk.toFixed(4)}`);}
}

/* ==================== Cell C. 3D FCC int16 ==================== */
if(CELLS.includes('C')){
  console.log('\n=== C 3D FCC int16 spot-check (D=' + (+arg('D',32)) + ', mu=' + MU + ') ===');
  const Dg=+arg('D',32),B=16,S=1<<(B-2),LO=-(1<<(B-1))+1,HI=(1<<(B-1))-1;
  const EAX=[[1,1,0],[1,-1,0],[1,0,1],[1,0,-1],[0,1,1],[0,1,-1]];
  const NS=EAX.map(e=>e.map(v=>v/Math.SQRT2)),AX=[0,1,2,3,4,5];
  const sites3=[],sIdx=new Map();
  for(let z=0;z<Dg;z++)for(let y=0;y<Dg;y++)for(let x=0;x<Dg;x++)
    if(((x+y+z)&1)===0){sIdx.set(x+','+y+','+z,sites3.length);sites3.push([x,y,z]);}
  const N3=sites3.length;
  const at3=(x,y,z)=>sIdx.get(((x%Dg)+Dg)%Dg+','+((y%Dg)+Dg)%Dg+','+((z%Dg)+Dg)%Dg);
  const q3=v=>{const o=Math.trunc(v/S);return o<LO?LO:o>HI?HI:o;};
  let cf3=Math.round(Math.cos(MU)*S),sf3=Math.round(Math.sin(MU)*S);
  while(cf3*cf3+sf3*sf3>S*S){
    if(Math.abs(cf3)>=Math.abs(sf3))cf3-=Math.sign(cf3);else sf3-=Math.sign(sf3);}
  // symmetric quantized projectors: dz/dx/dy = trunc(n*S/2) keeps
  // P + Pm = S*I exact and P - Pm traceless with op-norm <= S, so the
  // rounded-coefficient shift symbol stays a contraction at every k.
  const PAXI=NS.map(n=>{const[nx,ny,nz]=n;
    const f=v=>Math.trunc(v*S/2);
    const dz=f(nz),dx=f(nx),dy=f(ny);
    return{pr:[S/2+dz,dx,dx,S/2-dz],pi:[0,-dy,dy,0]};});
  // accumulate P*b into acc[4] (wide int products — max |acc| ~3e9
  // exceeds int32: JS doubles hold it exact; a C port needs int64)
  const accI=(P,b,acc)=>{
    acc[0]+=P.pr[0]*b[0]-P.pi[0]*b[1]+P.pr[1]*b[2]-P.pi[1]*b[3];
    acc[1]+=P.pr[0]*b[1]+P.pi[0]*b[0]+P.pr[1]*b[3]+P.pi[1]*b[2];
    acc[2]+=P.pr[2]*b[0]-P.pi[2]*b[1]+P.pr[3]*b[2]-P.pi[3]*b[3];
    acc[3]+=P.pr[2]*b[1]+P.pi[2]*b[0]+P.pr[3]*b[3]+P.pi[3]*b[2];};
  const coinI=st=>{for(let s=0;s<N3;s++){const b=s*8;
    for(let t=0;t<4;t+=2){const lr=st[b+t],li=st[b+t+1],rr=st[b+4+t],ri=st[b+4+t+1];
      st[b+t]=q3(cf3*lr+sf3*ri);st[b+t+1]=q3(cf3*li-sf3*rr);
      st[b+4+t]=q3(cf3*rr+sf3*li);st[b+4+t+1]=q3(cf3*ri-sf3*lr);}}};
  const substepI=(st,a)=>{
    const out=new Int32Array(N3*8),P=PAXI[a],e=EAX[a];
    const Pm={pr:[S-P.pr[0],-P.pr[1],-P.pr[2],S-P.pr[3]],
              pi:[-P.pi[0],-P.pi[1],-P.pi[2],-P.pi[3]]};
    for(let s=0;s<N3;s++){const[x,y,z]=sites3[s];
      const mi=at3(x-e[0],y-e[1],z-e[2]),pi=at3(x+e[0],y+e[1],z+e[2]);
      if(mi===undefined||pi===undefined)continue;
      // wide-accumulate P*u + Pm*w, then ONE trunc-to-0 division:
      // truncating the two summands separately can overshoot by 1
      // LSB on opposite-sign fractions and mint norm.
      const aL=[0,0,0,0],aR=[0,0,0,0];
      accI(P, st.slice(mi*8,mi*8+4),aL);accI(Pm,st.slice(pi*8,pi*8+4),aL);
      accI(P, st.slice(pi*8+4,pi*8+8),aR);accI(Pm,st.slice(mi*8+4,mi*8+8),aR);
      for(let t=0;t<4;t++){out[s*8+t]=q3(aL[t]);out[s*8+4+t]=q3(aR[t]);}}
    return out;};
  const E3=st=>{let e=0;for(let t=0;t<N3*8;t++)e+=st[t]*st[t];return e;};
  const nL3=st=>{let n=0,l=0;
    for(let s=0;s<N3;s++){const b=s*8;
      n+=st[b]**2+st[b+1]**2+st[b+2]**2+st[b+3]**2+st[b+4]**2+st[b+5]**2+st[b+6]**2+st[b+7]**2;
      l+=st[b]**2+st[b+1]**2+st[b+2]**2+st[b+3]**2;}
    return{l,n};};
  const stepI=st=>{coinI(st);
    for(let i=AX.length-1;i>=0;i--)st.set(substepI(st,AX[i]));};

  // (1) seal + clock: uniform pure-L seed
  const st=new Int32Array(N3*8);
  for(let s=0;s<N3;s++)st[s*8]=Math.round(S*0.7);
  const E0=E3(st);let heat=0,minDE=0,badTicks=0;
  const ser=[];
  for(let t=0;t<T;t++){const e0=E3(st);
    stepI(st);const dE=e0-E3(st);
    heat+=dE;if(dE<minDE)minDE=dE;if(dE<0)badTicks++;
    const{l,n}=nL3(st);ser.push(n>0?l/n:0);}
  const resid=E0-(E3(st)+heat);
  console.log(`   seal: E0=${E0}  heat=${heat}  resid=${resid}  minDE=${minDE}  `+
    `DE<0 ticks=${badTicks}/${T}  (cf=${cf3},sf=${sf3})`);
  console.log(`   clock: FFT peak w=${fftPeak(ser).toFixed(4)}  (2mu=${(2*MU).toFixed(4)})`);

  // (2) cone front: delta seed, farthest occupied site + dE monitor
  const st2=new Int32Array(N3*8);
  const c0=sIdx.get((Dg/2)+','+(Dg/2)+','+(Dg/2));
  st2[c0*8]=Math.round(S*0.9);
  let h2=0,mDE2=0,bad2=0;
  for(let t=1;t<=8;t++){const e0=E3(st2);
    stepI(st2);const dE=e0-E3(st2);
    h2+=dE;if(dE<mDE2)mDE2=dE;if(dE<0)bad2++;
    if(t===4||t===8){
      let rmax=0;
      for(let s=0;s<N3;s++){let p=0;
        for(let u=0;u<8;u++)p+=st2[s*8+u]**2;
        if(p>S){const[x,y,z]=sites3[s];
          const r=Math.sqrt((x-Dg/2)**2+(y-Dg/2)**2+(z-Dg/2)**2);
          if(r>rmax)rmax=r;}}
      console.log(`   front: t=${t}  r_max=${rmax.toFixed(1)}  (cone 2*sqrt2*t=${(2*Math.SQRT2*t).toFixed(1)})`);}}
  console.log(`   delta-seed seal: minDE=${mDE2}  DE<0 ticks=${bad2}/8`);

  // (3) contractivity stress: uniform random int state
  let rs=123456789;
  const rr=()=>{rs=(rs*1103515245+12345)&0x7fffffff;return rs/0x7fffffff;};
  const st3=new Int32Array(N3*8);
  for(let i=0;i<N3*8;i++)st3[i]=Math.floor(rr()*2*HI)-HI;
  let bad3=0,mDE3=0;
  for(let t=0;t<20;t++){const e0=E3(st3);stepI(st3);const dE=e0-E3(st3);
    if(dE<mDE3)mDE3=dE;if(dE<0)bad3++;}
  console.log(`   noise stress: minDE=${mDE3}  DE<0 ticks=${bad3}/20 (random ±HI state)`);
}
