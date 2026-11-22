import{loadM26,nodeOff}from'../lib/m26.mjs';
const run=async(vol)=>{
  const q=await loadM26();
  const W=64,D=64;
  q._moore26_init(W,W,D);
  q._moore26_mode_ledger_set(1);q._moore26_confine_set(128);
  q._moore26_confinevol_set(vol);
  q._moore26_catch_gate_set(16);q._moore26_incip_ttl_set(249);
  q._moore26_evap_shift_set(1);q._moore26_grav_rad_set(0);q._moore26_vac_rate_set(0);
  q._moore26_mass_set(16,32,32,1500);
  q._moore26_winding_set(32,32,32,6,300);q._moore26_winding_set(32,32,32,7,300);
  q._moore26_mass_set(32,32,32,1500);
  for(let c=6;c<18;c++)q._moore26_winding_set(48,32,32,c,300);
  q._moore26_mass_set(48,32,32,1500);
  const armOf=si=>{const x=si%W,y=((si/W)|0)%W,z=(si/(W*W))|0;
    for(const[a,cx]of[['A',16],['B',32],['C',48]])
      if(Math.abs(x-cx)<=2&&Math.abs(y-32)<=2&&Math.abs(z-32)<=2)return a;
    return '?'};
  const tax={A:0,B:0,C:0,'?':0};let pos=q._moore26_journal_pos();
  const drain=()=>{const end=q._moore26_journal_pos();
    while(pos!==end){
      if(q._moore26_journal_kind(pos)===60)tax[armOf(q._moore26_journal_src(pos))]++;
      pos=(pos+1)&4095;}};
  console.log(`vol=${vol}: radiative-evap (kind60) events per arm`);
  for(let t=0;t<=600;t++){
    drain();
    if(t%200===0)console.log(`  t${t}: A=${tax.A} B=${tax.B} C=${tax.C} ?=${tax['?']} | mass A${q._moore26_mass_get(16,32,32)} B${q._moore26_mass_get(32,32,32)} C${q._moore26_mass_get(48,32,32)}`);
    q._moore26_tick();
  }
};
await run(0);await run(1);
