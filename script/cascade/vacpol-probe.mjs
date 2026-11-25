// vacpol-probe: does committed structure carry a live wave when idle?
// fractured remnant conduit, qVacPol on, seed flux at c1, watch propagation.
import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
let QT=0; const T=()=>{m._moore26_tick();QT++;};
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
T();T();T();
// check commitment: remnant winding vs qCommitMin=32
console.log('winding c1..c20 ch6:',cells.slice(1,21).map(p=>m._moore26_winding_get(...p,6)).join(','));
// enable vacuum polarization wave (shift divisor 4) — no packets anywhere
m._moore26_vac_pol_set(4);
// seed flux at c1 (axis 0) — one-shot pulse
m._moore26_flux_set(...cells[1],0,2000);
console.log('t   c1   c3   c5   c8  c10  c12  c15  c18  c20   (flux axis0)');
for(let t=0;t<14;t++){
  T();
  const row=[1,3,5,8,10,12,15,18,20].map(i=>String(m._moore26_flux_get(...cells[i],0)).padStart(5));
  console.log(`t${String(t).padStart(2)} ${row.join(' ')}`);
}
// also dump fluxV at c20 over the run
for(let a=0;a<3;a++)console.log(`axis${a}: c20 flux=${m._moore26_flux_get(...cells[20],a)} fluxV=${m._moore26_fluxv_get(...cells[20],a)}`);
