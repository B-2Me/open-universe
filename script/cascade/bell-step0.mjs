// bell-step0.mjs — zero-change census for the Bell protocol (Gemini spec).
// 0A: endpoint phase correlation + marginal + drift over N fractures
// 0B: poke test — does a phase write at one endpoint propagate along
//     the DRAINED conduit to the far endpoint? (qPhaseSync 1 vs 0)
// 0C: endpoint -> even-detector bleed profile (detector placement)
import {loadM26,initM26} from '../lib/m26.mjs';
const m = await loadM26();
initM26(m,32,32,32);
const S=32;
const vec=[1,1,0], CH=6, LEN=15;
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const mAt=(x,y,z)=>m._moore26_mass_get(x,y,z);
const inb=(x,y,z)=>x>=2&&x<S-2&&y>=2&&y<S-2&&z>=2&&z<S-2;

// deterministic JS PRNG for translations (outside rand_site family)
let rs=0x9e3779b9; const rnd=()=>{rs^=rs<<13;rs^=rs>>>17;rs^=rs<<5;return (rs>>>0)/4294967296;};

function fracture(head){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<LEN;s++){
    const p=[head[0]+s,head[1]+s,head[2]];
    m._moore26_winding_set(p[0],p[1],p[2],CH,255);
    m._moore26_winding_set(p[0],p[1],p[2],CH+1,255);
    cells.push(p);
  }
  m._moore26_tick();
  const ends=[];
  for(let s=-2;s<=LEN+2;s++){
    const p=[head[0]+s,head[1]+s,head[2]];
    if(!inb(...p))continue;
    if(mAt(...p)>0) ends.push(p);
  }
  return {cells,ends};
}
const tick=n=>{for(let i=0;i<n;i++)m._moore26_tick();};

// ---------- 0A ----------
console.log('=== 0A endpoint phase census (N=40) ===');
const rows=[];
for(let i=0;i<40;i++){
  // odd-sum head via even-parity translation of a fixed odd seed
  const hx=8+2*Math.floor(rnd()*6), hy=7+2*Math.floor(rnd()*6), hz=16+2*Math.floor(rnd()*4)-2;
  const {ends}=fracture([hx,hy,hz]);
  if(ends.length!==2){rows.push(null);continue;}
  const r={pA:ph(...ends[0]),pB:ph(...ends[1]),series:[[ph(...ends[0]),ph(...ends[1])]]};
  tick(5);  r.series.push([ph(...ends[0]),ph(...ends[1])]);
  tick(15); r.series.push([ph(...ends[0]),ph(...ends[1])]);
  tick(30); r.series.push([ph(...ends[0]),ph(...ends[1])]);
  r.ends=ends; rows.push(r);
}
const ok=rows.filter(Boolean);
const dph=ok.map(r=>{let d=(r.pA-r.pB)&255; if(d>128)d-=256; return d;});
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const sharp=Math.hypot(mean(dph.map(d=>Math.cos(d*Math.PI/128))),mean(dph.map(d=>Math.sin(d*Math.PI/128))));
console.log(`n=${ok.length} | dPhi mod256: mean=${mean(dph).toFixed(1)} min=${Math.min(...dph)} max=${Math.max(...dph)} | circ-sharpness=${sharp.toFixed(3)}`);
// marginal uniformity of phi_A &255: chi2-ish on 8 bins
const bins=new Array(8).fill(0); ok.forEach(r=>bins[(r.pA&255)>>5]++);
console.log(`phiA marginal (8 bins of &255): [${bins}]`);
// drift: |phi(t)-phi(frac)| per checkpoint
for(let k=0;k<4;k++){
  const drift=ok.map(r=>{let d=(r.series[k][0]-r.series[0][0]+256)&511;if(d>255)d-=511;return Math.abs(d);});
  console.log(`drift +${[0,5,20,50][k]}t: mean |d|=${mean(drift).toFixed(1)} (9-bit)`);
}
// ---------- 0B ----------
console.log('=== 0B poke test on drained conduit ===');
for(const sync of [1,0]){
  const {cells,ends}=fracture([8,7,16]);
  if(ends.length!==2){console.log('no pair');continue;}
  m._moore26_phase_sync_set(sync);
  const a=ends[0], b=ends[1];
  const bPre=ph(...b);
  m._moore26_phase_set(a[0],a[1],a[2],(ph(...a)+128)&511);
  const aPost=ph(...a);
  let first=-1; const prof=[];
  for(let t=1;t<=30;t++){
    m._moore26_tick();
    const bNow=ph(...b);
    if(first<0&&bNow!==bPre)first=t;
    if(t<=5||t%5===0){
      const path=cells.slice(0,15).map(p=>ph(...p));
      prof.push(`t${t}: A=${ph(...a)} B=${bNow} mid=${path[7]}`);
    }
  }
  console.log(`sync=${sync}: A ${aPost&255}-> poke | B pre=${bPre} first-change=${first<0?'never':first+'t'}`);
  prof.forEach(s=>console.log('   '+s));
}
// ---------- 0C ----------
console.log('=== 0C endpoint -> even-neighbor bleed ===');
{
  const {cells,ends}=fracture([8,7,16]);
  tick(5);
  const dirs=[[0,-1,0],[0,0,1],[0,0,-1],[-1,0,0],[1,-1,0],[0,-1,1]];
  for(const e of ends){
    console.log(`endpoint ${e} phase=${ph(...e)}`);
    for(const d of dirs){
      let line=[];
      for(let h=1;h<=3;h++){
        const p=[e[0]+d[0]*h,e[1]+d[1]*h,e[2]+d[2]*h];
        if(!inb(...p))continue;
        const ev=((p[0]+p[1]+p[2])&1)===0;
        line.push(`h${h}${ev?'e':'o'}:${ph(...p)}`);
      }
      if(line.length)console.log('   '+line.join(' '));
    }
  }
}
