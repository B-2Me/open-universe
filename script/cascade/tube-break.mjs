// tube-break.mjs — the parent-decay mint probe.  Phase-7
// string-break in moore26: a >=12-node saturated edge tube
// (winding[e]==winding[e^1]>=qSat on a contiguous run, head =
// unsaturated upstream) fractures once, drains <=64/dir/node,
// mints endMass=(drain-128)/2 at BOTH endpoints.  Two arms:
//
//   EVEN head (sublattice even): recoil rides massFlight — the
//     flight quanta propagate ballistically outward on the
//     +/-{1,1,0} rails but the endpoint MASS stays parked
//     (measured: radiation carries the recoil, bodies don't).
//
//   ODD head + --bk=N (qBreakKick): each endpoint gets
//     momentum[e] -=/+=(endMass>>N) directed AWAY from the break
//     ("Jets"), opposite charge +-8, and conjugate bondPar
//     +127/-127 — the engine's own q-qbar chiral pair minted as
//     a bond record.  Momentum on a massed cell drives real
//     hops: if the endpoints recede ballistically this is the
//     native opposing-rails parent-decay birth.
//
// ODD tube: {1,1,0} hops preserve x-y, so the tube sits on the
// x-y=1 diagonal ((C+i, C-1+i)) — every site odd-sum.
// EVEN tube: the x=y diagonal, all sites even-sum.
//
// --ticks=40 --tube=N --odd=1 --bk=4
import {loadM26, initM26, ev} from '../lib/m26.mjs';
import {EDGES} from '../rellink/lib/rlcore.mjs';

const ARG=Object.fromEntries(process.argv.slice(2).map(s=>{
  const[k,v]=s.replace(/^--/,'').split('=');return[k,v??'1'];}));
const TICKS=parseInt(ARG.ticks||'40'), TUBE=parseInt(ARG.tube||'13'),
      BK=parseInt(ARG.bk||'0'), ODD=!!ARG.odd;
const W=64,C=W/2;
const q=await loadM26();
initM26(q,W,W,W);
q._moore26_momentum_set(255);
q._moore26_bond_share_set(1);
q._moore26_vol_route_set(1);
q._moore26_phase_adv_set(4);
if(BK)q._moore26_breakkick_set(BK);

const h=TUBE>>1, dy=ODD?-1:0;
for(let i=-h;i<=h;i++){
  q._moore26_winding_set(C+i,C+i+dy,C,6,128);
  q._moore26_winding_set(C+i,C+i+dy,C,7,128);}
const hx=C-h,hy=C-h+dy;
console.log(`=== tube-break: ${TUBE}-node tube ${ODD?'x-y=1 (ODD sites)':'x=y (EVEN sites)'} bk=${BK} ===`);
console.log(`head (${hx},${hy},${C}) sum=${hx+hy+C} ${(hx+hy+C)%2?'ODD':'EVEN'}`);

for(let t=1;t<=TICKS;t++){
  q._moore26_tick();
  const cells=[];
  for(let i=-h-18;i<=h+18;i++){
    const x=C+i,y=C+i+dy;
    const m=q._moore26_mass_get(x,y,C);
    if(!m)continue;
    const mo=q._moore26_momentum_at_get?q._moore26_momentum_at_get(x,y,C,3):0;
    const ch=q._moore26_charge_get?q._moore26_charge_get(x,y,C):0;
    const bp=q._moore26_bondpar_get?q._moore26_bondpar_get(x,y,C):0;
    cells.push(`${i>=0?'+':''}${i}:${m}${mo?'|p'+mo:''}${ch?'|c'+ch:''}${bp?'|b'+bp:''}`);}
  console.log(`${String(t).padStart(3)} | ev6=${ev(q,6)} ev75=${ev(q,75)} | ${cells.join(' ')}`);
}
console.log('reading: odd+bk arm = momentum jets on massed');
console.log('endpoints (real hops) + conjugate charge/bondPar — the');
console.log('native q-qbar birth on opposing rails.');
