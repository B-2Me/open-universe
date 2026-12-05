import { loadM26, initM26 } from '../lib/m26.mjs';
const M = await loadM26();
initM26(M, 24, 24, 24);
for (const [x,y] of [[8,8],[10,8],[8,10],[10,10]]) {
  M._moore26_mass_set(x,y,12,2048); M._moore26_bondpar_set(x,y,12,1);
}
for (const [x,y] of [[11,9],[13,9],[11,11],[13,11]]) {
  M._moore26_mass_set(x,y,12,2048); M._moore26_bondpar_set(x,y,12,-1);
}
const dump = tag => {
  let s = [];
  for (let z=0;z<24;z++)for(let y=0;y<24;y++)for(let x=0;x<24;x++)
    if (M._moore26_mass_get(x,y,z)>0) s.push(`(${x},${y},${z})bp=${M._moore26_bondpar_get(x,y,z)}`);
  console.log(tag, s.join(' '));
};
dump('t0');
M._moore26_vac_rate_set(0); M._moore26_momentum_set(255);
for(let t=0;t<50;t++)M._moore26_tick();
dump('t50');
