// rel-link-3.mjs — the ΔF membrane: can a boundary filter by
// orientation, not just sign?
//
// The contact rule (rel-link-1, frozen): an arrival at an occupied
// site is blocked iff some occupant o has  o.F^-1 · newF = +e  —
// equality, nothing else.  So a pinned occupant with frame F_w
// blocks exactly the arrivals whose post-gauge frame equals F_w.
// A wall painted with a set P of frames is a NOTCH FILTER in frame
// space — orientation-selective permeability, the design primitive
// the group-valued EOS membrane needs.
//
// Cells:
//   A. exact permeability spectrum — no dynamics: for each painted
//      set P and walker frame F, the blocked-channel fraction
//      |{c : F·GAUGE[c] in P}|/12 — the wall's block rate is an
//      exact coset intersection, measurable without a single tick.
//   B. live lattice — wall plane x=8 painted with P on every even
//      site; K roamers seeded on the x<8 side under trail-wear
//      dynamics (rel-link-1 conventions).  Measure: crossings,
//      first-cross delay, and the frame-class profile of the
//      transmitted population — a sheet-band paint should emit a
//      sheet-separated flux.
//   C. pileup — resident density adjacent to the sealed wall vs
//      the open control: membrane resistance as a pressure front.
//
// Usage: node script/rellink/rel-link-3.mjs [--trials ticks]
import {EL,NE,CAY,INV,mul,GEN,EDGES,GAUGE,edgeIdx,DCLASS,sheetBit}
  from './lib/rlcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||777);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};

// ---------- painted sets (the membrane alphabet) ----------
const plusSheet=[],minusSheet=[];
for(let f=0;f<48;f++)(sheetBit(f)>0?plusSheet:minusSheet).push(f);
const Q8=[0,1,2,3,4,5,6,7];                       // quaternion subgroup
const ALL48=[...Array(48).keys()];
const SETS={
  none:    {P:[],        note:'control — no paint'},
  notch1:  {P:[0],       note:'single element e — blocks only F=e arrivals'},
  doublet: {P:[2,INV[2]],note:'one orientation class {i,-i} — blocks 2/48'},
  Q8:      {P:Q8,        note:'quaternion subgroup — blocks 8/48'},
  sheetP:  {P:plusSheet, note:'+sheet band — transmits only -sheet arrivals'},
  speckle: {P:null,      note:'one random frame per wall site — disordered membrane'},
  seal48:  {P:ALL48,     note:'all frames — hard boundary'},
};

// ---------- A. exact permeability spectrum ----------
// For walker frame F, arrival via channel c lands as F·GAUGE[c].
// Blocked iff that lands in P (uniform paint).  This is exact.
console.log('=== rel-link-3 : the ΔF membrane ===');
console.log('A exact block fraction |{c: F·g_c in P}|/12 per paint set:');
for(const [name,{P}] of Object.entries(SETS)){
  if(P===null)continue;
  const hist=new Map();                 // blockCount -> #frames
  let tot=0;
  for(let F=0;F<48;F++){
    let b=0;for(let c=0;c<12;c++)if(P.includes(mul(F,GAUGE[c])))b++;
    hist.set(b,(hist.get(b)||0)+1);tot+=b;
  }
  console.log(`  ${name.padEnd(7)} mean block ${(tot/48/12).toFixed(3)}/attempt | per-frame histogram {#blocked-channels: frames} = {${[...hist.entries()].sort().map(([k,v])=>`${k}:${v}`).join(' ')}}`);
}
// speckle arm: each site a random frame -> per-attempt block is
// 1/48 flat per site, but retry sites differ — effective leak.
{
  let tot=0;
  for(let F=0;F<48;F++)for(let c=0;c<12;c++)tot++;
  console.log(`  speckle mean block ${(1/48).toFixed(3)}/attempt (uniform over paint draws; per-site block = |{c: F·g_c = F_w}|)`);
}

// ---------- B + C. live lattice ----------
// rel-link-1 conventions: even-parity spawns, trail-wear bias 0.35,
// contact exclusion at arrival.  TWO painted walls (x=4 and x=12)
// seal the slab x in {5..11} — on the torus a single plane leaks
// around the wrap.  The ONLY way out is through a painted site.
// Measurements: escapes, first-escape tick, the sheet/DCLASS
// census of wall-ENTRY arrivals (the filtered flux — under sheetP
// paint every entry must be -sheet, an exact selectivity cert),
// and the pileup profile inside the slab.
{
  const N=16,wrap=v=>((v%N)+N)%N,key=(x,y,z)=>(z*N+y)*N+x;
  const K=64,T=+arg('trials',400),bias=0.35;
  const XA=4,XB=12;
  const spawns=[];
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=XA+1;x<XB;x++)
    if(((x+y+z)&1)===0)spawns.push([x,y,z]);
  const wallSites=new Set();
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)
    for(const xw of[XA,XB])if(((xw+y+z)&1)===0)wallSites.add(key(xw,y,z));
  const isWall=k=>wallSites.has(k);
  console.log(`\nB live lattice: ${K} roamers in slab x=${XA+1}..${XB-1}, walls at x=${XA},${XB} (${wallSites.size} even sites), T=${T}`);
  console.log('   paint    | escaped | mean 1st-esc | entries | entry -sheet share | mid pop (x=8) | wall-adj pop (x=5,11)');
  for(const [name,{P,note}] of Object.entries(SETS)){
    const grid=new Map();
    const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
    const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
    for(const k of wallSites){
      const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
      if(name==='speckle')put({p:s,F:(rnd()*48)|0,wall:1});
      else for(const f of P)put({p:s,F:f,wall:1});
    }
    const walkers=[];
    for(let i=0;i<K;i++)walkers.push({p:[...spawns[(rnd()*spawns.length)|0]],
      F:i%48,prevC:-1,firstX:-1,crossed:false});
    for(const w of walkers)put(w);
    const trail=new Map();const lk=(k,c)=>k*12+c;
    let entP=0,entM=0,midPop=0,adjPop=0,sampleT=0;
    for(let t=0;t<T;t++){
      for(const w of walkers){
        const k=key(...w.p);
        const fromWall=isWall(k);
        let best=-1,bw=-1;
        for(let c=0;c<12;c++){
          if(c===w.prevC)continue;
          const score=rnd()+bias*(trail.get(lk(k,c))||0);
          if(score>bw){bw=score;best=c;}
        }
        if(best<0)continue;
        const e=EDGES[best];
        const q=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
        const k2=key(...q);
        const newF=mul(w.F,GAUGE[best]);
        let blocked=false;
        for(const ok_ of (grid.get(k2)||[]))
          if(mul(INV[ok_.F],newF)===0){blocked=true;break;}
        if(blocked){w.prevC=-1;continue;}
        del(w);w.p=q;w.F=newF;put(w);
        trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
        trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
        w.prevC=best^1;
        if(isWall(k2)&&!fromWall)(sheetBit(newF)>0?entP++:entM++);
        if(!w.crossed&&(w.p[0]<XA||w.p[0]>XB)){w.crossed=true;w.firstX=t;}
      }
      if(t>=3*T/4){sampleT++;
        for(const w of walkers){
          if(w.p[0]===8)midPop++;
          if(w.p[0]===XA+1||w.p[0]===XB-1)adjPop++;
        }}
    }
    const xs=walkers.filter(w=>w.crossed);
    const mfc=xs.length?(xs.reduce((s,w)=>s+w.firstX,0)/xs.length):0;
    const ent=entP+entM;
    console.log(`   ${name.padEnd(9)}| ${String(xs.length).padStart(4)}/${K}  | ${mfc?mfc.toFixed(0).padStart(6):'   —  '}      | ${String(ent).padStart(6)}  | ${ent?(entM/ent).toFixed(3):'—'}                | ${sampleT?(midPop/sampleT).toFixed(1):'—'}          | ${sampleT?(adjPop/sampleT).toFixed(1):'—'}   ${note}`);
  }
}

console.log(`
=== membrane capability ===
The contact rule's equality test makes paint a SET-MEMBERSHIP
filter: the blocked arrival frames are exactly the painted set.
Selectivity is linear in |P| per attempt (uniform paint); the
effective membrane is probabilistic — a blocked walker retries
through other channels whose gauge lands it outside P.
Sheet-band paint produces a physically separated flux: the
transmitted population is sheet-pure — an ORIENTATION-selective
membrane, the design datum for the group-valued EOS wall.`);
