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
    int64_t led[4];bravais_ledger(led);
    int64_t resid=init-led[0]*8-led[1]-led[2]-led[3];
    int thermo=(led[3]==0);              // BOTH wings thermalized:
    printf("cert1 sealed ledger: init=%lld mass*8+heat+drained+ke=%lld resid=%lld ke=%lld  %s\n",
      (long long)init,(long long)(led[0]*8+led[1]+led[2]+led[3]),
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
    int64_t l0[4],l1[4];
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
    int64_t resA=(l0[0]*8+l0[1]+l0[2]+l0[3])-(l1[0]*8+l1[1]+l1[2]+l1[3]);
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
    int64_t resB=(l0[0]*8+l0[1]+l0[2]+l0[3])-(l1[0]*8+l1[1]+l1[2]+l1[3]);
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
    int64_t resC=(l0[0]*8+l0[1]+l0[2]+l0[3])-(l1[0]*8+l1[1]+l1[2]+l1[3]);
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
    const int TR=200;
    int outc[4]={0},swapped=0,residBad=0,adMeet=0,adMeetBad=0;
    double smMin=99,sf3Min=99,Esum[13][13];int nE=0;
    memset(Esum,0,sizeof Esum);
    for(int tr=0;tr<TR;tr++){
      bravais_init(N,N,N,7+tr);bravais_swap_mode(1);
      bravais_setmass(4,5,5,64);bravais_decay(4,5,5,1);    // A->ch1 B->ch0
      bravais_setmass(12,13,5,64);bravais_decay(12,13,5,1);// C->ch1 D->ch0
      int64_t l0[4],l1[4];bravais_ledger(l0);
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
      if((l0[0]*8+l0[1]+l0[2]+l0[3])!=(l1[0]*8+l1[1]+l1[2]+l1[3]))residBad++;
    }
    // cert6a: swap fires every trial, outcomes ~uniform, every branch
    // maximally entangled, Psi- branch pins S_fix on canonical quad.
    // adMeet counts the antipodal A,D wrap co-occupancies — every one
    // must be a post-swap same-bond crossing (guard exercised, never
    // a separate-pair meeting).
    int ok6a=(swapped==TR&&outc[0]>=30&&outc[1]>=30&&outc[2]>=30&&outc[3]>=30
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

  printf("\n=== %d/6 certs PASS ===\n",pass);
  return pass==6?0:1;
}
