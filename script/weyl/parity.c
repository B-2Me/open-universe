/* parity.c — Engine v4 native parity probe (v4.0.0).
 * Companion of script/weyl/parity.mjs: replays the same op sequence
 * through the native build and prints a 64-bit FNV hash of the whole
 * post-tick state (psi + psi1 + A + desc record + rhoDamp sampled).
 * The wasm probe must print the identical `hash=`/`heat=` line —
 * any backend divergence (fixed-point rounding, uint32 sign
 * extension, link-phase wrap) shows up as a different hash.
 *
 * Build (docker):  gcc -O2 weyl.c desc_clean.c parity.c -o /tmp/parity -lm
 */
#include <stdio.h>
#include <stdint.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>
int weyl_init(int,int,int,unsigned),weyl_tick(void),weyl_setmu(double),
    weyl_psi_set(int,int,int,int,int),weyl_em_evolve(int),
    weyl_compact_u1(int),weyl_spec2(int),weyl_j_couple(int),
    weyl_qsign(int,int),weyl_decoh_clock(int),weyl_clear_psi(void),
    weyl_desc_attach(int,int,int,int),weyl_dress_gauss(void),
    weyl_desc_attach_s(int,int,int,int,int),weyl_desc_arm(int,int),
    weyl_desc_mobile(int,int),weyl_desc_pos(int,int),
    weyl_gauge_psi_s(int,int,int,int,long long);
void weyl_psi_set_s(int,int,int,int,int,int);
void weyl_ae_set(int,int,int,int,int,int64_t);
int64_t weyl_desc_tick(int,unsigned,int,int,int,int);
int64_t weyl_desc_swaps(void),weyl_desc_hops(void);
unsigned char*weyl_desc_ptr(int);
/* M11 */
int weyl_desc_split(int,int,int,int,int,int,int);
unsigned char*weyl_desc_path_ptr(int);
int32_t weyl_desc_overlap(int,int),weyl_desc_dist2(int),
         weyl_desc_vis(void),weyl_desc_port(int);
int64_t weyl_desc_merges(void);
int weyl_psi_get(int,int,int,int),weyl_psi_get_s(int,int,int,int,int);
double weyl_ae_get(int,int,int,int,int);
int64_t weyl_rhodamp_get(int,int,int,int);
double weyl_wave_heat(void);
void weyl_su2_on(int),weyl_higgs_on(int);
void weyl_W_set(int,int,int,int,int,int,int,int);
int weyl_W_get(int,int,int,int,int);
void weyl_W_set_angle(int,int,int,int,int,int64_t);
void weyl_H_set(int,int,int,int,int,int,int);
int weyl_H_get(int,int,int,int);
int weyl_su2_plaq(int,int,int,int,int);
void weyl_su2_gauge_site(int,int,int,int,int,int,int);
void weyl_ym_on(int);
void weyl_ym_couple(double,double,double);
void weyl_EW_set(int,int,int,int,int,int);
int weyl_EW_get(int,int,int,int,int);
void weyl_PiH_set(int,int,int,int,int,int,int);
int weyl_PiH_get(int,int,int,int);
/* M6 */
void weyl_lapse_on(int);
void weyl_grav_couple(double,double);
void weyl_alpha_set(int,int,int,int);
int  weyl_alpha_get(int,int,int);
/* M7 */
void weyl_strict_thermo(int);
void weyl_heat_cond(int);
void weyl_det_cfg(long long,long long,int);
void weyl_tx_shift(int);
void weyl_setwall(int,int,int,int);
void weyl_setheat(int,int,int,int);
int  weyl_det_clicks(int,int,int);
int  weyl_clk_beats(int,int,int);
long long weyl_det_latched(void);
long long weyl_det_recoil(int);
long long weyl_entropy_get(int);
/* M9 */
void weyl_beta_couple(double,double);
void weyl_beta_set(int,int,int,int,int);
int  weyl_beta_get(int,int,int,int);
/* M12 */
void weyl_schwinger(int,double);
int64_t weyl_schw_pairs(void),weyl_schw_starved(void);
/* M14 */
void weyl_annih(int,double);
int64_t weyl_annih_events(void),weyl_annih_blocked(void),
     weyl_annih_em(void);
/* M15 */
void weyl_therm_on(int);
int64_t weyl_therm_acc(void),weyl_therm_rej(void),
     weyl_waverem_get(int);
int  weyl_siteheat(int,int,int);
/* M16 */
void weyl_exch_on(int),weyl_desc_stat(int,int),
     weyl_z2_flip(int,int,int,int);
int  weyl_z2_get(int,int,int,int),weyl_desc_ex_bunch(int),
     weyl_desc_ex_anti(int),weyl_desc_z2(int);
uint64_t weyl_exch_events(void),weyl_exch_z2_flips(void);
int main(void){
  int D=16;weyl_init(D,D,D,777);weyl_setmu(0.3);
  weyl_em_evolve(1);weyl_j_couple(1);weyl_spec2(1);
  weyl_qsign(1,-1);weyl_compact_u1(1);
  for(int i=0;i<200;i++)
    weyl_psi_set(4+i%6,5+(i*7)%6,6+(i*5)%6,i%8,(i*977)%4096);
  for(int i=0;i<120;i++)
    weyl_psi_set_s(1,8+i%4,7+(i*3)%5,4+(i*11)%4,i%8,(i*613)%2048);
  for(int i=0;i<40;i++)
    weyl_ae_set(3+i%8,4+(i*5)%8,5+(i*3)%8,i&1,i%3,(int64_t)(i*1237)%65536);
  weyl_dress_gauss();
  weyl_gauge_psi_s(1,4,4,4,1234);
  weyl_desc_attach(0,8,8,8);
  /* mint a live 1-tag record into slot 0 (dc_commit_z layout):
   * flags=1, nt=1, dict[0]=1234, one term per block X/Y/Z each
   * carrying its single Pauli factor at amp DC_Q14 — weyl_desc_tick
   * then hashes real dc_kick_nbr arithmetic, not empty slots. */
  unsigned char*d=weyl_desc_ptr(0);
  memset(d,0,256);
  d[0]=1;d[1]=1;d[2]=1;d[3]=1;d[4]=1;
  d[8]=0xD2;d[9]=0x04;                       /* dict[0]=1234 u16 LE */
  d[40]=0x00;d[41]=0x40;d[42]=1;           /* t0: amp=Q14, word=X0 */
  d[46]=0x00;d[47]=0x40;d[48]=2;           /* t1: amp=Q14, word=Y0 */
  d[52]=0x00;d[53]=0x40;d[54]=3;           /* t2: amp=Q14, word=Z0 */
  weyl_decoh_clock(1);
  uint64_t h=1469598103934665603ULL;
  for(int t=0;t<40;t++){weyl_tick();
    h=(h^(uint64_t)weyl_desc_tick(0,900+t,2,3,0,8))*1099511628211ULL;}
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++){h=(h^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
      h=(h^(uint32_t)weyl_psi_get_s(1,x,y,z,u))*1099511628211ULL;}
    for(int a=0;a<3;a++)h=(h^(uint64_t)(int64_t)weyl_ae_get(x,y,z,0,a))*1099511628211ULL;}
  for(int i=0;i<32;i++)h=(h^d[i])*1099511628211ULL;
  for(int s=0;s<D*D*D;s+=13)
    h=(h^(uint64_t)weyl_rhodamp_get(0,s%D,(s/D)%D,s/(D*D)))*1099511628211ULL;
  double heat1=weyl_wave_heat();   /* leg-1 heat BEFORE leg-2 ticks */
  /* leg 2: su2+higgs — the leg-1 hash above is untouched; hash2
   * covers wave_shift_su2, wave_coin_higgs, weyl_W_set/set_angle,
   * weyl_su2_gauge_site (Q8 + continuous) and the W/H/plaq fields. */
  weyl_su2_on(1);weyl_higgs_on(1);
  for(int i=0;i<96;i++)
    weyl_W_set(2+i%7,3+(i*5)%7,4+(i*3)%7,i%3,
      (i*3571)%1048577-524288,(i*1999)%1048577-524288,
      (i*733)%1048577-524288,(i*401)%1048577-524288);
  for(int i=0;i<48;i++)
    weyl_W_set_angle(3+i%6,4+(i*7)%6,5+(i*5)%6,i%3,1+i%3,
      (int64_t)(i*2909)%65536);
  for(int i=0;i<24;i++){
    int g[4]={0,0,0,0};
    g[i%4]=((i>>2)&1)?-1048576:1048576;         /* SWS = 1<<20 */
    weyl_su2_gauge_site(2+i%6,3+(i*3)%6,4+(i*5)%6,
      g[0],g[1],g[2],g[3]);}
  for(int i=0;i<16;i++)
    weyl_su2_gauge_site(6+i%5,7+(i*3)%5,8+(i*7)%5,
      (i*977)%1048577-524288,(i*613)%1048577-524288,
      (i*331)%1048577-524288,(i*197)%1048577-524288);
  for(int i=0;i<32;i++)
    weyl_H_set(4+i%5,5+(i*7)%5,6+(i*3)%5,
      (i*911)%1048577-524288,(i*577)%1048577-524288,
      (i*271)%1048577-524288,(i*131)%1048577-524288);
  uint64_t h2=1469598103934665603ULL;
  for(int t=0;t<12;t++)weyl_tick();
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++){
      h2=(h2^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
      h2=(h2^(uint32_t)weyl_psi_get_s(1,x,y,z,u))*1099511628211ULL;}}
  for(int s=0;s<D*D*D;s+=11){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int a=0;a<3;a++){
      for(int k=0;k<4;k++)
        h2=(h2^(uint32_t)weyl_W_get(x,y,z,a,k))*1099511628211ULL;
      h2=(h2^(uint32_t)weyl_su2_plaq(x,y,z,a,0))*1099511628211ULL;}
    for(int k=0;k<4;k++)
      h2=(h2^(uint32_t)weyl_H_get(x,y,z,k))*1099511628211ULL;}
  double heat2=weyl_wave_heat();   /* leg-2 heat BEFORE leg-3 ticks */
  /* leg 3: ym+higgs dynamics — seals ym_substep, qexp_pi, the
   * staples, the k-coupled D_aH force and the EW/PiH gauge
   * adjoints (gauge_site with YM_ON live). */
  weyl_ym_on(1);weyl_ym_couple(0.3,0.2,0.8);
  for(int i=0;i<64;i++)
    weyl_EW_set(2+i%7,3+(i*5)%7,4+(i*3)%7,i%3,i%3,
      (i*449)%801-400);
  for(int i=0;i<64;i++)
    weyl_PiH_set(3+i%6,4+(i*7)%6,5+(i*5)%6,
      (i*383)%801-400,(i*257)%801-400,
      (i*191)%801-400,(i*113)%801-400);
  for(int i=0;i<12;i++){
    int g[4]={0,0,0,0};
    g[i%4]=((i>>2)&1)?-1048576:1048576;
    weyl_su2_gauge_site(5+i%5,6+(i*3)%5,7+(i*4)%5,
      g[0],g[1],g[2],g[3]);}
  uint64_t h3=1469598103934665603ULL;
  for(int t=0;t<10;t++)weyl_tick();
  for(int s=0;s<D*D*D;s+=11){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int a=0;a<3;a++){
      for(int k=0;k<3;k++)
        h3=(h3^(uint32_t)weyl_EW_get(x,y,z,a,k))*1099511628211ULL;
      for(int k=0;k<4;k++)
        h3=(h3^(uint32_t)weyl_W_get(x,y,z,a,k))*1099511628211ULL;
      h3=(h3^(uint32_t)weyl_su2_plaq(x,y,z,a,0))*1099511628211ULL;}
    for(int k=0;k<4;k++){
      h3=(h3^(uint32_t)weyl_H_get(x,y,z,k))*1099511628211ULL;
      h3=(h3^(uint32_t)weyl_PiH_get(x,y,z,k))*1099511628211ULL;}}
  double heat3=weyl_wave_heat();  /* leg-3 heat BEFORE leg-4 ticks */
  /* leg 4: clock/lapse gravity — lapse_on with a nonuniform alpha
   * well + grav_couple (self-sourced relaxation) on the live
   * su2+em+ym state: seals the C_perp sandwich, alpha-Maxwell,
   * coin LUT, lt_accum alpha scaling and grav_substep. */
  /* v5.2: rho_e is energy density (mu-weighted) — G/0.3 preserves
   * the leg's calibrated well depth under the new source law. */
  weyl_lapse_on(1);weyl_grav_couple(10666.7,0.3);
  for(int x=0;x<D;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++){
    double dx=x-8,dy=y-8,dz=z-8,r2=dx*dx+dy*dy+dz*dz;
    weyl_alpha_set(x,y,z,
      (int)lrint((1.0-0.35*exp(-r2/18.0))*1048576.0));}
  /* M8: no p dial — the bilateral handshake already pays
   * alpha_src*alpha_dst/SWS on every link; leg 4 seals the
   * neighbor-consent refresh path on the painted well. */
  uint64_t h4=1469598103934665603ULL;
  for(int t=0;t<10;t++)weyl_tick();
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++){
      h4=(h4^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
      h4=(h4^(uint32_t)weyl_psi_get_s(1,x,y,z,u))*1099511628211ULL;}
    for(int a=0;a<3;a++)
      h4=(h4^(uint64_t)(int64_t)weyl_ae_get(x,y,z,1,a))*1099511628211ULL;
    h4=(h4^(uint32_t)weyl_alpha_get(x,y,z))*1099511628211ULL;}
  double heat4=weyl_wave_heat();  /* leg-4 heat BEFORE leg-5 ticks */
  /* leg 5: M7 measurement engine — strict local funding, Jacobi
   * heat conduction, embedded click detectors, beat counters and
   * the Dirac clock transmitter on the live accumulated state:
   * seals det_phase, clk_phase, heat_cond_phase and the strict
   * mx_substep J-funding gate. */
  weyl_strict_thermo(1);weyl_heat_cond(4);
  weyl_det_cfg(40,4,3);weyl_tx_shift(27);
  for(int i=0;i<24;i++){
    int x=2+(i*5)%12,y=2+(i*7)%12,z=2+(i*3)%12;
    weyl_setwall(x,y,z,(i%3)+1);         /* 0x01/0x02/0x04 mix  */
    weyl_setheat(x,y,z,2000+i*97);}
  weyl_setwall(8,8,8,0x0A);              /* TX_DIRAC|CLK_DIRAC  */
  weyl_setheat(8,8,8,40000);
  uint64_t h5=1469598103934665603ULL;
  for(int t=0;t<16;t++)weyl_tick();
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++)
      h5=(h5^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
    h5=(h5^(uint32_t)weyl_det_clicks(x,y,z))*1099511628211ULL;
    h5=(h5^(uint32_t)weyl_clk_beats(x,y,z))*1099511628211ULL;}
  h5=(h5^(uint64_t)weyl_det_latched())*1099511628211ULL;
  for(int a=0;a<3;a++)
    h5=(h5^(uint64_t)weyl_det_recoil(a))*1099511628211ULL;
  h5=(h5^(uint64_t)weyl_entropy_get(5))*1099511628211ULL;
  double heat5=weyl_wave_heat();  /* leg-5 heat BEFORE leg-6 ticks */
  /* leg 6: M9 gravitomagnetic sector — beta_couple sources the
   * stored link bias from the accumulated momentum flux plus an
   * authored swirl; seals beta_substep, T0A accumulation, the
   * ADM shift fold in mx_substep and wave_advect_beta.
   * strict_thermo off + G_beta=12800: sources commit through the
   * >2047.99*SWS coupling regime (wasm32 long-overflow class). */
  weyl_strict_thermo(0);
  weyl_beta_couple(12800.0,0.3);
  for(int i=0;i<40;i++){
    int b=((i%7)-3)*32768;   /* +-3*SWS/32 spiral, all 3 axes */
    weyl_beta_set(3+(i*3)%11,3+(i*5)%11,3+(i*7)%11,i%3,b);}
  uint64_t h6=1469598103934665603ULL;
  for(int t=0;t<10;t++)weyl_tick();
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++)
      h6=(h6^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
    for(int a=0;a<3;a++){
      h6=(h6^(uint32_t)weyl_beta_get(x,y,z,a))*1099511628211ULL;
      h6=(h6^(uint64_t)(int64_t)weyl_ae_get(x,y,z,1,a))
          *1099511628211ULL;}}
  double heat6=weyl_wave_heat();  /* leg-6 heat BEFORE leg-7 ticks */
  /* leg 7: M10 flux-guided carriers — desc_mobile rides the T0a
   * rail (per-species T0A_S), REM sub-hop accumulator, armed
   * collision swap, internal warm-bath aging.  Seals
   * desc_hop_phase — invisible to legs 1-6 when DESC_MOBILE==0. */
  weyl_desc_mobile(1,10);
  weyl_desc_attach_s(0,0,8,8,8);
  weyl_desc_attach_s(1,1,16,8,8);
  weyl_desc_arm(0,1);weyl_desc_arm(1,1);
  for(int t=0;t<10;t++)weyl_tick();
  uint64_t h7=1469598103934665603ULL;
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++)
      h7=(h7^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;}
  h7=(h7^(uint64_t)weyl_desc_swaps())*1099511628211ULL;
  h7=(h7^(uint64_t)weyl_desc_hops())*1099511628211ULL;
  for(int i=0;i<16;i++)for(int a=0;a<3;a++)
    h7=(h7^(uint32_t)(int32_t)weyl_desc_pos(i,a))*1099511628211ULL;
  double heat7=weyl_wave_heat();  /* leg-7 heat BEFORE leg-8 ticks */
  /* leg 8: M11 branch-tag interferometry — desc_split mints
   * sibling path records on both species rails, painted A_x ring
   * drives WDC_PHASE accrual, a WALL_WP site exercises the
   * non-absorbing funded path-kick, and the first-contact merge
   * scan + vis/port/telemetry readouts are hashed.  Inert on
   * legs 1-7 (WDC_SIB all -1 before this point). */
  weyl_setwall(4,8,8,0x10);weyl_setheat(4,8,8,30000);
  for(int x=0;x<D;x++)weyl_ae_set(x,8,8,0,0,777);
  weyl_desc_split(0,1,0,1,8,8,8);
  for(int t=0;t<24;t++)weyl_tick();
  uint64_t h8=1469598103934665603ULL;
  for(int i=0;i<16;i++)for(int a=0;a<3;a++)
    h8=(h8^(uint32_t)(int32_t)weyl_desc_pos(i,a))*1099511628211ULL;
  h8=(h8^(uint64_t)weyl_desc_merges())*1099511628211ULL;
  h8=(h8^(uint64_t)(int64_t)weyl_desc_overlap(0,1))*1099511628211ULL;
  h8=(h8^(uint64_t)(int64_t)weyl_desc_dist2(1))*1099511628211ULL;
  h8=(h8^(uint64_t)(int64_t)weyl_desc_vis())*1099511628211ULL;
  h8=(h8^(uint64_t)(int64_t)weyl_desc_port(0))*1099511628211ULL;
  h8=(h8^(uint64_t)(int64_t)weyl_desc_port(1))*1099511628211ULL;
  for(int i=0;i<16;i++){
    unsigned char*p=weyl_desc_path_ptr(i);
    for(int b=0;b<8;b++)h8=(h8^p[b])*1099511628211ULL;}
  double heat8=weyl_wave_heat();  /* leg-8 heat BEFORE leg-9 ticks */
  /* leg 9: M12 Schwinger vacuum breakdown — supercritical E_x slab
   * over the accumulated state, strict funding on: seals the
   * EXP_LUT tunneling rate, schw_hash32(s,a,TICK) event select,
   * the C-conjugate pair injection (odd-QSHIFT=27 4-component
   * pattern here — the certs run the even branch), the E
   * decrement and the waveRem excess refund.  Inert on legs 1-8
   * (SCHW_ON==0 until now). */
  weyl_strict_thermo(1);
  weyl_schwinger(1,0.25);
  for(int x=2;x<10;x++)for(int y=0;y<D;y++)for(int z=0;z<D;z++)
    weyl_ae_set(x,y,z,1,0,40000000);
  for(int t=0;t<8;t++)weyl_tick();
  uint64_t h9=1469598103934665603ULL;
  h9=(h9^(uint64_t)weyl_schw_pairs())*1099511628211ULL;
  h9=(h9^(uint64_t)weyl_schw_starved())*1099511628211ULL;
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++){
      h9=(h9^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
      h9=(h9^(uint32_t)weyl_psi_get_s(1,x,y,z,u))*1099511628211ULL;}
    for(int a=0;a<3;a++)
      h9=(h9^(uint64_t)(int64_t)weyl_ae_get(x,y,z,1,a))*1099511628211ULL;}
  double heat9=weyl_wave_heat();  /* leg-9 heat BEFORE leg-10 ticks */
  /* leg 10: M14 funded pair annihilation — the Schwinger-boiled
   * +-q plasma re-annihilates into transverse E loops: seals
   * annih_hash32 select, the matched-charge pairwise cancellation
   * + contractive sqrt rescale, the h_em3-telescoped eloop
   * solvency search, the rhoDamp residual and the waveRem refund.
   * Inert on legs 1-9 (ANNIH_ON==0 until now). */
  weyl_schwinger(0,0);
  weyl_annih(1,0.5);
  for(int t=0;t<8;t++)weyl_tick();
  uint64_t h10=1469598103934665603ULL;
  h10=(h10^(uint64_t)weyl_annih_events())*1099511628211ULL;
  h10=(h10^(uint64_t)weyl_annih_blocked())*1099511628211ULL;
  h10=(h10^(uint64_t)weyl_annih_em())*1099511628211ULL;
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int u=0;u<8;u++){
      h10=(h10^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;
      h10=(h10^(uint32_t)weyl_psi_get_s(1,x,y,z,u))*1099511628211ULL;}
    for(int a=0;a<3;a++)
      h10=(h10^(uint64_t)(int64_t)weyl_ae_get(x,y,z,1,a))*1099511628211ULL;}
  double heat10=weyl_wave_heat();  /* leg-10 heat BEFORE leg-11 */
  /* leg 11: M15 microcanonical thermal bath — the accumulated
   * heat/waveRem banks fund sign-symmetric transverse E loops:
   * seals therm_phase's pure-hash proposal (schw_hash32 tags
   * 7/8), the signed-purse Metropolis accept (purse = heat*W_QUANT
   * + waveRem), the apply_eloop trial/commit/undo path, the
   * zero-slosh mx_substep booking branch, and the node_live
   * waveRem gate.  Inert on legs 1-10 (THERM_ON==0 until now). */
  weyl_annih(0,0);
  weyl_therm_on(1);
  for(int i=0;i<64;i++)
    weyl_setheat(2+i%12,3+(i*5)%11,4+(i*7)%10,2000+i*37);
  for(int t=0;t<8;t++)weyl_tick();
  uint64_t h11=1469598103934665603ULL;
  h11=(h11^(uint64_t)weyl_therm_acc())*1099511628211ULL;
  h11=(h11^(uint64_t)weyl_therm_rej())*1099511628211ULL;
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    for(int a=0;a<3;a++)
      h11=(h11^(uint64_t)(int64_t)weyl_ae_get(x,y,z,1,a))
           *1099511628211ULL;
    h11=(h11^(uint32_t)weyl_siteheat(x,y,z))*1099511628211ULL;
    h11=(h11^(uint64_t)weyl_waverem_get(s))*1099511628211ULL;}
  double heat11=weyl_wave_heat(); /* leg-11 heat BEFORE leg-12 */
  /* leg 12: M16 Z2 link parity + two-body exchange — fermionic
   * pair on the accumulated state, one painted vison link on the
   * -x arm, 12 ticks through first contact: seals the Z2L
   * accrual/commit ordering, the slot-order-independent local
   * commutator, the WDC_PATH clean-amp readout, and the published
   * EX_* registers.  Inert on legs 1-11 (EXCH_ON==0 until now). */
  weyl_therm_on(0);
  weyl_lapse_on(0);  /* freeze the leg-4 alpha well + leg-6 beta
      spiral so the carriers ride their packet rails only */
  weyl_clear_psi();  /* drain 150 ticks of residual wave so the
      fresh packets are the only T0A source on the lattice */
  weyl_exch_on(1);
  /* uniform spec0 plane wave (kx=pi/2 torus eigenmode, integer
   * amplitudes only) drives the carriers through the Z2L hop-
   * parity accrual every tick; the painted vison link sits on
   * carrier 0's forward path so the accrual ingests an authored
   * bit as well.  On this accumulated state the pair's wander is
   * deterministic but does not necessarily coincide — the leg
   * seals the Z2L plane, per-hop accrual, pair scan and the EX_*
   * registers; the collision commutator itself is exercised by
   * the W37a-e certs natively on both backends' identical ops. */
  for(int s=0;s<D*D*D;s++){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    int re=30000*((x&3)==0)-30000*((x&3)==2);
    int im=30000*((x&3)==1)-30000*((x&3)==3);
    for(int u=0;u<8;u+=2){
      weyl_psi_set_s(0,x,y,z,u,re);weyl_psi_set_s(0,x,y,z,u+1,im);}}
  weyl_desc_attach_s(0,0,6,8,8);
  weyl_desc_attach_s(1,1,9,8,8);
  weyl_desc_stat(0,-1);weyl_desc_stat(1,-1);
  weyl_z2_flip(8,8,8,0);          /* vison on carrier 0's +x path */
  for(int t=0;t<12;t++)weyl_tick();
  uint64_t h12=1469598103934665603ULL;
  for(int s=0;s<D*D*D;s+=7){
    int x=s%D,y=(s/D)%D,z=s/(D*D);
    int8_t b=0;
    for(int a=0;a<3;a++)b|=(int8_t)(weyl_z2_get(x,y,z,a)<<a);
    h12=(h12^(uint8_t)b)*1099511628211ULL;
    for(int u=0;u<8;u++)
      h12=(h12^(uint32_t)weyl_psi_get(x,y,z,u))*1099511628211ULL;}
  for(int i=0;i<16;i++){
    h12=(h12^(uint32_t)(int32_t)weyl_desc_ex_bunch(i))*1099511628211ULL;
    h12=(h12^(uint32_t)(int32_t)weyl_desc_ex_anti(i))*1099511628211ULL;
    h12=(h12^(uint32_t)(int32_t)weyl_desc_z2(i))*1099511628211ULL;}
  h12=(h12^weyl_exch_events())*1099511628211ULL;
  h12=(h12^weyl_exch_z2_flips())*1099511628211ULL;
  if(getenv("PDBG"))
    fprintf(stderr,"LEG12 p0=(%d,%d,%d) p1=(%d,%d,%d) ev=%llu zf=%llu hops=%llu\n",
      weyl_desc_pos(0,0),weyl_desc_pos(0,1),weyl_desc_pos(0,2),
      weyl_desc_pos(1,0),weyl_desc_pos(1,1),weyl_desc_pos(1,2),
      (unsigned long long)weyl_exch_events(),
      (unsigned long long)weyl_exch_z2_flips(),
      (unsigned long long)weyl_desc_hops());
  printf("hash=%llu heat=%.0f\nhash2=%llu heat2=%.0f\n"
         "hash3=%llu heat3=%.0f\nhash4=%llu heat4=%.0f\n"
         "hash5=%llu heat5=%.0f\nhash6=%llu heat6=%.0f\n"
         "hash7=%llu heat7=%.0f\nhash8=%llu heat8=%.0f\n"
         "hash9=%llu heat9=%.0f\nhash10=%llu heat10=%.0f\n"
         "hash11=%llu heat11=%.0f\nhash12=%llu heat12=%.0f\n",
    (unsigned long long)h,heat1,
    (unsigned long long)h2,heat2,
    (unsigned long long)h3,heat3,
    (unsigned long long)h4,heat4,
    (unsigned long long)h5,heat5,
    (unsigned long long)h6,heat6,
    (unsigned long long)h7,heat7,
    (unsigned long long)h8,heat8,
    (unsigned long long)h9,heat9,
    (unsigned long long)h10,heat10,
    (unsigned long long)h11,heat11,
    (unsigned long long)h12,weyl_wave_heat());
  return 0;}
