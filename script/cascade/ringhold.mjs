// ringhold — does a CLOSED wound route hold its mass, where an OPEN
// lane drains it? Same 8 cells, same winding budget, same seed mass:
// the only difference is whether the route's last cell reaches back
// to its first. Migration follows the winding GRADIENT (dd), not
// wear presence — so each cell is seeded with directional wear:
// winding[out]=220, winding[out^1]=120 => sheltered (both>=100)
// AND dd=+100 pushing mass forward along the route.
//
// Ring (s=2 diamond, z=16, all even parity):
//   (16,16) -ch6-> (18,18) -ch8-> (20,16) -ch7-> (18,14) -ch9-> back
// Lane control: identical cells minus the closing wear — cell7's
// outgoing pair stays bare, the route dangles one step from closure.
// Metric: position of the max-mass cell along the path over time —
// circulation walks the index around; drainage pools at the end.
// Background: emission recoil churn (~1 mass/tick) runs in both arms;
// read it as controlled loss, the signal is WHERE the mass sits.
import{loadM26,nodeOff}from'../lib/m26.mjs';
const q=await loadM26();
const OFF=nodeOff(q);
const nb=q._moore26_node_size();
const idx=(x,y,z)=>(x&31)+((y&31)<<5)+((z&31)<<10);
const U16=()=>new Uint16Array(q.wasmMemory.buffer);

const CELLS=[[16,16],[17,17],[18,18],[19,17],[20,16],[19,15],[18,14],[17,15]];
const OUT =[6,6,8,8,7,7,9,9];   // outgoing hop ch per cell (ring: all; lane: last dangles)
const Z=16;
function census(track){
  const p=q._moore26_state_pointer(),u16=U16();
  let tot=0;
  for(let i=0;i<32*32*32;i++)tot+=u16[(p+i*nb+OFF.mass)>>1];
  const per=track?CELLS.map(([x,y])=>u16[(p+idx(x,y,Z)*nb+OFF.mass)>>1]):[];
  let sm=0,mx=0,mi=-1;
  per.forEach((m,i)=>{sm+=m;if(m>mx){mx=m;mi=i;}});
  return{tot,sm,per,mx,mi};
}
function run(tag,closed,confine,dist){
  q._moore26_init(32,32,32);
  q._moore26_mode_ledger_set(1);
  if(confine){q._moore26_evap_shift_set(2);q._moore26_confine_set(100);}
  CELLS.forEach(([x,y],i)=>{
    const ch=OUT[i];if(i===7&&!closed)return;   // lane: endpoint bare
    q._moore26_winding_set(x,y,Z,ch,220);
    q._moore26_winding_set(x,y,Z,ch^1,120);    // c^1 = pair partner
  });
  if(dist)CELLS.forEach(([x,y])=>q._moore26_mass_set(x,y,Z,512));
  else q._moore26_mass_set(16,16,Z,2048);
  const c0=census(true);
  const marks=[50,100,200,400,600];
  const snaps=[];
  for(let t=1;t<=600;t++){q._moore26_tick();
    if(marks.includes(t))snaps.push([t,census(true)]);}
  console.log(tag.padEnd(20),'tot '+String(c0.tot).padStart(5)
    +' | struct/maxcell/winner-idx:');
  for(const[t,s]of snaps)
    console.log('   t='+String(t).padStart(3),'tot='+String(s.tot).padStart(5),
      'struct='+String(s.sm).padStart(5),'max='+String(s.mx).padStart(5),
      '@idx='+s.mi,' per='+JSON.stringify(s.per));
}
run('ring pt confine=off',true,false,false);
run('lane pt confine=off',false,false,false);
run('ring pt confine=on',true,true,false);
run('lane pt confine=on',false,true,false);
run('ring dist confine=on',true,true,true);
run('lane dist confine=on',false,true,true);
