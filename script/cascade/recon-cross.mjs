// recon-cross.mjs — the topology discriminator for "reconnection".
// Seed two committed lines crossing at ONE shared node (nHeld=2 there).
// Nature: vortex lines re-pair at the crossing — afterwards still two
//   lines, but membership exchanged (X -> two bent lines).
// Ours:  competition settlement thins the shallower pair — afterwards
//   one intact line + two orphaned stubs = MORE components, fewer edges.
// Observable: committed-edge graph (both directed lanes >= commitMin on
// a link) — component count, edge set, and whether any NEW committed
// edge appears that wasn't in the seed (rewiring) vs. only removals.
import { loadM26, initM26, ev } from '../lib/m26.mjs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const q = await loadM26();

const arg = (k, d) => { const m = process.argv.find(a=>a.startsWith(`--${k}=`)); return m ? m.split('=')[1] : d; };
const N = 16, C = 8, COMMIT = 32, W = 400;
const TICKS = Number(arg('ticks', 800));
const RECON = Number(arg('recon', 8));
const RAD = Number(arg('rad', 1));

// QChannelVec mirror (src/moore26.c:53) — c -> neighbor offset
const VEC = [
  [1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
  [1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],
  [1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
  [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1],
  [1,1,1],[-1,-1,-1],[1,1,-1],[-1,-1,1],
  [1,-1,1],[-1,1,-1],[1,-1,-1],[-1,1,1]];
const chOf = (dx,dy,dz) => VEC.findIndex(v=>v[0]===dx&&v[1]===dy&&v[2]===dz);

initM26(q, N, N, N);
q._moore26_capgate_set(2);            // freeze capacitor — pure topology test
if (q._moore26_recon_set) q._moore26_recon_set(RECON);
if (q._moore26_reconrad_set) q._moore26_reconrad_set(RAD);

// --- seed an X: x-line and y-line crossing at (C,C,C) --------------------
function commitEdge(x0,y0,z0, x1,y1,z1, w){
  const c01 = chOf(x1-x0, y1-y0, z1-z0);
  const c10 = chOf(x0-x1, y0-y1, z0-z1);
  q._moore26_winding_set(x0,y0,z0, c01, w);   // n0's lane toward n1
  q._moore26_winding_set(x1,y1,z1, c10, w);   // n1's lane back
}
for (const dx of [-2,-1,0,1]) commitEdge(C+dx,C,C, C+dx+1,C,C, W);   // x-line
for (const dy of [-2,-1,0,1]) commitEdge(C,C+dy,C, C,C+dy+1,C, W);   // y-line

// --- committed-edge graph read ----------------------------------------------
// edge n->m committed iff BOTH directed lanes >= COMMIT (mutual confirmation)
function committedEdges(){
  const edges = [], seen = new Set();
  for (let z=0; z<N; z++) for (let y=0; y<N; y++) for (let x=0; x<N; x++)
    for (let c=0; c<26; c++){
      if (q._moore26_winding_get(x,y,z,c) < COMMIT) continue;
      const v = VEC[c], nx=(x+v[0]+N)%N, ny=(y+v[1]+N)%N, nz=(z+v[2]+N)%N;
      const rc = c^1;   // reverse channel on the neighbor
      if (q._moore26_winding_get(nx,ny,nz,rc) < COMMIT) continue;
      const a=`${x},${y},${z}`, b=`${nx},${ny},${nz}`;
      const key = a<b ? `${a}|${b}` : `${b}|${a}`;
      if (!seen.has(key)){ seen.add(key); edges.push([a,b]); }
    }
  return edges;
}
function components(edges){
  const adj = new Map();
  for (const [a,b] of edges){
    if(!adj.has(a))adj.set(a,[]); if(!adj.has(b))adj.set(b,[]);
    adj.get(a).push(b); adj.get(b).push(a);
  }
  const seen = new Set(), comps = [];
  for (const s of adj.keys()){
    if (seen.has(s)) continue;
    const comp = []; const stack=[s]; seen.add(s);
    while(stack.length){ const u=stack.pop(); comp.push(u);
      for (const w of adj.get(u)) if(!seen.has(w)){seen.add(w);stack.push(w);} }
    comps.push(comp);
  }
  return comps.sort((a,b)=>b.length-a.length);
}

const g0 = committedEdges(), c0 = components(g0);
console.log(`seed: edges=${g0.length} comps=${c0.length} sizes=[${c0.map(c=>c.length)}]`);

// --- run --------------------------------------------------------------------
for (let t=0; t<TICKS; t++) q._moore26_tick();

const g1 = committedEdges(), c1 = components(g1);
const s0 = new Set(g0.map(([a,b])=>a<b?`${a}|${b}`:`${b}|${a}`));
const s1 = new Set(g1.map(([a,b])=>a<b?`${a}|${b}`:`${b}|${a}`));
const severed = [...s0].filter(k=>!s1.has(k));
const rewired = [...s1].filter(k=>!s0.has(k));
console.log(`after ${TICKS}t (recon=${RECON} rad=${RAD}):`);
console.log(`  edges=${g1.length} comps=${c1.length} sizes=[${c1.map(c=>c.length)}]`);
console.log(`  severed=${severed.length} rewired=${rewired.length}`);
if (rewired.length) console.log(`  NEW EDGES: ${rewired.join('  ')}`);
console.log(`  comps: ${c1.map(c=>'{'+c.join(' ')+'}').join(' ')}`);
console.log(`  ev29=${ev(q,29)} ev28=${ev(q,28)}`);
