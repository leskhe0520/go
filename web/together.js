// ───────── 주소로 둘이 두기 ─────────
// 두 기기가 판 전체를 쪽지로 주고받는다. 번호(v)가 큰 판을 따른다. 받은 판은 규칙대로 다시 두어 보고 맞을 때만 쓴다
/*SECP*/
/*NET*/
/*QR*/
const me=store.get('me','')||(()=>{const x=Math.random().toString(36).slice(2,12)+Date.now().toString(36);store.set('me',x);return x})();
let net=null,room='',rq=null,wasOn=false;
const netColor=()=>G?.seat?G.seat[0]==me?1:G.seat[1]==me?2:0:0,foe=()=>{const o=G.seat?.find(x=>x&&x!=me);return o&&net?.peers().has(o)};
const pack=()=>({v:G.v,id:G.id,z:G.z,rule:G.rule,komi:G.komi,set:G.set,first:G.first,m:G.m.map(x=>x[0]),seat:G.seat,rs:G.resign||0,sc:G.sc?{d:G.sc.dead,by:G.sc.by||[],ok:!!G.sc.ok}:null});
const okGame=g=>{const N=g?.z**2,I=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;return g&&[9,13,19].includes(g.z)&&I(g.v,0,1e9)&&typeof g.id=='string'&&g.id.length<40&&I(g.rule,0,1)&&typeof g.komi=='number'&&I(g.first,1,2)&&Array.isArray(g.m)&&g.m.length<1200&&g.m.every(x=>I(x,0,N-1)||x==PASS)&&Array.isArray(g.set)&&g.set.length<10&&g.set.every(x=>I(x[0],0,N-1)&&x[1]==1)&&Array.isArray(g.seat)&&g.seat.length==2&&g.seat.every(x=>x===null||typeof x=='string'&&x.length<40)&&I(g.rs,0,2)&&(!g.sc||Array.isArray(g.sc.d)&&g.sc.d.every(x=>I(x,0,N-1))&&Array.isArray(g.sc.by))};
function unpack(g){let c=g.first;const m=g.m.map(p=>{const r=[p,c];c=3-c;return r});G={mode:'net',v:g.v,id:g.id,z:g.z,rule:g.rule,komi:g.komi,set:g.set,first:g.first,seat:g.seat,m,ev:[],resign:g.rs||undefined,sc:g.sc?{dead:g.sc.d,by:g.sc.by,ok:g.sc.ok}:undefined}}
function keepNet(){store.set('net/'+room,{at:Date.now(),g:pack()})}
function netPush(){G.v++;rq=null;keepNet();net?.set({g:pack(),rq:null})}
function netOpen(code){netClose();room=code;net=new OpenNet(code,me,netHear)}
function netClose(){if(net){net.close();net=null}room='';rq=null;if(/^#g-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)}
function netHost(c,color,z,hc){const code=Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');netOpen(code);location.hash='g-'+code;
  G={mode:'net',v:1,id:code,z,rule:+c.rule,komi:+c.hc>0?.5:+c.rule?7.5:6.5,set:starts(z,hc).map(p=>[p,1]),first:hc?2:1,seat:color==1?[me,null]:[null,me],m:[],ev:[]};memo={};cur=tipMark=null;rebuild();keepNet();net.set({g:pack(),rq:null});draw();netInvite()}
function netJoin(){const c=/^#g-([a-z0-9]{10})$/.exec(location.hash)?.[1];if(!c||inClaude)return false;netOpen(c);location.hash='g-'+c;const s=store.get('net/'+c,null);if(s&&okGame(s.g)){unpack(s.g);rebuild();net.set({g:pack(),rq:null});draw()}else{G={mode:'net',v:0,id:c,z:19,rule:0,komi:6.5,set:[],first:1,seat:[null,null],m:[],ev:[],empty:1};rebuild();draw()}return true}
addEventListener('hashchange',()=>{const c=/^#g-([a-z0-9]{10})$/.exec(location.hash)?.[1];if(c&&c!=room&&G){stop();if(T)leave(true);netJoin()}});
function netHear(){if(!net||G?.mode!='net')return;let best=null;for(const p of net.peers().values())if(okGame(p.g)&&p.g.id==room&&(!best||p.g.v>best.v))best=p.g;
  const on=foe();if(best&&(best.v>G.v||best.v==G.v&&JSON.stringify(best)>JSON.stringify(pack())&&JSON.stringify(best.seat)!=JSON.stringify(G.seat))){const n0=G.m.length,had=ended,old=G;unpack(best);const want=G.m.length;tok++;endLine();busy='';rebuild();if(G.m.length!=want||want<old.m.length&&0){G=old;rebuild()}else{cur=tipMark=null;note='';
      if(!netColor()){const i=G.seat.indexOf(null);if(i>=0){G.seat[i]=me;note=i?TR('백으로 앉았습니다. 흑이 먼저 둡니다.'):TR('흑으로 앉았습니다. 먼저 두세요.');$('dinv').close();netPush()}}else{keepNet();net.set({g:pack(),rq:null})}
      if(G.seat.every(Boolean)&&$('dinv').open)$('dinv').close();if(G.m.length>n0&&G.m.at(-1)[0]!=PASS)clack(S[last()].took.length);if(ended&&!had)return finish();draw()}return}
  const ask=[...net.peers()].find(([k,p])=>G.seat?.includes(k)&&p.rq?.v===G.v);const nr=ask?ask[1].rq:null;if(JSON.stringify(nr)!=JSON.stringify(rq)||on!=wasOn){rq=nr;wasOn=on;draw()}}
const netAsk=()=>rq&&rq.to===me;
function netSay(){const c=netColor();if(G.empty)return net?.info?.().up?TR('방에 들어왔습니다. 상대의 판을 기다립니다…'):TR('연결하고 있습니다…');if(netAsk())return TR('상대가 한 수 무르자고 합니다.');if(!G.seat.every(Boolean))return TR('상대를 기다립니다. 초대 주소를 보내 주세요.');
  const s=S[last()],t=c?s.to==c?TR('내 차례입니다.'):TR('상대 차례입니다.'):TR`구경 중입니다. ${cname(s.to)} 차례입니다.`;return t+(s.last==PASS&&last()?TR(' 방금 통과했습니다.'):'')+(c&&!foe()?TR(' 상대의 연결이 끊겼습니다. 돌아오면 이어집니다.'):'')}
function netUndo(){if(!G.m.length||!netColor())return;note=TR('무르기를 부탁했습니다. 상대가 받아들이면 돌아갑니다.');net.set({g:pack(),rq:{v:G.v,to:G.seat.find(x=>x!=me)}});draw()}
$('yes').onclick=()=>{const c=3-netColor();let n=G.m.length-1;if(n>0&&G.m[n][1]!=c)n--;G.m.length=Math.max(0,n);delete G.sc;rebuild();rq=null;netPush();draw()};$('no').onclick=()=>{rq=null;netPush();draw()};
function netAgree(){G.sc.by=[...new Set([...(G.sc.by||[]),me])];if(G.seat.every(x=>G.sc.by.includes(x)))G.sc.ok=true;netPush();judge();if(ended)finish();else draw()}
function netInvite(){const u=location.origin+location.pathname+'#g-'+room,q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+2} ${y+2}h1v1h-1z`;
  $('invt').textContent=TR('이 주소를 상대에게 보내세요. 상대가 열면 바로 시작합니다.');$('qr').innerHTML=`<svg viewBox="0 0 ${n+4} ${n+4}" role="img" aria-label="${TR('초대 주소 QR 코드')}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+4}v${n+4}H0z"/><path fill="#0c211a" d="${d}"/></svg>`;$('addr').textContent=u;$('share').hidden=!navigator.share;$('copy').textContent=TR('주소 복사');if(!$('dinv').open)$('dinv').showModal()}
$('invite').onclick=netInvite;$('invx').onclick=()=>$('dinv').close();$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('addr').textContent);$('copy').textContent=TR('복사했습니다')}catch{const r=document.createRange();r.selectNodeContents($('addr'));getSelection().removeAllRanges();getSelection().addRange(r);$('copy').textContent=TR('길게 눌러 복사하세요')}};$('share').onclick=()=>navigator.share({title:TR('바둑 한 판 두어요'),url:$('addr').textContent}).catch(()=>{});
addEventListener('pagehide',()=>net?.bye());if(inClaude)SEG.mode.pop();
