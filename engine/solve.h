// ───────── 사활과 돌 잡기 풀이기 ─────────
// 결과 1: 공격하는 쪽이 T를 잡는다. 비긴 모양(빅)은 산 것으로 친다.
// km 0: 지키는 쪽만 패를 바로 되딸 수 있다(공격에게 가장 불리), 1: 공격하는 쪽만 바로 되딸 수 있다. 둘이 다르면 패다.
typedef struct{u64 k;u32 g;signed char v;}TTe;
#define TTN (1<<19)
static TTe TT[TTN];static u32 tg;static int T_,DC,km,lim_,SN,SB;static short RG[MAXP];static int rn;static u8 INR[MAXP];
static u64 SP[256];static int RPT=999;                                          // 되풀이에 기댄 결과는 그 자리에서만 맞으므로 적어 두지 않는다
static inline u64 skey(const Bd*b){return b->h^(b->ko>=0?ZB[0][b->ko]*3:0)^((u64)(km+1)*0xD6E8FEB86659FD93ull);}
static int splay(Bd*b,int p){int ko=b->ko;if(ko==p){int me=b->to==DC?0:1;if(km==me)b->ko=-1;}int r=play(b,p);if(r<0)b->ko=ko;return r;}
static int life(const Bd*b,int dep){                                             // 정해진 범위 안에서만 둔다
  if(!b->c[T_])return 1;if(++SN>SB)return-1;if(dep>60)return 0;
  u64 k=skey(b);TTe*t=&TT[k&(TTN-1)];if(t->g==tg&&t->k==k)return t->v;
  for(int i=dep-1;i>=0;i--)if(SP[i]==k){if(i<RPT)RPT=i;return 0;}SP[dep]=k;int rp0=RPT;RPT=999;
  int def=b->to==DC,res=def,ov=0;short mv[MAXP];int n=0;
  if(def){Bd x=*b;play(&x,PASS);int r=life(&x,dep+1);if(r==0){res=0;goto end;}if(r<0)ov=1;}
  // 활로가 한 개인 무리와 닿은 자리부터 본다
  {int hot[MAXP];for(int i=0;i<rn;i++){int p=RG[i];if(b->c[p])continue;if(def&&eyeish(b,p,DC)){int at=0;for(int j=0;j<NN_[p];j++)if(group(b,NB[p][j],2)==1)at=1;if(!at)continue;}
      if(!def&&eyeish(b,p,3-DC))continue;int s=0;for(int j=0;j<NN_[p];j++){int r=NB[p][j];if(b->c[r]){int l=group(b,r,3);s+=l==1?50+gn:l==2?6:1;}else s+=3;}int j=n++;while(j&&hot[j-1]<s){hot[j]=hot[j-1];mv[j]=mv[j-1];j--;}hot[j]=s;mv[j]=p;}}
  for(int i=0;i<n;i++){Bd x=*b;if(splay(&x,mv[i])<0)continue;int r=life(&x,dep+1);if(r<0){ov=1;if(SN>SB){if(rp0<RPT)RPT=rp0;return-1;}continue;}if(r!=def){res=r;ov=0;goto end;}}
  if(ov){if(rp0<RPT)RPT=rp0;return-1;}
end:if(ov&&res==def){if(rp0<RPT)RPT=rp0;return-1;}if(res||RPT>=dep){t->k=k;t->g=tg;t->v=res;}if(rp0<RPT)RPT=rp0;return res;}
static int capm(const Bd*b,short*mv,int def){int L=group(b,T_,lim_+1),n=0;short st[MAXP],li[16];int m=gn;__builtin_memcpy(st,GS,sizeof(short)*m);__builtin_memcpy(li,GL,sizeof(short)*L);u8 s[MAXP]={0};
#define ADD(p) if(!s[p]&&!b->c[p]){s[p]=1;mv[n++]=p;}
  for(int i=0;i<L;i++)ADD(li[i])
  for(int i=0;i<m;i++)for(int j=0;j<NN_[st[i]];j++){int r=NB[st[i]][j];if(b->c[r]==3-b->c[T_]){int l=group(b,r,3);if(l==1||(l==2&&def)){int a=GL[0],c=GL[1];ADD(a)if(l==2)ADD(c)}}}
  if(!(def&&L==1))for(int i=0;i<L;i++)for(int j=0;j<NN_[li[i]];j++)ADD(NB[li[i]][j])   // 단수일 때는 뻗거나 따내는 수만 뜻이 있다
  return n;}
// q: 단수가 아닌 공격 수를 앞으로 몇 번까지 둘 수 있는가. 끝없이 조여 보는 것을 막는다
static int capt(const Bd*b,int dep,int q){if(!b->c[T_])return 1;if(++SN>SB)return-1;int def=b->to==DC,L=group(b,T_,lim_+1);if(L>lim_)return 0;if(dep>70)return 0;
  if(!def&&L==1){Bd x=*b;if(splay(&x,GL[0])>0)return 1;}
  u64 k=skey(b)^((u64)(q+1)*0xA24BAED4963EE407ull);TTe*t=&TT[k&(TTN-1)];if(t->g==tg&&t->k==k)return t->v;for(int i=dep-1;i>=0;i--)if(SP[i]==k){if(i<RPT)RPT=i;return 0;}SP[dep]=k;int rp0=RPT;RPT=999;
  int res=def,ov=0;short mv[128];if(def&&L>1){Bd x=*b;play(&x,PASS);int r=capt(&x,dep+1,q);if(r==0){res=0;goto end;}if(r<0)ov=1;}
  {int n=capm(b,mv,def);for(int i=0;i<n;i++){Bd x=*b;if(splay(&x,mv[i])<0)continue;int nq=q;if(!def&&x.c[T_]&&group(&x,T_,2)>1&&--nq<0)continue;int r=capt(&x,dep+1,nq);if(r<0){ov=1;if(SN>SB){if(rp0<RPT)RPT=rp0;return-1;}continue;}if(r!=def){res=r;ov=0;goto end;}}}
  if(ov){if(rp0<RPT)RPT=rp0;return-1;}
end:if(res||RPT>=dep){t->k=k;t->g=tg;t->v=res;}if(rp0<RPT)RPT=rp0;return res;}
// 범위: T에서 시작해 빈칸과 지키는 돌을 따라 번진다. 공격하는 돌은 활로가 모두 안쪽이면 포함한다
EX(region) int region(int T){u8 s[MAXP]={0};short q[MAXP];int n=0;T_=T;DC=ROOT.b.c[T];q[n++]=T;s[T]=1;for(int i=0;i<n;i++)for(int j=0;j<NN_[q[i]];j++){int r=NB[q[i]][j];if(!s[r]&&ROOT.b.c[r]!=3-DC){s[r]=1;q[n++]=r;}}
  for(int ch=1;ch;){ch=0;for(int p=0;p<NP;p++)if(ROOT.b.c[p]==3-DC&&!s[p]){whole(&ROOT.b,p);int in=1;for(int i=0;i<gl;i++)in&=s[GL[i]];if(in){int m=gn;short g[MAXP];__builtin_memcpy(g,GS,2*m);for(int i=0;i<m;i++){s[g[i]]=1;q[n++]=g[i];}ch=1;}}}
  rn=0;for(int p=0;p<NP;p++)if(s[p])RG[rn++]=p;for(int i=0;i<rn;i++){OUT[1+i]=RG[i];}int e=0;for(int i=0;i<rn;i++)e+=!ROOT.b.c[RG[i]];OUT[0]=e;return rn;}
// 둘 차례의 모든 수를 풀어 본다. kind 0 사활, 1 잡기(lim: 활로가 이보다 많아지면 달아난 것)
// OUT: [그냥 두면(손 빼면), 수의 수, (칸, km0 결과, km1 결과)…]  -1은 한도 안에 못 푼 것
static int slv(const Bd*b,int kind){SN=0;RPT=999;return kind?capt(b,0,lim_):life(b,0);}
EX(solve) int solve(int T,int kind,int lim,int budget){T_=T;DC=ROOT.b.c[T];lim_=lim;SB=budget;if(!DC)return-2;if(!kind&&!rn)return-3;
  if(++tg==0)tg=1;Bd r=ROOT.b,x=r;play(&x,PASS);km=0;int a=slv(&x,kind);km=1;int c=slv(&x,kind);OUT[0]=a;OUT[1]=c;int n=0;short mv[MAXP];
  if(kind)n=capm(&r,mv,r.to==DC);else for(int i=0;i<rn;i++)if(!r.c[RG[i]])mv[n++]=RG[i];float*q=OUT+3;int m=0;
  for(int i=0;i<n;i++){x=r;km=0;if(play(&x,mv[i])<0)continue;int u=slv(&x,kind);km=1;int v=slv(&x,kind);*q++=mv[i];*q++=u;*q++=v;m++;}OUT[2]=m;return m;}
// 지금 차례 그대로의 결과: km0 + 3*km1 (각각 -1,0,1에 1을 더한 값)
EX(value) int value(int T,int kind,int lim,int budget){T_=T;DC=ROOT.b.c[T];if(!DC)return 2+3*2;lim_=lim;SB=budget;if(++tg==0)tg=1;km=0;int a=slv(&ROOT.b,kind);km=1;int c=slv(&ROOT.b,kind);return(a+1)+3*(c+1);}
