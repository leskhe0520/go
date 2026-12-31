// 구성 사활 후보를 빠르게 지어 낸다. gcc -O3 -march=native -w -o /tmp/gen tools/gen.c && /tmp/gen <초> <씨앗> > 후보.txt
// 한 줄: 둘 차례, 목표, 정답, 판(81자). 정답이 하나이고 패가 섞이지 않은 것만 낸다. 수순 길이는 tools/gen.js가 잰다
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "../engine/engine.c"
#define Z 9
static u64 gs;static int R(int n){gs^=gs<<13;gs^=gs>>7;gs^=gs<<17;return(gs>>20)%n;}
int main(int c,char**v){double end=now()+atof(v[1])*1e3;gs=atoi(v[2])*0x9E3779B97F4A7C15ull+77;static u8 b[81],S[81],W[81],O[81];long tried=0,out=0;
 IN[0]=Z;IN[1]=0;IN[2]=13;IN[3]=1;IN[4]=0;IN[5]=0;setpos();
 while(now()<end){tried++;memset(b,0,81);memset(S,0,81);memset(W,0,81);memset(O,0,81);int N=7+R(6),n=1,q=R(3)?R(2):3+R(3);S[q]=1;short l[81];l[0]=q;
  for(int g=0;g<300&&n<N;g++){int a=l[R(n)],r=NB[a][R(NN_[a])];if(S[r]||r%Z>6||r/Z>3||(r/Z>=2&&R(100)>40))continue;S[r]=1;l[n++]=r;}
  for(int i=0;i<n;i++)for(int k=0;k<NN_[l[i]];k++)if(!S[NB[l[i]][k]])W[NB[l[i]][k]]=1;
  for(int p=0;p<81;p++)if(!S[p]&&!W[p]){int t=0;for(int k=0;k<NN_[p];k++)t+=W[NB[p][k]]==1;if(t>=2&&R(100)<75)W[p]=2;}
  for(int p=0;p<81;p++)if(W[p])b[p]=1;for(int p=0;p<81;p++)if(b[p]==1)for(int k=0;k<NN_[p];k++){int r=NB[p][k];if(!S[r]&&!W[r])O[r]=1;}
  for(int p=0;p<81;p++)if(!S[p]&&!W[p]&&!O[p]){int t=0;for(int k=0;k<NN_[p];k++)t+=O[NB[p][k]]==1;if(t>=2)O[p]=2;}
  for(int p=0;p<81;p++)if(O[p]&&!(R(100)<7))b[p]=2;for(int p=0;p<81;p++)if(O[p]&&!b[p])for(int k=0;k<NN_[p];k++){int r=NB[p][k];if(!b[r]&&!S[r]&&!O[r])b[r]=2;}
  for(int k=1+R(4);k--;)b[l[R(n)]]=R(100)<62?2:1;if(R(3)==0){int p;do p=R(81);while(!W[p]);b[p]=R(2)*2;}
  int m=0;IN[4]=0;for(int p=0;p<81;p++)if(b[p])IN[5+m++]=p|b[p]<<10;IN[4]=m;IN[5+m]=0;setpos();int T=-1,sz=0,bad=0;for(int p=0;p<81&&!bad;p++)if(b[p]){if(!whole(&ROOT.b,p))bad=1;else if(b[p]==1&&gn>sz){sz=gn;T=p;}}if(bad||sz<4)continue;
  region(T);if(OUT[0]>10||OUT[0]<4)continue;SB=30000;T_=T;DC=1;
  // 흑이 먼저면 살고 백이 먼저면 잡히는 모양만
  int A[2];Bd r=ROOT.b;for(int s=1;s<=2;s++){Bd x=r;if(x.to!=s){x.to=s;x.h^=ZB[0][PASS];}if(++tg==0)tg=1;km=0;int a=slv(&x,0);km=1;int e=a<0?-1:slv(&x,0);A[s-1]=a<0||e<0?-9:a==e?a:-9;if(A[s-1]!=(s==1?0:1))break;}
  if(A[0]!=0||A[1]!=1)continue;
  for(int s=1;s<=2;s++){int w=0,a=-1,ok=1;for(int i=0;i<rn&&ok;i++){int p=RG[i];if(r.c[p])continue;Bd x=r;if(x.to!=s){x.to=s;x.h^=ZB[0][PASS];}if(play(&x,p)<0)continue;km=0;int u=slv(&x,0);km=1;int e=u<0?-1:slv(&x,0);if(u<0||e<0||u!=e){ok=0;break;}if(u==(s==1?0:1)){w++;a=p;if(w>1)ok=0;}}
   if(ok&&w==1){printf("%d %d %d ",s,T,a);for(int p=0;p<81;p++)putchar('0'+b[p]);putchar('\n');out++;}}}
 fflush(stdout);fprintf(stderr,"%ld %ld\n",tried,out);}
