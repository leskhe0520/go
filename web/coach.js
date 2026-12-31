// ───────── 곁에서 가르치기: 통과 안내, 실수 알림, 단계 권하기, 내 실수 문제, 오늘의 문제 ─────────
// 묻는 칸. 판을 가리지 않도록 안내 글 자리에 띄운다. b: [글, 할 일, 강조]
let askq=null;const V=x=>typeof x=='function'?x():x;
function drawAsk(){const el=$('ask'),on=!!askq&&!T&&live();el.hidden=!on;$('say').hidden=on;if(!on)return;el.innerHTML=`<b>${esc(tidy(V(askq.h)))}</b><p>${esc(tidy(V(askq.p)))}</p><div>${askq.b.map(([t,,go],i)=>`<button data-q="${i}" class="${go?'go':''}">${V(t)}</button>`).join('')}</div>`}
$('ask').onclick=e=>{const i=e.target.closest('button')?.dataset.q;if(i==null||!askq)return;const f=askq.b[i][1];askq=null;f()};
const scale=()=>G.z<13?.7:1,vis=()=>G.z>13?30:60;
// 컴퓨터가 통과했을 때: 끝난 것인지, 아직 둘 곳이 남았는지 알려 준다
async function passCard(){const t=tok,n=last(),me_=G.me,pass=()=>play(PASS),more=()=>{G.more=1;save();draw();look()};askq={h:()=>TR('컴퓨터가 통과했습니다'),p:()=>TR('컴퓨터는 더 둘 곳이 없다고 봅니다. 남은 곳이 있는지 살펴보고 있습니다…'),b:[[()=>TR('집 세기'),pass,1],[()=>TR('더 두기'),more]]};const card=askq;draw();
  const a=await brain.ask('stream',[Q(),{visits:vis()}]);if(!a||t!=tok||last()!=n||askq!=card)return;const b=await brain.ask('stream',[Q(n,{m:[...G.m,[PASS,me_]],to:3-me_}),{visits:vis()}]);if(!b||t!=tok||askq!=card)return;
  G.ev[n]={w:a.w,s:a.s};const g=(a.s-b.s)*(me_==1?1:-1),left=a.top[0]?.m!=PASS&&g>1.5;card.p=()=>left?TR`내가 둘 만한 곳이 아직 남은 것 같습니다. 약 ${g.toFixed(0)}집쯤입니다. 못 찾겠으면 훈수를 눌러 보세요.`:TR`나도 더 둘 곳이 없어 보입니다. 집을 세면 됩니다.`+' '+lead(a.s)+DOT;card.b[0][2]=!left;card.b[1][2]=left;draw()}
// 방금 둔 수가 크게 손해면 컴퓨터가 받기 전에 알려 준다. 처음 배우는 사람은 실수가 잦으므로 네 수에 한 번까지만 묻는다
async function slipped(ev,mv){const n=last(),x=G.m[n-1],k=scale(),sg=G.me==1?1:-1;if(!opt.coach||G.clk||!x||x[1]!=G.me||x[0]==PASS||!ev||G.told&&Math.abs(n-G.told)<8)return false;const t=tok,p=G.ev[n-1]||await brain.ask('stream',[Q(n-1),{visits:16}]);if(!p||t!=tok)return t!=tok;if((p.s-ev.s)*sg<6*k)return false;const w=q=>G.me==1?q.w:1-q.w;if(w(p)<.03||w(ev)>.97)return false;
  const A=await brain.ask('stream',[Q(n-1),{visits:vis()}]);if(!A||t!=tok)return true;const B=await brain.ask('stream',[Q(n),{visits:vis()}]);if(!B||t!=tok)return true;const d=(A.s-B.s)*sg,a=B.top[0];G.ev[n-1]={w:A.w,s:A.s};G.ev[n]={w:B.w,s:B.s};if(d<8*k||A.top[0].m==x[0])return false;
  G.told=n;busy='';let hot=0;const seen=new Set;S[n].b.forEach((c,i)=>{if(c!=G.me||seen.has(i))return;const g=grp(S[n].b,G.z,i);g.g.forEach(q=>seen.add(q));if(g.L.length==1)hot+=g.g.length});askq={h:()=>TR`방금 ${co(x[0])}, 약 ${d.toFixed(0)}집 손해로 보입니다`,p:()=>(hot?TR`내 돌 ${hot}점이 단수에 걸려 있습니다.`:a&&a.m!=PASS?TR`상대가 ${co(a.m)}에 두는 것이 아픕니다.`+sent(reasons(S[n],a.m,3-G.me),1):TR('더 큰 자리가 있었습니다.'))+TR(' 무르고 다시 찾아보시겠어요?'),
    b:[[()=>TR('무르고 다시'),()=>{const at=n-1;cut(at);G.told=n;note=TR('어디가 더 좋았을까요? 상대가 노리는 곳부터 살펴보세요. 모르겠으면 훈수를 누르세요.');draw()},1],[()=>TR('그대로 두기'),()=>play(mv)],[()=>TR('알림 끄기'),()=>{opt.coach=false;$('o-coach').checked=false;store.set('opt',opt);play(mv)}]]};draw();return true}
// 이어서 이기거나 지면 알맞은 단계를 권한다. 접바둑과 도중에 무른 판도 그대로 센다
function advise(){const b=$('endLv');b.hidden=true;$('endReview').className='go';if(!solo()||!ended?.r)return;const l=G.level,won=(ended.r>0?1:2)==G.me,r=store.get('run',{});if(!G.ran){G.ran=1;const v=r[l]||0;r[l]=won?Math.max(0,v)+1:Math.min(0,v)-1;store.set('run',r)}
  const to=r[l]>=2&&l<10?l+1:r[l]<=-3&&l>1?l-1:0;if(!to)return;b.hidden=false;$('endReview').className='';b.textContent=TR`${to}단계와 두기`;b.onclick=()=>{const x=store.get('run',{});x[l]=0;store.set('run',x);cfg={...cfg,mode:'ai',level:to};store.set('cfg',cfg);begin()};return to>l?TR`${l}단계를 ${r[l]}판 이어서 이겼습니다. 한 단계 올려 보세요.`:TR`${l}단계에 ${-r[l]}판 이어서 졌습니다. 한 단계 낮추어 감을 찾아도 좋습니다.`}
const parts=t=>G.rule?TR`흑은 집 ${t.T[1]}에 산 돌 ${t.A[1]}, 백은 집 ${t.T[2]}에 산 돌 ${J(t.A[2],'과','와')} 덤 ${G.komi}입니다.`:TR`흑은 집 ${t.T[1]}에 잡은 돌 ${t.cap[2]}, 백은 집 ${t.T[2]}에 잡은 돌 ${J(t.cap[1],'과','와')} 덤 ${G.komi}입니다.`;
// ── 내 실수로 만든 문제 ──
const badOnes=()=>G.best?S.map((_,i)=>i).filter(i=>i&&/실수/.test(mark(i))&&mine(i)&&G.best[i-1]&&G.best[i-1].m!=PASS&&S[i-1].b[G.best[i-1].m]==0&&G.m[i-1][0]!=PASS).sort((a,b)=>loss(b)-loss(a)).slice(0,6):[];
const misOf=i=>{const b=S[i-1].b.join(''),z=G.z;let h=5381;for(const c of b+S[i-1].to)h=(h*33^c.charCodeAt(0))>>>0;return{id:z+h.toString(36),z,b,t:S[i-1].to,u:G.m[i-1][0],a:G.best[i-1].m,pv:G.best[i-1].pv.slice(0,8),d:+loss(i).toFixed(1),n:i,day:today()}};
function keepMis(){if(G.mode=='view')return;const l=badOnes().map(misOf),o=store.get('mis',[]).filter(x=>!l.some(y=>y.id==x.id));store.set('mis',[...l,...o].slice(0,80))}
const misStep=x=>({mi:x.id,k:'f',my:1,z:x.z,b:x.b,to:x.t,a:[x.a],pv:x.pv,tri:[],u:x.u,q:TR`${cname(x.t)} 차례입니다. 더 좋은 수를 찾아보세요.`,t:[TR`내가 둔 판의 ${x.n}수째 장면입니다. 그때는 빨간 표시가 있는 ${coOf(x.u,x.z)}에 두어 약 ${x.d}집을 잃었습니다.`],e:TR('그때보다 훨씬 좋은 수입니다.')});
function openMis(l,back){if(l.length)startLearn({id:'mis',t:back?TR('이 판의 실수 고치기'):TR('내 실수 다시 풀기'),back,s:l.map(misStep)})}
$('fixBad').onclick=()=>openMis(badOnes().sort((a,b)=>a-b).map(misOf),1);
// 엔진의 첫째 수가 아니어도 값이 비슷하면 맞은 것으로 한다
async function judgeMy(n){const s=T.c;if(!addStone(n))return;if(s.a.includes(n))return good(s.e);T.wait=false;T.msg=TR('이 수를 읽어 보고 있습니다…');draw();const t=tok,sg=s.to==1?1:-1,v=vis(),A=await brain.ask('stream',[Q(0,{m:[[s.a[0],s.to]],to:3-s.to}),{visits:v}]),B=await brain.ask('stream',[Q(),{visits:v}]);if(t!=tok||!T||!A||!B)return;
  const d=(A.s-B.s)*sg,x=B.top[0];if(d<1.5*scale())return good(TR('엔진이 고른 수와 값이 거의 같습니다.'));const r=x&&x.m!=PASS?reasons(S[last()],x.m,3-s.to)[0]:'';wrong(TR`가장 좋은 수보다 약 ${d.toFixed(0)}집 못합니다.`+(x&&x.m!=PASS?TR` 상대가 ${co(x.m)}에 둡니다.`+sent([r],1):''))}
const misDone=id=>store.set('mis',store.get('mis',[]).filter(x=>x.id!=id));
// ── 오늘의 문제 ── 앞 묶음을 여덟 개 넘게 풀면 다음 묶음에서 낸다
const TIER=[['cap','save','count'],['ladder','net','sac','live1','kill1'],['race','next','end'],['live2','kill2','next19'],['live3','kill3','under']];
function today(d=0){const x=new Date;x.setDate(x.getDate()+d);return`${x.getFullYear()}-${x.getMonth()+1}-${x.getDate()}`}
function daily(){let d=store.get('day',null);const find=([k,id])=>CO.P[k]?.findIndex(x=>x.id==id)??-1;if(d?.d!=today()||!d.set.every(p=>find(p)>=0)){let f=0;while(f<4&&TIER[f].reduce((a,k)=>a+CO.P[k].filter((_,i)=>isDone(pid([k,i]))).length,0)>=8)f++;const seen=new Set,set=[],add=l=>{l=l.filter(p=>!seen.has(pid(p)));if(!l.length)return;const p=l[Math.random()*l.length|0];seen.add(pid(p));set.push([p[0],CO.P[p[0]][p[1]].id])},from=t=>{const k=TIER[t][Math.random()*TIER[t].length|0],a=CO.P[k].map((_,i)=>[k,i]),u=a.filter(p=>!isDone(pid(p)));return u.length?u:a};
    add(all().filter(p=>prog.wrong[pid(p)]));add(from(Math.max(0,f-1)));while(set.length<5)add(from(f));d={d:today(),set,ok:[],run:d?.run||0,end:d?.end||''};store.set('day',d)}
  return{...d,at:d.set.map(p=>[p[0],find(p)]),run:d.end==today()||d.end==today(-1)?d.run:0}}
function dayTick(p){const d=store.get('day',null),id=pid(p);if(T?.id!='day'||!d||d.ok.includes(id))return;d.ok.push(id);if(d.ok.length>=d.set.length&&d.end!=today()){d.run=d.end==today(-1)?d.run+1:1;d.end=today()}store.set('day',d)}
function openDay(){const d=daily(),i=d.at.findIndex(p=>!d.ok.includes(pid(p)));startLearn({id:'day',t:TR('오늘의 다섯 문제'),s:[{set:d.at}]});if(i>0)step(i)}
$('dayGo').onclick=openDay;$('misGo').onclick=()=>openMis(store.get('mis',[]).slice(0,20));
function drawDay(){const d=daily(),n=d.ok.length,m=store.get('mis',[]).length;$('dayGo').textContent=n>=5?TR('오늘의 다섯 문제 마침'):TR('오늘의 다섯 문제')+(n?` ${n}/5`:'');$('dayx').textContent=d.run?TR`${d.run}일째 이어서 풀고 있습니다.`:TR('내가 푼 문제에 맞추어 날마다 새로 고릅니다.');$('misGo').hidden=!m;$('misGo').textContent=TR`내 대국의 실수 다시 풀기 (${m})`}
