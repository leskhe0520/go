// 카타고 신경망(판 8, 잔차 블록) 추론. 합성곱은 위노그라드 F(4,3), 행렬곱은 SIMD
#pragma once
#ifdef __AVX2__
#define VL 8
#else
#define VL 4
#endif
typedef float vf __attribute__((vector_size(VL*4),aligned(4)));
#define LD(p) (*(const vf*)(p))
static inline vf sp(float x){return x-(vf){};}
static float WM[7000000] __attribute__((aligned(32))); static int wu;               // 가중치
static float *walloc(int n){n=(n+7)&~7;float*p=WM+wu;wu+=n;return p;}
static struct{int nb,C,mid,reg,gp,k1,P,po,V,V2,sv,kinds;}H;
typedef struct{int a,b;float*w,*raw;}Mat; typedef struct{float*k,*b;}Bn; typedef struct{int a,b;float*w;}Win;
typedef struct{Bn b1,b2,bg;Win w1,w2,wg;Mat r;}Blk;
static struct{float*c1;Mat gi;Blk k[12];Bn tb;Mat p1,g1;Bn gb;Mat g2b;Bn pb;Mat p2,pp;Mat v1;Bn vb;Mat v2;float*v2b;Mat v3;float*v3b;Mat sv;float*svb;Mat ow;}N;
static const u8*rd; static float half(void){u32 h=rd[0]|rd[1]<<8;rd+=2;int e=h>>10&31;u32 m=h&1023,s=(h&0x8000)<<16;union{u32 u;float f;}v;
  if(!e){v.f=m*5.9604644775390625e-8f;v.u|=s;return v.f;}v.u=s|(e+112)<<23|m<<13;return v.f;}
static float*rf_(int n){float*p=walloc(n);for(int i=0;i<n;i++)p[i]=half();return p;}
// 행렬은 8열씩 묶어 둔다: w[묶음][a][8]
#define PW 8
static void packm(const float*s,int a,int b,float*d){for(int j=0;j<b;j+=PW)for(int i=0;i<a;i++)for(int k=0;k<PW;k++)*d++=j+k<b?s[i*b+j+k]:0;}
static float TMP[96*96*36+4096];
static Mat rmat(int a,int b){Mat m={a,b};for(int i=0;i<a*b;i++)TMP[i]=half();m.w=walloc(a*((b+7)&~7));packm(TMP,a,b,m.w);return m;}
static Bn rbn(int c){Bn b;b.k=rf_(c);b.b=rf_(c);return b;}
static const float WG[6][3]={{.25f,0,0},{-1/6.f,-1/6.f,-1/6.f},{-1/6.f,1/6.f,-1/6.f},{1/24.f,1/12.f,1/6.f},{1/24.f,-1/12.f,1/6.f},{0,0,1}};
static Win rwin(int a,int b){Win w={a,b};int B=(b+7)&~7;static float s[9*96*96],t[96*96];for(int i=0;i<9*a*b;i++)s[i]=half();w.w=walloc(36*a*B);
  for(int u=0;u<6;u++)for(int v=0;v<6;v++){for(int i=0;i<a*b;i++){float x=0;for(int y=0;y<3;y++)for(int z=0;z<3;z++)x+=WG[u][y]*WG[v][z]*s[(y*3+z)*a*b+i];t[i]=x;}packm(t,a,b,w.w+(u*6+v)*a*B);}return w;}
// C[n×b] = A[n×a]·W
static void mul(const float*A,int as,int n,int a,int b,const float*W,float*O,int os){
#define KERN(R) {vf c[R][PW/VL];for(int r=0;r<R;r++)for(int k=0;k<PW/VL;k++)c[r][k]=(vf){};const float*q=w;for(int i=0;i<a;i++,q+=PW){_Pragma("GCC unroll 8")for(int r=0;r<R;r++){vf x=sp(A[(n0+r)*as+i]);_Pragma("GCC unroll 2")for(int k=0;k<PW/VL;k++)c[r][k]+=x*LD(q+k*VL);}}\
  if(j+PW<=b){for(int r=0;r<R;r++)for(int k=0;k<PW/VL;k++)*(vf*)(O+(n0+r)*os+j+k*VL)=c[r][k];}else for(int r=0;r<R;r++)for(int k=0;k<b-j;k++)O[(n0+r)*os+j+k]=((float*)c[r])[k];}
  for(int j=0;j<b;j+=PW){const float*w=W+j*a;int n0=0;for(;n0+6<=n;n0+=6)KERN(6) for(;n0+2<=n;n0+=2)KERN(2) for(;n0<n;n0++)KERN(1)}}
static void bnrelu(float*x,int c,Bn b,float*o){for(int p=0;p<NP;p++,x+=c,o+=c)for(int i=0;i<c;i+=VL){vf v=LD(x+i)*LD(b.k+i)+LD(b.b+i);*(vf*)(o+i)=(vf)((__typeof__(v>0))v&(v>0));}}
// 위노그라드: 판을 4×4 조각으로 나눈다
static float WI[36][25*96] __attribute__((aligned(32))),WO[36][25*96] __attribute__((aligned(32)));
static void conv3(const float*x,Win w,float*o){int a=w.a,b=w.b,B=(b+7)&~7,T=(SZ+3)/4,z=SZ;static const float zero[96];
  for(int ty=0;ty<T;ty++)for(int tx=0;tx<T;tx++){const float*s[6][6];for(int y=0;y<6;y++)for(int u=0;u<6;u++){int Y=ty*4+y-1,X=tx*4+u-1;s[y][u]=Y<0||X<0||Y>=z||X>=z?zero:x+(Y*z+X)*a;}
    int t=(ty*T+tx)*a;
#define BT(i0,i1,i2,i3,i4,i5,O0,O1,O2,O3,O4,O5) {vf a0=i4-4*i2,a1=i3-4*i1,a2=i4-i2,a3=2*(i3-i1);O0=4*i0-5*i2+i4;O1=a0+a1;O2=a0-a1;O3=a2+a3;O4=a2-a3;O5=4*i1-5*i3+i5;}
    for(int c=0;c<a;c+=VL){vf m[6][6],q[6][6];for(int y=0;y<6;y++){vf v0=LD(s[y][0]+c),v1=LD(s[y][1]+c),v2=LD(s[y][2]+c),v3=LD(s[y][3]+c),v4=LD(s[y][4]+c),v5=LD(s[y][5]+c);BT(v0,v1,v2,v3,v4,v5,m[y][0],m[y][1],m[y][2],m[y][3],m[y][4],m[y][5])}
      for(int u=0;u<6;u++){BT(m[0][u],m[1][u],m[2][u],m[3][u],m[4][u],m[5][u],q[0][u],q[1][u],q[2][u],q[3][u],q[4][u],q[5][u])}
      for(int i=0;i<36;i++)*(vf*)(WI[i]+t+c)=q[i/6][i%6];}}
  for(int i=0;i<36;i++)mul(WI[i],a,T*T,a,B,w.w+i*a*B,WO[i],B);
#define OT(i0,i1,i2,i3,i4,i5,O0,O1,O2,O3) {vf s1=i1+i2,d1=i1-i2,s2=i3+i4,d2=i3-i4;O0=i0+s1+s2;O1=d1+2*d2;O2=s1+4*s2;O3=d1+8*d2+i5;}
  for(int ty=0;ty<T;ty++)for(int tx=0;tx<T;tx++){int t=(ty*T+tx)*B;for(int c=0;c<b;c+=VL){vf m[4][6],r[4][4];
      for(int u=0;u<6;u++){OT(LD(WO[u]+t+c),LD(WO[6+u]+t+c),LD(WO[12+u]+t+c),LD(WO[18+u]+t+c),LD(WO[24+u]+t+c),LD(WO[30+u]+t+c),m[0][u],m[1][u],m[2][u],m[3][u])}
      for(int y=0;y<4&&ty*4+y<z;y++){OT(m[y][0],m[y][1],m[y][2],m[y][3],m[y][4],m[y][5],r[y][0],r[y][1],r[y][2],r[y][3]) for(int u=0;u<4&&tx*4+u<z;u++)*(vf*)(o+((ty*4+y)*z+tx*4+u)*b+c)=r[y][u];}}}}
static void pool3(const float*x,int c,float*o,int value){float m[96]={0},M[96];for(int i=0;i<c;i++)M[i]=-1e9f;for(int p=0;p<NP;p++,x+=c)for(int i=0;i<c;i++){m[i]+=x[i];if(x[i]>M[i])M[i]=x[i];}
  float s=SZ-14;for(int i=0;i<c;i++){m[i]/=NP;o[i]=m[i];o[c+i]=m[i]*s*.1f;o[2*c+i]=value?m[i]*(s*s*.01f-.1f):M[i];}}
static void addc(float*x,int c,const float*v){for(int p=0;p<NP;p++,x+=c)for(int i=0;i<c;i++)x[i]+=v[i];}
static int net_load(const u8*d){const int*h=(const int*)d;if(h[0]!=0x4b6f6e31)return 0;__builtin_memcpy(&H,h+1,48);rd=d+64;wu=0;int C=H.C;
  N.c1=rf_(H.k1*H.k1*22*C);N.gi=rmat(19,C);
  for(int i=0;i<H.nb;i++){Blk*k=&N.k[i];k->b1=rbn(C);if(H.kinds>>i&1){k->w1=rwin(C,H.reg);k->wg=rwin(C,H.gp);k->bg=rbn(H.gp);k->r=rmat(3*H.gp,H.reg);k->b2=rbn(H.reg);k->w2=rwin(H.reg,C);}else{k->w1=rwin(C,H.mid);k->b2=rbn(H.mid);k->w2=rwin(H.mid,C);}}
  N.tb=rbn(C);N.p1=rmat(C,H.P);N.g1=rmat(C,H.P);N.gb=rbn(H.P);N.g2b=rmat(3*H.P,H.P);N.pb=rbn(H.P);N.p2=rmat(H.P,H.po);N.pp=rmat(3*H.P,H.po);
  N.v1=rmat(C,H.V);N.vb=rbn(H.V);N.v2=rmat(3*H.V,H.V2);N.v2b=rf_(H.V2);N.v3=rmat(H.V2,3);N.v3b=rf_(3);N.sv=rmat(H.V2,H.sv);N.svb=rf_(H.sv);N.ow=rmat(H.V,1);return 1;}
// feat[p]: 켜진 입력 면의 비트. glob: 전역 입력 19개
static float TR[MAXP*96+64] __attribute__((aligned(32))),A1[MAXP*96+64] __attribute__((aligned(32))),A2[MAXP*96+64] __attribute__((aligned(32))),A3[MAXP*96+64] __attribute__((aligned(32)));
static void forward(const u32*feat,const float*glob,float*pol,float*val,float*svo,float*own){int C=H.C,R=H.k1/2,K=H.k1;float g[288],q[96];
  __builtin_memset(TR,0,sizeof(float)*NP*C);
  for(int p=0;p<NP;p++){int x=p%SZ,y=p/SZ;for(u32 f=feat[p];f;f&=f-1){int c=__builtin_ctz(f);for(int dy=-R;dy<=R;dy++)for(int dx=-R;dx<=R;dx++){int Y=y-dy,X=x-dx;if(X<0||Y<0||X>=SZ||Y>=SZ)continue;float*o=TR+(Y*SZ+X)*C;const float*w=N.c1+(((dy+R)*K+dx+R)*22+c)*C;for(int i=0;i<C;i+=VL)*(vf*)(o+i)+=LD(w+i);}}}
  mul(glob,19,1,19,C,N.gi.w,q,C);addc(TR,C,q);
  for(int i=0;i<H.nb;i++){Blk*k=&N.k[i];bnrelu(TR,C,k->b1,A1);conv3(A1,k->w1,A2);int m=k->w1.b;
    if(H.kinds>>i&1){conv3(A1,k->wg,A3);bnrelu(A3,H.gp,k->bg,A3);pool3(A3,H.gp,g,0);mul(g,3*H.gp,1,3*H.gp,m,k->r.w,q,m);addc(A2,m,q);}
    bnrelu(A2,m,k->b2,A2);conv3(A2,k->w2,A1);for(int j=0;j<NP*C;j+=VL)*(vf*)(TR+j)+=LD(A1+j);}
  bnrelu(TR,C,N.tb,TR);int P=H.P;
  mul(TR,C,NP,C,P,N.p1.w,A1,P);mul(TR,C,NP,C,P,N.g1.w,A2,P);bnrelu(A2,P,N.gb,A2);pool3(A2,P,g,0);mul(g,3*P,1,3*P,P,N.g2b.w,q,P);addc(A1,P,q);bnrelu(A1,P,N.pb,A1);
  mul(A1,P,NP,P,H.po,N.p2.w,A3,H.po);for(int p=0;p<NP;p++)pol[p]=A3[p*H.po];mul(g,3*P,1,3*P,H.po,N.pp.w,q,H.po);pol[NP]=q[0];
  int V=H.V;mul(TR,C,NP,C,V,N.v1.w,A1,V);bnrelu(A1,V,N.vb,A1);if(own)mul(A1,V,NP,V,1,N.ow.w,own,1);
  pool3(A1,V,g,1);mul(g,3*V,1,3*V,H.V2,N.v2.w,q,H.V2);for(int i=0;i<H.V2;i++){q[i]+=N.v2b[i];if(q[i]<0)q[i]=0;}
  mul(q,H.V2,1,H.V2,3,N.v3.w,val,3);for(int i=0;i<3;i++)val[i]+=N.v3b[i];mul(q,H.V2,1,H.V2,H.sv,N.sv.w,svo,H.sv);for(int i=0;i<H.sv;i++)svo[i]+=N.svb[i];}
