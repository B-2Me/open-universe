// bell-suiteA.mjs — fixed-gamma=0 boundary-quartet timing cliff (Arms 3-6).
// Quartet (a1,a2,b1,b2)=(48,128,176,0): a1 arms AND torques (nonzero op ->
// c1 phase -> valley ~230&255 -> propagates to c20 in ~3t); a2=128 declines;
// b1=176 is out-of-window at quiet phi_B=0 (d=80) but inside at valley
// (d~54); b2=0 always in. Only E(a1,b1) flips -> S: ~2 -> ~4*p_eff^2.
// Readout: credited arm = incip[c]>0 && incipOp[c]==target (rejects strays).
// Probe lanes pre-worn (winding=32 >= qWornGate) -> nu toll-exempt -> exact
// op = 16*age. Per-trial fixture rebuild (valley is an attractor — remnant
// phase contamination otherwise persists across trials).
// dt = ticks between A's arm tick and B's arm tick (dt=0: same-tick probes).
// Usage: node script/cascade/bell-suiteA.mjs --arm=5 --trials=800
//   arm=3: sync=1 tq=2 dt=0      arm=4: sync=1 tq=0 dt=4
//   arm=5: sync=1 tq=2 dt sweep  arm=6: sync=1 tq=2 dt=4 cut=c10,c11
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
import fs from 'node:fs';
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
const ARM=+arg('arm',5), NTR=+arg('trials',800), SEED=+arg('seed',1);
const TQ=+arg('tq',ARM===4?0:2), CUT=ARM===6||arg('cut','0')==='1';
const DTS=arg('dts','').split(',').filter(x=>x!=='').map(Number);
if(!DTS.length)DTS.push(...(ARM===5?[0,1,2,3,4,6]:(ARM===3?[0]:[4])));
const BURST=+arg('burst',8), CNT=+arg('count',4);
const m=await loadM26(); initM26(m,32,32,32);
const SZ=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*SZ+y)*SZ+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inc=p=>{let s=0;for(let c=0;c<26;c++)s+=m._moore26_incipient_get(...p,c);return s;};
const cred=(p,op)=>{let s=0,bad=0;for(let c=0;c<26;c++){
  const v=m._moore26_incipient_get(...p,c);if(!v)continue;
  if(m._moore26_incipop_get(...p,c)===op)s++;else bad++;}
  return {ok:s>0,armed:s,stray:bad};};
const V={8:[1,-1,0],9:[-1,1,0],10:[1,0,1],11:[-1,0,-1],12:[1,0,-1],13:[-1,0,1],14:[0,1,1],15:[0,-1,-1],16:[0,1,-1],17:[0,-1,1]};
const CH=[8,9,10,11,12,13,14,15,16,17];
let QT=0; const T=()=>{m._moore26_tick();QT++;};
let rs=(SEED*2654435761)>>>0; const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};
const setBorn=(x,y,z,c,v)=>{heap()[m._moore26_state_pointer()+si(x,y,z)*NSZ+OFF.packetBorn+c]=v&255;};
const inb=(x,y,z)=>x>=2&&x<28&&y>=2&&y<28&&z>=2&&z<30;
const LEN=22, QUARTET=[[48,176],[48,0],[128,176],[128,0]];
function frac(head){
  // assumes moore26_clear() already done by caller (qTick==QT==0)
  m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<LEN;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  const e=[];
  for(let s=-2;s<=LEN+2;s++){const p=[head[0]+s,head[1]+s,head[2]];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
// inject m-channel burst at det with exact op=16(k+1); pre-worn lanes
function burst(det,op){
  const k=(((op>>4)-1)&15)||15, kk=op===0?15:k; // op=0 -> k=15 (op=256&255=0)
  const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{
    if(m._moore26_winding_get(...det,c)<16)m._moore26_winding_set(...det,c,32); // toll-exempt at arrival cell
    m._moore26_packet_set(x,y,z,c,CNT);m._moore26_packet_nu_set(x,y,z,c,16);
    setBorn(x,y,z,c,(QT-kk)&255);});
}
m._moore26_phase_gate_set(64);
m._moore26_phase_sync_set(1);
m._moore26_offer_torque_set(TQ);
m._moore26_arm_burst_set(BURST);
const out={};
const t0=Date.now();
for(const dt of DTS){
  const rec=[];
  let tr=0, miss=0;
  while(tr<NTR){
    const dx=2*Math.floor(rnd()*2),dy=2*Math.floor(rnd()*2),dz=2*Math.floor(rnd()*4);
    const head=[6+dx,6+dy,16+dz];
    const dt0=Math.floor(rnd()*64);
    m._moore26_clear();QT=0;
    for(let t=0;t<dt0;t++)T();   // engine qTick and QT advance together now
    const {cells,e}=frac(head);
    if(e.length!==2){miss++;continue;}
    T();T(); // remnant settle
    const detA=cells[1],detB=cells[20];
    if(CUT){for(const p of [cells[10],cells[11]]){
      for(let c=0;c<26;c++)m._moore26_winding_set(...p,c,0);
      m._moore26_phase_set(...p,0);}}
    if(arg('thick','0')==='1'){ // 3x3x3 dead slab at midpoint — severs halo detours
      const mid=cells[10];
      for(let x=mid[0]-1;x<=mid[0]+1;x++)for(let y=mid[1]-1;y<=mid[1]+1;y++)for(let z=mid[2]-1;z<=mid[2]+1;z++)
        for(let c=0;c<26;c++)m._moore26_winding_set(x,y,z,c,0);}
    const [a,b]=QUARTET[Math.floor(rnd()*4)];
    if(dt===0){ burst(detA,a);burst(detB,b);T();
      const A=cred(detA,a),B=cred(detB,b);
      rec.push({a,b,A:A.ok?1:-1,B:B.ok?1:-1,sA:A.stray,sB:B.stray,phA:ph(...detA),phB:ph(...detB)});
    } else {
      // sustained A injection: torque needs grid_next.incip>0 AND
      // grid_current.incipNu>0 same tick -> re-arm each tick; born=QT-k
      // pins the evaluated op to the setting throughout the window.
      burst(detA,a);T();
      const A=cred(detA,a);
      let B={ok:false,stray:0};
      for(let t=0;t<dt;t++){
        if(t===dt-1)burst(detB,b);
        burst(detA,a);T();
        if(t===dt-1)B=cred(detB,b);
      }
      rec.push({a,b,A:A.ok?1:-1,B:B.ok?1:-1,sA:A.stray,sB:B.stray,phA:ph(...detA),phB:ph(...detB)});
    }
    tr++;
  }
  // per-pair E + B-marginal split by Alice's setting (deltaNS)
  const pr={};
  for(const r of rec){const k=`${r.a}|${r.b}`;(pr[k]=pr[k]||[]).push(r);}
  const E={};for(const k in pr){const v=pr[k];E[k]=v.reduce((s,x)=>s+x.A*x.B,0)/v.length;}
  const S=Math.abs((E['48|176']||0)+(E['48|0']||0)+(E['128|176']||0)-(E['128|0']||0));
  const pB=(k)=>pr[k]?pr[k].filter(r=>r.B>0).length/pr[k].length:null;
  const dNS=Math.abs((pB('48|176')??0)-(pB('128|176')??0));
  const pB0=Math.abs((pB('48|0')??0)-(pB('128|0')??0));
  const stray=rec.reduce((s,r)=>s+r.sA+r.sB,0)/(2*rec.length);
  out[dt]={N:rec.length,E,S:+S.toFixed(3),dNS:+dNS.toFixed(3),dNS0:+pB0.toFixed(3),
    pB_48_176:+(pB('48|176')??0).toFixed(3),pB_128_176:+(pB('128|176')??0).toFixed(3),
    pA:+(rec.filter(r=>r.A>0).length/rec.length).toFixed(3),
    pB:+(rec.filter(r=>r.B>0).length/rec.length).toFixed(3),
    stray:+stray.toFixed(3),miss};
  console.log(`arm=${ARM} dt=${dt} tq=${TQ} cut=${CUT} N=${rec.length} miss=${miss}`);
  console.log(`  E(48,176)=${E['48|176']?.toFixed(3)} E(48,0)=${E['48|0']?.toFixed(3)} E(128,176)=${E['128|176']?.toFixed(3)} E(128,0)=${E['128|0']?.toFixed(3)}`);
  console.log(`  S=${out[dt].S}  dNS(b1)=${out[dt].dNS}  dNS(b2)=${out[dt].dNS0}  stray=${out[dt].stray}  pA=${out[dt].pA} pB=${out[dt].pB}`);
}
fs.writeFileSync(`results/bell/bellA-arm${ARM}.json`,JSON.stringify({arm:ARM,tq:TQ,cut:CUT,burst:BURST,cnt:CNT,out},null,1));
console.log(`total ${((Date.now()-t0)/1000).toFixed(0)}s`);
