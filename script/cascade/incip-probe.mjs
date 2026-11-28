// incip-probe.mjs — can the packet/incipient negotiation layer
// supply the MINT TRIGGER?  The side-car ledger proved hop-stream
// physics (bb40ff1); the open item is the collision event that
// would allocate a bondTab entry natively.  Guardrails: incipient
// registers are LOCAL scalars — they can trigger the mint but
// can't store C^4.  Two observables:
//   (a) clean interaction without coalescence — can two walkers
//       exchange bridging offers and still separate intact?
//   (b) phase-to-exchange coupling — does incipOp (= nu*age,
//       frozen at arming) carry a repeatable orientation-
//       dependent signal that could drive the exchange angle?
//
// Three geometries (--geo=):
//   apart   walkers 6 apart, opposing kicks (census baseline)
//   headon  walkers on the same {1,1,0} line, converging kicks
//   pass    parallel lanes offset ~6 perp to the diagonal, grazing
//
// Usage: node script/cascade/incip-probe.mjs [--geo=apart] [--ticks=22]
import {loadM26, initM26} from '../lib/m26.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const GEO=ARG.geo||'apart', TICKS=parseInt(ARG.ticks||'22');
const W=64, C=W/2;
const q = await loadM26();
initM26(q, W, W, W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);

const seedW=(cx,cy,dir)=>{
  for(const kx of[cx-1,cx+1])
    for(let c=6;c<18;c++) q._moore26_winding_set(kx,cy,C,c,64);
  for(const x of[cx-2,cx,cx+2]){
    q._moore26_mass_set(x,cy,C,200);
    q._moore26_momentum_at_set(x,cy,C,3,3200*dir);}};
if(GEO==='apart'){seedW(25,30,1);seedW(35,30,-1);}
else if(GEO==='headon'){seedW(21,22,1);seedW(37,38,-1);}
else if(GEO==='pass'){seedW(21,22,1);seedW(41,34,-1);}

console.log(`=== incip-probe: negotiation-layer census (geo=${GEO}) ===`);
const census=t=>{
  const incip=[],mass=[];let pack=0,ack=0;
  for(let z=31;z<34;z++)for(let y=16;y<46;y++)for(let x=16;x<46;x++){
    for(let c=0;c<26;c++){
      const n=q._moore26_incipient_get(x,y,z,c);
      if(n>0)incip.push(`(${x},${y})c${c}n${n}op${q._moore26_incipop_get(x,y,z,c)}`);
      pack+=q._moore26_packet_get(x,y,z,c)||0;}
    const m=q._moore26_mass_get(x,y,z);if(m>=40)mass.push(`(${x},${y})=${m}`);}
  console.log(`t=${String(t).padStart(2)}  incip=${incip.length} pack=${pack}  mass: ${mass.join(' ')}`);
  if(incip.length)console.log(`     ${incip.join(' ')}`);};
for(let t=0;t<=TICKS;t++){if(t)q._moore26_tick();census(t);}
console.log(`
  measured (64^3, all geos): incipient traffic is strictly
  SELF-negotiation — 6 forward offers per wing on the move
  channel, armed+consumed within the tick (incipOp=0, nothing
  ages => no phase signature).  No bridging offers between
  wings, pack=0 throughout (walkers shed mass, not packets).
  apart/pass: zero interaction.  headon: symmetric member-pair
  fusion -> frozen composite.  The mint trigger cannot ride
  cruising locomotion — it needs an ambient packet bath.`);
