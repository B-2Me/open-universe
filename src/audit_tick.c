#include <stdio.h>
#include <stdint.h>
extern void moore26_init(int,int,int);
extern void moore26_tick(void);
extern uint64_t moore26_ledger_get(void);
extern int64_t moore26_audit(int);
extern void moore26_audit_reset(void);
extern void moore26_heat_set(int,int,int,uint16_t);
#define D(n) extern void moore26_##n##_set(int)
D(energy_mass);D(frame_gate);D(mode_ledger);D(rung_shift);D(catch_recoil);
D(reflect);D(incip_ttl);D(vac_flight);D(evap_shift);D(res_emit);D(vac_rate);
D(vac_spec);D(openbox);D(wrap);D(rest_decay);D(embath);D(wave_press);D(vac_wave);
D(vac_pol);D(wave_guide);D(maxwell);D(momentum);D(bond_share);D(vol_route);
D(recoil_law);D(skeleton_shift);D(absorb);D(batheq);D(heat_flow);D(mutfric);
D(sat);
int main(void){
  moore26_init(32,32,32);
  moore26_energy_mass_set(1);moore26_frame_gate_set(1);moore26_mode_ledger_set(1);
  moore26_rung_shift_set(1);moore26_catch_recoil_set(1);moore26_reflect_set(255);
  moore26_incip_ttl_set(200);moore26_vac_flight_set(1);moore26_evap_shift_set(0);
  moore26_res_emit_set(1);moore26_vac_rate_set(64);moore26_vac_spec_set(0);
  moore26_openbox_set(0);moore26_wrap_set(0);moore26_rest_decay_set(0);
  moore26_embath_set(0);moore26_wave_press_set(0);moore26_vac_wave_set(0);
  moore26_vac_pol_set(0);moore26_wave_guide_set(0);moore26_maxwell_set(0);
  moore26_momentum_set(0);moore26_bond_share_set(0);moore26_vol_route_set(0);
  moore26_recoil_law_set(4);moore26_skeleton_shift_set(3);moore26_absorb_set(0);
  moore26_batheq_set(2);moore26_heat_flow_set(6);moore26_mutfric_set(0);
  moore26_sat_set(128);
  for(int z=0;z<32;z++)for(int y=0;y<32;y++)for(int x=0;x<32;x++)
    moore26_heat_set(x,y,z,4096);
  uint64_t L=moore26_ledger_get();
  for(int t=0;t<200;t++){
    moore26_audit_reset();
    moore26_tick();
    uint64_t L2=moore26_ledger_get();
    int64_t dL=(int64_t)L2-(int64_t)L;
    if(dL){printf("t=%d dL=%lld:",t,(long long)dL);
      for(int p=0;p<32;p++){int64_t a=moore26_audit(p);if(a)printf(" ph%d=%lld",p,(long long)a);}
      printf("\n");}
    L=L2;
  }
  return 0;
}
