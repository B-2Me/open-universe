/* test_m26max — Campaign 6 Stage-1 invariant smoke test for qMaxwell.
 *   cl /O2 moore26.c test_m26max.c /Fe:test_m26max.exe
 * Checks, per tick:
 *   A. divB == 0 everywhere (bit-exact)
 *   B. divE - Q_SCALE*charge - rho_inj == 0 at every interior site
 *   C. ledger: d(H_EM + sum(waveRem) + W_QUANT*(sum heat + exports))==0
 *   D. dressed +q/-q pair relaxes toward 1/r^2 (Er*r^2 flat-ish)
 * args: [antenna 0|1] [openbox 0|2] [dress 0|1]
 */
#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
#include <math.h>

extern void     moore26_init(int w,int h,int d);
extern void     moore26_tick(void);
extern void     moore26_maxwell_set(int v);
extern void     moore26_maxwell_J_add(int x,int y,int z,int a,int32_t dj);
extern void     moore26_maxwell_dress_charge(int x,int y,int z,int32_t dq);
extern int32_t  moore26_maxwell_E_get(int x,int y,int z,int a);
extern int32_t  moore26_maxwell_B_get(int x,int y,int z,int a);
extern int64_t  moore26_maxwell_H_get(void);
extern int64_t  moore26_maxwell_div_err_get(int which);
extern int64_t  moore26_wave_rem_get(void);
extern void     moore26_charge_set(int x,int y,int z,int v);
extern uint16_t moore26_heat_get(int x,int y,int z);
extern uint64_t moore26_export_get(int i);
extern void     moore26_openbox_set(int v);
extern int64_t  moore26_maxwell_div_at(int x,int y,int z);
extern uint64_t moore26_events(int i);
extern int32_t  moore26_charge_get(int x,int y,int z);
extern int32_t  moore26_chargeflight_get(int x,int y,int z,int c);
extern uint64_t moore26_ledger_get(void);

#define W_QUANT (1LL<<20)
#define QS 256

static int64_t inv(void){
    int64_t e=0;
    for(int i=0;i<4;i++)e+=(int64_t)moore26_export_get(i);
    return moore26_maxwell_H_get()+moore26_wave_rem_get()
          +W_QUANT*(moore26_ledger_get()+e);
}

int main(int argc,char**argv){
    int ant=argc>1?atoi(argv[1]):1;
    int ob =argc>2?atoi(argv[2]):2;
    int drs=argc>3?atoi(argv[3]):1;
    int dial=argc>4?atoi(argv[4]):0x10;
    moore26_init(32,32,32);
    moore26_openbox_set(ob);
    moore26_maxwell_set(dial);
    if(drs){
        moore26_charge_set(11,16,16,+256);
        moore26_charge_set(22,16,16,-256);
        moore26_maxwell_dress_charge(11,16,16,+256);
        moore26_maxwell_dress_charge(22,16,16,-256);
    }
    printf("ant=%d ob=%d dress=%d | t=0  divB=%lld divE=%lld H=%lld\n",
        ant,ob,drs,
        (long long)moore26_maxwell_div_err_get(0),
        (long long)moore26_maxwell_div_err_get(1),
        (long long)moore26_maxwell_H_get());
    int64_t I0=inv();
    uint64_t L0=moore26_ledger_get();
    int64_t H0=moore26_maxwell_H_get()+moore26_wave_rem_get();
    int bad=0,fb=0,fe=0,fi=0;
    for(int t=1;t<=200;t++){
        if(ant&&t<=40)
            moore26_maxwell_J_add(16,16,16,2,
                (t%8<4)?4000:-4000);
        moore26_tick();
        int64_t dB=moore26_maxwell_div_err_get(0);
        int64_t dE=moore26_maxwell_div_err_get(1);
        int64_t I=inv(),dI=I-I0;I0=I;
        uint64_t L=moore26_ledger_get();
        int64_t H=moore26_maxwell_H_get()+moore26_wave_rem_get();
        if(dB){bad++;if(!fb)fb=t;}
        if(dE){bad++;if(!fe)fe=t;}
        if(dI){bad++;if(!fi)fi=t;
            printf("t=%3d  divB=%lld divE=%lld dI=%lld dHrem=%lld dL=%lld\n",
                   t,(long long)dB,(long long)dE,(long long)dI,
                   (long long)(H-H0),(long long)((int64_t)L-(int64_t)L0));}
        H0=H;L0=L;
    }
    printf("first-fail t: divB=%d divE=%d dI=%d | bad=%d\n",fb,fe,fi,bad);
    /* locate residual Gauss sites (bounded print) */
    int np=0;
    for(int z=0;z<32&&np<16;z++)for(int y=0;y<32&&np<16;y++)
    for(int x=0;x<32&&np<16;x++){
        int64_t d=moore26_maxwell_div_at(x,y,z);
        if(d){
            int32_t cf=0;
            for(int c=0;c<26;c++)cf+=moore26_chargeflight_get(x,y,z,c);
            printf("  divAt(%d,%d,%d)=%lld  charge=%d flight=%d\n",
                   x,y,z,(long long)d,
                   moore26_charge_get(x,y,z),cf);
            np++;
        }
    }
    printf("charge: (11,16,16)=%d (22,16,16)=%d | events:",
        moore26_charge_get(11,16,16),moore26_charge_get(22,16,16));
    for(int i=0;i<96;i++){
        uint64_t e=moore26_events(i);
        if(e)printf(" ev%d=%llu",i,(unsigned long long)e);
    }
    printf("\n");
    printf("radial E_y from +q (r, Er, Er*r^2):\n");
    for(int r=4;r<=12;r+=2){
        int32_t e=moore26_maxwell_E_get(11,16+r,16,1);
        printf("  r=%2d  E=%8d  E*r^2=%lld\n",r,e,
               (long long)e*r*r);
    }
    printf("%s\n",bad?"FAIL":"ALL INVARIANTS EXACT");
    return bad?1:0;
}
