// condcurve — boundary conditioning on a structured cell.
// Lump boundary cell B: held mode ch6@nu60 + capacity filled on
// other channels (armed>=cap). Three probes:
//   nu=60 on ch6  -> primed (mode opens the door) -> merges
//   nu=90 on ch6  -> channel mismatch -> declined
//   nu=60 on ch12 -> no mode there -> capacity decline
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const put=(x,y,z,fid,v)=>{new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid]=v;};
const get=(x,y,z,fid)=>new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid];
const VEC=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],
  [1,1,0],[-1,-1,0],[1,-1,0],[-1,1,0],[1,0,1],[-1,0,-1],[1,0,-1],[-1,0,1],
  [0,1,1],[0,-1,-1],[0,1,-1],[0,-1,1],[1,1,1],[-1,-1,-1],[1,1,-1],[-1,-1,1],
  [1,-1,1],[-1,1,-1],[-1,-1,-1],[-1,1,1]];
const B=[16,16,16];

function run(bc){
  q._moore26_clear();
  q._moore26_mode_ledger_set(1);
  q._moore26_cap_base_set(3);
  q._moore26_catch_gate_set(1);
  q._moore26_bound_cond_set(bc?1:0);
  // structure so modes stand (off-shell nu -> no confirm this window)
  q._moore26_mass_set(...B,2048);
  q._moore26_winding_set(...B,6,150);q._moore26_winding_set(...B,7,150);
  // fills on 8,9,10,12 (nu=90) -> armed = 4*4+2 = 18 >= cap
  for(const c of[8,9,10,12]){put(...B,OFF.incip+c,4);put(...B,OFF.incipNu+c,90);}
  // held mode on ch6 at nu=60
  put(...B,OFF.incip+6,2);put(...B,OFF.incipNu+6,60);
  q._moore26_tick();   // settle fills
  const r={};
  for(const[c,nu]of[[6,60],[6,90],[12,60]]){
    const ux=B[0]-VEC[c][0],uy=B[1]-VEC[c][1],uz=B[2]-VEC[c][2];
    q._moore26_heat_set(ux,uy,uz,1);
    const before=get(...B,OFF.incip+c);
    put(ux,uy,uz,OFF.packet+c,1);put(ux,uy,uz,OFF.packetNu+c,nu);
    q._moore26_tick();q._moore26_tick();
    r[`ch${c}@nu${nu}`]=`${before}->${get(...B,OFF.incip+c)}`;
    // restock the fills the ticks may have consumed
    for(const oc of[8,9,10,12]){put(...B,OFF.incip+oc,4);put(...B,OFF.incipNu+oc,90);}
  }
  return r;
}
q._moore26_init(32,32,32);
console.log('boundcond OFF:',JSON.stringify(run(0)));
console.log('boundcond ON :',JSON.stringify(run(1)));
q._moore26_bound_cond_set(0);
