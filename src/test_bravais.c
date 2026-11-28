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

void bravais_init(int,int,int,uint32_t);
void bravais_wall(int,int);
void bravais_setwall(int,int,int,int);
void bravais_cut(int,int,int,int);
int  bravais_seed_walker(int,int,int,int);
void bravais_heat_range(int,int,int);
void bravais_setheat(int,int,int,int);
int bravais_siteheat(int,int,int);
void bravais_tick(int);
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
    printf("cert1 sealed ledger: init=%lld mass*8+heat+drained+ke=%lld resid=%lld  %s\n",
      (long long)init,(long long)(led[0]*8+led[1]+led[2]+led[3]),
      (long long)resid,resid==0?"PASS":"FAIL");
    if(resid==0)pass++;
  }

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

  printf("\n=== %d/4 certs PASS ===\n",pass);
  return pass==4?0:1;
}
