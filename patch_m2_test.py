p='src/test_bravais.c'
s=open(p,encoding='utf-8').read()
def rep(old,new):
    global s
    assert old in s, "MISS: "+old[:70]
    s=s.replace(old,new)

# ============ test file ============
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
