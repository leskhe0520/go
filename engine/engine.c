// 브라우저 안에서 도는 바둑 엔진: 카타고 신경망 + 몬테카를로 트리 탐색 + 사활 풀이기
#ifdef __wasm__
#define EX(n) __attribute__((export_name(#n)))
__attribute__((import_module("env"),import_name("now"))) double now(void);
#else
#define EX(n)
#include <time.h>
static double now(void){struct timespec t;clock_gettime(CLOCK_MONOTONIC,&t);return t.tv_sec*1e3+t.tv_nsec/1e6;}
#endif
#include "go.h"
#include "nn.h"
static float exp_(float x){if(x<-87)return 0;if(x>88)x=88;float k=x*1.44269504f;int n=(int)(k<0?k-.5f:k+.5f);float r=x-n*.693359375f+n*2.12194440e-4f;float y=1+r*(1+r*(.5f+r*(.16666667f+r*(.041666667f+r*.0083333333f))));union{int i;float f;}u={(n+127)<<23};return y*u.f;}
static float log_(float x){union{float f;u32 i;}u={x};int e=(int)(u.i>>23)-127;u.i=(u.i&0x7fffff)|0x3f800000;float m=u.f;if(m>1.41421356f){m*=.5f;e++;}float t=(m-1)/(m+1),s=t*t;return e*.69314718f+2*t*(1+s*(1/3.f+s*(.2f+s*(1/7.f))));}
static float atan_(float x){float s=x<0?-1:1;x*=s;int inv=x>1;if(inv)x=1/x;float z=x*x,r=x*(.99997726f+z*(-.33262347f+z*(.19354346f+z*(-.11643287f+z*(.05265332f-z*.01172120f)))));return s*(inv?1.57079633f-r:r);}
#define sqrt_ __builtin_sqrtf

// ───────── 장면 ─────────
static int rule; static float komi;                                             // rule: 0 한국(집), 1 중국(면적)
#define MAXM 1200
typedef struct{Bd b;short mv[5];u8 mc[5];int nm;Bd p1,p2;int np;}Pos;            // 최근 다섯 수, 지난 두 장면
static Pos ROOT; static u64 HI[MAXM+512];static int nhi;
static int pmove(Pos*s,int m){s->p2=s->p1;s->p1=s->b;int c=s->b.to;if(play(&s->b,m)<0){s->b=s->p1;s->p1=s->p2;return 0;}
  for(int i=4;i;i--){s->mv[i]=s->mv[i-1];s->mc[i]=s->mc[i-1];}s->mv[0]=m;s->mc[0]=c;if(s->nm<5)s->nm++;s->np++;return 1;}
static int symp(int p,int s){if(p>=NP)return p;int x=p%SZ,y=p/SZ;if(s&1)x=SZ-1-x;if(s&2)y=SZ-1-y;if(s&4){int t=x;x=y;y=t;}return y*SZ+x;}
static float logsum;
typedef struct{float win,lead,own[MAXP],pol[MAXP+1];}Ev;                        // 둘 차례 기준
static void eval(const Pos*s,int sym,Ev*e,int wantown){static u32 f[MAXP],g[MAXP];float G[19]={0};const Bd*b=&s->b;int me=b->to,op=3-me;static u8 l0[MAXP],l1[MAXP],l2[MAXP],wk[MAXP],ar[MAXP];static u8 lib[MAXP];
  __builtin_memset(lib,0,NP);for(int p=0;p<NP;p++)if(b->c[p]&&!lib[p]){int L=group(b,p,4);if(gl>=4){L=whole(b,p);}for(int i=0;i<gn;i++)lib[GS[i]]=L>3?4:L;}
  int inc=0;for(int i=0;i<s->nm;i++){if(s->mc[i]!=(i&1?me:op))break;inc++;if(i+1<s->nm&&s->mv[i]==PASS&&s->mv[i+1]==PASS)break;}
  int endp=s->nm&&s->mv[0]==PASS;if(endp&&rule==1)inc=0,endp=0;
  ladders(b,l0,wk);if(inc>0&&s->np>0)ladders(&s->p1,l1,0);else __builtin_memcpy(l1,l0,NP);if(inc>1&&s->np>1)ladders(&s->p2,l2,0);else __builtin_memcpy(l2,l1,NP);
  if(rule==1){__builtin_memset(ar,0,NP);area_map(b,ar);}
  for(int p=0;p<NP;p++){u32 v=1;int c=b->c[p];if(c){v|=c==me?2:4;if(lib[p]<4)v|=4<<lib[p];}if(b->ko==p)v|=1<<6;if(l0[p])v|=1<<14;if(l1[p])v|=1<<15;if(l2[p])v|=1<<16;if(wk[p])v|=1<<17;if(rule==1&&ar[p])v|=ar[p]==me?1<<18:1<<19;f[p]=v;}
  for(int i=0;i<inc;i++){if(s->mv[i]==PASS)G[i]=1;else f[s->mv[i]]|=1u<<(9+i);}
  float sk=me==2?komi:-komi;G[5]=sk/20;if(rule==0)G[9]=G[10]=1;else{G[6]=1;G[7]=.5f;}G[14]=endp;
  if(rule==1){int ev=NP%2==0;float fl=ev?__builtin_floorf(sk/2)*2:__builtin_floorf((sk-1)/2)*2+1,d=sk-fl;G[18]=d<.5f?d:d<1.5f?1-d:d-2;}
  for(int p=0;p<NP;p++)g[symp(p,sym)]=f[p];
  static float po[MAXP+1],ow[MAXP];float v[3],sv[8];forward(g,G,po,v,sv,wantown?ow:0);
  float m=v[0]>v[1]?v[0]:v[1];if(rule==0&&v[2]>m)m=v[2];float w=exp_(v[0]-m),l=exp_(v[1]-m),n=rule==0?exp_(v[2]-m):0,t=w+l+n;e->win=(w+n*.5f)/t;e->lead=sv[2]*20*(1-n/t);
  float mx=-1e9f,tot=0;for(int p=0;p<NP;p++)e->pol[p]=po[symp(p,sym)];e->pol[NP]=po[NP];
  for(int p=0;p<=NP;p++){int bad=p<NP&&(b->c[p]||b->ko==p);if(bad)e->pol[p]=-1e9f;else if(e->pol[p]>mx)mx=e->pol[p];}
  for(int p=0;p<=NP;p++){float q=e->pol[p]<-1e8f?0:exp_(e->pol[p]-mx);e->pol[p]=q;tot+=q;}for(int p=0;p<=NP;p++)e->pol[p]/=tot;
  if(wantown)for(int p=0;p<NP;p++){float x=ow[symp(p,sym)];float a=exp_(x),z=1/a;e->own[p]=(a-z)/(a+z);}}

// ───────── 셈 ─────────  own: 흑이면 +. 흑 기준 점수
static float score_own(const Bd*b,const float*own,u8*dead){                       // 죽은 돌은 무리째 정한다
  u8 seen[MAXP]={0};Bd t=*b;for(int p=0;p<NP;p++){dead[p]=0;}
  for(int p=0;p<NP;p++)if(b->c[p]&&!seen[p]){whole(b,p);float s=0;for(int i=0;i<gn;i++){s+=own[GS[i]];seen[GS[i]]=1;}s/=gn;if((b->c[p]==1?s:-s)<-.35f)for(int i=0;i<gn;i++)dead[GS[i]]=1;}
  int cap[3]={0,b->cap[1],b->cap[2]};for(int p=0;p<NP;p++)if(dead[p]){cap[t.c[p]]++;t.c[p]=0;}
  float sc=-komi+(rule==0?cap[2]-cap[1]:0);u8 s2[MAXP]={0};short st[MAXP];
  for(int p=0;p<NP;p++){if(t.c[p]){if(rule==1)sc+=t.c[p]==1?1:-1;continue;}if(s2[p])continue;int n=0,k=0;st[n++]=p;s2[p]=1;for(int i=0;i<n;i++){int q=st[i];for(int j=0;j<NN_[q];j++){int r=NB[q][j];if(t.c[r])k|=t.c[r];else if(!s2[r]){s2[r]=1;st[n++]=r;}}}if(k==1)sc+=n;if(k==2)sc-=n;}
  return sc;}

// ───────── 탐색 ─────────
typedef struct{short m;float p;int ch;}Ed; typedef struct{int n,ed,ne;float w,s,u;u8 to,term;float nw,ns;}Nd;
#define MAXN 60000
#define MAXE 3000000
static Nd ND[MAXN];static Ed ED[MAXE];static int nn_,ne_;static Ev EVT;static float OWN[MAXP],rootpol[MAXP+1];static int ownn;
static float util(float w,float s){return 2*w-1+.22f*atan_(s/(SZ*1.2f))*.63662f+.12f*atan_(s/(SZ*.3f))*.63662f;}   // 흑 기준
static u8 allow[MAXP+1];static int hasallow;static float noise;
static int expand(int id,Pos*s,float*w,float*sc){Nd*d=&ND[id];d->to=s->b.to;d->n=0;d->w=d->s=d->u=0;d->ne=0;d->term=0;
  int two=s->nm>1&&s->mv[0]==PASS&&s->mv[1]==PASS;eval(s,rnd()&7,&EVT,id==0||two);int blk=s->b.to==1;*w=blk?EVT.win:1-EVT.win;*sc=blk?EVT.lead:-EVT.lead;
  if(two||id==0){float o[MAXP];for(int p=0;p<NP;p++)o[p]=blk?EVT.own[p]:-EVT.own[p];if(id==0){for(int p=0;p<NP;p++)OWN[p]=o[p];ownn=1;}
    if(two&&id){u8 dd[MAXP];float r=score_own(&s->b,o,dd);*w=r>0?1:r<0?0:.5f;*sc=r;d->term=1;d->nw=*w;d->ns=r;return 1;}}
  d->nw=*w;d->ns=*sc;d->ed=ne_;float cut=id?.0008f:0,tot=0;static struct{short m;float p;}t[MAXP+1];int n=0;
  for(int p=0;p<=NP;p++){float q=EVT.pol[p];if(id==0)rootpol[p]=q;if(id==0&&hasallow&&!allow[p])continue;if(q<=cut)continue;if(p<NP){if(eyeish(&s->b,p,s->b.to))continue;Bd x=s->b;if(play(&x,p)<0)continue;if(id==0){int rep=0;for(int i=0;i<nhi;i++)if((HI[i]|1)==(x.h|1)&&HI[i]==x.h)rep=1;if(rep)continue;}}t[n].m=p==NP?PASS:p;t[n].p=q;tot+=q;n++;}
  if(!n){t[0].m=PASS;t[0].p=tot=1;n=1;}
  for(int i=1;i<n;i++){__typeof__(t[0])x=t[i];int j=i;while(j&&t[j-1].p<x.p){t[j]=t[j-1];j--;}t[j]=x;}   // 확률 큰 순서
  if(id&&n>60)n=60;if(ne_+n>=MAXE)return 1;for(int i=0;i<n;i++){ED[ne_].m=t[i].m;ED[ne_].p=t[i].p/tot;ED[ne_++].ch=-1;}d->ne=n;return 1;}
static void one(void){Pos s=ROOT;int path[256],dep=0,id=0;float w,sc;
  for(;;){path[dep++]=id;Nd*d=&ND[id];if(d->term){w=d->nw;sc=d->ns;break;}
    float sg=d->to==1?1:-1,par=sg*d->u/d->n,vis=0;for(int i=0;i<d->ne;i++)if(ED[d->ed+i].ch>=0)vis+=ED[d->ed+i].p;
    float fpu=par-(id?.2f:.1f)*sqrt_(vis),c=(1.05f+.45f*log_((d->n+500)/500.f))*sqrt_(d->n+.01f),best=-1e9f;int bi=0;
    for(int i=0;i<d->ne;i++){Ed*e=&ED[d->ed+i];float q=fpu,n=0;if(e->ch>=0){Nd*h=&ND[e->ch];q=sg*h->u/h->n;n=h->n;}float v=q+c*e->p/(1+n);if(v>best){best=v;bi=i;}if(e->ch<0&&i>d->n+8)break;}
    Ed*e=&ED[d->ed+bi];if(!d->ne){w=d->nw;sc=d->ns;break;}if(!pmove(&s,e->m)){e->p=-1;w=d->nw;sc=d->ns;break;}
    if(e->ch<0){if(nn_>=MAXN||ne_+400>=MAXE){w=d->nw;sc=d->ns;break;}int k=nn_++;e->ch=k;expand(k,&s,&w,&sc);path[dep++]=k;break;}
    id=e->ch;if(dep>=250){w=ND[id].nw;sc=ND[id].ns;break;}}
  float u=util(w,sc);for(int i=0;i<dep;i++){Nd*d=&ND[path[i]];d->n++;d->w+=w;d->s+=sc;d->u+=u;}}

// ───────── 바깥과 주고받기 ─────────
static int IN[4096];static float OUT[8192];static u8 NETB[2200000];
EX(in_) int*in_(void){return IN;} EX(out_) float*out_(void){return OUT;} EX(netb) u8*netb(void){return NETB;}
EX(load) int load(void){return net_load(NETB);}
// IN: 크기, 규칙, 덤*2, 먼저 둘 색, 놓인 돌 수, [칸|색<<10]…, 수순 수, [칸|색<<10]…  두지 못한 첫 수의 번호+1을 돌려준다
EX(setpos) int setpos(void){int*q=IN;set_size(*q++);rule=*q++;komi=*q++*.5f;__builtin_memset(&ROOT,0,sizeof ROOT);Bd*b=&ROOT.b;b->ko=-1;b->to=*q++;int n=*q++;for(int i=0;i<n;i++){int v=*q++;b->c[v&1023]=v>>10;b->h^=ZB[v>>10][v&1023];}if(b->to==2)b->h^=ZB[0][PASS];ROOT.p1=ROOT.p2=ROOT.b;
  n=*q++;nhi=0;HI[nhi++]=b->h;for(int i=0;i<n;i++){int v=*q++,c=v>>10;if(b->to!=c){b->to=c;b->h^=ZB[0][PASS];}if(!pmove(&ROOT,v&1023))return i+1;if(nhi<MAXM+500)HI[nhi++]=b->h;}hasallow=0;return 0;}
EX(turn) void turn(int c){if(ROOT.b.to!=c){ROOT.b.to=c;ROOT.b.h^=ZB[0][PASS];}}
EX(only) void only(int n){hasallow=n>0;__builtin_memset(allow,0,sizeof allow);for(int i=0;i<n;i++)allow[IN[i]==PASS?NP:IN[i]]=1;}
EX(seed) void seed(u32 s){rs=0x9E3779B97F4A7C15ull^((u64)s*0x2545F4914F6CDD1Dull);if(!rs)rs=1;rnd();rnd();}
EX(begin) void begin(void){nn_=1;ne_=0;float w,s;expand(0,&ROOT,&w,&s);Nd*d=&ND[0];d->n=1;d->w=w;d->s=s;d->u=util(w,s);
  for(int i=1;i<4;i++){eval(&ROOT,i*2+1,&EVT,1);int blk=ROOT.b.to==1;for(int p=0;p<NP;p++)OWN[p]+=blk?EVT.own[p]:-EVT.own[p];ownn++;}}
EX(run) int run(int visits,double ms){double t=now();while(ND[0].n<visits&&nn_<MAXN-1){one();if(ms>0&&now()-t>ms)break;}return ND[0].n;}
static int ord(int id,int*o){Nd*d=&ND[id];int n=0;for(int i=0;i<d->ne;i++){Ed*e=&ED[d->ed+i];if(e->ch<0)continue;int j=n++;while(j&&(ND[ED[o[j-1]].ch].n<ND[e->ch].n)){o[j]=o[j-1];j--;}o[j]=d->ed+i;}return n;}
// OUT: [방문, 흑 승률, 흑 집차, 수의 수, (칸, 방문, 흑승률, 흑집차, 확률, 수순 길이, 수순 16)…]  그 뒤 4000부터 집 확률, 4400부터 직감 확률
EX(result) int result(int K){static int o[MAXP+1],o2[MAXP+1];Nd*d=&ND[0];int n=ord(0,o);OUT[0]=d->n;OUT[1]=d->w/d->n;OUT[2]=d->s/d->n;if(n>K)n=K;OUT[3]=n;float*q=OUT+4;
  for(int i=0;i<n;i++){Ed*e=&ED[o[i]];Nd*h=&ND[e->ch];q[0]=e->m;q[1]=h->n;q[2]=h->w/h->n;q[3]=h->s/h->n;q[4]=e->p;int L=0,id=e->ch;while(L<16){int m=ord(id,o2);if(!m)break;Ed*x=&ED[o2[0]];q[6+L++]=x->m;id=x->ch;}q[5]=L;q+=22;}
  for(int p=0;p<NP;p++)OUT[4000+p]=OWN[p]/ownn;for(int p=0;p<=NP;p++)OUT[4400+p]=rootpol[p];return n;}
// 끝난 판의 셈: OUT[0] 흑 기준 집차, OUT[1+p] 죽은 돌 표시, OUT[400+p] 집 확률
EX(count) float count(void){float o[MAXP]={0};for(int i=0;i<8;i++){eval(&ROOT,i,&EVT,1);int blk=ROOT.b.to==1;for(int p=0;p<NP;p++)o[p]+=(blk?EVT.own[p]:-EVT.own[p])/8;}u8 dd[MAXP];float r=score_own(&ROOT.b,o,dd);OUT[0]=r;for(int p=0;p<NP;p++){OUT[1+p]=dd[p];OUT[400+p]=o[p];}return r;}
#include "solve.h"
#ifdef __wasm__
void*memset(void*d,int c,unsigned long n){u8*p=d;while(n--)*p++=c;return d;}
void*memcpy(void*d,const void*s,unsigned long n){u8*p=d;const u8*q=s;while(n--)*p++=*q++;return d;}
#endif
