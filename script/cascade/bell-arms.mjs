// bell-arms.mjs — Bell-test harness on the moore26 remnant-conduit fixture.
// Fixture: even-head saturated tube L=22 -> string-break -> odd-mass endpoints
//   at c0,c21; drained remnant conduit stays node_live; detectors = remnant
//   cells c1 (adjacent endpoint A) and c20 (adjacent endpoint B), both even
//   parity, gate-able by qPhaseGate on site.phase.
// Readout: probe burst on m non-conduit FCC edge channels per detector,
//   setting angle = packet op = nu*age mod 256 via packetBorn = qTick-k
//   (nu=16, k = op/16-1). A = +1 iff incip(detA)>0 at first post-tick
//   boundary; forced-outcome binning, zero dropped trials.
// Jitter (all but Arm 2): external PRNG draws even-parity translation
//   (dx,dy,dz), empty-tick offset dt0 in [0,1023], settings, gamma.
// Arms 1-2 (this file): sync=0 torque=0 dt=0.
//   Arm 1: jitter ON, lambda authored uniform via phase_set -> LHV baseline.
//   Arm 2: jitter OFF -> SplitMix64 hash-replay audit.
//   Arm 2b: Arm 2 at stock arm_burst=1,count=1 (max hash exposure).
// Usage: node script/cascade/bell-arms.mjs --arm=1 --trials=400 --seed=1
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
import fs from 'node:fs';
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
const ARM=+arg('arm',1), NTR=+arg('trials',400), SEED=+arg('seed',1);
const JITTER=arg('jitter',ARM===2?'off':'on')==='on';
const BURST=+arg('burst',ARM===2?8:8), CNT=+arg('count',ARM===2?4:8);
const m=await loadM26(); initM26(m,32,32,32);
const SZ=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*SZ+y)*SZ+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
// external PRNG (xorshift32) — deliberately outside rand_site's family
let rs=(SEED*2654435761)>>>0; const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const setPh=(x,y,z,v)=>m._moore26_phase_set(x,y,z,v);
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const LEN=22;
function frac(head){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<LEN;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  const e=[];
  for(let s=-2;s<=LEN+2;s++){const p=[head[0]+s,head[1]+s,head[2]];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
function burst(det,op){
  const k=((op>>4)-1)&15; // op=16(k+1) mod 256
  const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,CNT);m._moore26_packet_nu_set(x,y,z,c,16);});
  srcs.forEach(([x,y,z,c])=>setBorn(x,y,z,c,(QT-k)&255));
}
// ---- arm config ----
m._moore26_phase_gate_set(64);
m._moore26_phase_sync_set(0);       // Arms 1-2: frozen remnant
m._moore26_offer_torque_set(0);
m._moore26_arm_burst_set(BURST);
// per-fixture trial block: lambda authored uniform on remnant, settings random
const BLOCK=40;
let rows=0; const rec=[];
let trials=NTR;
const t0=Date.now();
while(trials>0){
  const dx=JITTER?2*Math.floor(rnd()*2):0, dy=JITTER?2*Math.floor(rnd()*2):0, dz=JITTER?2*Math.floor(rnd()*4):0;
  const head=[6+dx,6+dy,16+dz];
  const dt0=JITTER?Math.floor(rnd()*64):0;
  m._moore26_clear(); QT=0;
  for(let t=0;t<dt0;t++)T();          // empty-lattice tick jitter
  const {cells,e}=frac(head);
  if(e.length!==2){continue;}        // fracture misfire — retry same budget
  const detA=cells[1], detB=cells[20];
  const n=Math.min(BLOCK,trials);
  for(let i=0;i<n;i++){
    const lam=Math.floor(rnd()*512);
    for(const p of cells)setPh(...p,lam);
    // settings: two angles on the 16-grid (mod-256 units of pi/128)
    const a=16*Math.floor(rnd()*16), b=16*Math.floor(rnd()*16);
    burst(detA,a); burst(detB,b);
    T();
    const A=inc(detA)>0?1:-1, B=inc(detB)>0?1:-1;
    const phA=ph(...detA),phB=ph(...detB);
    rec.push({dx,dy,dz,dt0,lam,a,b,A,B,phA,phB});
    rows++; trials--;
    T(); // clear tick — incipients adjudicate out before next burst
  }
}
// ---- analysis ----
const wrap=d=>{d=((d%256)+256)%256;return d>128?256-d:d;};
// E(theta) over signed theta bins
const bins={};
for(const r of rec){
  let th=(r.b-r.a)&255; if(th>128)th-=256;
  (bins[th]=bins[th]||[]).push(r.A*r.B);
}
const E={}; for(const th in bins){const v=bins[th];E[th]=v.reduce((s,x)=>s+x,0)/v.length;}
// CHSH positive-corr quartet: E(0,32)+E(0,224)+E(64,32)-E(64,224) approx via signed bins
const e=(a,b)=>{let th=(b-a)&255;if(th>128)th-=256;return E[th];};
const Schsh=Math.abs((e(0,32)||0)+(e(0,224)||0)+(e(64,32)||0)-(e(64,224)||0));
// marginals
const pA=rec.filter(r=>r.A>0).length/rows, pB=rec.filter(r=>r.B>0).length/rows;
const pfA=rec.filter(r=>r.A>0).length/rows;
// no-signaling: max over beta of |P(B=1|a,b)-P(B=1|a',b)| — coarse bins
const nsb={};
for(const r of rec){const k=`${r.a}|${r.b}`;(nsb[k]=nsb[k]||[]).push(r.B>0?1:0);}
let dns=0;
for(const b of [0,16,32,48,64,80,96,112,128,144,160,176,192,208,224,240]){
  const ps=[0,16,32,48,64,80,96,112,128,144,160,176,192,208,224,240].map(a=>nsb[`${a}|${b}`]).filter(v=>v&&v.length>10);
  for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)
    dns=Math.max(dns,Math.abs(ps[i].reduce((s,x)=>s+x,0)/ps[i].length-ps[j].reduce((s,x)=>s+x,0)/ps[j].length));
}
console.log(`arm=${ARM} jitter=${JITTER} burst=${BURST} cnt=${CNT} N=${rows} (${((Date.now()-t0)/1000).toFixed(0)}s)`);
console.log(`E(theta): ${Object.entries(E).sort((a,b)=>a[0]-b[0]).map(([k,v])=>`${k}:${v.toFixed(2)}`).join(' ')}`);
console.log(`S_CHSH=${Schsh.toFixed(3)}  P(A+)=${pA.toFixed(3)} P(B+)=${pB.toFixed(3)}  dNS=${dns.toFixed(3)}`);
fs.writeFileSync(`results/bell/bell-arm${ARM}${JITTER?'':'-nojitter'}.json`,JSON.stringify({arm:ARM,jitter:JITTER,rows,E,S:Schsh,pA,pB,dns,rec:rec.slice(0,200)},null,1));
