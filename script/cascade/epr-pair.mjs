// epr-pair.mjs — born-correlated pair production + attribution.
// String-break (Phase 7) mints endpoint pairs on saturated tubes.
//   odd head + qBreakKick: mass + charge ±8 + bondPar ±127 (static,
//     TWO anti-correlated observables — the q+qbar signature)
//   even head:             mass + chargeFlight ±8 (anti-correlated
//     quanta propagating apart on the tube axis)
// Endpoint discovery: the pair is found by signature (|charge|,
// |bondPar|, mass, massFlight) — tube winding decays, so the actual
// head shifts; geometry alone guesses wrong.
// Arms: A=baseline / B=orthogonal axis / C=longer tube / D=even head
// (flight carrier) / E=sever census (correlation vs drained conduit).
import {loadM26,nodeOff,initM26} from '../lib/m26.mjs';
const m = await loadM26();
initM26(m,32,32,32);  // power-of-2 dims; 48 is silently ignored
const off = nodeOff(m), NS = m._moore26_node_size();
const SIZE=32, IDX=(x,y,z)=>((z*SIZE+y)*SIZE+x);
const node=p=>m._moore26_state_pointer()+IDX(...p)*NS;
// fresh view per read � wasm memory grows after pointer calls and a
// cached/stale HEAP8 reads OOB as undefined (the documented trap)
const rd8 =(p,f,c=0)=>new Int8Array(m.wasmMemory.buffer)[node(p)+off[f]+c];
const rd16=(p,f,c=0)=>new Uint16Array(m.wasmMemory.buffer)[(node(p)+off[f])/2+c];
const qAt=p=>m._moore26_charge_get(...p);
const mAt=p=>m._moore26_mass_get(...p);

function arm(name,head,vec,ch,len){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<len;s++){
    const p=[head[0]+vec[0]*s,head[1]+vec[1]*s,head[2]+vec[2]*s];
    m._moore26_winding_set(...p,ch,255); m._moore26_winding_set(...p,ch+1,255);
    cells.push(p);
  }
  m._moore26_tick();                                   // fracture tick
  // find the pair: scan tube ± margin for the minted signature
  const ends=[];
  for(let s=-2;s<=len+2;s++){
    const p=[head[0]+vec[0]*s,head[1]+vec[1]*s,head[2]+vec[2]*s];
    if(Math.min(...p)<1||Math.max(...p)>=SIZE-1)continue;
    const q=qAt(p),b=rd8(p,'bondPar'),mf=rd16(p,'massFlight',ch)+rd16(p,'massFlight',ch+1),ms=mAt(p);
    if(q||b||mf||ms>0) ends.push({p,q,b,mf,ms,
      cf:(rd8(p,'chargeFlight',ch)+rd8(p,'chargeFlight',ch+1))});
  }
  m._moore26_tick(); for(let i=0;i<18;i++)m._moore26_tick();   // 20t
  const wPost=cells.map(p=>m._moore26_winding_get(...p,ch));
  const later=ends.map(e=>({q:qAt(e.p),b:rd8(e.p,'bondPar'),ms:mAt(e.p)}));
  console.log(`${name} ev6=${m._moore26_events(6)} pair=${ends.length}`);
  for(let i=0;i<ends.length;i++)
    console.log(`   end${i} ${ends[i].p} q=${ends[i].q} b=${ends[i].b} `+
      `ms=${ends[i].ms} mf=${ends[i].mf} cf=${ends[i].cf} | t20 q=${later[i].q} b=${later[i].b} ms=${later[i].ms}`);
  console.log(`   severed=${wPost.every(w=>w<128)} w=[${wPost[0]},${wPost[7]},${wPost[14]??'-'}]`);
  return ends;
}
// odd heads (x+y+z odd): mints static charge+bondPar; even: flight
arm('A axis110 L15 odd ',[8,7,16],[1,1,0],6,15);
arm('B axis101 L15 odd ',[8,16,7],[1,0,1],10,15);
arm('C axis011 L15 odd ',[16,8,7],[0,1,1],14,15);
arm('D axis110 L15 EVEN',[8,8,16],[1,1,0],6,15);
arm('E axis110 L15 odd ',[8,7,16],[1,1,0],6,15);
