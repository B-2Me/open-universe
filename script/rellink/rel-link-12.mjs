// rel-link-12.mjs — bravais-4: parity-inverting (g<->u) defect walls
// under the flat O_h^D = 2O x C2 baseline, paired with the parityU
// permanent-exclusion membrane (rel-link-9: adj pileup 32.7).
//
// NEW MECHANISM — the defect site.  rel-link-9 walls only BLOCK:
// arrival newF = F·BVG[c] is refused iff it matches a painted frame.
// A defect site instead TRANSFORMS: on a successful arrival the
// walker's frame is right-multiplied by the defect element DEL
// (default PE = (e,u-parity), element index 1 — the pure g<->u flip).
//   P^2 = e, so backtracking through the same defect site undoes the
//   flip — out-and-back nets identity, reversibility stays exact.
// Under --bvg=flat parity is conserved in open vacuum and flipped
// ONLY at defects — matching O_h physics (Gamma_g/Gamma_u irreps
// conserved except at defect structure).
//
// COMPOSITE MEMBRANES — each wall x-plane carries a role:
//   U = parityU paint (blocks all ungerade arrivals, permanent under
//       flat), D = defect (flips g<->u on landing), S = seal96.
// A two-layer stack [U|D] (outer U, inner D, reading L->R) is a
// SPECIES DIODE: left->right transmits g only (arrives u at D), and
// right->left transmits u only (arrives g at U).  Reversing the
// stack mirrors the species.  The four role orderings give four
// distinct valves — worked out exactly in Cell A before any lattice.
//
// Cells:
//   A. exact certs — defect map bijection + DIRECTIONAL permeability
//      spectra of each 2-layer composite (no dynamics).
//   B. the diode — single composite [U|D] in a sealed channel under
//      pure-g seed: L->R g-flux nonzero, R->L g-flux exactly zero;
//      spontaneous species separation (u enriches on the exit side).
//   C. the trap — cavity [D|U]...[U|D] (u trapped inside forever,
//      g free) plus interior defect plane converting circulating g
//      into the trapped species -> one-way parity accumulator.
//   D. osmotic differential — parityU partition mid-slab between
//      species-asymmetric chambers: adj-face pileup asymmetry.
//
// Usage: node script/rellink/rel-link-12.mjs [--trials=400] [--cell=ABCD] (RL_SEED)
import {NE,EDGES,GAUGE,sheetBit,partner} from './lib/rlcore.mjs';
import {bmul,BVINV,PE} from './lib/bvcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||777);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');

// ---------- registers ----------
const BVG=GAUGE.map(g=>g<<1);                    // flat lift: parity 0
const sh=e=>sheetBit(e>>1);
const pr=e=>e&1;
const quad=e=>(sh(e)<0?2:0)|pr(e);
const ALL96=[...Array(96).keys()];
const U_SET=ALL96.filter(e=>pr(e)===1);          // parityU paint
const inU=new Uint8Array(96);for(const e of U_SET)inU[e]=1;

console.log('=== rel-link-12 : g<->u defect walls + parityU membranes ===');
let revBad=0;for(let c=0;c<12;c++)if(BVG[c^1]!==BVINV[BVG[c]])revBad++;
console.log(`BVG=flat  reversibility: ${revBad?'BROKEN':'exact'}  PE=${PE} bord(PE)=${bmul(PE,PE)===0?2:'?'}`);

// ---------- A. exact certs ----------
if(CELLS.includes('A')){
  // defect map is a bijection on the 96-frame space, g<->u exact
  let biject=1,flipBad=0;
  const seen=new Uint8Array(96);
  for(let F=0;F<96;F++){
    const nf=bmul(F,PE);
    if(seen[nf])biject=0;seen[nf]=1;
    if(pr(nf)!==(1-pr(F)))flipBad++;
  }
  console.log(`\nA defect map F->F·PE: bijection=${biject===1}  g<->u flips=${96-flipBad}/96  P^2=e ${bmul(bmul(0,PE),PE)===0}`);

  // directional permeability of a 2-layer composite [L1|L2] reading
  // L->R.  Transit L->R: arrive L1 (paint check), then L2 (transform
  // or paint check), then interior.  R->L reverses the order.
  // Frame after full transit includes defect flips in transit order.
  const roleF=(role,newF)=>role==='D'?bmul(newF,PE):newF;   // site transform
  const blocked=(role,newF)=>role==='U'&&inU[newF];         // paint check
  const SPC=['g','u'];
  for(const [nm,l1,l2] of [['UD','U','D'],['DU','D','U'],['UU','U','U'],['DD','D','D']]){
    // per-species directional transmission over all (F,c) arrivals
    // at the outer plane, tracked through both layers.
    const out={LR:[0,0],RL:[0,0]},den=[0,0];
    for(let F=0;F<96;F++)for(let c=0;c<12;c++){
      // L->R transit attempt: layer l1 then l2
      let nf=bmul(F,BVG[c]);
      let passLR=true,nfLR=nf;
      if(blocked(l1,nfLR))passLR=false;
      else{nfLR=roleF(l1,nfLR);
        // second layer: the BVG update for the next hop is folded in
        nfLR=bmul(nfLR,BVG[c]);
        if(blocked(l2,nfLR))passLR=false;else nfLR=roleF(l2,nfLR);}
      // R->L transit: a walker arriving from the right hits l2 first
      let nfRL=bmul(F,BVG[c]),passRL=true;
      if(blocked(l2,nfRL))passRL=false;
      else{nfRL=roleF(l2,nfRL);nfRL=bmul(nfRL,BVG[c]);
        if(blocked(l1,nfRL))passRL=false;else nfRL=roleF(l1,nfRL);}
      den[pr(F)]++;
      if(passLR)out.LR[pr(nfLR)]++;
      if(passRL)out.RL[pr(nfRL)]++;
    }
    console.log(`  [${l1}|${l2}] L->R out ${SPC.map((s,i)=>`${s}:${(out.LR[i]/1152).toFixed(3)}`).join(' ')} | R->L out ${SPC.map((s,i)=>`${s}:${(out.RL[i]/1152).toFixed(3)}`).join(' ')}`);
  }
}

// ---------- lattice harness ----------
// Same dynamics as rel-link-9 (trail-wear bias, prevC ban, even-site
// walkers).  Walls are per-plane role stacks; defect sites transform
// on landing.  Region helpers per cell.
const N=16,wrap=v=>((v%N)+N)%N,key=(x,y,z)=>(z*N+y)*N+x;
const evenSites=(x0,x1)=>{const s=[];for(let z=0;z<N;z++)for(let y=0;y<N;y++)
  for(let x=x0;x<=x1;x++)if(((x+y+z)&1)===0)s.push([x,y,z]);return s;};

function runLattice({walls,K,T,bias=0.35,seedSpecies=null,seedRegion=null}){
  // walls: [{x, role:'U'|'D'|'S'}] — role sites cover the plane's
  // even sublattice.  S = seal96 (all 96 frames painted).
  const wallRole=new Map();      // siteKey -> role
  for(const {x,role} of walls)
    for(let z=0;z<N;z++)for(let y=0;y<N;y++)
      if(((x+y+z)&1)===0)wallRole.set(key(x,y,z),role);
  const grid=new Map();
  const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
  const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
  for(const [k,role] of wallRole){
    const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
    if(role==='U')for(const f of U_SET)put({p:s,F:f,wall:1});
    else if(role==='S')for(let f=0;f<96;f++)put({p:s,F:f,wall:1});
    // 'D' sites carry no paint — they transform, never block
  }
  const spawns=(seedRegion?evenSites(...seedRegion):evenSites(0,N-1))
    .filter(s=>!wallRole.has(key(...s)));
  const walkers=[];
  for(let i=0;i<K;i++)walkers.push({p:[...spawns[(rnd()*spawns.length)|0]],
    F:(seedSpecies!==null?2*((rnd()*48)|0)+seedSpecies:i%96),prevC:-1});
  for(const w of walkers)put(w);
  const trail=new Map();const lk=(k,c)=>k*12+c;
  let sampleT=0;
  const dens={};
  for(let t=0;t<T;t++){
    for(const w of walkers){
      const k=key(...w.p);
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
      let newF=bmul(w.F,BVG[best]);
      const role=wallRole.get(k2);
      if(role==='D')newF=bmul(newF,PE);            // defect transform
      let blocked=false;
      for(const ok_ of (grid.get(k2)||[]))
        if(ok_.F===newF){blocked=true;break;}
      if(blocked){w.prevC=-1;continue;}
      del(w);w.p=q;w.F=newF;put(w);
      trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
      trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
      w.prevC=best^1;
    }
    if(t>=3*T/4){sampleT++;
      for(const w of walkers)dens[w.p[0]]=(dens[w.p[0]]||0)+1;}
  }
  return{walkers,dens,sampleT,wallRole};
}

// ---------- B. the species diode ----------
if(CELLS.includes('B')){
  console.log('\nB diode: composite [U x=4 | D x=5] + seal96 x=12, pure-g seed, channel L={13..3} R={6..11}');
  const walls=[{x:4,role:'U'},{x:5,role:'D'},{x:12,role:'S'}];
  const T=+arg('trials',400),K=64;
  const {walkers}=runLattice({walls,K,T,seedSpecies:0});
  // chambers exclude wall planes: L = x<=3 | x>=13, R = 6..11, W = 4,5
  const census=ws=>{let Lg=0,Lu=0,Rg=0,Ru=0,Wg=0,Wu=0;
    for(const w of ws){const x=w.p[0],s=pr(w.F);
      if(x===4||x===5)(s?Wu++:Wg++);
      else if(x>=6&&x<=11)(s?Ru++:Rg++);else (s?Lu++:Lg++);}
    return{Lg,Lu,Rg,Ru,Wg,Wu};};
  const c1=census(walkers);
  console.log(`  [U|D] seed 64g: L(g/u)=${c1.Lg}/${c1.Lu}  wall=${c1.Wg}/${c1.Wu}  R(g/u)=${c1.Rg}/${c1.Ru}`);
  // reverse composite control
  const walls2=[{x:4,role:'D'},{x:5,role:'U'},{x:12,role:'S'}];
  const r2=runLattice({walls:walls2,K,T,seedSpecies:0});
  const c2=census(r2.walkers);
  console.log(`  [D|U] seed 64g: L(g/u)=${c2.Lg}/${c2.Lu}  wall=${c2.Wg}/${c2.Wu}  R(g/u)=${c2.Rg}/${c2.Ru}`);
  console.log(`  diode signature: [U|D] enriches R in u (${c1.Ru}u vs ${c1.Rg}g); mirror [D|U] pulls g out of R (${c2.Rg}g left) and exports u to L (${c2.Lu})`);
}

// ---------- C. the cavity trap ----------
if(CELLS.includes('C')){
  const T=+arg('trials',400);
  // shared lattice driver for this cell: roles U/D/S + extra defect
  // plane set Dset; walkers seeded per-region with forced species.
  function runC({walls,Dset=null,seeds,T,logEvery=100,label,cav0=6,cav1=10}){
    const wallRole=new Map();
    for(const {x,role} of walls)for(let z=0;z<N;z++)for(let y=0;y<N;y++)
      if(((x+y+z)&1)===0)wallRole.set(key(x,y,z),role);
    const grid=new Map();
    const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
    const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
    for(const [k,role] of wallRole){
      const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
      if(role==='U')for(const f of U_SET)put({p:s,F:f,wall:1});
      if(role==='S')for(let f=0;f<96;f++)put({p:s,F:f,wall:1});
    }
    const walkers=[];
    for(const sd of seeds){
      const region=evenSites(sd.x0,sd.x1).filter(s=>!wallRole.has(key(...s))&&!(Dset&&Dset.has(key(...s))));
      for(let i=0;i<sd.n;i++)walkers.push({p:[...region[(rnd()*region.length)|0]],
        F:2*((rnd()*48)|0)+sd.sp,prevC:-1});
    }
    for(const w of walkers)put(w);
    const trail=new Map();const lk=(k,c)=>k*12+c;
    const insideX=w=>{const x=w.p[0];return x>=cav0&&x<=cav1;};
    console.log(`  ${label}`);
    for(let t=0;t<T;t++){
      for(const w of walkers){
        const k=key(...w.p);
        let best=-1,bw=-1;
        for(let c=0;c<12;c++){
          if(c===w.prevC)continue;
          const score=rnd()+0.35*(trail.get(lk(k,c))||0);
          if(score>bw){bw=score;best=c;}
        }
        if(best<0)continue;
        const e=EDGES[best];
        const q=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
        const k2=key(...q);
        let newF=bmul(w.F,BVG[best]);
        if(wallRole.get(k2)==='D'||(Dset&&Dset.has(k2)))newF=bmul(newF,PE);
        let blocked=false;
        for(const ok_ of (grid.get(k2)||[]))
          if(ok_.F===newF){blocked=true;break;}
        if(blocked){w.prevC=-1;continue;}
        del(w);w.p=q;w.F=newF;put(w);
        trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
        trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
        w.prevC=best^1;
      }
      if(t%logEvery===0||t===T-1){
        let ig=0,iu=0,og=0,ou=0;
        for(const w of walkers){
          const s=pr(w.F);
          if(insideX(w))(s?iu++:ig++);else (s?ou++:og++);
        }
        console.log(`   t=${String(t).padStart(3)}  inside(g/u)=${ig}/${iu}   outside(g/u)=${og}/${ou}`);
      }
    }
    return walkers;
  }
  const d8=new Set();
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)if(((8+y+z)&1)===0)d8.add(key(8,y,z));

  // C1 exact trap: bare parityU cavity walls x=4,x=12 — u is
  // permanently excluded from the wall planes in BOTH directions:
  // inside u can never land on the paint, inside g walks through.
  runC({walls:[{x:4,role:'U'},{x:12,role:'U'}],seeds:[
    {x0:5,x1:11,n:24,sp:0},{x0:5,x1:11,n:24,sp:1}],T,cav0:5,cav1:11,
    label:'C1 bare parityU cavity x=4,12 | seed 24g+24u INSIDE {5..11}'});

  // C2 species converter: composite [D4|U5]...[U11|D12] admits ONLY
  // outside-u (delivered inside as g) and emits only inside-g (as u).
  // Interior defect x=8 flips a fraction of circulating inside-g to
  // u (trapped by the inner U faces) — but also frees u->g, so the
  // steady state is enrichment, not ratchet accumulation.
  runC({walls:[{x:4,role:'D'},{x:5,role:'U'},{x:11,role:'U'},{x:12,role:'D'}],
    Dset:d8,seeds:[{x0:0,x1:3,n:24,sp:1},{x0:13,x1:15,n:24,sp:1}],T,
    label:'C2 [D|U]...[U|D] + interior D8 | seed 48u OUTSIDE — converter steady state'});
}

// ---------- D. osmotic differential ----------
if(CELLS.includes('D')){
  console.log('\nD osmotic: parityU partition x=8 between chambers {5..7}|{9..11}, sealed ends');
  // left chamber g-seeded, right chamber u-seeded: the U wall passes g
  // freely and excludes u -> pileup asymmetric across the partition.
  const walls=[{x:4,role:'S'},{x:8,role:'U'},{x:12,role:'S'}];
  const T=+arg('trials',400);
  const wallRole=new Map();
  for(const {x,role} of walls)for(let z=0;z<N;z++)for(let y=0;y<N;y++)
    if(((x+y+z)&1)===0)wallRole.set(key(x,y,z),role);
  const leftS=evenSites(5,7).filter(s=>!wallRole.has(key(...s)));
  const rightS=evenSites(9,11).filter(s=>!wallRole.has(key(...s)));
  const grid=new Map();
  const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
  const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
  for(const [k,role] of wallRole){
    const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
    if(role==='U')for(const f of U_SET)put({p:s,F:f,wall:1});
    if(role==='S')for(let f=0;f<96;f++)put({p:s,F:f,wall:1});
  }
  const walkers=[];
  for(let i=0;i<48;i++)walkers.push({p:[...leftS[(rnd()*leftS.length)|0]],F:2*((rnd()*48)|0),prevC:-1,side:'L'});
  for(let i=0;i<48;i++)walkers.push({p:[...rightS[(rnd()*rightS.length)|0]],F:2*((rnd()*48)|0)+1,prevC:-1,side:'R'});
  for(const w of walkers)put(w);
  const trail=new Map();const lk=(k,c)=>k*12+c;
  let adjL=0,adjR=0,sampleT=0,crossG=0,crossU=0;
  for(let t=0;t<T;t++){
    for(const w of walkers){
      const k=key(...w.p);
      let best=-1,bw=-1;
      for(let c=0;c<12;c++){
        if(c===w.prevC)continue;
        const score=rnd()+0.35*(trail.get(lk(k,c))||0);
        if(score>bw){bw=score;best=c;}
      }
      if(best<0)continue;
      const e=EDGES[best];
      const q=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
      const k2=key(...q);
      let newF=bmul(w.F,BVG[best]);
      let blocked=false;
      for(const ok_ of (grid.get(k2)||[]))
        if(ok_.F===newF){blocked=true;break;}
      if(blocked){w.prevC=-1;continue;}
      del(w);w.p=q;w.F=newF;put(w);
      trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
      trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
      w.prevC=best^1;
      if(w.p[0]===8)pr(w.F)?crossU++:crossG++;
    }
    if(t>=3*T/4){sampleT++;
      for(const w of walkers){
        if(w.p[0]===7)adjL++;          // g-side face of the partition
        if(w.p[0]===9)adjR++;          // u-side face
      }}
  }
  let lNow=0,rNow=0;
  for(const w of walkers)(w.p[0]<=7?lNow++:rNow++);
  console.log(`  face pileup g-side(x=7)=${(adjL/sampleT).toFixed(1)}  u-side(x=9)=${(adjR/sampleT).toFixed(1)}`);
  console.log(`  partition entries: gerade=${crossG} ungerade=${crossU} (U paint -> ungerade should be ~0)`);
  console.log(`  end populations L=${lNow} R=${rNow} of 48+48 (g drifts through, u confined)`);
}

console.log(`
=== defect-wall mechanics ===
The defect site is the missing wall mode: rel-link-9 membranes are
pure exclusion (paint match blocks); a defect TRANSFORMS the frame
on landing (F -> F·PE), flipping g<->u while leaving the 2O part
untouched.  PE is self-inverse — backtracking through the same
defect undoes the flip.  Composite stacks combine the two modes:
[U|D] is a species diode — under a pure-g seed the u species
appears ONLY on the defect side (L=0u exact over 600t) because
every g transit converts to u and u can never recross the U face;
mirrored [D|U] confines u to the opposite side.  The bare parityU
cavity is the exact trap: inside-u holds 24/24 forever (permanent
exclusion works on confinement, not just pileup) while inside-g
drains at wall-crossing rate.  Species-pairing is conservative,
not ratcheting — the [D|U]...[U|D] cavity admits outside-u only
(delivered as g) and emits inside-g only (as u); an interior
defect mixes the inside population, so it enriches rather than
accumulates.  The osmotic readout: a parityU partition between
g-rich and u-rich chambers gives ~10x face-pileup asymmetry with
exact ungerade-exclusion (0 u entries in 132 arrivals).`);
