{
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
const store={get(k,d){try{return JSON.parse(localStorage.getItem('baduk.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('baduk.'+k,JSON.stringify(v))}catch{}}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),inClaude=!!window.claude?.use;
/*LANG*/
/*RULES*/

// ───────── 엔진 일꾼 ─────────
async function unzip(id){const b=Uint8Array.from(atob($(id).textContent.trim()),c=>c.charCodeAt(0));return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
const WORK=`let E,halt=0,q=Promise.resolve();onmessage=e=>{const d=e.data;if(d.wasm){E=wakeEngine(d.wasm,d.net);E.then(()=>postMessage({ready:1}),x=>postMessage({dead:String(x)}));return}if(d.halt){halt=d.halt;return}
q=q.then(async()=>{if(d.id<=halt)return postMessage({id:d.id,r:null});const g=await E,[a,b,c]=d.a;let r=null;try{r=d.op=='stream'?await g.stream(a,b,x=>postMessage({id:d.id,part:x}),()=>d.id<=halt):d.op=='choose'?choose(g,a,LEVELS[b]):g[d.op](a,b,c)}catch(x){postMessage({err:String(x)})}postMessage({id:d.id,r})})}`;
const brain={n:0,wait:new Map,boot(w,net){return new Promise((ok,no)=>{const k=this.w=new Worker(URL.createObjectURL(new Blob([$('brain').textContent,'\n',WORK],{type:'text/javascript'})));
    k.onmessage=({data:d})=>{if(d.ready)return ok();if(d.dead)return no(Error(d.dead));if(d.err)return console.error(d.err);const x=this.wait.get(d.id);if(!x)return;if(d.part)return x.tell?.(d.part);this.wait.delete(d.id);x.f(d.r)};k.onerror=e=>no(e);k.postMessage({wasm:w,net})})},
  ask(op,a,tell){return new Promise(f=>{const id=++this.n;this.wait.set(id,{f,tell});this.w.postMessage({id,op,a})})},
  stop(){if(this.wait.size)this.w.postMessage({halt:this.n})}};

// ───────── 상태 ─────────
// G.m: [칸, 색] 수순. S: 장면들. G.sc: 계가 {dead, ok}. G.ev[i]: i수째까지 둔 장면의 형세 {w 흑 승률, s 흑 집차}
let G=null,S=[],view=0,cur=null,busy='',tok=0,ended=null,note='',tipMark=null,line=null,memo={},own=null,tips=null;
const coarse=matchMedia('(pointer:coarse)').matches;
const opt=Object.assign({tips:false,area:false,warn:true,coach:true,nums:false,twice:coarse,bar:true,coord:true,sound:true,voice:false,skin:'wood'},store.get('opt',{}));
let cfg=Object.assign({mode:'ai',level:2,side:'1',size:'9',rule:'0',hc:0,time:'0'},store.get('cfg',{}));
const last=()=>S.length-1,live=()=>view==last(),solo=()=>G.mode=='ai',cname=c=>TR(CN[c]),co=p=>p==PASS?TR('통과'):coOf(p,G.z);
const save=()=>{if(G.mode!='learn'&&G.mode!='net'){const{clk,...g}=G;store.set('game',{...g,clk:clk&&{...clk,at:0}})}};
const scoring=()=>!!G.sc&&!G.sc.ok,myColor=()=>solo()?G.me:G.mode=='net'?netColor():S[last()].to;
const myTurn=()=>(T?T.wait:!ended&&!scoring()&&live()&&!line&&G.mode!='view'&&S[last()].to==myColor());
const Q=(n,x)=>({z:G.z,rule:G.rule,komi:G.komi,first:G.first||1,set:G.set||[],m:G.m.slice(0,n??G.m.length),to:S[n??G.m.length]?.to,...x});
function rebuild(){S=[scene0(G)];for(const[p,c]of G.m){const n=after(S.at(-1),p,c);if(typeof n=='string'){G.m.length=S.length-1;break}S.push(n)}view=last();own=tips=null;judge()}
const scoreText=t=>{const f=x=>Number.isInteger(x)?x:x.toFixed(1);return TR`흑 ${f(t.B)}집, 백 ${f(t.W)}집(덤 ${G.komi} 포함)입니다.`};
function judge(){ended=null;if(G.mode=='learn')return;
  if(G.mode=='view'&&!G.sc?.ok)return ended={r:G.r||0,why:G.res?TR`기록된 결과는 '${resT(G.res)}'입니다.`:TR('결과가 적혀 있지 않은 기보입니다.'),old:1};
  if(G.resign)ended={r:G.resign==1?-1:1,why:solo()&&G.resign!=G.me?TR('컴퓨터가 이길 수 없다고 보고 기권했습니다.'):TR`${cname(G.resign)}이 기권했습니다.`,res:CN[3-G.resign]+' 불계승'};
  else if(G.over)ended={r:G.over==1?-1:1,why:TR`${cname(G.over)}의 시간이 다 되었습니다.`,res:CN[3-G.over]+' 시간승'};
  else if(G.sc?.ok){const t=tally(S[last()],G.sc.dead,G.rule,G.komi);ended={r:Math.sign(t.d),why:scoreText(t),res:t.d?CN[t.d>0?1:2]+' '+Math.abs(t.d)+'집 승':'비김',t}}}
const wipe=n=>{delete G.best;delete G.bad;G.ev.length=Math.min(G.ev.length,n+1);memo={};own=tips=null};
const shown=()=>line?line.S[line.k]:S[view];

// ───────── 판 그리기 ─────────
const M=()=>opt.coord?(G.z<13?84:60):G.z<13?66:42,cell=()=>(1000-2*M())/(G.z-1),X=p=>M()+cell()*(p%G.z),Y=p=>M()+cell()*(p/G.z|0);
let ART=null,bgKey='',nodes=new Map;
function blobs(o){for(const k in o)if(typeof o[k]=='object')blobs(o[k]);else{const b=atob(o[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);o[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}))}return o}
const stoneArt=(c,n)=>{const a=ART[opt.skin][c==2?'w':'b'];return a[(n*7+(n/5|0))%a.length]};
function initBoard(){ART=blobs(JSON.parse($('art').textContent));$('board').innerHTML='<image id="bg" width="1000" height="1034"/><g id="grid"></g><g id="st"></g><g id="ov"></g><g id="gh"></g>'}
function drawGrid(){const key=opt.skin+G.z+opt.coord;if(key==bgKey)return;bgKey=key;nodes.forEach(e=>e.remove());nodes.clear();
  const z=G.z,w=cell(),m=M(),e=1000-m,cd=opt.skin=='celadon',ink=cd?'#22332a':'#3b2409',lit=cd?'#d6e4d4':'#ffe2a4';$('bg').setAttribute('href',ART[opt.skin].board);
  let p='';for(let i=0;i<z;i++)p+=`M${m} ${m+w*i}H${e}M${m+w*i} ${m}V${e}`;const a=z==19?[3,9,15]:z==13?[3,9]:[2,6],star=a.flatMap(y=>a.map(x=>y*z+x));if(z<19)star.push((z*z-1)/2);
  $('grid').innerHTML=`<path d="${p}" stroke="${lit}" stroke-width="1.4" opacity=".55" transform="translate(1.2 1.4)"/><path d="${p}" stroke="${ink}" stroke-width="${z>13?1.5:2}" opacity=".88"/><rect x="${m}" y="${m}" width="${e-m}" height="${e-m}" fill="none" stroke="${ink}" stroke-width="3.4"/>`+star.map(n=>`<circle cx="${X(n)}" cy="${Y(n)}" r="${z==19?5:7}" fill="${ink}"/>`).join('')+
    (opt.coord?`<g font-size="${z>13?17:20}" font-weight="600" text-anchor="middle" fill="${cd?'#1d2e25':'#5b3710'}">`+Array.from({length:z},(_,i)=>`<text x="${m+w*i}" y="${z>13?25:24}">${LET[i]}</text><text x="19" y="${m+w*i+7}">${z-i}</text>`).join('')+'</g>':'')}
function setStones(s,dead){const want=new Map;s.b.forEach((c,n)=>{if(c)want.set(n+'/'+c,n)});for(const[k,e]of nodes)if(!want.has(k)){e.remove();nodes.delete(k)}
  const add=[...want.keys()].filter(k=>!nodes.has(k)),R=cell()*.485/82;
  for(const k of add){const n=want.get(k),e=document.createElementNS(NS,'image'),w=208*R;for(const[a,v]of Object.entries({href:stoneArt(+k.split('/')[1],n),x:X(n)-100*R,y:Y(n)-100*R,width:w,height:w}))e.setAttribute(a,v);if(add.length==1)e.setAttribute('class','new');$('st').append(e);nodes.set(k,e)}
  nodes.forEach((e,k)=>e.setAttribute('opacity',dead?.has(+k.split('/')[0])?.38:1))}
const txt=(n,t,fill,size)=>`<text x="${X(n)}" y="${Y(n)+size*.35}" font-size="${size}" font-weight="600" text-anchor="middle" fill="${fill}">${t}</text>`,ring=(n,r,o)=>`<circle cx="${X(n)}" cy="${Y(n)}" r="${cell()*r}" ${o}/>`,sq=(n,r,o)=>`<rect x="${X(n)-cell()*r}" y="${Y(n)-cell()*r}" width="${2*cell()*r}" height="${2*cell()*r}" ${o}/>`;
const ink=(s,n)=>s.b[n]==1?'#fff':'#15181c';
function drawBoard(){drawGrid();const s=shown(),w=cell();let h='';const sc=G.sc&&live()&&!line&&!T?G.sc:null,t=sc&&tally(S[last()],sc.dead,G.rule,G.komi);setStones(s,sc&&new Set(sc.dead));
  if(t)t.own.forEach((c,n)=>{if(c)h+=sq(n,.17,`fill="${c==1?'#111':'#fff'}" stroke="${c==1?'#fff8':'#0006'}" stroke-width="1.5"`)});
  else if(opt.area&&own?.at==view&&!line&&!T)own.v.forEach((v,n)=>{const a=Math.abs(v);if(a>.18&&s.b[n]!=(v>0?1:2))h+=sq(n,.1+.2*a,`fill="${v>0?'#111':'#fff'}" fill-opacity=".82" stroke="${v>0?'#fff6':'#0005'}" stroke-width="1"`)});
  if(T){const c=T.c;for(const n of c.g||[])h+=sq(n,.2,'fill="#1257c4" fill-opacity=".75"');for(const n in c.mk||{}){const t=c.mk[n];h+=t=='○'?ring(n,.3,'fill="#1257c4" fill-opacity=".25" stroke="#1257c4" stroke-width="5"'):(s.b[n]?'':ring(n,.36,`fill="${opt.skin=='wood'?'#e2b064':'#93ab94'}"`))+txt(n,t,s.b[n]?ink(s,n):'#0c3f9c',w*.62)}
    for(const n of[...(c.tri||[]),...(c.T!=null&&c.k!='x'?[c.T]:[])])if(s.b[n])h+=`<path d="M${X(n)} ${Y(n)-w*.24}l${w*.22} ${w*.38}h${-w*.44}z" fill="none" stroke="${s.b[n]==1?'#ffd36b':'#c43a12'}" stroke-width="${w*.055}"/>`;
    const seen={};for(let i=T.at;i<view;i++){const n=G.m[i][0];if(n!=PASS&&s.b[n]&&!seen[n]){const v=i-T.at+1+(T.c.n0||0);h+=txt(n,v,ink(s,n),w*(v>99?.34:v>9?.42:.5));if(i==view-1&&T.c.n0!=null)h+=ring(n,.44,'fill="none" stroke="#e8431c" stroke-width="5"');seen[n]=1}}}
  if(line)for(let k=0;k<line.k;k++){const n=line.m[k][0];if(n!=PASS&&s.b[n])h+=txt(n,k+1,ink(s,n),w*.48)}
  if(!T&&!line){if(opt.nums){const at={};G.m.slice(0,view).forEach(([n],i)=>at[n]=i+1);for(const n in at)if(s.b[n])h+=txt(+n,at[n],at[n]==view?'#ff6a45':ink(s,+n),w*(at[n]>99?.34:.42))}
    else if(s.last!=null&&s.last!=PASS)h+=ring(s.last,.15,'fill="#e8431c" stroke="#fff" stroke-width="1.6"')}
  if(s.ko>=0)h+=sq(s.ko,.24,'fill="none" stroke="#c3300d" stroke-width="4"');
  if(T?.c.u!=null&&T.i>=0&&!s.b[T.c.u])h+=ring(T.c.u,.3,'fill="none" stroke="#e8431c" stroke-width="6"');
  if(opt.warn&&!line&&!sc&&(!ended||T)&&!T?.c.my){const seen=new Set;s.b.forEach((c,n)=>{if(!c||seen.has(n))return;const g=grp(s.b,G.z,n);g.g.forEach(q=>seen.add(q));if(g.L.length==1)h+=ring(g.L[0],.13,`fill="${c==1?'#14171a':'#fff'}" stroke="#e8431c" stroke-width="4"`)})}
  if(tipMark!=null&&!line)h+=ring(tipMark,.4,'fill="#1257c4" stroke="#fff" stroke-width="3"')+`<path d="M${X(tipMark)-w*.17} ${Y(tipMark)}l${w*.12} ${w*.13}l${w*.22} ${-w*.25}" fill="none" stroke="#fff" stroke-width="5"/>`;
  else if(showTips())tips.l.forEach((x,i)=>{if(x.m!=PASS)h+=ring(x.m,.42,`fill="${['#1257c4','#3f7bd6','#7199d8'][i]}" stroke="#fff" stroke-width="2.5"`)+txt(x.m,i+1,'#fff',w*.5)});
  $('ov').innerHTML=h;drawGhost()}
const showTips=()=>opt.tips&&!T&&!line&&!scoring()&&tips?.at==view&&(!ended||!live()||G.mode=='view')&&G.mode!='net';
function drawGhost(){const el=$('gh'),s=shown();if(cur==null||!myTurn()||busy||s.b[cur]||typeof after(s,cur)=='string'){el.innerHTML='';$('loupe').hidden=true;return}
  const w=cell(),R=w*.485/82;el.innerHTML=`<image href="${stoneArt(s.to,cur)}" x="${X(cur)-100*R}" y="${Y(cur)-100*R}" width="${208*R}" height="${208*R}" opacity="${opt.twice?.75:.5}" pointer-events="none"/>`+(opt.twice?ring(cur,.57,'fill="none" stroke="#1257c4" stroke-width="5" pointer-events="none"'):'')}
// 손가락에 가려지는 곳을 크게 보여 준다
function loupe(e){const L=$('loupe');if(cur==null||$('gh').innerHTML==''){L.hidden=true;return}const b=$('board').getBoundingClientRect(),o=$('wrap').getBoundingClientRect(),x=e.clientX-o.left,y=e.clientY-o.top,r=Math.max(130,cell()*2.6);
  L.hidden=false;L.style.left=Math.max(0,Math.min(o.width-132,x-66))+'px';L.style.top=(y-o.top>-9e9&&e.clientY-190>0?y-178:y+56)+'px';L.firstElementChild.setAttribute('viewBox',`${X(cur)-r} ${Y(cur)-r} ${2*r} ${2*r}`)}

// ───────── 화면 글자 ─────────
const fmt=t=>{t=Math.max(0,Math.ceil(t));return`${t/60|0}:${String(t%60).padStart(2,'0')}`};
function strip(el,c){const s=shown(),on=!s.w&&(line||!ended||!live())&&!scoring()&&s.to==c;el.className='who'+(on?' on':'');
  el.innerHTML=`<img src="${ART[opt.skin][c==2?'w':'b'][0]}" alt=""><b></b><i></i>${G.clk&&!T?`<span class="clk" data-c="${c}"></span>`:''}<span class="t"></span>`;
  const nm=G.names?.[c-1],who=solo()?(G.me==c?TR('나'):TR('컴퓨터')):G.mode=='net'?(netColor()==c?TR('나'):netColor()?TR('상대'):nm||''):person(nm||'');
  el.querySelector('b').innerHTML=who?`${esc(who)}<small>${paren(CN[c])}</small>`:cname(c);el.querySelector('i').textContent=[solo()&&G.me!=c?TR`${G.level}단계`:'',s.cap[3-c]?TR`따낸 돌 ${s.cap[3-c]}`:''].filter(Boolean).join(SEP);el.querySelector('.t').textContent=solo()&&G.me!=c&&busy=='ai'?TR('생각 중'):TR('둘 차례')}
const lead=v=>Math.abs(v)<.5?TR('거의 비슷합니다'):TR`${cname(v>0?1:2)}이 약 ${Math.abs(v).toFixed(Math.abs(v)<10?1:0)}집 앞섭니다`;
function draw(){const low=solo()?G.me:G.mode=='net'?netColor()||1:1;$('board').classList.toggle('slide',opt.twice&&myTurn());drawBoard();
  if(T){$('bar').hidden=true;return drawLesson()}strip($('bot'),low);strip($('top'),3-low);tickClock();
  const e=G.ev?.[view];$('bar').hidden=!opt.bar||G.mode=='net'&&!ended;$('bar').firstChild.style.width=e?Math.round(2+96*e.w)+'%':'50%';
  const n=last(),t=myTurn()&&!busy,sc=scoring(),V=G.mode=='view',N=G.mode=='net';
  $('undo').disabled=undoTo()<0||busy=='review'||sc&&N;$('pass').disabled=!t;{const e=t&&n&&S[n].last==PASS;$('pass').textContent=e?TR('집 세기'):TR('통과');$('pass').classList.toggle('go',!!e)}$('hint').disabled=!t||N;$('resign').disabled=!!ended||!n||busy=='review'||sc||N&&!netColor();$('acts').hidden=V;
  $('scoreOk').hidden=!sc||N&&(!netColor()||G.sc.by?.includes(me));$('scoreNo').hidden=!sc||N&&!netColor();$('invite').hidden=!N;const rq=N&&netAsk();$('yes').hidden=$('no').hidden=!rq;
  $('review').hidden=N&&!ended||sc||!ended&&!V;$('review').disabled=n<4||busy!='';$('review').textContent=busy=='review'?TR`분석 중 ${G.done||0}/${n}`:G.best?TR('다시 분석'):TR('복기 분석');
  $('fork').hidden=busy!=''||N||sc||live()&&!V;$('fork').textContent=V?TR('여기부터 컴퓨터와'):TR('여기부터 다시');$('back').hidden=!V||!store.get('resume',null);
  document.querySelectorAll('#nav button').forEach(b=>b.disabled=/first|prev/.test(b.dataset.n)?!view:live());drawLog();drawGraph();drawTips();say();drawAsk();drawWhy()}
function drawLog(){let h='';for(let i=1;i<=last();i++){if(i%2)h+=`<span>${i}</span>`;const m=mark(i);h+=`<button data-i="${i}" class="${i==view?'cur':''}">${co(G.m[i-1][0])}${m?`<em>${TR(m)}</em>`:` <small>${S[i].took.length?TR`따냄 ${S[i].took.length}`:''}</small>`}</button>`}
  $('log').innerHTML=h||`<p style="grid-column:1/4;margin:6px;color:var(--soft)">${TR('둔 수가 여기에 차례로 적힙니다.')}</p>`;const c=$('log').querySelector('.cur');if(c)$('log').scrollTop=c.offsetTop-80}
// 한 수로 잃은 집
const loss=i=>{if(!G.best||!G.ev[i]||!G.ev[i-1]||G.best[i-1]?.m==G.m[i-1][0])return 0;const c=G.m[i-1][1]==1?1:-1;return Math.max(0,(G.ev[i-1].s-G.ev[i].s)*c)};
function mark(i){const d=loss(i),k=G.z<13?.7:1;return d>9*k?'큰 실수':d>4.5*k?'실수':d>2.2*k?'아쉬움':''}
const mine=i=>!solo()||G.m[i-1][1]==G.me;
function drawGraph(){const el=$('graph'),n=last();el.toggleAttribute('hidden',!G.best);if(!G.best)return;const w=el.clientWidth||340,mx=Math.max(10,...G.ev.map(e=>e?Math.min(60,Math.abs(e.s)):0)),x=i=>6+(w-12)*i/(n||1),y=v=>46-40*Math.max(-1,Math.min(1,v/mx));
  const p=S.map((_,i)=>G.ev[i]?`${x(i).toFixed(1)} ${y(G.ev[i].s).toFixed(1)}`:'').filter(Boolean).join('L');el.setAttribute('viewBox',`0 0 ${w} 92`);
  el.innerHTML=`<path d="M0 46H${w}" stroke="#4d7d6c"/><path d="M${p}" fill="none" stroke="#f6f5ea" stroke-width="2.5" stroke-linejoin="round"/>`+S.map((_,i)=>i&&/실수/.test(mark(i))?`<circle cx="${x(i)}" cy="${y(G.ev[i].s)}" r="4.5" fill="#ff8a66"/>`:'').join('')+`<path d="M${x(view)} 0V92" stroke="#eec764"/><g fill="#bdd3c8" font-size="13"><text x="6" y="14">${TR`흑 +${Math.round(mx)}집`}</text><text x="6" y="88">${TR`백 +${Math.round(mx)}집`}</text></g>`}
function drawTips(){const el=$('tips'),on=showTips();el.hidden=!on;if(!on)return;const s=S[view];
  el.innerHTML=tips.l.map((x,i)=>{const d=Math.abs(x.s-tips.l[0].s),nm=nameOf(s,x.m,s.to),r=reasons(s,x.m,s.to);return`<div><span class="n">${i+1}</span><b>${mv(x.m,nm)}</b><button data-v="${i}">${TR('수순')}</button><p>${tidy((sent(r)+' '+(i?(d<.4?TR('첫째 수와 거의 같습니다.'):TR`첫째 수보다 약 ${d.toFixed(1)}집 못합니다.`):lead(x.s)+DOT)).trim())}</p></div>`}).join('')}
const result=()=>G.mode=='view'?TR('기보의 마지막 장면입니다.'):!ended.r?TR('비겼습니다.'):solo()||G.mode=='net'&&netColor()?((ended.r>0?1:2)==(solo()?G.me:netColor())?TR('이겼습니다!'):TR('졌습니다.')):TR`${cname(ended.r>0?1:2)} 승리!`;
function say(){let t;const s=S[view],n=last(),N=G.mode=='net';
  if(line)t=line.k?line.title+' '+line.k+'/'+line.m.length+COL+mv(line.m[line.k-1][0],nameOf(line.S[line.k-1],...line.m[line.k-1]),line.m[line.k-1][1]):line.title;
  else if(note)t=note;else if(busy=='review')t=TR('처음부터 한 수씩 다시 읽고 있습니다. 읽는 동안 앞뒤로 넘겨 볼 수 있습니다.');else if(busy=='count')t=TR('죽은 돌을 가려 집을 세고 있습니다…');
  else if(scoring()){const c=tally(S[n],G.sc.dead,G.rule,G.komi);t=scoreText(c)+' '+(c.d?TR`${cname(c.d>0?1:2)}이 ${Math.abs(c.d)}집 이깁니다.`:TR('비깁니다.'))+TR(' 죽은 돌이 틀렸으면 눌러서 바꾸세요.');if(N&&G.sc.by?.length)t+=G.sc.by.includes(me)?TR(' 상대의 확인을 기다립니다.'):TR(' 상대는 확인했습니다.')}
  else if(!live()||ended&&G.best){t=view?TR`${view}수째 ${mv(G.m[view-1][0],nameOf(S[view-1],...G.m[view-1]),G.m[view-1][1])}.`:TR('시작 장면입니다.');if(G.ev[view])t+=' '+lead(G.ev[view].s)+DOT;if(ended&&live()&&!ended.old)t=result()+' '+ended.why}
  else if(ended)t=result()+' '+ended.why;else if(busy=='ai')t=s.last==PASS&&n?TR('통과했습니다. 컴퓨터가 생각하고 있습니다…'):TR('컴퓨터가 생각하고 있습니다…');else if(busy=='hint')t=TR('좋은 수를 찾고 있습니다…');
  else if(N)t=netSay();
  else{t=solo()?TR('내 차례입니다.'):TR`${cname(s.to)} 차례입니다.`;const t0=t;if(s.last==PASS&&n)t+=TR(" 상대가 통과했습니다. 나도 둘 곳이 없으면 '집 세기'를 누르세요.");
    else if(opt.warn&&n){const a=[0,0,0],seen=new Set;s.b.forEach((c,i)=>{if(!c||seen.has(i))return;const g=grp(s.b,G.z,i);g.g.forEach(q=>seen.add(q));if(g.L.length==1)a[c]+=g.g.length});const c=s.to;if(a[3-c])t+=TR` 상대 돌 ${a[3-c]}점이 단수입니다.`;if(a[c])t+=solo()?TR` 내 돌 ${a[c]}점이 단수입니다.`:TR` ${cname(c)} 돌 ${a[c]}점이 단수입니다.`}
    if(opt.bar&&G.ev[n]&&t==t0)t+=' '+lead(G.ev[n].s)+DOT}
  $('say').textContent=tidy(t)}

// ───────── 복기 설명 ─────────
function walk(i,mv){const out=[S[i]],m=[];let c=S[i].to;for(const p of mv){const n=after(out.at(-1),p,c);if(typeof n=='string')break;m.push([p,c]);out.push(n);c=3-c}return{at:i,S:out,m}}
const bat=w=>{const c=w.at(-1);return/\d/.test(c)?'013678'.includes(c):(c.charCodeAt(0)-44032)%28>0},J=(w,a,b)=>LANG=='ko'?w+(bat(w+'')?a:b):w;
function explain(i){if(memo[i])return memo[i];const[u,c]=G.m[i-1],b=G.best[i-1],d=loss(i),pre=S[i-1],out=[],m=mark(i);if(!b)return{out};
  const r=reasons(pre,b.m,c);if(m)out.push(TR`${cname(c)}이 약 ${d.toFixed(1)}집을 잃었습니다.`+' '+lead(G.ev[i].s)+DOT);
  if(m){const rep=G.best[i];if(rep&&rep.m!=PASS&&rep.m!=b.m){const q=reasons(S[i],rep.m,3-c);out.push(TR`상대는 이제 ${co(rep.m)}에 두는 것이 가장 좋습니다.`+sent(q,1))}else if(rep&&rep.m==b.m)out.push(TR`${J(co(b.m),'은','는')} 서로에게 가장 급한 자리였는데 상대에게 넘겨주었습니다.`)}
  if(b.m==u)out.push(TR('엔진도 이 수를 골랐습니다.')+sent(r,1));else if(d>.8)out.push(TR`대신 ${J(co(b.m),'이','가')} 더 좋았습니다${paren(nameOf(pre,b.m,c))}.`+sent(r));else out.push(TR('엔진이 고른 수와 거의 차이가 없습니다.'));
  return memo[i]={out,m,bad:m?walk(i,G.best[i]?.pv||[]):null,good:b.m!=u?walk(i-1,b.pv):null}}
// 어디가 달라지는지는 두 수를 각각 읽어 집 예상을 견준다
async function deepen(i){const e=memo[i];if(!e||e.deep||!e.m)return;e.deep=1;const t=tok,b=G.best[i-1].m,[u,c]=G.m[i-1],v=G.z>13?24:60;const A=await brain.ask('stream',[Q(i-1,{m:[...G.m.slice(0,i-1),[b,c]],to:3-c}),{visits:v}]),B=await brain.ask('stream',[Q(i),{visits:v}]);if(!A||!B||t!=tok)return;
  const z=G.z,reg={},s=S[i];let flip=[];A.own.forEach((x,n)=>{const k=placeName(n,z);reg[k]=(reg[k]||0)+(x-B.own[n])*(c==1?1:-1)});const seen=new Set;s.b.forEach((k,n)=>{if(!k||seen.has(n))return;const g=grp(s.b,z,n).g;g.forEach(q=>seen.add(q));const f=o=>g.reduce((a,q)=>a+o[q],0)/g.length*(k==1?1:-1);if(g.length>1&&f(A.own)*f(B.own)<0&&Math.abs(f(A.own)-f(B.own))>.7)flip.push([g.length,k,f(B.own)>0,n])});
  flip.sort((a,b)=>b[0]-a[0]);if(flip[0])e.out.splice(1,0,flip[0][2]?TR`이 수로 ${placeName(flip[0][3],z)}에 있는 ${cname(flip[0][1])} ${flip[0][0]}점이 살아났습니다.`:TR`이 수로 ${placeName(flip[0][3],z)}에 있는 ${cname(flip[0][1])} ${flip[0][0]}점이 위험해졌습니다.`);
  else{const k=Object.entries(reg).sort((a,b)=>b[1]-a[1])[0];if(k&&k[1]>1.5)e.out.splice(1,0,TR`${k[0]}에서 가장 많이 잃었습니다. 약 ${k[1].toFixed(0)}집입니다.`)}if(view==i)drawWhy()}
const nextBad=()=>S.findIndex((_,i)=>i>view&&/실수/.test(mark(i))&&mine(i));
function drawWhy(){const el=$('why'),on=(G.best||line)&&busy!='review';el.hidden=!on;if(!on)return;const e=G.best&&view?explain(view):null,nb=G.best?nextBad():-1,c={};if(G.best)for(let i=1;i<=last();i++)if(mine(i))c[mark(i)]=(c[mark(i)]||0)+1;
  if(G.best)$('whyText').innerHTML=(e?.out.length?e.out:[(solo()?TR`내 수에는 큰 실수 ${c['큰 실수']||0}번, 실수 ${c['실수']||0}번, 아쉬운 수 ${c['아쉬움']||0}번이 있었습니다.`:TR`이 판에는 큰 실수 ${c['큰 실수']||0}번, 실수 ${c['실수']||0}번, 아쉬운 수 ${c['아쉬움']||0}번이 있었습니다.`)+TR(" '다음 실수'를 눌러 하나씩 보세요.")]).map(t=>`<p>${esc(tidy(t))}</p>`).join('');else $('whyText').textContent=TR('앞으로 벌어질 수순을 미리 보는 중입니다.');
  {const k=busy||T?0:badOnes().length;$('fixBad').hidden=!k;$('fixBad').textContent=TR`실수 고치기 (${k})`}$('seeBad').hidden=!e?.bad?.m.length;$('seeGood').hidden=!e?.good?.m.length;$('nextBad').disabled=nb<0;$('nextBad').hidden=!G.best;$('nextBad').textContent=nb<0?TR('남은 실수 없음'):TR('다음 실수');$('lineBack').hidden=!line;if(e?.m&&!line)deepen(view)}
let lt=0;function playLine(w,title){clearTimeout(lt);const t=line={...w,k:0,title};cur=null;draw();const step=()=>{if(line!=t||t.k>=t.m.length)return;t.k++;clack(t.S[t.k].took.length);draw();lt=setTimeout(step,850)};lt=setTimeout(step,400)}
const endLine=()=>{clearTimeout(lt);line=null};

// ───────── 소리 ─────────
let ac;function clack(took){if(!opt.sound)return;try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume();const hitAt=(t,v,g0)=>{const n=ac.createBufferSource(),b=ac.createBuffer(1,1800,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<1800;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/130);n.buffer=b;
    const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=3200*v;f.Q.value=1.6;const g=ac.createGain();g.gain.value=1.1*g0;n.connect(f).connect(g).connect(ac.destination);n.start(t);
    for(const[hz,a,l]of[[1150,.16,.045],[410,.3,.09],[190,.26,.13]]){const o=ac.createOscillator(),k=ac.createGain();o.frequency.value=hz*v;k.gain.setValueAtTime(a*g0,t);k.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(k).connect(ac.destination);o.start(t);o.stop(t+l+.01)}};
  const t=ac.currentTime;hitAt(t,.92+Math.random()*.16,1);for(let i=0;i<Math.min(5,took||0);i++)hitAt(t+.16+i*.055+Math.random()*.02,1.5+Math.random()*.4,.3)}catch{}}

// ───────── 대국 진행 ─────────
function play(p,quiet){askq=null;endLine();const s=S[last()],n=after(s,p);if(typeof n=='string'){note=TR(n);cur=null;draw();return false}
  wipe(G.m.length);clockMove(s.to);G.m.push([p,s.to]);S.push(n);view=last();cur=tipMark=null;note='';if(p!=PASS)clack(n.took.length);
  if(p==PASS&&s.last==PASS&&s!=S[0]){save();draw();if(G.mode=='net')netPush();count();return true}
  judge();save();if(G.mode=='net'&&!quiet)netPush();draw();next();return true}
async function count(){busy='count';const t=tok;draw();const r=await brain.ask('count',[Q()]);if(t!=tok)return;busy='';G.sc={dead:r?.dead||[],ok:false,by:[]};save();if(G.mode=='net'&&netColor()==G.m.at(-1)[1])netPush();draw()}
function toggleDead(n){const g=[],c=S[last()].b[n];if(!c)return;                                  // 이어져 있거나 빈 곳을 사이에 둔 같은 색 돌을 함께 바꾼다
  const b=S[last()].b,q=[n],seen=new Set(q);for(const x of q){if(b[x]==c)g.push(x);for(const r of nbr(G.z)[x])if(!seen.has(r)&&(b[r]==c||!b[r]&&!G.sc.dead.includes(n)&&0)){seen.add(r);q.push(r)}}
  const D=new Set(G.sc.dead),on=!D.has(n);g.forEach(x=>on?D.add(x):D.delete(x));G.sc.dead=[...D];G.sc.by=[];save();if(G.mode=='net')netPush();draw()}
function finish(){if(solo()&&!G.scored){G.scored=1;const r=store.get('rec',{}),key=G.z+'/'+G.level+(G.hc?'/h':''),k=r[key]??=[0,0,0];k[!ended.r?1:(ended.r>0?1:2)==G.me?0:2]++;store.set('rec',r);if(ended.r&&(ended.r>0?1:2)==G.me)store.set('beat',Math.max(store.get('beat',0),G.level))}
  save();draw();const my=G;setTimeout(()=>{if(G==my&&ended&&!T){$('end').querySelector('h2').textContent=result();const ad=advise();$('end').querySelector('p').textContent=tidy(ended.why+(ended.t?' '+parts(ended.t):'')+(ad?' '+ad:solo()&&recText(G.level)?TR` ${G.level}단계 전적 ${recText(G.level)}.`:''));$('end').hidden=false}},350)}
const recText=l=>{const r=store.get('rec',{}),k=[0,0,0];for(const x in r)if(x.split('/')[1]==l)r[x].forEach((v,i)=>k[i]+=v);return k[0]+k[1]+k[2]?(k[1]?TR`${k[0]}승 ${k[1]}무 ${k[2]}패`:TR`${k[0]}승 ${k[2]}패`):''};
async function next(){if(ended)return;if(solo()&&S[last()].to!=G.me){busy='ai';draw();const t=tok,t0=performance.now(),r=await brain.ask('choose',[Q(),G.level]);await new Promise(z=>setTimeout(z,Math.max(0,480-(performance.now()-t0))));if(t!=tok)return;
    if(await slipped(r?.ev,r&&r.m>=0?r.m:PASS))return;busy='';if(r?.ev&&G.ev)G.ev[last()]=r.ev;if(r?.m===-1){G.resign=S[last()].to;judge();return finish()}
    play(!r||typeof after(S[last()],r.m)=='string'?PASS:r.m);if(S[last()].last==PASS&&!ended&&!scoring()&&busy!='count'&&!G.more)passCard();return}look()}
// 보고 있는 장면을 읽는다: 형세 막대, 추천 수, 형세 보기
let lk=0;function look(){clearTimeout(lk);lk=setTimeout(async()=>{if(!G||T||busy||line||scoring()||G.mode=='net'&&!ended)return;const t=tok,i=view,A=opt.area,R=opt.tips;if(ended&&live()&&G.mode!='view')return;
  if((!A||own?.at==i)&&(!R||tips?.at==i&&tips.full)&&(G.ev[i]||!opt.bar&&!opt.coach))return;const put=(r,full)=>{if(!r||t!=tok||view!=i)return;if(!G.best||!G.ev[i])G.ev[i]={w:r.w,s:r.s};own={at:i,v:r.own};tips={at:i,l:r.top.slice(0,3).filter((x,k)=>!k||x.n>=Math.max(2,r.top[0].n*.06)),full};if(!busy)draw()};
  const r=await brain.ask('stream',[Q(i),{visits:R?(G.z>13?240:400):A?40:16,ms:R?6000:1500}],R?x=>put(x):null);put(r,true)},120)}
function stop(){tok++;askq=null;endLine();busy='';note='';brain.stop();$('end').hidden=true;$('loupe').hidden=true}
function undoTo(){const n=G.m.length;if(!n||G.mode=='view')return-1;if(G.resign||G.over)return n;if(!solo())return n-1;let k=n-1;while(k>0&&S[k].to!=G.me)k--;return S[k].to==G.me?k:-1}
function cut(n){stop();G.m.length=n;wipe(n);delete G.resign;delete G.over;delete G.sc;S.length=n+1;view=n;cur=tipMark=null;judge();save();draw();next()}
async function hint(){askq=null;busy='hint';const t=tok;draw();const r=await brain.ask('stream',[Q(),{visits:G.z>13?150:300,ms:5000}]);if(t!=tok)return;busy='';const x=r?.top[0];if(x){const s=S[last()],w=reasons(s,x.m,s.to),nm=nameOf(s,x.m,s.to);if(x.m!=PASS)tipMark=x.m;G.ev[last()]={w:r.w,s:r.s};note=x.m==PASS?TR('훈수: 이제 통과해도 됩니다. 더 둘 곳이 없습니다.'):TR`훈수: ${mv(x.m,nm)}.`+(w.length?sent(w):TR(' 지금 가장 넓고 급한 자리입니다.'))}draw()}
async function review(){stop();const t=tok,n=last(),ev=[],best=[];busy='review';G.done=0;wipe(n);draw();const v=G.z>13?16:G.z>9?30:50;
  const read=async(i,k)=>{const r=await brain.ask('stream',[Q(i),{visits:k,top:1}]);if(t!=tok)return false;if(r){ev[i]={w:r.w,s:r.s};const x=r.top[0];if(x)best[i]={m:x.m,pv:x.pv.slice(0,10)}}return true};
  for(let i=0;i<=n;i++){if(!await read(i,v))return;G.done=i;$('review').textContent=TR`분석 중 ${i}/${n}`}
  const sus=[];for(let i=1;i<=n;i++){const c=G.m[i-1][1]==1?1:-1;if(best[i-1]?.m!=G.m[i-1][0]&&(ev[i-1].s-ev[i].s)*c>1.8)sus.push([(ev[i-1].s-ev[i].s)*c,i])}
  sus.sort((a,b)=>b[0]-a[0]);let k=0;for(const[,i]of sus.slice(0,10)){$('review').textContent=TR`실수 확인 ${++k}/${Math.min(10,sus.length)}`;if(!await read(i-1,v*3)||!await read(i,v*3))return}
  Object.assign(G,{ev,best});memo={};busy='';keepMis();save();if(G.item)putItem({...lib.find(x=>x.id==G.item),an:{ev,best}});view=0;const b=nextBad();view=last();if(b>0)show(b);else{note=TR('뚜렷한 실수가 없습니다. 잘 두었습니다.');draw()}}
function show(i){i=Math.max(0,Math.min(last(),i));const f=!line&&i==view+1;endLine();view=i;cur=null;note='';tipMark=i&&mark(i)&&G.best[i-1]&&G.best[i-1].m!=PASS?G.best[i-1].m:null;if(tipMark!=null&&S[i].b[tipMark])tipMark=null;$('end').hidden=true;if(f&&G.m[i-1][0]!=PASS)clack(S[i].took.length);if(busy!='review'&&!busy)brain.stop();draw();look()}
// 시간: [기본 분, 초읽기 초, 횟수]
const TIMES={0:null,1:[5,30,3],2:[15,30,3],3:[0,30,5]};
const clockOn=()=>G?.clk&&!ended&&!scoring()&&!T&&busy!='count'&&G.mode!='view';
function clockMove(c){const k=G.clk;if(!k)return;const now=performance.now();if(k.at)use(c,(now-k.at)/1e3,true);k.at=now}
function use(c,s,moved){const k=G.clk,p=k.p[c];if(p.t>0){const u=Math.min(p.t,s);p.t-=u;s-=u}while(s>=k.b&&p.n>0){s-=k.b;p.n--}return s}
function tickClock(){const k=G?.clk;if(!k)return;const c=S[last()].to,run=clockOn()&&k.at&&G.m.length>0;for(const el of document.querySelectorAll('.clk')){const q=+el.dataset.c,p={...k.p[q]};let e=run&&q==c?(performance.now()-k.at)/1e3:0,b=k.b;if(p.t>0){const u=Math.min(p.t,e);p.t-=u;e-=u}while(e>=k.b&&p.n>0){e-=k.b;p.n--}b=k.b-e;el.textContent=p.t>0?TR`${fmt(p.t)} · ${p.n}회`:TR`초읽기 ${Math.max(0,Math.ceil(b))} · ${p.n}회`;
    if(run&&q==c&&p.t<=0&&p.n<=0){use(q,(performance.now()-k.at)/1e3);k.at=0;stop();G.over=q;judge();return finish()}}}
setInterval(()=>{if(clockOn()){if(!G.clk.at)G.clk.at=performance.now();tickClock()}},250);
function begin(){stop();const c=cfg,me_=c.side=='rand'?1+(Math.random()*2|0):+c.side,z=+c.size,hc=+c.hc>1?+c.hc:0,t=TIMES[c.time];if(c.mode=='net')return netHost(c,me_,z,hc);
  G={v:1,mode:c.mode,level:c.level,me:me_,rule:+c.rule,z,hc:+c.hc,komi:+c.hc>0?.5:+c.rule?7.5:6.5,set:starts(z,hc).map(p=>[p,1]),first:hc?2:1,m:[],ev:[]};if(t)G.clk={b:t[1],at:0,p:[0,1,2].map(()=>({t:t[0]*60,n:t[2]}))};
  netClose();memo={};cur=tipMark=null;rebuild();save();draw();next()}

// ───────── 조작 ─────────
function hit(e){const b=$('board').getBoundingClientRect(),w=cell(),x=Math.round(((e.clientX-b.left)/b.width*1000-M())/w),y=Math.round(((e.clientY-b.top)/b.height*1034-M())/w);return x<0||y<0||x>=G.z||y>=G.z?null:y*G.z+x}
function put(n){if(busy||!myTurn()||n==null)return;note='';if(T?.c.ng)return T.c.a.includes(n)?good(CT(T.c.e)):wrong(TR('거기에는 둘 수 있습니다. 네 방향의 활로를 살펴보세요.'));const r=after(S[last()],n);if(typeof r=='string'){note=TR(r);cur=null;if(T){T.msg=note;T.bad=false}return draw()}if(T)return learnPut(n);play(n)}
const board=$('board');let down=null,slid=false;
board.addEventListener('pointerdown',e=>{board.classList.add('ptr');if(!G)return;if(askq&&myTurn()){askq=null;drawAsk();say()}down=hit(e);slid=false;if(e.pointerType!='mouse'&&opt.twice&&myTurn()&&!busy)down=cur!=null&&down==cur?cur:-1});
board.addEventListener('pointermove',e=>{if(!G)return;const n=hit(e);if(e.pointerType=='mouse'){if(!opt.twice&&n!=cur){cur=n;drawGhost()}return}if(opt.twice&&myTurn()&&!busy&&e.buttons&&(slid||n!=down)){slid=true;if(n!=cur){cur=n;drawGhost()}loupe(e)}});
board.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse'&&!opt.twice&&cur!=null){cur=null;drawGhost()}});for(const k of['pointerup','pointercancel'])board.addEventListener(k,()=>{$('loupe').hidden=true});
board.addEventListener('click',e=>{if(!G)return;const n=hit(e);if(line)return show(view);if(scoring()&&!T&&live()&&(G.mode!='net'||netColor())&&n!=null)return toggleDead(n);if(!myTurn()||busy)return;
  if(!opt.twice||n==cur&&!(slid&&down==-1)&&down!=-1)return put(n);cur=n;const bad=n==null||T?.c.ng?'':after(S[last()],n);note=typeof bad=='string'?TR(bad):TR`${co(n)}. 한 번 더 누르면 둡니다.`;if(T){T.msg=note;drawLesson()}else say();drawGhost()});
board.addEventListener('keydown',e=>{board.classList.remove('ptr');const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!G||!myTurn()||busy)return;const z=G.z;
  if(d){e.preventDefault();e.stopPropagation();const c=cur??(z*z-1)/2,x=cur==null?c%z:Math.max(0,Math.min(z-1,c%z+d[0])),y=cur==null?c/z|0:Math.max(0,Math.min(z-1,(c/z|0)+d[1]));cur=y*z+x;note=S[view].b[cur]?TR`${co(cur)} ${cname(S[view].b[cur])}돌`:TR`${co(cur)} 빈자리`;if(T){T.msg=note;drawLesson()}else say();drawGhost();$('gh').insertAdjacentHTML('beforeend',ring(cur,.57,'fill="none" stroke="#1257c4" stroke-width="5"'))}
  else if((e.key=='Enter'||e.key==' ')&&cur!=null){e.preventDefault();put(cur)}});
const sure=(id,label,f)=>{let t=0;$(id).onclick=()=>{if(!t){t=setTimeout(()=>{t=0;$(id).textContent=TR(label)},3000);$(id).textContent=TR('정말요?');return}clearTimeout(t);t=0;$(id).textContent=TR(label);f()}};
$('undo').onclick=()=>{if(G.mode=='net'&&!ended)return netUndo();const u=undoTo();if(u>=0)cut(u)};$('hint').onclick=hint;$('pass').onclick=()=>{if(myTurn()&&!busy)play(PASS)};
sure('resign',TR('기권'),()=>{if(ended)return;stop();G.resign=G.mode=='net'?netColor():solo()?G.me:S[last()].to;view=last();cur=tipMark=null;judge();if(G.mode=='net')netPush();finish()});
$('scoreOk').onclick=()=>{if(G.mode=='net')return netAgree();G.sc.ok=true;judge();finish()};$('scoreNo').onclick=()=>{let n=G.m.length;while(n&&G.m[n-1][0]==PASS)n--;if(G.mode=='net'){G.m.length=n;delete G.sc;rebuild();netPush();return draw()}if(solo()&&S[n].to!=G.me&&n<G.m.length)n=S.findIndex((s,i)=>i>=n&&s.to==G.me);cut(n)};
$('review').onclick=review;$('nextBad').onclick=()=>show(nextBad());$('lineBack').onclick=()=>show(view);$('seeBad').onclick=()=>playLine(explain(view).bad,TR('둔 뒤의 수순'));$('seeGood').onclick=()=>playLine(explain(view).good,TR('좋은 수순'));
$('tips').onclick=e=>{const v=e.target.dataset.v;if(v!=null&&tips)playLine(walk(view,tips.l[v].pv),TR('추천 수순'))};
$('fork').onclick=()=>{const n=view;if(G.mode!='view')return cut(n);stop();G={v:1,mode:'ai',level:cfg.level,me:S[n].to,rule:G.rule,z:G.z,komi:G.komi,hc:G.hc,set:G.set,first:G.first,m:G.m.slice(0,n),ev:[]};memo={};cur=tipMark=null;store.set('resume',null);rebuild();save();draw();next()};
$('back').onclick=()=>{const g=store.get('resume',null);if(!g)return;stop();G=g;store.set('resume',null);memo={};cur=tipMark=null;rebuild();save();draw();next()};
$('log').onclick=e=>{const b=e.target.closest('[data-i]');if(b)show(+b.dataset.i)};$('graph').onclick=e=>{const b=$('graph').getBoundingClientRect();show(Math.round((e.clientX-b.left-6)/(b.width-12)*last()))};
$('nav').onclick=e=>{const n=e.target.dataset.n;if(n)show({first:0,prev:view-1,next:view+1,last:last()}[n])};
addEventListener('keydown',e=>{if(T||$('main').hidden||document.querySelector('dialog[open]')||!G||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key=='ArrowLeft'&&view){show(view-1);e.preventDefault()}if(e.key=='ArrowRight'&&!live()){show(view+1);e.preventDefault()}if(e.key=='Escape'){cur=null;note='';if(line)show(view);else draw()}});
$('endNew').onclick=()=>openDlg();$('endClose').onclick=()=>{$('end').hidden=true};$('endReview').onclick=()=>{$('end').hidden=true;review()};
const OPTS=[['tips',K('추천 수 보기')],['area',K('형세 보기')],['warn',K('단수 알려 주기')],['coach',K('큰 실수 알려 주기')],['nums',K('수순 번호')],['twice',K('두 번 눌러 두기')],['bar',K('형세 막대')],['coord',K('좌표')],['sound',K('소리')],['voice',K('강의 읽어 주기')]];
function drawOpts(){$('opts').innerHTML=`<label class="chk lang"><span>${TR('언어')}</span> <select id="o-lang">${LANGS.map(([k,t])=>`<option value="${k}" lang="${k}">${t}</option>`).join('')}</select></label>`+OPTS.map(([k,t])=>`<label class="chk"><input type="checkbox" id="o-${k}" ${opt[k]?'checked':''}>${TR(t)}</label>`).join('')+`<label class="chk">${TR('판과 돌')} <select id="o-skin"><option value="wood">${TR('비자나무')}</option><option value="celadon">${TR('청자 상감')}</option></select></label>`;$('o-skin').value=opt.skin;$('o-lang').value=LANG}
$('opts').onchange=e=>{const k=e.target.id.slice(2);if(k=='lang')return setLang(e.target.value,true);opt[k]=e.target.type=='checkbox'?e.target.checked:e.target.value;cur=null;if(k=='tips'||k=='area')tips=null;store.set('opt',opt);if(!G)return;draw();look()};
// 넓은 화면에서는 기보 칸을 왼쪽으로 옮긴다
const wide=matchMedia('(orientation:landscape) and (min-height:561px) and (min-width:1240px)');const place=()=>{if(wide.matches)$('main').append($('rec'));else $('panel').insertBefore($('rec'),$('panel').lastElementChild)};wide.onchange=place;place();

// 새 대국 창
const SEG={mode:[['ai',K('컴퓨터와')],['duo',K('한 기기로 둘이')],['net',K('주소로 둘이')]],side:[['1',K('흑')],['2',K('백')],['rand',K('무작위')]],size:[['9',K('9줄')],['13',K('13줄')],['19',K('19줄')]],rule:[['0',K('한국식')],['1',K('중국식')]],time:[['0',K('없음')],['3',K('30초 5회')],['1',K('5분+30초')],['2',K('15분+30초')]]};
const drawSeg=()=>document.querySelectorAll('[data-k]').forEach(el=>{const k=el.dataset.k;el.innerHTML=SEG[k].map(([v,t],i)=>`<label><input type="radio" name="${k}" id="${k}-${i}" value="${v}">${TR(t)}</label>`).join('')});
const form=$('form');function sync(){const l=$('level').value,m=form.mode.value,h=+$('hc').value;document.querySelectorAll('.ai').forEach(e=>e.hidden=m!='ai');document.querySelectorAll('.me').forEach(e=>e.hidden=m=='duo');document.querySelectorAll('.tm').forEach(e=>e.hidden=m=='net');
  $('modex').textContent=m=='net'?TR('주소를 받은 사람과 서로 다른 기기에서 둡니다. 가입은 필요 없습니다.'):m=='duo'?TR('한 화면을 보며 번갈아 둡니다.'):'';$('lvout').textContent=TR`${l}단계 ${TR(LEVELS[l].n)}`;$('lvrec').textContent=recText(l)?TR`전적 ${recText(l)}`:TR('아직 둔 적이 없는 단계입니다.');$('hcout').textContent=h<1?TR('없음 (맞바둑)'):h==1?TR('정선 (흑이 먼저, 덤 반 집)'):TR`${h}점`}
form.oninput=sync;function openDlg(){for(const k in SEG)form[k].value=cfg[k];$('level').value=cfg.level;$('hc').value=cfg.hc;sync();$('dlg').showModal()}
$('new').onclick=()=>G&&openDlg();$('cancel').onclick=()=>$('dlg').close();form.onsubmit=()=>{for(const k in SEG)cfg[k]=form[k].value;cfg.level=+$('level').value;cfg.hc=+$('hc').value;store.set('cfg',cfg);begin()};
new ResizeObserver(()=>G&&!T&&drawGraph()).observe($('graph'));

/*TOGETHER*/
/*LIB*/
/*LEARN*/
/*COACH*/
/*PWA*/
// ───────── 말 바꾸기 ─────────
// 화면에 처음부터 적힌 글은 한 번 모아 두고, 말을 바꿀 때마다 그 자리에서 고쳐 쓴다
const FIX=[];{const H=/[가-힣]/;document.querySelectorAll('[data-h]').forEach(e=>{const k=e.innerHTML;FIX.push(()=>e.innerHTML=TR(k))});const w=document.createTreeWalker(document.body,4);for(let n;n=w.nextNode();)if(H.test(n.data)&&!n.parentElement.closest('script,style,[data-h],#opts,.seg')){const t=n,k=n.data;FIX.push(()=>{if(t.isConnected)t.data=TR(k)})}
  for(const a of['aria-label','title','placeholder'])document.querySelectorAll(`[${a}]`).forEach(e=>{const k=e.getAttribute(a);if(H.test(k))FIX.push(()=>e.setAttribute(a,TR(k)))})}
function setLang(l,keep){LANG=l;if(keep)store.set('lang',l);langVars();const d=document.documentElement;d.lang=LANGS.find(x=>x[0]==l)[2];document.title=TR('바둑');FIX.forEach(f=>f());$('resign').textContent=TR('기권');drawOpts();drawSeg();{const m=document.querySelector('link[rel=manifest]'),W={ja:'Shippori+Mincho:wght@800&family=IBM+Plex+Sans+JP:wght@400;600',zh:'Noto+Serif+SC:wght@900&family=Noto+Sans+SC:wght@400;600'}[l];if(W&&!$('f-'+l)){const f=document.createElement('link');f.id='f-'+l;f.rel='stylesheet';f.href='https://fonts.googleapis.com/css2?family='+W+'&display=swap';document.head.append(f)}if(m)m.href=l=='ko'?'manifest.json':`manifest-${l}.json`}
  memo={};note='';if(!G||T)return;endLine();judge();if($('course').hidden)draw();else drawCourse();const f=$('o-lang');if(keep)f.focus()}
setLang(LANG);
// ───────── 시작 ─────────
(async()=>{initBoard();try{const[w,n]=await Promise.all([unzip('wasm'),unzip('net')]);await brain.boot(w,n)}catch(e){console.error(e);$('say').textContent=TR('엔진을 불러오지 못했습니다. 최신 크롬이나 사파리에서 다시 열어 주세요.');return}
  document.body.dataset.ready=1;if(netJoin())return;G=store.get('game',null);try{if(!G?.m||!G.z)throw 0;G.ev??=[];rebuild();draw();if(G.sc||ended);else next();look()}catch{begin()}})();
}
