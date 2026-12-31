// 바둑판: 최대 19줄. 칸 번호는 위에서부터 줄*크기+칸, 색은 1 흑, 2 백
#pragma once
typedef unsigned char u8; typedef unsigned short u16; typedef unsigned int u32; typedef unsigned long long u64;
#define MAXP 361
#define PASS 361
static int SZ=19,NP=361; static short NB[MAXP][4]; static u8 NN_[MAXP];      // 이웃 칸
static u64 ZB[3][MAXP+1];
typedef struct{u8 c[MAXP];short ko;u8 to;u64 h;int cap[3];}Bd;               // cap[c]: 잡힌 c색 돌의 수
static u64 rs=88172645463325252ull; static u32 rnd(void){rs^=rs<<13;rs^=rs>>7;rs^=rs<<17;return(u32)(rs>>16);}
static float rf(void){return(rnd()&0xffffff)/16777216.f;}
static void set_size(int z){SZ=z;NP=z*z;for(int p=0;p<NP;p++){int x=p%z,y=p/z,n=0;if(x)NB[p][n++]=p-1;if(x<z-1)NB[p][n++]=p+1;if(y)NB[p][n++]=p-z;if(y<z-1)NB[p][n++]=p+z;NN_[p]=n;}
  static int once;if(!once){once=1;u64 s=rs;rs=0x9E3779B97F4A7C15ull;for(int c=0;c<3;c++)for(int p=0;p<=MAXP;p++)ZB[c][p]=((u64)rnd()<<32)^rnd()^((u64)rnd()<<13);rs=s;}}
// 돌무리와 활로. 활로는 max개까지만 센다
static u32 MK[MAXP],mk; static short GS[MAXP],GL[MAXP]; static int gn,gl;
static int group(const Bd*b,int p,int max){int c=b->c[p];mk+=2;gn=gl=0;GS[gn++]=p;MK[p]=mk;
  for(int i=0;i<gn;i++){int q=GS[i];for(int k=0;k<NN_[q];k++){int r=NB[q][k];if(MK[r]>=mk)continue;if(b->c[r]==c){MK[r]=mk;GS[gn++]=r;}else if(!b->c[r]){MK[r]=mk+1;GL[gl++]=r;if(gl>=max)return gl;}}}return gl;}
static int whole(const Bd*b,int p){return group(b,p,MAXP);}
// 둔다. 둘 수 없으면 -1, 아니면 잡은 돌의 수. suicide는 금지
static int play(Bd*b,int p){int c=b->to,o=3-c;
  if(p==PASS){b->ko=-1;b->to=o;b->h^=ZB[0][PASS];return 0;}
  if(b->c[p]||b->ko==p)return-1;
  int cap=0,last=-1,open=0;b->c[p]=c;b->h^=ZB[c][p];
  for(int k=0;k<NN_[p];k++){int r=NB[p][k];if(b->c[r]==o&&!group(b,r,1)){cap+=gn;last=GS[0];for(int i=0;i<gn;i++){b->c[GS[i]]=0;b->h^=ZB[o][GS[i]];}}else if(!b->c[r])open=1;}
  if(!cap&&!open&&!group(b,p,1)){b->c[p]=0;b->h^=ZB[c][p];return-1;}
  b->ko=-1;if(cap==1){group(b,p,2);if(gn==1&&gl==1)b->ko=last;}
  b->cap[o]+=cap;b->to=o;b->h^=ZB[0][PASS];return cap;}
static int eyeish(const Bd*b,int p,int c){for(int k=0;k<NN_[p];k++)if(b->c[NB[p][k]]!=c)return 0;            // 제 눈 메우기 막기
  int bad=0,n=0,x=p%SZ,y=p/SZ;for(int d=0;d<4;d++){int X=x+(d&1?1:-1),Y=y+(d&2?1:-1);if(X<0||Y<0||X>=SZ||Y>=SZ)continue;n++;if(b->c[Y*SZ+X]==3-c)bad++;}
  return n==4?bad<2:!bad;}

// ── 축 읽기 ──  loc 무리가 잡히는가. def: 지키는 쪽 차례
static int ladn;
static int lad(const Bd*b,int loc,int def,int depth){
  if(++ladn>3000||depth>150)return 0;int c=b->c[loc],L=group(b,loc,3);if(L>=3)return 0;
  if(def){if(L>=2&&!def)return 0;short st[MAXP],mv[64];int n=gn,m=0,lib=GL[0];__builtin_memcpy(st,GS,sizeof(short)*n);
    for(int i=0;i<n&&m<60;i++)for(int k=0;k<NN_[st[i]];k++){int r=NB[st[i]][k];if(b->c[r]==3-c&&group(b,r,2)==1){int q=GL[0],d=0;for(int j=0;j<m;j++)d|=mv[j]==q;if(!d&&m<60)mv[m++]=q;}}
    {int d=0;for(int j=0;j<m;j++)d|=mv[j]==lib;if(!d)mv[m++]=lib;}
    for(int i=0;i<m;i++){Bd t=*b;t.to=c;if(play(&t,mv[i])<0)continue;int l=group(&t,loc,3);if(l>=3)return 0;if(l==2&&!lad(&t,loc,0,depth+1))return 0;}
    return 1;}
  if(L==1)return 1;int a=GL[0],e=GL[1];
  for(int i=0;i<2;i++){Bd t=*b;t.to=3-c;if(play(&t,i?e:a)<0)continue;if(!t.c[loc])return 1;if(group(&t,loc,2)==1&&lad(&t,loc,1,depth+1))return 1;}
  return 0;}
// 축으로 잡히는 돌을 표시하고, work에는 상대 돌을 잡는 첫 수를 표시한다
static void ladders(const Bd*b,u8*out,u8*work){u8 seen[MAXP]={0};__builtin_memset(out,0,NP);if(work)__builtin_memset(work,0,NP);
  for(int p=0;p<NP;p++){int c=b->c[p];if(!c||seen[p])continue;int L=whole(b,p),n=gn;short st[MAXP];__builtin_memcpy(st,GS,sizeof(short)*n);int l0=GL[0],l1=GL[1];for(int i=0;i<n;i++)seen[st[i]]=1;if(L>2)continue;
    int hit=0;ladn=0;if(L==1)hit=lad(b,p,1,0);
    else for(int i=0;i<2;i++){int m=i?l1:l0;ladn=0;Bd t=*b;t.to=3-c;if(play(&t,m)<0)continue;if(!t.c[p]||(group(&t,p,2)==1&&lad(&t,p,1,0))){hit=1;if(work&&c!=b->to)work[m]=1;}}
    if(hit)for(int i=0;i<n;i++)out[st[i]]=1;}}
// ── 집 계산 재료: 한 색으로만 둘러싸인 빈 곳과 완전히 산 돌(벤슨) ──
static void area_map(const Bd*b,u8*o){                                          // 카타고 입력용: 돌과 한 색 빈 곳, 그 안의 확실히 죽은 돌
  static short reg[MAXP];short st[MAXP];
  for(int c=1;c<=2;c++){                                                          // 벤슨: c의 무리가 스스로 두 눈을 가지는가
    int nr=0;for(int p=0;p<NP;p++)reg[p]=-1;static short rs_[MAXP+1],rp[MAXP];int k=0;
    for(int p=0;p<NP;p++)if(b->c[p]!=c&&reg[p]<0){rs_[nr]=k;int h=k;rp[k++]=p;reg[p]=nr;while(h<k){int q=rp[h++];for(int j=0;j<NN_[q];j++){int r=NB[q][j];if(b->c[r]!=c&&reg[r]<0){reg[r]=nr;rp[k++]=r;}}}nr++;}
    rs_[nr]=k;short gid[MAXP],gh[MAXP];int ng=0;for(int p=0;p<NP;p++)gid[p]=-1;for(int p=0;p<NP;p++)if(b->c[p]==c&&gid[p]<0){whole(b,p);for(int i=0;i<gn;i++)gid[GS[i]]=ng;gh[ng++]=p;}
    u8 ga[MAXP],ra[MAXP];__builtin_memset(ga,1,ng);__builtin_memset(ra,1,nr);
    for(int ch=1;ch;){ch=0;static short vit[MAXP];for(int i=0;i<ng;i++)vit[i]=0;
      for(int r=0;r<nr;r++){if(!ra[r])continue;                                    // 이 빈 곳의 모든 빈칸이 닿는 무리에게는 꼭 필요한 눈
        short cand[8];int nc=-1;for(int i=rs_[r];i<rs_[r+1];i++){int q=rp[i];if(b->c[q])continue;short a[4];int na=0;for(int j=0;j<NN_[q];j++){int g=gid[NB[q][j]];if(g>=0){int d=0;for(int y=0;y<na;y++)d|=a[y]==g;if(!d)a[na++]=g;}}
          if(nc<0){nc=na;for(int y=0;y<na;y++)cand[y]=a[y];}else{int m=0;for(int y=0;y<nc;y++){int in=0;for(int z=0;z<na;z++)in|=a[z]==cand[y];if(in)cand[m++]=cand[y];}nc=m;}}
        for(int y=0;y<nc;y++)vit[cand[y]]++;}
      for(int i=0;i<ng;i++)if(ga[i]&&vit[i]<2){ga[i]=0;ch=1;for(int p=0;p<NP;p++)if(gid[p]==i)for(int j=0;j<NN_[p];j++){int r=reg[NB[p][j]];if(r>=0)ra[r]=0;}}}
    for(int p=0;p<NP;p++){if(gid[p]>=0&&ga[gid[p]])o[p]=c+2;}
    for(int r=0;r<nr;r++){int ok=ra[r],any=0,safe=1;for(int i=rs_[r];i<rs_[r+1];i++){int q=rp[i];for(int j=0;j<NN_[q];j++){int g=gid[NB[q][j]];if(g>=0){any=1;if(!ga[g])ok=0;}}
        if(!b->c[q]){int t=0;for(int j=0;j<NN_[q];j++)t|=gid[NB[q][j]]>=0;if(!t)safe++;}}
      if(ok&&any&&safe<=2)for(int i=rs_[r];i<rs_[r+1];i++)o[rp[i]]=c+2;}}
  u8 seen[MAXP]={0};for(int p=0;p<NP;p++){if(o[p]>2){o[p]-=2;continue;}if(b->c[p]){o[p]=b->c[p];continue;}if(seen[p])continue;int n=0,t=0;st[n++]=p;seen[p]=1;for(int i=0;i<n;i++){int q=st[i];for(int j=0;j<NN_[q];j++){int r=NB[q][j];if(b->c[r])t|=b->c[r];else if(!seen[r]){seen[r]=1;st[n++]=r;}}}
    for(int i=0;i<n;i++)if(o[st[i]]<3)o[st[i]]=t==1||t==2?t:0;}
}
