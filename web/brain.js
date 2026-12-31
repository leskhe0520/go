// ───────── 엔진 다루기 (워커, 시험 코드, 문제 만들기가 함께 쓴다) ─────────
// 수는 칸 번호, 통과는 361. 색은 1 흑, 2 백. 장면 p = {z:줄 수, rule:0 한국|1 중국, komi, first:먼저 둘 색, set:[[칸,색]…], m:[[칸,색]…]}
const PASS=361;
async function wakeEngine(wasm,net){
  const{instance}=await WebAssembly.instantiate(wasm,{env:{now:()=>performance.now()}}),x=instance.exports,mem=x.memory;
  new Uint8Array(mem.buffer,x.netb(),net.length).set(net);if(!x.load())throw Error('net');
  const IN=new Int32Array(mem.buffer,x.in_(),4096),OUT=new Float32Array(mem.buffer,x.out_(),8192);
  const setpos=p=>{let i=0;IN[i++]=p.z;IN[i++]=p.rule|0;IN[i++]=Math.round((p.komi||0)*2);IN[i++]=p.first||1;IN[i++]=p.set?.length||0;for(const[a,c]of p.set||[])IN[i++]=a|c<<10;const m=p.m||[];IN[i++]=m.length;for(const[a,c]of m)IN[i++]=a|c<<10;const r=x.setpos();if(p.to)x.turn(p.to);return r};
  const read=(p,k=5)=>{const n=x.result(k),top=[];for(let i=0;i<n;i++){const o=4+22*i,m=OUT[o];top.push({m,n:OUT[o+1],w:OUT[o+2],s:OUT[o+3],p:OUT[o+4],pv:[m,...OUT.slice(o+6,o+6+OUT[o+5])]})}
    const N=p.z*p.z;return{n:OUT[0],w:OUT[1],s:OUT[2],top,own:Array.from(OUT.slice(4000,4000+N),v=>Math.round(v*100)/100),pol:Array.from(OUT.slice(4400,4401+N))}};
  let seed=Math.random()*1e9|0;const begin=(p,o)=>{setpos(p);if(o.only){o.only.forEach((m,i)=>IN[i]=m);x.only(o.only.length)}x.seed(o.seed??++seed);x.begin()};
  // 한 번에 끝까지 읽기
  const think=(p,o={})=>{begin(p,o);x.run(o.visits||200,o.ms||0);return read(p,o.top)};
  // 조각조각 읽으며 중간 결과를 알려 준다. stop()이 참이면 멈춘다
  const stream=async(p,o,tell,stop)=>{begin(p,o);const V=o.visits||200,t0=performance.now(),T=o.ms||1e9;let n=0,told=t0;
    for(;;){const left=T-(performance.now()-t0);if(left<=0&&n>1)break;const k=x.run(V,Math.min(70,Math.max(5,left)));if(k>=V||k==n)break;n=k;await new Promise(r=>setTimeout(r));if(stop())return null;if(tell&&performance.now()-told>250){told=performance.now();tell(read(p,o.top))}}
    return read(p,o.top)};
  const count=p=>{setpos(p);const N=p.z*p.z,s=x.count();return{s,dead:Array.from({length:N},(_,i)=>i).filter(i=>OUT[1+i]),own:Array.from(OUT.slice(400,400+N))}};
  // 사활과 잡기. 결과는 모두 '공격이 성공하는가'이고 가운데 값은 패
  const val=(a,b)=>a<0||b<0?'?':a&&b?1:!a&&!b?0:'ko';
  const region=(p,T)=>{setpos(p);const n=x.region(T);return{empty:OUT[0],pts:Array.from(OUT.slice(1,1+n))}};
  // 사활의 범위는 문제의 첫 장면에서 한 번 정하고 끝까지 그대로 쓴다. 둘 때마다 다시 재면 돌이 따일 때 범위가 바뀌어 앞뒤 판정이 어긋난다
  const scope=(p,T)=>{const q=p.m?.length&&p.set?.some(([i])=>i==T)?{...p,m:[],to:undefined}:p;setpos(q);x.region(T);const e=OUT[0];if(q!=p)setpos(p);return e};
  const solve=(p,T,o={})=>{setpos(p);if(!o.kind&&scope(p,T)>(o.max||16))return null;const n=x.solve(T,o.kind|0,o.lim||3,o.budget||3e6);return{pass:val(OUT[0],OUT[1]),mv:Array.from({length:Math.max(0,n)},(_,i)=>({m:OUT[3+3*i],r:val(OUT[4+3*i],OUT[5+3*i])}))}};
  const value=(p,T,o={})=>{setpos(p);if(!o.kind&&scope(p,T)>(o.max||18))return'?';const v=x.value(T,o.kind|0,o.lim||3,o.budget||3e6);return val(v%3-1,(v/3|0)-1)};
  // 문제에서 상대가 되는 쪽. p는 상대가 둘 차례인 장면. {v:공격 성공 여부, done:더 볼 것 없음, m:가장 끈질긴 응수}
  const answer=(p,T,o={})=>{const next=(q,m)=>({...q,m:[...q.m,[m,q.to]],to:3-q.to}),run=(q)=>solve({...q},T,o),v=value(p,T,o);if(v=='?')return{v};
    const bd=setpos(p),hunter=o.def!=p.to,want=hunter?0:1;if(bd)return{v:'?'};            // hunter: 상대가 공격하는 쪽
    if(v!==want)return{v,m:(run(p)?.mv||[]).find(y=>y.r===1-want)?.m??(run(p)?.mv||[]).find(y=>y.r==='ko')?.m};
    const r=run(p);if(!r)return{v:'?'};let best=null,bs=1e9;
    for(const y of r.mv){if(y.r!==want)continue;const q=next(p,y.m),a=value(q,T,o);if(a==='?')continue;const s=run(q);if(!s||s.pass===want)continue;const n=s.mv.filter(z=>z.r===want).length||.5;if(n<bs){bs=n;best=y.m}}
    return best==null?{v,done:true}:{v,m:best}};
  // 정답 수순을 만들어 본다(문제를 고를 때, 정답을 보여 줄 때)
  const line=(p,T,o={},max=15)=>{const pv=[];let q=p;for(;pv.length<max;){const want=q.to==o.def?0:1,s=solve(q,T,o);if(!s)return null;const good=s.mv.filter(y=>y.r===want);if(!good.length)return pv.length?pv:null;let g=good[0],r=null;
      for(const y of good){const t=answer({...q,m:[...q.m,[y.m,q.to]],to:3-q.to},T,o);if(t.done||!r){g=y;r=t}if(t.done)break}
      pv.push(g.m);q={...q,m:[...q.m,[g.m,q.to]],to:3-q.to};if(!r||r.done||r.m==null)break;pv.push(r.m);q={...q,m:[...q.m,[r.m,q.to]],to:3-q.to}}return pv};
  return{setpos,think,stream,count,region,solve,value,answer,line,x};
}
// 난이도: slip은 엉뚱한 수를 둘 확률, T는 직감에서 고를 때의 흔들림, v는 읽는 수, loss는 이만큼까지 손해 보는 수도 섞는다(집)
const LEVELS=[null,{n:'입문',slip:.55,T:2.4},{n:'초보',slip:.34,T:1.8},{n:'초급',slip:.16,T:1.35},{n:'초중급',slip:.06,T:1.05},{n:'중급',slip:.01,T:.8},{n:'중상급',v:5,loss:4},{n:'상급',v:24,loss:1.6},{n:'고수',v:70,loss:.7},{n:'최고수',v:220,loss:0},{n:'기성',v:900,ms:9000,loss:0}];
function choose(E,p,L,rnd=Math.random){
  const z=p.z,N=z*z,r=E.think(p,{visits:L.v||1,ms:L.ms||0,top:8}),n=p.m.length,b=Array(N).fill(0),ok=m=>E.setpos({...p,m:[...p.m,[m,p.to]]})==0;
  const passed=n&&p.m[n-1][0]==PASS,ev={w:r.w,s:r.s},lead=p.to==1?r.s:-r.s,win=p.to==1?r.w:1-r.w;
  if(!L.slip||L.slip<.1)if(n>N*.35&&win<.02&&lead<-Math.max(12,z*1.4))return{m:-1,ev};
  const sure=r.own.filter(o=>Math.abs(o)>.8).length/N,mine=m=>r.own[m]*(p.to==1?1:-1)>.88;if(sure>.93&&r.pol[N]>.06)return{m:PASS,ev};
  if(r.pol[N]>.45||r.top[0]?.m==PASS&&(L.v||passed))return{m:PASS,ev};
  if(L.v){const t=r.top,s0=p.to==1?t[0].s:-t[0].s,c=t.filter(y=>y.m!=PASS&&y.n>=Math.max(1,t[0].n*.1)&&s0-(p.to==1?y.s:-y.s)<=L.loss);if(!L.loss||c.length<2)return{m:t[0].m,ev};
    const w=c.map(y=>y.n*Math.exp(-(s0-(p.to==1?y.s:-y.s))/(L.loss*.6)));let x=rnd()*w.reduce((a,b)=>a+b,0),i=0;while(i<c.length-1&&(x-=w[i])>0)i++;return{m:c[i].m,ev}}
  // 직감으로만 둔다. 가끔 돌 근처의 엉뚱한 곳에 둔다
  const st=[...(p.set||[]),...p.m].map(x=>x[0]).filter(m=>m<N),near=m=>st.some(q=>Math.max(Math.abs(q%z-m%z),Math.abs((q/z|0)-(m/z|0)))<=2),edge=m=>Math.min(m%z,z-1-m%z,m/z|0,z-1-(m/z|0));
  for(let k=0;k<40;k++){let m;
    if(n>3&&rnd()<L.slip){m=rnd()*N|0;if(!near(m)||n>N*.4&&mine(m)||(edge(m)==0&&n<N*.5)||r.pol[m]<=0||r.pol[m]<2e-4&&rnd()<.8)continue}
    else{const w=r.pol.slice(0,N).map(q=>q>.002?Math.pow(q,1/L.T):0);let x=rnd()*w.reduce((a,b)=>a+b,0);m=0;while(m<N-1&&(x-=w[m])>0)m++;if(!w[m])continue}
    if(ok(m))return{m,ev}}
  return{m:r.top[0]?.m??PASS,ev}}
