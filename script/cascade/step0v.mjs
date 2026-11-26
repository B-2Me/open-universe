import {loadM26,initM26,nodeOff} from '../lib/m26.mjs';
const m=await loadM26(); initM26(m,32,32,32);
const S=32, OFF=nodeOff(m), NSZ=m._moore26_node_size();
const si=(x,y,z)=>((z*S+y)*S+x);
m._moore26_clear(); m._moore26_breakkick_set(4);
const cells=[];
for(let s=0;s<22;s++){const p=[6+s,6+s,16];m._moore26_winding_set(...p,6,255);m._moore26_winding_set(...p,7,255);cells.push(p);}
m._moore26_tick();
const det=cells[1];
// dump every field via raw reads
const ptr=()=>m._moore26_state_pointer();
const U8=o=>new Uint8Array(m.wasmMemory.buffer)[o];
const I8=o=>new Int8Array(m.wasmMemory.buffer)[o];
const U16=o=>new Uint16Array(m.wasmMemory.buffer)[o>>1];
const U32=o=>new Uint32Array(m.wasmMemory.buffer)[o>>2];
const I16=o=>new Int16Array(m.wasmMemory.buffer)[o>>1];
const F={winding:['u16',26],packet:['u8',26],packetNu:['u8',26],incip:['u8',26],incipNu:['u8',26],
  massFlight:['u16',26],chargeFlight:['i8',26],mass:['u16',1],charge:['i16',1],heat:['u16',1],
  phase:['u16',1],bondPar:['i8',1],bondTick:['u32',1],sat:['u8',1],txnWork:['u8',1],
  well:['u16',1],momentum:['i8',13],scarPar:['i8',26],strainBank:['u8',26],ack:['u8',26]};
function dump(tag){
  const base=ptr()+si(...det)*NSZ; const h=m.wasmMemory.buffer;
  let out=[tag];
  for(const [k,[t,n]] of Object.entries(F)){
    try{
      const off=OFF[k];
      if(t==='u8'){const a=new Uint8Array(h);const vs=[...Array(n)].map((_,i)=>a[base+off+i]);if(vs.some(v=>v))out.push(`${k}=${vs}`);}
      else if(t==='i8'){const a=new Int8Array(h);const vs=[...Array(n)].map((_,i)=>a[base+off+i]);if(vs.some(v=>v))out.push(`${k}=${vs}`);}
      else if(t==='u16'){const a=new Uint16Array(h);const vs=[...Array(n)].map((_,i)=>a[(base+off+i*2)>>1]);if(vs.some(v=>v))out.push(`${k}=${vs}`);}
      else if(t==='i16'){const a=new Int16Array(h);const vs=[...Array(n)].map((_,i)=>a[(base+off+i*2)>>1]);if(vs.some(v=>v))out.push(`${k}=${vs}`);}
      else if(t==='u32'){const a=new Uint32Array(h);const vs=[...Array(n)].map((_,i)=>a[(base+off+i*4)>>2]);if(vs.some(v=>v))out.push(`${k}=${vs}`);}
    }catch(e){out.push(`${k}=ERR`);}
  }
  console.log(out.join(' | '));
}
dump('t0(frac)');
for(let t=1;t<=5;t++){m._moore26_tick();dump('t'+t);}
