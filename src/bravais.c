// bravais.c — Engine v2 kernel (M2): the sealed O_h^D lattice.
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
static uint8_t BVG[12];                          // flat lift GAUGE[c]<<1
#define PE 1
#define PAR(f) ((f)&1)
static uint8_t EDGE_TRI[12][4][2];   // M5: per-edge 4 plaquette pairs (c1,c2)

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
  // M5: 4 triangular plaquettes per FCC edge.  For directed edge
  // u -c-> v the third vertex is w = u + EDGES[c1] = v + EDGES[c2],
  // i.e. EDGES[c] + EDGES[c2] == EDGES[c1]; exactly 4 common
  // neighbors -> 4 (c1,c2) pairs per edge.
  for(int c=0;c<12;c++){int n=0;
    for(int c1=0;c1<12&&n<4;c1++)for(int c2=0;c2<12;c2++){
      int ok=1;
      for(int d=0;d<3;d++)
        if(EDGES[c][d]+EDGES[c2][d]!=EDGES[c1][d]){ok=0;break;}
      if(ok){EDGE_TRI[c][n][0]=(uint8_t)c1;EDGE_TRI[c][n][1]=(uint8_t)c2;
             n++;break;}}}
}

// ---------- lattice ----------
static int NX,NY,NZ,NSITES;
#define IDX(x,y,z) (((z)*NY+(y))*NX+(x))

typedef struct {
  int32_t mass,heat;         // sealed thermo registers (exact integer)
  uint8_t wall;              // 0 none | 1 parityU | 2 seal
  uint16_t defect;           // M5: per-link Z2 defect bits, one per FCC edge c
  int32_t head;              // occupant list head (walker idx), -1
} NodeState;
static NodeState*grid=NULL;

typedef struct {
  uint8_t x,y,z,F;
  int8_t prevC;              // channel arrived by (reverse forbidden)
  int8_t dir;                // -1 ergodic | 0..11 inertial channel
  int16_t mass;              // carried mass -> rest energy E0 = mass*MH_RATIO
  int32_t ke;                // kinetic energy, 1:1 heat units (sealed ledger)
  uint32_t acc;              // fixed-point hop accumulator (16.16)
  int32_t next;              // next walker at site
  int32_t bond;              // -1 | bondTab handle
} Walker;
static Walker*WK=NULL;
static int NWK,NWKMAX;
static int64_t DRAINED;
static int64_t DENIED,G2U,U2G,SPENT,FAILOPEN;
static int EXCH_MODE=0;              // 0 off | 1 raw exchange | 2 spin-0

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
typedef struct{float psi[8];int32_t a,b;int32_t active,bsm;
  int32_t zE;                        // [re,im]x4 + Zeeman register
  float psi8[16];                    // m9 joint bond|link C^8 record
  int32_t recK,recK2,recMu,recWi;
  int16_t recC,recSl,recBit,recOn;}Bond;
              // recOn: 0 none | 1 m8 conform-pending | 2 m9 C^8 joint
static Bond BOND[MAXBOND];
static int NBOND;
static int SWAP_MODE=0;              // 0 off | 1 BSM entanglement swap
static int BSMLAST=-1,BSMN[4];       // herald record: last outcome + counts
static int mint_contact(int ai,int bi);
static int swap_contact(int wiB,int wiC);
static int link_visons(int k,int c);
static void toggle_link(int k,int c);
static int E_VISON;                      // defined with the globals
static int bond_alloc(void){
  int i;
  for(i=0;i<NBOND;i++)if(!BOND[i].active)break;
  if(i==NBOND){if(NBOND>=MAXBOND)return -1;i=NBOND++;}
  BOND[i].active=1;BOND[i].bsm=-1;BOND[i].zE=0;BOND[i].recOn=0;
  return i;
}

// complex 2x2 ops (u6 spinor rep)
static void u6(int g,float M[8]){
  const double*q=EL[g];
  M[0]=q[0];M[1]=q[1]; M[2]=q[2];M[3]=q[3];
  M[4]=-q[2];M[5]=q[3]; M[6]=q[0];M[7]=-q[1];}
// psi -> (U (x) I2) psi  (wing A) or (I2 (x) U) psi (wing B)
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

// ---------- M7: spinor Zeeman (Stern-Gerlach analyzer) ----------
// A defected link is an S-G analyzer whose field axis is the link's
// own transport axis n = (q3,q2,q1) of EL[GAUGE[c]] — u6 embeds the
// quaternion as i*(q1 sz + q2 sy + q3 sx), so the Bloch-space axis is
// the reversed component triple.  A bonded wing crossing gets its
// slot projectively read on n: P+- = (I +- sigma_n)/2 with Born
// weight (1+-s)/2, s = <psi|sigma_n(slot)|psi>.  u6(GAUGE[c]) itself
// rotates about this same axis, so the projector commutes with wing
// transport — reading the incoming or landed spinor is equivalent.
static void sigm(const double n[3],float M[8]);       // fwd (Eab block)
static double slot_proj(const Bond*b,int slot,const double n[3]){
  float M[8];sigm(n,M);double s=0;
  for(int i=0;i<2;i++)for(int j=0;j<2;j++){
    float ar=b->psi[2*(i*2+j)],ai=b->psi[2*(i*2+j)+1];
    for(int k=0;k<2;k++){
      int vi=slot?(i*2+k):(k*2+j);        // sigma acts on summed idx
      int ui=slot?j:i;                    // sigma's row index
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
// M8 deferred conformance: an outstanding record is consulted by
// reading the field bit back.  Intact -> the bond conforms to what
// the field says (project the recorded slot onto the recorded
// eigenstate in the CURRENT frame); destroyed (bit differs) -> the
// measurement un-happened, psi was never collapsed.
//
// M9 C^8 joint record: psi8 holds (branch0=aligned|0>, branch1=
// anti|1>) — the bond|link entangled state.  Consultation = branch
// sampling by norm (the Born rule as apparatus measure, no formula)
// + atomic commit of the realized classical state (toggle/zE/ke).
static void resolve_rec(Bond*b){
  if(!b->recOn)return;
  if(b->recOn==2){
    double p0=0,p1=0;
    for(int i=0;i<8;i++){p0+=(double)b->psi8[i]*b->psi8[i];
      p1+=(double)b->psi8[8+i]*b->psi8[8+i];}
    Walker*w=&WK[b->recWi];              // apparatus roll: the same
    uint64_t h=0x9e3779b97f4a7c15ull;    // hidden-variable hash —
    h^=(uint64_t)b->recK;                // deterministic on (record
    h=(h^(h>>33))*0xff51afd7ed558ccdull; // link, field microstate,
    h^=(uint64_t)grid[b->recK].defect;   // writer regs).  Born weight
    h^=(uint64_t)grid[b->recK2].defect<<16;// = branch norm, not a
    h^=(uint64_t)w->F<<24;               // formula.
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
    int zN=bit?b->recMu:-b->recMu;       // commit realized classical
    int sgD=zN-b->zE;b->zE=zN;           // state atomically: aligned
    if(!bit){                            // clears the defect (books
      int dE=(4-2*link_visons(b->recK,b->recC))*E_VISON; // dE), anti
      toggle_link(b->recK,b->recC);      // keeps it.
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
  int cur=(grid[b->recK].defect>>b->recC)&1;
  if(cur==b->recBit){const double*q=EL[GAUGE[b->recC]];
    double n[3]={q[3],q[2],q[1]};
    project_slot(b,b->recSl,n,cur==0);}}
void bravais_init(int nx,int ny,int nz,uint32_t seed){
  build_groups();
  NX=nx;NY=ny;NZ=nz;NSITES=NX*NY*NZ;
  free(grid);free(WK);
  grid=calloc(NSITES,sizeof(NodeState));
  NWKMAX=4096;WK=calloc(NWKMAX,sizeof(Walker));NWK=0;
  for(int i=0;i<NSITES;i++)grid[i].head=-1;
  NCUT=0;NBOND=0;RNG=seed?seed:1;
  RNG^=RNG>>33;RNG*=0xff51afd7ed558ccdull;   // fmix64: xorshift is GF(2)-
  RNG^=RNG>>33;RNG*=0xc4ceb9fe1a85ec53ull;  // linear, so draw k stays linear
  RNG^=RNG>>33;RNG|=1;                      // in the seed — consecutive seeds
                                            // give correlated/quantized draw
                                            // streams no warmup can fix
  for(int i=0;i<10;i++)xr();           // warm the xorshift state — the
                                      // first draws from small seeds are
                                      // low-entropy (BSM rolls read ~0)
  BSMLAST=-1;BSMN[0]=BSMN[1]=BSMN[2]=BSMN[3]=0;
  DRAINED=0;DENIED=G2U=U2G=SPENT=FAILOPEN=0;
}
void bravais_setwall(int x,int y,int z,int type){grid[IDX(x,y,z)].wall=type;}
void bravais_wall(int x,int type){          // paint a whole x-plane
  for(int z=0;z<NZ;z++)for(int y=0;y<NY;y++)
    if(((x+y+z)&1)==0)grid[IDX(x,y,z)].wall=type;
}
void bravais_cut(int seam,int gate,int cost,int hot){
  CUTS[NCUT++]=(typeof(CUTS[0])){seam,gate,cost,hot};}
int bravais_seed_walker(int x,int y,int z,int F){
  if(NWK>=NWKMAX)return -1;
  Walker*w=&WK[NWK];int k=IDX(x,y,z);
  *w=(Walker){x,y,z,F,-1,-1,0,0,0,grid[k].head,-1};
  grid[k].head=NWK;
  return NWK++;
}
void bravais_heat_range(int x0,int x1,int T){
  for(int i=0;i<NSITES;i++){int x=i%NX;
    if(x>=x0&&x<=x1)grid[i].heat=T;}}

// ---------- M5: dynamic Z2 gauge field ----------
// A per-link defect bit d_e in {0,1}, mirrored on both endpoints:
// (u,c) <-> (v=u+EDGES[c], c^1), so link reversibility P^2=e is an
// invariant by construction.  Energy lives in PLAQUETTE flux, not in
// raw link bits: each frustrated triangle (W_tri = product of the 3
// edge signs = -1) is a vison carrying E_VISON rest units.  Every FCC
// edge borders exactly 4 triangles (EDGE_TRI), so toggling a link maps
// v_before -> 4 - v_before and dE = (4-2*v_before)*E_VISON — the
// coboundary set (all 12 links around one site) flips every triangle
// twice -> dE = 0: exact Z2 gauge invariance falls out of the ledger.
static int GAUGE_MODE=0;               // 0 read-only | 1 backreaction
                                       // 2 = mode1 + Zeeman species gap
                                       // 3 = mode1 + S-G spinor readout
                                       // 4 = mode3, gap DERIVED: mu_eff =
                                       //     |(4-2vb)*E_VISON| — the link's
                                       //     own rest-energy content (vb=2
                                       //     neutral links read free)
                                       // 5,6 = alternative measures for
                                       //     discrimination: mu_eff =
                                       //     vb*E_VISON | (4-vb)*E_VISON
                                       // 7 = mode4 + measurement decomposed:
                                       //     roll = hash(psi, local defect
                                       //     microstate, site) — no rf();
                                       //     outcome bit WRITES the link
                                       //     (aligned clears, anti keeps)
static int E_VISON=8;                  // vison rest energy (heat units)
static int MU=0;                       // Zeeman quantum: g<->u gap (m2)
                                       // | bond zE step (m3; m4 derives)
void bravais_gauge_mode(int mode,int evison){
  GAUGE_MODE=mode;if(evison>0)E_VISON=evison;}
void bravais_gauge_mu(int mu){MU=mu;}

static void toggle_link(int k,int c){
  grid[k].defect^=(uint16_t)(1u<<c);
  int x=k%NX,y=(k/NX)%NY,z=k/(NX*NY);
  int nx=(x+EDGES[c][0]+NX)%NX,ny=(y+EDGES[c][1]+NY)%NY,
      nz=(z+EDGES[c][2]+NZ)%NZ;
  grid[IDX(nx,ny,nz)].defect^=(uint16_t)(1u<<(c^1));}
int bravais_link_flip(int x,int y,int z,int c){
  if(c<0||c>=12)return -1;
  int k=IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ);
  if(GAUGE_MODE==9)                      // M9: an external flip is
    for(int j=0;j<NBOND;j++)             // an uncontrolled inspection
      if(BOND[j].recOn==2&&              // of the record — it samples
         ((BOND[j].recK==k&&BOND[j].recC==c) // and commits first, so
          ||(BOND[j].recK2==k&&BOND[j].recC==(c^1))))// the flip then
        resolve_rec(&BOND[j]);           // acts on the realized bit.
  toggle_link(k,c);
  return (grid[k].defect>>c)&1;}
// M9 coherent record operation: rotate the link qubit's (|0>,|1>)
// basis of a pending joint record — the waveplate dial of the
// coherent eraser.  theta=0 leaves which-way info; theta=pi/2 mixes
// the branches with relative phase phi.
void bravais_link_rotate(int bi,double theta,double phi){
  if(bi<0||bi>=NBOND||BOND[bi].recOn!=2)return;
  Bond*b=&BOND[bi];
  double c2=cos(theta*0.5),s2=sin(theta*0.5);
  double cr=cos(phi),sr=sin(phi);
  for(int i=0;i<8;i+=2){
    double b0r=b->psi8[i],b0i=b->psi8[i+1];
    double b1r=b->psi8[8+i],b1i=b->psi8[8+i+1];
    b->psi8[i]  =(float)(c2*b0r+s2*(cr*b1r+sr*b1i));   // + e^{-iphi}b1
    b->psi8[i+1]=(float)(c2*b0i+s2*(cr*b1i-sr*b1r));
    b->psi8[8+i]  =(float)(s2*(cr*b0r-sr*b0i)-c2*b1r); // e^{iphi}b0-b1
    b->psi8[8+i+1]=(float)(s2*(sr*b0r+cr*b0i)-c2*b1i);}}
int bravais_link_get(int x,int y,int z,int c){
  if(c<0||c>=12)return -1;
  return (grid[IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ)].defect>>c)&1;}

// frustrated triangles (0..4) incident on directed link (k,c)
static int link_visons(int k,int c){
  int x=k%NX,y=(k/NX)%NY,z=k/(NX*NY);
  int nx=(x+EDGES[c][0]+NX)%NX,ny=(y+EDGES[c][1]+NY)%NY,
      nz=(z+EDGES[c][2]+NZ)%NZ;
  int j=IDX(nx,ny,nz),v=0;
  for(int ti=0;ti<4;ti++){
    int c1=EDGE_TRI[c][ti][0],c2=EDGE_TRI[c][ti][1];
    v+=((grid[k].defect>>c)^(grid[k].defect>>c1)^(grid[j].defect>>c2))&1;}
  return v;}
int bravais_link_visons(int x,int y,int z,int c){
  if(c<0||c>=12)return -1;
  return link_visons(IDX((x%NX+NX)%NX,(y%NY+NY)%NY,(z%NZ+NZ)%NZ),c);}
// exact global vison count: each triangle has 3 edges x 2 orientations
// = 6 directed incidences, so the raw sum is 6*n_visons.  ALL sites
// must be scanned: every EDGES vector has even coordinate-sum, so
// parity(x+y+z) is hop-invariant — the lattice is TWO disconnected
// FCC sublattices, each with its own triangles.  Skipping odd-parity
// sites (an earlier version did) makes half the gauge field invisible
// to the ledger's gauge_E column — mints on the odd sublattice read
// as phantom energy loss in the sealed audit.
int bravais_visons(void){
  int64_t s=0;
  for(int i=0;i<NSITES;i++){
    int x=i%NX,y=(i/NX)%NY,z=i/(NX*NY);
    for(int c=0;c<12;c++){
      int nx=(x+EDGES[c][0]+NX)%NX,ny=(y+EDGES[c][1]+NY)%NY,
          nz=(z+EDGES[c][2]+NZ)%NZ;
      int j=IDX(nx,ny,nz);
      for(int ti=0;ti<4;ti++){
        int c1=EDGE_TRI[c][ti][0],c2=EDGE_TRI[c][ti][1];
        s+=((grid[i].defect>>c)^(grid[i].defect>>c1)
           ^(grid[j].defect>>c2))&1;}}}
  return (int)(s/6);}



#define MH_RATIO 8
// hop rate in 16.16 fixed point from exact relativistic kinematics:
//   v = sqrt(ke(ke+2E0))/(ke+E0),  E0 = mass*MH_RATIO.
// ke=0 -> v=0 (parked/ergodic);  m=0,ke>0 -> v=1 (luminal, no div0);
// high ke -> smooth c=1 asymptote.  No clamps needed.
static uint32_t hop_rate(const Walker*w){
  if(w->ke<=0)return 0;
  double E0=(double)w->mass*MH_RATIO;
  double E=(double)w->ke+E0;
  double v=sqrt((double)w->ke*((double)w->ke+2.0*E0))/E;
  if(v>1.0)v=1.0;                       // fp safety at the luminal limit
  return (uint32_t)(v*65536.0);
}

// ---------- tick phases ----------
static void heat_phase(void){                // antisymmetric conduction
  for(int i=0;i<NSITES;i++){
    int x=i%NX,y=(i/NX)%NY,z=i/(NX*NY);
    for(int c=0;c<12;c++){
      int nx=(x+EDGES[c][0]+NX)%NX,ny=(y+EDGES[c][1]+NY)%NY,nz=(z+EDGES[c][2]+NZ)%NZ;
      int j=IDX(nx,ny,nz);if(j<=i)continue;
      int64_t d=(int64_t)grid[i].heat-grid[j].heat;
      int32_t dq=(int32_t)(d/16);                  // trunc-to-0: antisymmetric
      grid[i].heat-=dq;grid[j].heat+=dq;}
    {int32_t dq=grid[i].heat>>7;grid[i].heat-=dq;DRAINED+=dq;}
  }
}
static void walker_phase(int biasMilli){(void)biasMilli;
  for(int wi=0;wi<NWK;wi++){
    Walker*w=&WK[wi];
    // inertial: deterministic fractional accumulator (16.16) —
    // equal ke/mass wings share an identical schedule, so symmetric
    // pairs hold dn=0 (the Bell lockstep) at ANY sub-luminal speed.
    int c;
    if(w->dir>=0){
      w->acc+=hop_rate(w);
      if(w->acc<65536)continue;
      w->acc-=65536;
      c=w->dir;
    }else{
      c=(int)(rf()*12);
      for(int t=0;t<12&&c==w->prevC;t++)c=(int)(rf()*12);
    }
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
          // link-local Carnot gate: the crossed link's own two
          // endpoints are the heat pools (strictly local, and the
          // hot endpoint must hold >= cost so it can't underflow).
          int self=IDX(w->x,w->y,w->z);
          int srcOnLowSide=(w->x==seam);               // crossing 7<->8
          int khot=(srcOnLowSide^CUTS[ci].hot)?self:k2; // side0=x=seam
          int kcold=(khot==self)?k2:self;
          if(grid[khot].heat-grid[kcold].heat>=CUTS[ci].cost
             &&grid[khot].heat>=CUTS[ci].cost){
            grid[khot].heat-=CUTS[ci].cost;            // debit hot end
            grid[kcold].heat+=CUTS[ci].cost;           // credit cold end
            DENIED++;SPENT+=CUTS[ci].cost;
            w->prevC=-1;goto denied;}
          FAILOPEN++;
        }
        newF=BVCAY[newF][PE];
        if(prePar)U2G++;else G2U++;
        break;}
    }
    // M5: dynamic defect read during transit — a set bit on the
    // crossed link toggles species parity (g<->u), same PE insertion
    // as a painted cut but bit-addressable per link.
    int k1=IDX(w->x,w->y,w->z);
    if(GAUGE_MODE==9)                    // M9 environmental
      for(int j=0;j<NBOND;j++)           // decoherence: any crossing
        if(BOND[j].recOn==2&&            // of a recorded link consults
           ((BOND[j].recK==k1&&BOND[j].recC==c)
            ||(BOND[j].recK2==k1&&BOND[j].recC==(c^1))))
          resolve_rec(&BOND[j]);       // BEFORE the bit is read.
    if(grid[k1].defect&(1u<<c))newF=BVCAY[newF][PE];
    // M6 Zeeman species gap: on a defected-link crossing the PE flip
    // moves MU between a new "internal" ledger column and ke/heat:
    //   g->u buys +MU of internal energy from ke  (field gap = defect
    //   region); u->g releases it back.  A g walker that cannot
    //   afford the gap is refused outright — the unfavored species
    //   can't enter the field (the energetic Stern-Gerlach force).
    if(GAUGE_MODE==2&&(grid[k1].defect&(1u<<c))&&PAR(newF)
       &&w->ke<MU)goto denied;
    // M7 spinor Zeeman: the defected link reads the crossing wing's
    // slot on its own transport axis n.  The outcome (+ aligned /
    // - anti-aligned) is Born-rolled on the slot's <sigma_n>, and the
    // bond's zE register tracks stored alignment energy — the delta
    // books into the internal column.  Refusal when the anti-aligned
    // state is unaffordable = the field-gradient force.
    int sgD=0,sgZn=0,sgSl=0,sgOn=0,sgMu=0;double sgN[3]={0,0,0};
    if(GAUGE_MODE>=3&&w->bond>=0&&(grid[k1].defect&(1u<<c))){
      Bond*b=&BOND[w->bond];
      if(GAUGE_MODE>=8)resolve_rec(b);   // consult outstanding record
      const double*q=EL[GAUGE[c]];
      sgN[0]=q[3];sgN[1]=q[2];sgN[2]=q[1];
      sgSl=(b->a==wi)?0:1;
      sgMu=MU;
      if(GAUGE_MODE>=4){int vb=link_visons(k1,c);
        if(GAUGE_MODE==4||GAUGE_MODE>=7){
          sgMu=(4-2*vb)*E_VISON;if(sgMu<0)sgMu=-sgMu;}
        else if(GAUGE_MODE==5)sgMu=vb*E_VISON;
        else sgMu=(4-vb)*E_VISON;}
      if(sgMu>0){                            // vb=2 neutral: a zero-
        double s=0;                          // strength field can't
        if(GAUGE_MODE==9){                   // M9: no outcome at the
          int costA=sgMu-b->zE;              // eval — the crossing
          if(costA>0&&w->ke<costA)goto denied;// writes a C^8 joint
          sgOn=1;                            // record; refuse only if
          goto sgDone;}                      // the worst (anti) branch
        s=slot_proj(b,sgSl,sgN);             // is unaffordable.
        double roll;                         // resolve a spin — skip
        if(GAUGE_MODE>=7){                   // deterministic roll:
          uint64_t h=0x9e3779b97f4a7c15ull;  // the roll is the
          h^=(uint64_t)k1;                   // APPARATUS hidden var:
          h=(h^(h>>33))*0xff51afd7ed558ccdull;// field microstate +
          h^=(uint64_t)grid[k1].defect;      // site + walker frame
          h^=(uint64_t)grid[k2].defect<<16;  // regs.  psi enters via
          h^=(uint64_t)w->F<<24;             // the threshold s below
          h^=(uint64_t)(w->prevC+2)<<40;     // — not the roll itself
          h=(h^(h>>33))*0xc4ceb9fe1a85ec53ull;// (else the conformed
          h^=h>>33;                          // eigenstate leaks into
          roll=(h>>11)*(1.0/9007199254740992.0);}// the next outcome.
        else roll=rf();
        sgZn=(roll<(1.0+s)*0.5)?-sgMu:sgMu;
        sgD=sgZn-b->zE;
        if(sgD>0&&w->ke<sgD)goto denied;
        sgOn=1;}sgDone:;}
    // walls + contact exclusion
    if(grid[k2].wall==2||(grid[k2].wall==1&&PAR(newF)==1))goto denied;
    for(int o=grid[k2].head;o>=0;o=WK[o].next)
      if(WK[o].F==newF)goto denied;
    {
     if(grid[k1].head==wi)grid[k1].head=w->next;
     else{int o=grid[k1].head;while(o>=0&&WK[o].next!=wi)o=WK[o].next;
          if(o>=0)WK[o].next=w->next;}
     w->x=nx;w->y=ny;w->z=nz;w->F=newF;
     w->next=grid[k2].head;grid[k2].head=wi;
     w->prevC=c^1;
     // M5 backreaction: matter writes the gauge field.  After landing,
     // the crossed link toggles with the exact plaquette energy cost
     // booked against the walker (excitation debits ke and may park
     // it; relaxation credits ke for inertial wings or site heat for
     // ergodic ones; dE==0 is a free pure-gauge move).
     if(GAUGE_MODE){
       // M6 species-gap surcharge (checked on the still-set bit —
       // toggle below flips it after): landed u => g->u debit, landed
       // g => u->g release (inertial->ke, ergodic->landing heat).
       if(GAUGE_MODE==2&&(grid[k1].defect&(1u<<c))){
         if(PAR(w->F)){w->ke-=MU;
           if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
         else if(w->dir>=0)w->ke+=MU;
         else grid[k2].heat+=MU;}
       int vb=link_visons(k1,c);           // 0..4 frustrated now
       int dE=(4-2*vb)*E_VISON;
       // M9 affordability guard: if this crossing's own backreaction
       // would drop the wing below the pending record's worst-branch
       // cost, the record must decohere first (bookkeeping can't
       // survive an unaffordable realized branch).
       if(GAUGE_MODE==9&&w->bond>=0){Bond*pb=&BOND[w->bond];
         int need=pb->recMu-pb->zE;      // worst-branch delta —
         if(pb->recOn==2&&wi==pb->recWi  // only the WRITER's own mints
            &&dE>0&&w->ke-dE<need)       // can threaten the record's
           resolve_rec(pb);}             // affordability, not the
                                         // partner wing's crossings.
       // M7/8 record: a defected link's post-crossing bit IS the S-G
       // outcome — aligned clears it (toggle, books dE), anti keeps it
       // (no toggle).  The field stores the which-way record; clean
       // crossings still write (mint) as usual.
       int wasDef=grid[k1].defect&(1u<<c);
       int doT=1;
       if(GAUGE_MODE>=7&&wasDef&&sgOn
          &&(sgZn>0||GAUGE_MODE==9))doT=0;   // m9 defers the toggle:
       if(doT&&(dE<=0||w->ke>=dE)){           // the link qubit stays
         toggle_link(k1,c);                   // superposed til consult
         if(dE>0){w->ke-=dE;
           if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
         else if(dE<0){
           if(w->dir>=0)w->ke+=-dE;
           else grid[k2].heat+=-dE;}}
       if(GAUGE_MODE==8&&wasDef&&sgOn){       // M8: the record is
         Bond*rb=&BOND[w->bond];              // written now; psi
         rb->recOn=1;rb->recK=k1;rb->recC=c;  // conforms only when a
         rb->recSl=sgSl;                      // later eval consults
         rb->recBit=(grid[k1].defect>>c)&1;}  // the stored bit.
       if(GAUGE_MODE==9&&wasDef&&sgOn){       // M9: write the joint
         Bond*rb=&BOND[w->bond];              // bond|link state:
         float M[8],P0[8],P1[8];sigm(sgN,M);  // branch0 = P_+ psi
         for(int i=0;i<2;i++)for(int j=0;j<2;j++){// (aligned, defect
           int r=i*2+j;                        // clears) | link|0>;
           P0[2*r]  =0.5f*((i==j?1.f:0.f)+M[2*r]);// branch1 = P_- psi
           P0[2*r+1]=0.5f*M[2*r+1];            // (anti, defect kept)
           P1[2*r]  =0.5f*((i==j?1.f:0.f)-M[2*r]);// | link|1>.  The
           P1[2*r+1]=-0.5f*M[2*r+1];}          // link qubit itself.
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
     if(w->bond>=0){                       // wing transport u6(g_c)
       Bond*b=&BOND[w->bond];
       int sl=(b->a==wi)?0:1;
       apply_u6(b,GAUGE[c],sl);
       if(b->recOn==2){                    // M9: transport BOTH C^4
         apply_u6_psi(b->psi8,GAUGE[c],sl);// branches of the joint
         apply_u6_psi(b->psi8+8,GAUGE[c],sl);}}// record — u6 about
     if(sgOn&&GAUGE_MODE!=9){              // the record axis adds
       Bond*b=&BOND[w->bond];              // exactly pi of relative
       if(GAUGE_MODE!=8)                    // phase per hop.
         project_slot(b,sgSl,sgN,sgZn<0);   // M8 defers: the record
       b->zE=sgZn;                         //   forces psi, not us
       if(sgD>0){w->ke-=sgD;
         if(w->ke<=0){w->dir=-1;w->acc=0;w->prevC=-1;}}
       else if(sgD<0){
         if(w->dir>=0)w->ke+=-sgD;
         else grid[k2].heat+=-sgD;}}
     // M3: contact exchange — the arriver mints with the first
     // unbonded occupant.  Single-site O_h^D walkers mint and pass
     // through with zero shear (dir/ke/acc untouched).
     if(EXCH_MODE&&w->bond<0)
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&WK[o].bond<0){mint_contact(o,wi);break;}
     // M4: BSM swap — bonded arriver meets an occupant bonded on a
     // DIFFERENT pair.  b1!=b2 guard skips same-bond wing re-collisions.
     if(SWAP_MODE&&w->bond>=0)
       for(int o=grid[k2].head;o>=0;o=WK[o].next)
         if(o!=wi&&WK[o].bond>=0&&WK[o].bond!=w->bond){
           swap_contact(wi,o);break;}}
    continue;
    denied:
      // M9: settle a pending record BEFORE banking ke into heat —
      // the deferred consult debit must land on a live register,
      // not a zeroed one (signed-ke underflow slips past resid==0).
      if(GAUGE_MODE==9&&w->bond>=0){
        Bond*db=&BOND[w->bond];
        if(db->recOn==2&&db->recWi==wi)resolve_rec(db);}
      // inelastic thermalization: lost kinetic books 1:1 into local
      // collision-site heat, then the walker goes ergodic.
      grid[IDX(w->x,w->y,w->z)].heat+=w->ke;
      w->ke=0;w->dir=-1;w->acc=0;w->prevC=-1;
  }
}
void bravais_tick(int biasMilli){heat_phase();walker_phase(biasMilli);}

// ---------- mass<->heat conversion ----------
// conserved quantity: mass*MH_RATIO + heat (+ drained) — live-register
// debit clamps; dm>0 converts mass->heat, dm<0 heat->mass.
int32_t bravais_convert(int x,int y,int z,int32_t dm){
  int k=IDX(x,y,z);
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
void bravais_setmass(int x,int y,int z,int m){grid[IDX(x,y,z)].mass=m;}
int32_t bravais_sitemass(int x,int y,int z){return grid[IDX(x,y,z)].mass;}

// ---------- M3: native contact exchange mint ----------
// An unbonded walker landing on a site occupied by another unbonded
// walker (past the DeltaF=+e exclusion) mints a bondTab pair.  The
// Gamma6 spinor is read natively off the frame: |psi(F)> = U6(F>>1)|0>.
// Conjugate-sheet arrivals (dF=-e) carry the SAME ray up to sign ->
// the product is SWAP-symmetric (triplet sector), exchange leaves it
// separable: the built-in anti-counterfeit control.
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
    // spin-0 projection: singlet weight s = <psi-|a b>
    float sr=(sa[0]*sb[2]-sa[1]*sb[3])-(sa[2]*sb[0]-sa[3]*sb[1]);
    float si=(sa[0]*sb[3]+sa[1]*sb[2])-(sa[2]*sb[1]+sa[3]*sb[0]);
    if(sr*sr+si*si<1e-6f)return -1;       // no singlet sector to mint
    psi[2]=0.70710678f;psi[4]=-0.70710678f;
  }else{
    // raw U(tau=pi/8) Heisenberg exchange, global phase dropped:
    //   psi'[ij] = (a_i b_j - i a_j b_i)/sqrt2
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
void bravais_exch_mode(int m){EXCH_MODE=m;}
void bravais_swap_mode(int m){SWAP_MODE=m;}
int bravais_last_bsm(void){return BSMLAST;}
int bravais_bsm_get(int k){return (k>=0&&k<4)?BSMN[k]:-1;}
int bravais_bond_get(int bi,int what){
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
double bravais_bond_psi(int bi,int i){   // debug/cert readout [re,im]x4
  return (bi>=0&&bi<NBOND&&i>=0&&i<8)?(double)BOND[bi].psi[i]:0.0;}

// ---------- M4: BSM entanglement swap ----------
// Two bonded walkers B(b1, partner A) and C(b2, partner D) co-occupy.
// Project (B,C) onto Bell state |chi_k> = sum K[k]_bc |b>|c>; the outer
// pair collapses to Psi_AD = M K* N (2x2 complex matrix contraction),
// outcome weight p_k = ||Psi||_F^2.  One k is rolled from {p_k} via
// rf() (the herald), Psi_k normalized, and stored in a bond linking
// A<->D.  B,C return to bond=-1; zero energy moves, so the sealed
// ledger residual stays exactly 0.
// extract 2x2 matrix [wing0,wing1] from bond psi; w0a = wing0 is slot a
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
// Bell projector matrices (all real): Phi+ I, Phi- sz, Psi+ sx, Psi- isy
#define BS2 0.70710678f
static const float BELLK[4][8]={
  {BS2,0,0,0, 0,0,BS2,0},{BS2,0,0,0, 0,0,-BS2,0},
  {0,0,BS2,0, BS2,0,0,0},{0,0,BS2,0, -BS2,0,0,0}};
static int swap_contact(int wiB,int wiC){
  int bi1=WK[wiB].bond,bi2=WK[wiC].bond;
  Bond*b1=&BOND[bi1],*b2=&BOND[bi2];
  // M9: a pending coherent record must settle before the swap frees
  // its bond slot — else psi8 orphans with the ledger unbooked.
  if(GAUGE_MODE==9){resolve_rec(b1);resolve_rec(b2);}
  int wiA=b1->a==wiB?b1->b:b1->a;
  int wiD=b2->a==wiC?b2->b:b2->a;
  float M[8],N[8],T[8],Pk[4][8],pk[4]={0},tot=0;
  mat_of(b1,b1->a==wiA,M);           // M indexed [A,B]
  mat_of(b2,b2->a==wiC,N);           // N indexed [C,D]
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
// separable-control mint: bond ai-bi with the plain product of the
// wings' current frame spinors (C=0 by construction).
int bravais_bond_product(int ai,int bi){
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
// debug/cert walker-field writer (scalar ABI)
void bravais_wset(int i,int field,int v){
  if(i<0||i>=NWK)return;
  Walker*w=&WK[i];
  switch(field){
    case 3:w->F=(uint8_t)v;break; case 4:w->prevC=(int8_t)v;break;
    case 5:w->dir=(int8_t)v;break;
    case 6:w->mass=(int16_t)v;break; case 8:w->ke=v;break;
    case 9:w->acc=(uint32_t)v;break;
  }
}

// ---------- native conjugate pair-birth (decay mint) ----------
// A site holding >= MPAIR mass decays into a DeltaF=-e doublet:
// wing A (e,g)=0, wing B (-e,g)=2, opposite momentum channels (p=0),
// bondTab singlet minted at birth.  Mass is debited onto the wings so
// the sealed ledger never sees unattributed mass.
// mass-defect closure: debit 32 mass (=256 heat-units) into
// 2 x (mass=12 -> 96 rest + ke=32) per wing = 2*128 = 256 exactly.
// Birth speed v = sqrt(32*224)/128 ~ 0.66c — sub-luminal cruise.
#define MPAIR 32
int bravais_decay(int x,int y,int z,int cA){
  int k=IDX(x,y,z);
  if(NWK+2>NWKMAX||grid[k].mass<MPAIR)return -1;
  int a=bravais_seed_walker(x,y,z,0),b=bravais_seed_walker(x,y,z,2);
  if(a<0||b<0)return -1;
  grid[k].mass-=MPAIR;
  WK[a].mass=WK[b].mass=12;
  WK[a].ke=WK[b].ke=32;
  WK[a].dir=cA;WK[b].dir=cA^1;                      // +v/-v, sum p = 0
  int slot=bond_alloc();
  if(slot<0)return -1;
  Bond*bd=&BOND[slot];
  memset(bd->psi,0,sizeof bd->psi);
  bd->psi[2]=0.70710678f;bd->psi[4]=-0.70710678f;   // singlet (|01>-|10>)/sqrt2
  bd->a=a;bd->b=b;WK[a].bond=WK[b].bond=slot;
  return slot;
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
double bravais_chsh4(int bi,int a0,int a1,int b0,int b1){
  const int q[4]={a0,a1,b0,b1};return bravais_chsh(bi,q);}

// ---------- audits ----------
void bravais_ledger(int64_t out[6]){  // mass,heat,drained,ke,gaugeE,internal
  int64_t m=0,h=0,k=0,u=0;
  for(int i=0;i<NSITES;i++){m+=grid[i].mass;h+=grid[i].heat;}
  for(int i=0;i<NWK;i++){m+=WK[i].mass;k+=WK[i].ke;u+=PAR(WK[i].F);}
  out[0]=m;out[1]=h;out[2]=DRAINED;out[3]=k;
  out[4]=(int64_t)bravais_visons()*E_VISON;
  int64_t z=0;
  for(int i=0;i<NBOND;i++)if(BOND[i].active)z+=BOND[i].zE;
  out[5]=(GAUGE_MODE==2?u*MU:0)+z;}    // M6 species gap (derived state,
  // can't drift: u-parity walkers each carry MU — only charged in
  // mode 2) + M7 bond alignment registers (stored zE per active bond)
int bravais_census(int x0,int x1,int par){   // walkers on x-range by parity
  int n=0;for(int i=0;i<NWK;i++)
    if(WK[i].x>=x0&&WK[i].x<=x1&&PAR(WK[i].F)==par)n++;
  return n;}
const Walker*bravais_walkers(void){return WK;}
// field: 0=x 1=y 2=z 3=F 4=prevC 5=dir 6=mass 7=bond 8=ke 9=acc
int bravais_walker_get(int i,int field){
  if(i<0||i>=NWK)return -1;
  const Walker*w=&WK[i];
  switch(field){
    case 0:return w->x; case 1:return w->y; case 2:return w->z;
    case 3:return w->F; case 4:return w->prevC; case 5:return w->dir;
    case 6:return w->mass; case 7:return w->bond; case 8:return w->ke;
    case 9:return (int)w->acc;
  }
  return -1;}
void bravais_stats(int64_t out[5]){out[0]=DENIED;out[1]=G2U;out[2]=U2G;out[3]=SPENT;out[4]=FAILOPEN;}
double bravais_stat_get(int i){const int64_t v[5]={DENIED,G2U,U2G,SPENT,FAILOPEN};
  return (i>=0&&i<5)?(double)v[i]:-1;}
double bravais_ledger_get(int what){int64_t l[6];bravais_ledger(l);
  return (what>=0&&what<6)?(double)l[what]:0.0;}
void bravais_setheat(int x,int y,int z,int T){grid[IDX(x,y,z)].heat=T;}
int bravais_siteheat(int x,int y,int z){return grid[IDX(x,y,z)].heat;}
int bravais_nwk(void){return NWK;}
const double*bravais_EL(int i){return EL[i];}
#ifndef GIT_REV
#define GIT_REV "nogit"
#endif
const char*bravais_gitrev(void){return GIT_REV;}
uint8_t bravais_bmul(int a,int b){return BVCAY[a][b];}
uint8_t bravais_bvg(int c){return BVG[c];}
