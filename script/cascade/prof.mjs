import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
let t0=Date.now(),t;
m._moore26_clear(); console.log('clear:',Date.now()-t0,'ms');
t0=Date.now(); for(let i=0;i<64;i++)m._moore26_tick(); console.log('64 empty ticks:',Date.now()-t0,'ms');
t0=Date.now(); m._moore26_breakkick_set(4);
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);}
console.log('seed:',Date.now()-t0,'ms');
t0=Date.now(); m._moore26_tick(); console.log('frac tick:',Date.now()-t0,'ms');
t0=Date.now(); for(let i=0;i<8;i++)m._moore26_tick(); console.log('8 remnant ticks:',Date.now()-t0,'ms');
