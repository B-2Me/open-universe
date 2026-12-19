/* test_bravais3 — Milestone-2 gate for the unified cubic kernel.
 *
 *   Cert 1  cubic 2O + Z2 gauge geometry (M1 + PE-parity out-and-back)
 *   Cert 2  int16 A2 Dirac wave (M1 + k>0 eigenpacket |coh| = 1/gamma)
 *   Cert 3  sealed 6-column thermo ledger (mass<->heat, ke->heat stall)
 *   Cert 4  thermodynamic demon: finite bath pumps then fails open;
 *           isothermal control does zero work
 *   Cert 5  live Bell corridor: decay pair on opposing +x/-x rails,
 *           S_fix=2.8284; wall stall books dheat and dephases
 *   Cert 6  contact exchange mint: head-on spin-0, raw exchange,
 *           perpendicular x/y crossing, dF=-e separable control,
 *           imaginary-frame sqrt-SWAP unitarity (|psi|==1)
 *   Cert 7  heralded entanglement swap: 4 BSM outcomes, S_max=2.8284,
 *           herald-blind S_uncond<=0.25, separable control, stall
 *   Cert 8  dynamic Z2 backreaction: 0/576 live out-and-back under
 *           defects, coboundary, ke->ring write + trailing heal,
 *           200-tick sealed audit
 *   Cert 9  coherent C^8 record: y/x/y link chain, joint fringe,
 *           +1 x-hop pi inversion, singlet-vs-product E^2,
 *           bystander decoherence kill
 *   Cert 10 unified bridge: walker writes a Z2 ring into
 *           NodeState.defect; the int16 wave reads the pi-flux as
 *           an exact spinor sign flip; heal restores; BOTH ledgers
 *           sealed (resid_thermo==0 AND resid_wave==0, 0 mints).
 *           10b: gauge-invariant 4-tick plaquette loop probe —
 *           the two return paths to the seed enclose the vison
 *           plaquette, flipping |psi|^2 observably, not just phase.
 *
 * Usage: ./t3 [D=16] [ticks=200]
 */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>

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
/* M2 walker/demon/bondTab surface */
void bravais3_wall(int,int);
void bravais3_setwall(int,int,int,int);
void bravais3_cut(int,int,int,int);
int  bravais3_seed_walker(int,int,int,int);
void bravais3_heat_range(int,int,int);
void bravais3_setheat(int,int,int,int);
int  bravais3_siteheat(int,int,int);
void bravais3_exch_mode(int);
void bravais3_swap_mode(int);
int  bravais3_last_bsm(void);
int  bravais3_bsm_get(int);
int  bravais3_bond_get(int,int);
int  bravais3_bond_product(int,int);
void bravais3_wset(int,int,int);
int  bravais3_walker_get(int,int);
int  bravais3_decay(int,int,int,int);
int32_t bravais3_convert(int,int,int,int32_t);
void bravais3_setmass(int,int,int,int);
int32_t bravais3_sitemass(int,int,int);
double bravais3_Eab(int,int,int);
double bravais3_chsh(int,const int*);
double bravais3_chsh4(int,int,int,int);
void bravais3_ledger(int64_t*);
int  bravais3_census(int,int,int);
void bravais3_stats(int64_t*);
double bravais3_stat_get(int);
int  bravais3_nwk(void);
void bravais3_gauge_mode(int,int);
/* descriptor sector (desc_clean synthesis) */
void bravais3_desc_mode(int);
void bravais3_desc_decoh(int);
int  bravais3_desc_mint(int,int);
int  bravais3_desc_pair(int);
int  bravais3_desc_get(int,int);
double bravais3_desc_norm2(int);
int  bravais3_desc_contract(int,int);
int  bravais3_desc_corr(int,int,int);
int  bravais3_desc_eab(int,int,int,int);
int  bravais3_desc_ry2(int,int);
double bravais3_desc_ev87(void);
int  bravais3_desc_last_bsm(void);
int  bravais3_desc_bsm(int);
double bravais3_desc_kick(int,int,int,int);
int  bravais3_desc_kicks(int);
void bravais3_gauge_mu(int);
void bravais3_couple_mode(int,int);
void bravais3_couple_atten(int);
void bravais3_couple_emit(int);
double bravais3_couple_get(int);
void bravais3_link_rotate(int,double,double);
double bravais3_bond_psi(int,int);
typedef struct{uint8_t x,y,z,F;int8_t prevC,dir;int16_t mass;int32_t ke;
                  uint32_t acc;int32_t next,bond;}Walker;
const Walker*bravais3_walkers(void);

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

/* ---- M2 helpers (ported from test_bravais.c, parity filters dropped:
   every cubic site is active) ---- */
static int64_t ledger_total(void){
  int64_t l[6];bravais3_ledger(l);
  return l[0]*8+l[1]+l[2]+l[3]+l[4]+l[5];}

/* M3 combined invariant, in wave units: 1 thermo quantum = 2^20 */
static int64_t total_E(void){
  return ledger_total()*1048576LL
       +(int64_t)bravais3_wave_E()
       +(int64_t)bravais3_wave_heat();}
/* park a walker: inertial dir=0, acc cleared; residual ke is booked
   into site heat (engine stall booking) so resid_total stays sealed */
static void park_w(int w){
  int x=bravais3_walker_get(w,0),y=bravais3_walker_get(w,1),
      z=bravais3_walker_get(w,2),ke=bravais3_walker_get(w,8);
  if(ke>0)bravais3_setheat(x,y,z,bravais3_siteheat(x,y,z)+ke);
  bravais3_wset(w,5,0);bravais3_wset(w,8,0);bravais3_wset(w,9,0);}

/* CHSH argmax over the 13-axis alphabet */
static double chsh_max(int bi){
  double best=0;
  for(int a0=0;a0<13;a0++)for(int a1=0;a1<13;a1++)
  for(int b0=0;b0<13;b0++)for(int b1=0;b1<13;b1++){
    double s=fabs(bravais3_Eab(bi,a0,b0)+bravais3_Eab(bi,a0,b1)
                 +bravais3_Eab(bi,a1,b0)-bravais3_Eab(bi,a1,b1));
    if(s>best)best=s;}
  return best;}

/* r-th element of the site ensemble: [4..12]^3, z in {4,8,12} */
#define NSITE_ENS 243
static void site_of(int r,int*x,int*y,int*z){
  *x=*y=*z=4;int idx=0;
  for(int xx=4;xx<=12;xx++)for(int yy=4;yy<=12;yy++)
    for(int zz=4;zz<=12;zz+=4)
      {if(idx==r%NSITE_ENS){*x=xx;*y=yy;*z=zz;return;}idx++;}}

/* slot-A one-point <sigma_n tensor I> on psi=[re,im]x4 */
static double onepointA(int bi,const double n[3]){
  double p[8];for(int i=0;i<8;i++)p[i]=bravais3_bond_psi(bi,i);
  double sx=2*(p[0]*p[4]+p[1]*p[5]+p[2]*p[6]+p[3]*p[7]);
  double sy=2*(p[0]*p[5]-p[1]*p[4]+p[2]*p[7]-p[3]*p[6]);
  double sz=(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]+p[3]*p[3])
           -(p[4]*p[4]+p[5]*p[5]+p[6]*p[6]+p[7]*p[7]);
  return n[0]*sx+n[1]*sy+n[2]*sz;}

static void seed_range_u(int n,int x0,int x1){
  int placed=0,tries=0;
  while(placed<n&&tries++<10000){
    int x=x0+rand()%(x1-x0+1),y=rand()%D,z=rand()%D;
    int F=2*(rand()%48)+1;                       /* odd parity = u */
    if(bravais3_seed_walker(x,y,z,F)>=0)placed++;}}
static void seed_outside_u(int n){
  int placed=0,tries=0;
  while(placed<n&&tries++<10000){
    int x=rand()%D,y=rand()%D,z=rand()%D;
    if(x>=5&&x<=11)continue;
    int F=2*(rand()%48)+1;
    if(bravais3_seed_walker(x,y,z,F)>=0)placed++;}}

/* cert-10b gauge-invariant probe: two deltas at (4,5,5) and
   (4,7,5), forced x then y shifts — exactly two paths reach
   (5,6,5): (4,5,5)->+x->(5,5,5)->+y crosses the defected {4,5}
   x-link (sign -1), (4,7,5)->+x->(5,7,5)->-y is clean.  The two
   paths deposit into quadrature-orthogonal pieces of each spinor
   component, so total |psi|^2 is conserved; the pi-flux instead
   rotates the interference into the imaginary channel.  Returns
   via *re/*im:  rePow = sum_u Re(psi_u)^2, imPow = sum_u
   Im(psi_u)^2 at (5,6,5) — each is Z2-gauge-invariant (a site
   gauge flip psi->-psi preserves both). */
static double plaq_probe(double*re,double*im){
  bravais3_clear_psi();
  bravais3_psi_set(4,5,5,0,SWS);
  bravais3_psi_set(4,7,5,0,SWS);
  bravais3_wave_axis(0);bravais3_tick();
  bravais3_wave_axis(1);bravais3_tick();
  double r=0,m=0;
  for(int u=0;u<4;u++){double vr=bravais3_psi_get(5,6,5,2*u);
                       double vi=bravais3_psi_get(5,6,5,2*u+1);
                       r+=vr*vr;m+=vi*vi;}
  *re=r;*im=m;return r+m;}

int main(int argc,char**argv){
  srand(12345);
  D=argc>1?atoi(argv[1]):16;
  TCK=argc>2?atoi(argv[2]):200;
  printf("bravais3 M2 certs (rev %s, NodeState=%dB, D=%d^3)\n",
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

  /* defect crossing inserts PE both ways: F*g_c*PE*g_{c^1}*PE == F */
  fails=0;
  for(int F=0;F<96;F++)for(int c=0;c<6;c++){
    int F2=bravais3_bmul(bravais3_bmul(bravais3_bmul(bravais3_bmul(
        F,bravais3_bvg(c)),1),bravais3_bvg(c^1)),1);
    if(F2!=F)fails++;}
  chk(fails==0,"PE-parity out-and-back: 0/576 (defected link both ways)");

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

  /* 2f. moving k>0 eigenpacket: |coh| = 1/gamma < 1.
   *     Eigenstate of U = S_x*M^3 at k=2pi/D (degenerate eigenspace;
   *     embedded vector has |coh|=0.9569, <tau_z>=0.2906, and the
   *     Bloch identity |coh|^2 + tz^2 == 1 holds on the R~L family). */
  bravais3_init(D,D,D,12345);
  bravais3_setmu(0.3);
  bravais3_clear_psi();
  /* Eigenpacket of the REAL cycle operator: the tick applies the
     mass coin EVERY tick and the x-shift only on axis 0, so at
     k=(kx,0,0) the 3-tick monodromy is U_cyc = M^2 . S_x(k) . M.
     If u is the S_x.M^3 eigenvector, the U_cyc eigenstate is
     v = M^2 u — seeding u directly superposes the +-omega
     eigenstates and BEATS over the cycle (that was the old 0.59
     "decay").  With v, |coh| is cycle-periodic: 0.8947 at t%3==0
     and 0.9569 (the discrete 1/gamma) at t%3==1, stable to ~1e-3
     of int16 truncation drift. */
  {static const double EV[8]={0.433025,-0.417329, 0.433215,-0.417061,
                              0.224954,-0.296248, 0.224731,-0.296378};
   double k2p=2*M_PI/D;
   for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++){
     double th=k2p*x;
     for(int u=0;u<4;u++){
       double re=EV[2*u]*cos(th)-EV[2*u+1]*sin(th);
       double im=EV[2*u]*sin(th)+EV[2*u+1]*cos(th);
       bravais3_psi_set(x,y,z,2*u,(int)lrint(SWS*re));
       bravais3_psi_set(x,y,z,2*u+1,(int)lrint(SWS*im));}}}
  bravais3_seal_reset();
  double ck0,ck1;
  {double xr=bravais3_coh_get(0),xi=bravais3_coh_get(1),
           n=bravais3_coh_get(2),tz=bravais3_coh_get(3);
   ck0=sqrt(xr*xr+xi*xi)/n;double tzv=tz/n;
   printf("    k=2pi/D eigenpacket (v=M^2u): |coh|=%.4f tz=%.4f q=%.4f\n",
     ck0,tzv,ck0*ck0+tzv*tzv);
   chk(ck0<0.99&&ck0>0.85,"k>0 eigenpacket: |coh| < 1 (time dilated)");
   chk(fabs(ck0*ck0+tzv*tzv-1.0)<0.05,
       "|coh|^2 + <tau_z>^2 == 1 (proper-time identity)");}
  bravais3_tick();
  {double xr=bravais3_coh_get(0),xi=bravais3_coh_get(1),n=bravais3_coh_get(2);
   ck1=sqrt(xr*xr+xi*xi)/n;}
  for(int t=0;t<11;t++)bravais3_tick();
  {double xr=bravais3_coh_get(0),xi=bravais3_coh_get(1),n=bravais3_coh_get(2);
   double ck=sqrt(xr*xr+xi*xi)/n;
   printf("    |coh| t1=%.4f (1/gamma) t12=%.4f (cycle-periodic)\n",ck1,ck);
   chk(fabs(ck1-0.9569)<0.02,"t=1 lands the 0.9569 1/gamma reading");
   chk(fabs(ck-ck0)<0.02,"|coh| cycle-periodic over 12 ticks");}

  /* ================= Cert 3: sealed 6-column thermo ledger ====== */
  printf("\n-- Cert 3: sealed thermo ledger --\n");
  {
    bravais3_init(D,D,D,7);
    int64_t init=0;
    for(int i=0;i<D*D*D;i++){
      int x=i%D,y=(i/D)%D,z=i/(D*D);
      int h=(int)((i*40503u)%53)<<10;
      bravais3_setheat(x,y,z,h);init+=h;}
    for(int i=0;i<D*D*D;i+=4){
      int x=i%D,y=(i/D)%D,z=i/(D*D);
      int m=(int)((i*7919u)%61);bravais3_setmass(x,y,z,m);init+=(int64_t)m*8;}
    for(int t=0;t<1000;t++){
      bravais3_tick();
      int i=rand()%(D*D*D);
      int x=i%D,y=(i/D)%D,z=i/(D*D);
      bravais3_convert(x,y,z,(rand()%2?1:-1)*(rand()%9));}
    bravais3_setmass(2,3,3,64);init+=(int64_t)64*8;
    bravais3_setwall(5,3,3,2);            /* seal wall on wing A's +x path */
    bravais3_decay(2,3,3,0);              /* A->+x, B->-x (wraps into wall) */
    for(int t=0;t<200;t++)bravais3_tick();
    int64_t led[6];bravais3_ledger(led);
    int64_t resid=init-ledger_total();
    printf("  init=%lld ledger=%lld resid=%lld ke=%lld\n",
      (long long)init,(long long)ledger_total(),(long long)resid,
      (long long)led[3]);
    chk(resid==0,"sealed ledger: resid==0 over 1200 mixed ticks");
    chk(led[3]==0,"ke thermalized to 0 via seal wall");
  }

  /* ================= Cert 4: thermodynamic demon ================ */
  printf("\n-- Cert 4: thermodynamic demon --\n");
  {
    int64_t st[5];
    bravais3_init(D,D,D,7);
    bravais3_wall(5,1);bravais3_wall(11,1);
    bravais3_cut(4,-1,0,0);bravais3_cut(11,-1,0,0);
    bravais3_cut(7,0,256,0);              /* gated admit-g cut, hot=low */
    seed_outside_u(24);
    seed_range_u(24,8,10);
    bravais3_heat_range(0,7,8192);
    int iuPeak=0;
    for(int t=0;t<2000;t++){
      bravais3_tick();
      int iu=bravais3_census(6,10,1);if(iu>iuPeak)iuPeak=iu;}
    bravais3_stats(st);
    int iu=bravais3_census(6,10,1);
    int armA=(st[0]>5&&st[4]>0&&iuPeak>24&&iu<iuPeak);
    printf("  finite bath: denied=%lld spent=%lld inside_u=%d peak=%d\n",
      (long long)st[0],(long long)st[3],iu,iuPeak);
    chk(armA,"finite bath: pumped u past seed then failed open");

    bravais3_init(D,D,D,7);
    bravais3_wall(5,1);bravais3_wall(11,1);
    bravais3_cut(4,-1,0,0);bravais3_cut(11,-1,0,0);
    bravais3_cut(7,0,1,0);
    seed_outside_u(24);seed_range_u(24,8,10);
    bravais3_heat_range(0,15,8192);
    for(int t=0;t<2000;t++)bravais3_tick();
    bravais3_stats(st);
    printf("  isothermal control: denied=%lld\n",(long long)st[0]);
    chk(st[0]==0,"isothermal control: zero work");
  }

  /* ================= Cert 5: live Bell corridor ================= */
  printf("\n-- Cert 5: live Bell corridor --\n");
  {
    const int QUAD0[4]={0,1,3,4};
    bravais3_init(D,D,D,7);
    bravais3_setmass(6,5,5,64);
    int b=bravais3_decay(6,5,5,0);        /* pair on +x/-x rail, v~0.66c */
    int ok=(b>=0);
    const Walker*w=bravais3_walkers();
    for(int t=0;t<20&&ok;t++){
      bravais3_tick();
      double s=bravais3_chsh(b,QUAD0);
      if(fabs(s-2.828427)>1e-3)ok=0;}
    chk(ok,"S_fix == 2.8284 held across 20 sub-luminal ticks");

    bravais3_init(D,D,D,7);
    bravais3_setmass(6,5,5,64);
    b=bravais3_decay(6,5,5,0);
    w=bravais3_walkers();
    int h0=bravais3_siteheat(7,5,5);
    bravais3_setwall(8,5,5,2);            /* seal wall in wing A's path */
    double sStall=-1;long dheat=-1;int stalled=0;
    for(int t=0;t<20;t++){
      bravais3_tick();
      if(w[0].dir<0&&!stalled){stalled=1;
        dheat=bravais3_siteheat(7,5,5)-h0;}
      if(stalled&&sStall<0){double sv=bravais3_chsh(b,QUAD0);
        if(fabs(sv-2.828427)>1e-3)sStall=sv;}}
    printf("  stall: dir_a=%d ke_a=%d dheat=%ld S_after=%.4f\n",
      (int)w[0].dir,(int)w[0].ke,dheat,sStall);
    chk(stalled&&dheat==32,"stall books exact dheat=32");
    chk(sStall>=0,"stall dephases S_fix below 2.8284");
  }

  /* ================= Cert 6: contact exchange mint ============== */
  printf("\n-- Cert 6: contact exchange mint --\n");
  {
    const int QUAD0[4]={0,1,3,4};
    int64_t l0,l1;
    /* 6a: head-on +x/-x pair meeting at (8,5,5), spin-0 projection */
    bravais3_init(D,D,D,7);bravais3_exch_mode(2);
    int a=bravais3_seed_walker(4,5,5,0),b=bravais3_seed_walker(12,5,5,8);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,32);
    bravais3_wset(b,5,1);bravais3_wset(b,6,12);bravais3_wset(b,8,32);
    l0=ledger_total();
    const Walker*w=bravais3_walkers();
    int minted=-1;double sfMin=99,sfMax=0;
    for(int t=0;t<24;t++){
      bravais3_tick();
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais3_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;if(s>sfMax)sfMax=s;}}
    l1=ledger_total();
    int sepA=abs(w[a].x-w[b].x)+abs(w[a].y-w[b].y)+abs(w[a].z-w[b].z);
    printf("  6a head-on spin-0: mint@t=%d S_fix[%.4f,%.4f] sep=%d resid=%lld\n",
      minted,sfMin,sfMax,sepA,(long long)(l0-l1));
    chk(minted>0&&sfMin>2.82&&l0-l1==0&&sepA>0&&w[a].ke==32&&w[b].ke==32,
        "head-on spin-0: mint + S_fix>2.82 + resid==0 + ke preserved");

    /* 6b: same geometry, raw exchange -> 50/50 sector mix */
    bravais3_init(D,D,D,7);bravais3_exch_mode(1);
    a=bravais3_seed_walker(4,5,5,0);b=bravais3_seed_walker(12,5,5,8);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,32);
    bravais3_wset(b,5,1);bravais3_wset(b,6,12);bravais3_wset(b,8,32);
    l0=ledger_total();w=bravais3_walkers();
    minted=-1;sfMin=99;double smMin=99;
    for(int t=0;t<24;t++){
      bravais3_tick();
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais3_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;
        if(t%4==0){double sm=chsh_max(w[a].bond);if(sm<smMin)smMin=sm;}}}
    l1=ledger_total();
    printf("  6b head-on raw: mint@t=%d S_fixMin=%.4f S_maxMin=%.4f resid=%lld\n",
      minted,sfMin,smMin,(long long)(l0-l1));
    chk(minted>0&&smMin>2.80&&sfMin<2.4&&l0-l1==0,
        "raw exchange: S_max>2.80 some tick, S_fix<2.4, resid==0");

    /* 6c: perpendicular crossing +x vs -y -> meet at (8,5,5) */
    bravais3_init(D,D,D,7);bravais3_exch_mode(2);
    a=bravais3_seed_walker(4,5,5,0);b=bravais3_seed_walker(8,9,5,8);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,32);
    bravais3_wset(b,5,3);bravais3_wset(b,6,12);bravais3_wset(b,8,32);
    l0=ledger_total();w=bravais3_walkers();
    minted=-1;sfMin=99;sfMax=0;smMin=99;
    for(int t=0;t<24;t++){
      bravais3_tick();
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais3_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;if(s>sfMax)sfMax=s;
        if(t%4==0){double sm=chsh_max(w[a].bond);if(sm<smMin)smMin=sm;}}}
    l1=ledger_total();
    printf("  6c perpendicular: mint@t=%d S_fix[%.4f,%.4f] S_maxMin=%.4f resid=%lld\n",
      minted,sfMin,sfMax,smMin,(long long)(l0-l1));
    chk(minted>0&&smMin>2.80&&sfMax-sfMin>0.5&&l0-l1==0,
        "perpendicular: mint + S_max>2.80 + S_fix sweeps + resid==0");

    /* 6d: anti-counterfeit — dF=-e same-ray pair, mode 1:
       mint must FIRE but the SWAP-symmetric product is separable */
    bravais3_init(D,D,D,7);bravais3_exch_mode(1);
    a=bravais3_seed_walker(4,5,5,0);b=bravais3_seed_walker(12,5,5,2);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,32);
    bravais3_wset(b,5,1);bravais3_wset(b,6,12);bravais3_wset(b,8,32);
    w=bravais3_walkers();
    minted=-1;double smD=0;
    for(int t=0;t<24;t++){
      bravais3_tick();
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0&&t%4==0){double sm=chsh_max(w[a].bond);if(sm>smD)smD=sm;}}
    printf("  6d dF=-e control: mint@t=%d S_max=%.4f\n",minted,smD);
    chk(minted>0&&smD<2.001,"dF=-e: mint fires but S_max<=2.001");

    /* 6e: sqrt-SWAP unitarity on imaginary spinors — the minted
       state is (a_i b_j - i a_j b_i)/sqrt2, which has |psi|==1 for
       ANY pair of unit spinors.  Real frames (F=0,2,8) can't see a
       sign flip in the imaginary cross-term p2i; F=4 (+i quat ->
       spinor (i,0)) and F=8 (+k -> (0,i)) carry the components that
       expose it. */
    int bad6e=0;
    for(int ci=0;ci<4;ci++){
      static const int FA[4]={4,8,4,12},FB[4]={8,4,12,4};
      bravais3_init(D,D,D,900+ci);bravais3_exch_mode(1);
      int wa=bravais3_seed_walker(4,5,5,FA[ci]);
      int wb=bravais3_seed_walker(6,5,5,FB[ci]);
      bravais3_wset(wa,5,0);bravais3_wset(wa,6,0);bravais3_wset(wa,8,32);
      bravais3_wset(wb,5,1);bravais3_wset(wb,6,0);bravais3_wset(wb,8,32);
      const Walker*ww=bravais3_walkers();
      int bi=-1;
      for(int t=0;t<8&&bi<0;t++){bravais3_tick();
        if(ww[wa].bond>=0)bi=ww[wa].bond;}
      double nrm=0;
      if(bi>=0)for(int i=0;i<8;i++){
        double pv=bravais3_bond_psi(bi,i);nrm+=pv*pv;}
      printf("  6e frames %d/%d: minted=%d |psi|=%.6f\n",
        FA[ci],FB[ci],bi>=0,sqrt(nrm));
      if(bi<0||fabs(nrm-1)>1e-3)bad6e++;}
    chk(bad6e==0,"sqrt-SWAP mint is unit-norm on imaginary frames");
  }

  /* ================= Cert 7: heralded entanglement swap ========= */
  printf("\n-- Cert 7: heralded swap --\n");
  {
    const int QUAD0[4]={0,1,3,4};
    const int TR=800;
    int outc[4]={0},swapped=0,residBad=0,adMeet=0,adMeetBad=0;
    double smMin=99,sf3Min=99,Esum[13][13];int nE=0;
    memset(Esum,0,sizeof Esum);
    for(int tr=0;tr<TR;tr++){
      bravais3_init(D,D,D,7+tr);bravais3_swap_mode(1);
      bravais3_setmass(4,5,5,64);bravais3_decay(4,5,5,1);    /* A->-x B->+x */
      bravais3_setmass(12,5,5,64);bravais3_decay(12,5,5,1); /* C->-x D->+x */
      int64_t l0=ledger_total();
      const Walker*w=bravais3_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais3_tick();
        if(did<0&&bravais3_last_bsm()>=0)did=t;
        /* A,D co-occupy on the wrap rail — every meeting must be
           a post-swap same-bond crossing (b1!=b2 guard live fire) */
        if(w[0].x==w[3].x&&w[0].y==w[3].y&&w[0].z==w[3].z){
          adMeet++;
          if(did<0||w[0].bond<0||w[0].bond!=w[3].bond)adMeetBad++;}
        if(did>=0&&bravais3_last_bsm()==3){
          double s=bravais3_chsh(w[0].bond,QUAD0);if(s<sf3Min)sf3Min=s;}}
      if(did<0)continue;
      swapped++;
      int k=bravais3_last_bsm();outc[k]++;
      int ad=w[0].bond;
      double sm=chsh_max(ad);if(sm<smMin)smMin=sm;
      for(int aa=0;aa<13;aa++)for(int bb=0;bb<13;bb++)
        Esum[aa][bb]+=bravais3_Eab(ad,aa,bb);
      nE++;
      if(l0!=ledger_total())residBad++;}
    int ok7a=(swapped==TR&&outc[0]>=150&&outc[1]>=150&&outc[2]>=150&&outc[3]>=150
              &&smMin>2.82&&sf3Min>2.82&&residBad==0
              &&adMeet>0&&adMeetBad==0);
    printf("  7a heralded: swapped=%d/%d k={%d,%d,%d,%d} S_maxMin=%.4f "
           "S_fix(k3)Min=%.4f residBad=%d adMeet=%d(bad=%d)\n",
      swapped,TR,outc[0],outc[1],outc[2],outc[3],smMin,sf3Min,residBad,
      adMeet,adMeetBad);
    chk(ok7a,"heralded swap: uniform BSM, S=2.8284, sealed, guarded");

    double Ebar[13][13],sun=0;
    for(int aa=0;aa<13;aa++)for(int bb=0;bb<13;bb++)Ebar[aa][bb]=Esum[aa][bb]/nE;
    for(int a0=0;a0<13;a0++)for(int a1=0;a1<13;a1++)
    for(int b0=0;b0<13;b0++)for(int b1=0;b1<13;b1++){
      double s=fabs(Ebar[a0][b0]+Ebar[a0][b1]+Ebar[a1][b0]-Ebar[a1][b1]);
      if(s>sun)sun=s;}
    printf("  7b herald-blind: S_uncond=%.4f over %d trials\n",sun,nE);
    chk(nE==TR&&sun<=0.25,"herald-blind: S_uncond <= 0.25");

    double smMax=0;int swC=0;
    for(int tr=0;tr<TR;tr++){
      bravais3_init(D,D,D,7+tr);bravais3_swap_mode(1);
      bravais3_setmass(4,5,5,64);bravais3_decay(4,5,5,1);
      bravais3_bond_product(0,1);            /* separable pair1 */
      bravais3_setmass(12,5,5,64);bravais3_decay(12,5,5,1);
      const Walker*w=bravais3_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais3_tick();
        if(did<0&&bravais3_last_bsm()>=0)did=t;}
      if(did<0)continue;
      swC++;
      double sm=chsh_max(w[0].bond);if(sm>smMax)smMax=sm;}
    printf("  7c separable ctl: swapped=%d/%d S_maxMax=%.4f\n",swC,TR,smMax);
    chk(swC==TR&&smMax<=2.001,"separable input -> separable output");

    /* 7d: post-swap wall stall on a k=3 branch */
    int ok7d=0;
    for(int tr=0;tr<60&&!ok7d;tr++){
      bravais3_init(D,D,D,7+tr);bravais3_swap_mode(1);
      bravais3_setmass(4,5,5,64);bravais3_decay(4,5,5,1);
      bravais3_setmass(12,5,5,64);bravais3_decay(12,5,5,1);
      const Walker*w=bravais3_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais3_tick();
        if(did<0&&bravais3_last_bsm()>=0)did=t;}
      if(did<0||bravais3_last_bsm()!=3)continue;
      int wx=(w[0].x-4+D)%D;                 /* 4 hops ahead on -x */
      bravais3_setwall(wx,w[0].y,w[0].z,2);
      int h0=bravais3_siteheat((wx+1)%D,w[0].y,w[0].z);
      long dh=-1;double sAfter=-1;int stalled=0;
      for(int t=0;t<30;t++){
        bravais3_tick();
        if(w[0].dir<0&&!stalled){stalled=1;
          dh=bravais3_siteheat((wx+1)%D,w[0].y,w[0].z)-h0;}
        if(stalled&&sAfter<0){double sv=bravais3_chsh(w[0].bond,QUAD0);
          if(fabs(sv-2.828427)>1e-3)sAfter=sv;}}
      ok7d=(stalled&&dh==32&&sAfter>=0);
      printf("  7d tr=%d stalled=%d dheat=%ld S_after=%.4f\n",
        tr,stalled,dh,sAfter);}
    chk(ok7d,"post-swap stall: dheat=32, S_fix dephases");
  }

  /* ================= Cert 8: dynamic Z2 backreaction ============ */
  printf("\n-- Cert 8: dynamic Z2 backreaction --\n");
  {
    /* 8a: live-walker out-and-back 0/576 under a defect field */
    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(0,8);
    random_defects(64);
    int a=bravais3_seed_walker(4,5,5,0);
    const Walker*w=bravais3_walkers();
    int bad8a=0;
    for(int F=0;F<96;F++)for(int c=0;c<6;c++){
      bravais3_wset(a,3,F);bravais3_wset(a,5,c);bravais3_wset(a,6,0);
      bravais3_wset(a,8,8);bravais3_wset(a,9,0);bravais3_wset(a,4,-1);
      int xx0=w[a].x,yy0=w[a].y,zz0=w[a].z;
      bravais3_tick();
      bravais3_wset(a,5,c^1);bravais3_wset(a,4,-1);
      bravais3_tick();
      if(w[a].x!=xx0||w[a].y!=yy0||w[a].z!=zz0||w[a].F!=F)bad8a++;}
    printf("  8a live reversibility: out-and-back fails=%d/576\n",bad8a);
    chk(bad8a==0,"live out-and-back: 0/576 under defect field");

    /* 8b: coboundary — 6-link site star -> visons return to 0 */
    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(0,8);
    int vMid=0;
    for(int c=0;c<3;c++){                    /* partial star raises visons */
      bravais3_link_flip(8,8,6,c);
      int v=bravais3_visons();if(v>vMid)vMid=v;}
    for(int a2=0;a2<3;a2++)                  /* finish the star: -a links */
      bravais3_link_flip(8-E6[2*a2][0],8-E6[2*a2][1],6-E6[2*a2][2],a2);
    int vEnd=bravais3_visons();
    printf("  8b coboundary: visons max=%d mid, end=%d\n",vMid,vEnd);
    chk(vMid>0&&vEnd==0,"coboundary: site star returns visons to 0");

    /* 8c: ke -> vison ring write + trailing-walker heal.
       A(ke=64) writes {4,5} ring t2, {5,6} ring t3, parks;
       B(ke=16) heals t4/t6, harvesting ke 16->48->80. */
    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(1,8);
    a=bravais3_seed_walker(4,5,5,0);
    int bb=bravais3_seed_walker(3,5,5,0);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,64);
    bravais3_wset(bb,5,0);bravais3_wset(bb,6,12);bravais3_wset(bb,8,16);
    w=bravais3_walkers();
    int64_t li=ledger_total();
    bravais3_tick();bravais3_tick();         /* t2: A writes ring1 */
    int chk2=(bravais3_visons()==4);
    {int64_t l2[6];bravais3_ledger(l2);
     chk2=chk2&&(l2[4]==32&&w[a].ke==32&&w[a].dir==0);}
    bravais3_tick();                          /* t3: ring2, parks */
    int chk3=(bravais3_visons()==8&&w[a].ke==0&&w[a].dir==-1);
    bravais3_wset(a,5,0);bravais3_wset(a,4,-1); /* freeze A: inertial dir */
    bravais3_wset(a,9,0);                       /* + ke=0 -> hop_rate 0  */
    bravais3_tick();                          /* t4: B heals ring1, g->u */
    int chk4=(bravais3_visons()==4&&(w[bb].F&1)==1&&w[bb].ke==48);
    bravais3_tick();bravais3_tick();          /* t6: B heals ring2 -> 0 */
    int64_t l5=ledger_total();
    int chk5=(bravais3_visons()==0&&w[bb].ke==80&&li-l5==0);
    printf("  8c write/heal: visons 4/8/4/0  A ke=%d dir=%d  "
           "B par=%d ke=%d resid=%lld\n",
      w[a].ke,w[a].dir,(w[bb].F&1),w[bb].ke,(long long)(li-l5));
    chk(chk2,"t2: ring written (visons=4, gaugeE=32, ke 64->32)");
    chk(chk3,"t3: second ring, A parked");
    chk(chk4,"t4: B heals ring1, parity flips, ke 16->48");
    chk(chk5,"t6: B heals ring2, ke=80, resid==0");

    /* 8d: ergodic gas + vison cluster + heat, 200-tick audit */
    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(1,8);
    seed_range_u(24,4,11);
    bravais3_heat_range(0,7,4096);
    random_defects(12);
    int64_t ld0=ledger_total();
    int resBad=0;
    for(int t=0;t<200;t++){
      bravais3_tick();
      if(t%20==0||t==199)if(ld0!=ledger_total())resBad++;}
    printf("  8d sealed audit: residBad=%d visons=%d\n",
      resBad,bravais3_visons());
    chk(resBad==0,"200t ergodic + cluster: ledger sealed");
  }

  /* ================= Cert 9: coherent C^8 record ================ */
  /* Link chain on the cubic grid: prep = +y at (x,y,z), L1 = +x at
     (x,y+1,z), L2 = +y at (x+2,y+1,z).  A y/x/y chain of DIRECTLY
     adjacent links makes L1 share a plaquette with BOTH neighbors:
     the two defected edges cancel -> vb_L1=2 -> sgMu=0 -> the C8
     record never writes.  So the L1->L2 leg inserts ONE clean +x
     gap hop (it writes a stray defect, non-adjacent to L1's
     plaquettes, and doubles as the u6 pi-transport hop).
     Record analyzer for a y-hop = +j quat -> n2=(0,1,0).         */
  printf("\n-- Cert 9: coherent C^8 record --\n");
  {
    const double n2[3]={0,1,0};
    int cnt2=0,resBad=0;
    double y0[4]={0},y1[4]={0};int n0[4]={0},n1[4]={0};
    for(int ph=0;ph<4;ph++)for(int r=0;r<32;r++){
      int x,y,z;site_of(ph*32+r,&x,&y,&z);
      bravais3_init(D,D,D,41000+ph*1000+r);
      bravais3_gauge_mode(9,8);
      bravais3_link_flip(x,y,z,1);           /* prep: +y link at (x,y,z) */
      bravais3_link_flip(x,y+1,z,0);         /* L1: +x link at (x,y+1,z) */
      bravais3_link_flip(x+2,y+1,z,1);       /* L2: +y link at (x+2,y+1,z) */
      bravais3_setmass(x,y,z,32);
      int bi=bravais3_decay(x,y,z,0);
      int a=bravais3_bond_get(bi,1),bb=bravais3_bond_get(bi,2);
      bravais3_wset(bb,8,0);                  /* park wing B (inertial,ke=0) */
      bravais3_wset(a,6,0);bravais3_wset(a,8,256);
      int64_t l0=ledger_total();
      bravais3_wset(a,5,2);bravais3_tick();   /* cross prep -> rec1 */
      bravais3_wset(a,5,0);bravais3_tick();   /* cross L1 -> resolves rec1,
                                                 writes rec2 */
      if(bravais3_bond_get(bi,5)==2)cnt2++;
      int sgn=bravais3_bond_get(bi,4)<0?1:-1;
      bravais3_wset(a,5,0);bravais3_tick();   /* gap +x hop (pi transport) */
      bravais3_link_rotate(bi,M_PI/2,ph*M_PI/2);
      bravais3_wset(a,5,2);bravais3_tick();   /* cross L2 -> resolves rec2 */
      if(l0!=ledger_total())resBad++;
      double yv=onepointA(bi,n2)*sgn;
      int bit=bravais3_bond_get(bi,4);
      if(bit<0){y0[ph]+=yv;n0[ph]++;}else if(bit>0){y1[ph]+=yv;n1[ph]++;}}
    double m0[4],m1[4];
    for(int i=0;i<4;i++){m0[i]=y0[i]/(n0[i]?n0[i]:1);m1[i]=y1[i]/(n1[i]?n1[i]:1);}
    double vis=(fabs(m0[0])+fabs(m0[2]))/2;
    int ok9a=(cnt2==128&&resBad==0&&vis>0.9
             &&m0[0]*m1[0]<0&&m0[0]*m0[2]<0
             &&fabs(m0[1])<0.3&&fabs(m0[3])<0.3);
    printf("  9a joint record: recOn==2 %d/128 resBad=%d "
           "fringe y|bit0=[%.2f %.2f %.2f %.2f] y|bit1@0=%.2f V=%.2f\n",
      cnt2,resBad,m0[0],m0[1],m0[2],m0[3],m1[0],vis);
    chk(ok9a,"joint record: fringe visibility >0.9, pi-periodic");

    /* 9b: ONE MORE clean +x gap hop than 9a -> +pi relative phase ->
       the conditioned fringe inverts exactly. */
    double i0=0,i1=0;int ni0=0,ni1=0;
    for(int r=0;r<32;r++){
      int x,y,z;site_of(r,&x,&y,&z);
      bravais3_init(D,D,D,42000+r);
      bravais3_gauge_mode(9,8);
      bravais3_link_flip(x,y,z,1);
      bravais3_link_flip(x,y+1,z,0);
      bravais3_link_flip(x+3,y+1,z,1);        /* L2: two gap hops out */
      bravais3_setmass(x,y,z,32);
      int bi=bravais3_decay(x,y,z,0);
      int a=bravais3_bond_get(bi,1),bb=bravais3_bond_get(bi,2);
      bravais3_wset(bb,8,0);
      bravais3_wset(a,6,0);bravais3_wset(a,8,256);
      bravais3_wset(a,5,2);bravais3_tick();
      bravais3_wset(a,5,0);bravais3_tick();
      int sgn=bravais3_bond_get(bi,4)<0?1:-1;
      bravais3_wset(a,5,0);bravais3_tick();   /* gap 1 */
      bravais3_wset(a,5,0);bravais3_tick();   /* gap 2: +1 hop -> +pi */
      bravais3_link_rotate(bi,M_PI/2,0);
      bravais3_wset(a,5,2);bravais3_tick();
      double yv=onepointA(bi,n2)*sgn;
      int bit=bravais3_bond_get(bi,4);
      if(bit<0){i0+=yv;ni0++;}else if(bit>0){i1+=yv;ni1++;}}
    double mi0=i0/(ni0?ni0:1),mi1=i1/(ni1?ni1:1);
    int ok9b=(mi0*m0[0]<0&&fabs(mi0)>0.9&&mi1*m1[0]<0);
    printf("  9b transport pi: +1 x-hop -> y|bit0=%.2f (vs %.2f) "
           "y|bit1=%.2f (vs %.2f)\n",mi0,m0[0],mi1,m1[0]);
    chk(ok9b,"u6 transport phase: +1 x-hop inverts the fringe exactly");

    /* 9c: singlet conditioned E^2 vs product control */
    double qR=0,q0=0,marg=0;
    for(int ti=0;ti<2;ti++)for(int pi=0;pi<3;pi++)for(int r=0;r<24;r++){
      int x,y,z;site_of(ti*72+pi*24+r,&x,&y,&z);
      double theta=ti?M_PI/2:0,phi=pi*M_PI/3;
      bravais3_init(D,D,D,43000+ti*1000+pi*100+r);
      bravais3_gauge_mode(9,8);
      bravais3_link_flip(x,y,z,0);            /* L1: +x at (x,y,z) */
      bravais3_link_flip(x+2,y,z,1);          /* L2: +y at (x+2,y,z) */
      bravais3_setmass(x,y,z,32);
      int bi=bravais3_decay(x,y,z,0);
      int a=bravais3_bond_get(bi,1),bb=bravais3_bond_get(bi,2);
      bravais3_wset(bb,8,0);
      bravais3_wset(a,6,0);bravais3_wset(a,8,256);
      bravais3_wset(a,5,0);bravais3_tick();   /* write rec1 (singlet) */
      bravais3_wset(a,5,0);bravais3_tick();   /* clean gap hop */
      bravais3_link_rotate(bi,theta,phi);
      bravais3_wset(a,5,2);bravais3_tick();   /* consult conditioned */
      /* Cubic record analyzer for a +x hop is z-hat (not FCC's diag),
         so the conditioned product |su>_A|-su>_B gives E(xx)=sinTh*cosP
         and E(xy)=-sinTh*sinP -> E(xx)^2+E(xy)^2 = sin^2Th = 1 exactly. */
      double e00=bravais3_Eab(bi,0,0),e01=bravais3_Eab(bi,0,1);
      if(ti)qR+=e00*e00+e01*e01;else q0+=e00*e00+e01*e01;
      marg+=fabs(onepointA(bi,n2));}
    int ok9c=(qR/72>0.8&&q0/72<0.2&&marg/144<0.2);
    printf("  9c singlet cert: E^2 conditioned=%.3f product=%.3f |marg|=%.3f\n",
      qR/72,q0/72,marg/144);
    chk(ok9c,"conditioned singlet E^2>0.8 vs product<0.2, flat marg");

    /* 9d: bystander decoherence — unbonded walker crosses the L1
       record link backwards and resolves rec2 before the rotate */
    double dsum=0;int dn=0,resolved=0;
    for(int r=0;r<32;r++){
      int x,y,z;site_of(r,&x,&y,&z);
      bravais3_init(D,D,D,44000+r);
      bravais3_gauge_mode(9,8);
      bravais3_link_flip(x,y,z,1);
      bravais3_link_flip(x,y+1,z,0);
      bravais3_link_flip(x+2,y+1,z,1);
      bravais3_setmass(x,y,z,32);
      int bi=bravais3_decay(x,y,z,0);
      int a=bravais3_bond_get(bi,1),bb=bravais3_bond_get(bi,2);
      bravais3_wset(bb,8,0);
      bravais3_wset(a,6,0);bravais3_wset(a,8,256);
      bravais3_wset(a,5,2);bravais3_tick();
      bravais3_wset(a,5,0);bravais3_tick();
      int sgn=bravais3_bond_get(bi,4)<0?1:-1;
      bravais3_wset(a,8,0);                       /* park wing A */
      int by=bravais3_seed_walker(x+1,y+1,z,1);   /* massless, unbonded */
      bravais3_wset(by,5,1);bravais3_wset(by,8,64);/* dir=-x luminal */
      bravais3_tick();                            /* back-crosses L1 */
      if(bravais3_bond_get(bi,5)==0)resolved++;
      bravais3_link_rotate(bi,M_PI/2,0);          /* dead record: no-op */
      bravais3_wset(a,8,256);
      bravais3_wset(a,5,0);bravais3_tick();       /* gap hop */
      bravais3_wset(a,5,2);bravais3_tick();       /* cross L2 -> rec3 */
      dsum+=fabs(onepointA(bi,n2)*sgn);dn++;}
    int ok9d=(resolved==32&&dsum/dn<0.3);
    printf("  9d decoherence: resolved=%d/32 |y|=%.3f at phi=0\n",
      resolved,dsum/dn);
    chk(ok9d,"bystander crossing resolves record -> fringe killed");
  }

  /* ================= Cert 10: unified bridge =================== */
  /* Walker's ke writes a Z2 ring into NodeState.defect; the int16
     Dirac wave crossing the defected x-link feels pi-flux.
     Sequence (hop schedule with mass=12: ke=64 -> t2,t3 hops;
       ke=16 -> t2,t4,t6 hops; ke=80 -> t7 hop):
     t1  control wave probe (no hops yet; visons=0)
     t2  A writes ring {4,5} (ke->gaugeE); B hops clean {3,4}
     t3  A writes ring {5,6}, parks.  Wave probes visons=8:
         site 5 sits BETWEEN the two defected links -> psi -> -psi
         (pure Aharonov-Bohm sign flip), sites 4,6 half-flipped,
         site 7 identical.
     t4  B heals {4,5} (visons=4)
     t6  B heals {5,6} (visons=0)
     t7  wall@7 denies B's next hop (ke->heat); restore probe.   */
  printf("\n-- Cert 10: unified bridge (wave reads walker vison wake) --\n");
  {
    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(1,8);
    bravais3_setmu(0.3);
    int a=bravais3_seed_walker(4,5,5,0),bb=bravais3_seed_walker(3,5,5,0);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,64);
    bravais3_wset(bb,5,0);bravais3_wset(bb,6,12);bravais3_wset(bb,8,16);
    bravais3_wave_axis(0);                    /* force x-shift */
    int64_t lt0=ledger_total();
    bravais3_seal_reset();
    double seedE=0,dropE=0;
    int wc0[8],wc1[8],wc2[8],wt0[8],wt1[8],wt2[8],wr0[8],wr1[8],wr2[8];

    /* t1: control probe — walkers don't hop yet */
    dropE+=bravais3_wave_E();
    bravais3_clear_psi();
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      bravais3_psi_set(x,y,z,0,SWS);
    seedE+=bravais3_wave_E();
    bravais3_tick();
    for(int u=0;u<8;u++){wc0[u]=bravais3_psi_get(5,5,5,u);
      wc1[u]=bravais3_psi_get(6,5,5,u);wc2[u]=bravais3_psi_get(7,5,5,u);}

    /* t2: A writes ring1 */
    bravais3_tick();
    int v2=bravais3_visons();

    /* t3: A writes ring2 -> wave probes the double-ring wake */
    dropE+=bravais3_wave_E();
    bravais3_clear_psi();
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      bravais3_psi_set(x,y,z,0,SWS);
    seedE+=bravais3_wave_E();
    bravais3_tick();
    int v3=bravais3_visons();
    for(int u=0;u<8;u++){wt0[u]=bravais3_psi_get(5,5,5,u);
      wt1[u]=bravais3_psi_get(6,5,5,u);wt2[u]=bravais3_psi_get(7,5,5,u);}
    bravais3_wset(a,5,0);bravais3_wset(a,4,-1); /* freeze A: inertial dir */
    bravais3_wset(a,9,0);                       /* + ke=0 -> hop_rate 0  */

    /* t4,t5,t6: B heals both rings */
    bravais3_tick();
    int v4=bravais3_visons();
    bravais3_tick();bravais3_tick();
    int v5=bravais3_visons();
    bravais3_setwall(7,5,5,2);                /* stop B at x=6 */

    /* t7: restore probe */
    dropE+=bravais3_wave_E();
    bravais3_clear_psi();
    for(int z=0;z<D;z++)for(int y=0;y<D;y++)for(int x=0;x<D;x++)
      bravais3_psi_set(x,y,z,0,SWS);
    seedE+=bravais3_wave_E();
    bravais3_tick();
    for(int u=0;u<8;u++){wr0[u]=bravais3_psi_get(5,5,5,u);
      wr1[u]=bravais3_psi_get(6,5,5,u);wr2[u]=bravais3_psi_get(7,5,5,u);}

    int flip=1,diff1=0,same2=1,rest=1;
    for(int u=0;u<8;u++){
      if(wt0[u]!=-wc0[u])flip=0;
      if(wt1[u]!=wc1[u])diff1=1;
      if(wt2[u]!=wc2[u])same2=0;
      if(wr0[u]!=wc0[u]||wr1[u]!=wc1[u]||wr2[u]!=wc2[u])rest=0;}
    int64_t lt1=ledger_total();
    double wf=bravais3_wave_E(),wh=bravais3_wave_heat();
    double resw=seedE-dropE-wf-wh;
    printf("  vison train: 4/%d/%d/%d  psi(5): %s  psi(6): %s  psi(7): %s\n",
      v2,v3,v4,
      flip?"-control (AB sign)":"MISMATCH",
      diff1?"rotated":"same",same2?"same":"DIFFERS");
    printf("  v5=%d  resid_thermo=%lld  resid_wave=%.0f  mints=%.0f\n",
      v5,(long long)(lt0-lt1),resw,bravais3_wave_mints());
    chk(v2==4&&v3==8,"walker wrote 2 vison rings into NodeState.defect");
    chk(flip,"pi-flux: psi(5,5,5) == -control exactly (8 comps)");
    chk(diff1,"half-flipped neighbor (6,5,5) spinor rotated");
    chk(same2,"clean site (7,5,5) identical to control");
    chk(v4==4&&v5==0,"trailing walker healed both rings");
    chk(rest,"post-heal probe == clean control exactly");
    chk(lt0-lt1==0,"resid_thermo == 0 across the whole run");
    chk(resw==0,"resid_wave == 0 (re-seed energy accounted)");
    chk(bravais3_wave_mints()==0,"0 minting ticks across the bridge");
  }

  /* -- 10b: gauge-invariant pi-flux — a 1-hop sign flip is pure
     gauge; two-path interference around the frustrated plaquette
     is not.  The Z2 flip rotates the constructive interference
     from the real channel into the imaginary channel: rePow
     collapses while |psi|^2 holds — and heals back. */
  {
    double rc,ic,rv,iv,rh,ih;
    bravais3_init(D,D,D,77);
    bravais3_gauge_mode(1,8);
    bravais3_setmu(0.3);
    double pClean=plaq_probe(&rc,&ic);

    bravais3_init(D,D,D,7);
    bravais3_gauge_mode(1,8);
    bravais3_setmu(0.3);
    int a=bravais3_seed_walker(4,5,5,0),bb=bravais3_seed_walker(3,5,5,0);
    bravais3_wset(a,5,0);bravais3_wset(a,6,12);bravais3_wset(a,8,64);
    bravais3_wset(bb,5,0);bravais3_wset(bb,6,12);bravais3_wset(bb,8,16);
    bravais3_tick();bravais3_tick();bravais3_tick();
    int vW=bravais3_visons();
    bravais3_wset(a,5,0);bravais3_wset(a,4,-1);bravais3_wset(a,9,0);
    bravais3_wset(bb,5,0);bravais3_wset(bb,4,-1);
    bravais3_wset(bb,8,0);bravais3_wset(bb,9,0);   /* freeze both */
    double pVison=plaq_probe(&rv,&iv);

    bravais3_wset(bb,8,16);                        /* release B */
    for(int t=0;t<12&&bravais3_visons()>0;t++)bravais3_tick();
    bravais3_wset(bb,5,0);bravais3_wset(bb,4,-1);
    bravais3_wset(bb,8,0);bravais3_wset(bb,9,0);   /* refreeze */
    int vH=bravais3_visons();
    double pHealed=plaq_probe(&rh,&ih);
    printf("  10b plaquette loop: rePow %.0f->%.0f->%.0f  "
           "imPow %.0f->%.0f->%.0f  |psi|^2 %.0f->%.0f->%.0f "
           "(visons %d -> %d)\n",
      rc,rv,rh,ic,iv,ih,pClean,pVison,pHealed,vW,vH);
    chk(vW==8&&vH==0,"10b: ring written then healed");
    chk(rv<0.2*rc&&iv>0.8*rc,
        "vison flips interference into the imaginary channel");
    chk(fabs(pVison-pClean)<0.05*pClean,
        "|psi|^2 conserved (quadrature-orthogonal paths)");
    chk(pHealed==pClean&&rh==rc,"healed lattice restores exactly");
  }

  /* -- Cert 11: two-way wave<->matter backreaction (M3) --
     W_QUANT = 2^20 wave-units per thermo quantum; resid_total
     spans both ledgers. */
  printf("\n-- Cert 11: two-way wave<->matter coupling (M3) --\n");
  /* 11a: full closed loop — wave funds a vison write, wave reads it */
  {
    bravais3_init(D,D,D,55);
    bravais3_gauge_mode(1,8);
    bravais3_couple_mode(3,20);
    bravais3_couple_atten(0);          /* full local absorption */
    bravais3_setmu(0.3);
    bravais3_clear_psi();
    bravais3_psi_set(4,5,5,0,SWS);bravais3_psi_set(4,5,5,2,SWS);
    int w=bravais3_seed_walker(4,5,5,0);
    bravais3_wset(w,5,0);bravais3_wset(w,6,12);bravais3_wset(w,8,0);
    int64_t T0=total_E();
    /* couple_phase runs after wave_phase, so the harvest is
       asynchronous — the wave has to revisit the walker site.
       Track peak ke while the walker crosses and writes. */
    int keMax=0,done=0;
    for(int t=0;t<30&&!done;t++){
      bravais3_tick();
      int ke=bravais3_walker_get(w,8);
      if(ke>keMax)keMax=ke;
      if(bravais3_walker_get(w,0)>=6){park_w(w);done=1;}}
    int wv0=bravais3_psi_get(4,5,5,0);
    int vis=bravais3_visons(),dbit=bravais3_link_get(4,5,5,0);
    int64_t T1=total_E();
    /* AB readout: fresh 10b probe reads the funded flux */
    double pr,pi;plaq_probe(&pr,&pi);
    printf("  11a: ke peak %d  psi site-dim %d  "
           "visons=%d  e1=%d  probe re/im %.0f/%.0f  resid=%lld\n",
      keMax,wv0,vis,dbit,pr,pi,(long long)(T1-T0));
    chk(keMax>=32,"11a: parked walker harvested wave into ke>=32");
    chk(dbit==1&&vis>=4,"11a: harvested ke wrote a Z2 vison ring");
    chk(pi>pr,"11a: wave reads the flux it funded (imPow>rePow)");
    chk(T1-T0==0,"11a: resid_total == 0 (harvest -> ke -> vison)");
    chk(bravais3_wave_mints()==0,"11a: 0 mints under coupling");
  }
  /* 11b: matter->wave stall radiation + WHI clamp refund */
  {
    bravais3_init(D,D,D,66);
    bravais3_couple_mode(2,20);
    bravais3_setmu(0.3);
    bravais3_wall(7,2);                  /* seal wall at x=7 */
    int w=bravais3_seed_walker(5,5,5,0);
    bravais3_wset(w,5,0);bravais3_wset(w,6,12);bravais3_wset(w,8,64);
    int64_t T0=total_E();
    /* run until the walker stalls against the wall (ke -> heat at
       its site, ergodic), then park it on the hot site so it
       radiates instead of wandering off */
    int stalled=0;
    for(int t=0;t<30&&!stalled;t++){
      bravais3_tick();
      if(bravais3_siteheat(6,5,5)>0){park_w(w);stalled=1;}}
    int h0=bravais3_siteheat(6,5,5);
    for(int t=0;t<20;t++)bravais3_tick();
    double we=bravais3_wave_E();
    int h1=bravais3_siteheat(6,5,5);
    int64_t T1=total_E();
    printf("  11b: heat@site %d->%d  wave_E %.0f  resid=%lld\n",
      h0,h1,we,(long long)(T1-T0));
    chk(stalled&&h0>0,"11b: walker stalled on seal wall");
    chk(we>0&&h1<h0,"11b: parked walker radiated heat -> wave");
    chk(T1-T0==0,"11b: resid_total == 0 (stall -> heat -> wave)");
    /* clamp safety: saturate the emission component at WHI —
       unaffordable budget must refund whole quanta, resid sealed */
    int u=bravais3_walker_get(w,3)&1?4:0;
    bravais3_psi_set(6,5,5,u,32767);
    bravais3_setheat(6,5,5,64);
    int64_t T2=total_E();
    double we1=bravais3_wave_E();
    for(int t=0;t<8;t++)bravais3_tick();
    int64_t T3=total_E();
    printf("  11b clamp: psi[u]=%d  dWaveE=%.0f  resid=%lld\n",
      bravais3_psi_get(6,5,5,u),bravais3_wave_E()-we1,
      (long long)(T3-T2));
    chk(bravais3_psi_get(6,5,5,u)<=32767,"11b: WHI clamp holds");
    chk(T3-T2==0,"11b: clamped emission refunds, resid_total==0");
  }
  /* 11c: 200-tick coupled gas — wave + defects + walkers + heat */
  {
    bravais3_init(D,D,D,88);
    bravais3_gauge_mode(1,8);
    bravais3_couple_mode(3,20);
    bravais3_couple_atten(8192);         /* partial shadow */
    bravais3_setmu(0.3);
    bravais3_clear_psi();
    bravais3_psi_set(4,5,5,0,SWS);bravais3_psi_set(5,6,5,1,SWS);
    bravais3_psi_set(9,9,9,4,12000);
    bravais3_heat_range(8,15,48);
    for(int i=0;i<8;i++){
      int wi=bravais3_seed_walker(2+i%8,3+(i*5)%10,3+(i*3)%10,2*(i%8));
      if(wi>=0){bravais3_wset(wi,5,-1);bravais3_wset(wi,8,64);}}
    bravais3_seed_walker(4,5,5,0);
    int wI=bravais3_nwk()-1;
    bravais3_wset(wI,5,0);bravais3_wset(wI,6,12);bravais3_wset(wI,8,0);
    int64_t T0=total_E();
    for(int t=0;t<200;t++)bravais3_tick();
    int64_t T1=total_E();
    printf("  11c: 200t gas  resid=%lld  wave_E=%.0f  WHEAT=%.0f  "
           "visons=%d  mints=%.0f\n",
      (long long)(T1-T0),bravais3_wave_E(),bravais3_wave_heat(),
      bravais3_visons(),bravais3_wave_mints());
    chk(T1-T0==0,"11c: resid_total == 0 over 200 coupled ticks");
    chk(bravais3_wave_mints()==0,"11c: 0 mints across coupled gas");
  }

  /* ================= Cert 12: desc_clean descriptor sector =======
   * The certified Q1.14 relational descriptor riding walkers:
   * 12a mint/contract, 12b CHSH = 2.828 via 2O setting scan,
   * 12c local-density decoherence cliff + ev87, 12d heralded
   * swap on records (bondTab untouched as the float control). */
  printf("\n-- Cert 12: desc_clean relational descriptors --\n");
  {
    /* 12a: attach + birth-tag singlet, contract through real F */
    bravais3_init(D,D,D,7);
    bravais3_desc_mode(1);
    int a=bravais3_seed_walker(4,5,5,0),b=bravais3_seed_walker(12,5,5,8);
    bravais3_wset(a,6,12);bravais3_wset(b,6,12);   /* mass keeps recs */
    chk(bravais3_desc_mint(a,b)==0,
        "12a: desc_mint accepts two unpaired walkers");
    chk(bravais3_desc_pair(a)==b&&bravais3_desc_pair(b)==a,
        "12a: DSPAIR links the minted wings");
    int c0=bravais3_desc_contract(a,b);
    printf("  12a: contract=%d E=(%d,%d,%d) norm2=(%.0f,%.0f)\n",c0,
           bravais3_desc_corr(a,b,0),bravais3_desc_corr(a,b,1),
           bravais3_desc_corr(a,b,2),
           bravais3_desc_norm2(a),bravais3_desc_norm2(b));
    chk(c0==-12,"12a: minted singlet contracts -12 (M26DOT)");
    /* parallel transport: 20t of ergodic hops advance both F
     * frames through non-involution 2O elements — the world-frame
     * contract must stay -12 (descriptor rides the frame, not
     * tumbles with it). */
    for(int t=0;t<20;t++)bravais3_tick();
    int c1=bravais3_desc_contract(a,b);
    printf("  12a: after 20 hops: contract=%d E=(%d,%d,%d)\n",c1,
           bravais3_desc_corr(a,b,0),bravais3_desc_corr(a,b,1),
           bravais3_desc_corr(a,b,2));
    chk(c1==-12,"12a: contract invariant under frame transport");

    /* 12b: CHSH on descriptors — RY2(pi/4) on wing B, then the
     * 48^2 2O-setting scan for the S=2sqrt2 optimum (the
     * test_desc_clean find_settings recipe). */
    bravais3_desc_ry2(b,32);   /* pi/4: 32/256 turns (dc_coin units) */
    int GA[2]={0,0},GB[2]={0,0};int32_t best=-1;
    for(int ga=0;ga<48;ga++)for(int gb=0;gb<48;gb++){
      int32_t s=abs(bravais3_desc_eab(a,b,0,0)
                   +bravais3_desc_eab(a,b,0,gb)
                   +bravais3_desc_eab(a,b,ga,0)
                   -bravais3_desc_eab(a,b,ga,gb));
      if(s>best){best=s;GA[1]=ga;GB[1]=gb;}}
    double S=(double)best/16384.0;
    printf("  12b: S=%.4f at gA={%d,%d} gB={%d,%d}\n",S,GA[0],GA[1],GB[0],GB[1]);
    chk(S>2.8,"12b: descriptor CHSH S > 2.8 (S=2sqrt2 optimum)");

    /* 12c: local-density decoherence — wings ergodic-hop, so the
     * bath is lattice-wide heat (every face neighbor occupied).
     * world-Z kicks, contract decays, ev87 banks. */
    {
      bravais3_heat_range(0,D-1,64);
      bravais3_desc_decoh((1<<8)|16);   /* mode1 world-Z, 16/256 tr */
      int c_pre=bravais3_desc_contract(a,b);
      for(int t=0;t<40;t++)bravais3_tick();
      int c_post=bravais3_desc_contract(a,b);
      double ev=bravais3_desc_ev87();
      printf("  12c: contract %d -> %d, ev87=%.3e\n",c_pre,c_post,ev);
      chk(c_post>c_pre,"12c: density bath decoheres the contract");
      chk(ev>0,"12c: ev87 banks unshifted evicted norm^2");
    }

    /* 12d: heralded descriptor swap — A-B + C-D pairs; B and C
     * ride opposing rails (dir=0/-x vs dir=1/+x... EDGES6[0]=+x)
     * and meet mid-row; the record BSM re-pairs A<->D with the
     * herald's Pauli correction. bondTab silent. */
    bravais3_init(D,D,D,7);
    bravais3_desc_mode(3);   /* records + contract bonds */
    bravais3_swap_mode(1);
    int wA=bravais3_seed_walker(2,3,3,0),wB=bravais3_seed_walker(4,5,5,2);
    int wC=bravais3_seed_walker(8,5,5,4),wD=bravais3_seed_walker(10,3,3,6);
    for(int i=0;i<4;i++)
      bravais3_wset((int[]){wA,wB,wC,wD}[i],6,12);
    bravais3_wset(wB,5,0);bravais3_wset(wB,8,64);   /* dir=+x, ke */
    bravais3_wset(wC,5,1);bravais3_wset(wC,8,64);   /* dir=-x, ke */
    chk(bravais3_desc_mint(wA,wB)==0&&bravais3_desc_mint(wC,wD)==0,
        "12d: two descriptor pairs minted");
    int swapped=-1;
    for(int t=0;t<12;t++){
      bravais3_tick();
      if(bravais3_desc_pair(wA)==wD&&swapped<0)swapped=t;}
    int k=bravais3_desc_last_bsm();
    int E0=bravais3_desc_corr(wA,wD,0),E1=bravais3_desc_corr(wA,wD,1),
        E2=bravais3_desc_corr(wA,wD,2);
    printf("  12d: swap@%d herald k=%d E(A,D)=(%d,%d,%d) ev87=%.3e\n",
           swapped,k,E0,E1,E2,bravais3_desc_ev87());
    chk(swapped>=0,"12d: heralded swap re-pairs remote wings");
    chk(abs(E0)>15000&&abs(E1)>15000&&abs(E2)>15000,
        "12d: remote wings hold a Bell state (|E|=1 all axes)");
    chk(bravais3_bond_get(0,0)<=0,
        "12d: bondTab untouched (descriptor path only)");
  }

  /* ================= Cert 13: descriptor measurements ============
   * 13a: the certified collapse law natively — eraser arm,
   *   N forward kicks then exact-Udag return leg (reversed tags,
   *   ang'=256-ang): S_rev tracks the parameter-free projection
   *   Sproj = sqrt2(2 - fF) with fF = evF/(2/3 norm2) (mode 1).
   * 13b: relativistic decoherence — moving wings (v~0.51, v=0.80)
   *   vs a parked wing in the same density bath: decoherence per
   *   BATH INTERACTION is kinematics-invariant (the descriptor
   *   carries no internal clock — no 1/gamma suppression per tick
   *   inside the bath); the parked wing additionally probes the
   *   fixed-tag repeated-kick regime vs movers' fresh-tag sweep. */
  printf("\n-- Cert 13: descriptor measurements --\n");
  {
    /* find the 2O setting optimum once on a fresh RY2'd pair —
     * the certified find_settings recipe (world-frame settings are
     * carrier-frame invariant). */
    int gA1=0,gB1=0;
    {
      bravais3_init(D,D,D,7);
      bravais3_desc_mode(1);
      int a=bravais3_seed_walker(4,5,5,0),b=bravais3_seed_walker(12,5,5,8);
      bravais3_wset(a,6,12);bravais3_wset(b,6,12);
      bravais3_desc_mint(a,b);
      bravais3_desc_ry2(b,32);
      int best=-1;
      for(int ga=0;ga<48;ga++)for(int gb=0;gb<48;gb++){
        int s=abs(bravais3_desc_eab(a,b,0,0)+bravais3_desc_eab(a,b,0,gb)
                 +bravais3_desc_eab(a,b,ga,0)-bravais3_desc_eab(a,b,ga,gb));
        if(s>best){best=s;gA1=ga;gB1=gb;}}
      printf("  13a: settings gA={0,%d} gB={0,%d} S0=%.4f\n",
             gA1,gB1,best/16384.0);
    }

    /* 13a: eraser sweep, mode=1 ang=16 — the certified stable-facts
     * window (S_rev < 2 at N ~ 12..15). */
    double worst=0;int cliff=-1;
    static const int NS[5]={2,4,8,12,16};
    for(int li=0;li<5;li++){
      int N=NS[li];
      bravais3_init(D,D,D,7);
      bravais3_desc_mode(1);
      int a=bravais3_seed_walker(4,5,5,0),b=bravais3_seed_walker(12,5,5,8);
      bravais3_wset(a,6,12);bravais3_wset(b,6,12);
      bravais3_desc_mint(a,b);
      double n0=bravais3_desc_norm2(a);
      uint64_t evF=0,evR=0;
      for(int i=0;i<N;i++)evF+=(uint64_t)bravais3_desc_kick(a,30000+i,1,16);
      for(int i=N-1;i>=0;i--)evR+=(uint64_t)bravais3_desc_kick(a,30000+i,1,240);
      bravais3_desc_ry2(b,32);
      int32_t s14=bravais3_desc_eab(a,b,0,0)+bravais3_desc_eab(a,b,0,gB1)
                 +bravais3_desc_eab(a,b,gA1,0)-bravais3_desc_eab(a,b,gA1,gB1);
      double S=fabs((double)s14)/16384.0;
      double fF=(double)evF/(2.0/3.0*n0);
      double sproj=sqrt(2.0)*(2.0-fF);
      double resid=S-sproj;if(resid<0)resid=-resid;
      if(resid>worst)worst=resid;
      if(cliff<0&&S<2.0)cliff=N;
      printf("  13a: N=%2d  S_rev=%.4f  Sproj=%.4f  fF=%.4f  resid=%.4f\n",
             N,S,sproj,fF,resid);
    }
    chk(worst<=0.05,"13a: S_rev tracks the parameter-free collapse law");
    chk(cliff>=0,"13a: stable-facts cliff (S_rev<2) reached");

    /* 13b: moving vs parked worldlines — bath wall x in [8,20] on a
     * 32x16x16 lattice; mode2 isotropic bath. park_w() the parked
     * wings (dir=0/ke=0 — a true pin, NOT ergodic drift): pA sits
     * mid-bath receiving REPEATED kicks on the same 6 bath tags,
     * while the movers sweep fresh tags cell-by-cell — the
     * fixed-vs-fresh tag regime is part of the readout. Partners
     * parked outside the bath (x=26) so only the bath-side wing
     * decoheres. */
    bravais3_init(32,16,16,7);
    bravais3_desc_mode(1);
    bravais3_desc_decoh((2<<8)|16);
    bravais3_heat_range(8,20,64);
    int pA=bravais3_seed_walker(14,8,8,0), pB=bravais3_seed_walker(26,8,8,0);
    int sM=bravais3_seed_walker(2,8,4,0),  sB=bravais3_seed_walker(26,8,4,0);
    int fM=bravais3_seed_walker(2,8,12,0), fB=bravais3_seed_walker(26,8,12,0);
    int ws[6]={pA,pB,sM,sB,fM,fB};
    for(int i=0;i<6;i++)bravais3_wset(ws[i],6,12);
    park_w(pA);park_w(pB);park_w(sB);park_w(fB);   /* true pins */
    bravais3_wset(sM,5,0);bravais3_wset(sM,8,16);  /* v~0.51 */
    bravais3_wset(fM,5,0);bravais3_wset(fM,8,64);  /* v=0.80 */
    chk(bravais3_desc_mint(pA,pB)==0&&bravais3_desc_mint(sM,sB)==0
        &&bravais3_desc_mint(fM,fB)==0,"13b: three descriptor pairs minted");
    int cP[64],kP[64],cS[64],kS[64],cF[64],kF[64];
    for(int t=0;t<48;t++){
      bravais3_tick();
      cP[t]=bravais3_desc_contract(pA,pB);kP[t]=bravais3_desc_kicks(pA);
      cS[t]=bravais3_desc_contract(sM,sB);kS[t]=bravais3_desc_kicks(sM);
      cF[t]=bravais3_desc_contract(fM,fB);kF[t]=bravais3_desc_kicks(fM);
      if(t%8==7)
        printf("  13b: t=%2d parked c=%3d k=%3d | v.51 c=%3d k=%3d x=%d"
               " | v.80 c=%3d k=%3d x=%d\n",
               t+1,cP[t],kP[t],cS[t],kS[t],bravais3_walker_get(sM,0),
               cF[t],kF[t],bravais3_walker_get(fM,0));
    }
    /* per-encounter invariance across the two movers (both sweep
     * fresh tags — the clean kinematic comparison): contract at
     * MATCHED kick budgets must agree. The parked wing runs the
     * fixed-tag coherent-kick regime; reported descriptively. */
    double mr=0;
    int Kmax=kS[47]<kF[47]?kS[47]:kF[47];
    for(int K=12;K<=Kmax;K+=12){
      int ts=-1,tf=-1;
      for(int t=0;t<48;t++){if(kS[t]>=K&&ts<0)ts=t;if(kF[t]>=K&&tf<0)tf=t;}
      if(ts<0||tf<0)break;
      double d=fabs(cS[ts]-cF[tf]);if(d>mr)mr=d;}
    printf("  13b: max |cS-cF| at matched kicks = %.0f | fixed-tag "
           "parked: k=%d c=%d | kicks: slow %d, fast %d\n",
           mr,kP[47],cP[47],kS[47],kF[47]);
    chk(mr<=4.0,"13b: contract vs kick-count is velocity-invariant");
    chk(kS[47]>0&&kF[47]>0&&kP[47]>0,
        "13b: all wings sampled the bath (kicks registered)");
  }

  printf("\n%s (%d failures)\n",FAILS?"CERTS FAILED":"ALL CERTS PASS",FAILS);
  free(ser);
  return FAILS?1:0;}
