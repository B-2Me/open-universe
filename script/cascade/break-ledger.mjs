import { loadM26, initM26 } from '../lib/m26.mjs';
const M = await loadM26();
const N = 32;
const A = [13,16,16], L = 12;
const fil = Array.from({length: L}, (_,k)=>[14+k, 17+k, 16]);
const B = [13+L+1, 16+L+1, 16];
initM26(M, N,N,N);
M._moore26_wear_decay_set(0);
M._moore26_catch_gate_set(2);
M._moore26_string_set(32);
M._moore26_slack_set(2);
M._moore26_openbox_set(3);
for (const [x,y,z] of fil) { M._moore26_winding_set(x,y,z,6,128); M._moore26_winding_set(x,y,z,7,128); }
M._moore26_mass_set(...A, 512); M._moore26_mass_set(...B, 512);
M._moore26_momentum_at_set(...A, 3, -200);
M._moore26_momentum_at_set(...B, 3, +200);
const census = () => {
  let m=0,w=0,h=0;
  for(let z=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    m+=Number(M._moore26_mass_get(x,y,z)); h+=M._moore26_heat_get(x,y,z);
    for(let c=0;c<26;c++) w+=Number(M._moore26_winding_get(x,y,z,c));
  }
  const e=[0,1,2,3].map(i=>Number(M._moore26_export_get(i)));
  return {m,w,h,e};
};
console.log('t=0  ', JSON.stringify(census()));
for(let t=1;t<=120;t++){ M._moore26_tick(); if(t%20===0) console.log('t='+t, JSON.stringify(census())); }
