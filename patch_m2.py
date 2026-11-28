p='src/bravais.c'
s=open(p,encoding='utf-8').read()
def rep(old,new):
    global s
    assert old in s, "MISS: "+old[:70]
    s=s.replace(old,new)

# ---- Walker: ballistic channel-lock -> sealed kinetic registers ----
rep("""typedef struct {
  uint8_t x,y,z,F;
  int8_t prevC;              // channel arrived by (reverse forbidden)
  int8_t mom;                // -1 rest | 0..11 ballistic channel-lock:
                               // unit-speed persistence set by birth kicks,
                               // cleared (thermalized) on denial.  True
                               // sub-luminal v=p/m inertia + kinetic->heat
                               // booking is deferred to M2.
  int16_t mass;              // carried mass (counted in the sealed ledger)
  int32_t next;              // next walker at site
  int32_t bond;              // -1 | bondTab handle
} Walker;""",
"""typedef struct {
  uint8_t x,y,z,F;
  int8_t prevC;              // channel arrived by (reverse forbidden)
  int8_t dir;                // -1 ergodic | 0..11 inertial channel
  int16_t mass;              // carried mass -> rest energy E0 = mass*MH_RATIO
  int32_t ke;                // kinetic energy, 1:1 heat units (sealed ledger)
  uint32_t acc;              // fixed-point hop accumulator (16.16)
  int32_t next;              // next walker at site
  int32_t bond;              // -1 | bondTab handle
} Walker;""")

rep("""  *w=(Walker){x,y,z,F,-1,-1,0,grid[k].head,-1};""",
    """  *w=(Walker){x,y,z,F,-1,-1,0,0,0,grid[k].head,-1};""")

# ---- relativistic hop rate: v = sqrt(ke(ke+2E0))/(ke+E0) ----
rep("""// ---------- tick phases ----------""",
    """// hop rate in 16.16 fixed point from exact relativistic kinematics:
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

// ---------- tick phases ----------""")

# ---- inertial schedule + inelastic thermalization on denial ----
rep("""    int c=w->mom>=0?w->mom:(int)(rf()*12);
    if(w->mom<0){for(int t=0;t<12&&c==w->prevC;t++)c=(int)(rf()*12);}
    if(c==w->prevC){w->prevC=-1;continue;}""",
"""    // inertial: deterministic fractional accumulator (16.16) —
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
    if(c==w->prevC){w->prevC=-1;continue;}""")

rep("""    continue;
    denied: w->prevC=-1;w->mom=-1;
  }""",
"""    continue;
    denied:
      // inelastic thermalization: lost kinetic books 1:1 into local
      // collision-site heat, then the walker goes ergodic.
      grid[IDX(w->x,w->y,w->z)].heat+=w->ke;
      w->ke=0;w->dir=-1;w->acc=0;w->prevC=-1;
  }""")

# ---- mass-defect birth: 32 mass -> 2x(12 rest + 32 ke) = 256 exact ----
rep("""#define MPAIR 32
int bravais_decay(int x,int y,int z,int cA){
  int k=IDX(x,y,z);
  if(NBOND>=MAXBOND||NWK+2>NWKMAX||grid[k].mass<MPAIR)return -1;
  int a=bravais_seed_walker(x,y,z,0),b=bravais_seed_walker(x,y,z,2);
  if(a<0||b<0)return -1;
  grid[k].mass-=MPAIR;
  WK[a].mass=WK[b].mass=MPAIR/2;
  WK[a].mom=cA;WK[b].mom=cA^1;                      // +v/-v, sum p = 0
  Bond*bd=&BOND[NBOND];""",
"""// mass-defect closure: debit 32 mass (=256 heat-units) into
// 2 x (mass=12 -> 96 rest + ke=32) per wing = 2*128 = 256 exactly.
// Birth speed v = sqrt(32*224)/128 ~ 0.66c — sub-luminal cruise.
#define MPAIR 32
int bravais_decay(int x,int y,int z,int cA){
  int k=IDX(x,y,z);
  if(NBOND>=MAXBOND||NWK+2>NWKMAX||grid[k].mass<MPAIR)return -1;
  int a=bravais_seed_walker(x,y,z,0),b=bravais_seed_walker(x,y,z,2);
  if(a<0||b<0)return -1;
  grid[k].mass-=MPAIR;
  WK[a].mass=WK[b].mass=12;
  WK[a].ke=WK[b].ke=32;
  WK[a].dir=cA;WK[b].dir=cA^1;                      // +v/-v, sum p = 0
  Bond*bd=&BOND[NBOND];""")

# ---- ledger: ke column ----
rep("""void bravais_ledger(int64_t out[3]){         // mass, heat, drained
  int64_t m=0,h=0;
  for(int i=0;i<NSITES;i++){m+=grid[i].mass;h+=grid[i].heat;}
  for(int i=0;i<NWK;i++)m+=WK[i].mass;
  out[0]=m;out[1]=h;out[2]=DRAINED;}""",
"""void bravais_ledger(int64_t out[4]){         // mass, heat, drained, ke
  int64_t m=0,h=0,k=0;
  for(int i=0;i<NSITES;i++){m+=grid[i].mass;h+=grid[i].heat;}
  for(int i=0;i<NWK;i++){m+=WK[i].mass;k+=WK[i].ke;}
  out[0]=m;out[1]=h;out[2]=DRAINED;out[3]=k;}""")

rep("""double bravais_ledger_get(int what){int64_t l[3];bravais_ledger(l);
  return (what>=0&&what<3)?(double)l[what]:0.0;}""",
"""double bravais_ledger_get(int what){int64_t l[4];bravais_ledger(l);
  return (what>=0&&what<4)?(double)l[what]:0.0;}""")

# ---- single-cell wall setter (corridor cert needs a point obstacle) ----
rep("""void bravais_wall(int x,int type){          // paint a whole x-plane""",
    """void bravais_setwall(int x,int y,int z,int type){grid[IDX(x,y,z)].wall=type;}
void bravais_wall(int x,int type){          // paint a whole x-plane""")

# ---- header comment: M1 -> M2 ----
rep("""// bravais.c — Engine v2 kernel (M1): the sealed O_h^D lattice.""",
    """// bravais.c — Engine v2 kernel (M2): the sealed O_h^D lattice.""")

# ---- walker_get fields: mom -> dir + ke + acc ----
rep("""// field: 0=x 1=y 2=z 3=F 4=prevC 5=mom 6=mass 7=bond
int bravais_walker_get(int i,int field){
  if(i<0||i>=NWK)return -1;
  const Walker*w=&WK[i];
  switch(field){
    case 0:return w->x; case 1:return w->y; case 2:return w->z;
    case 3:return w->F; case 4:return w->prevC; case 5:return w->mom;
    case 6:return w->mass; case 7:return w->bond;
  }
  return -1;}""",
"""// field: 0=x 1=y 2=z 3=F 4=prevC 5=dir 6=mass 7=bond 8=ke 9=acc
int bravais_walker_get(int i,int field){
  if(i<0||i>=NWK)return -1;
  const Walker*w=&WK[i];
  switch(field){
    case 0:return w->x; case 1:return w->y; case 2:return w->z;
    case 3:return w->F; case 4:return w->prevC; case 5:return w->dir;
    case 6:return w->mass; case 7:return w->bond; case 8:return w->ke;
    case 9:return (int)w->acc;
  }
  return -1;}""")
open(p,'w',encoding='utf-8',newline='\n').write(s)
print('bravais.c M2 ok')

# ============ test file ============
p='src/test_bravais.c'
s=open(p,encoding='utf-8').read()

rep("""void bravais_wall(int,int);""",
    """void bravais_wall(int,int);
void bravais_setwall(int,int,int,int);""")
rep("""typedef struct{uint8_t x,y,z,F;int8_t prevC,mom;int16_t mass;
                  int32_t next,bond;}Walker;""",
    """typedef struct{uint8_t x,y,z,F;int8_t prevC,dir;int16_t mass;int32_t ke;
                  uint32_t acc;int32_t next,bond;}Walker;""")

# cert1: 4-column ledger + thermalization exercise
rep("""    // exercise carried walker mass: one decay mid-run, wings hold MPAIR
    bravais_setmass(2,3,3,64);init+=(int64_t)64*8;
    bravais_decay(2,3,3,0);
    for(int t=0;t<200;t++)bravais_tick(0);
    int64_t led[3];bravais_ledger(led);
    int64_t resid=init-led[0]*8-led[1]-led[2];
    printf("cert1 sealed ledger: init=%lld mass*8+heat+drained=%lld resid=%lld  %s\\n",
      (long long)init,(long long)(led[0]*8+led[1]+led[2]),(long long)resid,
      resid==0?"PASS":"FAIL");
    if(resid==0)pass++;""",
    """    // exercise carried mass + KE: decay, then a seal wall forces
    // live KE->heat thermalization mid-run
    bravais_setmass(2,3,3,64);init+=(int64_t)64*8;
    bravais_setwall(4,3,3,2);bravais_setwall(4,4,3,2);
    bravais_decay(2,3,3,0);
    for(int t=0;t<200;t++)bravais_tick(0);
    int64_t led[4];bravais_ledger(led);
    int64_t resid=init-led[0]*8-led[1]-led[2]-led[3];
    printf("cert1 sealed ledger: init=%lld mass*8+heat+drained+ke=%lld resid=%lld  %s\\n",
      (long long)init,(long long)(led[0]*8+led[1]+led[2]+led[3]),
      (long long)resid,resid==0?"PASS":"FAIL");
    if(resid==0)pass++;""")

# cert4: sub-luminal corridor + stall dephasing
rep("""    bravais_init(N,N,N,7);
    const int QUAD0[4]={0,1,3,4};
    bravais_setmass(6,5,5,64);
    int b=bravais_decay(6,5,5,0);         // native birth, mom ch0 vs ch1
    printf("cert4 Bell corridor (decay mint at (6,5,5), mom ch0/ch1):\\n");
    int ok=b>=0;
    for(int t=0;t<24&&ok;t++){
      bravais_tick(0);
      const Walker*w=bravais_walkers();
      int sep=abs(w[0].x-w[1].x)+abs(w[0].y-w[1].y)+abs(w[0].z-w[1].z);
      double s=bravais_chsh(b,QUAD0);
      if(t%4==0||t==23)
        printf("  t=%2d sep=%d  S_fix=%.4f\\n",t,sep,s);
      if(fabs(s-2.828427)>1e-3)ok=0;
    }
    printf("   -> S_fix held 2.8284 across 24 ticks: %s\\n",ok?"PASS":"FAIL");
    if(ok)pass++;""",
    """    bravais_init(N,N,N,7);
    const int QUAD0[4]={0,1,3,4};
    bravais_setmass(6,5,5,64);
    int b=bravais_decay(6,5,5,0);         // mass-defect birth v~0.66c
    printf("cert4 sub-luminal corridor (decay mint, mom ch0/ch1):\\n");
    int ok=b>=0;
    const Walker*w=bravais_walkers();
    for(int t=0;t<20&&ok;t++){
      bravais_tick(0);
      int sep=abs(w[0].x-w[1].x)+abs(w[0].y-w[1].y)+abs(w[0].z-w[1].z);
      double s=bravais_chsh(b,QUAD0);
      if(t%4==0||t==19)
        printf("  t=%2d sep=%d ke=%d/%d  S_fix=%.4f\\n",t,sep,w[0].ke,w[1].ke,s);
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
    printf("  stall: dir_a=%d ke_a=%d dheat=%ld S_after=%.4f\\n",
      (int)w[0].dir,(int)w[0].ke,dheat,sStall);
    int ok4=ok&&stalled&&dheat==32&&sStall>0;
    printf("   -> S_fix held 2.8284 sub-luminally, stall books dheat=32 + dephases: %s\\n",
      ok4?"PASS":"FAIL");
    if(ok4)pass++;""")

open(p,'w',encoding='utf-8',newline='\n').write(s)
print('test_bravais.c M2 ok')
