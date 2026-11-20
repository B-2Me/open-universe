// minknot — is there a minimal bound unit?
// Candidates on a bare grid, 400t survival test:
//  single cell, mass M = {64,128,256,512,1024,2048}, +winding and bare
//  diagonal pair (2 cells), minimal 2x2 block
// Survival = mass retained + still coherent. Then decompose the
// smallest survivor's ledger: mass (content) vs winding/incip/
// strain (binding/process) — the "proton decomposition" test.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

function probeCells(cells){
  const p=q._moore26_state_pointer(),u8=U8(),u16=U16();
  let mass=0,wind=0,inc=0,heat=0,strain=0;
  for(const[x,y,z]of cells){
    const b=p+idx(x,y,z)*nb;
    mass+=u16[(b+OFF.mass)>>1];heat+=u16[(b+OFF.heat)>>1];
    strain+=u16[(b+OFF.strainBank)>>1];
    for(let c=0;c<26;c++){wind+=u16[(b+OFF.winding+c*2)>>1];inc+=u8[b+OFF.incip+c];}
  }
  return{mass,wind,inc,heat,strain};
}
function gridMass(){
  const p=q._moore26_state_pointer(),u16=U16();let m=0;
  for(let i=0;i<32*32*32;i++)m+=u16[(p+i*nb+OFF.mass)>>1];
  return m;
}
function trial(tag,setup,cells){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  if(typeof CONFINE!=='undefined'&&CONFINE){
    q._moore26_evap_shift_set(typeof EVAP!=='undefined'&&EVAP?EVAP:4);
    q._moore26_confine_set(CONFINE);
    if(typeof CONFINEVOL!=='undefined'&&CONFINEVOL&&q._moore26_confinevol_set)
      q._moore26_confinevol_set(1);
  }
  setup();
  const m0=gridMass();
  for(let t=0;t<400;t++)q._moore26_tick();
  const p=probeCells(cells),m1=gridMass();
  const bind=p.wind+p.inc+p.strain;
  console.log(tag.padEnd(22),'mass '+String(m0).padStart(5)+'->'+String(m1).padStart(5),
    ' cell: mass='+p.mass,' wind='+p.wind,' inc='+p.inc,
    ' bind/content='+(p.mass?(bind/p.mass).toFixed(2):'-'));
}
const C=16;
for(const M of[64,128,256,512,1024,2048]){
  trial('1cell M='+M+' +wind',()=>{
    q._moore26_mass_set(C,C,C,M);
    q._moore26_winding_set(C,C,C,6,150);q._moore26_winding_set(C,C,C,7,200);},
    [[C,C,C]]);
}
trial('1cell M=2048 bare',()=>{q._moore26_mass_set(C,C,C,2048);},[[C,C,C]]);
trial('1cell M=2048 1way',()=>{
  q._moore26_mass_set(C,C,C,2048);
  q._moore26_winding_set(C,C,C,6,200);},   /* dead-end: ch6 only, no ch7 — should NOT shelter */
  [[C,C,C]]);
/* color-shelter discriminators: meson rule shelters both; baryon
 * rule (CONFINEVOL=1) should shelter ONLY the 3-family cell —
 * pairs {3,4}=xy {5,6}=xz {7,8}=yz (ch 6-17 in 3 groups of 4) */
trial('1cell M=2048 planar',()=>{
  q._moore26_mass_set(C,C,C,2048);
  for(const c of[6,7,8,9])q._moore26_winding_set(C,C,C,c,200);}, /* 2 pairs, xy family only */
  [[C,C,C]]);
trial('1cell M=2048 3fam',()=>{
  q._moore26_mass_set(C,C,C,2048);
  for(const c of[6,7,10,11,14,15])q._moore26_winding_set(C,C,C,c,200);}, /* one bidir pair per family */
  [[C,C,C]]);
trial('pair M=2048 +wind',()=>{
  for(const[dx,dy]of[[0,0],[2,0]]){
    q._moore26_mass_set(C+dx,C+dy,C,2048);
    q._moore26_winding_set(C+dx,C+dy,C,6,150);q._moore26_winding_set(C+dx,C+dy,C,7,200);}
},[[C,C,C],[C+2,C,C]]);
trial('2x2 M=2048 +wind',()=>{
  for(const[dx,dy]of[[0,0],[2,0],[0,2],[2,2]]){
    q._moore26_mass_set(C+dx,C+dy,C,2048);
    for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(C+dx,C+dy,C,c,w);}
},[[C,C,C],[C+2,C,C],[C,C+2,C],[C+2,C+2,C]]);
