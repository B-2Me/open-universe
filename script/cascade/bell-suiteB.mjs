// bell-suiteB.mjs — uniform-gamma signed-theta curve (Regime B fingerprint).
// Stratified gamma: full 16x8 grid of (gamma, signed theta) per pass —
// gamma in {0,16,...,240}, theta in {0,+32,-32,+64,-64,+96,-96,128}.
// a=gamma, b=(gamma+theta)&255. Arm 5: sustained A-burst, B probed at dt.
// Outcomes credited to incipOp==setting. Logs E(theta), P(B+|theta), rotated S.
// Usage: node script/cascade/bell-suiteB.mjs --arm=5 --dt=8 --passes=2 --seed=1
import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
import fs from 'node:fs';
const arg=(k,d)=>{const a=process.argv.find(x=>x.startsWith(`--${k}=`));return a?a.split('=')[1]:d;};
const ARM=+arg('arm',5), PASSES=+arg('passes',2), SEED=+arg('seed',1);
const TQ=+arg('tq',ARM===4?0:2), DT=+arg('dt',ARM===5?8:(ARM===3?0:8));
const CUT=ARM===6||arg('cut','0')==='1';
const BURST=+arg('burst',8), CNT=+arg('count',4);
const m=await loadM26(); initM26(m,32,32,32);
const SZ=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*SZ+y)*SZ+x);
const heap=()=>new Uint8Array(m.wasmMemory.buffer);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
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
const LEN=22;
const THETAS=[0,32,-32,64,-64,96,-96,128];
function frac(head){
  m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<LEN;s++){const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
  T();
  const e=[];
  for(let s=-2;s<=LEN+2;s++){const p=[head[0]+s,head[1]+s,head[2]];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
function burst(det,op){
  const k=op===0?15:(((op>>4)-1)&15);
  const srcs=CH.map(c=>[det[0]-V[c][0],det[1]-V[c][1],det[2]-V[c][2],c]);
  srcs.forEach(([x,y,z,c])=>{
    if(m._moore26_winding_get(...det,c)<16)m._moore26_winding_set(...det,c,32);
    m._moore26_packet_set(x,y,z,c,CNT);m._moore26_packet_nu_set(x,y,z,c,16);
    setBorn(x,y,z,c,(QT-k)&255);});
}
m._moore26_phase_gate_set(64);
m._moore26_phase_sync_set(1);
m._moore26_offer_torque_set(TQ);
m._moore26_arm_burst_set(BURST);
const rec=[];
const t0=Date.now();
// stratified grid — order shuffled per pass so block position decorrelates
let grid=[];for(const g of [0,16,32,48,64,80,96,112,128,144,160,176,192,208,224,240])
  for(const th of THETAS)grid.push([g,th]);
for(let pass=0;pass<PASSES;pass++){
  const order=grid.map((_,i)=>i).sort(()=>rnd()-0.5);
  for(const gi of order){
    const [gam,th]=grid[gi];
    const dx=2*Math.floor(rnd()*2),dy=2*Math.floor(rnd()*2),dz=2*Math.floor(rnd()*4);
    const head=[6+dx,6+dy,16+dz];
    const dt0=Math.floor(rnd()*64);
    m._moore26_clear();QT=0;
    for(let t=0;t<dt0;t++)T();
    const {cells,e}=frac(head);
    if(e.length!==2)continue;
    T();T();
    const detA=cells[1],detB=cells[20];
    if(CUT){for(const p of [cells[10],cells[11]]){
      for(let c=0;c<26;c++)m._moore26_winding_set(...p,c,0);
      m._moore26_phase_set(...p,0);}}
    const a=gam,b=(gam+th)&255;
    if(DT===0){ burst(detA,a);burst(detB,b);T();
      const A=cred(detA,a),B=cred(detB,b);
      rec.push({g:gam,th,a,b,A:A.ok?1:-1,B:B.ok?1:-1,sA:A.stray,sB:B.stray,phB:ph(...detB)});
    } else {
      burst(detA,a);T();
      const A=cred(detA,a);
      let B={ok:false,stray:0};
      for(let t=0;t<DT;t++){
        if(t===DT-1)burst(detB,b);
        burst(detA,a);T();
        if(t===DT-1)B=cred(detB,b);
      }
      rec.push({g:gam,th,a,b,A:A.ok?1:-1,B:B.ok?1:-1,sA:A.stray,sB:B.stray,phB:ph(...detB)});
    }
  }
  console.log(`pass ${pass} done N=${rec.length} ${(Date.now()-t0)/1000|0}s`);
}
// analysis
const bins={};
for(const r of rec){(bins[r.th]=bins[r.th]||[]).push(r);}
const E={},pB={},pA={};
for(const th in bins){const v=bins[th];
  E[th]=v.reduce((s,x)=>s+x.A*x.B,0)/v.length;
  pB[th]=v.filter(r=>r.B>0).length/v.length;
  pA[th]=v.filter(r=>r.A>0).length/v.length;}
const asym=(E[-32]??0)-(E[32]??0);
const dPB=(pB[-32]??0)-(pB[32]??0);
const e=(a,b)=>{let th=(b-a);if(th>128)th-=256;if(th<-128)th+=256;return E[th];};
const S=Math.abs((e(0,32)||0)+(e(0,-32)||0)+(e(64,32)||0)-(e(64,-32)||0));
const stray=rec.reduce((s,r)=>s+r.sA+r.sB,0)/(2*rec.length);
console.log(`arm=${ARM} dt=${DT} tq=${TQ} cut=${CUT} N=${rec.length}`);
console.log(`E(theta): ${THETAS.map(t=>`${t}:${(E[t]??0).toFixed(2)}`).join(' ')}`);
console.log(`pB(theta): ${THETAS.map(t=>`${t}:${(pB[t]??0).toFixed(2)}`).join(' ')}`);
console.log(`pA(theta): ${THETAS.map(t=>`${t}:${(pA[t]??0).toFixed(2)}`).join(' ')}`);
console.log(`asym(E(-32)-E(+32))=${asym.toFixed(3)} dPB=${dPB.toFixed(3)} E(0)=${(E[0]??0).toFixed(3)} S_rot=${S.toFixed(3)} stray=${stray.toFixed(3)}`);
fs.writeFileSync(`results/bell/bellB-arm${ARM}-dt${DT}.json`,JSON.stringify({arm:ARM,dt:DT,tq:TQ,cut:CUT,N:rec.length,E,pB,pA,asym,dPB,S,stray,rec},null,1));
