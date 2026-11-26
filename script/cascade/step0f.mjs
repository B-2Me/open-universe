import {loadM26,initM26} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const ph=(x,y,z)=>m._moore26_phase_get(x,y,z)&511;
const inb=(x,y,z)=>x>=2&&x<30&&y>=2&&y<30&&z>=2&&z<30;
function frac(){
  m._moore26_clear(); m._moore26_breakkick_set(4);
  const cells=[];
  for(let s=0;s<15;s++){
    const p=[8+s,8+s,16];
    m._moore26_winding_set(...p,6,255); m._moore26_winding_set(...p,7,255);
    cells.push(p);
  }
  m._moore26_tick();
  const e=[];
  for(let s=-2;s<=17;s++){const p=[8+s,8+s,16];if(inb(...p)&&m._moore26_mass_get(...p)>0)e.push(p);}
  return {cells,e};
}
// probes: 6 even edge-neighbors of A, aimed in via their channel
const probes=[[7,9,16,8],[9,7,16,6],[7,8,15,10],[9,8,17,11],[8,7,15,14],[8,9,17,15]];
function run(torque,probe,N){
  const dA=[],dB=[],arms=[];
  for(let i=0;i<N;i++){
    const {cells,e}=frac();
    m._moore26_phase_gate_set(64); m._moore26_phase_sync_set(1);
    if(m._moore26_offer_torque_set)m._moore26_offer_torque_set(torque);
    for(let t=0;t<3;t++)m._moore26_tick(); // settle into valley
    const a=e[0],b=e[1];
    const phiA0=ph(...a),phiB0=ph(...b);
    let armed=0;
    if(probe){
      const nu=((phiA0&255)+60)&255;
      probes.forEach(([x,y,z,c])=>{m._moore26_packet_set(x,y,z,c,1);m._moore26_packet_nu_set(x,y,z,c,nu);});
      m._moore26_tick();
      arms.push(probes.reduce((s,[x,y,z,c])=>s+(m._moore26_incipient_get(...a,c)>0?1:0),0));
    } else m._moore26_tick();
    for(let t=0;t<4;t++)m._moore26_tick();
    let d1=(ph(...a)-phiA0+256)&511;if(d1>255)d1-=511;
    let d2=(ph(...b)-phiB0+256)&511;if(d2>255)d2-=511;
    dA.push(d1);dB.push(d2);
  }
  const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
  const sd=a=>Math.sqrt(mean(a.map(v=>v*v))-mean(a)**2);
  console.log(`torque=${torque} probe=${probe}: dA mean=${mean(dA).toFixed(1)} sd=${sd(dA).toFixed(1)} | dB mean=${mean(dB).toFixed(1)} sd=${sd(dB).toFixed(1)}`+(probe?` | armed/6=${mean(arms).toFixed(2)}`:''));
}
run(0,false,20); run(0,true,20); run(4,false,20); run(4,true,20);
