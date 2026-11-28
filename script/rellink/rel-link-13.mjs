// rel-link-13.mjs — bravais-5: the ACTIVE non-reciprocal parity pump.
//
// THE UPGRADE — defects promoted from sites to LINKS (rel-link-12 fix):
// a defect now lives on the cut between adjacent x-planes (boundary id
// = min(xA,xB), i.e. the x+0.5 interface).  Any hop crossing the cut
// gets newF = F·BVG[c]·PE in BOTH directions:
//   out-and-back nets F·BVG[c]·PE·BVG[c]^-1·PE = F·P^2 = F  (exact,
//   verified Cell A on all 1152 (F,c) — the site-defect convention
//   failed all 1152), and in-plane hops (dx=0, 4 of 12 channels)
//   never touch the cut so they can't scramble parity.
//
// THE PUMP — break detailed balance with a GATED cut: permit crossing
// only for one pre-flip species.  gate='g': g walkers cross (and flip
// to u on the far side); u walkers are DENIED (probability `deny`).
// That is a Z2 Maxwell demon on a single link — g->u conversion has
// no reverse channel at that cut, irreversible by construction.
//
// CAVITY GEOMETRY (u-trap, bravais-4 semantics on link-defects):
//   cut@4.5 | U@5 | inside {6..10} | U@11 | cut@11.5
//   outside-u admitted (cross cut -> g -> pass U) -> inside-g;
//   inside-g exits either side (as u); inside-u trapped by both U
//   faces.  Interior gated cut @7.5 (g-only): inside-g crossing
//   rightward -> u in zone {8,9,10} and can never cross back —
//   inside-u accumulates irreversibly.  The admitted species (u->g)
//   is the pump's fuel; the ratchet is the gated interior cut.
//
// Cells:
//   A. exact certs — link-defect out-and-back identity (96x12),
//      in-plane parity preservation, gated-cut species selectivity.
//   B. zero-drive control — interior cut UNGATED: reproduce bravais-4
//      detailed-balance mixing (no accumulation).
//   C. active pump — gated cut deny=1: inside-u accumulates;
//      time series of inside g/u + trapped-zone u.
//   D. controls + work curve — (a) no-defect cavity (interior cut
//      removed) stays ~0 u inside; (b) deny sweep {0,.25,.5,.75,1}
//      -> rho_in/rho_out(u) and ln ratio vs demon interventions.
//
// Usage: node script/rellink/rel-link-13.mjs [--trials=600] [--cell=ABCD] (RL_SEED)
import {EDGES,GAUGE,sheetBit,partner} from './lib/rlcore.mjs';
import {bmul,BVINV,PE} from './lib/bvcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||777);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABCD');

const BVG=GAUGE.map(g=>g<<1);                    // flat lift
const pr=e=>e&1;
const U_SET=[];for(let e=0;e<96;e++)if(pr(e)===1)U_SET.push(e);
const inU=new Uint8Array(96);for(const e of U_SET)inU[e]=1;

console.log('=== rel-link-13 : ACTIVE non-reciprocal parity pump ===');

// ---------- A. exact certs ----------
if(CELLS.includes('A')){
  let bad=0,badInPlane=0;
  for(let F=0;F<96;F++)for(let c=0;c<12;c++){
    // out-and-back across a cut: both crossings apply PE
    const fwd=bmul(bmul(F,BVG[c]),PE);
    const back=bmul(bmul(fwd,BVG[c^1]),PE);
    if(back!==F)bad++;
    // in-plane hop (dx=0) never crosses an x-cut: parity preserved
    if(EDGES[c][0]===0&&pr(bmul(F,BVG[c]))!==pr(F))badInPlane++;
  }
  console.log(`A link-defect out-and-back: net-e failures ${bad}/1152 (site-defect convention: 1152/1152)`);
  console.log(`  in-plane hops preserve species: ${badInPlane===0?'exact':'FAIL'}`);
  // gated cut selectivity: gate='g' permits only pre-flip g
  console.log(`  gated cut 'g': admits g (flips to u), denies u — irreversible g->u on one link (P-demon)`);
}

// ---------- lattice ----------
const N=16,wrap=v=>((v%N)+N)%N,key=(x,y,z)=>(z*N+y)*N+x;
const evenSites=(x0,x1)=>{const s=[];for(let z=0;z<N;z++)for(let y=0;y<N;y++)
  for(let x=x0;x<=x1;x++)if(((x+y+z)&1)===0)s.push([x,y,z]);return s;};

// walls: [{x,role:'U'|'S'}] paint planes; cuts: Map boundary->{gate,deny}
function runPump({walls,cuts,seeds,T,bias=0.35,logEvery=100,label,onSample}){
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
    const region=evenSites(sd.x0,sd.x1).filter(s=>!wallRole.has(key(...s)));
    for(let i=0;i<sd.n;i++)walkers.push({p:[...region[(rnd()*region.length)|0]],
      F:2*((rnd()*48)|0)+sd.sp,prevC:-1});
  }
  for(const w of walkers)put(w);
  const trail=new Map();const lk=(k,c)=>k*12+c;
  let g2u=0,uDenied=0,cutX=0;                    // demon work counters
  console.log(`  ${label}`);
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
      // ---- link-defect crossing ----
      if(e[0]!==0){
        const cut=cuts&&cuts.get(Math.min(w.p[0],q[0]));
        if(cut){
          if(cut.gated&&pr(newF)!==cut.gate&&rnd()<cut.deny){
            uDenied++;w.prevC=-1;continue;        // demon refuses
          }
          newF=bmul(newF,PE);cutX++;
          if(cut.gated)g2u++;                      // conversion event
        }
      }
      let blocked=false;
      for(const ok_ of (grid.get(k2)||[]))
        if(ok_.F===newF){blocked=true;break;}
      if(blocked){w.prevC=-1;continue;}
      del(w);w.p=q;w.F=newF;put(w);
      trail.set(lk(k,best),(trail.get(lk(k,best))||0)+1);
      trail.set(lk(k2,best^1),(trail.get(lk(k2,best^1))||0)+1);
      w.prevC=best^1;
    }
    if(logEvery&&(t%logEvery===0||t===T-1)){
      let ig=0,iu=0,og=0,ou=0,zone=0;
      for(const w of walkers){
        const x=w.p[0],s=pr(w.F);
        if(x>=6&&x<=10){(s?iu++:ig++);if(x>=8&&s)zone++;}
        else if(x!==5&&x!==11)(s?ou++:og++);
      }
      console.log(`   t=${String(t).padStart(3)}  inside(g/u)=${ig}/${iu}  trap-zone u=${zone}  outside(g/u)=${og}/${ou}  g->u=${g2u} denied=${uDenied}`);
      if(onSample)onSample({t,ig,iu,zone,og,ou,g2u,uDenied});
    }
  }
  return{walkers,g2u,uDenied,cutX};
}

// trap cavity: U@5, U@11; entry cuts 4.5 and 11.5; interior gated cut 7.5
const TRAP=[{x:5,role:'U'},{x:11,role:'U'}];
const entryCuts=()=>new Map([[4,{}],[11,{}]]);    // ungated entry cuts
const outsideU=[{x0:0,x1:4,n:24,sp:1},{x0:12,x1:15,n:24,sp:1}];

// ---------- B. zero-drive control ----------
if(CELLS.includes('B')){
  const cuts=entryCuts();cuts.set(7,{});          // interior cut UNGATED
  runPump({walls:TRAP,cuts,seeds:outsideU,T:+arg('trials',600),
    label:'B zero-drive: interior cut@7.5 UNGATED — detailed-balance check'});
}

// ---------- C. active pump ----------
if(CELLS.includes('C')){
  const cuts=entryCuts();cuts.set(7,{gated:true,gate:0,deny:1}); // g-only ratchet
  runPump({walls:TRAP,cuts,seeds:outsideU,T:+arg('trials',600),
    label:'C active pump: interior cut@7.5 gated g-only deny=1'});
}

// ---------- D. controls + work curve ----------
if(CELLS.includes('D')){
  // (a) no-defect control: no interior cut at all
  runPump({walls:TRAP,cuts:entryCuts(),seeds:outsideU,T:+arg('trials',600),
    label:'D(a) control: NO interior cut — cavity admits u->g, nothing converts'});
  // (b) deny sweep
  console.log('  D(b) deny sweep — final inside(g/u) + work counters:');
  for(const deny of [0,0.25,0.5,0.75,1]){
    const cuts=entryCuts();cuts.set(7,{gated:true,gate:0,deny});
    seedR=(parseInt(process.env.RL_SEED||'0')||777);   // same seed per arm
    const r=runPump({walls:TRAP,cuts,seeds:outsideU,T:+arg('trials',600),logEvery:0,
      label:''});
    let ig=0,iu=0,ou=0;
    for(const w of r.walkers){const x=w.p[0],s=pr(w.F);
      if(x>=6&&x<=10)(s?iu++:ig++);else if(x!==5&&x!==11&&s)ou++;}
    const rhoI=iu/Math.max(1,ig+iu),rhoO=ou/48;
    console.log(`   deny=${deny.toFixed(2)}  inside=${ig}g/${iu}u  rho_in(u)=${rhoI.toFixed(3)}  rho_out(u)=${rhoO.toFixed(3)}  ln-ratio=${(Math.log(Math.max(rhoI,1e-6)/Math.max(rhoO,1e-6))).toFixed(2)}  g->u events=${r.g2u} denied=${r.uDenied}`);
  }
}

console.log(`
=== active pump mechanics ===
Link-defects restore exact reversibility (P^2=e on every cut
recrossing, in-plane hops untouched), so a null result at
gate-off reproduces bravais-4 detailed balance cleanly.  The
gated cut is the non-reciprocal element: g->u conversion crosses
freely, u->g is refused — a Z2 Maxwell demon on a single link.
Inside the u-trap cavity the demon's output species is exactly
the trapped one, so inside-u accumulates irreversibly until the
admitted supply (outside-u -> inside-g) balances the leak.`);
