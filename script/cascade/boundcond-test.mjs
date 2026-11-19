// boundcond — boundary conditioning: a standing mode is an open
// door for its own frequency.
// Cell filled to capacity (armed>=cap). Arrival on ch6:
//   matching nu  -> primed, merges into the mode (incip grows)
//   mismatched nu -> declined (deflect/thermalize)
//   boundcond OFF -> even matching nu declines
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const put=(x,y,z,fid,v)=>{new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid]=v;};
const get=(x,y,z,fid)=>new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid];

function setup(boundCond,arrivalNu){
  q._moore26_clear();
  q._moore26_mode_ledger_set(1);
  q._moore26_cap_base_set(3);
  q._moore26_catch_gate_set(1);   // deterministic catch (rand%1=0 < lvl)
  q._moore26_bound_cond_set(boundCond?1:0);
  q._moore26_heat_set(16,16,16,1);q._moore26_heat_set(15,15,16,1);
  // structure so modes can stand: mass + committed winding give the
  // cell a real line (nu=32,90 are off-shell vs it -> offers persist)
  q._moore26_mass_set(16,16,16,2048);
  q._moore26_winding_set(16,16,16,6,150);q._moore26_winding_set(16,16,16,7,150);
  // fill the cell past capacity with modes on OTHER channels (nu=90)
  for(const c of[8,9,10]){put(16,16,16,OFF.incip+c,4);put(16,16,16,OFF.incipNu+c,90);}
  // the held mode on ch6 at nu=32
  put(16,16,16,OFF.incip+6,2);put(16,16,16,OFF.incipNu+6,32);
  // arrival on ch6
  put(15,15,16,OFF.packet+6,2);put(15,15,16,OFF.packetNu+6,arrivalNu);
  q._moore26_tick();
  q._moore26_tick();   // arming reads the landed packet next tick
  return{incip:get(16,16,16,OFF.incip+6),
         pkt:get(16,16,16,OFF.packet+6),
         heat:q._moore26_heat_get(idx(16,16,16))};
}

q._moore26_init(32,32,32);
console.log('off,nu=32 :',JSON.stringify(setup(0,32)),'(expect incip=2 — declined)');
console.log('on ,nu=32 :',JSON.stringify(setup(1,32)),'(expect incip>2 — primed merge)');
console.log('on ,nu=48 :',JSON.stringify(setup(1,48)),'(expect incip=2 — not primed)');
q._moore26_bound_cond_set(0);
