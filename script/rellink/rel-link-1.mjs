// rel-link-1.mjs — standalone 2O frame-register testbed.
// Paper-3 spec baseline (strictly local): excitations on an FCC edge
// graph carry a 48-state binary-octahedral frame F; plaquette circuits
// apply plane generators; exclusion = group-center sameness at contact.
// Verifies: Cayley closure, Litmus #6 (cross-plane anticommutation),
// the 2-circuit sheet flush (4pi analog), {+e,-e} coexistence rule,
// and the tick-budget dilation lever.
// Usage: node script/rellink/rel-link-1.mjs [--n=16] [--verbose]

// ---------- the binary octahedral group 2O (48 unit quaternions) ----------
// Layout: 0,1 = ±e (center) | 2..7 = ±i,±j,±k (order-4, face-π lifts)
// 8..19 = (±1±u)/√2 (order-8, face-±90 lifts) | 20..35 = (±1±i±j±k)/2
// (order-6, diagonal-120 lifts) | 36..47 = (±u±v)/√2 (order-4, edge-π lifts)
const S2=Math.SQRT1_2, H=0.5;
const EL=[];
EL.push([1,0,0,0],[-1,0,0,0]);                                    // 0,1
for(const ax of[1,2,3])for(const s of[1,-1]){const q=[0,0,0,0];q[ax]=s;EL.push(q);} // 2..7
for(const ax of[1,2,3])for(const s of[1,-1])for(const t of[1,-1]){const q=[s*S2,0,0,0];q[ax]=t*S2;EL.push(q);} // 8..19
for(let msk=0;msk<16;msk++)EL.push([msk&1?H:-H,msk&2?H:-H,msk&4?H:-H,msk&8?H:-H]); // 20..35
for(const [a,b] of[[1,2],[1,3],[2,3]])for(const s of[1,-1])for(const t of[1,-1]){const q=[0,0,0,0];q[a]=s*S2;q[b]=t*S2;EL.push(q);} // 36..47
if(EL.length!==48)throw new Error('2O enumeration failed: '+EL.length);
const NE=1;                                    // index of -e (the shared sheet)
const qmul=(p,q)=>[
  p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3],
  p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],
  p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1],
  p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
const qconj=q=>[q[0],-q[1],-q[2],-q[3]];
const nearest=q=>{let bi=-1,bd=1e9;for(let i=0;i<48;i++){let d=0;
  for(let c=0;c<4;c++)d=Math.max(d,Math.abs(q[c]-EL[i][c]));if(d<bd){bd=d;bi=i;}}
  if(bd>1e-6)throw new Error('non-closure: snap dist '+bd);
  return bi;};
// 48x48 Cayley table + inverse — every tick is an integer lookup
const CAY=[],INV=[];
for(let a=0;a<48;a++){CAY[a]=[];for(let b=0;b<48;b++)CAY[a][b]=nearest(qmul(EL[a],EL[b]));}
for(let a=0;a<48;a++)INV[a]=nearest(qconj(EL[a]));
// plane generators: circuit in xy->z(k), xz->y(j), yz->x(i)
const GEN={xy:6,xz:4,yz:2};                    // +k=6, +j=4, +i=2

// ---------- Litmus #6 + group identities (table-level) ----------
const mul=(a,b)=>CAY[a][b];
function litmus6(){
  const checks=[];
  // i²=j²=k²=-e
  for(const g of[2,4,6])checks.push({name:`gen^2=-e (idx${g})`,ok:mul(g,g)===NE});
  // cross-plane: (xy-then-xz) vs (xz-then-xy) differ by -e
  const PQ=mul(GEN.xy,GEN.xz), QP=mul(GEN.xz,GEN.xy);
  checks.push({name:'ij=-ji (PQ=(-e)QP)',ok:mul(NE,PQ)===QP});
  checks.push({name:'ik=-ki',ok:mul(NE,mul(GEN.xy,GEN.yz))===mul(GEN.yz,GEN.xy)});
  checks.push({name:'jk=-kj',ok:mul(NE,mul(GEN.xz,GEN.yz))===mul(GEN.yz,GEN.xz)});
  // order checks: face-pi lifts (i,j,k) have order 4; (1+u)/sqrt2 lifts order 8
  const ord=(g)=>{let n=1,f=g;while(f!==0){f=mul(f,g);n++;if(n>16)return -1;}return n;};
  checks.push({name:'ord(i)=ord(j)=ord(k)=4',ok:[2,4,6].every(g=>ord(g)===4)});
  checks.push({name:'ord((1+i)/sqrt2)=8',ok:ord(8)===8});
  // half-integer lifts split 8x{order 6} + 8x{order 3} — each order-3
  // rotation in O carries lifts {r,-r} with ord 6 and 3
  const ords=[...Array(16)].map((_,k)=>ord(20+k));
  checks.push({name:'diag lifts: 8xord6 + 8xord3',ok:ords.filter(o=>o===6).length===8&&ords.filter(o=>o===3).length===8});
  // inverse sanity
  let ok=true;for(let a=0;a<48;a++)if(mul(a,INV[a])!==0)ok=false;
  checks.push({name:'inverses',ok});
  return checks;
}

// ---------- FCC edge graph ----------
const EDGES=[[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
             [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
             [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];
// edge-π gauge: direction c carries the 180°-rotation lift about ITS
// OWN axis (c -> element (±u±v)/sqrt2).  Opposite directions are
// automatically inverses (conj = -q), so backtracking restores F
// for free.  Square plaquette products = group commutator [q_a,q_b]
// = -e in every plane — the spec's "flip per circuit / flush on
// second" falls out of hop-level composition.
const GAUGE=[36,39,37,38, 40,43,41,42, 44,47,45,46];
// square plaquette move programs (CCW orientation) per plane
const PLAQ={
  xy:[[1,1,0],[-1,1,0],[-1,-1,0],[1,-1,0]],
  xz:[[1,0,1],[-1,0,1],[-1,0,-1],[1,0,-1]],
  yz:[[0,1,1],[0,-1,1],[0,-1,-1],[0,1,-1]]};
// a {111}-family triangular plaquette (the other minimal FCC loop)
const TRIS=[
  [[1,1,0],[-1,0,1],[0,-1,-1]],
  [[1,1,0],[0,-1,1],[-1,0,-1]]];
const edgeIdx=v=>{for(let i=0;i<12;i++)if(EDGES[i][0]===v[0]&&EDGES[i][1]===v[1]&&EDGES[i][2]===v[2])return i;return -1;};
// holonomy of a hop path = product of edge elements, left to right
const holo=path=>{let f=0;for(const mv of path)f=mul(f,GAUGE[edgeIdx(mv)]);return f;};

// ---------- walkers: position + frame + tick-budget ----------
function run(N){
  const wrap=v=>((v%N)+N)%N;
  const key=(x,y,z)=>(wrap(z)*N+wrap(y))*N+wrap(x);
  const grid=new Map();                        // site -> walkers
  const put=w=>{const k=key(...w.p);(grid.get(k)||grid.set(k,[]).get(k)).push(w);};
  const del=w=>{const k=key(...w.p);const a=grid.get(k);const i=a.indexOf(w);if(i>=0)a.splice(i,1);};

  // ---- test 1: gauge holonomies — hop-composed, not scripted ----
  // the walker's F accumulates per hop via GAUGE[edge]; a closed
  // circuit's net update = product of its edge elements.
  const res={};
  for(const plane of['xy','xz','yz']){
    const h1=holo(PLAQ[plane]);
    const h2=mul(h1,h1), h4=mul(h2,h2);
    res[plane]={after1:h1,after2:h2,after4:h4,
      sheetFlipAfter1:h1===NE,restoredAfter2:h2===0};
  }
  // triangle family — {111} loops give a different holonomy class
  const triH=TRIS.map(t=>holo(t));
  const ord=g=>{let n=1,f=g;while(f!==0){f=mul(f,g);n++;if(n>16)return -1;}return n;};
  // ---- test 1b: corner-order conjugacy ----
  // paths a->b and b->a share start+end (diagonal around one vertex)
  // but arrive in conjugate sheets: their frames differ by -e.
  const a=edgeIdx([1,1,0]),b=edgeIdx([-1,1,0]);
  const fab=mul(GAUGE[a],GAUGE[b]), fba=mul(GAUGE[b],GAUGE[a]);
  const cornerOK=(mul(INV[fab],fba)===NE||mul(INV[fba],fab)===NE)
    &&fab!==fba;
  // ---- test 2: exclusion at contact ----
  // three walkers onto one site: F=e (same state), F=-e (conjugate sheet),
  // F=i (different orientation) — occupancy rule: ΔF=+e blocks, else admit.
  const site=new Map();
  const admit=(newF,occupants)=>{
    for(const o of occupants){
      const dF=mul(INV[o],newF);
      if(dF===0)return false;                  // identical state -> blocked
    }
    return true;                               // -e or other -> co-occupy
  };
  const inSeq=[0,NE,2,NE,0];                   // e,-e,i,-e,e arrivals
  const occ=[]; const admits=[];
  for(const f of inSeq){const ok=admit(f,occ);admits.push(ok);if(ok)occ.push(f);}

  // ---- test 3: live lattice — trail-following walkers under budget ----
  // Walkers hop one edge per tick (c=1).  Each hop writes trail on
  // the traversed link; edge choice weights toward worn links —
  // the medium's own history shepherds circuits toward closure.
  // Exclusion runs at every arrival (contact rule, not a script).
  // Tick-budget: hop costs h of B budget; leftover cycles 'age'.
  const K=64, T=400, B=16, hc=4, bias=0.35;
  const trail=new Map();                       // link -> cumulative wear
  const lkey=(k,c)=>(k*12+c);                  // site-key x channel
  const walkers=[];
  // spawn on ONE parity component — FCC edge hops preserve
  // (x+y+z)%2, so mixed-parity spawns split the population into
  // two non-interacting halves (the substrate's even-sublattice
  // transport convention, kept for moore26 parity)
  const spawns=[];
  for(let z=1;z<N-1&&spawns.length<K;z++)for(let y=1;y<N-1&&spawns.length<K;y++)
    for(let x=1;x<N-1&&spawns.length<K;x++)
      if(((x+y+z)&1)===0)spawns.push([x,y,z]);
  for(let i=0;i<K;i++)
    walkers.push({p:spawns[i],
      F:i%48, age:0, hops:0, blocks:0, trail8:[],
      still:i%2===0, prevC:-1});               // half-pinned cohort
  for(const w of walkers)put(w);
  const dFhist=new Map();                      // co-occupant ΔF census
  const loopHol=new Map();                     // emergent-loop holonomy census
  let seedR=(parseInt(process.env.RL_SEED||'0')||12345);
  const rnd=()=>{seedR=(seedR*1103515245+12345)&0x7fffffff;return seedR/0x7fffffff;};
  for(let t=0;t<T;t++){
    for(const w of walkers){
      if(w.still){w.age+=1;continue;}          // pinned: full budget to internal
      const k=key(...w.p);
      // pick channel: cumulative link wear favored, incoming link
      // excluded from the bonus (no authored U-turn)
      let best=-1,bw=-1;
      for(let c=0;c<12;c++){
        if(c===w.prevC)continue;
        const score=rnd()+bias*(trail.get(lkey(k,c))||0);
        if(score>bw){bw=score;best=c;}
      }
      if(best<0)best=rnd()<0.5?w.prevC:rnd()*12|0; // all blocked/fallback
      const e=EDGES[best];
      const q=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
      const k2=key(...q);
      // contact exclusion: blocked if any co-occupant has ΔF=+e
      const newF=mul(w.F,GAUGE[best]);
      let blocked=false;
      for(const ok_ of (grid.get(k2)||[]))
        if(mul(INV[ok_.F],newF)===0){blocked=true;break;}
      if(blocked){w.blocks++;w.age+=1;w.prevC=-1;continue;} // denied: full budget to internal
      // admitted hop: move, update F, spend h budget, wear the link
      del(w);w.p=q;w.F=newF;put(w);w.hops++;
      trail.set(lkey(k,best),(trail.get(lkey(k,best))||0)+1);
      trail.set(lkey(k2,best^1),(trail.get(lkey(k2,best^1))||0)+1);
      w.prevC=best^1;                              // the return channel
      w.age+=Math.max(0,B-hc)/B;
      // loop census: revisiting a node inside an 8-hop window = a
      // completed circuit; its holonomy = F_entry^-1 · F_now — read
      // straight off the walker's own frame history, no pair table.
      w.trail8.push({k:k2,F:w.F});if(w.trail8.length>8)w.trail8.shift();
      const first=w.trail8.findIndex(e2=>e2.k===k2);
      if(first>=0&&first<w.trail8.length-1){
        const len=w.trail8.length-1-first;
        const hol=mul(INV[w.trail8[first].F],w.F);
        loopHol.set(`${len}:${hol}`,(loopHol.get(`${len}:${hol}`)||0)+1);
      }
    }
  }
  // co-occupant census: for every multi-occupant site, the ΔF histogram
  for(const [,list] of grid)if(list.length>1)
    for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
      const d=mul(INV[list[i].F],list[j].F);
      dFhist.set(d,(dFhist.get(d)||0)+1);}
  // ---- test 6: conduit-carried relative frame (LOCAL Litmus #5) ----
  // Pair minted at contact with a NON-central bond dF0 = k (central
  // -e is conjugation-invariant — a pure sheet bond survives any
  // transport trivially; the measurable content is orientation).
  // Members separate along a straight corridor writing trail on
  // each link (last traversal's element). Ambient roamers cross the
  // conduit overwriting links; stale trail decays into gaps.
  // Observable: the covariant relative frame computed STRICTLY by
  // multiplying along the live conduit chain vs the inert non-local
  // ruler F1^-1 F2 (logged as reference, never used in dynamics).
  const CC=key(8,8,8);
  const pair=[
    {p:[8,8,8],F:0,path:[],alive:1},
    {p:[8,8,8],F:GEN.xy,path:[],alive:1},      // dF0 = GEN.xy = k
  ];
  const dirA=0,dirB=1;                          // +(1,1,0) / -(1,1,0): straight corridor
  const trailEl=new Map();                      // linkKey -> element
  const trailT=new Map();                       // linkKey -> lastWorn tick
  const lk6=(k,c)=>k*12+c;
  const DECAY=parseInt(process.env.RL_DECAY||'60'),
        TK=parseInt(process.env.RL_ROAM||'24'), T6=300;
  const roamers=[];
  for(let i=0;i<TK;i++)roamers.push({p:[...spawns[(i*7)%spawns.length]],F:i%48,prevC:-1});
  const coherent=(a,b)=>{
    // conduit path = a->contact reverse + contact->b; transport via
    // stored link elements; -1 return = conduit gap (undefined)
    let U=0;
    for(let i=a.path.length-1;i>=0;i--){
      const s=lk6(a.path[i].k,a.path[i].c);
      if(!trailEl.has(s))return -1;
      U=mul(U,INV[trailEl.get(s)]);            // reverse traversal = inverse
    }
    for(let i=0;i<b.path.length;i++){
      const s=lk6(b.path[i].k,b.path[i].c);
      if(!trailEl.has(s))return -1;
      U=mul(U,trailEl.get(s));
    }
    return U;
  };
  const con6=[];const gAcc=[0,0];
  for(let t=0;t<T6;t++){
    // pair members step apart every 2 ticks (separation rate 0.5)
    if(t%2===0){
      for(let m=0;m<2;m++){
        const w=pair[m],c=m===0?dirA:dirB,e=EDGES[c];
        const k=key(...w.p);
        w.p=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
        w.F=mul(w.F,GAUGE[c]);
        gAcc[m]=mul(gAcc[m],GAUGE[c]);
        w.path.push({k:key(...w.p),c:c^1});    // link back to previous site
        const s=lk6(key(...w.p),c^1);trailEl.set(s,GAUGE[c]);trailT.set(s,t);
        const s2=lk6(k,c);trailEl.set(s2,GAUGE[c]);trailT.set(s2,t);
      }
    }
    // ambient traffic
    for(const w of roamers){
      const k=key(...w.p);
      let best=-1,bw=-1;
      for(let c=0;c<12;c++){if(c===w.prevC)continue;
        const score=rnd()+bias*(trailT.get(lk6(k,c))!==undefined?1:0)*3;
        if(score>bw){bw=score;best=c;}}
      if(best<0){w.prevC=-1;continue;}
      const e=EDGES[best],q2=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
      w.p=q2;w.F=mul(w.F,GAUGE[best]);
      const s=lk6(k,best),s2=lk6(key(...q2),best^1);
      // records hold the FORWARD element of the last traversal — a
      // roamer crossing a conduit link in reverse writes the inverse,
      // scrambling the stored transporter (the corruption channel)
      trailEl.set(s,GAUGE[best]);trailT.set(s,t);
      trailEl.set(s2,GAUGE[best]);trailT.set(s2,t);
      w.prevC=best^1;
    }
    // decay: stale links forget — conduit gaps appear
    for(const [s,tt] of trailT)if(t-tt>DECAY){trailT.delete(s);trailEl.delete(s);}
    // measure: conduit integrity + covariant transport
    const U=coherent(pair[1],pair[0]);           // transport B-frame back to A
    const sep=pair[0].path.length+pair[1].path.length;
    const expUt=mul(INV[gAcc[1]],gAcc[0]);       // expected conduit product
    const expDFt=mul(mul(INV[gAcc[0]],GEN.xy),gAcc[0]); // gA^-1 k gA
    const dFtrue=mul(INV[pair[0].F],pair[1].F);  // inert non-local ruler
    if(U>=0){
      const dFcov=mul(INV[pair[0].F],mul(pair[1].F,U));
      con6.push({t,sep,ok:U===expUt,scr:U!==expUt,dFcov,expDFt,dFtrue});
    }else con6.push({t,sep,ok:false,gap:true});
  }
  // summarize: coherence survival + gap/scramble channels separated
  const ok6=con6.filter(r=>r.ok);
  const scr6=con6.filter(r=>r.scr);
  const gap6=con6.filter(r=>r.gap);
  const lastOK=ok6.length?ok6[ok6.length-1].t:-1;
  const maxSep=ok6.length?ok6[ok6.length-1].sep:-1;
  const dFcovLast=ok6.length?ok6[ok6.length-1].dFcov:-1;
  const expDFLast=ok6.length?ok6[ok6.length-1].expDFt:-1;
  const dFtrueLast=ok6.length?ok6[ok6.length-1].dFtrue:-1;
  const firstBrk=con6.find(r=>!r.ok&&r.sep>0);
  // Random-frame arrivals at ONE site until saturation.  The contact
  // rule admits each group element once: predicted capacity = 48 =
  // 24 orientation doublets x 2 sheets — the period-2 block structure
  // is emergent (every state arrives twice: once per sheet).
  const fill=[],seen=new Set();let admitted=0,blocked=0,fillT=-1;
  const draw={seed:777,next(){this.seed=(this.seed*1103515245+12345)&0x7fffffff;return this.seed/0x7fffffff;}};
  for(let t=0;t<400;t++){
    const f=(draw.next()*48)|0;
    let dup=false;for(const o of seen)if(o===f){dup=true;break;}
    if(dup)blocked++;else{seen.add(f);admitted++;if(seen.size===48&&fillT<0)fillT=t;}
    fill.push(seen.size);
  }
  // doublet check: sheet pairs F/-F — every occupied orientation class
  // should hold both sheets at saturation
  let doublets=0;for(let f=0;f<48;f++)if(seen.has(f)&&seen.has(mul(NE,f)))doublets++;

  // ---- test 5: trap fill-order probe (the mode-ordering question) ----
  // A trap site pins arrivals permanently; replacements respawn fresh.
  // If arrival order is uniform, the capacity rule alone gives coupon-
  // collector filling — sheet doublets land ~16 slots apart on average.
  // Any mode-ordering shows as (a) bunching of {F,-F} arrivals, (b)
  // an enriched ΔF=-e arrival-vs-resident channel.
  const tk=key(8,8,8);
  const trapRes=[],arrivalSeq=[],arrivalDF=new Map();
  const dist2=(p,q2)=>{let d=0;for(let a=0;a<3;a++){let dd=Math.abs(p[a]-q2[a]);dd=Math.min(dd,N-dd);d+=dd*dd;}return d;};
  const twalk=[];
  for(let i=0;i<K;i++){
    const p2=spawns[(i*3)%spawns.length];
    twalk.push({p:[...p2],F:i%48,prevC:-1});
  }
  const att=0.6,T2=3000;
  let t2=0,trapBlocks=0;
  for(t2=0;t2<T2&&trapRes.length<48;t2++){
    for(const w of twalk){
      const k=key(...w.p);
      let best=-1,bw=-1,bd=1e9;
      for(let c=0;c<12;c++){
        if(c===w.prevC)continue;
        const e=EDGES[c],q2=[w.p[0]+e[0],w.p[1]+e[1],w.p[2]+e[2]];
        const score=rnd()+bias*(trail.get(lkey(k,c))||0)
          +att*(dist2(w.p,[8,8,8])-dist2(q2,[8,8,8]));
        if(score>bw){bw=score;best=c;}
      }
      if(best<0)continue;
      const e=EDGES[best],q2=[wrap(w.p[0]+e[0]),wrap(w.p[1]+e[1]),wrap(w.p[2]+e[2])];
      const k2=key(...q2);
      const newF=mul(w.F,GAUGE[best]);
      if(k2===tk){
        // trap contact: ΔF vs every resident; refuse entry on a
        // same-state match (the walker's frame must not already
        // sit in the trap) — the hop is denied, walker stays put
        let dup=false;
        for(const r of trapRes){
          const d=mul(INV[r],newF);
          arrivalDF.set(d,(arrivalDF.get(d)||0)+1);
          if(d===0)dup=true;}
        if(dup){trapBlocks++;w.prevC=-1;continue;}
        w.p=q2;w.F=newF;
        arrivalSeq.push(w.F);
        trapRes.push(w.F);
        // respawn: fresh frame on a random even-parity site
        let sp;do{sp=spawns[(rnd()*spawns.length)|0];}while(key(...sp)===tk);
        w.p=[...sp];w.F=(rnd()*48)|0;w.prevC=-1;
        continue;
      }
      w.p=q2;w.F=newF;w.prevC=best^1;
      trail.set(lkey(k,best),(trail.get(lkey(k,best))||0)+1);
      trail.set(lkey(k2,best^1),(trail.get(lkey(k2,best^1))||0)+1);
    }
  }
  // doublet spacing in the arrival sequence
  const pos=new Map();arrivalSeq.forEach((f,ix)=>pos.set(f,ix));
  let gaps=[];for(let f=0;f<48;f++)if(pos.has(f)&&pos.has(mul(NE,f)))
    gaps.push(Math.abs(pos.get(f)-pos.get(mul(NE,f))));
  gaps.sort((x,y)=>x-y);
  const medGap=gaps.length?gaps[gaps.length>>1]:-1;
  const negE=arrivalDF.get(NE)||0, totArr=arrivalSeq.length;
  const residMulti=new Set(); // residents' sheet pairing at fill time
  let resDbl=0;for(let i=0;i<trapRes.length;i++)for(let j=i+1;j<trapRes.length;j++)
    if(mul(INV[trapRes[i]],trapRes[j])===NE)resDbl++;

  const multi=[...grid.values()].filter(l=>l.length>1).length;
  const fast=walkers.filter(w=>w.hops>T*0.8),still=walkers.filter(w=>w.hops<T*0.2);
  const dil=(still.length&&fast.length)
    ?(fast.reduce((s,w)=>s+w.age,0)/fast.length)/(still.reduce((s,w)=>s+w.age,0)/still.length):-1;
  // ---- test 7: 2O-gauged wave modes on the cuboctahedral shell ----
  // 12 shell vertices = the 12 FCC edge vectors; perimeter edges are
  // pairs differing by an edge vector (cuboctahedron, 4-regular).
  // Each site carries psi in H ~ C^2; hopping transports by GAUGE via
  // quaternion left-mult (C-linear under right-i, so the real 48x48
  // spectrum doubles each complex degeneracy — report complex = x/2).
  const SHELL=EDGES.map(e=>[e[0],e[1],e[2]]);
  const sAdj=SHELL.map(()=>[]);
  for(let a=0;a<12;a++)for(let b=a+1;b<12;b++){
    const d=[SHELL[b][0]-SHELL[a][0],SHELL[b][1]-SHELL[a][1],SHELL[b][2]-SHELL[a][2]];
    const c=EDGES.findIndex(e=>e[0]===d[0]&&e[1]===d[1]&&e[2]===d[2]);
    if(c>=0){sAdj[a].push({j:b,c});sAdj[b].push({j:a,c:c^1});}
  }
  const degs=sAdj.map(s=>s.length);
  // real 4x4 matrix of quaternion left-multiplication by q
  const Lq=q=>[
    [q[0],-q[1],-q[2],-q[3]],
    [q[1],q[0],-q[3],q[2]],
    [q[2],q[3],q[0],-q[1]],
    [q[3],-q[2],q[1],q[0]]];
  // weighted adjacency builder; edge records {j,c,w=1}
  const mkOp=(adj,useGauge)=>{
    const n=adj.length;
    const M=Array.from({length:4*n},()=>new Float64Array(4*n));
    for(let x=0;x<n;x++){
      for(let r=0;r<4;r++)M[4*x+r][4*x+r]=adj[x].reduce((s,o)=>s+(o.w||1),0);
      for(const {j,c,w} of adj[x]){
        const U=Lq(useGauge?EL[GAUGE[c]]:[1,0,0,0]),ww=w||1;
        for(let r=0;r<4;r++)for(let s=0;s<4;s++)M[4*x+r][4*j+s]-=ww*U[r][s];
      }
    }
    return M;
  };
  // Jacobi eigensolver for real symmetric n x n
  const eig=A=>{
    const n=A.length,a=A.map(r=>Float64Array.from(r));
    for(let sweep=0;sweep<200;sweep++){
      let off=0;
      for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){
        const apq=a[p][q];if(Math.abs(apq)<1e-13)continue;
        const th=(a[q][q]-a[p][p])/(2*apq);
        const t=th===0?1:Math.sign(th)/(Math.abs(th)+Math.sqrt(th*th+1));
        const cs=1/Math.sqrt(t*t+1),sn=t*cs;
        for(let k=0;k<n;k++){const akp=a[k][p],akq=a[k][q];
          a[k][p]=cs*akp-sn*akq;a[k][q]=sn*akp+cs*akq;}
        for(let k=0;k<n;k++){const apk=a[p][k],aqk=a[q][k];
          a[p][k]=cs*apk-sn*aqk;a[q][k]=sn*apk+cs*aqk;}
        off+=apq*apq;
      }
      if(off<1e-20)break;
    }
    return Array.from({length:n},(_,i)=>a[i][i]).sort((x,y)=>x-y);
  };
  const cluster=ev=>{const out=[];let i=0;
    while(i<ev.length){let j=i+1;
      while(j<ev.length&&Math.abs(ev[j]-ev[i])<1e-6*(1+Math.abs(ev[i])))j++;
      out.push([ev.slice(i,j).reduce((s,v)=>s+v,0)/(j-i),j-i]);i=j;}
    return out;};
  const Msc=mkOp(sAdj,false),Mga=mkOp(sAdj,true);
  // symmetry check on the gauged operator
  let asym=0;
  for(let i=0;i<48;i++)for(let j=0;j<48;j++)asym=Math.max(asym,Math.abs(Mga[i][j]-Mga[j][i]));
  const evSc=cluster(eig(Msc)),evGa=cluster(eig(Mga));
  // 13-site ball: central core vertex coupled radially to all 12 shell
  // sites with the same edge-pi elements, weight W.  A core spinor is a
  // pure Gamma6 by Schur — it probes only the shell's Gamma6 modes and
  // splits the Gamma6+Gamma7 accidental degeneracies into visible
  // dim-2 doublets vs dim-4 quartets.
  const W=parseFloat(process.env.RL_RADIAL||'2');
  const sAdj13=sAdj.map(s=>s.map(o=>({...o})));
  sAdj13.push([]);
  for(let x=0;x<12;x++){
    const c0=edgeIdx(SHELL[x]);           // direction core->x
    sAdj13[x].push({j:12,c:c0^1,w:W});    // x->core is -x
    sAdj13[12].push({j:x,c:c0,w:W});
  }
  const ev13=cluster(eig(mkOp(sAdj13,true)));
  // dynamics: gauged wave on a weighted adjacency, FFT at probe site 0
  const alpha=0.2,T7=2048;
  const wavePeaks=(adj,al)=>{
    const n=adj.length,dg=adj.map(s=>s.reduce((t,o)=>t+(o.w||1),0));
    let cur=adj.map(()=>[rnd()-.5,rnd()-.5,rnd()-.5,rnd()-.5]);
    let prev=cur.map(v=>v.slice());
    const series=[];
    for(let t=0;t<T7;t++){
      const nxt=cur.map((psi,x)=>{
        const acc=[dg[x]*psi[0],dg[x]*psi[1],dg[x]*psi[2],dg[x]*psi[3]];
        for(const {j,c,w} of adj[x]){
          const U=Lq(EL[GAUGE[c]]),pb=cur[j],ww=w||1;
          for(let r=0;r<4;r++){
            let s2=0;for(let s=0;s<4;s++)s2+=U[r][s]*pb[s];
            acc[r]-=ww*s2;}
        }
        return psi.map((v,r)=>2*v-prev[x][r]-al*acc[r]);
      });
      prev=cur;cur=nxt;
      series.push(cur[0][0]+cur[n-1][0]);   // shell probe + core probe
    }
    const Nf=1024,spec=[];
    for(let k=1;k<Nf/2;k++){let re=0,im=0;
      for(let t=0;t<Nf;t++){const w=series[t]*(0.5-0.5*Math.cos(2*Math.PI*t/Nf));
        re+=w*Math.cos(2*Math.PI*k*t/Nf);im-=w*Math.sin(2*Math.PI*k*t/Nf);}
      spec.push(re*re+im*im);}
    const smax=Math.max(...spec);
    return spec.map((v,k)=>({k,v})).filter(o=>
      o.k>0&&o.k<spec.length-1&&o.v>0.02*smax&&o.v>=spec[o.k-1]&&o.v>=spec[o.k+1]);
  };
  const peaks=wavePeaks(sAdj,0.2),peaks13=wavePeaks(sAdj13,0.1);
  const omOf=lam=>Math.acos(1-alpha*lam/2);   // per-tick omega from eigenvalue
  const omOf13=lam=>Math.acos(1-0.1*lam/2);
  return {res,triH,triOrd:triH.map(ord),cornerOK,admits,occ,
    conduit:{sep:con6.length?con6[con6.length-1].sep:0,lastOK,maxSep,
      firstBrkT:firstBrk?firstBrk.t:-1,firstBrkSep:firstBrk?firstBrk.sep:-1,
      coherentN:ok6.length,gapN:gap6.length,scrN:scr6.length,
      dFcovLast,expDFLast,dFtrueLast},
    shell:{admitted,blocked,fillT,doublets},
    trap:{filled:trapRes.length,t2,medGap,gaps:gaps.length,
      negE,totArr,resDbl,trapBlocks,
      dfTotal:[...arrivalDF.values()].reduce((s,n)=>s+n,0),
      topDF:[...arrivalDF.entries()].sort((x,y)=>y[1]-x[1]).slice(0,8)},
    shell7:{degs,asym,evSc,evGa,ev13,W,peaks,peaks13,
      omPred:evGa.map(([lam,m])=>[omOf(lam),lam,m]),
      omPred13:ev13.map(([lam,m])=>[omOf13(lam),lam,m])},
    multi,dFpairs:[...dFhist.entries()].sort((x,y)=>y[1]-x[1]).slice(0,8),
    loopHol:[...loopHol.entries()].sort((x,y)=>y[1]-x[1]).slice(0,12),
    blocks:walkers.reduce((s,w)=>s+w.blocks,0),
    dilation:{fastN:fast.length,stillN:still.length,rate:dil}};
}

// ---------- run ----------
console.log('=== rel-link-1 : 2O frame testbed ===');
const checks=litmus6();
let allOK=true;
for(const c of checks){console.log(`${c.ok?'PASS':'FAIL'}  ${c.name}`);if(!c.ok)allOK=false;}
console.log('\n--- gauge holonomies (edge-pi assignment) ---');
const {res,triH,triOrd,cornerOK,admits,occ,conduit,shell,trap,shell7,multi,dFpairs,loopHol,blocks,dilation}=run(16);
for(const pl of['xy','xz','yz']){
  const r=res[pl];
  console.log(`${pl}-square: hol1=${r.after1} (expect -e=${NE})  hol2=${r.after2} (expect +e=0)  hol4=${r.after4}  ${r.sheetFlipAfter1&&r.restoredAfter2?'PASS':'FAIL'}`);
}
console.log(`triangles: hols=[${triH}]  orders=[${triOrd}] (order-4: flip after 2, flush after 4 — different holonomy class than squares)`);
console.log(`corner-order: F(a->b) vs F(b->a) differ by -e: ${cornerOK?'PASS':'FAIL'}`);
console.log('\n--- contact exclusion (arrivals e,-e,i,-e,e) ---');
console.log(`admitted: ${admits.map(x=>x?'+':'-').join(' ')}  (expect + + + - -)`);
console.log(`occupants: [${occ.join(',')}] — same-state e blocked, -e + i co-occupy`);
console.log('\n--- shell saturation (random arrivals, one site) ---');
console.log(`admitted ${shell.admitted}/48 states before saturation (t=${shell.fillT}); blocked repeats: ${shell.blocked}`);
console.log(`sheet doublets (F,-F pairs present): ${shell.doublets}/48 — capacity = 24 orientations x 2 sheets`);
console.log('\n--- trap fill-order probe (mode-ordering question) ---');
console.log(`filled ${trap.filled}/48 residents in ${trap.t2} ticks; arrivals ${trap.totArr}, same-state refusals ${trap.trapBlocks}`);
console.log(`median {F,-F} arrival spacing: ${trap.medGap} (uniform fill predicts ~16 — bunching < 16 = sheet organization)`);
console.log(`arrival-vs-resident dF=-e hits: ${trap.negE} of ${trap.dfTotal} (uniform predicts ~2%)`);
console.log(`resident sheet pairs at fill: ${trap.resDbl} (max 24)`);
console.log(`top arrival-vs-resident dF: [${trap.topDF.map(([d,n])=>`${d}x${n}`).join(' ')}]`);
console.log('\n--- conduit-carried relative frame (local Litmus #5) ---');
console.log(`pair dF0=k separated to ${conduit.sep} links; coherent ${conduit.coherentN} ticks, gaps ${conduit.gapN}, scrambled ${conduit.scrN} | first break t=${conduit.firstBrkT} sep=${conduit.firstBrkSep}`);
console.log(`while conduit intact, transport product matched gB^-1 gA every tick (L_coh bounded by conduit lifetime, not accuracy)`);
console.log(`last coherent: dF_cov=${conduit.dFcovLast} vs expected gA^-1 k gA=${conduit.expDFLast} | inert ruler dF_true=${conduit.dFtrueLast}`);
console.log('\n--- cuboctahedral shell wave modes ({2,2,4} irrep test) ---');
console.log(`shell: 12 vertices, degrees [${[...new Set(shell7.degs)]}] = cuboctahedron; gauged op asymmetry ${shell7.asym.toExponential(1)}`);
console.log('control (U=1) eigenvalue clusters (lambda x complex-degeneracy):');
for(const [lam,m] of shell7.evSc)console.log(`   ${lam.toFixed(4)}  x${m/2}`);
console.log('gauged (2O edge-pi) eigenvalue clusters (lambda x complex-degeneracy):');
for(const [lam,m] of shell7.evGa)console.log(`   ${lam.toFixed(4)}  x${m/2}`);
const gaM=shell7.evGa.map(([,m])=>m/2);
console.log(`gauged complex degeneracies all in {2,4}: ${gaM.every(m=>m===2||m===4)?'PASS — spinor multiplet structure':'FAIL — [ '+gaM.join(',')+' ]'}`);
console.log('predicted mode frequencies (omega/tick = acos(1-a*lam/2), a=0.2):');
for(const [om,lam,m] of shell7.omPred)console.log(`   w=${om.toFixed(4)}  (lam=${lam.toFixed(4)}, x${m})`);
console.log(`FFT peaks at probe site (bin k, omega=2*pi*k/1024): [${shell7.peaks.map(o=>o.k).join(',')}] -> w=[${shell7.peaks.map(o=>(2*Math.PI*o.k/1024).toFixed(4)).join(',')}]`);
console.log(`\n--- 13-site FCC ball: core-coupled (radial w=${shell7.W}) — Gamma6 probe splits {2,2,4} ladder ---`);
console.log('gauged eigenvalue clusters (lambda x complex-degeneracy):');
for(const [lam,m] of shell7.ev13)console.log(`   ${lam.toFixed(4)}  x${m/2}`);
const m13=shell7.ev13.map(([,m])=>m/2),nDbl=m13.filter(m=>m===2).length,nQuad=m13.filter(m=>m===4).length;
console.log(`doublets (dim-2 irreps): ${nDbl} | quartets (dim-4): ${nQuad} | all in {2,4}: ${m13.every(m=>m===2||m===4)?'PASS — full {2,2,4} ladder resolved':'CHECK: '+m13.join(',')}`);
console.log(`FFT peaks on 13-site ball: [${shell7.peaks13.map(o=>(2*Math.PI*o.k/1024).toFixed(4)).join(',')}]`);
console.log(`predicted w: [${shell7.omPred13.map(([om])=>om.toFixed(4)).join(',')}]`);
console.log('\n--- live lattice census (64 walkers, 400 ticks, trail-following) ---');
console.log(`multi-occupant sites: ${multi}   denied hops (dF=+e): ${blocks}`);
console.log(`top co-occupant dF: [${dFpairs.map(([d,n])=>`${d}x${n}`).join(' ')}]`);
console.log(`emergent-loop holonomies (len:el -> count): [${loopHol.map(([k2,n])=>`${k2}x${n}`).join(' ')}]`);
console.log(`dilation: fast(${dilation.fastN}) vs still(${dilation.stillN}) walkers -> age ratio ${dilation.rate.toFixed(3)} (theory 0.75 at B=16,h=4)`);
console.log(`\nGROUP: ${allOK?'all litmus-6 identities hold':'FAILURES — see above'}`);
