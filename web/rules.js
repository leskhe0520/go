// ───────── 규칙 ─────────  색 1 흑, 2 백, 0 빈칸. 통과 361
const NBR={};const nbr=z=>NBR[z]??=Array.from({length:z*z},(_,i)=>[i>=z?i-z:-1,i%z?i-1:-1,i%z<z-1?i+1:-1,i<z*z-z?i+z:-1].filter(x=>x>=0));
function grp(b,z,i){const c=b[i],g=[i],L=new Set,s=new Set(g),N=nbr(z);for(const q of g)for(const r of N[q])if(!b[r])L.add(r);else if(b[r]==c&&!s.has(r)){s.add(r);g.push(r)}return{g,L:[...L]}}
const scene0=G=>{const b=Array(G.z*G.z).fill(0);for(const[i,c]of G.set||[])b[i]=c;return{b,ko:-1,cap:[0,0,0],to:G.first||1,last:null,took:[],z:G.z}};
// 한 수 둔 다음 장면. 둘 수 없으면 까닭(글)을 돌려준다
function after(s,p,c=s.to){const z=s.z;if(p==PASS)return{...s,ko:-1,to:3-c,last:PASS,took:[]};
  if(s.b[p])return'이미 돌이 있는 자리입니다.';if(p==s.ko)return'패입니다. 다른 곳에 한 번 둔 다음에 따낼 수 있습니다.';
  const b=[...s.b],took=[];b[p]=c;for(const r of nbr(z)[p])if(b[r]==3-c){const x=grp(b,z,r);if(!x.L.length)for(const q of x.g){b[q]=0;took.push(q)}}
  const m=grp(b,z,p);if(!m.L.length)return'활로가 없어서 둘 수 없는 자리입니다.';
  const cap=[...s.cap];cap[3-c]+=took.length;return{b,z,cap,to:3-c,last:p,took,ko:took.length==1&&m.g.length==1&&m.L.length==1?took[0]:-1}}
// 끝난 판 세기: 죽은 돌을 들어내고 한 색으로만 둘러싸인 빈 곳을 집으로 친다
function tally(s,dead,rule,komi){const z=s.z,b=[...s.b],cap=[...s.cap],own=Array(z*z).fill(0);for(const i of dead)if(b[i]){cap[b[i]]++;b[i]=0}
  const seen=new Set,T=[0,0,0],A=[0,0,0];b.forEach((c,i)=>{if(c){A[c]++;return}if(seen.has(i))return;const q=[i];let k=0;seen.add(i);for(const x of q)for(const r of nbr(z)[x])if(b[r])k|=b[r];else if(!seen.has(r)){seen.add(r);q.push(r)}if(k==1||k==2){T[k]+=q.length;q.forEach(x=>own[x]=k)}});
  const B=rule?T[1]+A[1]:T[1]+cap[2],W=(rule?T[2]+A[2]:T[2]+cap[1])+komi;return{B,W,T,A,cap,own,d:B-W}}
const starts=(z,n)=>{const e=z<13?2:3,f=z-1-e,m=z>>1,P=(x,y)=>y*z+x,a=[P(f,e),P(e,f),P(f,f),P(e,e)];return n<2?[]:n==2?a.slice(0,2):n==3?a.slice(0,3):n==4?a:n==5?[...a,P(m,m)]:n==6?[...a,P(e,m),P(f,m)]:n==7?[...a,P(e,m),P(f,m),P(m,m)]:n==8?[...a,P(e,m),P(f,m),P(m,e),P(m,f)]:[...a,P(e,m),P(f,m),P(m,e),P(m,f),P(m,m)]};
const LET='ABCDEFGHJKLMNOPQRST',coOf=(p,z)=>p==PASS?TR('통과'):LET[p%z]+(z-(p/z|0));
const near=(z,p,q)=>[Math.abs(p%z-q%z),Math.abs((p/z|0)-(q/z|0))].sort((a,b)=>a-b);
// ── 수의 이름 ──
function nameOf(s,p,c){if(p==PASS)return'통과';const z=s.z,b=s.b,n=after(s,p,c);if(typeof n=='string')return'';if(n.took.length)return'따냄';
  const N=nbr(z)[p],mine=N.filter(r=>b[r]==c),opp=N.filter(r=>b[r]==3-c),x=p%z,y=p/z|0,cx=Math.min(x,z-1-x)+1,cy=Math.min(y,z-1-y)+1,at=(X,Y)=>X<0||Y<0||X>=z||Y>=z?-1:b[Y*z+X];
  if(new Set(mine.map(r=>grp(b,z,r).g.reduce((a,b)=>Math.min(a,b)))).size>1)return'이음';
  if(N.some(r=>n.b[r]==3-c&&grp(n.b,z,r).L.length==1&&grp(b,z,r).L.length>1))return'단수';
  if(opp.length>=2&&(at(x-1,y)==3-c&&at(x+1,y)==3-c||at(x,y-1)==3-c&&at(x,y+1)==3-c))return'끼움';
  const og=new Set(opp.map(r=>grp(b,z,r).g.reduce((a,b)=>Math.min(a,b))));if(og.size>1)return'끊음';
  if(mine.length)return opp.length?'늘기':'뻗음';
  const dg=[[-1,-1],[1,-1],[-1,1],[1,1]].filter(([a,d])=>at(x+a,y+d)==c);
  if(opp.length&&dg.some(([a,d])=>at(x+a,y)==3-c||at(x,y+d)==3-c))return'젖힘';if(opp.length)return'붙임';
  if(z>=13&&cx==3&&cy==3){const X=x<z/2?3:z-4,Y=y<z/2?3:z-4;if(at(X,Y)==3-c)return'삼삼 침입'}
  let best=null,bd=99;b.forEach((v,q)=>{if(!v)return;const[a,d]=near(z,p,q),k=a+d*1.01+(v==c?0:.5);if(k<bd){bd=k;best=[v,a,d]}});
  if(z>=13&&(!best||bd>5)){const k=[cx,cy].sort().join();const nm={'3,3':'삼삼','4,4':'화점','3,4':'소목','3,5':'외목','4,5':'고목'}[k];if(nm)return nm}if(x==z>>1&&y==z>>1&&(!best||z>9))return'천원';if(!best)return'첫 수';
  const[v,a,d]=best,k=a+','+d;if(v==c)return{'1,1':'마늘모','0,2':'한 칸 뜀','1,2':'날일자','0,3':'두 칸 벌림','1,3':'눈목자','0,4':'세 칸 벌림','2,2':'밭전자','2,3':'큰 눈목자'}[k]||'';
  return{'1,1':'어깨짚기','0,2':'모자','1,2':z>=13&&cx<=6&&cy<=6?'날일자 걸침':'날일자 씌움','0,3':'두 칸 협공','2,2':'밭전자 걸침'}[k]||(z>=13&&cx<=6&&cy<=6?'걸침':'')}
// ── 두는 까닭: 판에서 바로 확인되는 사실만 말한다 ──
const CN=['','흑','백'];
function reasons(s,p,c){if(p==PASS)return[TR('더 둘 곳이 없다고 봅니다')];const z=s.z,n=after(s,p,c),o=3-c,out=[];if(typeof n=='string')return[];const N=nbr(z)[p],me=TR(CN[c]),op=TR(CN[o]),uniq=(b,l)=>{const k=new Map;for(const r of l){const g=grp(b,z,r);k.set(Math.min(...g.g),g)}return[...k.values()]};
  if(n.took.length)out.push(TR`${op} ${n.took.length}점을 따냅니다`);
  const own=uniq(s.b,N.filter(r=>s.b[r]==c)),mg=grp(n.b,z,p),ata=uniq(n.b,n.b.map((v,i)=>v==o?i:-1).filter(i=>i>=0&&N.some(r=>r==i))).filter(g=>g.L.length==1);
  const res=[...new Set(s.b.map((v,i)=>v==c?i:-1).filter(i=>i>=0))];const saved=uniq(s.b,res.filter(i=>own.some(g=>g.g.includes(i))||n.took.some(t=>nbr(z)[t].includes(i)))).filter(g=>g.L.length==1&&grp(n.b,z,g.g[0]).L.length>1);
  if(saved.length)out.push(TR`단수에 걸린 ${me} ${saved.reduce((a,g)=>a+g.g.length,0)}점을 살립니다`);
  if(ata.length>1)out.push(TR`${op}돌 두 곳을 한꺼번에 단수로 만듭니다(양단수)`);else if(ata.length)out.push(TR`${op} ${ata[0].g.length}점을 단수로 몹니다`);
  if(own.length>1)out.push(TR`떨어져 있던 ${me}돌을 하나로 잇습니다`);
  const og=uniq(s.b,N.filter(r=>s.b[r]==o));if(og.length>1&&!n.took.length)out.push(TR`${op}이 이으려던 자리를 끊습니다`);
  else if(og.some(g=>g.L.length==2)&&!ata.length&&!n.took.length)out.push(TR`${op}의 활로를 줄입니다`);
  if(own.length&&!saved.length){const a=Math.max(...own.map(g=>g.L.length)),e=mg.L.length;if(a<=3&&e>=a+2)out.push(TR`활로를 ${a}개에서 ${e}개로 늘려 튼튼해집니다`)}
  if(mg.L.length==1&&!n.took.length)out.push(TR('일부러 잡혀 주어 상대의 활로를 줄이는 수입니다'));
  const x=p%z,y=p/z|0,Z=z<13?4:6,q=s.b.some((v,i)=>v&&Math.abs(i%z-x)<Z-1&&Math.abs((i/z|0)-y)<Z-1),cx=Math.min(x,z-1-x),cy=Math.min(y,z-1-y);
  if(!q&&z>=13)out.push(cx<Z&&cy<Z?TR('비어 있는 귀를 먼저 차지합니다'):cx<Z||cy<Z?TR('넓게 비어 있는 변을 차지합니다'):TR('중앙으로 힘을 뻗습니다'));
  if(!out.length){const nm=nameOf(s,p,c);if(nm=='삼삼 침입')out.push(TR('상대 귀로 들어가 집을 차지하려는 수입니다'));else if(/뜀|날일자|마늘모|눈목자|벌림/.test(nm)&&!/씌움|걸침/.test(nm))out.push(spread(nm));else if(/걸침/.test(nm))out.push(TR('상대가 귀를 굳히지 못하게 다가갑니다'));else if(/씌움|모자|어깨/.test(nm))out.push(TR('상대가 뻗어 나가는 길을 막습니다'));else if(nm=='젖힘')out.push(TR('상대 돌의 머리를 막습니다'));else if(nm=='붙임')out.push(TR('상대 돌에 맞닿아 응수를 묻습니다'));else if(nm=='뻗음'||nm=='늘기')out.push(TR('돌을 이어 튼튼하게 나아갑니다'))}
  return out}
const placeName=(p,z)=>{const e=z/3,x=p%z<e?0:p%z<z-e?1:2,y=(p/z|0)<e?0:(p/z|0)<z-e?1:2;return[[TR('왼쪽 위 귀'),TR('위쪽 변'),TR('오른쪽 위 귀')],[TR('왼쪽 변'),TR('중앙'),TR('오른쪽 변')],[TR('왼쪽 아래 귀'),TR('아래쪽 변'),TR('오른쪽 아래 귀')]][y][x]};
