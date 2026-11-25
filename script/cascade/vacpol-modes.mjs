// vacpol-modes: standing-mode test on the remnant conduit string.
// A) pulse return: seed flux at c1, watch for reflected return (cavity).
// B) seeded mode: flux[s]=A*sin(pi*s/20), watch it ring in place vs disperse.
import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
function fixture(){
  m._moore26_clear(); m._moore26_breakkick_set(4); QT=0;
  const cells=[];
  for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();T();T(); return cells;
}
const FX=(p,a)=>m._moore26_flux_get(...p,a);
// ---- A: pulse return ----
let cells=fixture();
m._moore26_vac_pol_set(4);
m._moore26_flux_set(...cells[1],0,3000);
console.log('A: pulse at c1 — watch c1 (return signal) vs c10,c19,c20');
for(let t=0;t<100;t++){T();
  if(t%10===9||FX(cells[1],0)>1500&&t>10)
    console.log(`  t${String(t).padStart(3)} c1=${FX(cells[1],0)} c5=${FX(cells[5],0)} c10=${FX(cells[10],0)} c15=${FX(cells[15],0)} c19=${FX(cells[19],0)} c20=${FX(cells[20],0)}`);}
// ---- B: seeded half-sine mode ----
cells=fixture();
m._moore26_vac_pol_set(4);
for(let s=1;s<=20;s++)m._moore26_flux_set(...cells[s],0,Math.round(2000*Math.sin(Math.PI*s/20)));
console.log('B: seeded sin(pi*s/20) mode — spatial profile over time');
for(let t=0;t<60;t++){T();
  if(t%10===9){
    const row=[1,3,5,7,10,13,15,17,20].map(i=>String(FX(cells[i],0)).padStart(5));
    console.log(`  t${String(t).padStart(3)} [${row.join(' ')}]`);
  }}
// spatial autocorr of sign pattern: still one smooth half-sine vs scrambled?
let pos=0;for(let s=1;s<=20;s++)if(FX(cells[s],0)>0)pos++;
console.log(`  cells with flux>0 at end: ${pos}/20 (seeded: all 20>0)`);
