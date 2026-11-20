// wellpush — the last door: does committed mass read the field?
// Two lumps at rest on the {1,1,0} diagonal, eikonal well on.
// qWellPush converts local slope -> structure momentum per tick.
// Measure separation drift + each lump's centroid vs OFF control.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const nb=q._moore26_node_size();
const U16=()=>new Uint16Array(q.wasmMemory.buffer);
const CELLS=[[0,0],[2,0],[0,2],[2,2]];

function lump(cx,cy){
  for(const[dx,dy]of CELLS){
    q._moore26_mass_set(cx+dx,cy+dy,16,2048);
    for(const[c,w]of[[6,150],[7,200],[8,120],[9,120]])
      q._moore26_winding_set(cx+dx,cy+dy,16,c,w);
  }
}
function cbox(x0,x1){
  const p=q._moore26_state_pointer(),u16=U16();
  let m=0,cs=0;
  for(let z=14;z<18;z++)for(let y=x0-2;y<x1+3;y++)for(let x=x0-2;x<x1+3;x++){
    if(x<0||x>31||y<0||y>31)continue;
    const mm=u16[(p+idx(x,y,z)*nb+OFF.mass)>>1];
    m+=mm;cs+=mm*(x+y);
  }
  return m?cs/m:0;
}
function run(tag,push){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  q._moore26_wellmode_set(1,512);
  if(push)q._moore26_wellpush_set(push);
  q._moore26_momentum_set(255);
  lump(12,12);lump(22,22);           // separation ~20 in x+y
  const A=cbox(9,17),B=cbox(19,29);
  const track=[],aT=[],bT=[];
  for(let t=0;t<500;t++){
    q._moore26_tick();
    if(t%125===124){track.push(((cbox(19,29)-cbox(9,17))-(B-A)).toFixed(2));
      aT.push((cbox(9,17)-A).toFixed(2));bT.push((cbox(19,29)-B).toFixed(2));}
  }
  console.log(tag,'push='+push,' dSep:',track.join(' , '));
  console.log('     dA(+diag):',aT.join(' , '),'  dB(+diag):',bT.join(' , '));
}
run('off ',0);
run('wp20',20);
run('wp16',16);
run('wp13',13);
