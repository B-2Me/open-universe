// pull — the static quark potential at 1+fm.
// Two endpoint masses joined by a saturated bidirectional tube on
// the {1,1,0} diagonal (ch 6/7), length L nodes = L*0.14fm of axis
// (diagonal step = sqrt(2)*0.1fm). Sweep L, measure:
//   - total ledger vs L: V(r) linear? -> string tension sigma
//   - ev6 breaks: >=12-node tubes should string-break (Phase 7)
//   - post-break neutrality: fragments = sheltered meson pairs
//     (mass endpoints on bidir lanes), not released bare content —
//     "you never see a quark, you see two new neutral endpoints"
//   - endpoint pull: do mass centroids drift TOWARD each other
//     (constant force) independent of L?
// Flags via node -e globals: CONFINE, EVAP, CONFINEVOL, TUBEW,
// TICKS, W.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const W=typeof W_!=='undefined'?W_:32;
const TICKS=typeof TICKS_!=='undefined'?TICKS_:400;
const TUBEW=typeof TUBEW_!=='undefined'?TUBEW_:128;
const CONF=typeof CONFINE!=='undefined'?CONFINE:100;
const nb=q._moore26_node_size();
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const idx=(x,y,z)=>(x&(W-1))+((y&(W-1))*W)+((z&(W-1))*W*W);
const c0=W>>1;

function census(){
  const p=q._moore26_state_pointer(),u8=U8(),u16=U16();
  let mass=0,wind=0,heat=0,phot=0,fly=0,inc=0,nclus=0;
  let mL=0,cxL=0,mR=0,cxR=0;
  for(let i=0;i<W*W*W;i++){
    const b=p+i*nb;
    const m=u16[(b+OFF.mass)>>1];
    mass+=m;heat+=u16[(b+OFF.heat)>>1];
    if(m>=64){nclus++;const x=i&(W-1);
      if(x<c0){mL+=m;cxL+=x*m;}else{mR+=m;cxR+=x*m;}}
    for(let c=0;c<26;c++){
      wind+=u16[(b+OFF.winding+c*2)>>1];
      phot+=u8[b+OFF.packet+c];fly+=u16[(b+OFF.massFlight+c*2)>>1];
      inc+=u8[b+OFF.incip+c];}
  }
  return{mass,wind,heat,phot,fly,inc,nclus,mL,mR,
    cxL:mL?cxL/mL:0,cxR:mR?cxR/mR:0,
    ledger:mass+wind+heat+phot+fly+inc};
}

for(const L of[4,6,8,10,12,14,16,20,24,28]){
  q._moore26_init(W,W,W);
  q._moore26_mode_ledger_set(1);
  if(CONF){q._moore26_evap_shift_set(typeof EVAP!=='undefined'&&EVAP?EVAP:2);
    q._moore26_confine_set(CONF);
    if(typeof CONFINEVOL!=='undefined'&&CONFINEVOL&&q._moore26_confinevol_set)
      q._moore26_confinevol_set(1);
    if(typeof TUBETOLL_!=='undefined'&&TUBETOLL_&&q._moore26_tubetoll_set)
      q._moore26_tubetoll_set(TUBETOLL_);}
  const h=L>>1,cz=c0-1;   /* z odd -> all tube cells odd-parity:
   * matter lattice, drift-eligible (even cells are conduits —
   * mass parked there can never hop) */
  q._moore26_mass_set(c0-h,c0-h,cz,512);
  q._moore26_mass_set(c0+h,c0+h,cz,512);
  for(let i=-h;i<=h;i++){
    q._moore26_winding_set(c0+i,c0+i,cz,6,TUBEW);
    q._moore26_winding_set(c0+i,c0+i,cz,7,TUBEW);}
  const s0=census(),brk0=q._moore26_events(6);
  let sepT='';
  for(let t=0;t<TICKS;t++){q._moore26_tick();
    if(t===99||t===199){const s=census();sepT+=` sep@${t+1}:${((s.cxR-s.cxL)*0.14).toFixed(1)}`;}}
  const s1=census(),brk=q._moore26_events(6)-brk0;
  const sep=(s1.cxR-s1.cxL)*0.14;   // fm-ish axis separation
  console.log(`L=${String(L).padStart(2)} led:${String(s0.ledger).padStart(6)}->${String(s1.ledger).padStart(6)}`,
    `wind:${s1.wind} mass:${s1.mass} heat:${s1.heat} phot:${s1.phot} fly:${s1.fly}`,
    `clus:${s1.nclus} brk:${brk} tens:${q._moore26_events(72)}`,
    `mL:${s1.mL}@${s1.cxL.toFixed(1)} mR:${s1.mR}@${s1.cxR.toFixed(1)} sep:${sep.toFixed(1)}fm${sepT}`);
}
