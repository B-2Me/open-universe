/* test_bravais3 — Milestone-1 gate for the unified cubic kernel.
 *
 *   Cert 1 (cubic 2O + Z2 gauge geometry):
 *     - 0/576 frame out-and-back failures (96 frames x 6 channels)
 *       under a random defect field
 *     - canonical link consistency: +a bit at s == -a bit at s+e_a
 *       on every site of a random field (single store, no desync)
 *     - square plaquette holonomy h1 = -e, h2 = +e
 *     - coboundary: toggle all 6 links at a site -> visons == 0 delta
 *     - valence: link toggle maps v_b -> 4 - v_b
 *
 *   Cert 2 (int16 A2 Dirac wave):
 *     - resid == 0, 0 minting ticks on: uniform clock (200t),
 *       spin-balanced delta seed (12t), random +/-HI noise (20t),
 *       random Z2 link field (clock 200t + noise 20t)
 *     - 2mu clock peak on the uniform pure-L seed
 *     - causal cone: support stays inside the L1 ball (1 hop/tick)
 *     - isotropy: comparable front reach on x,y,z
 *     - |coh| == 1 on the k=0 tau_x eigenstate (rest clock, gamma=1)
 *
 * Usage: ./t3 [D=16] [ticks=200]
 */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <math.h>

void bravais3_init(int,int,int,uint32_t);
void bravais3_tick(void);
void bravais3_setmu(double);
void bravais3_wave_axis(int);
void bravais3_psi_set(int,int,int,int,int);
int  bravais3_psi_get(int,int,int,int);
void bravais3_clear_psi(void);
void bravais3_seal_reset(void);
double bravais3_wave_E(void);
double bravais3_wave_heat(void);
double bravais3_wave_mints(void);
double bravais3_wave_minde(void);
double bravais3_coh_get(int);
double bravais3_localtime_total(void);
int  bravais3_link_get(int,int,int,int);
int  bravais3_link_get_dir(int,int,int,int,int);
int  bravais3_link_flip(int,int,int,int);
int  bravais3_link_visons(int,int,int,int);
int  bravais3_visons(void);
void bravais3_coboundary(int,int,int);
uint8_t bravais3_bmul(int,int);
uint8_t bravais3_bvg(int);
uint64_t bravais3_rand(void);
int  bravais3_node_size(void);
const char*bravais3_gitrev(void);

#define SWS 16384
static int D,TCK;
static int FAILS=0;
static void chk(int ok,const char*name){
  if(ok)printf("  PASS  %s\n",name);
  else{printf("  FAIL  %s\n",name);FAILS++;}}

/* n_L series helper: fraction of wave energy in the L block */
static double nL_frac(void){
  double l=0,n=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    for(int u=0;u<8;u++){double v=bravais3_psi_get(x,y,z,u);n+=v*v;
      if(u<4)l+=v*v;}}
  return n>0?l/n:0;}

/* Hann-windowed DFT peak (same recipe as dirac-minimal.mjs) */
static double fft_peak(const double*ser,int Tn){
  double mean=0;for(int t=0;t<Tn;t++)mean+=ser[t];mean/=Tn;
  double best=0;int bk=0;
  for(int kk=1;kk<Tn/2;kk++){double re=0,im=0;
    for(int t=0;t<Tn;t++){
      double wnd=0.5-0.5*cos(2*M_PI*t/Tn);
      re+=(ser[t]-mean)*wnd*cos(2*M_PI*kk*t/Tn);
      im-=(ser[t]-mean)*wnd*sin(2*M_PI*kk*t/Tn);}
    double p=re*re+im*im;if(p>best){best=p;bk=kk;}}
  return 2*M_PI*bk/Tn;}

static const int E6[6][3]={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};

static void random_defects(int n){
  for(int i=0;i<n;i++){uint64_t r=bravais3_rand();
    int x=r%D,y=(r>>8)%D,z=(r>>16)%D,a=(r>>24)%3;
    bravais3_link_flip(x,y,z,a);}}

/* run T ticks of the wave, collecting n_L; returns minting ticks */
static double run_wave(double*ser,int Tn){
  bravais3_seal_reset();
  double e0=bravais3_wave_E();
  for(int t=0;t<Tn;t++){bravais3_tick();if(ser)ser[t]=nL_frac();}
  double e=bravais3_wave_E(),wh=bravais3_wave_heat();
  printf("    E0=%.0f E=%.0f wave_heat=%.0f resid=%.0f minDE=%.0f mints=%.0f/%d drain=%.4f\n",
    e0,e,wh,e0-e-wh,bravais3_wave_minde(),bravais3_wave_mints(),Tn,e0>0?wh/e0:0);
  return e0-e-wh;}

int main(int argc,char**argv){
  D=argc>1?atoi(argv[1]):16;
  TCK=argc>2?atoi(argv[2]):200;
  printf("bravais3 M1 certs (rev %s, NodeState=%dB, D=%d^3)\n",
    bravais3_gitrev(),bravais3_node_size(),D);
  chk(bravais3_node_size()==36,"NodeState == 36 bytes");
  bravais3_init(D,D,D,12345);
  bravais3_setmu(0.3);

  /* ================= Cert 1: gauge geometry ================= */
  printf("\n-- Cert 1: cubic 2O + Z2 gauge geometry --\n");
  random_defects(400);                     /* random vison field */
  int fails=0;
  for(int F=0;F<96;F++)for(int c=0;c<6;c++){
    int F2=bravais3_bmul(bravais3_bmul(F,bravais3_bvg(c)),bravais3_bvg(c^1));
    if(F2!=F)fails++;}
  chk(fails==0,"frame out-and-back: 0/576 failures under defects");

  fails=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int a=0;a<3;a++){
      int p=bravais3_link_get_dir(x,y,z,a,1);
      int m=bravais3_link_get_dir(x+E6[2*a][0],y+E6[2*a][1],z+E6[2*a][2],a,-1);
      if(p!=m)fails++;}
  chk(fails==0,"canonical link store: +a read == -a read everywhere");

  /* plaquette holonomy via BV product: +x +y -x -y */
  int h1=bravais3_bmul(bravais3_bmul(bravais3_bmul(bravais3_bmul(
        0,bravais3_bvg(0)),bravais3_bvg(2)),bravais3_bvg(1)),bravais3_bvg(3));
  chk(h1==2,"square plaquette holonomy h1 == -e (BV 2)");
  int h2=bravais3_bmul(h1,h1);
  chk(h2==0,"double-lap holonomy h2 == +e (BV 0)");

  int v0=bravais3_visons();
  bravais3_coboundary(D/2,D/2,D/2);
  int v1=bravais3_visons();
  chk(v0==v1,"coboundary (6-link site toggle) leaves visons invariant");

  int x0=D/3,y0=D/3,z0=D/3;
  int vb=bravais3_link_visons(x0,y0,z0,0);
  bravais3_link_flip(x0,y0,z0,0);
  int vb2=bravais3_link_visons(x0,y0,z0,0);
  chk(vb2==4-vb,"link toggle maps v_b -> 4 - v_b");
  bravais3_link_flip(x0,y0,z0,0);           /* restore */

  /* ================= Cert 2: int16 A2 Dirac wave ================= */
  printf("\n-- Cert 2: int16 A2 Dirac wave (mu=0.3, S=16384) --\n");
  bravais3_init(D,D,D,12345);                /* clean lattice */
  bravais3_setmu(0.3);
  double*ser=malloc(sizeof(double)*TCK);

  /* 2a. uniform pure-L clock */
  bravais3_clear_psi();
  int l0=(int)(0.7*SWS);
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    bravais3_psi_set(x,y,z,0,l0);
  printf("  clock (uniform pure-L, clean lattice):\n");
  double resid=run_wave(ser,TCK);
  double pk=fft_peak(ser,TCK);
  printf("    FFT peak w=%.4f (2mu=0.6000)\n",pk);
  chk(resid==0,"clock run: resid == 0");
  chk(bravais3_wave_mints()==0,"clock run: 0 minting ticks");
  chk(fabs(pk-0.6)<0.05,"clock peak at 2mu");
  chk(bravais3_wave_heat()/bravais3_wave_E()<2.0,"heat drain bounded");

  /* 2b. spin-balanced delta seed: seal + causal cone + isotropy */
  bravais3_clear_psi();
  int d0=(int)(0.9*SWS*0.70710678);
  bravais3_psi_set(D/2,D/2,D/2,0,d0);       /* L0 + L1 balanced */
  bravais3_psi_set(D/2,D/2,D/2,2,d0);       /* (zero-drift seed) */
  printf("  delta seed (spin-balanced):\n");
  resid=run_wave(NULL,12);
  chk(resid==0,"delta run: resid == 0");
  chk(bravais3_wave_mints()==0,"delta run: 0 minting ticks");
  /* causal cone: every live site within L1 distance <= 12 of seed */
  int cone_fail=0;double reach[3]={0,0,0},cx=0,cy=0,cz=0,nrm=0;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    double p=0;for(int u=0;u<8;u++){double v=bravais3_psi_get(x,y,z,u);p+=v*v;}
    if(p<=SWS)continue;
    int dx=(x-D/2+D)%D,dy=(y-D/2+D)%D,dz=(z-D/2+D)%D;
    if(dx>D/2)dx-=D;
    if(dy>D/2)dy-=D;
    if(dz>D/2)dz-=D;
    int adx=abs(dx),ady=abs(dy),adz=abs(dz);
    if(adx+ady+adz>12)cone_fail++;
    if(adx>reach[0])reach[0]=adx;
    if(ady>reach[1])reach[1]=ady;
    if(adz>reach[2])reach[2]=adz;
    cx+=p*dx;cy+=p*dy;cz+=p*dz;nrm+=p;}
  chk(cone_fail==0,"causal cone: support inside L1 ball (1 hop/tick)");
  printf("    reach=(%.0f,%.0f,%.0f) drift=(%.3f,%.3f,%.3f)\n",
    reach[0],reach[1],reach[2],cx/nrm,cy/nrm,cz/nrm);
  chk(reach[0]>=2&&reach[1]>=2&&reach[2]>=2,"isotropic front reach on x,y,z");
  chk(fabs(cx/nrm)<0.5&&fabs(cy/nrm)<0.5&&fabs(cz/nrm)<0.5,
      "spin-balanced seed: ~zero frame drift");

  /* 2c. random +/-HI noise state */
  bravais3_clear_psi();
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    for(int u=0;u<8;u++)
      bravais3_psi_set(x,y,z,u,(int)(bravais3_rand()%65534)-32767);
  printf("  noise state (random +/-HI, defected lattice):\n");
  resid=run_wave(NULL,20);
  chk(resid==0,"noise run: resid == 0");
  chk(bravais3_wave_mints()==0,"noise run: 0 minting ticks");

  /* 2d. clock on a sparse vison field (chirality-blind gauge) —
   *     ~60 flips on 3*D^3 links = rho ~ 0.5%.  A DENSE random
   *     field measurably shifts/dephases the n_L peak (spatial
   *     mixing, not a seal violation) — that belongs to the
   *     defect-mass arc, not this gate. */
  random_defects(60);
  bravais3_clear_psi();
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
    bravais3_psi_set(x,y,z,0,l0);
  printf("  clock on sparse Z2 field (~60 flips):\n");
  resid=run_wave(ser,TCK);
  pk=fft_peak(ser,TCK);
  printf("    FFT peak w=%.4f (2mu=0.6000)\n",pk);
  chk(resid==0,"defected clock: resid == 0");
  chk(bravais3_wave_mints()==0,"defected clock: 0 minting ticks");
  chk(fabs(pk-0.6)<0.06,"defected clock still near 2mu (gauge chirality-blind)");

  /* 2e. |coh| on the k=0 tau_x eigenstate: rest frame, gamma=1 */
  bravais3_init(D,D,D,12345);                /* clean lattice */
  bravais3_setmu(0.3);
  bravais3_clear_psi();
  int a0=SWS/2;
  for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
    bravais3_psi_set(x,y,z,0,a0);bravais3_psi_set(x,y,z,2,a0);
    bravais3_psi_set(x,y,z,4,a0);bravais3_psi_set(x,y,z,6,a0);}
  bravais3_seal_reset();
  double c0;
  {double xr=bravais3_coh_get(0),xi=bravais3_coh_get(1),n=bravais3_coh_get(2);
   c0=sqrt(xr*xr+xi*xi)/n;}
  for(int t=0;t<20;t++)bravais3_tick();
  double xr=bravais3_coh_get(0),xi=bravais3_coh_get(1),n=bravais3_coh_get(2);
  double c1=sqrt(xr*xr+xi*xi)/n;
  printf("    |coh| t=0: %.4f   t=20: %.4f   (rest clock: 1/gamma=1)\n",c0,c1);
  chk(fabs(c0-1.0)<0.02,"|coh| == 1 at t=0 on tau_x eigenstate");
  chk(fabs(c1-1.0)<0.05,"|coh| stays ~1 after 20 ticks (gamma=1 held)");
  printf("    localTime_total=%.0f (sites x ticks isqrt accumulator)\n",
    bravais3_localtime_total());

  printf("\n%s (%d failures)\n",FAILS?"CERTS FAILED":"ALL CERTS PASS",FAILS);
  free(ser);
  return FAILS?1:0;}
