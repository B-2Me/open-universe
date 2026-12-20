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
int weyl_init(int,int,int,unsigned),weyl_tick(void),weyl_setmu(double),
    weyl_psi_set(int,int,int,int,int),weyl_ae_set(int,int,int,int,int,int),
    weyl_em_evolve(int),weyl_compact_u1(int),weyl_spec2(int),
    weyl_j_couple(int),weyl_qsign(int,int),weyl_decoh_clock(int),
    weyl_desc_attach(int,int,int,int),weyl_dress_gauss(void),
    weyl_gauge_psi_s(int,int,int,int,long long);
int64_t weyl_desc_tick(int,unsigned,int,int,int,int);
unsigned char*weyl_desc_ptr(int);
int weyl_psi_get(int,int,int,int),weyl_psi_get_s(int,int,int,int,int);
double weyl_ae_get(int,int,int,int,int);
int64_t weyl_rhodamp_get(int,int,int,int);
double weyl_wave_heat(void);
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
  /* mint a fixed descriptor byte pattern into slot 0 */
  unsigned char*d=weyl_desc_ptr(0);
  d[0]=1;d[2]=2;d[4]=100;d[6]=0;d[7]=80;
  memset(d+8,0,24);
  d[8+0]=3;d[8+1]=0;d[8+2]=0x64;d[8+3]=0;d[8+4]=0;d[8+5]=0;d[8+6]=0x20;d[8+7]=0;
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
    h=(h^(uint64_t)weyl_rhodamp_get(s%D,(s/D)%D,s/(D*D),0))*1099511628211ULL;
  printf("hash=%llu heat=%.0f\n",(unsigned long long)h,weyl_wave_heat());
  return 0;}
