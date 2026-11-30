// dirac-checkerboard.mjs — 1D chiral quantum walk = lattice Dirac zig-zag.
//
// Each site carries (L,R) in C^2 (the parity bispinor of rel-link-14,
// with L/R standing in for g/u).  Per tick:
//   coin  M(mu) = exp(-i mu tau_x)  — the tau_x defect operator used as
//                                   a uniform L<->R mass mixing
//   shift L -> x-1,  R -> x+1       — each half moves at v=1, always
//
// Operator: W(k) = diag(e^{-ik},e^{ik}) M(mu), det=1,
//   tr = 2 cos mu cos k  ->  dispersion cos w = cos mu cos k  (exact).
// Continuum limit: w = +-sqrt(k^2+mu^2) — Dirac, mass = mixing rate.
//
// Cells:
//   A. dispersion sweep: positive-branch eigenpacket drift v_g vs
//      exact v_g = cos mu sin k / sin w  — and vs Dirac k/sqrt(k^2+mu^2)
//   B. k=0 zitterbewegung clock: pure-L packet, total |L|^2(t)
//      oscillates at 2mu (FFT) while centroid stays put — the
//      mass-clock measured literally.
//   C. incoherent control (Kac telegrapher): same mu as a CLASSICAL
//      flip probability p=sin^2 mu on N walkers with dir +-1; sigma^2(t)
//      goes diffusive — the coherent C^2(+...)C^2 phase does the work.
//   D. max group velocity over k (the emergent light cone cap).
//
// Usage: node script/rellink/dirac-checkerboard.mjs [--cell=ABCD]
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');
let seed=(parseInt(process.env.RL_SEED||'0')||555);
const rnd=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;};

const L=+arg('L',1024),T=+arg('T',600);
const mk=()=>({Lr:new Float64Array(L),Li:new Float64Array(L),
              Rr:new Float64Array(L),Ri:new Float64Array(L)});

function step(st,mu){
  const {Lr,Li,Rr,Ri}=st,c=Math.cos(mu),s=Math.sin(mu);
  for(let x=0;x<L;x++){const lr=Lr[x],li=Li[x],rr=Rr[x],ri=Ri[x];
    Lr[x]=c*lr+s*ri;Li[x]=c*li-s*rr;   // cL - i s R
    Rr[x]=c*rr+s*li;Ri[x]=c*ri-s*lr;}  // cR - i s L
  const a=Lr.slice(),b=Li.slice(),u=Rr.slice(),v=Ri.slice();
  for(let x=0;x<L;x++){
    Lr[(x+L-1)%L]=a[x];Li[(x+L-1)%L]=b[x];
    Rr[(x+1)%L]=u[x];    Ri[(x+1)%L]=v[x];}
}
const stats=st=>{let n=0,cx=0,nL=0;
  for(let x=0;x<L;x++){const p=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;
    n+=p;nL+=st.Lr[x]**2+st.Li[x]**2;cx+=p*((x+L/2)%L-L/2);}
  return{n,nL,cx:n>0?cx/n:0};};

// positive-branch eigenvector v=(1,rho) for eigenphase +w
const eigvec=(k,mu)=>{const c=Math.cos(mu),s=Math.sin(mu),
  w=Math.acos(Math.max(-1,Math.min(1,c*Math.cos(k))));
  const lamR=Math.cos(w),lamI=-Math.sin(w);          // lam = e^{-iw} = right-mover e^{i(kx-wt)}
  // rho = (lam - A)/B with S_k = diag(e^{+ik},e^{-ik}) (L hops x-1):
  //   A = c e^{+ik},  B = -i s e^{+ik}
  const Ar=c*Math.cos(k),Ai=c*Math.sin(k);
  const Br=s*Math.sin(k),Bi=-s*Math.cos(k);
  const nr=lamR-Ar,ni=lamI-Ai,den=Br*Br+Bi*Bi;
  const rr=(nr*Br+ni*Bi)/den,ri=(ni*Br-nr*Bi)/den;
  const no=Math.sqrt(1+rr*rr+ri*ri);
  return{w,vLr:1/no,vLi:0,vRr:rr/no,vRi:ri/no};};

if(CELLS.includes('A')){
  console.log('=== A dispersion: v_g measured vs cos mu sin k/sin w ===');
  console.log('   mu      k     v_meas   v_exact   v_dirac   w_meas  w_exact');
  for(const mu of [0.10,0.30,0.60]){
    for(const k of [0.05,0.10,0.20,0.40]){
      const{w,vLr,vLi,vRr,vRi}=eigvec(k,mu);
      const st=mk(),sig=48;
      for(let x=0;x<L;x++){const dx=((x+L/2)%L-L/2)- -80,g=Math.exp(-dx*dx/(2*sig*sig));
        const ck=Math.cos(k*x),sk=Math.sin(k*x);
        // packet = g e^{ikx} v  (normalized eigenvector v=(vL,vR))
        st.Lr[x]=g*(ck*vLr-sk*vLi);st.Li[x]=g*(ck*vLi+sk*vLr);
        st.Rr[x]=g*(ck*vRr-sk*vRi);st.Ri[x]=g*(ck*vRi+sk*vRr);}
      const c0=stats(st).cx,Td=Math.min(T,250);
      for(let t=0;t<Td;t++)step(st,mu);
      const vm=stats(st).cx-c0;
      const ve=Math.cos(mu)*Math.sin(k)/Math.sin(w)/Td*Td; // exact v_g
      const vex=Math.cos(mu)*Math.sin(k)/Math.sin(w);
      const vd=k/Math.sqrt(k*k+mu*mu);
      console.log(`   ${mu.toFixed(2)}  ${k.toFixed(2)}  ${(vm/Td).toFixed(5)}  ${vex.toFixed(5)}  ${vd.toFixed(5)}  —      ${w.toFixed(4)}`);
    }
  }
}

if(CELLS.includes('B')){
  console.log('\n=== B rest-frame zitterbewegung clock ===');
  for(const mu of [0.10,0.30]){
    // uniform pure-L state = exact k=0: n_L/n = cos^2(mu t) identically
    const st=mk();for(let x=0;x<L;x++)st.Lr[x]=1;
    const ser=[];
    for(let t=0;t<T;t++){const s=stats(st);ser.push(s.nL/s.n);step(st,mu);}
    const mean=ser.reduce((a,b)=>a+b,0)/T;
    for(let t=0;t<T;t++)ser[t]-=mean;   // detrend: the DC of cos^2 leaks into bin 1
    const Nf=T,pk=[];
    for(let kk=1;kk<Nf/2;kk++){let re=0,im=0;
      for(let t=0;t<Nf;t++){const wnd=0.5-0.5*Math.cos(2*Math.PI*t/Nf);
        re+=ser[t]*wnd*Math.cos(2*Math.PI*kk*t/Nf);im-=ser[t]*wnd*Math.sin(2*Math.PI*kk*t/Nf);}
      pk.push([re*re+im*im,kk]);}
    pk.sort((a,b)=>b[0]-a[0]);
    const wpk=2*Math.PI*pk[0][1]/Nf;
    // localized pure-L packet: polarization oscillates, centroid holds
    const st2=mk(),sig=20;
    for(let x=0;x<L;x++){const dx=((x+L/2)%L-L/2),g=Math.exp(-dx*dx/(2*sig*sig));
      st2.Lr[x]=g;}
    let cmax=0;const ser2=[];
    for(let t=0;t<T;t++){const s=stats(st2);ser2.push(s.nL/s.n);
      cmax=Math.max(cmax,Math.abs(s.cx));step(st2,mu);}
    console.log(`   mu=${mu.toFixed(2)}: clock FFT peak w=${wpk.toFixed(4)} (2mu=${(2*mu).toFixed(4)})  packet max|centroid|=${cmax.toFixed(3)} sites`);
  }
}

if(CELLS.includes('C')){
  console.log('\n=== C incoherent control: Kac telegrapher vs coherent walk ===');
  const NW=20000,mu=0.30,px=Math.sin(mu)**2;
  for(const lag of [50,150,300,600]){
    // classical: N walkers, dir +-1, flip prob sin^2(mu) per tick
    let mean2=0;
    for(let w_i=0;w_i<NW;w_i++){let x=0,d=rnd()<0.5?-1:1;
      for(let t=0;t<lag;t++){if(rnd()<px)d=-d;x+=d;}
      mean2+=x*x;}
    console.log(`   t=${String(lag).padStart(3)} classical <x^2>/t = ${(mean2/NW/lag).toFixed(3)}  (const => diffusive)`);
  }
  // coherent: k=0 packet, sigma(t)
  const st=mk(),sig0=8;
  for(let x=0;x<L;x++){const dx=((x+L/2)%L-L/2),g=Math.exp(-dx*dx/(2*sig0*sig0));
    st.Lr[x]=g;}
  for(const lag of [50,150,300,600]){
    while(st.t===undefined)st.t=0;
    for(let t=st.t;t<lag;t++)step(st,mu);st.t=lag;
    const cx=stats(st).cx;let m2=0,n=0;
    for(let x=0;x<L;x++){const p=st.Lr[x]**2+st.Li[x]**2+st.Rr[x]**2+st.Ri[x]**2;
      n+=p;m2+=p*(((x+L/2)%L-L/2)-cx)**2;}
    console.log(`   t=${String(lag).padStart(3)} coherent  sigma/t = ${(Math.sqrt(m2/n)/lag).toFixed(4)}  (const => ballistic)`);
  }
}

if(CELLS.includes('D')){
  console.log('\n=== D emergent light cone: max |v_g(k)| ===');
  for(const mu of [0.05,0.10,0.30,0.60]){
    let mx=0;for(let i=0;i<500;i++){const k=Math.PI*i/500;
      const w=Math.acos(Math.max(-1,Math.min(1,Math.cos(mu)*Math.cos(k))));
      const v=Math.abs(Math.cos(mu)*Math.sin(k)/Math.sin(w));if(v>mx)mx=v;}
    console.log(`   mu=${mu.toFixed(2)}: max|v_g| = ${mx.toFixed(4)}   cos mu = ${Math.cos(mu).toFixed(4)}`);
  }
}
