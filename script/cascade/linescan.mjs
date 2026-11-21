import{loadM26}from'file:///C:/src/github.com/nater0000/open-universe/script/lib/m26.mjs';
const q=await loadM26();
q._moore26_init(32,32,32);
console.log('w_pair  geo_gap(nu)  E@1.4MeV  E@49MeV  nearest nature scale');
for(const w of[64,100,134,200,300,400,600,800]){
  q._moore26_init(32,32,32);
  q._moore26_winding_set(16,16,16,6,w);q._moore26_winding_set(16,16,16,7,w);
  q._moore26_mass_set(16,16,16,2000);
  const g=q._moore26_geo_gap?q._moore26_geo_gap(16,16,16):'n/a';
  console.log(`${w}   ${g}   ${(g*1.4).toFixed(0)}MeV   ${(g*0.049).toFixed(2)}GeV`);
}
