// rel-link-10.mjs — the pair-bond ledger: an executable spec for the
// engine-side data structure that keeps the joint sector alive after
// an exchange collision mints it.
//
// THE LEDGER (the object the engine lacks, rel-link-8 verdict):
//   waveTab : site -> C^2                    free waves only (sparse)
//   bondTab : id  -> {psi:C^4, wA, wB, born}  the joint sector
//
//   mint     : two unbonded waves co-locate at a site ->
//              psi = exch(psiA x psiB, tau_contact); wings keep their
//              site/mobility, the SPINOR moves into the bond.
//   hop      : a bonded wing hopping channel c applies u6(GAUGE[c])
//              on ITS SIDE ONLY — (u x I) for wing A, (I x u) for
//              wing B.  Local unitary: concurrence conserved exactly.
//   cap      : bonds are strictly 2-body — bonded wings decline
//              further exchange collisions (the ledger IS the record
//              of an unresolved interaction).
//   dissolve : measurement reads the joint correlator Eab off the
//              bond, then frees the wings back to waveTab.
//
// Sector selection (rel-link-8 addendum): the raw exchange mint is a
// 50/50 singlet-triplet superposition — C=1 but NOT u x u-invariant.
// A mint that completes with the spin-0 sector convention (the A-wing
// gauge diag(1,-i), a frame choice not path tracking) yields the
// canonical singlet whose blind-corridor shield survives matched
// transport.  Both mints are run below — Cell C shows the difference.
//
// Cells:
//   A. mint mechanics: each engineered collision spawns exactly one
//      bond; psi = exch(|0>|1>, pi/8); C=1 at first contact.
//   B. transport conservation: C per delivered path = 1.0000 at
//      every T in both corridor arms — hops cannot entangle or
//      untangle.
//   C. delivery — blind S_ensemble (fixed external settings):
//      canonical+matched   -> 2.8284 at every T (the u x u shield)
//      canonical+disordered-> ensemble decay (I/4 mixing)
//      RAW mint + matched   -> suppressed: only the singlet HALF
//         of the 50/50 superposition is u x u-invariant — the
//         triplet half mixes (E_trip -> (a.b)/3), capping the
//         ensemble near ~0.9 and drowning it in fluctuation at
//         these T (the rel-link-8 sector-selection footnote
//         running inside the ledger)
//   D. audit + accounting: bond residency ledger, per-wing marginals
//      flat to ~1e-15 (no per-site fingerprint), and joint-sector S
//      vs per-site-marginal S on the SAME bonds — the
//      representational boundary stated inside the data structure.
//
// Usage: node script/rellink/rel-link-10.mjs   (RL_TR, RL_SEED)
import {EDGES,GAUGE,mul} from './lib/rlcore.mjs';
import {cm,cmatvec,pairOp,I2,u6,tprod,exch,concurrence,
        Eab,maxCHSH,marginal} from './lib/wave2.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||4242);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const N=16,wrap=v=>((v%N)+N)%N;
const TR=parseInt(process.env.RL_TR||'2000');
const TAU=Math.PI/8;                            // one-tick contact

// ---------- the ledger ----------
const ledger={
  bonds:new Map(),nextId:0,mints:0,dissolved:0,declined:0,
  mint(wA,wB,sector){
    let psi=exch(tprod(wA.psi,wB.psi),TAU);
    if(sector){                                 // spin-0 sector gauge
      const g=[[cm(1),cm(0)],[cm(0),cm(0,-1)]]; // diag(1,-i) on wing A
      psi=cmatvec(pairOp(g,I2),psi);
    }
    const id=this.nextId++;
    this.bonds.set(id,{psi,wA,wB,born:tick,hops:0});
    wA.bond=id;wA.wing='A';wA.psi=null;
    wB.bond=id;wB.wing='B';wB.psi=null;
    this.mints++;return id;},
  hop(w,c,cg=c){
    const e=EDGES[c];                       // c: spatial channel
    w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
    w.F=mul(w.F,GAUGE[cg]);                 // cg: gauge channel
    if(w.bond>=0){                          // (corridor lanes may
      const b=this.bonds.get(w.bond);       //  carry engineered
      const U=u6(GAUGE[cg]);                //  holonomy on
      b.psi=cmatvec(w.wing==='A'?pairOp(U,I2):pairOp(I2,U),b.psi);
      b.hops++;}},                          //  independent paths)
  dissolve(id){this.bonds.delete(id);this.dissolved++;},
};
let tick=0;

// ---------- one collision event ----------
// Two wave walkers are seeded one hop from a shared site and step in;
// the ledger mints a bond on co-location, then the wings walk T hops
// under the corridor rule and the bond is read out and dissolved.
const runTrial=(T,arm)=>{
  tick++;
  const m=[(rnd()*N)|0,(rnd()*N)|0,(rnd()*N)|0];
  let a=(rnd()*12)|0,b=(rnd()*12)|0;if(b===a)b=(b+1)%12;
  const wA={p:[wrap(m[0]-EDGES[a][0]),wrap(m[1]-EDGES[a][1]),wrap(m[2]-EDGES[a][2])],
            F:(rnd()*48)|0,psi:[cm(1),cm(0)],bond:-1,wing:null,prevC:a^1};
  const wB={p:[wrap(m[0]-EDGES[b][0]),wrap(m[1]-EDGES[b][1]),wrap(m[2]-EDGES[b][2])],
            F:(rnd()*48)|0,psi:[cm(0),cm(1)],bond:-1,wing:null,prevC:b^1};
  // forced first hop to the shared site -> collision -> mint
  ledger.hop(wA,a);ledger.hop(wB,b);
  const id=ledger.mint(wA,wB,arm!=='raw');
  // T corridor hops
  const seqA=[],seqB=[],hol=[];
  for(const[w,seq]of[[wA,seqA],[wB,seqB]])
    for(let t=0;t<T;t++){let c;do{c=(rnd()*12)|0;}while(c===w.prevC);
      seq.push(c);w.prevC=c^1;}
  for(let t=0;t<T;t++)hol.push((rnd()*12)|0);
  for(let t=0;t<T;t++){
    // matched: independent SPATIAL paths (seqA/seqB) but engineered
    // matched holonomy (hol[t]) — the corridor arm of rel-link-8.
    ledger.hop(wA,seqA[t],arm==='matched'?hol[t]:seqA[t]);
    ledger.hop(wB,seqB[t],arm==='matched'?hol[t]:seqB[t]);
  }
  const bond=ledger.bonds.get(id);
  let dd=0;for(let k=0;k<3;k++){let d=Math.abs(wA.p[k]-wB.p[k]);d=Math.min(d,N-d);dd+=d*d;}
  const out={psi:bond.psi,sep:Math.sqrt(dd),hops:bond.hops};
  ledger.dissolve(id);
  return out;};

console.log('=== rel-link-10 : the pair-bond ledger (engine-side spec) ===');
console.log(`contact tau=${TAU.toFixed(4)} (one-tick exchange), TR=${TR} per row\n`);

// ---------- A. mint mechanics ----------
console.log('A. ledger mint: co-located unbonded waves -> bond');
{
  const {psi}=runTrial(0,'canonical');
  console.log(`   minted psi (canonical sector): C=${concurrence(psi).toFixed(4)}`);
  const {psi:raw}=runTrial(0,'raw');
  console.log(`   minted psi (raw exchange)  : C=${concurrence(raw).toFixed(4)}`);
  console.log(`   ledger: mints=${ledger.mints} dissolved=${ledger.dissolved} resident=${ledger.bonds.size}`);
}

// ---------- B+C. transport conservation + delivery ----------
console.log('\nB/C. transport + delivery (per-path C and blind S_ensemble):');
const arms=[['canonical+matched','matched'],['canonical+disordered','disordered'],['RAW+matched','raw']];
for(const [label,arm]of arms){
  console.log(`   ${label}:`);
  console.log('     T | mean sep | C/path | S_ensemble | max|marginal|');
  for(const T of[0,1,2,4,8,16,32]){
    const Ebar=Array.from({length:13},()=>new Float64Array(13));
    let Csum=0,sepSum=0,mSum=0;
    for(let t=0;t<TR;t++){
      const {psi,sep}=runTrial(T,arm);
      Csum+=concurrence(psi);sepSum+=sep;
      for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]+=Eab(psi,a,b);
      const mA=marginal(psi,'A'),mB=marginal(psi,'B');
      mSum+=Math.max(...mA.map(Math.abs),...mB.map(Math.abs));}
    for(let a=0;a<13;a++)for(let b=0;b<13;b++)Ebar[a][b]/=TR;
    const Sens=maxCHSH((x,y)=>Ebar[x][y]);
    console.log(`    ${String(T).padStart(2)} | ${(sepSum/TR).toFixed(1).padStart(5)}    | ${(Csum/TR).toFixed(4)} | ${Sens.toFixed(4)}     | ${(mSum/TR).toExponential(1)}`);}
}

// ---------- D. audit + accounting ----------
console.log('\nD. the representational boundary inside the ledger:');
{
  // same bonds, two readouts: joint-sector S vs per-site-marginal S
  const Ebar=Array.from({length:13},()=>new Float64Array(13));
  const Emarg=Array.from({length:13},()=>new Float64Array(13));
  const T=16;
  for(let t=0;t<TR;t++){
    const {psi}=runTrial(T,'matched');
    const mA=marginal(psi,'A'),mB=marginal(psi,'B');
    for(let a=0;a<13;a++)for(let b=0;b<13;b++){
      Ebar[a][b]+=Eab(psi,a,b);
      Emarg[a][b]+=mA[a]*mB[b];}}        // factorizable readout only
  for(let a=0;a<13;a++)for(let b=0;b<13;b++){Ebar[a][b]/=TR;Emarg[a][b]/=TR;}
  console.log(`   T=${T} matched corridor: joint-sector S = ${maxCHSH((x,y)=>Ebar[x][y]).toFixed(4)}`);
  console.log(`   same bonds, per-site-marginal readout: S_proj = ${maxCHSH((x,y)=>Emarg[x][y]).toFixed(4)}`);
  console.log(`   ledger totals: mints=${ledger.mints} dissolved=${ledger.dissolved} resident=${ledger.bonds.size} (O(#bonds) memory, not O(sites))`);
}

console.log(`
  reading: the ledger is the whole mechanism.  Collision mints
  (dynamics), wing hops apply strictly local unitaries (transport),
  and the joint correlator survives ONLY inside bondTab — per-wing
  marginals stay flat (~1e-15), so nothing readable per site leaks
  the bond's contents.  S>2 happens exactly where the joint sector
  has an address; the per-site projection of the same bonds reads
  S_proj ~ 0.  Engine port: bondTab is a side allocation keyed by
  node pair — NodeState itself needs only a bond handle.`);
