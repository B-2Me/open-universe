import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
function frac(seedPh=null){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<15;s++){
    const p=[8+s,8+s,16];
    m._moore26_winding_set(...p,6,255); m._moore26_winding_set(...p,7,255);
    if(seedPh!==null)m._moore26_phase_set(...p,seedPh);
    cells.push(p);
  }
  return cells;
}
function ends(){const e=[];for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}return e;}
// halo: 1-hop neighbors of a cell (26) minus conduit cells
const edges=[[1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],[0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1]];

// (a) endpoint phase trace t=0..frac+10 for seed=200
console.log('=== (a) phase(t) trace, seed=200 ===');
{
  const cells=frac(200);
  const e0=[8,8,16];
  console.log(`pre-tick: head=${ph(...e0)} mid=${ph(15,15,16)}`);
  m._moore26_tick();
  for(let t=1;t<=10;t++){m._moore26_tick();}
  const e=ends();
  console.log(`after 11t: ends=${e.map(p=>ph(...p))} mid-cell=${ph(15,15,16)}`);
}

// (b) does phase_set on remnant+endpoints+halo hold for 5 ticks?
console.log('=== (b) remnant+halo phase_set hold, seed=333 ===');
{
  const cells=frac(null); m._moore26_tick();
  const e=ends();
  const set333=p=>m._moore26_phase_set(p[0],p[1],p[2],333);
  cells.forEach(set333); e.forEach(set333);
  e.forEach(p=>edges.forEach(v=>{const q=[p[0]+v[0],p[1]+v[1],p[2]+v[2]];if(inb(...q))set333(q);}));
  console.log(`t0: A=${ph(...e[0])} B=${ph(...e[1])} remnant=${[2,7,12].map(i=>ph(...cells[i]))}`);
  for(let t=1;t<=5;t++){m._moore26_tick();console.log(`t${t}: A=${ph(...e[0])} B=${ph(...e[1])} remnant=${[2,7,12].map(i=>ph(...cells[i]))}`);}
}

// (c) Step 0D: natural probe backaction — remnant phi=100, burst at A op=160
console.log('=== (c) 0D probe backaction ===');
// 6 free even edge-neighbors of endpoint A (8,8,16), non-conduit channels
const probes=[[7,9,16,8],[9,7,16,6],[7,8,15,10],[9,8,17,11],[8,7,15,14],[8,9,17,15]];
function trial(probe){
  const cells=frac(null); m._moore26_tick();
  const e=ends();
  const set100=p=>m._moore26_phase_set(p[0],p[1],p[2],100);
  cells.forEach(set100); e.forEach(set100);
  m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
  if(probe)probes.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,16);
    // born such that op=nu*age=160 at arrival next tick: age=10 -> born=qTick-9
    if(m._moore26_packet_born_set)m._moore26_packet_born_set(x,y,z,c,((m._moore26_tick_get?m._moore26_tick_get():0)-9)&255);});
  const out=[];
  for(let t=0;t<=6;t++){
    if(t===1&&probe)m._moore26_tick(); // arrival tick already counted in loop
    if(t>0&&!(t===1))m._moore26_tick();
    const arms=probe?[...probes.map(([x,y,z,c])=>m._moore26_incipient_get(...e[0],c))]:[];
    out.push(`t${t}: A=${ph(...e[0])} B=${ph(...e[1])}`+(t===1?` incip=${arms}`:''));
  }
  return out;
}
console.log('control (no probe):'); trial(false).forEach(s=>console.log('  '+s));
console.log('probe op=160:');       trial(true ).forEach(s=>console.log('  '+s));
