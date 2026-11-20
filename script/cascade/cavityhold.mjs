// cavityhold — can a CLOSED shell self-seal, where an OPEN shell
// bleeds? All-mass construction: walls AND interior are bare mass,
// every cell unsheltered, everything evaporates radiatively under
// qConfine (decay -> packet on a random edge channel).
//
// The emergent prediction: interior packets can't leave a closed
// shell (mass walls hard-screen ballistic flux). They deposit
// winding wherever they're caught (captured nu -> winding on the
// arrival edge). So the cavity's own radiation WINDS its interior
// and walls — self-sheltering structure — and evaporation stalls.
// The open shell leaks the same radiation through the missing face:
// less interior winding, evaporation keeps running. Shelter emerges
// from trapped flux; no loop detector, no authored exception.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const nb=q._moore26_node_size();
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const U8=()=>new Uint8Array(q.wasmMemory.buffer);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

const LO=12,HI=19,ILO=14,IHI=17;
function isWall(x,y,z){
  return (x===LO||x===HI||y===LO||y===HI||z===LO||z===HI)
        &&x>=LO&&x<=HI&&y>=LO&&y<=HI&&z>=LO&&z<=HI;
}
function isInner(x,y,z){return x>=ILO&&x<=IHI&&y>=ILO&&y<=IHI&&z>=ILO&&z<=IHI;}
function census(){
  const p=q._moore26_state_pointer(),u8=U8(),u16=U16();
  let tot=0,inM=0,inH=0,inP=0,inW=0,wallM=0,wallW=0;
  for(let z=0;z<32;z++)for(let y=0;y<32;y++)for(let x=0;x<32;x++){
    const b=p+idx(x,y,z)*nb;
    const m=u16[(b+OFF.mass)>>1];
    tot+=m;
    let w=0;for(let c=0;c<26;c++)w+=u16[(b+OFF.winding+c*2)>>1];
    if(isInner(x,y,z)){inM+=m;inH+=u16[(b+OFF.heat)>>1];inW+=w;
      for(let c=0;c<26;c++)inP+=u8[b+OFF.packet+c];}
    else if(isWall(x,y,z)){wallM+=m;wallW+=w;}
  }
  return{tot,inM,inH,inP,inW,wallM,wallW};
}
function run(tag,closed){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  q._moore26_evap_shift_set(2);q._moore26_confine_set(100);
  q._moore26_wearsplit_set(typeof SPLIT==='undefined'||SPLIT?1:0);
  for(let z=LO;z<=HI;z++)for(let y=LO;y<=HI;y++)for(let x=LO;x<=HI;x++){
    if(!isWall(x,y,z))continue;
    if(!closed&&z===HI)continue;              // open: no +z face
    q._moore26_mass_set(x,y,z,256);           // bare walls, unsheltered
  }
  for(let z=ILO;z<=IHI;z++)for(let y=ILO;y<=IHI;y++)for(let x=ILO;x<=IHI;x++)
    q._moore26_mass_set(x,y,z,128);
  const c0=census();
  const marks=[50,100,200,400,600];
  const snaps=[];
  for(let t=1;t<=600;t++){q._moore26_tick();
    if(marks.includes(t))snaps.push([t,census()]);}
  console.log(tag.padEnd(10),'tot '+String(c0.tot).padStart(6),
    '| t: inM/inH/inP/inW/wallM/wallW');
  for(const[t,s]of snaps)
    console.log('   t='+String(t).padStart(3),'tot='+String(s.tot).padStart(6),
      'inM='+String(s.inM).padStart(5),'inH='+String(s.inH).padStart(5),
      'inP='+String(s.inP).padStart(3),'inW='+String(s.inW).padStart(6),
      'wallM='+String(s.wallM).padStart(6),'wallW='+String(s.wallW).padStart(7));
}
run('closed',true);
run('open',false);
