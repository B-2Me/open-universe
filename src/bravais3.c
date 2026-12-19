// bravais3.c — Engine v3 kernel (Milestone 2): the unified
// simple-cubic bipartite lattice.
//
// Lineage: bravais.c (v2, 12-edge FCC O_h^D) stays frozen as the
// v1.0.0 Zenodo archival kernel.  v3 keeps the proven primitives —
// the 2O x C2 frame group (96-state BVCAY), link-resident Z2 gauge
// field, exact-integer sealed ledgers — and re-hosts them on the
// 6-edge simple-cubic face-hop stencil measured by
// script/rellink/dirac-minimal.mjs (Arm 2: 16 Weyl nodes, isotropic
// small-k Dirac, 1 hop/tick causal ceiling).
//
// Frame convention (banked in docs/rel-link-1-findings.md, Arm B):
//   2Oh as O_h^D — inversion commutes, P^2=+1; uint8 frame
//   0..95 = 2O x C2, BVCAY/BVINV procedural (rlcore recipe).
//   Cardinal face links carry the 6 axial pi-rotations:
//   GAUGE6 = {+i,-i,+j,-j,+k,-k} = EL[2..7], giving
//   g_c * g_{c^1} = +e, g_c^2 = -e, and square-plaquette
//   holonomy -e (one lap) / +e (two laps) — the same 4pi shield
//   the FCC triangles carried.
//
// Wave sector (spec measured by dirac-clock-int.mjs +
// dirac-minimal.mjs Cell I):
//   int16 chiral bispinor psi[8]/site = [L0 L1 R0 R1] x [re,im],
//   S=16384 fixed point.  Contraction-guarded mass coin (cf,sf)
//   with cf^2+sf^2 <= S^2.  Zero-multiply A2 shift: x/y steps are
//   add/sub + one trunc-to-0 halving, z-step is a pure select;
//   all intermediates fit int32.  Every dropped bit books into the
//   int64 wave_heat partition — the wave sector's own heat ledger.
//   The thermodynamic bath counts int32 quanta; the exchange scale
//   is set by M3's COUPLE_MODE (below): W_QUANT = 1<<shift wave units
//   per thermo quantum, default shift 20 -> one unit-norm site
//   (S^2 = 2^28) = 256 quanta.  couple_phase runs OUTSIDE wave_phase
//   so matter->wave excitation never trips wave_mints; both
//   directions seal the combined ledger
//   (thermo*W_QUANT + wave_E + wave_heat) to resid_total == 0
//   bit-for-bit (cert 11).
//   localTime accumulates |<t_x>+i<t_y>| — the exact discrete
//   1/gamma proper-time density, float-free.
//
// Z2 gauge: defect bit a (a=0,1,2) at site s is the SINGLE
//   canonical store of undirected link {s, s+e_a} — one bit per
//   link, desync impossible by construction.  Crossing amplitudes
//   multiply +-1; the scalar commutes through P_{+-a} so
//   contractivity (dE >= 0) holds on any vison field.  Each cubic
//   link borders exactly 4 square plaquettes — toggling maps
//   v_b -> 4 - v_b, and a site's coboundary (all 6 incident links)
//   flips every plaquette twice: dV = 0 exactly.
//
// Compiled: gcc -O2 bravais3.c test_bravais3.c -lm
#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdio.h>
#include "desc_clean.h"
// ---------- 2O tables (built at init, rlcore recipe — identical
// to bravais.c so the frame semantics port verbatim) ----------
static double EL[48][4];
static uint8_t CAY[48][48], INV[48];
static uint8_t BVCAY[96][96], BVINV[96];
// 6 cardinal face edges, c^1 = opposite
static const int8_t EDGES6[6][3]={
  {1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};
// axial pi-rotations: +i,-i,+j,-j,+k,-k = EL[2..7]
static const uint8_t GAUGE6[6]={2,3,4,5,6,7};
static uint8_t BVG[6];

static void die(const char*m){fprintf(stderr,"bravais3 init assert: %s\n",m);abort();}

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
  for(int a=0;a<96;a++)for(int b=0;b<96;b++)
    BVCAY[a][b]=(CAY[a>>1][b>>1]<<1)|((a^b)&1);
  for(int a=0;a<96;a++)BVINV[a]=(INV[a>>1]<<1)|(a&1);
  for(int c=0;c<6;c++)BVG[c]=GAUGE6[c]<<1;
  // ---- cardinal link-map asserts (spec-sealed at init) ----
  for(int c=0;c<6;c+=2){           // pairs (c, c^1)
    if(CAY[GAUGE6[c]][GAUGE6[c+1]]!=0)die("g_c*g_{c^1} != +e");
    if(CAY[GAUGE6[c]][GAUGE6[c]]!=1)die("g_c^2 != -e");}
  // square plaquette holonomy: +x +y -x -y lap = -e, two laps = +e
  int h=CAY[CAY[CAY[GAUGE6[0]][GAUGE6[2]]][GAUGE6[1]]][GAUGE6[3]];
  if(h!=1)die("square plaquette holonomy != -e");
  if(CAY[h][h]!=0)die("double plaquette holonomy != +e");
}

// ---------- lattice ----------
static int NX,NY,NZ,NSITES;
#define IDX(x,y,z) (((z)*NY+(y))*NX+(x))

typedef struct {
  int16_t  psi[8];      // 16 B: A2 chiral bispinor [L0 L1 R0 R1]x[re,im]
  int32_t  mass;        //  4 B: parked integer matter (M2)
  int32_t  heat;        //  4 B: thermodynamic heat bath (M2 demon)
  uint32_t localTime;   //  4 B: proper-time accumulator = |coh| = 1/gamma
  int32_t  head;        //  4 B: occupant walker list head, -1 (M2)
  uint8_t  defect;      //  1 B: bits 0..2 = +x,+y,+z outbound links
  uint8_t  wall;        //  1 B: 0 none | 1 parityU | 2 seal (M2)
  uint8_t  pad[2];      //  2 B: 4-byte alignment
} NodeState;            // ---- 36 B/site
_Static_assert(sizeof(NodeState)==36,"NodeState must stay 36 bytes");
static NodeState*grid=NULL;
static int16_t*PSI2=NULL;             // shift scratch buffer (double-buffer)

// ---------- RNG ----------
static uint64_t RNG=0x9e3779b97f4a7c15ull;
static uint64_t xr(void){uint64_t x=RNG;x^=x<<13;x^=x>>7;x^=x<<17;RNG=x;return x;}
static double rf(void){return (xr()>>11)*(1.0/9007199254740992.0);}

// ---------- wave sector ----------
#define SWS 16384                     // S = 2^(B-2), B=16
#define WLO (-32767)
#define WHI 32767
static int32_t CF,SF;                 // guarded mass-coin coefficients
static int64_t WHEAT;                 // wave heat partition (int64 ledger)
static int64_t MINDE,MINTS;           // seal telemetry
static int AXC;                       // shift-axis cycle counter 0,1,2
static int AXC_FORCED=-1;             // cert override

void bravais3_setmu(double mu){
  CF=(int32_t)lrint(cos(mu)*SWS);SF=(int32_t)lrint(sin(mu)*SWS);
  while((int64_t)CF*CF+(int64_t)SF*SF>(int64_t)SWS*SWS){
    if(labs(CF)>=labs(SF))CF-=(CF>0?1:-1);else SF-=(SF>0?1:-1);}}

static int32_t cl32(int64_t v){return v<WLO?WLO:v>WHI?WHI:(int32_t)v;}
static int32_t h2(int64_t v){return cl32(v/2);}   // trunc-to-0 halving
static int32_t q3(int64_t v){return cl32(v/SWS);}

static int64_t wave_E(void){
  int64_t e=0;
  for(int i=0;i<NSITES;i++)for(int u=0;u<8;u++){
    int32_t v=grid[i].psi[u];e+=(int64_t)v*v;}
  return e;}

// mass coin: 2x2 in (L,R) per spin component, trunc-to-0, clamped
static void wave_coin(void){
  for(int s=0;s<NSITES;s++){int16_t*p=grid[s].psi;
    for(int t=0;t<4;t+=2){
      int32_t lr=p[t],li=p[t+1],rr=p[4+t],ri=p[4+t+1];
      p[t]  =(int16_t)q3((int64_t)CF*lr+(int64_t)SF*ri);
      p[t+1]=(int16_t)q3((int64_t)CF*li-(int64_t)SF*rr);
      p[4+t]=(int16_t)q3((int64_t)CF*rr+(int64_t)SF*li);
      p[4+t+1]=(int16_t)q3((int64_t)CF*ri-(int64_t)SF*lr);}}}

// face-hop shift along axis a.  Canonical defect bits: amplitude
// arriving from s-e_a crossed link {s-e_a,s} -> bit a at mi;
// amplitude from s+e_a crossed {s,s+e_a} -> bit a at s.
// Sign multiplies commute through P_{+-a}: contractivity intact.
static void wave_shift(int a){
  const int8_t*e=EDGES6[2*a];           // +a direction only
  for(int s=0;s<NSITES;s++){
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    int mx=(x-e[0]+NX)%NX,my=(y-e[1]+NY)%NY,mz=(z-e[2]+NZ)%NZ;
    int px=(x+e[0]+NX)%NX,py=(y+e[1]+NY)%NY,pz=(z+e[2]+NZ)%NZ;
    int mi=IDX(mx,my,mz),pi=IDX(px,py,pz);
    int sm=(grid[mi].defect>>a)&1?-1:1;   // link {mi,s}
    int sp=(grid[s ].defect>>a)&1?-1:1;   // link {s,pi}
    const int16_t*um=grid[mi].psi,*wp=grid[pi].psi;
    int16_t*o=PSI2+8*s;
    for(int blk=0;blk<2;blk++){           // blk0=L: P+ from mi, P- from pi
      int b4=blk*4;                       // blk1=R: swapped
      int32_t u0r=um[b4],u0i=um[b4+1],u1r=um[b4+2],u1i=um[b4+3];
      int32_t w0r=wp[b4],w0i=wp[b4+1],w1r=wp[b4+2],w1i=wp[b4+3];
      int32_t o0r,o0i,o1r,o1i;
      if(a==0){                           // sigma_x
        if(blk==0){o0r=h2(sm*(u0r+u1r)+sp*(w0r-w1r));
                   o0i=h2(sm*(u0i+u1i)+sp*(w0i-w1i));
                   o1r=h2(sm*(u0r+u1r)-sp*(w0r-w1r));
                   o1i=h2(sm*(u0i+u1i)-sp*(w0i-w1i));}
        else{o0r=h2(sm*(u0r-u1r)+sp*(w0r+w1r));
             o0i=h2(sm*(u0i-u1i)+sp*(w0i+w1i));
             o1r=h2(-sm*(u0r-u1r)+sp*(w0r+w1r));
             o1i=h2(-sm*(u0i-u1i)+sp*(w0i+w1i));}
      }else if(a==1){                     // sigma_y (re,im swaps for +-i)
        if(blk==0){o0r=h2(sm*(u0r+u1i)+sp*(w0r-w1i));
                   o0i=h2(sm*(u0i-u1r)+sp*(w0i+w1r));
                   o1r=h2(sm*(u1r-u0i)+sp*(w1r+w0i));
                   o1i=h2(sm*(u0r+u1i)+sp*(w1i-w0r));}
        else{o0r=h2(sm*(u0r-u1i)+sp*(w0r+w1i));
             o0i=h2(sm*(u0i+u1r)+sp*(w0i-w1r));
             o1r=h2(sm*(u1r+u0i)+sp*(w1r-w0i));
             o1i=h2(-sm*(u0r-u1i)+sp*(w1i+w0r));}
      }else{                              // sigma_z: pure select + sign
        if(blk==0){o0r=sm*u0r;o0i=sm*u0i;o1r=sp*w1r;o1i=sp*w1i;}
        else{o0r=sp*w0r;o0i=sp*w0i;o1r=sm*u1r;o1i=sm*u1i;}
      }
      o[b4]=cl32(o0r);o[b4+1]=cl32(o0i);o[b4+2]=cl32(o1r);o[b4+3]=cl32(o1i);}}
  for(int s=0;s<NSITES;s++)memcpy(grid[s].psi,PSI2+8*s,16);
}

// integer isqrt (localTime accumulator)
static uint32_t isqrt64(uint64_t v){
  uint64_t r=0,b=1ull<<62;
  while(b>v)b>>=2;
  while(b){if(v>=r+b){v-=r+b;r=(r>>1)+b;}else r>>=1;b>>=2;}
  return (uint32_t)r;}

// |<t_x>+i<t_y>| per site, float-free:
//   xr = 2 Re sum L*_c R_c, xi = 2 Im sum L*_c R_c  (int64 exact)
// accumulate isqrt((xr/S)^2 + (xi/S)^2)  ->  1/gamma density
static void lt_accum(void){
  for(int s=0;s<NSITES;s++){const int16_t*p=grid[s].psi;
    int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                  +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                  +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    int64_t ar=xr2>>14,ai=xi2>>14;
    uint32_t d=isqrt64((uint64_t)(ar*ar)+(uint64_t)(ai*ai));
    if(UINT32_MAX-grid[s].localTime<d)grid[s].localTime=UINT32_MAX;
    else grid[s].localTime+=d;}}

// ---------- walkers (M2 port: O_h^D frame sector, 6 channels) ----------
// Channel c: 0..5 = EDGES6 pairs (c^1 = opposite).  Defect reads are
// canonical: for even c the +a link bit lives at the DEPARTURE site,
// for odd c at the DESTINATION site (single store, no mirrors).
typedef struct {
  uint8_t x,y,z,F;
  int8_t prevC;              // channel arrived by (reverse forbidden)
  int8_t dir;                // -1 ergodic | 0..5 inertial channel
  int16_t mass;              // carried mass -> rest energy E0 = mass*MH_RATIO
  int32_t ke;                // kinetic energy, 1:1 heat units
  uint32_t acc;              // fixed-point hop accumulator (16.16)
  int32_t next;              // next walker at site
  int32_t bond;              // -1 | bondTab handle
} Walker;
static Walker*WK=NULL;
static int NWK,NWKMAX;
static int64_t DRAINED;
static int64_t DENIED,G2U,U2G,SPENT,FAILOPEN;
static int EXCH_MODE=0,SWAP_MODE=0;
/* descriptor sector (defined below walker_phase — the contact
 * sites call into it) */
static int DESC_MODE=0;
static uint8_t (*DCREC)[DC_BYTES];
static int16_t *DSPAIR;
static int *DCKICKS;
static void dc_mint_singlet(int wiA,int wiB);
static int dc_swap(int wiB,int wiC);
#define PE 1
#define PAR(f) ((f)&1)
#define MH_RATIO 8

// cuts on x+0.5 seams: only channels 0,1 cross them on the cubic
#define MAXCUT 8
static struct{int seam,gate,cost,hot;}CUTS[MAXCUT];
static int NCUT;

// ---------- bondTab (C^4 pair sector — channel-agnostic, verbatim
// from bravais.c: spinor space doesn't see the lattice) ----------
#define MAXBOND 64
typedef struct{float psi[8];int32_t a,b;int32_t active,bsm;
  int32_t zE;
  float psi8[16];
  int32_t recK,recK2,recMu,recWi;
  int16_t recC,recSl,recBit,recOn;}Bond;
static Bond BOND[MAXBOND];
static int NBOND;
static int BSMLAST=-1,BSMN[4];
static int mint_contact(int ai,int bi);
static int swap_contact(int wiB,int wiC);
static int link_visons(int k,int a);
static void toggle_canon(int k,int c);
int32_t bravais3_link_get_dir(int x,int y,int z,int a,int dir);
static int E_VISON=8;
static int GAUGE_MODE=0;
static int MU=0;
static int bond_alloc(void){
  int i;
  for(i=0;i<NBOND;i++)if(!BOND[i].active)break;
  if(i==NBOND){if(NBOND>=MAXBOND)return -1;i=NBOND++;}
  BOND[i].active=1;BOND[i].bsm=-1;BOND[i].zE=0;BOND[i].recOn=0;
  return i;
}
static void u6(int g,float M[8]){
  const double*q=EL[g];
  M[0]=q[0];M[1]=q[1]; M[2]=q[2];M[3]=q[3];
  M[4]=-q[2];M[5]=q[3]; M[6]=q[0];M[7]=-q[1];}
static void apply_u6_psi(float*psi,int g,int wing){
  float U[8];u6(g,U);
  float o[8];memcpy(o,psi,sizeof o);
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int r=i*2+j;
    float re=0,im=0;
    for(int k=0;k<2;k++){
      int ur,uc,vidx;
      if(!wing){ur=i;uc=k;vidx=k*2+j;}else{ur=j;uc=k;vidx=i*2+k;}
      re+=U[2*(ur*2+uc)]*o[2*vidx]-U[2*(ur*2+uc)+1]*o[2*vidx+1];
      im+=U[2*(ur*2+uc)]*o[2*vidx+1]+U[2*(ur*2+uc)+1]*o[2*vidx];
    }
    psi[2*r]=re;psi[2*r+1]=im;
  }
}
static void apply_u6(Bond*b,int g,int wing){
  apply_u6_psi(b->psi,g,wing);}

static void sigm(const double n[3],float M[8]){
  M[0]=n[2];M[1]=0; M[2]=n[0];M[3]=-n[1];
  M[4]=n[0];M[5]=n[1]; M[6]=-n[2];M[7]=0;}
static double slot_proj(const Bond*b,int slot,const double n[3]){
  float M[8];sigm(n,M);double s=0;
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    float ar=b->psi[2*(i*2+j)],ai=b->psi[2*(i*2+j)+1];
    for(int k=0;k<2;k++){
      int vi=slot?(i*2+k):(k*2+j);
      int ui=slot?j:i;
      float sr=M[2*(ui*2+k)],si=M[2*(ui*2+k)+1];
      float br=b->psi[2*vi],bi_=b->psi[2*vi+1];
      s+=(ar*sr+ai*si)*br-(ar*si-ai*sr)*bi_;}}
  return s;}
static void project_slot(Bond*b,int slot,const double n[3],int plus){
  float M[8];sigm(n,M);float P[8];
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int r=i*2+j;
    P[2*r]  =0.5f*((i==j?1.f:0.f)+(plus?M[2*r]:-M[2*r]));
    P[2*r+1]=0.5f*(plus?M[2*r+1]:-M[2*r+1]);}
  float o[8];memcpy(o,b->psi,sizeof o);double nrm=0;
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int r=i*2+j;float re=0,im=0;
    for(int k=0;k<2;k++){
      int pr,pc,vi;
      if(!slot){pr=i;pc=k;vi=k*2+j;}else{pr=j;pc=k;vi=i*2+k;}
      re+=P[2*(pr*2+pc)]*o[2*vi]-P[2*(pr*2+pc)+1]*o[2*vi+1];
      im+=P[2*(pr*2+pc)]*o[2*vi+1]+P[2*(pr*2+pc)+1]*o[2*vi];}
    b->psi[2*r]=re;b->psi[2*r+1]=im;nrm+=re*re+im*im;}
  if(nrm>1e-12){float s=(float)(1.0/sqrt(nrm));
    for(int i=0;i<8;i++)b->psi[i]*=s;}}
static void resolve_rec(Bond*b){
  if(!b->recOn)return;
  if(b->recOn==2){
    double p0=0,p1=0;
    for(int i=0;i<8;i++){p0+=(double)b->psi8[i]*b->psi8[i];
      p1+=(double)b->psi8[8+i]*b->psi8[8+i];}
    Walker*w=&WK[b->recWi];
    uint64_t h=0x9e3779b97f4a7c15ull;
    h^=(uint64_t)b->recK;
    h=(h^(h>>33))*0xff51afd7ed558ccdull;
    h^=(uint64_t)grid[b->recK].defect;
    h^=(uint64_t)grid[b->recK2].defect<<16;
    h^=(uint64_t)w->F<<24;
    h^=(uint64_t)(w->prevC+2)<<40;
    h=(h^(h>>33))*0xc4ceb9fe1a85ec53ull;
    h^=h>>33;
    double roll=(h>>11)*(1.0/9007199254740992.0);
    int bit=(p0+p1>0&&roll<p0/(p0+p1))?0:1;
    const float*src=bit?b->psi8+8:b->psi8;
    double nrm=0;
    for(int i=0;i<8;i++){b->psi[i]=src[i];nrm+=(double)src[i]*src[i];}
    if(nrm>1e-12){float s=(float)(1.0/sqrt(nrm));
      for(int i=0;i<8;i++)b->psi[i]*=s;}
    b->recOn=0;
    int zN=bit?b->recMu:-b->recMu;
    int sgD=zN-b->zE;b->zE=zN;
    if(!bit){
      int cs=(b->recC&1)?b->recK2:b->recK;   // canonical site
      int dE=(4-2*link_visons(cs,b->recC>>1))*E_VISON;
      toggle_canon(b->recK,b->recC);
      if(dE>0){w->ke-=dE;
        if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
      else if(dE<0){if(w->dir>=0)w->ke+=-dE;
        else grid[IDX(w->x,w->y,w->z)].heat+=-dE;}}
    if(sgD>0){w->ke-=sgD;
      if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
    else if(sgD<0){if(w->dir>=0)w->ke+=-sgD;
      else grid[IDX(w->x,w->y,w->z)].heat+=-sgD;}
    return;}
  b->recOn=0;
  int cur=bravais3_link_get_dir(b->recK%NX,(b->recK/NX)%NY,
            b->recK/(NX*NY),b->recC>>1,b->recC&1?-1:1);
  if(cur==b->recBit){const double*q=EL[GAUGE6[b->recC]];
    double n[3]={q[3],q[2],q[1]};
    project_slot(b,b->recSl,n,cur==0);}}

// ---------- tick phases ----------
static void heat_phase(void){                // antisymmetric conduction
  for(int i=0;i<NSITES;i++){                 // canonical links only
    int x=i%NX,y=(i/NX)%NY,z=i/(NX*NY);
    for(int a=0;a<3;a++){
      int nx=(x+EDGES6[2*a][0]+NX)%NX,ny=(y+EDGES6[2*a][1]+NY)%NY,
          nz=(z+EDGES6[2*a][2]+NZ)%NZ;
      int j=IDX(nx,ny,nz);
      int64_t d=(int64_t)grid[i].heat-grid[j].heat;
      int32_t dq=(int32_t)(d/16);
      grid[i].heat-=dq;grid[j].heat+=dq;}
    {int32_t dq=grid[i].heat>>7;grid[i].heat-=dq;DRAINED+=dq;}
  }
}
static uint32_t hop_rate(const Walker*w){
  if(w->ke<=0)return 0;
  double E0=(double)w->mass*MH_RATIO;
  double E=(double)w->ke+E0;
  double v=sqrt((double)w->ke*((double)w->ke+2.0*E0))/E;
  if(v>1.0)v=1.0;
  return (uint32_t)(v*65536.0);
}
// canonical defect bit of the link channel c crosses out of site k1:
// even c -> bit c/2 at k1; odd c -> bit c/2 at the neighbor k1+e_c
static int xdef(int k1,int c){
  if(c&1){int x=k1%NX,y=(k1/NX)%NY,z=k1/(NX*NY);
    int nx=(x+EDGES6[c][0]+NX)%NX,ny=(y+EDGES6[c][1]+NY)%NY,
        nz=(z+EDGES6[c][2]+NZ)%NZ;
    return (grid[IDX(nx,ny,nz)].defect>>(c>>1))&1;}
  return (grid[k1].defect>>(c>>1))&1;}
static void toggle_canon(int k,int c){
  int a=c>>1;
  if(c&1){int x=k%NX,y=(k/NX)%NY,z=k/(NX*NY);
    int nx=(x+EDGES6[c][0]+NX)%NX,ny=(y+EDGES6[c][1]+NY)%NY,
        nz=(z+EDGES6[c][2]+NZ)%NZ;
    grid[IDX(nx,ny,nz)].defect^=(uint8_t)(1u<<a);}
  else grid[k].defect^=(uint8_t)(1u<<a);}

static void walker_phase(void){
  for(int wi=0;wi<NWK;wi++){
    Walker*w=&WK[wi];
    int c;
    if(w->dir>=0){
      w->acc+=hop_rate(w);
      if(w->acc<65536)continue;
      w->acc-=65536;
      c=w->dir;
    }else{
      c=(int)(rf()*6);
      for(int t=0;t<6&&c==w->prevC;t++)c=(int)(rf()*6);
    }
    if(c==w->prevC){w->prevC=-1;continue;}
    int nx=(w->x+EDGES6[c][0]+NX)%NX,ny=(w->y+EDGES6[c][1]+NY)%NY,
        nz=(w->z+EDGES6[c][2]+NZ)%NZ;
    int k2=IDX(nx,ny,nz);
    int newF=BVCAY[w->F][BVG[c]];
    // ---- link-defect crossing ----
    if(EDGES6[c][0]!=0){                    // x-seams: channels 0,1
      int seam=(w->x==NX-1&&nx==0)||(w->x==0&&nx==NX-1)?NX-1:
               (w->x<nx?w->x:nx);
      for(int ci=0;ci<NCUT;ci++)if(CUTS[ci].seam==seam){
        int prePar=PAR(newF);
        if(CUTS[ci].gate>=0&&prePar!=CUTS[ci].gate){
          int self=IDX(w->x,w->y,w->z);
          int srcOnLowSide=(w->x==seam);
          int khot=(srcOnLowSide^CUTS[ci].hot)?self:k2;
          int kcold=(khot==self)?k2:self;
          if(grid[khot].heat-grid[kcold].heat>=CUTS[ci].cost
             &&grid[khot].heat>=CUTS[ci].cost){
            grid[khot].heat-=CUTS[ci].cost;
            grid[kcold].heat+=CUTS[ci].cost;
            DENIED++;SPENT+=CUTS[ci].cost;
            w->prevC=-1;goto denied;}
          FAILOPEN++;
        }
        newF=BVCAY[newF][PE];
        if(prePar)U2G++;else G2U++;
        break;}
    }
    int k1=IDX(w->x,w->y,w->z);
    int dbit=xdef(k1,c);                     // canonical link bit
    if(GAUGE_MODE==9)
      for(int j=0;j<NBOND;j++)
        if(BOND[j].recOn==2&&
           ((BOND[j].recK==k1&&BOND[j].recC==c)
            ||(BOND[j].recK2==k1&&BOND[j].recC==(c^1))))
          resolve_rec(&BOND[j]);
    if(dbit)newF=BVCAY[newF][PE];
    if(GAUGE_MODE==2&&dbit&&PAR(newF)&&w->ke<MU)goto denied;
    int sgD=0,sgZn=0,sgSl=0,sgOn=0,sgMu=0;double sgN[3]={0,0,0};
    if(GAUGE_MODE>=3&&w->bond>=0&&dbit){
      Bond*b=&BOND[w->bond];
      if(GAUGE_MODE>=8)resolve_rec(b);
      const double*q=EL[GAUGE6[c]];
      sgN[0]=q[3];sgN[1]=q[2];sgN[2]=q[1];
      sgSl=(b->a==wi)?0:1;
      sgMu=MU;
      if(GAUGE_MODE>=4){int vb=link_visons((c&1)?k2:k1,c>>1);
        if(GAUGE_MODE==4||GAUGE_MODE>=7){
          sgMu=(4-2*vb)*E_VISON;if(sgMu<0)sgMu=-sgMu;}
        else if(GAUGE_MODE==5)sgMu=vb*E_VISON;
        else sgMu=(4-vb)*E_VISON;}
      if(sgMu>0){
        double s=0;
        if(GAUGE_MODE==9){
          int costA=sgMu-b->zE;
          if(costA>0&&w->ke<costA)goto denied;
          sgOn=1;
          goto sgDone;}
        s=slot_proj(b,sgSl,sgN);
        double roll;
        if(GAUGE_MODE>=7){
          uint64_t h=0x9e3779b97f4a7c15ull;
          h^=(uint64_t)k1;
          h=(h^(h>>33))*0xff51afd7ed558ccdull;
          h^=(uint64_t)grid[k1].defect;
          h^=(uint64_t)grid[k2].defect<<16;
          h^=(uint64_t)w->F<<24;
          h^=(uint64_t)(w->prevC+2)<<40;
          h=(h^(h>>33))*0xc4ceb9fe1a85ec53ull;
          h^=h>>33;
          roll=(h>>11)*(1.0/9007199254740992.0);}
        else roll=rf();
        sgZn=(roll<(1.0+s)*0.5)?-sgMu:sgMu;
        sgD=sgZn-b->zE;
        if(sgD>0&&w->ke<sgD)goto denied;
        sgOn=1;}sgDone:;}
    if(grid[k2].wall==2||(grid[k2].wall==1&&PAR(newF)==1))goto denied;
    for(int o=grid[k2].head;o>=0;o=WK[o].next)
      if(WK[o].F==newF)goto denied;
    {
     if(grid[k1].head==wi)grid[k1].head=w->next;
     else{int o=grid[k1].head;while(o>=0&&WK[o].next!=wi)o=WK[o].next;
          if(o>=0)WK[o].next=w->next;}
     /* descriptor parallel transport: the record's world-frame
      * content is invariant, so on a frame advance it re-expresses
      * into the new local frame — lift by f_old (pull), re-store by
      * f_new^-1. Without this the measured correlation tumbles
      * with the carrier (a rotated-singlet read). */
     if(DESC_MODE&&newF!=w->F
        &&(DCREC[wi][0]|DCREC[wi][1]|DCREC[wi][2])){
        dc_frame_rotate(DCREC[wi],w->F>>1);
        dc_frame_rotate(DCREC[wi],INV[newF>>1]);}
     w->x=nx;w->y=ny;w->z=nz;w->F=newF;
     w->next=grid[k2].head;grid[k2].head=wi;
     w->prevC=c^1;
     if(GAUGE_MODE){
       if(GAUGE_MODE==2&&dbit){
         if(PAR(w->F)){w->ke-=MU;
           if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
         else if(w->dir>=0)w->ke+=MU;
         else grid[k2].heat+=MU;}
       int vb=link_visons((c&1)?k2:k1,c>>1);
       int dE=(4-2*vb)*E_VISON;
       if(GAUGE_MODE==9&&w->bond>=0){Bond*pb=&BOND[w->bond];
         int need=pb->recMu-pb->zE;
         if(pb->recOn==2&&wi==pb->recWi
            &&dE>0&&w->ke-dE<need)
           resolve_rec(pb);}
       int wasDef=dbit;
       int doT=1;
       if(GAUGE_MODE>=7&&wasDef&&sgOn
          &&(sgZn>0||GAUGE_MODE==9))doT=0;
       if(doT&&(dE<=0||w->ke>=dE)){
         toggle_canon(k1,c);
         if(dE>0){w->ke-=dE;
           if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
         else if(dE<0){
           if(w->dir>=0)w->ke+=-dE;
           else grid[k2].heat+=-dE;}}
       if(GAUGE_MODE==8&&wasDef&&sgOn){
         Bond*rb=&BOND[w->bond];
         rb->recOn=1;rb->recK=k1;rb->recC=c;
         rb->recSl=sgSl;
         rb->recBit=xdef(k1,c);}
       if(GAUGE_MODE==9&&wasDef&&sgOn){
         Bond*rb=&BOND[w->bond];
         float M[8],P0[8],P1[8];sigm(sgN,M);
         for(int i=0;i<2;i++)for(int j=0;j<2;j++){
           int r=i*2+j;
           P0[2*r]  =0.5f*((i==j?1.f:0.f)+M[2*r]);
           P0[2*r+1]=0.5f*M[2*r+1];
           P1[2*r]  =0.5f*((i==j?1.f:0.f)-M[2*r]);
           P1[2*r+1]=-0.5f*M[2*r+1];}
         for(int i=0;i<2;i++)for(int j=0;j<2;j++){
           int r=i*2+j;float re0=0,im0=0,re1=0,im1=0;
           for(int k=0;k<2;k++){
             int pr,pc,vi;
             if(!sgSl){pr=i;pc=k;vi=k*2+j;}else{pr=j;pc=k;vi=i*2+k;}
             re0+=P0[2*(pr*2+pc)]*rb->psi[2*vi]
                 -P0[2*(pr*2+pc)+1]*rb->psi[2*vi+1];
             im0+=P0[2*(pr*2+pc)]*rb->psi[2*vi+1]
                 +P0[2*(pr*2+pc)+1]*rb->psi[2*vi];
             re1+=P1[2*(pr*2+pc)]*rb->psi[2*vi]
                 -P1[2*(pr*2+pc)+1]*rb->psi[2*vi+1];
             im1+=P1[2*(pr*2+pc)]*rb->psi[2*vi+1]
                 +P1[2*(pr*2+pc)+1]*rb->psi[2*vi];}
           rb->psi8[2*r]=re0;rb->psi8[2*r+1]=im0;
           rb->psi8[8+2*r]=re1;rb->psi8[8+2*r+1]=im1;}
         rb->recOn=2;rb->recK=k1;rb->recK2=k2;rb->recC=c;
         rb->recSl=sgSl;rb->recMu=sgMu;rb->recWi=wi;}}
     if(w->bond>=0){
       Bond*b=&BOND[w->bond];
       int sl=(b->a==wi)?0:1;
       apply_u6(b,GAUGE6[c],sl);
       if(b->recOn==2){
         apply_u6_psi(b->psi8,GAUGE6[c],sl);
         apply_u6_psi(b->psi8+8,GAUGE6[c],sl);}}
     if(sgOn&&GAUGE_MODE!=9){
       Bond*b=&BOND[w->bond];
       if(GAUGE_MODE!=8)
         project_slot(b,sgSl,sgN,sgZn<0);
       b->zE=sgZn;
       if(sgD>0){w->ke-=sgD;
         if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
       else if(sgD<0){
         if(w->dir>=0)w->ke+=-sgD;
         else grid[k2].heat+=-sgD;}}
     if(EXCH_MODE&&w->bond<0&&!(DESC_MODE&2))
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&WK[o].bond<0){mint_contact(o,wi);break;}
     if(SWAP_MODE&&w->bond>=0&&!(DESC_MODE&2))
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&WK[o].bond>=0&&WK[o].bond!=w->bond){
           swap_contact(wi,o);break;}}
     /* descriptor path (DESC_MODE bit1): the same contact events,
      * resolved on the records — EXCH mints a birth-tag singlet,
      * SWAP heralds a BSM + Pauli correction onto the remote
      * wings. bondTab untouched. Runs OUTSIDE the GAUGE_MODE gate —
      * the descriptor sector carries no gauge machinery. */
     if(EXCH_MODE&&(DESC_MODE&2)&&DSPAIR[wi]<0)
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&DSPAIR[o]<0){dc_mint_singlet(o,wi);break;}
     if(SWAP_MODE&&(DESC_MODE&2)&&DSPAIR[wi]>=0)
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&DSPAIR[o]>=0&&DSPAIR[o]!=wi){
           dc_swap(wi,o);break;}
    continue;
    denied:
      if(GAUGE_MODE==9&&w->bond>=0){
        Bond*db=&BOND[w->bond];
        if(db->recOn==2&&db->recWi==wi)resolve_rec(db);}
      grid[IDX(w->x,w->y,w->z)].heat+=w->ke;
      w->ke=0;w->dir=-1;w->acc=0;w->prevC=-1;
  }
}

static void wave_phase(void){
  int64_t e0=wave_E();
  wave_coin();
  wave_shift(AXC_FORCED>=0?AXC_FORCED:AXC%3);
  AXC++;
  int64_t dE=e0-wave_E();
  WHEAT+=dE;if(dE<0)MINTS++;if(dE<MINDE)MINDE=dE;
  lt_accum();}

// ---------- M3: two-way wave<->matter coupling ----------
// Exact integer exchange scale: W_QUANT wave-energy units per
// thermo quantum.  One unit-norm site (S^2 = 2^28) maps to 256
// quanta — the walker/vison scale (4*E_v = 32, MPAIR*8 = 256).
//   E_wave + WHEAT + mass*MH_RATIO + heat + drained + ke + vison_E
//   + bond_E == const        resid_total == 0 bit-for-bit.
static int COUPLE_MODE=0;     // 0 off | bit0 wave->matter | bit1 matter->wave
static int64_t W_QUANT=1LL<<20;
static int C_ATTEN=0;         // damp factor atten/SWS; 0 = full absorption
static int EMIT_RATE=4;       // thermo quanta/tick a parked walker radiates
void bravais3_couple_mode(int mode,int shift){
  COUPLE_MODE=mode;if(shift>0)W_QUANT=1LL<<shift;}
void bravais3_couple_atten(int a){if(a>=0&&a<SWS)C_ATTEN=a;}
void bravais3_couple_emit(int r){if(r>0)EMIT_RATE=r;}
double bravais3_couple_get(int what){
  return what==0?(double)W_QUANT:what==1?(double)C_ATTEN:
         what==2?(double)EMIT_RATE:(double)COUPLE_MODE;}

static void couple_phase(void){
  if(!COUPLE_MODE)return;
  for(int wi=0;wi<NWK;wi++){
    Walker*w=&WK[wi];
    int k=IDX(w->x,w->y,w->z);
    // wave -> matter: walker casts a shadow — contractive local
    // damping converts dropped wave energy into ke (or the site
    // heat bath for an ergodic/parked walker).  rem < W_QUANT is
    // booked to WHEAT so the combined ledger seals exactly.
    if(COUPLE_MODE&1){
      int64_t Es=0;
      for(int u=0;u<8;u++){int32_t v=grid[k].psi[u];Es+=(int64_t)v*v;}
      if(Es>0){
        for(int u=0;u<8;u++)
          grid[k].psi[u]=(int16_t)((int64_t)grid[k].psi[u]*C_ATTEN/SWS);
        int64_t Es2=0;
        for(int u=0;u<8;u++){int32_t v=grid[k].psi[u];Es2+=(int64_t)v*v;}
        int64_t dE=Es-Es2;                    // >=0: |atten|<SWS contractive
        int64_t dk=dE/W_QUANT,rem=dE-dk*W_QUANT;
        WHEAT+=rem;
        if(w->dir>=0)w->ke+=(int32_t)dk;
        else grid[k].heat+=(int32_t)dk;}}
    // matter -> wave: a walker sitting on a hot site radiates local
    // heat into the parity-aligned spinor component (moving walkers
    // sip; a stalled/parked walker glows until the site cools).
    // isqrt64 floors so actual_dE <= budget; WHI clamp refunds whole
    // unused quanta; rem < W_QUANT seals the exchange exactly.
    if(COUPLE_MODE&2&&grid[k].heat>0){
      int dk=grid[k].heat<EMIT_RATE?(int)grid[k].heat:EMIT_RATE;
      grid[k].heat-=dk;
      int64_t budget=(int64_t)dk*W_QUANT;
      int u=PAR(w->F)?4:0;
      int64_t v0=grid[k].psi[u];
      int64_t v1=(int64_t)isqrt64((uint64_t)(v0*v0+budget));
      if(v1>WHI)v1=WHI;
      int64_t aE=v1*v1-v0*v0,unspent=budget-aE;
      int32_t refund=(int32_t)(unspent/W_QUANT);
      int64_t rem=unspent-(int64_t)refund*W_QUANT;
      grid[k].psi[u]=(int16_t)v1;
      grid[k].heat+=refund;
      WHEAT+=rem;}}
}

// ---------- descriptor sector (desc_clean synthesis) ----------
// Per-walker 256B contractive relational record — Q1.14 Heisenberg
// polynomial over Pauli words on birth/bath tags (desc_clean.[ch]).
// Side-table indexed by walker id: Walker and the 36B NodeState are
// untouched. The record is stored in the carrier's LOCAL frame —
// w->F>>1 (the 2O part; the C2 parity is invisible to axial-vector
// conjugation) is the frame argument every dc_* call takes, so a
// hop needs NO record action: F advances via BVCAY and world-axis
// kicks/contracts map through ROT[F>>1] automatically.
//
//   DESC_MODE bit0 (1): records live — mint/get/contract/decoh API.
//   DESC_MODE bit1 (2): contract-mediated bonds — the EXCH/SWAP
//     contact sites mint/evaluate descriptor pairs via dc_birth_tag
//     + dc_contract INSTEAD of bondTab (which stays whole as the
//     legacy float-psi A/B control).
//   DESC_DECOH: v&255 = kick angle (1/256 turns), (v>>8)&3 = mode
//     (1 = world-Z dephase, 2 = isotropic 3-axis) — same dial
//     encoding as moore26's qDescDecoh. Evicted norm^2 banks
//     unshifted amp^2 to DCEV87 — pure entropy accounting, NEVER
//     booked into the thermo/wave_heat energy seal.
static uint64_t DCEV87;
static int DESC_DECOH=0;
static uint32_t DCBIRTH=0;
static int DBLAST=-1, DBN[4];

static void dc_radd(DCRec *r,int blk,int32_t amp,uint32_t w){
  if(!amp)return;
  for(int i=0;i<r->n;i++)
    if(r->t[i].blk==blk&&r->t[i].w==w){
      int64_t a=(int64_t)r->t[i].amp+amp;
      r->t[i].amp=(int32_t)(a>32767?32767:a<-32768?-32768:a);return;}
  r->t[r->n].blk=(int8_t)blk;r->t[r->n].amp=amp;r->t[r->n].w=w;r->n++;
}
/* Y block = i*(X block)*(Z block) — the su(2) closure on the minted
 * terms (test_desc_clean's mkY, verbatim). */
static void dc_mkY(DCRec *r){
  DCTerm xt[DC_NSLOTS],zb[DC_NSLOTS];int nx=0,nz=0;
  for(int i=0;i<r->n;i++)if(r->t[i].blk==0)xt[nx++]=r->t[i];
  for(int i=0;i<r->n;i++)if(r->t[i].blk==2)zb[nz++]=r->t[i];
  for(int i=0;i<nx;i++)for(int j=0;j<nz;j++){
      int ph;uint32_t w=dc_wmul(xt[i].w,zb[j].w,&ph);
      int sgn=(ph==3)?1:(ph==1)?-1:0;
      if(!sgn)continue;
      int64_t a=((int64_t)xt[i].amp*zb[j].amp)/DC_Q14;
      dc_radd(r,1,(int32_t)(sgn*a),w);}
}
/* |Psi-> singlet on shared birth tags l1,l2 — A.Z=X1, A.X=Z1 X2,
 * B.Z=-(X1 Z2), B.X=-X2 (dc_contract -> -12, the certified mint).
 * Written in each carrier's LOCAL frame. */
static void dc_mint_singlet(int wiA,int wiB){
  DCRec A,B;memset(&A,0,sizeof A);memset(&B,0,sizeof B);
  A.flags=B.flags=1;
  const Walker*wA=&WK[wiA];
  uint32_t site=(uint32_t)IDX(wA->x,wA->y,wA->z);
  uint16_t l1=dc_birth_tag(site,DCBIRTH++),
           l2=dc_birth_tag(site,DCBIRTH++);
  while(l2==l1)l2=dc_birth_tag(site,DCBIRTH++);
  int s1=dc_dict_slot(&A,l1),s2=dc_dict_slot(&A,l2);
  dc_radd(&A,2,DC_Q14,(uint32_t)1<<(2*s1));
  dc_radd(&A,0,DC_Q14,((uint32_t)3<<(2*s1))|((uint32_t)1<<(2*s2)));
  int t1=dc_dict_slot(&B,l1),t2=dc_dict_slot(&B,l2);
  dc_radd(&B,2,-DC_Q14,((uint32_t)1<<(2*t1))|((uint32_t)3<<(2*t2)));
  dc_radd(&B,0,-DC_Q14,(uint32_t)1<<(2*t2));
  dc_mkY(&A);dc_mkY(&B);
  /* the world-frame singlet written above must be conjugated into
   * each carrier's local frame. Pull convention: local = R_f^T(world)
   * — conj by the GROUP INVERSE of the carrier's 2O element, so the
   * index-pull read in dc_contract/dc_kick_nbr lifts back to world
   * for ANY frame (conj by f alone only inverts for pi-rotation
   * elements — certified DFS frames all happened to be involutions). */
  dc_rec_conj(&A,INV[WK[wiA].F>>1]);
  dc_rec_conj(&B,INV[WK[wiB].F>>1]);
  DCEV87+=dc_pack(DCREC[wiA],&A);
  DCEV87+=dc_pack(DCREC[wiB],&B);
  DSPAIR[wiA]=(int16_t)wiB;DSPAIR[wiB]=(int16_t)wiA;
}
/* single-world-axis correlator E_ax = <qA_ax qB_ax> on |0..0> in
 * Q1.14 — the same ROT-mapped signed block contract the 3-block
 * dc_contract sums internally. */
static int32_t dc_corr_world(const uint8_t *dA,int fA,
                             const uint8_t *dB,int fB,int axw){
  DCRec A,B;dc_unpack(dA,&A);dc_unpack(dB,&B);
  int rA=dc_rot(fA,axw),rB=dc_rot(fB,axw);
  int32_t c=dc_corr_blk(&A,(rA<0?-rA:rA)-1,&B,(rB<0?-rB:rB)-1);
  return (rA<0)!=(rB<0)?-c:c;
}
/* descriptor BSM on a meeting pair: the 4 Bell channels decompose
 * the joint record's world-axis correlators — pk[k] = (1 + c_X EXX
 * + c_Y EYY + c_Z EZZ)/4 with the Bell sign table {ZZ,YY,XX}
 * (Phi+ = +,-,+; Phi- = -,+,+; Psi+ = +,+,-; Psi- = -,-,-). */
static const int8_t DBELL[4][3]={
  {1,-1,1},{-1,1,1},{1,1,-1},{-1,-1,-1}};   /* k: sign of ZZ,YY,XX */
static int dc_bsm(int wiB,int wiC){
  const Walker*wB=&WK[wiB],*wC=&WK[wiC];
  int32_t E[3];
  for(int ax=0;ax<3;ax++)
    E[ax]=dc_corr_world(DCREC[wiB],wB->F>>1,DCREC[wiC],wC->F>>1,ax);
  int64_t pk[4],tot=0;
  for(int k=0;k<4;k++){
    pk[k]=DC_Q14+((int64_t)DBELL[k][0]*E[2]
                 +(int64_t)DBELL[k][1]*E[1]
                 +(int64_t)DBELL[k][2]*E[0])/2;
    if(pk[k]<0)pk[k]=0;
    tot+=pk[k];}
  if(tot<=0)return -1;
  uint64_t r=xr()%(uint64_t)tot;int k=0;
  while(k<3&&(int64_t)r>=pk[k]){r-=pk[k];k++;}
  return k;
}
/* heralded descriptor swap — REMOTE-HERALD PROXY, not a local BSM:
 * independent pairs carry disjoint birth tags, so the (B,C) joint
 * correlator reads E~0 and k is sampled ~uniformly regardless of
 * input quality; the remote wings then receive a FRESH minted
 * singlet conjugated by the herald (the same idealization as the
 * float kernel's psi=BELLK[k], but here even the herald is
 * uninformative for unrelated pairs). A true local swap needs a
 * CNOT+Hadamard descriptor gate on B,C leaving A,D untouched —
 * not in the certified desc_clean API. Kept behind DESC_MODE bit1
 * for the contact/topology semantics; cert 12d reads it as a
 * re-pairing protocol, not a measured entanglement swap. */
static int dc_swap(int wiB,int wiC){
  int wiA=DSPAIR[wiB],wiD=DSPAIR[wiC];
  if(wiA<0||wiD<0)return -1;
  int k=dc_bsm(wiB,wiC);if(k<0)return -1;
  dc_wipe(DCREC[wiB]);dc_wipe(DCREC[wiC]);
  DSPAIR[wiB]=DSPAIR[wiC]=-1;
  dc_mint_singlet(wiA,wiD);
  /* the remote pair holds Bell state k (same convention as the
   * float kernel's psi=BELLK[k]): conjugate wing D's record by the
   * herald's Pauli in WORLD frame — pi-rotation elements
   * {I, +j, +i, +k} map Psi- -> {Phi+, Phi-, Psi+, Psi-}. */
  static const uint8_t CK[4]={4,2,6,0}; /* Psi- -> {Phi+,Phi-,Psi+,Psi-} */
  if(CK[k]){
    DCRec rD;dc_unpack(DCREC[wiD],&rD);
    dc_rec_conj(&rD,WK[wiD].F>>1);       /* local -> world */
    dc_rec_conj(&rD,CK[k]);              /* herald correction */
    dc_rec_conj(&rD,INV[WK[wiD].F>>1]);  /* world -> local */
    DCEV87+=dc_pack(DCREC[wiD],&rD);}
  DBLAST=k;DBN[k]++;
  return k;
}
/* Phase 4: local-density Heisenberg bath — each live walker record
 * kicks once per OCCUPIED SC face neighbor (mass, heat, or visons
 * on the shared link). Bath tags hash (ni, world_ax) inside
 * dc_kick_nbr; the carrier frame F>>1 maps world axes onto local
 * blocks. mass<=0 wipes the record (DESC_WIPE analog). */
static void desc_phase(void){
  if(!DESC_MODE)return;
  int mode=(DESC_DECOH>>8)&3,ang=DESC_DECOH&255;
  for(int wi=0;wi<NWK;wi++){
    Walker*w=&WK[wi];
    if(w->mass<=0){
      if(DCREC[wi][0]|DCREC[wi][1]|DCREC[wi][2]){
        dc_wipe(DCREC[wi]);if(DSPAIR[wi]>=0){
          DSPAIR[DSPAIR[wi]]=-1;DSPAIR[wi]=-1;}}
      continue;}
    if(!mode||!ang)continue;
    if(!(DCREC[wi][0]|DCREC[wi][1]|DCREC[wi][2]))continue;
    for(int c=0;c<6;c++){
      int nx=(w->x+EDGES6[c][0]+NX)%NX,
          ny=(w->y+EDGES6[c][1]+NY)%NY,
          nz=(w->z+EDGES6[c][2]+NZ)%NZ;
      int ni=IDX(nx,ny,nz);
      const NodeState*nb=&grid[ni];
      int occ=nb->mass>0||nb->heat>0;
      /* canonical defect bit: +a link {s,s+e_a} stores at s (even
       * channels); -a link {ni,ni+e_a} stores at ni (odd) — same
       * (c&1)?k2:k1 convention as walker_phase. */
      if(!occ&&link_visons((c&1)?ni:IDX(w->x,w->y,w->z),c>>1)>0)occ=1;
      if(!occ)continue;
      DCEV87+=dc_kick_nbr(DCREC[wi],(uint32_t)ni,mode,ang,
                          w->F>>1,DC_WMAX);
      DCKICKS[wi]++;
    }
  }
}

void bravais3_tick(void){heat_phase();walker_phase();wave_phase();couple_phase();desc_phase();}

// ---------- defect links (canonical single-bit store) ----------
// +a link at s: bit a of grid[s]; -a link at s: bit a of grid[s-e_a]
int bravais3_link_get(int x,int y,int z,int a){
  if(a<0||a>2)return -1;
  return (grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].defect>>a)&1;}
// dir=+1: link {s,s+e_a}; dir=-1: link {s-e_a,s} (same canonical bit)
int bravais3_link_get_dir(int x,int y,int z,int a,int dir){
  if(a<0||a>2)return -1;
  if(dir<0){x-=EDGES6[2*a][0];y-=EDGES6[2*a][1];z-=EDGES6[2*a][2];}
  return bravais3_link_get(x,y,z,a);}
int bravais3_link_flip(int x,int y,int z,int a){
  if(a<0||a>2)return -1;
  int k=IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ);
  grid[k].defect^=(uint8_t)(1u<<a);
  return (grid[k].defect>>a)&1;}
// coboundary: toggle all 6 links incident at s (3 outbound + 3 inbound)
void bravais3_coboundary(int x,int y,int z){
  for(int a=0;a<3;a++){
    bravais3_link_flip(x,y,z,a);
    bravais3_link_flip(x-EDGES6[2*a][0],y-EDGES6[2*a][1],z-EDGES6[2*a][2],a);}}

// square-plaquette frustration: flux = XOR of the 4 edge bits
// plaquette (s, a-link, plane-b, side t=+-1): vertices
// s, s+e_a, s+e_a+t e_b, s+t e_b
static int plaq_flux(int s,int a,int b,int t){
  int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
  const int8_t*ea=EDGES6[2*a],*eb=EDGES6[2*b];
  int e1=bravais3_link_get(x,y,z,a);                          // {s,s+ea}
  int e2,e4;
  if(t>0){e2=bravais3_link_get(x+ea[0],y+ea[1],z+ea[2],b);
          e4=bravais3_link_get(x,y,z,b);}
  else{e2=bravais3_link_get(x+ea[0]-eb[0],y+ea[1]-eb[1],z+ea[2]-eb[2],b);
       e4=bravais3_link_get(x-eb[0],y-eb[1],z-eb[2],b);}
  int e3=bravais3_link_get(x+t*eb[0],y+t*eb[1],z+t*eb[2],a);  // {s+teb,...}
  return e1^e2^e3^e4;}
// frustrated plaquettes (0..4) incident on the +a link at s
static int link_visons(int s,int a){
  int v=0;
  for(int b=0;b<3;b++){if(b==a)continue;
    v+=plaq_flux(s,a,b,1)+plaq_flux(s,a,b,-1);}
  return v;}
int bravais3_link_visons(int x,int y,int z,int a){
  if(a<0||a>2)return -1;
  return link_visons(IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ),a);}
// global vison count: every plaquette is counted once per each of
// its 4 edges -> raw sum / 4
int bravais3_visons(void){
  int64_t s=0;
  for(int i=0;i<NSITES;i++)for(int a=0;a<3;a++)s+=link_visons(i,a);
  return (int)(s/4);}

// ---------- mass<->heat conversion, walls, cuts ----------
int32_t bravais3_convert(int x,int y,int z,int32_t dm){
  int k=IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ);
  if(dm>0){
    if(grid[k].mass<dm)dm=grid[k].mass;
    grid[k].mass-=dm;grid[k].heat+=dm*MH_RATIO;
  }else if(dm<0){
    int32_t need=-dm*MH_RATIO;
    if(grid[k].heat<need){dm=-(int32_t)(grid[k].heat/MH_RATIO);need=-dm*MH_RATIO;}
    grid[k].heat-=need;grid[k].mass+=-dm;
  }
  return dm;
}
void bravais3_wall(int x,int type){
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)
    grid[IDX((x%NX+NX)%NX,y,z)].wall=type;}
void bravais3_cut(int seam,int gate,int cost,int hot){
  if(NCUT>=MAXCUT)return;
  CUTS[NCUT++]=(typeof(CUTS[0])){seam,gate,cost,hot};}
void bravais3_heat_range(int x0,int x1,int T){
  for(int i=0;i<NSITES;i++){int x=i%NX;
    if(x>=x0&&x<=x1)grid[i].heat=T;}}

// ---------- walkers: seeding + fields ----------
int bravais3_seed_walker(int x,int y,int z,int F){
  if(NWK>=NWKMAX)return -1;
  x=(x%NX+NX)%NX;y=(y%NY+NY)%NY;z=(z%NZ+NZ)%NZ;
  int k=IDX(x,y,z);
  Walker*w=&WK[NWK];
  *w=(Walker){(uint8_t)x,(uint8_t)y,(uint8_t)z,(uint8_t)F,
              -1,-1,0,0,0,grid[k].head,-1};
  grid[k].head=NWK;
  return NWK++;
}
void bravais3_wset(int i,int field,int v){
  if(i<0||i>=NWK)return;
  Walker*w=&WK[i];
  switch(field){
    case 3:w->F=(uint8_t)v;break; case 4:w->prevC=(int8_t)v;break;
    case 5:w->dir=(int8_t)v;break; case 6:w->mass=(int16_t)v;break;
    case 8:w->ke=v;break;
    case 9:w->acc=(uint32_t)v;break;
  }
}
int bravais3_walker_get(int i,int field){
  if(i<0||i>=NWK)return -1;
  const Walker*w=&WK[i];
  switch(field){
    case 0:return w->x; case 1:return w->y; case 2:return w->z;
    case 3:return w->F; case 4:return w->prevC; case 5:return w->dir;
    case 6:return w->mass; case 7:return w->bond; case 8:return w->ke;
    case 9:return (int)w->acc;
  }
  return -1;}
int bravais3_nwk(void){return NWK;}
const Walker*bravais3_walkers(void){return WK;}

// ---------- M3/M4: contact exchange mint + BSM swap ----------
static void spinor_of(int F,float s[4]){
  const double*q=EL[F>>1];
  s[0]=(float)q[0];s[1]=(float)q[1];
  s[2]=(float)-q[2];s[3]=(float)q[3];
}
static int mint_contact(int ai,int bi){
  Walker*A=&WK[ai],*B=&WK[bi];
  float sa[4],sb[4];spinor_of(A->F,sa);spinor_of(B->F,sb);
  float psi[8]={0};
  if(EXCH_MODE==2){
    float sr=(sa[0]*sb[2]-sa[1]*sb[3])-(sa[2]*sb[0]-sa[3]*sb[1]);
    float si=(sa[0]*sb[3]+sa[1]*sb[2])-(sa[2]*sb[1]+sa[3]*sb[0]);
    if(sr*sr+si*si<1e-6f)return -1;
    psi[2]=0.70710678f;psi[4]=-0.70710678f;
  }else{
    const float IS=0.70710678f;
    for(int i=0;i<2;i++)for(int j=0;j<2;j++){
      float t1r=sa[2*i]*sb[2*j]-sa[2*i+1]*sb[2*j+1];
      float t1i=sa[2*i]*sb[2*j+1]+sa[2*i+1]*sb[2*j];
      float p2r=sa[2*j]*sb[2*i]-sa[2*j+1]*sb[2*i+1];
      float p2i=sa[2*j]*sb[2*i+1]+sa[2*j+1]*sb[2*i];
      psi[2*(i*2+j)]  =(t1r+p2i)*IS;
      psi[2*(i*2+j)+1]=(t1i-p2r)*IS;
    }
  }
  int slot=bond_alloc();
  if(slot<0)return -1;
  Bond*bd=&BOND[slot];
  memcpy(bd->psi,psi,sizeof psi);
  bd->a=ai;bd->b=bi;A->bond=B->bond=slot;
  return slot;
}
static void mat_of(const Bond*b,int w0a,float M[8]){
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    int src=w0a?i*2+j:j*2+i;
    M[2*(i*2+j)]=b->psi[2*src];M[2*(i*2+j)+1]=b->psi[2*src+1];}
}
static void cmul2(const float A[8],const float B[8],float R[8]){
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    float re=0,im=0;
    for(int k=0;k<2;k++){
      float ar=A[2*(i*2+k)],ai=A[2*(i*2+k)+1];
      float br=B[2*(k*2+j)],bi_=B[2*(k*2+j)+1];
      re+=ar*br-ai*bi_;im+=ar*bi_+ai*br;}
    R[2*(i*2+j)]=re;R[2*(i*2+j)+1]=im;}
}
#define BS2 0.70710678f
static const float BELLK[4][8]={
  {BS2,0,0,0, 0,0,BS2,0},{BS2,0,0,0, 0,0,-BS2,0},
  {0,0,BS2,0, BS2,0,0,0},{0,0,BS2,0, -BS2,0,0,0}};
static int swap_contact(int wiB,int wiC){
  int bi1=WK[wiB].bond,bi2=WK[wiC].bond;
  Bond*b1=&BOND[bi1],*b2=&BOND[bi2];
  if(GAUGE_MODE==9){resolve_rec(b1);resolve_rec(b2);}
  int wiA=b1->a==wiB?b1->b:b1->a;
  int wiD=b2->a==wiC?b2->b:b2->a;
  float M[8],N[8],T[8],Pk[4][8],pk[4]={0},tot=0;
  mat_of(b1,b1->a==wiA,M);
  mat_of(b2,b2->a==wiC,N);
  for(int k=0;k<4;k++){
    cmul2(M,BELLK[k],T);cmul2(T,N,Pk[k]);
    for(int i=0;i<4;i++)pk[k]+=Pk[k][2*i]*Pk[k][2*i]+Pk[k][2*i+1]*Pk[k][2*i+1];
    tot+=pk[k];}
  if(tot<1e-9f)return -1;
  double r=rf()*tot;int k=0;
  while(k<3&&r>pk[k]){r-=pk[k];k++;}
  int slot=bond_alloc();if(slot<0)return -1;
  float nrm=1.f/sqrtf(pk[k]);
  Bond*bd=&BOND[slot];
  for(int i=0;i<8;i++)bd->psi[i]=Pk[k][i]*nrm;
  bd->a=wiA;bd->b=wiD;bd->bsm=k;
  WK[wiB].bond=WK[wiC].bond=-1;
  WK[wiA].bond=WK[wiD].bond=slot;
  b1->active=0;b2->active=0;
  BSMLAST=k;BSMN[k]++;
  return slot;
}
int bravais3_bond_product(int ai,int bi){
  if(ai<0||ai>=NWK||bi<0||bi>=NWK||ai==bi)return -1;
  if(WK[ai].bond>=0)BOND[WK[ai].bond].active=0;
  if(WK[bi].bond>=0&&WK[bi].bond!=WK[ai].bond)
    BOND[WK[bi].bond].active=0;
  int slot=bond_alloc();if(slot<0)return -1;
  float sa[4],sb[4];spinor_of(WK[ai].F,sa);spinor_of(WK[bi].F,sb);
  Bond*bd=&BOND[slot];
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    bd->psi[2*(i*2+j)]  =sa[2*i]*sb[2*j]-sa[2*i+1]*sb[2*j+1];
    bd->psi[2*(i*2+j)+1]=sa[2*i]*sb[2*j+1]+sa[2*i+1]*sb[2*j];}
  bd->a=ai;bd->b=bi;WK[ai].bond=WK[bi].bond=slot;
  return slot;
}
void bravais3_exch_mode(int m){EXCH_MODE=m;}
void bravais3_swap_mode(int m){SWAP_MODE=m;}
int bravais3_last_bsm(void){return BSMLAST;}
int bravais3_bsm_get(int k){return (k>=0&&k<4)?BSMN[k]:-1;}
int bravais3_bond_get(int bi,int what){
  if(bi<0||bi>=NBOND)return -1;
  switch(what){
    case 0:return BOND[bi].active;case 1:return BOND[bi].a;
    case 2:return BOND[bi].b;case 3:return BOND[bi].bsm;
    case 4:return BOND[bi].zE;
    case 5:return BOND[bi].recOn;
    case 6:{double p=0;const Bond*b=&BOND[bi];
      for(int i=0;i<8;i++)p+=(double)b->psi8[i]*b->psi8[i];
      return (int)(p*1048576.0);}
    case 7:{double p=0;const Bond*b=&BOND[bi];
      for(int i=0;i<8;i++)p+=(double)b->psi8[8+i]*b->psi8[8+i];
      return (int)(p*1048576.0);}}
  return -1;}
double bravais3_bond_psi(int bi,int i){
  return (bi>=0&&bi<NBOND&&i>=0&&i<8)?(double)BOND[bi].psi[i]:0.0;}
void bravais3_link_rotate(int bi,double theta,double phi){
  if(bi<0||bi>=NBOND||BOND[bi].recOn!=2)return;
  Bond*b=&BOND[bi];
  double c2=cos(theta*0.5),s2=sin(theta*0.5);
  double cr=cos(phi),sr=sin(phi);
  for(int i=0;i<8;i+=2){
    double b0r=b->psi8[i],b0i=b->psi8[i+1];
    double b1r=b->psi8[8+i],b1i=b->psi8[8+i+1];
    b->psi8[i]  =(float)(c2*b0r+s2*(cr*b1r+sr*b1i));
    b->psi8[i+1]=(float)(c2*b0i+s2*(cr*b1i-sr*b1r));
    b->psi8[8+i]  =(float)(s2*(cr*b0r-sr*b0i)-c2*b1r);
    b->psi8[8+i+1]=(float)(s2*(sr*b0r+cr*b0i)-c2*b1i);}}

// ---------- pair-birth decay ----------
#define MPAIR 32
int bravais3_decay(int x,int y,int z,int cA){
  int k=IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ);
  if(NWK+2>NWKMAX||grid[k].mass<MPAIR)return -1;
  int a=bravais3_seed_walker(x,y,z,0),b=bravais3_seed_walker(x,y,z,2);
  if(a<0||b<0)return -1;
  grid[k].mass-=MPAIR;
  WK[a].mass=WK[b].mass=12;
  WK[a].ke=WK[b].ke=32;
  WK[a].dir=cA;WK[b].dir=cA^1;
  int slot=bond_alloc();
  if(slot<0)return -1;
  Bond*bd=&BOND[slot];
  memset(bd->psi,0,sizeof bd->psi);
  bd->psi[2]=0.70710678f;bd->psi[4]=-0.70710678f;
  bd->a=a;bd->b=b;WK[a].bond=WK[b].bond=slot;
  return slot;
}

// ---------- E_ab / CHSH (13-axis alphabet, verbatim) ----------
static const double AXES[13][3]={
  {1,0,0},{0,1,0},{0,0,1},{.70710678,.70710678,0},{.70710678,-.70710678,0},
  {.70710678,0,.70710678},{.70710678,0,-.70710678},{0,.70710678,.70710678},
  {0,.70710678,-.70710678},{.57735027,.57735027,.57735027},
  {.57735027,.57735027,-.57735027},{.57735027,-.57735027,.57735027},
  {-.57735027,.57735027,.57735027}};
double bravais3_Eab(int bi,int a,int b){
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
double bravais3_chsh(int bi,const int quad[4]){
  return fabs(bravais3_Eab(bi,quad[0],quad[2])+bravais3_Eab(bi,quad[0],quad[3])
             +bravais3_Eab(bi,quad[1],quad[2])-bravais3_Eab(bi,quad[1],quad[3]));}
double bravais3_chsh4(int bi,int a0,int a1,int b0,int b1){
  const int q[4]={a0,a1,b0,b1};return bravais3_chsh(bi,q);}

// ---------- audits ----------
void bravais3_gauge_mode(int mode,int evison){
  GAUGE_MODE=mode;if(evison>0)E_VISON=evison;}
void bravais3_gauge_mu(int mu){MU=mu;}
void bravais3_ledger(int64_t out[6]){
  int64_t m=0,h=0,k=0,u=0;
  for(int i=0;i<NSITES;i++){m+=grid[i].mass;h+=grid[i].heat;}
  for(int i=0;i<NWK;i++){m+=WK[i].mass;k+=WK[i].ke;u+=PAR(WK[i].F);}
  out[0]=m;out[1]=h;out[2]=DRAINED;out[3]=k;
  out[4]=(int64_t)bravais3_visons()*E_VISON;
  int64_t z=0;
  for(int i=0;i<NBOND;i++)if(BOND[i].active)z+=BOND[i].zE;
  out[5]=(GAUGE_MODE==2?u*MU:0)+z;}
int bravais3_census(int x0,int x1,int par){
  int n=0;for(int i=0;i<NWK;i++)
    if(WK[i].x>=x0&&WK[i].x<=x1&&PAR(WK[i].F)==par)n++;
  return n;}
void bravais3_stats(int64_t out[5]){
  out[0]=DENIED;out[1]=G2U;out[2]=U2G;out[3]=SPENT;out[4]=FAILOPEN;}
double bravais3_stat_get(int i){const int64_t v[5]={DENIED,G2U,U2G,SPENT,FAILOPEN};
  return (i>=0&&i<5)?(double)v[i]:-1;}
double bravais3_ledger_get(int what){int64_t l[6];bravais3_ledger(l);
  return (what>=0&&what<6)?(double)l[what]:0.0;}

// ---------- init / scalar API ----------
void bravais3_init(int nx,int ny,int nz,uint32_t seed){
  build_groups();
  if(nx<4||ny<4||nz<4)die("dims must be >=4");
  NX=nx;NY=ny;NZ=nz;NSITES=NX*NY*NZ;
  free(grid);free(PSI2);free(WK);
  grid=calloc(NSITES,sizeof(NodeState));
  PSI2=calloc(NSITES*8,sizeof(int16_t));
  NWKMAX=NSITES/4+64;WK=calloc(NWKMAX,sizeof(Walker));
  free(DCREC);free(DSPAIR);free(DCKICKS);
  DCREC=calloc(NWKMAX,DC_BYTES);
  DSPAIR=malloc(NWKMAX*sizeof(int16_t));
  DCKICKS=calloc(NWKMAX,sizeof(int));
  for(int i=0;i<NWKMAX;i++)DSPAIR[i]=-1;
  DCEV87=0;DCBIRTH=0;DESC_MODE=0;DESC_DECOH=0;
  DBLAST=-1;for(int i=0;i<4;i++)DBN[i]=0;
  for(int i=0;i<NSITES;i++)grid[i].head=-1;
  RNG=seed?seed:1;
  RNG^=RNG>>33;RNG*=0xff51afd7ed558ccdull;
  RNG^=RNG>>33;RNG*=0xc4ceb9fe1a85ec53ull;
  RNG|=1;for(int i=0;i<10;i++)xr();
  WHEAT=0;MINDE=0;MINTS=0;AXC=0;AXC_FORCED=-1;
  NWK=0;NCUT=0;NBOND=0;DRAINED=0;DENIED=0;G2U=0;U2G=0;
  SPENT=0;FAILOPEN=0;EXCH_MODE=0;SWAP_MODE=0;GAUGE_MODE=0;MU=0;
  BSMLAST=-1;for(int i=0;i<4;i++)BSMN[i]=0;
  bravais3_setmu(0.3);}

void bravais3_wave_axis(int a){AXC_FORCED=a;}
void bravais3_psi_set(int x,int y,int z,int i,int v){
  if(i<0||i>7)return;
  grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].psi[i]=(int16_t)cl32(v);}
int bravais3_psi_get(int x,int y,int z,int i){
  if(i<0||i>7)return 0;
  return grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].psi[i];}
void bravais3_clear_psi(void){for(int s=0;s<NSITES;s++)memset(grid[s].psi,0,16);}
void bravais3_seal_reset(void){WHEAT=0;MINDE=0;MINTS=0;}
double bravais3_wave_E(void){return (double)wave_E();}
double bravais3_wave_heat(void){return (double)WHEAT;}
double bravais3_wave_mints(void){return (double)MINTS;}
double bravais3_wave_minde(void){return (double)MINDE;}
double bravais3_cf(void){return CF;}
double bravais3_sf(void){return SF;}

// global coherence readout for the 1/gamma cert:
// what 0 = Sigma xr | 1 = Sigma xi | 2 = Sigma |psi|^2  (exact i64)
double bravais3_coh_get(int what){
  int64_t xr=0,xi=0,n=0,lr=0;
  for(int s=0;s<NSITES;s++){const int16_t*p=grid[s].psi;
    xr+=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
          +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    xi+=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
          +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    for(int u=0;u<8;u++)n+=(int64_t)p[u]*p[u];
    lr+=(int64_t)p[0]*p[0]+(int64_t)p[1]*p[1]
        +(int64_t)p[2]*p[2]+(int64_t)p[3]*p[3]
        -(int64_t)p[4]*p[4]-(int64_t)p[5]*p[5]
        -(int64_t)p[6]*p[6]-(int64_t)p[7]*p[7];}
  if(what==0)return (double)xr;
  if(what==1)return (double)xi;
  if(what==3)return (double)lr;
  return (double)n;}

double bravais3_localtime_get(int x,int y,int z){
  return (double)grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].localTime;}
double bravais3_localtime_total(void){
  double s=0;for(int i=0;i<NSITES;i++)s+=grid[i].localTime;return s;}

void bravais3_setheat(int x,int y,int z,int T){
  grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].heat=T;}
int bravais3_siteheat(int x,int y,int z){
  return grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].heat;}
void bravais3_setmass(int x,int y,int z,int m){
  grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].mass=m;}
int32_t bravais3_sitemass(int x,int y,int z){
  return grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].mass;}
void bravais3_setwall(int x,int y,int z,int t){
  grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].wall=t;}

// offsetof resolver — harnesses must NEVER hardcode struct offsets
// (moore26 lesson: the struct grows; stale tables read garbage)
int bravais3_node_off(int fid){
  switch(fid){
    case 0:return (int)offsetof(NodeState,psi);
    case 1:return (int)offsetof(NodeState,mass);
    case 2:return (int)offsetof(NodeState,heat);
    case 3:return (int)offsetof(NodeState,localTime);
    case 4:return (int)offsetof(NodeState,head);
    case 5:return (int)offsetof(NodeState,defect);
    case 6:return (int)offsetof(NodeState,wall);}
  return -1;}
int bravais3_node_size(void){return (int)sizeof(NodeState);}

// ---------- descriptor API ----------
void bravais3_desc_mode(int m){DESC_MODE=m;}
void bravais3_desc_decoh(int v){DESC_DECOH=v;}
/* mint the certified |Psi-> birth-tag singlet on two walkers
 * (both must be unpaired) — returns 0 on success. */
int bravais3_desc_mint(int wiA,int wiB){
  if(wiA<0||wiB<0||wiA>=NWK||wiB>=NWK||wiA==wiB)return -1;
  if(!(DESC_MODE&1))return -1;
  if(DSPAIR[wiA]>=0||DSPAIR[wiB]>=0)return -1;
  dc_mint_singlet(wiA,wiB);return 0;}
int bravais3_desc_pair(int wi){
  return (wi>=0&&wi<NWK)?DSPAIR[wi]:-1;}
int bravais3_desc_get(int wi,int off){
  if(wi<0||wi>=NWK||off<0||off>=DC_BYTES)return -1;
  return DCREC[wi][off];}
double bravais3_desc_norm2(int wi){
  if(wi<0||wi>=NWK)return 0.0;
  return (double)dc_norm2(DCREC[wi]);}
/* full 3-block Heisenberg contraction, M26DOT scale (singlet -12) */
int bravais3_desc_contract(int wiA,int wiB){
  if(wiA<0||wiB<0||wiA>=NWK||wiB>=NWK)return 0;
  return dc_contract(DCREC[wiA],WK[wiA].F>>1,
                     DCREC[wiB],WK[wiB].F>>1);}
/* single-world-axis correlator in Q1.14 (16384 = 1.0) */
int bravais3_desc_corr(int wiA,int wiB,int axw){
  if(wiA<0||wiB<0||wiA>=NWK||wiB>=NWK||axw<0||axw>2)return 0;
  return dc_corr_world(DCREC[wiA],WK[wiA].F>>1,
                       DCREC[wiB],WK[wiB].F>>1,axw);}
/* E(sA,sB): lift both records to world frame (conj by F>>1),
 * apply the setting conjugations, read the world-Z block. */
int bravais3_desc_eab(int wiA,int wiB,int sA,int sB){
  if(wiA<0||wiB<0||wiA>=NWK||wiB>=NWK)return 0;
  DCRec A,B;dc_unpack(DCREC[wiA],&A);dc_unpack(DCREC[wiB],&B);
  dc_rec_conj(&A,WK[wiA].F>>1);dc_rec_conj(&B,WK[wiB].F>>1);
  dc_rec_conj(&A,sA);dc_rec_conj(&B,sB);
  return dc_corr_blk(&A,2,&B,2);}
double bravais3_desc_ev87(void){return (double)DCEV87;}
int bravais3_desc_last_bsm(void){return DBLAST;}
int bravais3_desc_bsm(int k){return (k>=0&&k<4)?DBN[k]:-1;}
/* local analyzer rotation: RY2 about the record's local Y by
 * ang/256 turns — the measurement-setting unitary (quarter-wave
 * plate) the CHSH protocol needs before its 2O setting scan. */
int bravais3_desc_ry2(int wi,int ang){
  if(wi<0||wi>=NWK)return -1;
  DCRec r;dc_unpack(DCREC[wi],&r);
  int32_t c,s;dc_coin(ang,&c,&s);
  dc_ry2(&r,c,s);
  DCEV87+=dc_pack(DCREC[wi],&r);return 0;}
/* harness-side kick for the eraser/decoherence arms: one bath kick
 * on walker wi's record at world-frame bath tag (ni,ax) — ni is a
 * caller-chosen site index (identity of the bath mode). */
double bravais3_desc_kick(int wi,int ni,int mode,int ang){
  if(wi<0||wi>=NWK)return -1;
  uint64_t ev=dc_kick_nbr(DCREC[wi],(uint32_t)ni,mode,ang,
                          WK[wi].F>>1,DC_WMAX);
  DCEV87+=ev;return (double)ev;}
/* cumulative bath-kick count on wi's record — the interaction
 * budget the relativistic-decoherence arm measures against. */
int bravais3_desc_kicks(int wi){
  return (wi>=0&&wi<NWK&&DCKICKS)?DCKICKS[wi]:-1;}

const double*bravais3_EL(int i){return EL[i];}
uint8_t bravais3_bmul(int a,int b){return BVCAY[a][b];}
uint8_t bravais3_bvg(int c){return BVG[c];}
uint64_t bravais3_rand(void){return xr();}
#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
const char*bravais3_gitrev(void){return GIT_REV;}
