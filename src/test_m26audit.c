#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
extern void moore26_init(int,int,int);
extern void moore26_tick(void);
extern void moore26_maxwell_set(int);
extern void moore26_charge_set(int,int,int,int);
extern void moore26_maxwell_dress_charge(int,int,int,int32_t);
extern uint64_t moore26_ledger_get(void);
extern uint64_t moore26_ledger_part(int);
extern void *moore26_state_pointer(void);
extern int moore26_node_off(int);
extern int moore26_node_size(void);
extern int64_t moore26_maxwell_H_get(void);
extern int64_t moore26_wave_rem_get(void);
#define W_QUANT (1LL<<20)
static uint64_t P[9];
static void snap(void){for(int i=0;i<9;i++)P[i]=moore26_ledger_part(i);}
int main(void){
    moore26_init(32,32,32);
    moore26_maxwell_set(0x10);
    moore26_charge_set(11,16,16,+256);
    moore26_charge_set(22,16,16,-256);
    moore26_maxwell_dress_charge(11,16,16,+256);
    moore26_maxwell_dress_charge(22,16,16,-256);
    int ns=moore26_node_size();
    int oM=moore26_node_off(18),oH=moore26_node_off(24),
        oSB=moore26_node_off(15);
    printf("offs: mass=%d heat=%d sb=%d ns=%d\n",oM,oH,oSB,ns);
    int64_t H0=moore26_maxwell_H_get()+moore26_wave_rem_get();
    uint64_t L0=moore26_ledger_get();
    snap();
    for(int t=1;t<=60;t++){
        moore26_tick();
        int64_t H=moore26_maxwell_H_get()+moore26_wave_rem_get();
        uint64_t L=moore26_ledger_get();
        int64_t dI=(H-H0)+W_QUANT*((int64_t)L-(int64_t)L0);
        if(dI){
            printf("t=%3d dI=%lld :",(int)t,(long long)dI);
            for(int i=0;i<9;i++){
                uint64_t p=moore26_ledger_part(i);
                if(p!=P[i])printf(" p%d=%+lld",i,(long long)((int64_t)p-(int64_t)P[i]));
                P[i]=p;
            }
            /* saturation census */
            const unsigned char *g=(const unsigned char*)moore26_state_pointer();
            int cm=0,ch=0,cs=0;
            for(int i=0;i<32768;i++){
                const unsigned char *n=g+(size_t)i*ns;
                if(*(uint16_t*)(n+oM)==65535)cm++;
                if(*(uint16_t*)(n+oH)==65535)ch++;
                uint16_t sb=*(uint16_t*)(n+oSB);
                if(sb==65535)cs++;
            }
            
            printf(" | satM=%d satH=%d satSB=%d\n",cm,ch,cs);
        } else snap();
        H0=H;L0=L;
    }
    return 0;
}
