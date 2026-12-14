#include <stdio.h>
#include <stdint.h>
#include <stdlib.h>
extern void moore26_init(int,int,int);
extern void moore26_tick(void);
extern void moore26_maxwell_set(int);
extern void moore26_charge_set(int,int,int,int);
extern void moore26_maxwell_dress_charge(int,int,int,int32_t);
extern int64_t moore26_audit(int);
int main(void){
    moore26_init(32,32,32);
    moore26_maxwell_set(0x10);
    moore26_charge_set(11,16,16,+256);
    moore26_charge_set(22,16,16,-256);
    moore26_maxwell_dress_charge(11,16,16,+256);
    moore26_maxwell_dress_charge(22,16,16,-256);
    int64_t prev[16]={0};
    for(int t=1;t<=30;t++){
        moore26_tick();
        printf("t=%2d :",t);
        for(int p=0;p<10;p++){int64_t a=moore26_audit(p);if(a!=prev[p])printf(" ph%d=%lld",p,(long long)a);prev[p]=a;}
        printf("\n");
    }
    return 0;
}
