// test_bravais.c — M0 gate certs for the bravais engine kernel.
//   gcc -O2 bravais.c test_bravais.c -lm -o bravais_test
//
//   cert 1  sealed ledger: zero unattributed mass/heat residual
//   cert 2  O_h^D geometry: link-defect reversibility, in-plane
//           parity, plaquette holonomy (360 -> -e, 720 -> +e)
//   cert 3  thermodynamic demon: finite local heat bath drains then
//           fails open; isothermal control does zero net work
//   cert 4  live Bell corridor: conjugate pair birth on opposing
//           order-4 rails, S_fix=2.8284 across cell turnover
//   cert 5  contact exchange mint (M3): co-occupancy exchange
//   cert 6  heralded entanglement swap (M4): co-occupancy BSM
//   cert 7  dynamic Z2 gauge (M5): plaquette-vison energy law —
//           0/1152 reversibility under defects, exact coboundary
//           gauge invariance, ke->defect write + trailing heal,
//           sealed 5-column ledger
//   cert 8  coherent C^8 record (M9): deferred branch-norm collapse,
//           conditioned interference fringe, u6 transport-phase
//           inversion, singlet conditioned-entanglement cert,
//           environmental decoherence kill
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <stdint.h>
#include <string.h>

void bravais_init(int,int,int,uint32_t);
void bravais_wall(int,int);
void bravais_setwall(int,int,int,int);
void bravais_cut(int,int,int,int);
int  bravais_seed_walker(int,int,int,int);
void bravais_heat_range(int,int,int);
void bravais_setheat(int,int,int,int);
int bravais_siteheat(int,int,int);
void bravais_tick(int);
void bravais_exch_mode(int);
void bravais_swap_mode(int);
int bravais_last_bsm(void);
int bravais_bsm_get(int);
int bravais_bond_get(int,int);
int bravais_bond_product(int,int);
void bravais_wset(int,int,int);
int  bravais_decay(int,int,int,int);
int32_t bravais_convert(int,int,int,int32_t);
void bravais_setmass(int,int,int,int);
int32_t bravais_sitemass(int,int,int);
double bravais_Eab(int,int,int);
double bravais_chsh(int,const int*);
void bravais_ledger(int64_t*);
int  bravais_census(int,int,int);
void bravais_stats(int64_t*);
double bravais_stat_get(int);
const char*bravais_gitrev(void);
int  bravais_nwk(void);
uint8_t bravais_bmul(int,int);
uint8_t bravais_bvg(int);
void bravais_gauge_mode(int,int);
int  bravais_link_flip(int,int,int,int);
int  bravais_link_get(int,int,int,int);
int  bravais_visons(void);
void bravais_link_rotate(int,double,double);
double bravais_bond_psi(int,int);
typedef struct{uint8_t x,y,z,F;int8_t prevC,dir;int16_t mass;int32_t ke;
                  uint32_t acc;int32_t next,bond;}Walker;
const Walker*bravais_walkers(void);

static int N=16;
// CHSH argmax over the 13-axis alphabet (S_max readout)
static double chsh_max(int bi){
  double best=0;
  for(int a0=0;a0<13;a0++)for(int a1=0;a1<13;a1++)
  for(int b0=0;b0<13;b0++)for(int b1=0;b1<13;b1++){
    double s=fabs(bravais_Eab(bi,a0,b0)+bravais_Eab(bi,a0,b1)
                 +bravais_Eab(bi,a1,b0)-bravais_Eab(bi,a1,b1));
    if(s>best)best=s;}
  return best;}
// r-th element of the SITES ensemble — the apparatus-roll hash is
// seeded by the record link, so a fixed site gives a constant roll
// (correct determinism, wrong ensemble).  Site diversity IS the
// microstate ensemble the Born weight is a measure over.
static void site_of(int r,int*x,int*y,int*z){
  *x=*y=*z=4;int idx=0;
  for(int xx=4;xx<=12;xx++)for(int yy=4;yy<=12;yy++)
    for(int zz=4;zz<=12;zz+=4)
      if(((xx+yy+zz)&1)==0){if(idx==r){*x=xx;*y=yy;*z=zz;return;}idx++;}
}
// slot-A one-point <sigma_n tensor I> on psi=[re,im]x4
static double onepointA(int bi,const double n[3]){
  double p[8];for(int i=0;i<8;i++)p[i]=bravais_bond_psi(bi,i);
  double sx=2*(p[0]*p[4]+p[1]*p[5]+p[2]*p[6]+p[3]*p[7]);
  double sy=2*(p[0]*p[5]-p[1]*p[4]+p[2]*p[7]-p[3]*p[6]);
  double sz=(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]+p[3]*p[3])
           -(p[4]*p[4]+p[5]*p[5]+p[6]*p[6]+p[7]*p[7]);
  return n[0]*sx+n[1]*sy+n[2]*sz;
}
static void seed_range_u(int n,int x0,int x1){
  int placed=0,tries=0;
  while(placed<n&&tries++<10000){
    int x=x0+rand()%(x1-x0+1),y=rand()%N,z=rand()%N;
    if(((x+y+z)&1)!=0)continue;
    int F=2*(rand()%48)+1;                       // odd parity = u
    if(bravais_seed_walker(x,y,z,F)>=0)placed++;
  }
}
static void seed_outside_u(int n){
  int placed=0,tries=0;
  while(placed<n&&tries++<10000){
    int x=rand()%N,y=rand()%N,z=rand()%N;
    if(((x+y+z)&1)!=0||(x>=5&&x<=11))continue;
    int F=2*(rand()%48)+1;
    if(bravais_seed_walker(x,y,z,F)>=0)placed++;
  }
}
int main(int argc,char**argv){
  (void)argc;(void)argv;
  srand(12345);
  int pass=0;

  // ================= cert 1: sealed ledger =================
  {
    bravais_init(N,N,N,7);
    int64_t init=0;
    for(int i=0;i<N*N*N;i++){
      int x=i%N,y=(i/N)%N,z=i/(N*N);
      if(((x+y+z)&1)==0){
        int h=(int)((i*40503u)%53)<<10;          // scale so >>7 drain fires
        bravais_setheat(x,y,z,h);
        init+=h;
      }
    }
    // seed mass on a quarter of the even sites
    for(int i=0;i<N*N*N;i+=4){
      int x=i%N,y=(i/N)%N,z=i/(N*N);
      if(((x+y+z)&1)==0){int m=(int)((i*7919u)%61);bravais_setmass(x,y,z,m);init+=(int64_t)m*8;}
    }
    for(int t=0;t<1000;t++){                    // random conversions mid-run
      bravais_tick(0);
      int i=rand()%(N*N*N);
      int x=i%N,y=(i/N)%N,z=i/(N*N);
      if(((x+y+z)&1)==0)
        bravais_convert(x,y,z,(rand()%2?1:-1)*(rand()%9));
    }
    // exercise carried mass + KE: decay, then a seal wall forces
    // live KE->heat thermalization mid-run
    bravais_setmass(2,3,3,64);init+=(int64_t)64*8;
    bravais_setwall(4,5,3,2);                 // ON wing-A's y-x==1 diagonal
    bravais_decay(2,3,3,0);
    for(int t=0;t<200;t++)bravais_tick(0);
    int64_t led[6];bravais_ledger(led);
    int64_t resid=init-led[0]*8-led[1]-led[2]-led[3]-led[4]-led[5];
    int thermo=(led[3]==0);              // BOTH wings thermalized:
    printf("cert1 sealed ledger: init=%lld mass*8+heat+drained+ke=%lld resid=%lld ke=%lld  %s\n",
      (long long)init,(long long)(led[0]*8+led[1]+led[2]+led[3]+led[4]+led[5]),
      (long long)resid,(long long)led[3],
      (resid==0&&thermo)?"PASS":"FAIL");
    if(resid==0&&thermo)pass++;          // ch1 wraps the torus into
  }                                      // the same wall (64->0)

  // ================= cert 2: O_h^D geometry =================
  {
    bravais_init(N,N,N,7);
    int bad=0;
    for(int F=0;F<96;F++)for(int c=0;c<12;c++){
      int fwd=bravais_bmul(bravais_bmul(F,bravais_bvg(c)),1);   // PE=1
      int back=bravais_bmul(bravais_bmul(fwd,bravais_bvg(c^1)),1);
      if(back!=F)bad++;
    }
    int badInPlane=0;
    for(int F=0;F<96;F++)for(int c=0;c<12;c++){
      const int8_t EDGES12[12][3]={
        {1,1,0},{-1,-1,0},{1,-1,0},{-1,1,0},
        {1,0,1},{-1,0,-1},{1,0,-1},{-1,0,1},
        {0,1,1},{0,-1,-1},{0,1,-1},{0,-1,1}};
      if(EDGES12[c][0]==0&&(bravais_bmul(F,bravais_bvg(c))&1)!=(F&1))badInPlane++;
    }
    // xy-square holonomy: c0={1,1,0} c3={-1,1,0} c1={-1,-1,0} c2={1,-1,0}
    int h1=bravais_bmul(bravais_bmul(bravais_bmul(bravais_bvg(0),
           bravais_bvg(3)),bravais_bvg(1)),bravais_bvg(2));
    int h2=bravais_bmul(h1,h1);                            // 720 = (-e)^2
    printf("cert2 geometry: out-and-back fails=%d/1152  in-plane=%d  "
           "square=%d (expect 2=-e)  square^2=%d (expect 0)  %s\n",
      bad,badInPlane,h1,h2,
      (bad==0&&badInPlane==0&&h1==2&&h2==0)?"PASS":"FAIL");
    if(bad==0&&badInPlane==0&&h1==2&&h2==0)pass++;
  }

  // ================= cert 3: thermodynamic demon =================
  // cavity: U@5 U@11 walls; entry cuts 4.5/11.5 ungated; interior
  // gated cut@7.5 (admit g), hot side = plane x=7 pool
  {
    // arm A: finite inside bath (x<=7 hot, x>=8 cold)
    bravais_init(N,N,N,7);
    bravais_wall(5,1);bravais_wall(11,1);
    bravais_cut(4,-1,0,0);bravais_cut(11,-1,0,0);
    bravais_cut(7,0,256,0);                      // gated admit-g, cost 256, hot=side0
    seed_outside_u(24);
    seed_range_u(24,8,10);                       // u demand inside from t=0
    bravais_heat_range(0,7,8192);                // hot half-lattice reservoir
    int iuPeak=0;
    printf("cert3a finite bath (hot x7 pool vs cold x8):\n");
    for(int t=0;t<2000;t++){
      bravais_tick(0);
      if(t%500==0||t==1999){
        int64_t st[5];bravais_stats(st);
        printf("  t=%4d inside=%dg/%du  denied=%ld spent=%ld failopen=%ld\n",
          t,bravais_census(6,10,0),bravais_census(6,10,1),
          st[0],st[3],st[4]);
      }
      int iu=bravais_census(6,10,1);
      if(iu>iuPeak)iuPeak=iu;
    }
    int64_t st[5];bravais_stats(st);
    int iu=bravais_census(6,10,1);
    int armA=(st[0]>5&&st[4]>0&&iuPeak>24&&iu<iuPeak);
                                       // real enrichment above the 24-u seed
                                       // followed by fail-open decay
    printf("   -> denied=%ld spent=%ld inside_u=%d peak=%d  %s\n",
      st[0],st[3],iu,iuPeak,armA?"PASS (pumped then failed open)":"FAIL");

    // arm B: isothermal control — uniform bath, zero gradient
    bravais_init(N,N,N,7);
    bravais_wall(5,1);bravais_wall(11,1);
    bravais_cut(4,-1,0,0);bravais_cut(11,-1,0,0);
    bravais_cut(7,0,1,0);
    seed_outside_u(24);
    seed_range_u(24,8,10);
    bravais_heat_range(0,15,8192);               // isothermal
    for(int t=0;t<2000;t++)bravais_tick(0);
    bravais_stats(st);
    int64_t denied=st[0];
    printf("cert3b isothermal control: denied=%lld (expect 0 — no gradient, no work)  %s\n",
      (long long)denied,denied==0?"PASS":"FAIL");
    if(armA&&denied==0)pass++;                   // cert3 = both arms
  }

  // ================= cert 4: live Bell corridor =================
  {
    bravais_init(N,N,N,7);
    const int QUAD0[4]={0,1,3,4};
    bravais_setmass(6,5,5,64);
    int b=bravais_decay(6,5,5,0);         // mass-defect birth v~0.66c
    printf("cert4 sub-luminal corridor (decay mint, mom ch0/ch1):\n");
    int ok=b>=0;
    const Walker*w=bravais_walkers();
    for(int t=0;t<20&&ok;t++){
      bravais_tick(0);
      int sep=abs(w[0].x-w[1].x)+abs(w[0].y-w[1].y)+abs(w[0].z-w[1].z);
      double s=bravais_chsh(b,QUAD0);
      if(t%4==0||t==19)
        printf("  t=%2d sep=%d ke=%d/%d  S_fix=%.4f\n",t,sep,w[0].ke,w[1].ke,s);
      if(fabs(s-2.828427)>1e-3)ok=0;
    }
    // stall dephasing: seal one wing's path -> KE->heat + parity clock
    bravais_init(N,N,N,7);
    bravais_setmass(6,5,5,64);
    b=bravais_decay(6,5,5,0);
    w=bravais_walkers();                     // refetch: init reallocs WK
    int h0=bravais_siteheat(7,6,5);
    bravais_setwall(8,7,5,2);              // in wing-A's ch0 path
    double sStall=-1;long dheat=-1;int stalled=0;
    for(int t=0;t<20;t++){
      bravais_tick(0);
      if(w[0].dir<0&&!stalled){stalled=1;
        dheat=bravais_siteheat(7,6,5)-h0;}
      if(stalled&&sStall<0){double sv=bravais_chsh(b,QUAD0);
        if(fabs(sv-2.828427)>1e-3)sStall=sv;}
    }
    printf("  stall: dir_a=%d ke_a=%d dheat=%ld S_after=%.4f\n",
      (int)w[0].dir,(int)w[0].ke,dheat,sStall);
    int ok4=ok&&stalled&&dheat==32&&sStall>0;
    printf("   -> S_fix held 2.8284 sub-luminally, stall books dheat=32 + dephases: %s\n",
      ok4?"PASS":"FAIL");
    if(ok4)pass++;
  }

  // ================= cert 5: native contact exchange (M3) =================
  // Head-on pair on the y-x==1 diagonal meeting at (8,9,5): identical
  // accumulator schedule -> synchronous hops -> co-occupancy mint on
  // the second arriver.  F at mint = seed F (g^4=e over 4 hops).
  {
    const int QUAD0[4]={0,1,3,4};
    int64_t l0[6],l1[6];
    // arm A: orthogonal frames (F=0 vs F=8 -> |01>), spin-0 projected
    bravais_init(N,N,N,7);bravais_exch_mode(2);
    int a=bravais_seed_walker(4,5,5,0),b=bravais_seed_walker(12,13,5,8);
    bravais_wset(a,5,0);bravais_wset(a,6,12);bravais_wset(a,8,32);
    bravais_wset(b,5,1);bravais_wset(b,6,12);bravais_wset(b,8,32);
    bravais_ledger(l0);
    const Walker*w=bravais_walkers();
    int minted=-1;double sfMin=99,sfMax=0;
    for(int t=0;t<24;t++){
      bravais_tick(0);
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;
        if(s>sfMax)sfMax=s;}
    }
    bravais_ledger(l1);
    int64_t resA=(l0[0]*8+l0[1]+l0[2]+l0[3]+l0[4]+l0[5])-(l1[0]*8+l1[1]+l1[2]+l1[3]+l1[4]+l1[5]);
    int sepA=abs(w[a].x-w[b].x)+abs(w[a].y-w[b].y)+abs(w[a].z-w[b].z);
    int ok5a=(minted>0&&sfMin>2.82&&resA==0&&sepA>0&&w[a].ke==32&&w[b].ke==32);
    printf("cert5a head-on spin-0: mint@t=%d S_fix[%.4f,%.4f] sep=%d ke=%d/%d resid=%lld  %s\n",
      minted,sfMin,sfMax,sepA,w[a].ke,w[b].ke,(long long)resA,ok5a?"PASS":"FAIL");

    // arm B: same geometry, raw exchange -> 50/50 sector mix
    bravais_init(N,N,N,7);bravais_exch_mode(1);
    a=bravais_seed_walker(4,5,5,0);b=bravais_seed_walker(12,13,5,8);
    bravais_wset(a,5,0);bravais_wset(a,6,12);bravais_wset(a,8,32);
    bravais_wset(b,5,1);bravais_wset(b,6,12);bravais_wset(b,8,32);
    bravais_ledger(l0);w=bravais_walkers();
    minted=-1;sfMin=99;double smMin=99;
    for(int t=0;t<24;t++){
      bravais_tick(0);
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;
        if(t%4==0){double sm=chsh_max(w[a].bond);if(sm<smMin)smMin=sm;}}
    }
    bravais_ledger(l1);
    int64_t resB=(l0[0]*8+l0[1]+l0[2]+l0[3]+l0[4]+l0[5])-(l1[0]*8+l1[1]+l1[2]+l1[3]+l1[4]+l1[5]);
    int ok5b=(minted>0&&smMin>2.80&&sfMin<2.4&&resB==0);
    printf("cert5b head-on raw:      mint@t=%d S_fixMin=%.4f S_maxMin=%.4f resid=%lld  %s\n",
      minted,sfMin,smMin,(long long)resB,ok5b?"PASS":"FAIL");

    // arm C: perpendicular crossing ch0 vs ch2 -> diverging rails
    bravais_init(N,N,N,7);bravais_exch_mode(2);
    a=bravais_seed_walker(4,5,5,0);b=bravais_seed_walker(4,13,5,8);
    bravais_wset(a,5,0);bravais_wset(a,6,12);bravais_wset(a,8,32);
    bravais_wset(b,5,2);bravais_wset(b,6,12);bravais_wset(b,8,32);
    bravais_ledger(l0);w=bravais_walkers();
    minted=-1;sfMin=99;sfMax=0;smMin=99;
    for(int t=0;t<24;t++){
      bravais_tick(0);
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0){double s=bravais_chsh(w[a].bond,QUAD0);
        if(s<sfMin)sfMin=s;
        if(s>sfMax)sfMax=s;
        if(t%4==0){double sm=chsh_max(w[a].bond);if(sm<smMin)smMin=sm;}}
    }
    bravais_ledger(l1);
    int64_t resC=(l0[0]*8+l0[1]+l0[2]+l0[3]+l0[4]+l0[5])-(l1[0]*8+l1[1]+l1[2]+l1[3]+l1[4]+l1[5]);
    int ok5c=(minted>0&&smMin>2.80&&sfMax-sfMin>0.5&&resC==0);
    printf("cert5c perpendicular:    mint@t=%d S_fix[%.4f,%.4f] S_maxMin=%.4f resid=%lld  %s\n",
      minted,sfMin,sfMax,smMin,(long long)resC,ok5c?"PASS":"FAIL");

    // arm D: anti-counterfeit control — dF=-e same-ray pair, mode 1.
    // Mint must FIRE (contact happened) but the SWAP-symmetric product
    // is separable: S_max <= 2.
    bravais_init(N,N,N,7);bravais_exch_mode(1);
    a=bravais_seed_walker(4,5,5,0);b=bravais_seed_walker(12,13,5,2);
    bravais_wset(a,5,0);bravais_wset(a,6,12);bravais_wset(a,8,32);
    bravais_wset(b,5,1);bravais_wset(b,6,12);bravais_wset(b,8,32);
    w=bravais_walkers();
    minted=-1;double smD=0;
    for(int t=0;t<24;t++){
      bravais_tick(0);
      if(minted<0&&w[b].bond>=0)minted=t;
      if(minted>=0&&t%4==0){double sm=chsh_max(w[a].bond);if(sm>smD)smD=sm;}
    }
    int ok5d=(minted>0&&smD<2.001);
    printf("cert5d dF=-e control:    mint@t=%d S_max=%.4f (expect <=2.001 — no counterfeit)  %s\n",
      minted,smD,ok5d?"PASS":"FAIL");

    bravais_exch_mode(0);
    if(ok5a&&ok5b&&ok5c&&ok5d)pass++;
  }

  // ================= cert 6: M4-Bell entanglement swap =================
  // Two decay pairs on the y-x==1 diagonal: inner wings B,C collide at
  // (8,9,5); the BSM transfers the bond to outer wings A,D.  The outer
  // wings DO co-occupy on the antipodal wrap rail (t=6 at (0,1,5) and
  // ~t18 back at (8,9,5)) — but always post-swap, on the SAME swapped
  // bond: they never meet as separate pairs, and every crossing is a
  // live-fire exercise of the b1!=b2 guard (adMeet>0, adMeetBad==0).
  // Heralded: all 4 outcomes ~uniform, each -> S_max=2.8284;
  // herald-blind: E_ab averages to 0 (no signaling without the 2-bit
  // herald).  Separable input -> separable output (anti-counterfeit).
  {
    const int QUAD0[4]={0,1,3,4};
    const int TR=800;
    int outc[4]={0},swapped=0,residBad=0,adMeet=0,adMeetBad=0;
    double smMin=99,sf3Min=99,Esum[13][13];int nE=0;
    memset(Esum,0,sizeof Esum);
    for(int tr=0;tr<TR;tr++){
      bravais_init(N,N,N,7+tr);bravais_swap_mode(1);
      bravais_setmass(4,5,5,64);bravais_decay(4,5,5,1);    // A->ch1 B->ch0
      bravais_setmass(12,13,5,64);bravais_decay(12,13,5,1);// C->ch1 D->ch0
      int64_t l0[6],l1[6];bravais_ledger(l0);
      const Walker*w=bravais_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais_tick(0);
        if(did<0&&bravais_last_bsm()>=0)did=t;
        // antipodal wrap: A,D DO co-occupy — first at the swap tick
        // itself (wi=3's move, post-swap) then at (8,9,5) ~t18.  Every
        // co-occupancy must be same-bond (the b1!=b2 guard under live
        // fire) — they never meet as separate pairs.
        if(w[0].x==w[3].x&&w[0].y==w[3].y&&w[0].z==w[3].z){
          adMeet++;
          if(did<0||w[0].bond<0||w[0].bond!=w[3].bond)adMeetBad++;}
        if(did>=0&&bravais_last_bsm()==3){
          double s=bravais_chsh(w[0].bond,QUAD0);if(s<sf3Min)sf3Min=s;}
      }
      if(did<0)continue;
      swapped++;
      int k=bravais_last_bsm();outc[k]++;
      int ad=w[0].bond;                     // swapped A<->D bond handle
      double sm=chsh_max(ad);if(sm<smMin)smMin=sm;
      for(int a=0;a<13;a++)for(int b=0;b<13;b++)Esum[a][b]+=bravais_Eab(ad,a,b);
      nE++;
      bravais_ledger(l1);
      if((l0[0]*8+l0[1]+l0[2]+l0[3]+l0[4]+l0[5])!=(l1[0]*8+l1[1]+l1[2]+l1[3]+l1[4]+l1[5]))residBad++;
    }
    // cert6a: swap fires every trial, outcomes ~uniform, every branch
    // maximally entangled, Psi- branch pins S_fix on canonical quad.
    // adMeet counts the antipodal A,D wrap co-occupancies — every one
    // must be a post-swap same-bond crossing (guard exercised, never
    // a separate-pair meeting).
    int ok6a=(swapped==TR&&outc[0]>=150&&outc[1]>=150&&outc[2]>=150&&outc[3]>=150
              &&smMin>2.82&&sf3Min>2.82&&residBad==0
              &&adMeet>0&&adMeetBad==0);
    printf("cert6a heralded swap:  swapped=%d/%d  k={%d,%d,%d,%d}  S_maxMin=%.4f  S_fix(k3)Min=%.4f  residBad=%d  adMeet=%d(bad=%d)  %s\n",
      swapped,TR,outc[0],outc[1],outc[2],outc[3],smMin,sf3Min,residBad,
      adMeet,adMeetBad,ok6a?"PASS":"FAIL");

    // cert6b: herald-blind no-signaling — ensemble-averaged correlator
    // must wash to ~0; S_uncond <= 0.25.
    double Ebar[13][13],sun=0;
    for(int a=0;a<13;a++)for(int b=0;b<13;b++)Ebar[a][b]=Esum[a][b]/nE;
    for(int a0=0;a0<13;a0++)for(int a1=0;a1<13;a1++)
    for(int b0=0;b0<13;b0++)for(int b1=0;b1<13;b1++){
      double s=fabs(Ebar[a0][b0]+Ebar[a0][b1]+Ebar[a1][b0]-Ebar[a1][b1]);
      if(s>sun)sun=s;}
    int ok6b=(nE==TR&&sun<=0.25);
    printf("cert6b herald-blind:   S_uncond=%.4f over %d trials (expect ~0.0000, <=0.25)  %s\n",
      sun,nE,ok6b?"PASS":"FAIL");

    // cert6c: separable input — pair1 bond replaced by the wing-spinor
    // product (C=0); every outcome must stay separable.
    double smMax=0;int swC=0;
    for(int tr=0;tr<TR;tr++){
      bravais_init(N,N,N,7+tr);bravais_swap_mode(1);
      bravais_setmass(4,5,5,64);bravais_decay(4,5,5,1);
      bravais_bond_product(0,1);            // overwrite pair1: separable
      bravais_setmass(12,13,5,64);bravais_decay(12,13,5,1);
      const Walker*w=bravais_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais_tick(0);
        if(did<0&&bravais_last_bsm()>=0)did=t;}
      if(did<0)continue;
      swC++;
      double sm=chsh_max(w[0].bond);if(sm>smMax)smMax=sm;
    }
    int ok6c=(swC==TR&&smMax<=2.001);
    printf("cert6c separable ctl:  swapped=%d/%d  S_maxMax=%.4f (expect <=2.001 — no counterfeit)  %s\n",
      swC,TR,smMax,ok6c?"PASS":"FAIL");

    // cert6d: post-swap wall stall on a k=3 branch — outer wing A hits a
    // seal wall on the wrap rail -> dheat=32, S_fix 2.8284 -> ~1.4142.
    int ok6d=0;
    for(int tr=0;tr<60&&!ok6d;tr++){
      bravais_init(N,N,N,7+tr);bravais_swap_mode(1);
      bravais_setmass(4,5,5,64);bravais_decay(4,5,5,1);
      bravais_setmass(12,13,5,64);bravais_decay(12,13,5,1);
      const Walker*w=bravais_walkers();
      int did=-1;
      for(int t=0;t<24;t++){
        bravais_tick(0);
        if(did<0&&bravais_last_bsm()>=0)did=t;
      }
      if(did<0||bravais_last_bsm()!=3)continue;
      // A rides ch1 (-1,-1,0) from (4,5,5): post-swap it is near the
      // wrap; seal its path ahead and let it stall.
      int ax=w[0].x,ay=w[0].y;
      int wx=(ax-4+16)%16,wy=(ay-4+16)%16;   // 4 hops ahead on ch1
      bravais_setwall(wx,wy,5,2);
      int h0=bravais_siteheat((wx+1)%16,(wy+1)%16,5);
      long dh=-1;double sAfter=-1;int stalled=0;
      for(int t=0;t<30;t++){
        bravais_tick(0);
        if(w[0].dir<0&&!stalled){stalled=1;
          dh=bravais_siteheat((wx+1)%16,(wy+1)%16,5)-h0;}
        if(stalled&&sAfter<0){double sv=bravais_chsh(w[0].bond,QUAD0);
          if(fabs(sv-2.828427)>1e-3)sAfter=sv;}
      }
      ok6d=(stalled&&dh==32&&sAfter>1.0&&sAfter<2.0);
      if(ok6d)
        printf("cert6d wall stall:     k=3, stall@A dheat=%ld S_fix->%.4f  %s\n",
          dh,sAfter,"PASS");
      else
        printf("cert6d wall stall:     tr=%d stalled=%d dheat=%ld S_after=%.4f  FAIL\n",
          tr,stalled,dh,sAfter);
    }
    bravais_swap_mode(0);
    if(ok6a&&ok6b&&ok6c&&ok6d)pass++;
  }

  // ================= cert 7: dynamic Z2 gauge backreaction (M5) =================
  {
    // 7a: reversibility 0/1152 under a dynamically painted defect
    // field — every (F,c) out-and-back crossing returns F exactly.
    bravais_init(N,N,N,7);
    bravais_gauge_mode(0,8);                 // read-only: no backreact
    for(int i=0;i<64;i++){                   // random link toggles
      int x=rand()%N,y=rand()%N,z=rand()%N,c=rand()%12;
      if(((x+y+z)&1)==0)bravais_link_flip(x,y,z,c);}
    int a=bravais_seed_walker(4,5,5,0);
    const Walker*w=bravais_walkers();
    int bad7a=0;
    for(int F=0;F<96;F++)for(int c=0;c<12;c++){
      bravais_wset(a,3,F);bravais_wset(a,5,c);bravais_wset(a,6,0);
      bravais_wset(a,8,8);bravais_wset(a,9,0);bravais_wset(a,4,-1);
      int x0=w[a].x,y0=w[a].y,z0=w[a].z;
      bravais_tick(0);                       // out across link (k1,c)
      bravais_wset(a,5,c^1);bravais_wset(a,4,-1);
      bravais_tick(0);                       // and straight back
      if(w[a].x!=x0||w[a].y!=y0||w[a].z!=z0||w[a].F!=F)bad7a++;
    }
    printf("cert7a defect reversibility: out-and-back fails=%d/1152  %s\n",
      bad7a,bad7a==0?"PASS":"FAIL");
    int ok7a=(bad7a==0);

    // 7b: exact coboundary gauge invariance — toggling all 12 links
    // around one site raises visons mid-sequence and returns to 0.
    bravais_init(N,N,N,7);
    bravais_gauge_mode(0,8);
    int vMax=0;
    for(int c=0;c<12;c++){
      bravais_link_flip(8,8,6,c);            // 8+8+6=22 even site
      int v=bravais_visons();if(v>vMax)vMax=v;}
    int vEnd=bravais_visons();
    printf("cert7b coboundary: visons max=%d mid-seq, end=%d (expect 0)  %s\n",
      vMax,vEnd,(vMax>0&&vEnd==0)?"PASS":"FAIL");
    int ok7b=(vMax>0&&vEnd==0);

    // 7c: matter writes geometry — A(ke=64) writes a 4-vison ring,
    // slows 64->32 (then 32->0 parked); trailing B(ke=16) reads A's
    // wake (g->u parity flip), heals both rings, accelerates 16->80.
    bravais_init(N,N,N,7);
    bravais_gauge_mode(1,8);
    a=bravais_seed_walker(4,5,5,0);          // P=(4,5,5) even
    int bb=bravais_seed_walker(3,4,5,0);     // R one hop behind on ch0
    bravais_wset(a,5,0);bravais_wset(a,6,12);bravais_wset(a,8,64);
    bravais_wset(bb,5,0);bravais_wset(bb,6,12);bravais_wset(bb,8,16);
    w=bravais_walkers();
    int64_t li[6];bravais_ledger(li);
    bravais_tick(0);bravais_tick(0);         // t2: A writes ring1
    int v2=bravais_visons();int64_t l2[6];bravais_ledger(l2);
    int chk2=(v2==4&&l2[4]==32&&w[a].ke==32&&w[a].dir==0);
    bravais_tick(0);                          // t3: A writes ring2, parks
    int v3=bravais_visons();
    int chk3=(v3==8&&w[a].ke==0&&w[a].dir==-1);
    bravais_wset(a,5,0);bravais_wset(a,4,-1); // freeze A (ke=0, inertial:
    bravais_wset(a,9,0);                      //  hop_rate=0 -> never hops)
    bravais_tick(0);                          // t4: B heals ring1, g->u
    int v4=bravais_visons();int64_t l4[6];bravais_ledger(l4);
    int chk4=(v4==4&&(w[bb].F&1)==1&&w[bb].ke==48);
    for(int t=0;t<2;t++)bravais_tick(0);      // t6: B heals ring2 -> 0
    int v5=bravais_visons();int64_t l5[6];bravais_ledger(l5);
    int64_t res5=(li[0]*8+li[1]+li[2]+li[3]+li[4]+li[5])
                -(l5[0]*8+l5[1]+l5[2]+l5[3]+l5[4]+l5[5]);
    // NOTE: past this checkpoint B's harvested ke (80>=32) re-excites
    // fresh links — the healed energy writes geometry again.
    int chk5=(v5==0&&w[bb].ke==80&&res5==0);
    printf("cert7c write/heal: A ke=%d dir=%d visons %d->%d->%d->%d  "
           "B par=%d ke=%d resid=%lld  %s\n",
      w[a].ke,w[a].dir,v2,v3,v4,v5,(w[bb].F&1),w[bb].ke,(long long)res5,
      (chk2&&chk3&&chk4&&chk5)?"PASS":"FAIL");
    int ok7c=(chk2&&chk3&&chk4&&chk5);

    // 7d: ergodic gas + excited vison cluster + heat, 200 ticks —
    // sealed across all 5 ledger columns identically.
    bravais_init(N,N,N,7);
    bravais_gauge_mode(1,8);
    seed_range_u(24,4,11);
    bravais_heat_range(0,7,4096);
    for(int i=0;i<12;i++){                   // a real vison cluster
      int x=2+rand()%12,y=rand()%N,z=rand()%N;
      if(((x+y+z)&1)==0)bravais_link_flip(x,y,z,rand()%12);}
    int64_t ld0[6],ld1[6];bravais_ledger(ld0);
    int resBad=0;
    for(int t=0;t<200;t++){
      bravais_tick(0);
      if(t%20==0||t==199){
        bravais_ledger(ld1);
        if((ld0[0]*8+ld0[1]+ld0[2]+ld0[3]+ld0[4]+ld0[5])
          !=(ld1[0]*8+ld1[1]+ld1[2]+ld1[3]+ld1[4]+ld1[5]))resBad++;}
    }
    bravais_ledger(ld1);
    printf("cert7d sealed audit: 200t ergodic+cluster residBad=%d  "
           "visons=%d gaugeE=%lld  %s\n",
      resBad,bravais_visons(),(long long)ld1[4],
      resBad==0?"PASS":"FAIL");
    int ok7d=(resBad==0);

    bravais_gauge_mode(0,8);
    if(ok7a&&ok7b&&ok7c&&ok7d)pass++;
  }

  // ============ cert 8: M9 coherent C^8 branch-shadow record ============
  // A pending S-G record stores psi8 = (P+ psi|0>, P- psi|1>): Born =
  // branch-norm sampling, u6 transport adds +-pi relative phase per
  // hop on the record axis, link_rotate waveplates the branch pair,
  // and any crossing of the record link resolves it — decoherence as
  // live dynamics.  Wing B parked inertially (ke=0 -> hop_rate==0).
  {
    const double n2[3]={0,-0.70710678,0.70710678};
    int cnt2=0,resBad=0;
    double y0[4]={0},y1[4]={0};int n0[4]={0},n1[4]={0};
    for(int ph=0;ph<4;ph++)for(int r=0;r<32;r++){
      int x,y,z;site_of((ph*32+r)%123,&x,&y,&z);
      bravais_init(N,N,N,41000+ph*1000+r);
      bravais_gauge_mode(9,8);
      bravais_link_flip(x,y,z,2);            // prep analyzer n2
      bravais_link_flip(x+1,y-1,z,0);        // L1 n0
      bravais_link_flip(x+2,y,z,2);          // L2 n2
      bravais_setmass(x,y,z,32);
      int bi=bravais_decay(x,y,z,0);
      int a=bravais_bond_get(bi,1),bb=bravais_bond_get(bi,2);
      bravais_wset(bb,8,0);                  // park wing B
      bravais_wset(a,6,0);bravais_wset(a,8,256);
      int64_t l0[6],l1[6];bravais_ledger(l0);
      bravais_wset(a,5,2);bravais_tick(0);   // cross prep -> rec1
      bravais_wset(a,5,0);bravais_tick(0);   // consult -> rec2
      if(bravais_bond_get(bi,5)==2)cnt2++;
      int sgn=bravais_bond_get(bi,4)<0?1:-1;
      bravais_link_rotate(bi,M_PI/2,ph*M_PI/2);
      bravais_wset(a,5,2);bravais_tick(0);   // cross L2 -> consult
      bravais_ledger(l1);
      if((l0[0]*8+l0[1]+l0[2]+l0[3]+l0[4]+l0[5])
        !=(l1[0]*8+l1[1]+l1[2]+l1[3]+l1[4]+l1[5]))resBad++;
      double yv=onepointA(bi,n2)*sgn;
      int bit=bravais_bond_get(bi,4);
      if(bit<0){y0[ph]+=yv;n0[ph]++;}else if(bit>0){y1[ph]+=yv;n1[ph]++;}
    }
    double m0[4],m1[4];
    for(int i=0;i<4;i++){m0[i]=y0[i]/(n0[i]?n0[i]:1);m1[i]=y1[i]/(n1[i]?n1[i]:1);}
    double vis=(fabs(m0[0])+fabs(m0[2]))/2;
    int ok8a=(cnt2==128&&resBad==0&&vis>0.9
             &&m0[0]*m1[0]<0&&m0[0]*m0[2]<0
             &&fabs(m0[1])<0.3&&fabs(m0[3])<0.3);
    printf("cert8a joint record: recOn==2 %d/128 resBad=%d  "
           "fringe y|bit0=[%.2f %.2f %.2f %.2f] y|bit1@0=%.2f V=%.2f  %s\n",
      cnt2,resBad,m0[0],m0[1],m0[2],m0[3],m1[0],vis,ok8a?"PASS":"FAIL");
    // 8b: one clean c0 hop before rotate -> exact pi inversion
    double i0=0,i1=0;int ni0=0,ni1=0;
    for(int r=0;r<32;r++){
      int x,y,z;site_of(r%123,&x,&y,&z);
      bravais_init(N,N,N,42000+r);
      bravais_gauge_mode(9,8);
      bravais_link_flip(x,y,z,2);
      bravais_link_flip(x+1,y-1,z,0);
      bravais_link_flip(x+3,y+1,z,2);        // L2 after the c0 hop
      bravais_setmass(x,y,z,32);
      int bi=bravais_decay(x,y,z,0);
      int a=bravais_bond_get(bi,1),bb=bravais_bond_get(bi,2);
      bravais_wset(bb,8,0);
      bravais_wset(a,6,0);bravais_wset(a,8,256);
      bravais_wset(a,5,2);bravais_tick(0);
      bravais_wset(a,5,0);bravais_tick(0);
      int sgn=bravais_bond_get(bi,4)<0?1:-1;
      bravais_wset(a,5,0);bravais_tick(0);   // extra c0 hop: delta+=pi
      bravais_link_rotate(bi,M_PI/2,0);
      bravais_wset(a,5,2);bravais_tick(0);
      double yv=onepointA(bi,n2)*sgn;
      int bit=bravais_bond_get(bi,4);
      if(bit<0){i0+=yv;ni0++;}else if(bit>0){i1+=yv;ni1++;}
    }
    double mi0=i0/(ni0?ni0:1),mi1=i1/(ni1?ni1:1);
    int ok8b=(mi0*m0[0]<0&&fabs(mi0)>0.9&&mi1*m1[0]<0);
    printf("cert8b transport pi: +1 c0 hop -> y|bit0=%.2f (vs %.2f)  "
           "y|bit1=%.2f (vs %.2f)  %s\n",
      mi0,m0[0],mi1,m1[0],ok8b?"PASS":"FAIL");
    // 8c: singlet conditioned entanglement — rotate(pi/2) recovers ~1
    // vs theta=0 product records ~0; single-wing marginal flat.
    double qR=0,q0=0,marg=0;
    for(int ti=0;ti<2;ti++)for(int pi=0;pi<3;pi++)for(int r=0;r<24;r++){
      int x,y,z;site_of((ti*72+pi*24+r)%123,&x,&y,&z);
      double theta=ti?M_PI/2:0,phi=pi*M_PI/3;
      bravais_init(N,N,N,43000+ti*1000+pi*100+r);
      bravais_gauge_mode(9,8);
      bravais_link_flip(x,y,z,0);            // L1
      bravais_link_flip(x+1,y+1,z,2);        // L2
      bravais_setmass(x,y,z,32);
      int bi=bravais_decay(x,y,z,0);
      int a=bravais_bond_get(bi,1),bb=bravais_bond_get(bi,2);
      bravais_wset(bb,8,0);
      bravais_wset(a,6,0);bravais_wset(a,8,256);
      bravais_wset(a,5,0);bravais_tick(0);   // write rec1 (singlet)
      bravais_link_rotate(bi,theta,phi);
      bravais_wset(a,5,2);bravais_tick(0);   // consult conditioned
      double e00=bravais_Eab(bi,0,0),e08=bravais_Eab(bi,0,8);
      if(ti)qR+=e00*e00+e08*e08;else q0+=e00*e00+e08*e08;
      marg+=fabs(onepointA(bi,n2));
    }
    int ok8c=(qR/72>0.8&&q0/72<0.2&&marg/144<0.2);
    printf("cert8c singlet cert: E^2 conditioned=%.3f product=%.3f "
           "|marg|=%.3f  %s\n",qR/72,q0/72,marg/144,ok8c?"PASS":"FAIL");
    // 8d: environmental decoherence — at phi=0 the intact fringe is
    // at |y|=1 (NOT pi/2's zero crossing).  Wing A is parked for the
    // bystander tick; a massless unbonded bystander (mass=0,ke=64 ->
    // hop_rate=65536) crosses the record link BACKWARDS from j2 on
    // channel 1, so the environmental scan resolves rec2 BEFORE the
    // rotation.  Asserts the resolution actually happened (recOn==0)
    // and that the conditioned readout lands flat ~0 — the early
    // consult collapses psi onto n0, and n0 perp n2.
    double dsum=0;int dn=0,resolved=0;
    for(int r=0;r<32;r++){
      int x,y,z;site_of(r%123,&x,&y,&z);
      bravais_init(N,N,N,44000+r);
      bravais_gauge_mode(9,8);
      bravais_link_flip(x,y,z,2);
      bravais_link_flip(x+1,y-1,z,0);
      bravais_link_flip(x+2,y,z,2);
      bravais_setmass(x,y,z,32);
      int bi=bravais_decay(x,y,z,0);
      int a=bravais_bond_get(bi,1),bb=bravais_bond_get(bi,2);
      bravais_wset(bb,8,0);
      bravais_wset(a,6,0);bravais_wset(a,8,256);
      bravais_wset(a,5,2);bravais_tick(0);
      bravais_wset(a,5,0);bravais_tick(0);
      int sgn=bravais_bond_get(bi,4)<0?1:-1;
      bravais_wset(a,8,0);                      // park wing A this tick
      int by=bravais_seed_walker(x+2,y,z,1);    // massless, unbonded
      bravais_wset(by,5,1);bravais_wset(by,8,64);// dir=1, luminal hop
      bravais_tick(0);                          // crosses L1 -> resolve
      if(bravais_bond_get(bi,5)==0)resolved++;
      bravais_link_rotate(bi,M_PI/2,0);         // no-op on dead record
      bravais_wset(a,8,256);                    // restore, cross L2
      bravais_wset(a,5,2);bravais_tick(0);
      dsum+=fabs(onepointA(bi,n2)*sgn);dn++;
    }
    int ok8d=(resolved==32&&dsum/dn<0.3);
    printf("cert8d decoherence: resolved=%d/32 |y|=%.3f at phi=0 "
           "(intact |y|=1)  %s\n",resolved,dsum/dn,ok8d?"PASS":"FAIL");

    bravais_gauge_mode(0,8);
    if(ok8a&&ok8b&&ok8c&&ok8d)pass++;
  }

  printf("\n=== %d/8 certs PASS ===\n",pass);
  return pass==8?0:1;
}
