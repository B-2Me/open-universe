import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const put=(x,y,z,fid,v)=>{new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid]=v;};
const get=(x,y,z,fid)=>new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid];
const dump=(x,y,z,tag)=>{const u=new Uint8Array(q.wasmMemory.buffer),b=ptr()+idx(x,y,z)*nb;
  const P=[],I=[];for(let c=0;c<26;c++){const p=u[b+OFF.packet+c],i=u[b+OFF.incip+c];
    if(p)P.push(`ch${c}:${p}@${u[b+OFF.packetNu+c]}`);if(i)I.push(`ch${c}:${i}@${u[b+OFF.incipNu+c]}`);}
  console.log(tag,'PKT[',P.join(' '),'] INCIP[',I.join(' '),']',
    'ev45',Number(q._moore26_events(45)),'ev46',Number(q._moore26_events(46)),
    'ev50',Number(q._moore26_events(50)),'ev53',Number(q._moore26_events(53)),
    'ev77',Number(q._moore26_events(77)));};

q._moore26_init(32,32,32);
q._moore26_clear();
q._moore26_mode_ledger_set(1);
q._moore26_cap_base_set(3);
q._moore26_catch_gate_set(1);
q._moore26_bound_cond_set(1);
q._moore26_mass_set(16,16,16,2048);
q._moore26_winding_set(16,16,16,6,150);q._moore26_winding_set(16,16,16,7,150);
for(const c of[8,9,10]){put(16,16,16,OFF.incip+c,4);put(16,16,16,OFF.incipNu+c,90);}
put(16,16,16,OFF.incip+6,2);put(16,16,16,OFF.incipNu+6,32);
put(15,15,16,OFF.packet+6,2);put(15,15,16,OFF.packetNu+6,32);
console.log('armed count check: poked incip total =',4*3+2,'cap=3');
dump(16,16,16,'t0   ');
q._moore26_tick();dump(16,16,16,'t1   ');
q._moore26_tick();dump(16,16,16,'t2   ');
q._moore26_tick();dump(16,16,16,'t3   ');
q._moore26_tick();dump(16,16,16,'t4   ');
