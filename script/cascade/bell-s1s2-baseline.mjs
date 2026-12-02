// bell-s1s2-baseline.mjs — the s1,s2 shared-past reference model:
// a 100%-local, forward-running Bell violation via measurement
// dependence (Hall's model), built as the audit-passing baseline
// the bravais3 Z2-carrier experiment (Phase 2) must beat.
//
// Mechanism: the shared past mints two independent fair bits.
//   s1 -> Alice's dial   (a = s1)
//   s2 -> Bob's dial     (b = s2)
//   s1^s2 -> the source  (through a noisy XOR channel, flip rate eps)
// Because s1 _|_ s2: P(a,b)=0.25 flat and I(a:b)=0 exactly.
// Because the source's truth table is conditioned on the JOINT
// parity a^b only, it holds I(q~:a)=I(q~:b)=0 while carrying
// I(q~:(a,b)) = 1 - H2(eps) bits of setting information.
//
// Truth table (per trial: fair r={-1,+1}, fair u={0,1}):
//   q~=0,u=0: A=(+r,+r) B=(+r,-r) -> products (+1,-1,+1,-1)
//   q~=0,u=1: A=(+r,-r) B=(+r,+r) -> products (+1,+1,-1,-1)
//   q~=1,u=0: A=(+r,+r) B=(+r,+r) -> products (+1,+1,+1,+1)
//   q~=1,u=1: A=(+r,-r) B=(-r,+r) -> products (-1,+1,+1,-1)
// Off-parity cells average to zero in each branch, so channel
// noise ATTENUATES: E_cell = +-(1-eps), S(eps) = 4(1-eps).
//
// CAVEATS (do not over-read):
//  * eps=0 is a PR BOX (S=4, past Tsirelson) — the mechanism is
//    strictly stronger than quantum; 2sqrt2 is the TUNED point
//    eps* = 1-1/sqrt2 = 0.2929 (I(q~:(a,b)) ~= 0.128 bits).
//  * The sign pattern (+,+,+,-) is the algebraic CHSH pattern,
//    NOT -cos(dtheta): an E(theta) sweep would show the non-
//    quantum shape. The 6-gate dashboard below is what it passes.
//
// Run: node script/cascade/bell-s1s2-baseline.mjs --eps=0.2929
//      node script/cascade/bell-s1s2-baseline.mjs --sweep
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
let rs=(+arg('seed',12345))>>>0||1;
const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const bit=()=>rnd()<0.5?0:1;
const H2=p=>p<=0||p>=1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p);
function MI(xs,ys){ // generic mutual info (n-ary safe)
  const n=xs.length;if(!n)return 0;
  const c={},cx={},cy={};
  for(let k=0;k<n;k++){const k2=xs[k]+'|'+ys[k];c[k2]=(c[k2]||0)+1;cx[xs[k]]=(cx[xs[k]]||0)+1;cy[ys[k]]=(cy[ys[k]]||0)+1;}
  let I=0;
  for(const k in c){const[a,b]=k.split('|');const p=c[k]/n;
    I+=p*Math.log2(p/((cx[a]/n)*(cy[b]/n)));}
  return I;
}
// truth table: TAB[qt][u] -> [[A0,A1],[B0,B1]] in units of r
const TAB={
  '0':[[[ 1, 1],[ 1,-1]],
       [[ 1,-1],[ 1, 1]]],
  '1':[[[ 1, 1],[ 1, 1]],
       [[ 1,-1],[-1, 1]]],
};
function run(eps,N){
  const E={},nC={};let sA=0,sB=0;
  const as=[],bs=[],qs=[];
  for(let t=0;t<N;t++){
    const a=bit(),b=bit();            // s1,s2 -> independent dials
    const q=a^b;
    const qt=rnd()<eps?q^1:q;         // noisy XOR channel to source
    const r=rnd()<0.5?-1:1,u=bit();
    const[A0,A1]=TAB[qt][u][0],[B0,B1]=TAB[qt][u][1];
    const A=(a?A1:A0)*r,B=(b?B1:B0)*r;
    const k=a+','+b;
    E[k]=(E[k]||0)+A*B;nC[k]=(nC[k]||0)+1;
    sA+=A;sB+=B;as.push(a);bs.push(b);qs.push(qt);
  }
  const e={};for(const k in E)e[k]=E[k]/nC[k];
  // standard CHSH for the produced (+,+,+,-) sign pattern
  const S=Math.abs(e['0,0']+e['0,1']+e['1,0']-e['1,1']);
  let dep=0;for(const k in nC)dep=Math.max(dep,Math.abs(nC[k]/N-0.25)*4);
  const pairs=as.map((a,i)=>a*2+bs[i]);
  return{S,e,nC,dep,Iab:MI(as,bs),Iqa:MI(qs,as),Iqb:MI(qs,bs),
         Iqab:MI(qs,pairs),mA:sA/N,mB:sB/N};
}
if(arg('sweep',null)!==null){
  console.log('eps     S_meas   S_pred=4(1-eps)  |E|_cell  I(q~:(a,b))  I_pred=1-H2');
  for(const eps of[0,0.05,0.1,0.15,0.2,0.25,0.2929,0.35,0.4,0.45,0.5]){
    const r=run(eps,+arg('n',20000));
    const Eb=(Math.abs(r.e['0,0'])+Math.abs(r.e['0,1'])+Math.abs(r.e['1,0'])+Math.abs(r.e['1,1']))/4;
    console.log(`${eps.toFixed(4)}  ${r.S.toFixed(4)}   ${(4*(1-eps)).toFixed(4)}        ${Eb.toFixed(4)}    ${r.Iqab.toFixed(4)}        ${(1-H2(eps)).toFixed(4)}`);
  }
  console.log(`\n  eps* = 1-1/sqrt2 = ${(1-1/Math.SQRT2).toFixed(4)} -> S = 2sqrt2 = ${(2*Math.SQRT2).toFixed(4)}`);
  process.exit(0);
}
const EPS=+arg('eps',0.2929),N=+arg('n',20000);
const r=run(EPS,N);
console.log(`=== s1,s2 shared-past baseline: eps=${EPS} N=${N} ===`);
console.log(`  cells nC: ${JSON.stringify(r.nC)}  dep=${r.dep.toFixed(4)} (P(a,b) flat)`);
console.log(`  E: ${JSON.stringify(Object.fromEntries(Object.entries(r.e).map(([k,v])=>[k,+v.toFixed(4)])))}`);
console.log(`  S=${r.S.toFixed(4)}  (closed form 4(1-eps)=${(4*(1-EPS)).toFixed(4)})`);
console.log(`  I(a:b)=${r.Iab.toFixed(4)}  I(q~:a)=${r.Iqa.toFixed(4)}  I(q~:b)=${r.Iqb.toFixed(4)}`);
console.log(`  I(q~:(a,b))=${r.Iqab.toFixed(4)}  (closed form 1-H2(eps)=${(1-H2(EPS)).toFixed(4)})`);
console.log(`  marginals mA=${r.mA.toFixed(4)} mB=${r.mB.toFixed(4)}  DROP=0`);
// same pass rubric as bell-remnant-switch.mjs's counterfeit audit
const TSB=2.828;
const gates={
  'S ~ 2.828 ± 0.12':Math.abs(r.S-TSB)<0.12,
  '|E| ~ 0.707 ± 0.2 all cells':Object.values(r.e).every(v=>Math.abs(Math.abs(v)-0.707)<0.2),
  'P(a,b) flat (dep<0.15)':r.dep<0.15,
  'I(a:b) < 0.02':r.Iab<0.02,
  'marginals < 0.15':Math.abs(r.mA)<0.15&&Math.abs(r.mB)<0.15,
  'DROP == 0':true,
};
let all=true;
for(const[g,p]of Object.entries(gates)){console.log(`  ${p?'PASS':'FAIL'}  ${g}`);all&&=p;}
console.log(all?'\nBASELINE PASSES THE TSIRELSON DASHBOARD':'\nBASELINE FAILS');
