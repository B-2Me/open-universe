// bravais3.c — Engine v3 kernel (Milestone 1): the unified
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
//   int64 wave_heat partition — SEPARATE from the int32
//   thermodynamic heat bath (different unit scale; the explicit
//   wave<->matter exchange scale is a Milestone-2 question).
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

void bravais3_tick(void){
  int64_t e0=wave_E();
  wave_coin();
  wave_shift(AXC_FORCED>=0?AXC_FORCED:AXC%3);
  AXC++;
  int64_t dE=e0-wave_E();
  WHEAT+=dE;if(dE<0)MINTS++;if(dE<MINDE)MINDE=dE;
  lt_accum();}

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

// ---------- init / scalar API ----------
void bravais3_init(int nx,int ny,int nz,uint32_t seed){
  build_groups();
  if(nx<4||ny<4||nz<4)die("dims must be >=4");
  NX=nx;NY=ny;NZ=nz;NSITES=NX*NY*NZ;
  free(grid);free(PSI2);
  grid=calloc(NSITES,sizeof(NodeState));
  PSI2=calloc(NSITES*8,sizeof(int16_t));
  for(int i=0;i<NSITES;i++)grid[i].head=-1;
  RNG=seed?seed:1;
  RNG^=RNG>>33;RNG*=0xff51afd7ed558ccdull;
  RNG^=RNG>>33;RNG*=0xc4ceb9fe1a85ec53ull;
  RNG|=1;for(int i=0;i<10;i++)xr();
  WHEAT=0;MINDE=0;MINTS=0;AXC=0;AXC_FORCED=-1;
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
  int64_t xr=0,xi=0,n=0;
  for(int s=0;s<NSITES;s++){const int16_t*p=grid[s].psi;
    xr+=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
          +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    xi+=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
          +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    for(int u=0;u<8;u++)n+=(int64_t)p[u]*p[u];}
  if(what==0)return (double)xr;
  if(what==1)return (double)xi;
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

const double*bravais3_EL(int i){return EL[i];}
uint8_t bravais3_bmul(int a,int b){return BVCAY[a][b];}
uint8_t bravais3_bvg(int c){return BVG[c];}
uint64_t bravais3_rand(void){return xr();}
#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
const char*bravais3_gitrev(void){return GIT_REV;}
