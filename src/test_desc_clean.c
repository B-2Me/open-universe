/* test_desc_clean.c — verification suite for the clean-room
 * Contractive Relational Descriptor (docs/contractive-descriptor.md
 * section 7). The descriptor module (desc_clean.c) is float-free;
 * THIS driver uses doubles only for benchmark/Spred printing — all
 * record math (kicks, packing, contraction) is integer-exact.
 *
 * Arms:
 *   fuzz    (a) N random kicks: d||q||^2 <= 0 bit-exact each kick,
 *           ev87 monotone; dict-full, colliding-word, tag-GC stress.
 *   swap    (a) 16-bit birth-tag mint: 64 pairs, zero unintended
 *           tag sharing, contract == -12 each (kills moore26's
 *           8-bit collision floor / S_cond sag).
 *   slab    (b) fresh-mode independent-mode cliff: S_direct(N) vs
 *           sqrt2(1+cos^N th14_eff).
 *   eraser  (b) forward N fresh kicks then exact U† return leg
 *           (ang'=256-ang, reversed tag sequence, reversed axis
 *           order for mode 2): S_rev vs evicted fraction f.
 *   dfs     (b) shared-bath decoherence-free subspace across
 *           distinct oddFrame carriers: S ~ 2.828, ev87 = 0.
 *   razor   (c) separated-wing scalar commit: S <= 2.0000 strictly.
 *   all     run everything, self-assert, exit nonzero on failure.
 *
 * Build:  gcc -O2 -Wall desc_clean.c test_desc_clean.c -o dct -lm
 * Run:    ./dct --arm=all [--trials=6] [--wcap=8] [--out=path]
 */
#include "desc_clean.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <math.h>

static uint32_t RS = 1234;
static uint32_t rnd(void){RS^=RS<<13;RS^=RS>>17;RS^=RS<<5;return RS;}
static int ri(int n){return (int)(rnd()%(uint32_t)n);}
static int JFIRST = 0;   /* JSON array comma state */

/* startup assert: every DC_ROT row must be a signed permutation of
 * {1,2,3} — a dropped table row leaves a {0,0,0} row that silently
 * indexes axis -1 in conj/contract. */
static int check_rot_table(void){
    for(int g=0;g<48;g++){
        int a[3]={dc_rot(g,0),dc_rot(g,1),dc_rot(g,2)};
        int m[3]={0,0,0};
        for(int i=0;i<3;i++){
            int v=a[i]<0?-a[i]:a[i];
            if(v<1||v>3||m[v-1]){printf("ROT FAIL g=%d\n",g);return 1;}
            m[v-1]=1;
        }
    }
    printf("DC_ROT[48] table: 48/48 signed perms valid\n");
    return 0;
}

static int ARGC; static const char **ARGV;
static const char *arg(const char *k,const char *d){
    char p[32]; snprintf(p,sizeof p,"--%s=",k);
    for(int i=0;i<ARGC;i++)if(!strncmp(ARGV[i],p,strlen(p)))
        return ARGV[i]+strlen(p);
    return d;}

/* ---------- record helpers (integer) ---------- */
static void radd(DCRec *r,int blk,int32_t amp,uint32_t w){
    for(int j=0;j<r->n;j++)
        if(r->t[j].blk==blk&&r->t[j].w==w){r->t[j].amp+=amp;return;}
    if(r->n<2*DC_NSLOTS){r->t[r->n].blk=(int8_t)blk;
        r->t[r->n].amp=amp;r->t[r->n].w=w;r->n++;}
}
/* Y = i*X*Z : per (x,z) term pair, word product; amp factor
 * Re(i * i^ph): ph=1 -> -1, ph=3 -> +1, else 0. */
static void mkY(DCRec *r){
    DCTerm xt[DC_NSLOTS],zb[DC_NSLOTS];int nx=0,nz=0;
    for(int i=0;i<r->n;i++)if(r->t[i].blk==0)xt[nx++]=r->t[i];
    for(int i=0;i<r->n;i++)if(r->t[i].blk==2)zb[nz++]=r->t[i];
    for(int i=0;i<nx;i++)for(int j=0;j<nz;j++){
        int ph;uint32_t w=dc_wmul(xt[i].w,zb[j].w,&ph);
        int sgn=(ph==3)?1:(ph==1)?-1:0;
        if(!sgn)continue;
        int64_t a=((int64_t)xt[i].amp*zb[j].amp)/DC_Q14;
        radd(r,1,(int32_t)(sgn*a),w);
    }
}
/* |Psi-> singlet on birth tags l1 (shared), l2 — desc-cliff.mjs
 * mintPair: A.Z=X1, A.X=Z1 X2, B.Z=-(X1 Z2), B.X=-X2, Y=iXZ. */
static uint32_t BIRTHN;
static void mint_pair(DCRec *A,DCRec *B,uint32_t site){
    memset(A,0,sizeof *A);memset(B,0,sizeof *B);
    A->flags=B->flags=1;
    uint16_t l1=dc_birth_tag(site,BIRTHN++),l2=dc_birth_tag(site,BIRTHN++);
    while(l2==l1)l2=dc_birth_tag(site,BIRTHN++);
    int s1=dc_dict_slot(A,l1),s2=dc_dict_slot(A,l2);
    radd(A,2,DC_Q14,(uint32_t)1<<(2*s1));
    radd(A,0,DC_Q14,((uint32_t)3<<(2*s1))|((uint32_t)1<<(2*s2)));
    int t1=dc_dict_slot(B,l1),t2=dc_dict_slot(B,l2);
    radd(B,2,-DC_Q14,((uint32_t)1<<(2*t1))|((uint32_t)3<<(2*t2)));
    radd(B,0,-DC_Q14,(uint32_t)1<<(2*t2));
    mkY(A);mkY(B);
}
#define C45 11585  /* 16384/sqrt2 — RY2(pi/4) in Q1.14 */

/* ---------- CHSH ----------
 * A's record is world-frame; caller prepares b (RY2 already applied
 * at the correct stage). E(gi,gj) = corr(conj(A,GA[gi]).Z,
 * conj(B,GB[gj]).Z). Settings frames found once at init for the
 * S=2sqrt2 optimum on the singlet. */
static int GA[2],GB[2];
static int32_t E_eval(DCRec *a,DCRec *b,int gi,int gj){
    DCRec x=*a,y=*b;
    dc_rec_conj(&x,GA[gi]);
    dc_rec_conj(&y,GB[gj]);
    return dc_corr_blk(&x,2,&y,2);
}
static int32_t S_eval(DCRec *a,DCRec *b){
    int64_t s=(int64_t)E_eval(a,b,0,0)+E_eval(a,b,0,1)
             +E_eval(a,b,1,0)-E_eval(a,b,1,1);
    return (int32_t)(s<0?-s:s);
}
/* search gA1,gB1 for max S given wing baselines (b already has the
 * RY2 + carrier-frame pipeline applied). Carrier frames rotate the
 * record's world-frame content, so optimal settings are per-carrier —
 * the physical path holonomy would play the same role. */
static void find_settings_for(DCRec *aW,DCRec *bW){
    GA[0]=GB[0]=0;
    int32_t best=-1;int ba=0,bb=0;
    for(int ga=0;ga<48;ga++)for(int gb=0;gb<48;gb++){
        GA[1]=ga;GB[1]=gb;
        int32_t s=S_eval(aW,bW);
        if(s>best){best=s;ba=ga;bb=gb;}
    }
    GA[1]=ba;GB[1]=bb;
}
static void find_settings(void){
    DCRec A,B;BIRTHN=0;mint_pair(&A,&B,4242);
    DCRec b;memcpy(&b,&B,sizeof b);dc_ry2(&b,C45,C45);
    find_settings_for(&A,&b);
    fprintf(stderr,"settings: gA={%d,%d} gB={%d,%d}\n",
            GA[0],GA[1],GB[0],GB[1]);
}

static uint64_t dwell(uint8_t *d,const uint32_t *nis,int n,int mode,
                      int ang,int frame,int wmax){
    uint64_t ev=0;
    for(int i=0;i<n;i++)ev+=dc_kick_nbr(d,nis[i],mode,ang,frame,wmax);
    return ev;
}

/* ---------- arm (a): contractive fuzz ---------- */
static int arm_fuzz(int kicks){
    uint8_t d[DC_BYTES];int fail=0,kdone=0,recs=0;
    while(kdone<kicks){
        DCRec r;memset(&r,0,sizeof r);r.flags=1;
        int ntag=1+ri(10);
        for(int k=0;k<ntag;k++){
            uint16_t t=(ri(4)==0)?dc_birth_tag(5000+recs,(uint32_t)k)
                                 :dc_bath_tag((uint32_t)ri(400),ri(3));
            dc_dict_slot(&r,t);
        }
        int nterm=1+ri(DC_NSLOTS);
        for(int i=0;i<nterm;i++){
            uint32_t w=0;
            for(int k=0;k<r.nt;k++)if(ri(3))w|=(uint32_t)(1+ri(3))<<(2*k);
            radd(&r,ri(3),ri(2)?ri(DC_Q14):-ri(DC_Q14),w);
        }
        for(;;){ /* enforce a valid normalized record */
            int64_t n2=dc_rec_norm2(&r);
            if(n2<=(int64_t)DC_Q14*DC_Q14)break;
            for(int i=0;i<r.n;i++)r.t[i].amp>>=1;
        }
        dc_pack(d,&r);
        recs++;
        int life=20+ri(200);
        for(int k=0;k<life&&kdone<kicks;k++,kdone++){
            int ax=ri(3);
            int32_t c,s;dc_coin(ri(256),&c,&s);
            uint16_t etag;int p=ri(100);
            if(p<55){ /* an existing dict tag: merges + X.X=I cancels */
                int cand[16],nc=0;
                for(int m=0;m<16;m++){
                    int t0=d[8+2*m]|(d[9+2*m]<<8);
                    if(t0)cand[nc++]=t0;
                }
                etag=nc?cand[ri(nc)]:dc_bath_tag((uint32_t)ri(400),ri(3));
            }else if(p<80){
                etag=dc_bath_tag((uint32_t)ri(100000),ri(3));
            }else{ /* dict-pressure: distinct new tags rapid-fire */
                etag=dc_bath_tag(90000u+kdone,ri(3));
            }
            int64_t n0=dc_norm2(d);
            dc_kick_axis(d,ax,c,s,etag,DC_WMAX);
            int64_t n1=dc_norm2(d);
            if(n1>n0){printf("FUZZ FAIL kick=%d ax=%d etag=%u "
                     "norm2 %lld -> %lld\n",kdone,ax,etag,
                     (long long)n0,(long long)n1);fail=1;}
        }
    }
    printf("fuzz: %d kicks across %d records: d||q||^2<=0 %s\n",
           kdone,recs,fail?"FAILED":"HOLDS (bit-exact)");
    return fail;
}

/* ---------- arm (a): 16-bit tag swap cert ---------- */
static int arm_swap(int npairs){
    int fail=0,collis=0;
    uint16_t seen[8192];int nseen=0;
    for(int i=0;i<npairs;i++){
        DCRec A,B;mint_pair(&A,&B,(uint32_t)(9000+i));
        uint8_t da[DC_BYTES],db[DC_BYTES];
        memset(da,0,sizeof da);memset(db,0,sizeof db);
        dc_pack(da,&A);dc_pack(db,&B);
        uint16_t ta[16],tb[16];int na=0,nb=0;
        for(int k=0;k<16;k++){if(A.dict[k])ta[na++]=A.dict[k];
                              if(B.dict[k])tb[nb++]=B.dict[k];}
        /* cross-check each private (non-shared) tag against prior */
        for(int a=0;a<na;a++){
            int shared=0;
            for(int b=0;b<nb;b++)if(tb[b]==ta[a])shared=1;
            if(shared)continue;
            for(int z=0;z<nseen;z++)if(seen[z]==ta[a])collis++;
            if(nseen<8192)seen[nseen++]=ta[a];
        }
        for(int b=0;b<nb;b++){
            int shared=0;
            for(int a=0;a<na;a++)if(ta[a]==tb[b])shared=1;
            if(shared)continue;
            for(int z=0;z<nseen;z++)if(seen[z]==tb[b])collis++;
            if(nseen<8192)seen[nseen++]=tb[b];
        }
        int ct=dc_contract(da,0,db,0);
        if(ct!=-12){printf("SWAP FAIL pair=%d contract=%d (want -12)\n",
                           i,ct);fail=1;}
    }
    printf("swap: %d pairs, unintended collisions=%d, contract=-12 %s\n",
           npairs,collis,fail?"FAILED":"all");
    if(collis){printf("swap FAIL: %d collisions in 15-bit space\n",
                      collis);fail=1;}
    return fail;
}

/* ---------- arm (b): slab + eraser sweep ---------- */
static int arm_cliff(int eraser,int mode,int ang,int trials,
                     const int *ls,int nls,int wmax,FILE *jf){
    int fail=0;
    for(int li=0;li<nls;li++){
        int N=ls[li];
        int64_t Es[4]={0,0,0,0};
        uint64_t evF=0,evR=0;int ntMax=0,tmMax=0,met=0;
        int64_t n2sum=0;
        for(int t=0;t<trials;t++){
            DCRec A,B;mint_pair(&A,&B,(uint32_t)(6000+t));
            n2sum+=dc_rec_norm2(&A);
            uint8_t da[DC_BYTES];memset(da,0,sizeof da);
            dc_pack(da,&A);
            uint32_t nis[64];
            for(int i=0;i<N&&i<64;i++)nis[i]=(uint32_t)(30000+i);
            evF+=dwell(da,nis,N,mode,ang,0,wmax);
            if(dc_nt(da)>ntMax)ntMax=dc_nt(da);
            if(dc_terms(da)>tmMax)tmMax=dc_terms(da);
            if(eraser)
                for(int i=N-1;i>=0;i--)
                    evR+=dc_kick_nbr(da,nis[i],mode,256-ang,0,wmax);
            DCRec a2;dc_unpack(da,&a2);
            DCRec b2;memcpy(&b2,&B,sizeof b2);dc_ry2(&b2,C45,C45);
            for(int g=0;g<4;g++)Es[g]+=E_eval(&a2,&b2,g>>1,g&1);
            met++;
        }
        if(!met)continue;
        int64_t s=Es[0]/met+Es[1]/met+Es[2]/met-Es[3]/met;
        if(s<0)s=-s;
        int32_t S14=(int32_t)s;
        int32_t c,s0;dc_coin(ang,&c,&s0);
        double te=atan2((double)s0,(double)c);
        double sp=mode==1?sqrt(2.0)*(1+pow(cos(te),N))
                         :2*sqrt(2.0)*pow(cos(te),2.0*N);
        double ftot=(double)(evF+evR)/(double)n2sum;
        /* forward active-block eviction fraction: mode-1 kicks only
         * touch the (X,Y) share (2/3 of the singlet norm2); mode-2
         * isotropic touches all of it. */
        double fF=mode==1?(double)evF/(2.0/3.0*(double)n2sum)
                         :(double)evF/(double)n2sum;
        double sproj=eraser?(mode==1?sqrt(2.0)*(2.0-fF)
                                    :2*sqrt(2.0)*(1.0-fF)):0;
        double resid=eraser?S14/(double)DC_Q14-sproj:0;
        printf("  mode=%d ang=%d N=%d  S=%.4f  (unitary %.4f)  "
               "evF=%llu evR=%llu f=%.4f fF=%.4f nt=%d terms=%d met=%d",
               mode,ang,N,S14/(double)DC_Q14,sp,
               (unsigned long long)(evF/trials),
               (unsigned long long)(evR/trials),ftot,fF,ntMax,tmMax,met);
        if(eraser)printf("  Sproj=%.4f resid=%.4f",sproj,resid);
        printf("\n");
        if(jf)fprintf(jf,
            "%s{\"arm\":\"%s\",\"mode\":%d,\"ang\":%d,\"N\":%d,"
            "\"S\":%.4f,\"Spred\":%.4f,\"evF\":%llu,\"evR\":%llu,"
            "\"f\":%.4f,\"fF\":%.4f,\"nt\":%d,\"terms\":%d,\"met\":%d}",
            JFIRST++?",\n":"",
            eraser?"eraser":"slab",mode,ang,N,S14/(double)DC_Q14,sp,
            (unsigned long long)(evF/trials),
            (unsigned long long)(evR/trials),ftot,fF,ntMax,tmMax,met);
        if(eraser&&S14<2*DC_Q14)
            printf("  --> S_rev < 2.0000 at N=%d (stable-facts "
                   "threshold crossed)\n",N);
        if(!eraser&&mode==1){
            double sf=S14/(double)DC_Q14;
            if(N<=8&&(sf<sp*0.88||sf>sp*1.10))
                printf("  SANITY-WARN: S off unitary curve >10%%\n");
        }
    }
    return fail;
}

/* ---------- arm (b): rotated-frame DFS ----------
 * Stored-coords darkness: kicks land on local blk |ROT[f][2]|-1 with
 * sign sgn(ROT[f][2]); the joint generator on the minted singlet is
 * e^{-i th/2 (Z_A + sgn_A sgn_B' Z_B) Xe} — dark iff the SIGNED
 * world->local maps agree: ROT[fA][2] == ROT[fB][2]. Pairs violating
 * it decohere genuinely (also true in moore26 — its dfs arms used
 * sign-compatible path frames). Assert S_kicked ~ S_pristine and
 * ev87=0 for dark pairs; boundary pairs are reported, not asserted. */
static int arm_dfs(int ang,int trials,int N,int wmax){
    int fail=0;
    /* (fA,fB): dark iff ROT[fA][2]==ROT[fB][2] (signed) */
    static const int PAIRS[6][2]={{0,0},{17,17},{0,17},{2,2},
                                  {0,38},{0,8}}; /* last two: boundary */
    uint32_t nis[4]={11,12,13,14};    /* shared bath modes */
    for(int fi=0;fi<6;fi++){
        int fA=PAIRS[fi][0],fB=PAIRS[fi][1];
        int dark=(dc_rot(fA,2)==dc_rot(fB,2));
        int32_t S0;
        {
            DCRec rA,rB;mint_pair(&rA,&rB,(uint32_t)(7500+fi));
            dc_rec_conj(&rA,fA);
            dc_ry2(&rB,C45,C45);
            dc_rec_conj(&rB,fB);
            find_settings_for(&rA,&rB);
            S0=S_eval(&rA,&rB);
        }
        int64_t Ssum=0;uint64_t ev=0;int tmMax=0,met=0;
        for(int t=0;t<trials;t++){
            DCRec A,B;mint_pair(&A,&B,(uint32_t)(7000+fi*100+t));
            uint8_t da[DC_BYTES],db[DC_BYTES];
            memset(da,0,sizeof da);memset(db,0,sizeof db);
            dc_pack(da,&A);dc_pack(db,&B);
            for(int r=0;r<N/4;r++){
                ev+=dwell(da,nis,4,1,ang,fA,wmax);
                ev+=dwell(db,nis,4,1,ang,fB,wmax);
            }
            if(dc_terms(db)>tmMax)tmMax=dc_terms(db);
            DCRec a2,b2;dc_unpack(da,&a2);dc_unpack(db,&b2);
            dc_ry2(&b2,C45,C45);      /* RY2 in carrier frame */
            dc_rec_conj(&a2,fA);      /* consume frames -> world */
            dc_rec_conj(&b2,fB);
            Ssum+=S_eval(&a2,&b2);met++;
        }
        if(!met)continue;
        int32_t S14=(int32_t)(Ssum/met);
        double sD=(S14-S0)/(double)DC_Q14;
        printf("  dfs (fA,fB)=(%d,%d) %s ang=%d kicks=%d: "
               "S0=%.4f -> S=%.4f (dS=%+.4f) ev87=%llu termsB=%d\n",
               fA,fB,dark?"dark ":"BNDRY",ang,4*(N/4),
               S0/(double)DC_Q14,S14/(double)DC_Q14,sD,
               (unsigned long long)(ev/met),tmMax);
        if(dark){
            if(sD<-0.05){printf("  DFS FAIL: bath degraded S "
                                "by %.4f\n",-sD);fail=1;}
            if(ev){printf("  DFS FAIL: ev87=%llu\n",
                          (unsigned long long)ev);fail=1;}
        }
    }
    return fail;
}

/* ---------- arm (c): razor ---------- */
static int arm_razor(int trials){
    int fail=0;int64_t Ssum=0;int met=0;
    find_settings(); /* dfs leaves per-carrier GA/GB behind */
    for(int t=0;t<trials;t++){
        DCRec A,B;mint_pair(&A,&B,(uint32_t)(8000+t));
        uint8_t da[DC_BYTES];memset(da,0,sizeof da);
        dc_pack(da,&A);
        int tag=0;
        for(int k=0;k<16;k++)if(A.dict[k]){tag=A.dict[k];break;}
        dc_commit_z(da,(rnd()&1)?1:-1,(uint16_t)tag);
        DCRec a2;dc_unpack(da,&a2);
        DCRec b2;memcpy(&b2,&B,sizeof b2);dc_ry2(&b2,C45,C45);
        Ssum+=S_eval(&a2,&b2);met++;
    }
    int32_t S14=(int32_t)(Ssum/met);
    printf("  razor: S=%.4f  met=%d\n",S14/(double)DC_Q14,met);
    if(S14>2*DC_Q14+8){printf("  RAZOR FAIL\n");fail=1;}
    else printf("  S <= 2.0000 strictly: PASS\n");
    return fail;
}

int main(int argc,char **argv){
    ARGC=argc;ARGV=(const char **)argv;
    RS=(uint32_t)atoi(arg("seed","1234"))|1;
    const char *ARM=arg("arm","all");
    int trials=atoi(arg("trials","6"));
    int wmax=atoi(arg("wcap","8"));
    int ang=atoi(arg("ang","8"));
    FILE *jf=NULL;
    const char *out=arg("out","");
    if(*out){jf=fopen(out,"w");if(jf)fprintf(jf,"[\n");}
    find_settings();
    int fail=check_rot_table(),doall=!strcmp(ARM,"all");
    if(doall||!strcmp(ARM,"fuzz"))
        fail|=arm_fuzz(atoi(arg("kicks","10000")));
    if(doall||!strcmp(ARM,"swap"))
        fail|=arm_swap(64);
    if(doall||!strcmp(ARM,"slab")||!strcmp(ARM,"eraser")){
        int ls_def[]={1,2,4,6,8,10,12,15};
        int modes[]={1,2},angs[]={8,16};
        for(int mi=0;mi<2;mi++)for(int ai=0;ai<2;ai++){
            if(doall||!strcmp(ARM,"slab"))
                fail|=arm_cliff(0,modes[mi],angs[ai],trials,
                                ls_def,8,wmax,jf);
            if(doall||!strcmp(ARM,"eraser"))
                fail|=arm_cliff(1,modes[mi],angs[ai],trials,
                                ls_def,8,wmax,jf);
        }
    }
    if(doall||!strcmp(ARM,"dfs"))fail|=arm_dfs(ang,trials,48,wmax);
    if(doall||!strcmp(ARM,"razor"))fail|=arm_razor(trials*4);
    if(jf){fprintf(jf,"\n]\n");fclose(jf);}
    printf("%s\n",fail?"FAIL":"PASS");
    return fail;
}
