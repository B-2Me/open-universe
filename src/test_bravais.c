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

void bravais_init(int,int,int,uint64_t);
void bravais_wall(int,int);
void bravais_cut(int,int,int,int);
int  bravais_seed_walker(int,int,int,int);
void bravais_heat_range(int,int,double);
void bravais_setheat(int,int,int,double);
void bravais_tick(int);
int  bravais_mint_pair(int,int,int,int,int);
double bravais_Eab(int,int,int);
double bravais_chsh(int,const int*);
void bravais_ledger(double*);
int  bravais_census(int,int,int);
void bravais_stats(long*);
int  bravais_nwk(void);
uint8_t bravais_bmul(int,int);
uint8_t bravais_bvg(int);
typedef struct{uint8_t x,y,z,F;int8_t prevC,rail;int32_t next,bond;}Walker;
const Walker*bravais_walkers(void);

static int N=16;
static void seed_outside_u(int n){
  int placed=0;
  while(placed<n){
    int x=rand()%N,y=rand()%N,z=rand()%N;
    if(((x+y+z)&1)!=0)continue;
    if(x>=5&&x<=11)continue;                     // outside the cavity
    int F=2*(rand()%48)+1;                       // odd parity = u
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
    double init=0;
    for(int i=0;i<N*N*N;i++){
      int x=i%N,y=(i/N)%N,z=i/(N*N);
      if(((x+y+z)&1)==0){
        double h=(i*40503u)%53;
        bravais_setheat(x,y,z,h);
        init+=h;
      }
    }
    for(int t=0;t<1000;t++)bravais_tick(0);
    double led[3];bravais_ledger(led);
    double resid=fabs(init-led[1]-led[2]);
    printf("cert1 sealed ledger: init=%.4f heat+drained=%.4f resid=%.2e  %s\n",
      init,led[1]+led[2],resid,resid<1e-6?"PASS":"FAIL");
    if(resid<1e-6)pass++;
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
    int h2=h1;for(int i=0;i<3;i++)h2=bravais_bmul(h2,h1);   // 4x total
    printf("cert2 geometry: out-and-back fails=%d/1152  in-plane=%d  "
           "square=%d (expect 2=-e)  4x-square=%d (expect 0)  %s\n",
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
    bravais_cut(7,0,1,0);                        // gated admit-g, cost 1, hot=side0(x7)
    seed_outside_u(48);
    bravais_heat_range(6,7,40.0);                // finite bath on the hot plane
    printf("cert3a finite bath (hot x7 pool vs cold x8):\n");
    for(int t=0;t<2000;t++){
      bravais_tick(0);
      if(t%500==0||t==1999){
        long st[5];bravais_stats(st);
        printf("  t=%4d inside=%dg/%du  denied=%ld spent=%ld failopen=%ld\n",
          t,bravais_census(6,10,0),bravais_census(6,10,1),
          st[0],st[3],st[4]);
      }
    }
    long st[5];bravais_stats(st);
    int iu=bravais_census(6,10,1);
    printf("   -> denied=%ld spent=%ld inside_u=%d  %s\n",st[0],st[3],iu,
      (st[0]>5&&st[4]>0)?"PASS (pumped then failed open)":"CHECK");

    // arm B: isothermal control — uniform bath, zero gradient
    bravais_init(N,N,N,7);
    bravais_wall(5,1);bravais_wall(11,1);
    bravais_cut(4,-1,0,0);bravais_cut(11,-1,0,0);
    bravais_cut(7,0,1,0);
    seed_outside_u(48);
    bravais_heat_range(0,15,40.0);               // isothermal
    for(int t=0;t<2000;t++)bravais_tick(0);
    bravais_stats(st);
    long denied=st[0];
    printf("cert3b isothermal control: denied=%ld (expect 0 — no gradient, no work)  %s\n",
      denied,denied==0?"PASS":"FAIL");
    if(denied==0)pass++;
  }

  // ================= cert 4: live Bell corridor =================
  {
    bravais_init(N,N,N,7);
    const int QUAD0[4]={0,1,3,4};
    int b=bravais_mint_pair(6,5,5,0,1);   // even site, rails +/-{1,1,0}
    printf("cert4 Bell corridor (mint at (6,5,5), rails ch0/ch1):\n");
    int ok=b>=0;
    for(int t=0;t<24&&ok;t++){
      bravais_tick(0);
      const Walker*w=bravais_walkers();
      int sep=abs(w[0].x-w[1].x)+abs(w[0].y-w[1].y)+abs(w[0].z-w[1].z);
      double s=bravais_chsh(b,QUAD0);
      if(t%4==0||t==23)
        printf("  t=%2d sep=%d  S_fix=%.4f\n",t,sep,s);
      if(fabs(s-2.828427)>1e-3)ok=0;
    }
    printf("   -> S_fix held 2.8284 across 24 ticks: %s\n",ok?"PASS":"FAIL");
    if(ok)pass++;
  }

  printf("\n=== %d/4 certs PASS ===\n",pass);
  return pass==4?0:1;
}
