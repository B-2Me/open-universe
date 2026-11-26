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
// square plaquette move programs (CCW orientation) per plane
const PLAQ={
  xy:[[1,1,0],[-1,1,0],[-1,-1,0],[1,-1,0]],
  xz:[[1,0,1],[-1,0,1],[-1,0,-1],[1,0,-1]],
  yz:[[0,1,1],[0,-1,1],[0,-1,-1],[0,1,-1]]};

// ---------- walkers: position + frame + tick-budget ----------
function run(N){
  const wrap=v=>((v%N)+N)%N;
  const key=(x,y,z)=>(wrap(z)*N+wrap(y))*N+wrap(x);
  const grid=new Map();                        // site -> walkers
  const put=w=>{const k=key(...w.p);(grid.get(k)||grid.set(k,[]).get(k)).push(w);};
  const del=w=>{const k=key(...w.p);const a=grid.get(k);const i=a.indexOf(w);if(i>=0)a.splice(i,1);};

  // ---- test 1: plaquette circuit sheet-flush ----
  // walker executes CCW square in plane; each completed loop applies gen.
  const res={};
  for(const plane of['xy','xz','yz']){
    const w={p:[4,4,4],F:0};
    const sheets=[];
    for(let loop=0;loop<4;loop++){
      for(const mv of PLAQ[plane]){
        w.p=[w.p[0]+mv[0],w.p[1]+mv[1],w.p[2]+mv[2]];
      }
      w.F=mul(w.F,GEN[plane]);                 // completed circuit -> generator
      const dF=mul(INV[0],w.F);                // F0=e -> ΔF = F itself
      sheets.push(dF);
    }
    res[plane]={after1:sheets[0],after2:sheets[1],after4:sheets[3],
      period2:mul(NE,sheets[1])===sheets[0]===false && sheets[3]===0,
      sheetFlipAfter2:sheets[1]===NE};
  }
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

  // ---- test 3: tick-budget dilation ----
  // budget B=16 slots/tick shared: each hop costs h=4; internal cycle
  // advances B-h*hops. Measure cycle rate vs hop rate.
  const B=16,hc=4;
  const cycle={}; for(const hr of[0,1,2,3,4])cycle[hr]=Math.max(0,B-hc*hr)/B;
  return {res,admits,occ,cycle};
}

// ---------- run ----------
console.log('=== rel-link-1 : 2O frame testbed ===');
const checks=litmus6();
let allOK=true;
for(const c of checks){console.log(`${c.ok?'PASS':'FAIL'}  ${c.name}`);if(!c.ok)allOK=false;}
console.log('\n--- plaquette circuit flush (period-2 sheet) ---');
const {res,admits,occ,cycle}=run(16);
for(const pl of['xy','xz','yz']){
  const r=res[pl];
  console.log(`${pl}: after 1 circuit dF=${r.after1} (=gen ${GEN[pl]})  after2 dF=${r.after2} (-e=${NE})  after4 dF=${r.after4}  sheetFlush=${r.sheetFlipAfter2?'PASS':'FAIL'}`);
}
console.log('\n--- contact exclusion (arrivals e,-e,i,-e,e) ---');
console.log(`admitted: ${admits.map(a=>a?'+':'-').join(' ')}  (expect + + + - -)`);
console.log(`occupants: [${occ.join(',')}] — same-state e blocked, -e + i co-occupy`);
console.log('\n--- tick-budget dilation (B=16, hop cost 4) ---');
for(const hr in cycle)console.log(`hop_rate=${hr}/tick -> internal cycle ${(cycle[hr]*100).toFixed(0)}% (${cycle[hr].toFixed(3)})`);
console.log(`\nGROUP: ${allOK?'all litmus-6 identities hold':'FAILURES — see above'}`);
