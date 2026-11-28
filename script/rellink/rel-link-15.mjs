// rel-link-15.mjs — bravais-7: the FUNDED Maxwell demon.
//
// Closes the thermodynamic loop left open by rel-link-13: the
// bravais-5 demon metered refusals but never PAID for them — an
// unfunded isothermal demon violates the ledger the rest of the
// family keeps (moore26's qPumpCarnot discipline).  Here the gated
// interior cut carries a FUEL register H:
//   each refusal (u denied at the g-gate) debits `cost` from H;
//   when H < cost the gate FAILS OPEN — the cut reverts to an
//   ungated link-defect (deny=0, detailed balance).
// Optional refuel: H topped up at rate r per tick (capped at Hmax).
//
// Falsifiable signatures:
//   finite fuel: enrichment is TRANSIENT — inside-u rises while
//     funded, decays toward the 50/50 phase-space equilibrium once
//     the fuel is spent.  No perpetual accumulation.
//   refuel rate: steady-state enrichment tracks the denial-rate
//     budget — ln(rho_in/rho_out) per fuel token is the demon's
//     "work budget" curve.
//
// Cavity (unchanged from rel-link-13):
//   cut@4.5 | U@5 | inside {6..10} | U@11 | cut@11.5
//   interior gated cut @7.5 (g-only while funded), zone {8,9,10}.
//
// Cells:
//   A. cert — exact debit: refusals decrement H by cost; post-
//      depletion crossings pass ungated.
//   B. finite-fuel transient — rise then decay to equilibrium.
//   C. refuel-rate sweep r in {0,.1,.5,2,inf} — steady-state
//      inside-u + ln-ratio vs cumulative spend.
//
// Usage: node script/rellink/rel-link-15.mjs [--trials] [--cell=ABC] (RL_SEED)
import {EDGES,GAUGE} from './lib/rlcore.mjs';
import {bmul,PE} from './lib/bvcore.mjs';

let seedR=(parseInt(process.env.RL_SEED||'0')||888);
const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
const arg=(k,d)=>{const a=process.argv.find(a=>a.startsWith('--'+k+'='));
  return a?a.slice(k.length+3):d;};
const CELLS=arg('cell','ABC');

const BVG=GAUGE.map(g=>g<<1);
const pr=e=>e&1;
const U_SET=[];for(let e=0;e<96;e++)if(pr(e)===1)U_SET.push(e);

console.log('=== rel-link-15 : FUNDED Maxwell demon ===');

const N=16,wrap=v=>((v%N)+N)%N,key=(x,y,z)=>(z*N+y)*N+x;
const evenSites=(x0,x1)=>{const s=[];for(let z=0;z<N;z++)for(let y=0;y<N;y++)
  for(let x=x0;x<=x1;x++)if(((x+y+z)&1)===0)s.push([x,y,z]);return s;};

// walls [{x,role}]; cuts Map boundary->{gated,gate,deny,H,cost,refuel,Hmax}
function runFunded({walls,cuts,seeds,T,bias=+arg('bias',0.35),logEvery=100,label}){
  const wallRole=new Map();
  for(const {x,role} of walls)for(let z=0;z<N;z++)for(let y=0;y<N;y++)
    if(((x+y+z)&1)===0)wallRole.set(key(x,y,z),role);
  const grid=new Map();
  const put=w=>{const k=key(...w.p);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(w);};
  const del=w=>{const k=key(...w.p);const a=grid.get(k);a.splice(a.indexOf(w),1);};
  for(const [k,role] of wallRole){
    const s=[k%N,((k/N)|0)%N,(k/(N*N))|0];
    if(role==='U')for(const f of U_SET)put({p:s,F:f,wall:1});
  }
  const walkers=[];
  for(const sd of seeds){
    const region=evenSites(sd.x0,sd.x1).filter(s=>!wallRole.has(key(...s)));
    for(let i=0;i<sd.n;i++)walkers.push({p:[...region[(rnd()*region.length)|0]],
      F:2*((rnd()*48)|0)+sd.sp,prevC:-1});
  }
  for(const w of walkers)put(w);
  const trail=new Map();const lk=(k,c)=>k*12+c;
  const stats={g2u:0,u2g:0,denied:0,spent:0,ungatedPass:0};
  const snap=()=>{let ig=0,iu=0,ou=0;
    for(const w of walkers){const x=w.p[0],s=pr(w.F);
      if(x>=6&&x<=10)(s?iu++:ig++);else if(x!==5&&x!==11&&s)ou++;}
    return {ig,iu,ou};};
  console.log(`  ${label}`);
  const hist=[];
  for(let t=0;t<T;t++){
    // refuel
    for(const c of cuts.values())
      if(c.refuel)c.H=Math.min(c.Hmax,c.H+c.refuel);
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
      if(e[0]!==0){
        const ct=cuts.get(Math.min(w.p[0],q[0]));
        if(ct){
          if(ct.gated&&pr(newF)!==ct.gate&&rnd()<ct.deny){
            if(ct.H===Infinity||ct.H>=ct.cost){
              stats.denied++;
              if(ct.H!==Infinity){ct.H-=ct.cost;stats.spent+=ct.cost;}
              w.prevC=-1;continue;
            }else{stats.ungatedPass++;}      // gate failed open
          }
          newF=bmul(newF,PE);
          if(ct.gated&&pr(newF)!==ct.gate)stats.u2g++;   // u crossed -> converted
          else if(ct.gated)stats.g2u++;                  // g crossed -> converted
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
      const s=snap(),H=[...cuts.values()].find(c=>c.gated)?.H;
      console.log(`   t=${String(t).padStart(4)}  inside=${s.ig}g/${s.iu}u  outside_u=${s.ou}  H=${H===Infinity?'inf':H.toFixed(1)}  g2u=${stats.g2u} u2g=${stats.u2g} denied=${stats.denied} spent=${stats.spent} failopen=${stats.ungatedPass}`);
      hist.push({t,...s,H});
    }
  }
  if(!hist.length)hist.push({t:T,...snap(),H:cuts.get(7)?.H});
  return {walkers,stats,hist};
}

const TRAP=[{x:5,role:'U'},{x:11,role:'U'}];
const baseCuts=()=>new Map([[4,{}],[11,{}]]);
const outsideU=[{x0:0,x1:4,n:24,sp:1},{x0:12,x1:15,n:24,sp:1}];

// ---------- A. exact debit cert ----------
if(CELLS.includes('A')){
  const cuts=baseCuts();cuts.set(7,{gated:true,gate:0,deny:1,H:5,cost:1});
  const r=runFunded({walls:TRAP,cuts,seeds:outsideU,T:800,
    label:'A cert: H=5, cost=1 — exactly 5 refusals then fail-open'});
  console.log(`   cert: denied=${r.stats.denied} (expect exactly 5), spent=${r.stats.spent}, failopen passes=${r.stats.ungatedPass} — ${r.stats.denied===5&&r.stats.ungatedPass>0?'PASS':'check'}`);
}

// ---------- B. finite-fuel transient ----------
if(CELLS.includes('B')){
  // H must sit BELOW saturation demand (~74 at this density): the
  // demon spends only on actual u attempts — it idles funded once
  // the trap fills.  H=30 exhausts mid-pump so the decay shows.
  const cuts=baseCuts();cuts.set(7,{gated:true,gate:0,deny:1,H:30,cost:1});
  runFunded({walls:TRAP,cuts,seeds:outsideU,T:+arg('trials',2000),
    label:'B finite fuel H=30: rise while funded, decay after'});
}

// ---------- C. refuel-rate sweep ----------
if(CELLS.includes('C')){
  console.log('  C refuel-rate sweep (T=2000, cost=1, Hmax=20):');
  for(const rr of [0,0.1,0.5,2,Infinity]){
    const cuts=baseCuts();
    cuts.set(7,{gated:true,gate:0,deny:1,
      H:rr===Infinity?Infinity:20,cost:1,
      refuel:rr===Infinity?0:rr,Hmax:20});
    seedR=(parseInt(process.env.RL_SEED||'0')||888);
    const r=runFunded({walls:TRAP,cuts,seeds:outsideU,T:+arg('trials',2000),logEvery:0,label:''});
    const s=r.hist[r.hist.length-1];
    const rhoI=s.iu/Math.max(1,s.ig+s.iu),rhoO=s.ou/48;
    console.log(`   r=${rr===Infinity?'inf':rr}  inside=${s.ig}g/${s.iu}u  rho_in=${rhoI.toFixed(3)} rho_out=${rhoO.toFixed(3)}  ln-ratio=${Math.log(Math.max(rhoI,1e-6)/Math.max(rhoO,1e-6)).toFixed(2)}  denied=${r.stats.denied} spent=${r.stats.spent} failopen=${r.stats.ungatedPass}  work->gain=${r.stats.spent? (Math.log(Math.max(rhoI,1e-6)/Math.max(rhoO,1e-6))/r.stats.spent).toFixed(4):'—'}`);
  }
}

console.log(`
=== funded-demon mechanics ===
The demon now pays: each refusal debits H; an empty register
fails open and detailed balance resumes.  Enrichment funded by
a finite tank is a TRANSIENT — inside-u falls back toward the
50/50 phase-space equilibrium once H < cost.  Refuel rate sets
the denial-rate budget; ln(rho_in/rho_out)/spent is the demon's
work->gain figure — the rel-link answer to a Carnot ledger.`);
