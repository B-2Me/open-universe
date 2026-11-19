// sat flag: the neighbor-visible overflow semaphore.
//   1) cap-hit writes the flag: incip TTL expiry radiates into a
//      channel that already absorbed ~223 arrivals -> room<emit -> sat++
//   2) decay ~1/16/tick
//   3) lens excludes a saturated deep-well target: mass-sourced well
//      at a forward neighbor; control bends the packet onto that
//      channel, saturated run goes straight
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const ptr=()=>q._moore26_state_pointer();
const nb=q._moore26_node_size();
const put=(x,y,z,fid,v)=>{new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid]=v;};
const get=(x,y,z,fid)=>new Uint8Array(q.wasmMemory.buffer)[ptr()+idx(x,y,z)*nb+fid];
const busy=(x,y,z)=>{let h=[];for(let c=0;c<26;c++)if(get(x,y,z,OFF.packet+c))h.push(`c${c}=${get(x,y,z,OFF.packet+c)}`);return h.join(' ')||'none';};

// -- 1) cap-hit writes the flag: a FULL reservoir (heat=65535) fed
//      by a beam — transit decay pushes heat over the clamp -> sat++.
q._moore26_init(32,32,32);
q._moore26_heat_set(16,16,16,65535);
q._moore26_heat_set(15,15,16,1);
// mass neighbors -> high localDensity -> guaranteed transit decay
q._moore26_mass_set(17,16,16,4000);q._moore26_mass_set(16,17,16,4000);
q._moore26_mass_set(16,16,17,4000);q._moore26_mass_set(15,16,16,4000);
for(let t=0;t<8;t++){
  put(15,15,16,OFF.packet+6,200);put(15,15,16,OFF.packetNu+6,64);
  q._moore26_tick();
  console.log(`  t${t}: heat=${q._moore26_heat_get(idx(16,16,16))}`
    +` sat=${get(16,16,16,OFF.sat)} pkt=${get(16,16,16,OFF.packet+6)}`);
}
// timeout: stop the feed + drop the reservoir -> flag clears
q._moore26_heat_set(16,16,16,100);
put(16,16,16,OFF.sat,10);
for(let t=0;t<200;t++)q._moore26_tick();
console.log('timeout: sat ->',get(16,16,16,OFF.sat),'(expect 0)');

// -- 2) decay ~1/16/tick
q._moore26_clear();q._moore26_mode_ledger_set(0);q._moore26_incip_ttl_set(6);
q._moore26_heat_set(16,16,16,1);
put(16,16,16,OFF.sat,64);
for(let t=0;t<16;t++)q._moore26_tick();
console.log('decay: sat 64 ->',get(16,16,16,OFF.sat),'(expect ~28)');

// -- 3) lens exclusion: mass-sourced well on a forward cone neighbor
// Packet rides ch6 (dir +1,+1,0): lands at (11,17,16), lens scans
// its forward neighbors. Mass at (12,17,17) = +1,0,+1 (forward edge).
// Control: bend onto the (1,0,1) channel. Saturated: stays on ch6.
for(const sat of[0,50]){
  q._moore26_clear();q._moore26_lens_set(255);
  q._moore26_mass_set(12,17,17,400);    // persistent well source
  for(let t=0;t<40;t++)q._moore26_tick();   // grow the cone
  q._moore26_heat_set(10,16,16,1);      // wake source chunk
  put(10,16,16,OFF.packet+6,1);
  put(10,16,16,OFF.packetNu+6,32);
  put(12,17,17,OFF.sat,sat);
  const w16=new Uint16Array(q.wasmMemory.buffer);
  const wAt=(x,y,z)=>w16[(ptr()+idx(x,y,z)*nb+OFF.well)/2];
  q._moore26_tick();
  console.log(`lens sat=${sat}: well@deep=${wAt(12,17,17)} sat@deep=${get(12,17,17,OFF.sat)}`
    +` landed@(11,17,16): ${busy(11,17,16)}`);
}
q._moore26_lens_set(0);
