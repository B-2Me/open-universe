// weyl.c — Engine v4 kernel (Milestone 1): relativistic chiral
// bispinor + continuous U(1) link holonomy on the simple-cubic
// lattice.  Named for Hermann Weyl (1929): chiral spinors + gauge
// invariance in one paper.
//
//   int32 Q1.20 chiral bispinor psi[8] = [L0 L1 R0 R1] x [re,im],
//   S = 1<<20, clamp WHI = (1<<21)-1.  Symmetric Strang split
//   coin(mu/2) -> shift(x) -> shift(y) -> shift(z) -> coin(mu/2)
//   (reversed on odd ticks) — c_Dirac = 1.0 site/tick on every
//   axis, retiring bravais3's AXC%3 1/3 light cone.
//
//   U(1) gauge sector: canonical link phases int64 A[3] on the
//   outbound +x,+y,+z edges (64-bit so temporal-gauge drift
//   A <- A - E can never overflow; NEVER wrapped in non-compact
//   mode).  Peierls factor U = (c+is)/S via deflate-guarded Q1.20
//   trig LUT (PHASE_P = 1<<16) — the scalar commutes through the
//   chiral projectors so contractivity (dE >= 0, wave_mints == 0)
//   holds on ANY (A,E) configuration; every dropped bit books to
//   WHEAT.  B = curlE(A) is derived, never stored: divB == 0 and
//   Faraday hold identically by construction.
//
//   Temporal-gauge Maxwell (em_evolve=1, 2 substeps/tick,
//   c_EM = 1.0) reproduces moore26's sealed pre-shifted Yee step
//   algebraically without a stored maxB:
//     A1 = A0 - sshift32(E0,1)   =>  B1 = B0 - curlE(sshift32(E0,1))
//     E1 = E0 + curlB(sshift(B1,1)) - J + sponge
//   conserved invariant H_EM = 2 Sum E^2 + 2 Sum B^2 - Sum B.curlE(E),
//   booked per-edge through waveRem -> heat at W_QUANT = 1<<20
//   (resid_EM == 0).
//
//   EM<->matter coupling: EM_COUPLING_SHIFT (runtime dial EMCS,
//   default 0) indexes the Peierls LUT as
//     (uint64_t)ss64(A[a], EMCS) & (PHASE_P-1)
//   — ss64 is the sign-symmetric shift (no clamp) so -A maps to the
//   conjugate index bit-exactly (W4's C(psi) parity).  At shift 0,
//   1 Maxwell unit = 1 LUT step = 2*pi/65536 rad (~9.59e-5 rad);
//   W4 cyclotron patches sit at B_z ~ 500, W5 boosts at E_x ~ 200.
//
//   Charge conjugation: psi^c = [R1r,-R1i,-R0r,R0i, -L1r,L1i,L0r,-L0i]
//   — a zero-multiply involution (i sigma_y real); C M C^-1 = M and
//   C S_a(A) C^-1 = S_a(-A) hold bit-exact through trunc-to-0.
//
//   No authored EM force laws: no q(E + v x B) pushes anywhere.
//   Chunked vacuum-skip (8x8x8 macro-chunks + 1-chunk halo +
//   phantom-resurrection seal, ported from moore26) keeps the
//   112 B/site AoS fast on 32^3..128^3.  localTime accumulates the
//   |<t>| proper-time density in uint64_t (1/gamma, exact discrete).
//
//   Compiled: gcc -O2 weyl.c test_weyl.c -lm
#include <stdint.h>
#include <stddef.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdio.h>

// ---------- lattice ----------
static int NX,NY,NZ,NSITES;
#define IDX(x,y,z) (((z)*NY+(y))*NX+(x))
static int NXM,NYM,NZM;                 // power-of-2 wrap masks
static const int8_t EDGES6[6][3]={
  {1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};

typedef struct {
  int32_t  psi[8];      // 32 B: chiral bispinor [L0r,L0i,L1r,L1i,R..]
  int64_t  A[3];        // 24 B: canonical U(1) link phases +x,+y,+z
  int32_t  E[3];        // 12 B: conjugate electric field, same edges
  int32_t  J[3];        // 12 B: link current accumulator (ext/coil)
  int64_t  waveRem;     //  8 B: sub-quantum EM remainder bank
  int32_t  mass;        //  4 B: parked rest mass (M2 reserve)
  int32_t  heat;        //  4 B: local heat sink (waveRem settles here)
  uint64_t localTime;   //  8 B: proper-time density accumulator (1/gamma)
  uint8_t  wall;        //  1 B: boundary flags (reserved)
  uint8_t  pad[7];      //  7 B: pad to 112 B
} NodeState;
static NodeState*grid=NULL;
static int32_t*PSI2=NULL;               // shift scratch (8/site)
static int32_t (*E0)[3]=NULL;           // per-substep E snapshot

static void die(const char*m){fprintf(stderr,"weyl init assert: %s\n",m);abort();}

// ---------- RNG ----------
static uint64_t RNG=0x9e3779b97f4a7c15ull;
static uint64_t xr(void){uint64_t x=RNG;x^=x<<13;x^=x>>7;x^=x<<17;RNG=x;return x;}
static double rf(void){return (xr()>>11)*(1.0/9007199254740992.0);}

// ---------- sign-symmetric shifts ----------
/* moore26 lesson: >> on a negative floors toward -inf and silently
 * biases every signed register — sshift rounds toward ZERO. */
static inline int32_t sshift32(int32_t v,int sh){
  return v>=0?(v>>sh):-((-v)>>sh);}
static inline int64_t ss64(int64_t v,int sh){          /* NO clamp —
    * Peierls needs full int64 A range; the LUT mask handles wrap */
  return v>=0?(v>>sh):-((-v)>>sh);}
static inline int32_t sshift64(int64_t v,int sh){
  int64_t r=v>=0?(v>>sh):-((-v)>>sh);
  return r>INT32_MAX?INT32_MAX:r<INT32_MIN?INT32_MIN:(int32_t)r;}

// ---------- wave sector ----------
#define SWS (1<<20)                     // Q1.20 unit norm
#define WHI ((1<<21)-1)
#define WLO (-WHI)
#define PHASE_P (1<<16)                 // Peierls turn quantum
#define EM_COUPLING_SHIFT 0             // default EMCS dial value
#define W_QUANT (1LL<<20)
static int EMCS=EM_COUPLING_SHIFT;      // Peierls LUT index shift
static int32_t CF,SF;                   // guarded mass-coin coeffs (mu/2)
static int32_t *LUT_C=NULL,*LUT_S=NULL; // deflate-guarded trig table
static int64_t WHEAT;                   // wave heat partition (psi^2 units)
static int64_t MINDE,MINTS;
static int AXC_FORCED=-1;               // cert override: single-axis shift
static int TICKPAR=0;                   // odd-tick shift reversal
static uint64_t TICK=0;

static int32_t cl32(int64_t v){return v<WLO?WLO:v>WHI?WHI:(int32_t)v;}
static int32_t p2(int64_t v){return cl32(v/(2*SWS));}   // trunc /2S
static int32_t p1(int64_t v){return cl32(v/SWS);}       // trunc /S

void weyl_setmu(double mu){
  CF=(int32_t)lrint(cos(mu*0.5)*SWS);SF=(int32_t)lrint(sin(mu*0.5)*SWS);
  while((int64_t)CF*CF+(int64_t)SF*SF>(int64_t)SWS*SWS){
    if(labs(CF)>=labs(SF))CF-=(CF>0?1:-1);else SF-=(SF>0?1:-1);}}

static void build_lut(void){
  LUT_C=malloc(PHASE_P*sizeof(int32_t));
  LUT_S=malloc(PHASE_P*sizeof(int32_t));
  for(int i=0;i<PHASE_P;i++){
    double th=2.0*M_PI*i/PHASE_P;
    int32_t c=(int32_t)lrint(cos(th)*SWS),s=(int32_t)lrint(sin(th)*SWS);
    while((int64_t)c*c+(int64_t)s*s>(int64_t)SWS*SWS){
      if(labs(c)>=labs(s))c-=(c>0?1:-1);else s-=(s>0?1:-1);}
    LUT_C[i]=c;LUT_S[i]=s;}}

static int64_t wave_E(void){
  int64_t e=0;
  for(int i=0;i<NSITES;i++)for(int u=0;u<8;u++){
    int64_t v=grid[i].psi[u];e+=v*v;}
  return e;}

// ---------- chunk vacuum-skip (moore26 port) ----------
#define CHUNK 8
static int CW,CH,CD,nChunks;
static uint8_t *chunkLive,*chunkProc;
static int *procList,nProc;
static int CHUNK_ON=1;

static void build_proc(void){
  memset(chunkProc,0,nChunks);
  nProc=0;
  if(!CHUNK_ON){
    for(int ci=0;ci<nChunks;ci++){chunkProc[ci]=1;procList[nProc++]=ci;}
    return;}
  for(int cz=0;cz<CD;cz++)for(int cy=0;cy<CH;cy++)for(int cx=0;cx<CW;cx++){
    int ci=cz*CW*CH+cy*CW+cx;
    if(!chunkLive[ci])continue;
    for(int dz=-1;dz<=1;dz++)for(int dy=-1;dy<=1;dy++)for(int dx=-1;dx<=1;dx++){
      int nj=((cz+dz+CD)%CD)*CW*CH+((cy+dy+CH)%CH)*CW+((cx+dx+CW)%CW);
      if(!chunkProc[nj]){chunkProc[nj]=1;procList[nProc++]=nj;}}}}

static int node_live(const NodeState*n){
  if(n->mass||n->heat)return 1;
  for(int u=0;u<8;u++)if(n->psi[u])return 1;
  for(int a=0;a<3;a++)if(n->A[a]||n->E[a]||n->J[a])return 1;
  return 0;}

/* phantom-resurrection seal: zero dynamics in dead chunks before
 * they can ghost-materialize; waveRem folds into WREMHOLD so the
 * sub-quantum bank survives; wall is static config — preserved. */
static int64_t WREMHOLD=0;
static void rescan_live(void){
  if(!CHUNK_ON)return;
  memset(chunkLive,0,nChunks);
  for(int pi_=0;pi_<nProc;pi_++){
    int ci=procList[pi_];
    int cz=ci/(CW*CH),cy=(ci%(CW*CH))/CW,cx=ci%CW;
    int live_=0;
    for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<NZ&&!live_;z++)
    for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<NY&&!live_;y++)
    for(int x=cx*CHUNK;x<cx*CHUNK+CHUNK&&x<NX;x++){
      if(node_live(&grid[IDX(x,y,z)])){live_=1;break;}}
    if(live_){chunkLive[ci]=1;continue;}
    for(int z=cz*CHUNK;z<cz*CHUNK+CHUNK&&z<NZ;z++)
    for(int y=cy*CHUNK;y<cy*CHUNK+CHUNK&&y<NY;y++)
    for(int x=cx*CHUNK;x<cx*CHUNK+CHUNK&&x<NX;x++){
      NodeState*n=&grid[IDX(x,y,z)];
      WREMHOLD+=n->waveRem;
      memset(n->psi,0,sizeof n->psi);
      memset(n->A,0,sizeof n->A);
      memset(n->E,0,sizeof n->E);
      memset(n->J,0,sizeof n->J);
      n->waveRem=0;n->mass=0;n->heat=0;n->localTime=0;}}}

static void mark_chunk(int x,int y,int z){
  int ci=(z/CHUNK)*CW*CH+(y/CHUNK)*CW+(x/CHUNK);
  if(ci>=0&&ci<nChunks)chunkLive[ci]=1;}

/* site loop over the process list (live chunks + 1-chunk halo);
 * full grid when CHUNK_ON=0 — that is the W0 A/B arm. */
#define PROC_SITES \
  for(int _pi=0;_pi<nProc;_pi++){int _ci=procList[_pi];\
    int _cz=_ci/(CW*CH),_cy=(_ci%(CW*CH))/CW,_cx=_ci%CW;\
    int _z0=_cz*CHUNK,_z1=_z0+CHUNK<NZ?_z0+CHUNK:NZ;\
    int _y0=_cy*CHUNK,_y1=_y0+CHUNK<NY?_y0+CHUNK:NY;\
    int _x0=_cx*CHUNK,_x1=_x0+CHUNK<NX?_x0+CHUNK:NX;\
    for(int z=_z0;z<_z1;z++)for(int y=_y0;y<_y1;y++)\
    for(int x=_x0;x<_x1;x++){int s=IDX(x,y,z);
#define PROC_END }}

static int64_t wave_E_proc(void){
  int64_t e=0;
  PROC_SITES
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];e+=v*v;}
  PROC_END
  return e;}

// mass coin: 2x2 in (L,R) per spin component, trunc-to-0, clamped
static void wave_coin(void){
  PROC_SITES
    int32_t*p=grid[s].psi;
    for(int t=0;t<4;t+=2){
      int64_t lr=p[t],li=p[t+1],rr=p[4+t],ri=p[4+t+1];
      p[t]  =p1(CF*lr+SF*ri);
      p[t+1]=p1(CF*li-SF*rr);
      p[4+t]=p1(CF*rr+SF*li);
      p[4+t+1]=p1(CF*ri-SF*lr);}
  PROC_END}

// face-hop shift along axis a with Peierls U(1) link factors.
// Canonical link store: amplitude arriving from s-e_a crossed
// {s-e_a,s} -> A[a] at mi (forward, U); from s+e_a crossed {s,s+e_a}
// -> A[a] at s (backward, U*).  U commutes through P_{+-a}:
// contractivity holds on any (A,E) field.
static void wave_shift(int a){
  const int8_t*e=EDGES6[2*a];
  PROC_SITES
    int mx=(x-e[0]+NX)&NXM,my=(y-e[1]+NY)&NYM,mz=(z-e[2]+NZ)&NZM;
    int px=(x+e[0]+NX)&NXM,py=(y+e[1]+NY)&NYM,pz=(z+e[2]+NZ)&NZM;
    int mi=IDX(mx,my,mz),ni=IDX(px,py,pz);
    int im=(int)((uint64_t)ss64(grid[mi].A[a],EMCS)&(PHASE_P-1));
    int ip=(int)((uint64_t)ss64(grid[s ].A[a],EMCS)&(PHASE_P-1));
    int64_t cm=LUT_C[im],sm=LUT_S[im];
    int64_t cp=LUT_C[ip],sp=LUT_S[ip];
    const int32_t*um=grid[mi].psi,*wp=grid[ni].psi;
    int32_t*o=PSI2+8*s;
    for(int blk=0;blk<2;blk++){
      int b4=blk*4;
      int64_t u0r=um[b4],u0i=um[b4+1],u1r=um[b4+2],u1i=um[b4+3];
      int64_t w0r=wp[b4],w0i=wp[b4+1],w1r=wp[b4+2],w1i=wp[b4+3];
      if(a==2){
        // sigma_z: pure select — /S only, no /2 halving
        if(blk==0){           // o0 = U.u0 (mi), o1 = U*.w1 (pi)
          o[b4]  =p1(cm*u0r-sm*u0i);o[b4+1]=p1(cm*u0i+sm*u0r);
          o[b4+2]=p1(cp*w1r+sp*w1i);o[b4+3]=p1(cp*w1i-sp*w1r);}
        else{                 // o0 = U*.w0 (pi), o1 = U.u1 (mi)
          o[b4]  =p1(cp*w0r+sp*w0i);o[b4+1]=p1(cp*w0i-sp*w0r);
          o[b4+2]=p1(cm*u1r-sm*u1i);o[b4+3]=p1(cm*u1i+sm*u1r);}
        continue;}
      int64_t pr,pj,qr,qj;    // p = forward (mi) combo, q = back (pi)
      int rot=0;
      if(a==0){
        if(blk==0){pr=u0r+u1r;pj=u0i+u1i; qr=w0r-w1r;qj=w0i-w1i;}
        else{pr=u0r-u1r;pj=u0i-u1i; qr=w0r+w1r;qj=w0i+w1i;}
      }else{
        if(blk==0){pr=u0r+u1i;pj=u0i-u1r; qr=w0r-w1i;qj=w0i+w1r;rot=1;}
        else{pr=u0r-u1i;pj=u0i+u1r; qr=w0r+w1i;qj=w0i-w1r;rot=1;}}
      /* o0 = U.p + U*.q ;  o1 = sUp*U.p + sUq*U*.q (i*() if rot),
       * sUp = blk?-1:1, sUq = blk?1:-1 — numerator trunc /2S */
      int64_t upr=cm*pr-sm*pj,upi=cm*pj+sm*pr;
      int64_t uqr=cp*qr+sp*qj,uqi=cp*qj-sp*qr;
      int64_t sUp=blk?-1:1,sUq=blk?1:-1;
      o[b4]  =p2(upr+uqr);o[b4+1]=p2(upi+uqi);
      int64_t n1r=sUp*upr+sUq*uqr,n1i=sUp*upi+sUq*uqi;
      if(rot){int64_t t=n1r;n1r=-n1i;n1i=t;}
      o[b4+2]=p2(n1r);o[b4+3]=p2(n1i);}
  PROC_END
  PROC_SITES memcpy(grid[s].psi,PSI2+8*s,32); PROC_END
}

// integer isqrt (localTime accumulator)
static uint32_t isqrt64(uint64_t v){
  uint64_t r=0,b=1ull<<62;
  while(b>v)b>>=2;
  while(b){if(v>=r+b){v-=r+b;r=(r>>1)+b;}else r>>=1;b>>=2;}
  return (uint32_t)r;}

// |<t_x>+i<t_y>| per site -> uint64 proper-time density:
//   xr = 2 Re <L^dag R>, xi = 2 Im <L^dag R>  (int64 exact)
static void lt_accum(void){
  PROC_SITES
    const int32_t*p=grid[s].psi;
    int64_t xr2=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
                  +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    int64_t xi2=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
                  +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    int64_t ar=ss64(xr2,20),ai=ss64(xi2,20);
    grid[s].localTime+=(uint64_t)isqrt64((uint64_t)(ar*ar)
                                         +(uint64_t)(ai*ai));
  PROC_END}

// ---------- gauge sector ----------
// B derived, never stored: B_a at the primal face (x,y,z) = forward
// curl of A on the 4 canonical plaquette edges — int64 throughout,
// bound counter at |B| >= 1<<30 (2*B*B would crowd int64 in H_EM).
static int64_t BBOUND=0;
static inline int64_t curlA(int x,int y,int z,int a){
  int64_t b;
  if(a==0)b= grid[IDX(x,(y+1)&NYM,z)].A[2]-grid[IDX(x,y,z)].A[2]
           -(grid[IDX(x,y,(z+1)&NZM)].A[1]-grid[IDX(x,y,z)].A[1]);
  else if(a==1)b= grid[IDX(x,y,(z+1)&NZM)].A[0]-grid[IDX(x,y,z)].A[0]
                -(grid[IDX((x+1)&NXM,y,z)].A[2]-grid[IDX(x,y,z)].A[2]);
  else b= grid[IDX((x+1)&NXM,y,z)].A[1]-grid[IDX(x,y,z)].A[1]
        -(grid[IDX(x,(y+1)&NYM,z)].A[0]-grid[IDX(x,y,z)].A[0]);
  if(b>=(1LL<<30)||b<=-(1LL<<30))BBOUND++;
  return b;}

static int EM_EVOLVE=0,EM_COIL=0,OPENBOX=0;

static inline int on_shell(int x,int y,int z){
  return OPENBOX>0&&(x<OPENBOX||y<OPENBOX||z<OPENBOX||
         x>=NX-OPENBOX||y>=NY-OPENBOX||z>=NZ-OPENBOX);}

/* forward curl of sshift32(F,1) on an E-type field — moore26
 * mx_curlEt (pre-shifted: keep rounding out of the divergence
 * algebra, book the dropped bits through waveRem instead) */
static inline int64_t curlEt_(int x,int y,int z,int a,
                              const int32_t (*F)[3]){
  if(a==0)return sshift32(F[IDX(x,(y+1)&NYM,z)][2],1)
               -sshift32(F[IDX(x,y,z)][2],1)
               -(sshift32(F[IDX(x,y,(z+1)&NZM)][1],1)
                -sshift32(F[IDX(x,y,z)][1],1));
  if(a==1)return sshift32(F[IDX(x,y,(z+1)&NZM)][0],1)
               -sshift32(F[IDX(x,y,z)][0],1)
               -(sshift32(F[IDX((x+1)&NXM,y,z)][2],1)
                -sshift32(F[IDX(x,y,z)][2],1));
  return sshift32(F[IDX((x+1)&NXM,y,z)][1],1)
        -sshift32(F[IDX(x,y,z)][1],1)
        -(sshift32(F[IDX(x,(y+1)&NYM,z)][0],1)
         -sshift32(F[IDX(x,y,z)][0],1));}

/* Ampere needs the backward curl of the PRE-SHIFTED plaquette
 * field sshift64(B1,1) — B1 evaluated from A on the fly. */
static inline int64_t Bt(int x,int y,int z,int a){
  return sshift64(curlA(x&NXM,y&NYM,z&NZM,a),1);}
static inline int64_t curlBt(int x,int y,int z,int a){
  if(a==0)return Bt(x,y,z,2)-Bt(x,(y-1)&NYM,z,2)
               -(Bt(x,y,z,1)-Bt(x,y,(z-1)&NZM,1));
  if(a==1)return Bt(x,y,z,0)-Bt(x,y,(z-1)&NZM,0)
               -(Bt(x,y,z,2)-Bt((x-1)&NXM,y,z,2));
  return Bt(x,y,z,1)-Bt((x-1)&NXM,y,z,1)
        -(Bt(x,y,z,0)-Bt(x,(y-1)&NYM,z,0));}

/* ledger backward curl of the RAW plaquette field:
 * fsel 1 = post-Faraday B1 = curlE(A1);  fsel 0 = B0 = B1 + curlEt */
static inline int64_t Bplaq(int x,int y,int z,int a,int fsel){
  int64_t b=curlA(x,y,z,a);
  if(!fsel)b+=curlEt_(x,y,z,a,(const int32_t(*)[3])E0);
  return b;}
static inline int64_t curlB_raw(int x,int y,int z,int a,int fsel){
  if(a==0)return Bplaq(x,y,z,2,fsel)-Bplaq(x,(y-1)&NYM,z,2,fsel)
               -(Bplaq(x,y,z,1,fsel)-Bplaq(x,y,(z-1)&NZM,1,fsel));
  if(a==1)return Bplaq(x,y,z,0,fsel)-Bplaq(x,y,(z-1)&NZM,0,fsel)
               -(Bplaq(x,y,z,2,fsel)-Bplaq((x-1)&NXM,y,z,2,fsel));
  return Bplaq(x,y,z,1,fsel)-Bplaq((x-1)&NXM,y,z,1,fsel)
        -(Bplaq(x,y,z,0,fsel)-Bplaq(x,(y-1)&NYM,z,0,fsel));}
static inline int64_t curlE_raw(int x,int y,int z,int a){
  if(a==0)return (int64_t)grid[IDX(x,(y+1)&NYM,z)].E[2]
                -grid[IDX(x,y,z)].E[2]
               -((int64_t)grid[IDX(x,y,(z+1)&NZM)].E[1]
                -grid[IDX(x,y,z)].E[1]);
  if(a==1)return (int64_t)grid[IDX(x,y,(z+1)&NZM)].E[0]
                -grid[IDX(x,y,z)].E[0]
               -((int64_t)grid[IDX((x+1)&NXM,y,z)].E[2]
                -grid[IDX(x,y,z)].E[2]);
  return (int64_t)grid[IDX((x+1)&NXM,y,z)].E[1]
        -grid[IDX(x,y,z)].E[1]
        -((int64_t)grid[IDX(x,(y+1)&NYM,z)].E[0]
         -grid[IDX(x,y,z)].E[0]);}

/* settle the sub-quantum wave ledger at one site: rem -= dH, whole
 * W_QUANT units flow rem<->heat; unpayable debit stays negative
 * (counted in the invariant), never minted. */
static inline void book_wave_dh(int si,int64_t dH){
  NodeState*n=&grid[si];
  n->waveRem-=dH;
  int64_t r=n->waveRem;
  if(r>=W_QUANT){
    int64_t u=r/W_QUANT,room=(int64_t)INT32_MAX-(int64_t)n->heat;
    int64_t cr=u<room?u:room;
    if(cr>0){n->heat+=(int32_t)cr;n->waveRem-=cr*W_QUANT;}
  }else if(r<0){
    int64_t need=(-r+W_QUANT-1)/W_QUANT;
    int64_t h=(int64_t)n->heat;
    int64_t dr=need<h?need:h;
    if(dr>0){n->heat-=(int32_t)dr;n->waveRem+=dr*W_QUANT;}
  }
}

// one temporal-gauge Yee substep (c_EM = 1/2 per substep, x2 = 1)
static void mx_substep(int sub){
  for(int s=0;s<NSITES;s++){E0[s][0]=grid[s].E[0];
    E0[s][1]=grid[s].E[1];E0[s][2]=grid[s].E[2];}
  /* Faraday: A1 = A0 - sshift32(E0,1)  =>  B1 = B0 - curlE(Et) */
  PROC_SITES
    for(int a=0;a<3;a++)
      grid[s].A[a]-=sshift32(E0[s][a],1);
  PROC_END
  /* Ampere-Maxwell: E1 = E0 + curlB(sshift(B1,1)) - js + sponge */
  PROC_SITES
    int shell_=on_shell(x,y,z);
    for(int a=0;a<3;a++){
      int64_t ef=(int64_t)E0[s][a]+curlBt(x,y,z,a);
      int32_t js=sub?(grid[s].J[a]-(grid[s].J[a]>>1))
                   :(grid[s].J[a]>>1);
      if(js)ef-=js;
      if(shell_&&on_shell(x+(a==0),y+(a==1),z+(a==2))){
        int64_t c=ef>INT32_MAX?INT32_MAX:ef<INT32_MIN?INT32_MIN:ef;
        ef-=sshift32((int32_t)c,2);}
      grid[s].E[a]=(int32_t)
        (ef>INT32_MAX?INT32_MAX:ef<INT32_MIN?INT32_MIN:ef);}
  PROC_END
  /* ledger pass — exact for ANY dE (free + J + sponge folded):
   *   dH = 2*dE*(E1+E0) - 2*Et*(curlB B1 + curlB B0)
   *      + curlEt*curlE(E1) - curlB(B0)*dE
   * against H_EM = 2 Sum E^2 + 2 Sum B^2 - Sum B.curlE(E) */
  PROC_SITES
    int64_t dH=0;
    for(int a=0;a<3;a++){
      int64_t e0=E0[s][a],e1=grid[s].E[a],dE=e1-e0;
      int64_t Et=sshift32(E0[s][a],1);
      int64_t cb1=curlB_raw(x,y,z,a,1);
      int64_t cb0=curlB_raw(x,y,z,a,0);
      dH+=2*dE*(e1+e0)
         -2*Et*(cb1+cb0)
         +curlEt_(x,y,z,a,(const int32_t(*)[3])E0)*curlE_raw(x,y,z,a)
         -cb0*dE;}
    book_wave_dh(s,dH);
  PROC_END}

// ---------- H_EM getter (on demand, O(N)) ----------
static int64_t H_em(void){
  int64_t h=0;
  for(int s=0;s<NSITES;s++){
    int x=s%NX,y=(s/NX)%NY,z=s/(NX*NY);
    for(int a=0;a<3;a++){
      int64_t e=grid[s].E[a];
      int64_t b=curlA(x,y,z,a);
      int64_t ce=curlE_raw(x,y,z,a);
      h+=2*e*e+2*b*b-b*ce;}}
  return h;}

// ---------- tick ----------
void weyl_tick(void){
  build_proc();
  /* Dirac sector — measure E around the whole phase (all drops
   * book to WHEAT at once, the bravais3 convention) */
  int64_t Ea=wave_E_proc();
  if(AXC_FORCED<0){
    wave_coin();
    if(TICKPAR){wave_shift(2);wave_shift(1);wave_shift(0);}
    else       {wave_shift(0);wave_shift(1);wave_shift(2);}
    wave_coin();}
  else wave_shift(AXC_FORCED);
  lt_accum();
  int64_t dE=Ea-wave_E_proc();
  WHEAT+=dE;if(dE<0)MINTS++;if(dE<MINDE)MINDE=dE;
  /* Maxwell sector */
  if(EM_EVOLVE){mx_substep(0);mx_substep(1);}
  if(!EM_COIL)
    for(int s=0;s<NSITES;s++){grid[s].J[0]=grid[s].J[1]=grid[s].J[2]=0;}
  rescan_live();
  TICK++;TICKPAR^=1;}

// ---------- init ----------
void weyl_init(int nx,int ny,int nz,uint32_t seed){
  if(nx<8||ny<8||nz<8||(nx&(nx-1))||(ny&(ny-1))||(nz&(nz-1)))
    die("dims must be powers of 2 >= 8");
  NX=nx;NY=ny;NZ=nz;NXM=NX-1;NYM=NY-1;NZM=NZ-1;NSITES=NX*NY*NZ;
  CW=NX/CHUNK;CH=NY/CHUNK;CD=NZ/CHUNK;nChunks=CW*CH*CD;
  free(grid);free(PSI2);free(E0);
  free(chunkLive);free(chunkProc);free(procList);
  grid=calloc(NSITES,sizeof(NodeState));
  PSI2=calloc((size_t)NSITES*8,sizeof(int32_t));
  E0=calloc((size_t)NSITES*3,sizeof(int32_t));
  chunkLive=calloc(nChunks,1);chunkProc=calloc(nChunks,1);
  procList=malloc(nChunks*sizeof(int));
  if(!grid||!PSI2||!E0||!chunkLive||!chunkProc||!procList)die("alloc");
  free(LUT_C);free(LUT_S);
  build_lut();
  RNG=seed?seed:1;
  RNG^=RNG>>33;RNG*=0xff51afd7ed558ccdull;
  RNG^=RNG>>33;RNG*=0xc4ceb9fe1a85ec53ull;
  RNG|=1;for(int i=0;i<10;i++)xr();
  WHEAT=0;MINDE=0;MINTS=0;AXC_FORCED=-1;TICKPAR=0;TICK=0;
  EM_EVOLVE=0;EM_COIL=0;OPENBOX=0;EMCS=EM_COUPLING_SHIFT;
  WREMHOLD=0;BBOUND=0;CHUNK_ON=1;
  weyl_setmu(0.3);}

// ---------- scalar / dial API ----------
void weyl_em_evolve(int v){EM_EVOLVE=v?1:0;}
void weyl_em_coil(int v){EM_COIL=v?1:0;}
void weyl_openbox(int v){OPENBOX=v;}
void weyl_emcs(int v){EMCS=v;}
void weyl_chunk(int v){CHUNK_ON=v?1:0;}
void weyl_wave_axis(int a){AXC_FORCED=a;}
int  weyl_em_get(int what){
  return what==0?EM_EVOLVE:what==1?EM_COIL:what==2?OPENBOX:
         what==3?EMCS:what==4?CHUNK_ON:-1;}
int  weyl_proc_count(void){return nProc;}
int  weyl_nchunks(void){return nChunks;}
void weyl_seal_reset(void){WHEAT=0;MINDE=0;MINTS=0;WREMHOLD=0;}

// ---------- field access ----------
/* BOOKING SPLIT (documented asymmetry): psi writes book o^2-n^2 into
 * WHEAT so E_wave + WHEAT stays sealed THROUGH seeds — wave_heat() can
 * read negative right after seeding (injection, not dissipation);
 * call weyl_seal_reset() for a nonnegative-heat baseline.  ae_set /
 * j_add are deliberately RAW (no waveRem/H_EM bookkeeping) so certs
 * take the EM invariant baseline post-seed. */
void weyl_psi_set(int x,int y,int z,int i,int v){
  if(i<0||i>7)return;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int64_t o=grid[s].psi[i];
  grid[s].psi[i]=cl32(v);
  int64_t n=grid[s].psi[i];
  WHEAT+=o*o-n*n;                 // booked: E+WHEAT stays constant
  mark_chunk(x,y,z);}
int weyl_psi_get(int x,int y,int z,int i){
  if(i<0||i>7)return 0;
  return grid[IDX(x&NXM,y&NYM,z&NZM)].psi[i];}
void weyl_clear_psi(void){
  for(int s=0;s<NSITES;s++){
    int64_t d=0;
    for(int u=0;u<8;u++){int64_t v=grid[s].psi[u];d+=v*v;
      grid[s].psi[u]=0;}
    WHEAT+=d;}}
/* exact zero-multiply involution — psi^c =
 * [R1r,-R1i,-R0r,R0i, -L1r,L1i,L0r,-L0i]; norm-preserving */
void weyl_charge_conj(int x,int y,int z){
  int32_t*p=grid[IDX(x&NXM,y&NYM,z&NZM)].psi,t[8];
  t[0]=p[6];t[1]=-p[7];t[2]=-p[4];t[3]=p[5];
  t[4]=-p[2];t[5]=p[3];t[6]=p[0];t[7]=-p[1];
  memcpy(p,t,sizeof t);}
void weyl_ae_set(int x,int y,int z,int which,int a,int64_t v){
  if(a<0||a>2)return;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  if(which==0)grid[s].A[a]=v;                 /* raw, unbooked — cert
      * baselines H_EM post-seed */
  else grid[s].E[a]=(int32_t)
    (v>INT32_MAX?INT32_MAX:v<INT32_MIN?INT32_MIN:v);
  mark_chunk(x,y,z);}
double weyl_ae_get(int x,int y,int z,int which,int a){
  if(a<0||a>2)return 0.0;
  int s=IDX(x&NXM,y&NYM,z&NZM);
  return which==0?(double)grid[s].A[a]:(double)grid[s].E[a];}
void weyl_j_add(int x,int y,int z,int a,int v){
  if(a<0||a>2)return;
  grid[IDX(x&NXM,y&NYM,z&NZM)].J[a]+=v;
  mark_chunk(x,y,z);}
void weyl_clear_ae(void){
  for(int s=0;s<NSITES;s++){
    memset(grid[s].A,0,sizeof grid[s].A);
    memset(grid[s].E,0,sizeof grid[s].E);
    memset(grid[s].J,0,sizeof grid[s].J);}}
double weyl_B_get(int x,int y,int z,int a){
  if(a<0||a>2)return 0.0;
  return (double)curlA(x&NXM,y&NYM,z&NZM,a);}
double weyl_divB(int x,int y,int z){
  /* FORWARD divergence — the 3-cell boundary at (x..x+1) is the only
   * stencil under which div.curlE(A) telescopes to 0 identically
   * (same convention as moore26's maxwell_div_err checker). */
  int64_t d=0;
  for(int a=0;a<3;a++){
    const int8_t*e=EDGES6[2*a];
    d+=curlA((x+e[0])&NXM,(y+e[1])&NYM,(z+e[2])&NZM,a)
      -curlA(x&NXM,y&NYM,z&NZM,a);}
  return (double)d;}
double weyl_curlE(int x,int y,int z,int a){
  if(a<0||a>2)return 0.0;
  return (double)curlE_raw(x&NXM,y&NYM,z&NZM,a);}
void weyl_gauge_cob(int x,int y,int z,
                    int64_t ch0,int64_t ch1,int64_t ch2,int64_t ch3){
  /* coboundary at site s: A_a(s) += chi(s+e_a) - chi(s) — args are
   * chi(s), chi(s+e_0), chi(s+e_1), chi(s+e_2) */
  int s=IDX(x&NXM,y&NYM,z&NZM);
  grid[s].A[0]+=ch1-ch0;grid[s].A[1]+=ch2-ch0;grid[s].A[2]+=ch3-ch0;
  mark_chunk(x,y,z);}
void weyl_gauge_psi(int x,int y,int z,int64_t chi){
  /* psi(s) *= exp(+i chi) — the sign matching A'_a = A_a + chi(s+e_a)
   * - chi(s) against shift's forward factor e^{+i A_a(s-e_a)}:
   * e^{i(A+chi(s)-chi(s-e))} . e^{i chi(s-e)} psi = e^{i chi(s)} U psi.
   * LUT multiply, trunc-to-0 drop -> WHEAT */
  int s=IDX(x&NXM,y&NYM,z&NZM);
  int idx=(int)((uint64_t)ss64(chi,EMCS)&(PHASE_P-1));
  int64_t c=LUT_C[idx],si=LUT_S[idx];
  int64_t dE=0;
  int32_t*p=grid[s].psi;
  for(int u=0;u<8;u+=2){
    int64_t pr=p[u],pi_=p[u+1];
    int64_t nr=p1(c*pr-si*pi_),ni=p1(c*pi_+si*pr);
    dE+=pr*pr+pi_*pi_-nr*nr-ni*ni;
    p[u]=(int32_t)nr;p[u+1]=(int32_t)ni;}
  WHEAT+=dE;
  mark_chunk(x,y,z);}

// ---------- readouts ----------
double weyl_wave_E(void){return (double)wave_E();}
double weyl_wave_heat(void){return (double)WHEAT;}
double weyl_wave_mints(void){return (double)MINTS;}
double weyl_wave_minde(void){return (double)MINDE;}
double weyl_H_em(void){return (double)H_em();}
double weyl_rem_total(void){
  int64_t r=WREMHOLD;
  for(int s=0;s<NSITES;s++)r+=grid[s].waveRem;
  return (double)r;}
double weyl_heat_total(void){
  int64_t h=0;for(int s=0;s<NSITES;s++)h+=grid[s].heat;return (double)h;}
double weyl_bound_count(void){return (double)BBOUND;}
double weyl_cf(void){return CF;}
double weyl_sf(void){return SF;}

double weyl_coh_get(int what){
  int64_t xr=0,xi=0,n=0,lr=0;
  for(int s=0;s<NSITES;s++){const int32_t*p=grid[s].psi;
    xr+=2*((int64_t)p[0]*p[4]+(int64_t)p[1]*p[5]
          +(int64_t)p[2]*p[6]+(int64_t)p[3]*p[7]);
    xi+=2*((int64_t)p[0]*p[5]-(int64_t)p[1]*p[4]
          +(int64_t)p[2]*p[7]-(int64_t)p[3]*p[6]);
    for(int u=0;u<8;u++){int64_t v=p[u];n+=v*v;}
    lr+=(int64_t)p[0]*p[0]+(int64_t)p[1]*p[1]
        +(int64_t)p[2]*p[2]+(int64_t)p[3]*p[3]
        -(int64_t)p[4]*p[4]-(int64_t)p[5]*p[5]
        -(int64_t)p[6]*p[6]-(int64_t)p[7]*p[7];}
  if(what==0)return (double)xr;
  if(what==1)return (double)xi;
  if(what==3)return (double)lr;
  return (double)n;}

double weyl_localtime_get(int x,int y,int z){
  return (double)grid[IDX(x&NXM,y&NYM,z&NZM)].localTime;}
double weyl_localtime_total(void){
  double s=0;for(int i=0;i<NSITES;i++)s+=(double)grid[i].localTime;
  return s;}
double weyl_E_sum(int x,int y,int z){
  int64_t e=0;int s=IDX(x&NXM,y&NYM,z&NZM);
  for(int a=0;a<3;a++){int64_t v=grid[s].E[a];e+=v*v;}
  return (double)e;}

void weyl_setmass(int x,int y,int z,int m){
  grid[IDX(x&NXM,y&NYM,z&NZM)].mass=m;mark_chunk(x,y,z);}
int32_t weyl_sitemass(int x,int y,int z){
  return grid[IDX(x&NXM,y&NYM,z&NZM)].mass;}
void weyl_setheat(int x,int y,int z,int T){
  grid[IDX(x&NXM,y&NYM,z&NZM)].heat=T;mark_chunk(x,y,z);}
int weyl_siteheat(int x,int y,int z){
  return grid[IDX(x&NXM,y&NYM,z&NZM)].heat;}
void weyl_setwall(int x,int y,int z,int t){
  grid[IDX(x&NXM,y&NYM,z&NZM)].wall=(uint8_t)t;}

/* offsetof resolver — harnesses must NEVER hardcode struct offsets
 * (moore26 lesson: the struct grows; stale tables read garbage) */
int weyl_node_off(int fid){
  switch(fid){
    case 0:return (int)offsetof(NodeState,psi);
    case 1:return (int)offsetof(NodeState,A);
    case 2:return (int)offsetof(NodeState,E);
    case 3:return (int)offsetof(NodeState,J);
    case 4:return (int)offsetof(NodeState,waveRem);
    case 5:return (int)offsetof(NodeState,mass);
    case 6:return (int)offsetof(NodeState,heat);
    case 7:return (int)offsetof(NodeState,localTime);
    case 8:return (int)offsetof(NodeState,wall);}
  return -1;}
int weyl_node_size(void){return (int)sizeof(NodeState);}
uint64_t weyl_rand(void){return xr();}
double weyl_rf(void){return rf();}

#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
const char*weyl_gitrev(void){return GIT_REV;}
