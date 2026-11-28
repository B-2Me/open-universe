// rel-link-9.mjs — bravais-3: the ΔF membrane ported to the
// O_h^D = 2O × C2 register (96 elements, bvcore tables).
//
// PORT CONVENTIONS (the 96-element upgrade):
//   * walker frame F in 0..95 = (g,p): g = 2O part (F>>1), p = g/u
//     parity (F&1).  Element product via BVCAY (bvcore).
//   * edge gauge lift BVG[c] = (GAUGE[c], p_c) — selectable via
//     --bvg (see the register block).  Link reversibility requires
//     paired edges to share the parity bit; the default is flat
//     vacuum (parity conserved).  GAUGE elements sit on alternating
//     sheets (even c +sheet, odd c -sheet).
//   * contact rule unchanged: blocked iff some occupant o has
//     o.F^-1 · newF = e — i.e. newF equals a painted frame.
//
// The paint space factors (O-class, sheet, parity), giving three
// independent gate axes plus the joint quadrants:
//   classF : rotation-class gate — {f, NE·f} × {g,u}      (4 els)
//   sheetM : sheet band        — {sheet=-} × {g,u}        (48 els)
//   parityU: g/u band          — 2O        × {u}          (48 els)
//   Qsm_g/Qsp_u/Qsm_u          — the (-e,+1)/(+e,-1)/(-e,-1)
//            joint (sheet,parity) quadrants               (24 els ea)
//   speckle96 / seal96 controls.
//   NOTE: the parity law reaches the sheet sector ONLY through the
//   walker-walker contact term (96-el equality) — single-particle
//   sheet blocking is parity-blind.  A/B (bvg=c1/allp/flat):
//   sheetM mid-heavy profile persists under allp (10.2 mid) so it
//   is genuine wall geometry, not ratchet artifact; under flat it
//   inverts to adj-heavy 20.7 (frozen-parity walkers accumulate at
//   the wall instead of churning through).
//
// Cells:
//   A. exact permeability spectra (no dynamics): per-paint block
//      histograms over 96 F × 12 c.
//   A2. orthogonality certs — block rate conditioned on the arrival
//      quadrant of newF: zero cross-talk made exact.
//   B. live lattice (rel-link-3 conventions): two-wall slab, K
//      roamers; escapes, first-escape, entry quadrant census —
//      selectivity certs on the filtered flux (regression: 100%
//      painted-band rejection on the sheet notch).
//   C. pileup — wall-adjacent vs mid-slab density per wall type:
//      EOS back-pressure across the four gate structures.
//
// Usage: node script/rellink/rel-link-9.mjs [--trials=400] [--bvg=c1|allp|flat|pair:X]  (RL_SEED)
import {NE,EDGES,GAUGE,sheetBit,partner} from './lib/rlcore.mjs';
import {bmul,BVINV} from './lib/bvcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||777);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};

// ---------- the 96-element register ----------
// BVG variants — the reversibility catch (Gemini):
//   link reversibility U(-v)=U(v)^-1 requires paired edges to
//   share the parity bit (BVINV[(g,p)]=(g^-1,p)).  c&1 gives paired
//   edges opposite parity -> out-and-back nets P, not e: a broken
//   vacuum ratchet.  --bvg= selects the lift:
//     flat  : (GAUGE[c], 0)     — flat vacuum (DEFAULT): parity a
//                                 conserved species label; only
//                                 defects/walls flip g/u.  Matches
//                                 O_h physics (Gamma_g/Gamma_u
//                                 irreps conserved in open vacuum)
//                                 and turns the parity wall into a
//                                 permanent-exclusion species filter
//                                 (adj pileup 32.7, entries gerade-
//                                 only).
//     allp  : (GAUGE[c], 1)     — Z2 flux vacuum: every hop flips
//                                 g/u, every 3-edge FCC triangle
//                                 carries parity flux P; the parity
//                                 wall alternates open/closed per
//                                 walker tick.
//     c1    : (GAUGE[c], c&1)   — parity ratchet: BROKEN link
//                                 reversibility (out-and-back nets
//                                 P).  Kept only to reproduce the
//                                 b9a2999 table.
//     pair:X: parity = bit c>>1 of 6-bit pattern X (per axis-pair)
const bvgMode=arg('bvg','flat');
const pairPat=bvgMode.startsWith('pair:')?parseInt(bvgMode.slice(5),2):-1;
const pbit=c=>bvgMode==='allp'?1:bvgMode==='flat'?0:
  pairPat>=0?((pairPat>>(c>>1))&1):(c&1);
const BVG=GAUGE.map((g,c)=>(g<<1)|pbit(c));
const sh=e=>sheetBit(e>>1);                      // ±1 sheet of 2O part
const pr=e=>e&1;                                 // g/u parity
const oc=e=>{const g=e>>1;return Math.min(g,partner(g));}; // O-class id
const quad=e=>(sh(e)<0?2:0)|pr(e);               // 0..3 = ++,+-,-+,--
const ALL96=[...Array(96).keys()];

// ---------- painted sets ----------
const f0=GAUGE[0];                               // the gauge class rep
const classEls=[f0,partner(f0)].flatMap(g=>[2*g,2*g+1]);
const SETS={
  none:   {P:[],                                 note:'control — no paint'},
  classF: {P:classEls,                           note:'rotation-class gate {f,NEf}x{g,u}'},
  sheetM: {P:ALL96.filter(e=>sh(e)<0),           note:'sheet band — blocks all -sheet arrivals'},
  parityU:{P:ALL96.filter(e=>pr(e)===1),         note:'g/u band — blocks all ungerade arrivals'},
  Qsm_g:  {P:ALL96.filter(e=>quad(e)===2),       note:'(-e,+1): -sheet gerade only'},
  Qsp_u:  {P:ALL96.filter(e=>quad(e)===1),       note:'(+e,-1): +sheet ungerade only'},
  Qsm_u:  {P:ALL96.filter(e=>quad(e)===3),       note:'(-e,-1): -sheet ungerade — double inversion'},
  speckle:{P:null,                               note:'one random 96-frame per site — disordered'},
  seal96: {P:ALL96,                              note:'full orientation notch — hard boundary'},
};

console.log('=== rel-link-9 : ΔF membranes on O_h^D = 2O x C2 ===');
// reversibility cert: U(-v) must equal U(v)^-1 — paired edges
// share the parity bit.  c&1 violates it (net P per backtrack).
let revBad=0;for(let c=0;c<12;c++)if(BVG[c^1]!==BVINV[BVG[c]])revBad++;
console.log(`BVG mode=${bvgMode}  quadrants: {${['++','+-','-+','--'].map((q,i)=>
  `${q}:${BVG.filter(e=>quad(e)===i).length}`).join(' ')}}  reversibility: ${revBad?'BROKEN ('+revBad+'/12 edges)':'exact (U_-v=U_v^-1)'}`);

// ---------- A. exact permeability spectrum ----------
console.log('\nA exact block fraction |{c: F·BVG[c] in P}|/12 per paint set:');
for(const [name,{P,note}] of Object.entries(SETS)){
  if(P===null)continue;
  const inP=new Uint8Array(96);for(const e of P)inP[e]=1;
  const hist=new Map();let tot=0;
  for(let F=0;F<96;F++){
    let b=0;for(let c=0;c<12;c++)if(inP[bmul(F,BVG[c])])b++;
    hist.set(b,(hist.get(b)||0)+1);tot+=b;
  }
  console.log(`  ${name.padEnd(7)} mean block ${(tot/96/12).toFixed(3)}/attempt | per-frame hist {${[...hist.entries()].sort((a,b)=>a[0]-b[0]).map(([k,v])=>`${k}:${v}`).join(' ')}}  ${note}`);
}
console.log(`  speckle mean block ${(1/96).toFixed(4)}/attempt (uniform over paint draws; per-site block = |{c: F·BVG[c]=F_w}|)`);

// ---------- A2. orthogonality certs ----------
// block rate conditioned on the ARRIVAL quadrant of newF.
// Zero entries where the gate never touches that quadrant.
console.log('\nA2 orthogonality cert — block rate by arrival quadrant (sheet,parity):');
const QN=['(+,g)','(+,u)','(-,g)','(-,u)'];
for(const gname of['classF','sheetM','parityU','Qsm_g','Qsp_u','Qsm_u']){
  const {P}=SETS[gname];const inP=new Uint8Array(96);for(const e of P)inP[e]=1;
  const den=[0,0,0,0],num=[0,0,0,0];
  for(let F=0;F<96;F++)for(let c=0;c<12;c++){
    const nf=bmul(F,BVG[c]);const q=quad(nf);den[q]++;
    if(inP[nf])num[q]++;
  }
  console.log(`  ${gname.padEnd(7)} ${QN.map((q,i)=>`${q}:${den[i]?(num[i]/den[i]).toFixed(3):'  -  '}`).join('  ')}`);
}
console.log(`  paint quadrant sizes: {${[0,1,2,3].map(q=>`${QN[q]}:${ALL96.filter(e=>quad(e)===q).length}`).join(' ')}}`);

// ---------- B + C. live lattice ----------
// rel-link-3 conventions on the 96 register: even-parity spawns,
// trail-wear bias 0.35, contact exclusion at arrival.  TWO painted
// walls (x=4 and x=12) seal the slab x in {5..11}.  Measurements:
// escapes, first-escape tick, the (sheet,parity) census of wall-
// ENTRY arrivals (the filtered flux — under sheetM paint every
// entry must be +sheet, an exact selectivity cert), and the pileup
// profile inside the slab.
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
  console.log('   paint   | escaped | 1st-esc | entries | entry quadrants ++,+-,-+,--      | band in entries | mid(x=8) | adj(x=5,11)');
  for(const [name,{P,note}] of Object.entries(SETS)){
    const grid=new Map();
    const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
    const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
    const inP=new Uint8Array(96);if(P)for(const e of P)inP[e]=1;
    for(const k of wallSites){
      const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
      if(name==='speckle')put({p:s,F:(rnd()*96)|0,wall:1});
      else for(const f of P)put({p:s,F:f,wall:1});
    }
    const walkers=[];
    for(let i=0;i<K;i++)walkers.push({p:[...spawns[(rnd()*spawns.length)|0]],
      F:i%96,prevC:-1,firstX:-1,crossed:false});
    for(const w of walkers)put(w);
    const trail=new Map();const lk=(k,c)=>k*12+c;
    const ent=[0,0,0,0];let entBand=0,midPop=0,adjPop=0,sampleT=0;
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
        const newF=bmul(w.F,BVG[best]);
        let blocked=false;
        for(const ok_ of (grid.get(k2)||[]))
          if(ok_.F===newF){blocked=true;break;}   // o.F^-1·newF=e <=> equal
        if(blocked){w.prevC=-1;continue;}
        del(w);w.p=q;w.F=newF;put(w);
        trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
        trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
        w.prevC=best^1;
        if(isWall(k2)&&!fromWall){ent[quad(newF)]++;if(inP[newF])entBand++;}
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
    const entT=ent.reduce((a,b)=>a+b,0);
    console.log(`   ${name.padEnd(8)}| ${String(xs.length).padStart(4)}/${K}  | ${mfc?mfc.toFixed(0).padStart(5):'   — '}   | ${String(entT).padStart(6)}  | ${ent.map(v=>String(v).padStart(4)).join('')}              | ${entT?(entBand/entT).toFixed(3):'—'}             | ${sampleT?(midPop/sampleT).toFixed(1):'—'}    | ${sampleT?(adjPop/sampleT).toFixed(1):'—'}   ${note}`);
  }
}

console.log(`
=== membrane capability on O_h^D ===
The three gate axes are independent by construction AND by
measurement: the class wall touches only its rotation class in all
four quadrants equally, the sheet band never touches +sheet
arrivals of either parity, the g/u band never touches gerade
arrivals of either sheet — exact zero cross-talk.  The joint
quadrants give a same-size (24-el) three-way comparison for EOS
pileup: pure sheet flip (-e,+1), pure parity flip (+e,-1), and
the double inversion (-e,-1).  Under the default flat vacuum
parity is a conserved species label — the g/u wall is a permanent-
exclusion filter (ungerade walkers pile at the boundary); the
--bvg=allp flux vacuum turns it into a per-tick alternating gate.`);
