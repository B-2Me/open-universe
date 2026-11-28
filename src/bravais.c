// bravais.c — Engine v2 kernel (M0): the sealed O_h^D lattice.
//
// Clean-room build.  NOT a moore26.c fork — only the primitives
// that survived the JS audit:
//   * uint8_t frame in O_h^D = 2O x C2 (0..95), 96x96 Cayley + inv
//   * link-resident PE defects on x+0.5 cuts (exact P^2=e — the
//     rel-link-13 convention; site defects failed all 1152 pairs)
//   * group-center contact exclusion (dF=+e blocks) + parityU walls
//   * sealed thermo core: mass + heat, antisymmetric pairwise
//     conduction, single tracked entropy drain (ev44 discipline)
//   * heat-funded Maxwell demon: a gated cut refuses the forbidden
//     species ONLY while its hot-side pool exceeds the cold side by
//     cost — the Carnot gradient IS the fuel register.  Heat debited
//     hot-side, credited cold-side: the engine direction.
//   * sparse bondTab: int32 handle per walker -> C^4 Gamma6xGamma6
//     joint state minted at pair-birth; wing hops apply u6(g_c).
//
// Compiled: gcc -O2 bravais.c test_bravais.c -lm
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>

// ---------- 2O tables (built at init, rlcore recipe) ----------
static double EL[48][4];
static uint8_t CAY[48][48], INV[48];
static uint8_t BVCAY[96][96], BVINV[96];
static const int8_t EDGES[12][3]={
  {1,1,0},{-1,-1,0},{1,-1,0},{-1,1,0},
  {1,0,1},{-1,0,-1},{1,0,-1},{-1,0,1},
  {0,1,1},{0,-1,-1},{0,1,-1},{0,-1,1}};
static const uint8_t GAUGE[12]={36,39,37,38,40,43,41,42,44,47,45,46};
static uint8_t BVG[12];                          // 2*GAUGE[c]+(c&1)
#define PE 1
#define PAR(f) ((f)&1)

static void build_groups(void){
  const double S2=0.70710678118654752,H=0.5;
  EL[0][0]=1;EL[1][0]=-1;
  for(int ax=1;ax<=3;ax++)for(int s=0;s<2;s++){double q[4]={0,0,0,0};q[ax]=s?-1:1;
    memcpy(EL[2+(ax-1)*2+s],q,sizeof q);}
  for(int ax=1;ax<=3;ax++)for(int s=0;s<2;s++)for(int t=0;t<2;t++){
    double q[4]={0,0,0,0};q[0]=s?-S2:S2;q[ax]=t?-S2:S2;
    memcpy(EL[8+(ax-1)*4+s*2+t],q,sizeof q);}
  for(int m=0;m<16;m++)
    for(int c=0;c<4;c++)EL[20+m][c]=(m&(1<<c))?H:-H;
  const int PRS[3][2]={{1,2},{1,3},{2,3}};
  for(int pi=0;pi<3;pi++)for(int s=0;s<2;s++)for(int t=0;t<2;t++){
    double q[4]={0,0,0,0};q[PRS[pi][0]]=s?-S2:S2;q[PRS[pi][1]]=t?-S2:S2;
    memcpy(EL[36+pi*4+s*2+t],q,sizeof q);}
  for(int a=0;a<48;a++)for(int b=0;b<48;b++){
    const double*p=EL[a],*q=EL[b];
    double r[4]={
      p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3],
      p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2],
      p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1],
      p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]};
    int bi=-1;double bd=1e9;
    for(int i=0;i<48;i++){double d=0;
      for(int c=0;c<4;c++){double dd=fabs(r[c]-EL[i][c]);if(dd>d)d=dd;}
      if(d<bd){bd=d;bi=i;}}
    CAY[a][b]=bi;}
  for(int a=0;a<48;a++){
    const double*p=EL[a];double r[4]={p[0],-p[1],-p[2],-p[3]};
    int bi=-1;double bd=1e9;
    for(int i=0;i<48;i++){double d=0;
      for(int c=0;c<4;c++){double dd=fabs(r[c]-EL[i][c]);if(dd>d)d=dd;}
      if(d<bd){bd=d;bi=i;}}
    INV[a]=bi;}
  for(int a=0;a<96;a++)for(int b=0;b<96;b++){
    BVCAY[a][b]=(CAY[a>>1][b>>1]<<1)|((a^b)&1);}
  for(int a=0;a<96;a++)BVINV[a]=(INV[a>>1]<<1)|(a&1);
  for(int c=0;c<12;c++)BVG[c]=GAUGE[c]<<1;      // flat lift (bvcore: BVG=GAUGE<<1)
}

// ---------- lattice ----------
static int NX,NY,NZ,NSITES;
#define IDX(x,y,z) (((z)*NY+(y))*NX+(x))

typedef struct {
  double mass,heat;          // sealed thermo registers
  uint8_t wall;              // 0 none | 1 parityU | 2 seal
  int32_t head;              // occupant list head (walker idx), -1
} NodeState;
static NodeState*grid=NULL;

typedef struct {
  uint8_t x,y,z,F;
  int8_t prevC;              // channel arrived by (reverse forbidden)
  int8_t rail;               // -1 ergodic | 0..11 pinned channel
  int32_t next;              // next walker at site
  int32_t bond;              // -1 | bondTab handle
} Walker;
static Walker*WK=NULL;
static int NWK,NWKMAX;
static double DRAINED;
static long DENIED,G2U,U2G,SPENT,FAILOPEN;

// cuts on x+0.5 seams: seam s = boundary between x=s and x=s+1
#define MAXCUT 8
static struct{int seam,gate,cost,hot;}CUTS[MAXCUT];
static int NCUT;
// gate: -1 ungated | 0 admit-g | 1 admit-u ; hot: 0|1 which side funds

// ---------- RNG ----------
static uint64_t RNG=0x9e3779b97f4a7c15ull;
static uint64_t xr(void){uint64_t x=RNG;x^=x<<13;x^=x>>7;x^=x<<17;RNG=x;return x;}
static double rf(void){return (xr()>>11)*(1.0/9007199254740992.0);}

// ---------- bondTab (C^4 pair sector) ----------
#define MAXBOND 64
typedef struct{float psi[8];int32_t a,b;}Bond;   // [re,im]x4
static Bond BOND[MAXBOND];
static int NBOND;

// complex 2x2 ops (u6 spinor rep)
static void u6(int g,float M[8]){
  const double*q=EL[g];
  M[0]=q[0];M[1]=q[1]; M[2]=q[2];M[3]=q[3];
  M[4]=-q[2];M[5]=q[3]; M[6]=q[0];M[7]=-q[1];}
// psi -> (U (x) I2) psi  (wing A) or (I2 (x) U) psi (wing B)
static void apply_u6(Bond*b,int g,int wing){
  float U[8];u6(g,U);
  float o[8];memcpy(o,b->psi,sizeof o);
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int r=i*2+j;
    float re=0,im=0;
    for(int k=0;k<2;k++){
      int ur,uc,vidx;
      if(!wing){ur=i;uc=k;vidx=k*2+j;}else{ur=j;uc=k;vidx=i*2+k;}
      re+=U[2*(ur*2+uc)]*o[2*vidx]-U[2*(ur*2+uc)+1]*o[2*vidx+1];
      im+=U[2*(ur*2+uc)]*o[2*vidx+1]+U[2*(ur*2+uc)+1]*o[2*vidx];
    }
    b->psi[2*r]=re;b->psi[2*r+1]=im;
  }
}

// ---------- API ----------
void bravais_init(int nx,int ny,int nz,uint64_t seed){
  build_groups();
  NX=nx;NY=ny;NZ=nz;NSITES=NX*NY*NZ;
  free(grid);free(WK);
  grid=calloc(NSITES,sizeof(NodeState));
  NWKMAX=4096;WK=calloc(NWKMAX,sizeof(Walker));NWK=0;
  for(int i=0;i<NSITES;i++)grid[i].head=-1;
  NCUT=0;NBOND=0;RNG=seed?seed:1;
  DRAINED=0;DENIED=G2U=U2G=SPENT=FAILOPEN=0;
}
void bravais_wall(int x,int type){          // paint a whole x-plane
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)
    if(((x+y+z)&1)==0)grid[IDX(x,y,z)].wall=type;
}
void bravais_cut(int seam,int gate,int cost,int hot){
  CUTS[NCUT++]=(typeof(CUTS[0])){seam,gate,cost,hot};}
int bravais_seed_walker(int x,int y,int z,int F){
  if(NWK>=NWKMAX)return -1;
  Walker*w=&WK[NWK];int k=IDX(x,y,z);
  *w=(Walker){x,y,z,F,-1,-1,grid[k].head,-1};
  grid[k].head=NWK;
  return NWK++;
}
void bravais_heat_range(int x0,int x1,double T){
  for(int i=0;i<NSITES;i++){int x=i%NX;
    if(x>=x0&&x<=x1)grid[i].heat=T;}}

// per-cut heat pools: sums of site heat on the two adjacent planes
static void cut_pools(int seam,double out[2]){
  out[0]=out[1]=0;
  int x2=seam+1<NX?seam+1:0;
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++){
    if(((seam+y+z)&1)==0)out[0]+=grid[IDX(seam,y,z)].heat;
    if(((x2+y+z)&1)==0)out[1]+=grid[IDX(x2,y,z)].heat;}
}
// debit cost from hottest even site on side `side` of seam, credit
// the coldest on the other side — sealed transfer through the gate.
static void pool_xfer(int seam,int hotSide,double cost){
  int xa=hotSide?seam+1:seam; if(xa>=NX)xa-=NX;
  int xb=hotSide?seam:seam+1; if(xb>=NX)xb-=NX;
  int hi=-1,ci=-1;double hmax=-1e18,cmin=1e18;
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++){
    if(((xa+y+z)&1)==0&&grid[IDX(xa,y,z)].heat>hmax){hmax=grid[IDX(xa,y,z)].heat;hi=IDX(xa,y,z);}
    if(((xb+y+z)&1)==0&&grid[IDX(xb,y,z)].heat<cmin){cmin=grid[IDX(xb,y,z)].heat;ci=IDX(xb,y,z);}}
  if(hi>=0&&ci>=0){grid[hi].heat-=cost;grid[ci].heat+=cost;}
}

// ---------- tick phases ----------
static double DRAINED=0;
static void heat_phase(void){                // antisymmetric conduction
  for(int i=0;i<NSITES;i++){
    int x=i%NX,y=(i/NX)%NY,z=i/(NX*NY);
    for(int c=0;c<12;c++){
      int nx=(x+EDGES[c][0]+NX)%NX,ny=(y+EDGES[c][1]+NY)%NY,nz=(z+EDGES[c][2]+NZ)%NZ;
      int j=IDX(nx,ny,nz);if(j<=i)continue;
      double dq=(grid[i].heat-grid[j].heat)*0.0625;
      grid[i].heat-=dq;grid[j].heat+=dq;}
    {double dq=grid[i].heat/128.0;grid[i].heat-=dq;DRAINED+=dq;}
  }
}
static void walker_phase(int biasMilli){(void)biasMilli;
  for(int wi=0;wi<NWK;wi++){
    Walker*w=&WK[wi];
    int c=w->rail>=0?w->rail:(int)(rf()*12);
    if(w->rail<0){for(int t=0;t<12&&c==w->prevC;t++)c=(int)(rf()*12);}
    if(c==w->prevC){w->prevC=-1;continue;}
    int nx=(w->x+EDGES[c][0]+NX)%NX,ny=(w->y+EDGES[c][1]+NY)%NY,nz=(w->z+EDGES[c][2]+NZ)%NZ;
    int k2=IDX(nx,ny,nz);
    int newF=BVCAY[w->F][BVG[c]];
    // ---- link-defect crossing ----
    if(EDGES[c][0]!=0){
      int seam=(w->x==NX-1&&nx==0)||(w->x==0&&nx==NX-1)?NX-1:(w->x<nx?w->x:nx);
      for(int ci=0;ci<NCUT;ci++)if(CUTS[ci].seam==seam){
        int prePar=PAR(newF);
        if(CUTS[ci].gate>=0&&prePar!=CUTS[ci].gate){
          double pools[2];cut_pools(seam,pools);
          int h=CUTS[ci].hot;
          if(pools[h]-pools[h^1]>=CUTS[ci].cost){       // Carnot: gradient funds the refusal
            pool_xfer(seam,h,CUTS[ci].cost);
            DENIED++;SPENT+=CUTS[ci].cost;
            w->prevC=-1;goto denied;}
          FAILOPEN++;
        }
        newF=BVCAY[newF][PE];
        if(prePar)U2G++;else G2U++;
        break;}
    }
    // walls + contact exclusion
    if(grid[k2].wall==2||(grid[k2].wall==1&&PAR(newF)==1))goto denied;
    for(int o=grid[k2].head;o>=0;o=WK[o].next)
      if(WK[o].F==newF)goto denied;
    {int k1=IDX(w->x,w->y,w->z);
     if(grid[k1].head==wi)grid[k1].head=w->next;
     else{int o=grid[k1].head;while(o>=0&&WK[o].next!=wi)o=WK[o].next;
          if(o>=0)WK[o].next=w->next;}
     w->x=nx;w->y=ny;w->z=nz;w->F=newF;
     w->next=grid[k2].head;grid[k2].head=wi;
     w->prevC=c^1;
     if(w->bond>=0){                       // wing transport u6(g_c)
       Bond*b=&BOND[w->bond];
       apply_u6(b,GAUGE[c],b->a==wi?0:1);}}
    continue;
    denied: w->prevC=-1;
  }
}
void bravais_tick(int biasMilli){heat_phase();walker_phase(biasMilli);}

// ---------- pair mint (conjugate birth on opposing rails) ----------
int bravais_mint_pair(int x,int y,int z,int railA,int railB){
  if(NBOND>=MAXBOND)return -1;
  int a=bravais_seed_walker(x,y,z,0),b=bravais_seed_walker(x,y,z,2*1+0);
  // frames: A=(e,g)=0, B=(-e,g)=2 — the conjugate-sheet doublet
  if(a<0||b<0)return -1;
  WK[a].rail=railA;WK[b].rail=railB;
  Bond*bd=&BOND[NBOND];
  memset(bd->psi,0,sizeof bd->psi);
  bd->psi[2]=0.70710678f;bd->psi[4]=-0.70710678f;   // singlet (|01>-|10>)/sqrt2
  bd->a=a;bd->b=b;WK[a].bond=WK[b].bond=NBOND;
  return NBOND++;
}
// E_ab on bond psi with 13-axis alphabet
static void sigm(const double n[3],float M[8]){
  M[0]=n[2];M[1]=0; M[2]=n[0];M[3]=-n[1];
  M[4]=n[0];M[5]=n[1]; M[6]=-n[2];M[7]=0;}
static const double AXES[13][3]={
  {1,0,0},{0,1,0},{0,0,1},{.70710678,.70710678,0},{.70710678,-.70710678,0},
  {.70710678,0,.70710678},{.70710678,0,-.70710678},{0,.70710678,.70710678},
  {0,.70710678,-.70710678},{.57735027,.57735027,.57735027},
  {.57735027,.57735027,-.57735027},{.57735027,-.57735027,.57735027},
  {-.57735027,.57735027,.57735027}};
double bravais_Eab(int bi,int a,int b){
  const float*psi=BOND[bi].psi;
  float A[8],B[8];sigm(AXES[a],A);sigm(AXES[b],B);
  float w[8]={0};
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int r=i*2+j;float re=0,im=0;
    for(int k=0;k<2;k++)for(int l=0;l<2;l++){
      int vi=k*2+l;
      float ar=A[2*(i*2+k)],ai=A[2*(i*2+k)+1];
      float br=B[2*(j*2+l)],bi_=B[2*(j*2+l)+1];
      re+=ar*br*psi[2*vi]-ar*bi_*psi[2*vi+1]-ai*br*psi[2*vi+1]-ai*bi_*psi[2*vi];
      im+=ar*br*psi[2*vi+1]+ar*bi_*psi[2*vi]+ai*br*psi[2*vi]-ai*bi_*psi[2*vi+1];}
    w[2*r]=re;w[2*r+1]=im;}
  double e=0;for(int i=0;i<4;i++)e+=psi[2*i]*w[2*i]+psi[2*i+1]*w[2*i+1];
  return e;}
double bravais_chsh(int bi,const int quad[4]){
  return fabs(bravais_Eab(bi,quad[0],quad[2])+bravais_Eab(bi,quad[0],quad[3])
             +bravais_Eab(bi,quad[1],quad[2])-bravais_Eab(bi,quad[1],quad[3]));}

// ---------- audits ----------
void bravais_ledger(double out[3]){          // mass, heat, drained
  double m=0,h=0;for(int i=0;i<NSITES;i++){m+=grid[i].mass;h+=grid[i].heat;}
  out[0]=m;out[1]=h;out[2]=DRAINED;}
int bravais_census(int x0,int x1,int par){   // walkers on x-range by parity
  int n=0;for(int i=0;i<NWK;i++)
    if(WK[i].x>=x0&&WK[i].x<=x1&&PAR(WK[i].F)==par)n++;
  return n;}
const Walker*bravais_walkers(void){return WK;}
void bravais_stats(long out[5]){out[0]=DENIED;out[1]=G2U;out[2]=U2G;out[3]=SPENT;out[4]=FAILOPEN;}
void bravais_setheat(int x,int y,int z,double T){grid[IDX(x,y,z)].heat=T;}
double bravais_siteheat(int x,int y,int z){return grid[IDX(x,y,z)].heat;}
int bravais_nwk(void){return NWK;}
const double*bravais_EL(int i){return EL[i];}
uint8_t bravais_bmul(int a,int b){return BVCAY[a][b];}
uint8_t bravais_bvg(int c){return BVG[c];}
