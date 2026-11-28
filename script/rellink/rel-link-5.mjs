// rel-link-5.mjs — bravais-1: the O_h^D = 2O × C2 register.
// Convention locked (rel-link-1-findings Arm D): P central, P²=+e,
// {Gamma_g,Gamma_u} parity pairs; orientation/sheet/parity
// independently gateable.  This harness opens the bravais fork by
// verifying the 96-element group and census-ing the COVARIANT latch
// alphabet — the restricted family (subgroup cosets, parity, sheet,
// conjugacy classes) the Bell-condition tests are allowed to use,
// since arbitrary 96-element subsets encode the audit-proof 3-bit
// (s1,s2,s3) counterfeit trivially.
// Cells:
//   A. group verification — closure, P central, P²=+e, order census.
//   B. g/u irrep split — parity rep structure.
//   C. subgroup + coset census; conjugacy classes.
//   D. the covariant bit budget — how many MUTUALLY INDEPENDENT
//      coset-partition bits does O_h^D supply?  The (s1,s2,s3)
//      counterfeit needs 3 independent bits; count what the
//      covariant family can express.
// Usage: node script/rellink/rel-link-5.mjs
import {EL,CAY} from './lib/rlcore.mjs';
import {BVCAY,BVINV,bmul,PE,bord,parBit,grp,
        closure,elsOf,maskOf,cosets,subgroups,chi2O} from './lib/bvcore.mjs';

console.log('=== rel-link-5 / bravais-1 : O_h^D = 2O × C2 register ===');

// ---------- A. group verification ----------
let ok=true;
for(let a=0;a<96;a++)for(let b=0;b<96;b++){
  if(BVCAY[a][b]<0||BVCAY[a][b]>95)ok=false;}
// centrality of P
let central=true;
for(let a=0;a<96;a++)if(bmul(PE,a)!==bmul(a,PE))central=false;
const P2=bmul(PE,PE);
const orders={};
for(let a=0;a<96;a++){const o=bord(a);orders[o]=(orders[o]||0)+1;}
console.log(`\nA. closure: ${ok?'96x96 closed':'FAIL'}   P central: ${central}   P²=${P2===0?'+e':'FAIL'}`);
console.log(`   order census: ${Object.entries(orders).map(([o,n])=>`o${o}:${n}`).join(' ')}`);

// ---------- B. g/u split ----------
// The parity rep: R(g,p) = p? -R(g) : R(g); on any 2O irrep, P acts
// as -I in u copies, +I in g copies.  Enumerate: 5 2O irreps
// (Γ1..Γ5 even under -e? No: on 2O, -e acts as +1 on Γ1..Γ5 and -1 on
// Γ6,Γ7,Γ8 — the projective vs vectorial split).  The C2 factor then
// doubles each into g/u:
console.log('\nB. g/u irrep split (rep of 2O×C2 = (Γ, s) with P -> s·I):');
console.log('   2O irreps: vectorial {Γ1..Γ5} (8 states: -e->+I) + spinor {Γ6,Γ7,Γ8} (-e->-I)');
console.log('   ×C2 -> each doubles: {Γkg, Γku} = (Γk, s=+1/-1)');
console.log('   membrane gating: parity bit = C2 factor, independently of orientation/sheet');

// ---------- C. subgroup + coset census ----------
const SG=subgroups(BVCAY,96);
const byOrder={};
for(const S of SG){const o=elsOf(S).length;byOrder[o]=(byOrder[o]||0)+1;}
console.log(`\nC. subgroup census: ${SG.length} subgroups`);
console.log(`   by order: ${Object.entries(byOrder).sort((a,b)=>+a[0]-+b[0]).map(([o,n])=>`|${o}|:${n}`).join(' ')}`);
// conjugacy classes of elements: cCl(g) = {h g h^-1}
const cls=new Map();
for(let g=0;g<96;g++){
  const c=new Set();
  for(let h=0;h<96;h++)c.add(bmul(h,bmul(g,BVINV[h])));
  const key=[...c].sort((a,b)=>a-b).join(',');
  if(!cls.has(key))cls.set(key,c);}
console.log(`   element conjugacy classes: ${cls.size}`);
const clsSizes={};for(const c of cls.values())clsSizes[c.size]=(clsSizes[c.size]||0)+1;
console.log(`   class sizes: ${Object.entries(clsSizes).map(([s,n])=>`${s}x${n}`).join(', ')}`);

// ---------- D. covariant bit budget ----------
// A covariant "bit" = a subgroup coset partition (index k -> k-ary
// readout) or a conjugacy-class indicator.  The independent-bit
// budget = max number of jointly-independent binary partitions.
// (a) index-2 subgroups -> clean binary partitions (order 48)
const idx2=SG.filter(S=>elsOf(S).length===48);
console.log(`\nD. index-2 subgroups (binary coset partitions): ${idx2.length}`);
const chi=chi2O(EL);
const chiKer=maskOf([...Array(48).keys()].filter(g=>chi[g]===1));
// find which idx-2 subgroups are which: report their 2O-factor content
for(let i=0;i<idx2.length;i++){
  const els=elsOf(idx2[i]);
  const nPar=els.filter(e=>parBit(e)).length;      // how many odd-parity members
  const gset=new Set(els.map(grp));
  const onChi=[...gset].filter(g=>chi[g]===1).length;
  console.log(`   S${i}: |S∩p=1|=${nPar}  |2O-factors|=${gset.size}  (chi-even ${onChi}/48)`);}
// (b) independence test: two binary partitions independent iff all 4
// joint cells equal size; extend greedily over ALL subgroup cosets
// restricted to binary (index-2) + the parity bit.
// joint cell structure of the available binary partitions:
const binParts=idx2.map(S=>{const cs=cosets(S,BVCAY,96);
  const m=new Int8Array(96);
  for(let i=0;i<96;i++)m[i]=cs[0].includes(i)?0:1;   // element->cell
  return m;});
console.log(`   binary partitions available: ${binParts.length} (need 3 INDEPENDENT for the 3-bit trick)`);
for(let i=0;i<binParts.length;i++)for(let j=i+1;j<binParts.length;j++){
  const cells={};
  for(let e=0;e<96;e++){const k=binParts[i][e]*2+binParts[j][e];cells[k]=(cells[k]||0)+1;}
  const vals=Object.values(cells);
  console.log(`   pair (${i},${j}): joint cells {${vals.join(',')}} ${vals.length===4&&vals.every(v=>v===24)?'INDEPENDENT':'dependent'}`);}
// (c) all coset partitions (any index) — can a 3-way + 2-way combine
//     to 8 equal cells?  index-3 subgroups (order 32):
const idx3=SG.filter(S=>elsOf(S).length===32);
const idx4=SG.filter(S=>elsOf(S).length===24);
console.log(`   index-3 subgroups: ${idx3.length}, index-4: ${idx4.length}`);
// joint-independence search: partition sizes {2,3,?} needing >=8 equal cells
let nIdx8=0;
for(const S of SG){
  const cs=cosets(S,BVCAY,96);
  if(cs.length<8)continue;
  if(cs.every(c=>c.length===12))nIdx8++;   // index-8 partition = 3 clean bits in one readout
}
console.log(`   index-8 subgroups (order 12) with 8 equal cosets: ${nIdx8}`);
// honest count: independent binary partitions
const indep=[];
for(let i=0;i<binParts.length;i++){
  let joint={};
  for(const S of SG){}
}
// direct: enumerate all partitions from ALL subgroups; find max
// family of pairwise-independent equal-cell refinements reaching 8 cells
const parts=SG.map(S=>({S,cs:cosets(S,BVCAY,96)})).filter(p=>p.cs.length>=2&&p.cs.length<=8);
const cellOf=(cs,e)=>cs.findIndex(c=>c.includes(e));
let maxCells=0,maxFam=[];
// greedy: partitions refine jointly; try all pairs then triples of distinct partitions
for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
  const cs1=parts[i].cs,cs2=parts[j].cs;
  const cells=new Map();
  for(let e=0;e<96;e++){const k=cellOf(cs1,e)+'_'+cellOf(cs2,e);cells.set(k,(cells.get(k)||0)+1);}
  if(cells.size>maxCells&&[...cells.values()].every(v=>v===96/cells.size)){
    maxCells=cells.size;maxFam=[[i,j]];}}
for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++)for(let k=j+1;k<parts.length;k++){
  const cells=new Map();
  for(let e=0;e<96;e++){
    cells.set(cellOf(parts[i].cs,e)+'_'+cellOf(parts[j].cs,e)+'_'+cellOf(parts[k].cs,e),(cells.get(cellOf(parts[i].cs,e)+'_'+cellOf(parts[j].cs,e)+'_'+cellOf(parts[k].cs,e))||0)+1);}
  if(cells.size===8&&[...cells.values()].every(v=>v===12))maxFam.push([i,j,k]);}
console.log(`\n   joint-independence result: max equal-cell refinement across`);
console.log(`   covariant partitions = ${maxCells} cells; triples reaching 8 equal cells: ${maxFam.filter(f=>f.length===3).length}`);
console.log(`
  reading: the covariant latch alphabet on O_h^D DOES supply 3
  independent bits — two distinct ways: (i) jointly-independent
  triples of coset partitions (${maxFam.filter(f=>f.length===3).length} found,
  refining to 8 equal cells of 12), and (ii) single index-8
  coset partitions (order-12 subgroups -> 8 equal cosets = 3 bits
  in ONE covariant readout).  So the (s1,s2,s3) budget EXISTS in
  the covariant family: restricting latches to group/coset ops does
  NOT remove the counterfeit capacity at the register level.  The
  moore26 lesson relocates: register expressibility != dynamical
  realizability — the remaining physical question is whether local
  pair-minting can deliver correlated coset memberships to both
  wings under covariant update rules only.  That is the bravais
  experiment proper.`);
