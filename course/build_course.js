// course.txt -> course.json. 글에 적힌 답과 수순을 규칙과 엔진으로 검사한다. node course/build_course.js [-v]
const fs=require('fs'),{wake,board,show,PASS}=require('../tools/lib.js'),V=process.argv.includes('-v');
const C='ABCDEFGHJKLMNOPQRST',at=(s,z)=>{const m=/^([A-HJ-T])(\d+)$/.exec(s),x=m&&C.indexOf(m[1]),y=m&&z-m[2];if(!m||x>=z||y<0||y>=z)throw Error('자리 '+s);return y*z+x},co=(i,z)=>C[i%z]+(z-(i/z|0));
const rj=(f,d)=>{try{return JSON.parse(fs.readFileSync(__dirname+'/'+f))}catch{return d}},src=[...fs.readFileSync(__dirname+'/course.txt','utf8').split('\n'),'',...['more.txt','dan.txt','games.txt'].flatMap(f=>[...fs.readFileSync(__dirname+'/'+f,'utf8').split('\n'),''])],PR=rj('problems.json',{}),DEMO=rj('demo.json',{}),GM=rj('games.json',{});let parts=[],cur,L=null,buf=[],bad=0,E;
const setOf=(m,n)=>board({z:19,set:[],m:m.slice(0,n).map((x,i)=>[x,1+i%2])}).b.map((c,i)=>[i,c]).filter(x=>x[1]);const say=(m,p,mk)=>{bad++;console.log('✗',L.id,m);if(p)console.log(show(p,mk))};
function flush(){const b=buf;buf=[];if(!b.length||!L)return;const s={t:[]};let z=0,rows=null,p=null,seq=[];const mk={},ans=[];let T=null,note=[];
  for(const l of b){let m;
    if(m=/^판 (\d+)(?: (흑|백))?/.exec(l)){z=+m[1];p={z,set:[],m:[],to:m[2]=='백'?2:1};rows=0;continue}
    if(rows!=null&&/^([.XO#*a-h]|\d+)[@!]?(\s|$)/.test(l)&&!/[가-힣]/.test(l)){l.trim().split(/\s+/).forEach((t,x)=>{const i=rows*z+x;if(x>=z)throw Error(L.id+' 줄이 김 '+l);const k=t[0];if(k=='X'||k=='O'){p.set.push([i,k=='X'?1:2]);if(t[1]=='@')T=i;if(t[1]=='!')note.push(i)}else if(k=='#')(s.g??=[]).push(i);else if(k=='*')ans.push(i);else if(/[a-h]/.test(k))mk[i]=k;else if(/\d/.test(k))seq[+t-1]=i});rows++;continue}
    if(m=/^(흑|백|수|답|집|표) ([A-Ta-h0-9= ]+)$/.exec(l)){const w=m[2].trim().split(/\s+/);if(m[1]=='흑'||m[1]=='백')w.forEach(q=>p.set.push([at(q,z),m[1]=='흑'?1:2]));else if(m[1]=='수')seq=w.map(q=>at(q,z));else if(m[1]=='답')w.forEach(q=>ans.push(at(q,z)));else if(m[1]=='집')s.g=w.map(q=>at(q,z));else w.forEach(q=>{const[a,c]=q.split('=');mk[at(c||a,z)]=c?a:'○'});continue}
    if(m=/^찾기(?:\[(.+?)\])? (.+?) \| (.+)$/.exec(l)){s.k='f';s.chk=m[1];s.q=m[2];s.e=m[3];continue}
    if(m=/^풀기 (잡기(\d)|살기|죽이기) (.+?) \| (.+)$/.exec(l)){s.k='s';s.kind=m[2]?1:0;s.lim=+m[2]||3;s.live=m[1]=='살기'?1:0;s.q=m[3];s.e=m[4];continue}
    if(m=/^고르기 (.+?) = (\d) \| (.+?) \| (.+)$/.exec(l)){s.k='c';s.o=m[1].split(' / ');s.a=[m[2]-1];s.q=m[3];s.e=m[4];continue}
    if(m=/^대국 (\d+) (\d+) (\d+) \| (.+)$/.exec(l)){s.go=[+m[1],+m[2],+m[3]];s.t.push(m[4]);continue}
    if(m=/^연습 (\w+) (\d+) (\d+)$/.exec(l)){const q=PR[m[1]]||[],n=Math.min(+m[2],q.length),st=Math.max(1,q.length/n|0);s.set=Array.from({length:n},(_,i)=>[m[1],(i*st+ +m[3])%q.length]);if(!n)say('문제 없음 '+l);continue}
    if(m=/^시범 (\d+)$/.exec(l)){const d=DEMO[m[1]];if(!d){say('시범 없음');continue}z=+m[1];p={z,set:[],m:[],to:1};seq=d.m;if(z<19)s.t.push(`이 판은 ${d.m.length}수 만에 끝났고 ${d.s>0?'흑':'백'}이 ${Math.abs(d.s)}집을 이겼습니다. '이어서 재생'을 누르면 저절로 놓입니다.`);continue}
    // 기보 이름 처음-끝: 그 사이 수를 한 수씩 놓는다. @수 글: 그 수에 붙이는 해설. 명수 이름 수 | 물음 | 풀이: 그 수를 맞힌다
    if(m=/^기보 (\w+) (\d+)-(\d+)$/.exec(l)){const g=GM[m[1]];if(!g||+m[3]>g.m.length){say('기보 없음 '+l);continue}z=19;p={z,set:setOf(g.m,m[2]-1),m:[],to:m[2]%2?1:2};seq=g.m.slice(m[2]-1,+m[3]);s.n0=m[2]-1;s.note={};continue}
    if(m=/^@(\d+) (.+)$/.exec(l)){if(!s.note||m[1]<=s.n0||m[1]>s.n0+seq.length)say('해설 자리 '+l);else s.note[m[1]]=m[2];continue}
    if(m=/^명수 (\w+) (\d+) \| (.+?) \| (.+)$/.exec(l)){const g=GM[m[1]];z=19;p={z,set:setOf(g.m,m[2]-1),m:[],to:m[2]%2?1:2};ans.push(g.m[m[2]-1]);s.k='f';s.n0=m[2]-1;s.q=m[3];s.e=m[4];continue}
    if(l=='바꿈'){s.swap=1;continue}
    s.t.push(l)}
  if(p){s.z=z;s.to=p.to;s.b=(()=>{const o=Array(z*z).fill(0);p.set.forEach(([i,c])=>{if(o[i])say('겹친 돌 '+co(i,z));o[i]=c});return o.join('').replace(/0+$/,'')})();
    const g=board(p);for(let i=0;i<z*z;i++)if(g.b[i]&&!g.grp(i).L.length){say('활로 없는 돌 '+co(i,z),p);break}
    if(seq.length){for(let i=0;i<seq.length;i++)if(seq[i]==null){say('빠진 번호 '+(i+1),p);return}s.p=seq;if(z==19&&s.n0==null&&process.argv.includes('-l')&&seq.length<40){let pv=null;for(let i=0;i<=seq.length;i++){const r=E.think({z,rule:0,komi:6.5,first:p.to,set:p.set,m:seq.slice(0,i).map((x,j)=>[x,j%2?3-p.to:p.to])},{visits:150,top:1});if(pv!=null){const c=(i-1)%2?3-p.to:p.to,d=(pv-r.s)*(c==1?1:-1);if(d>2)console.log('  손해',L.id,co(seq[i-1],z),d.toFixed(1))}pv=r.s}}let c=p.to;for(const m of seq){if(!g.put(m,c)){say('둘 수 없는 수순 '+co(m,z),p);break}c=3-c}}
    if(Object.keys(mk).length)s.mk=mk;{const tx=[...s.t,s.q||'',s.e||''].join(' '),un=[...new Set(Object.values(mk))].filter(k=>k!='○'&&!new RegExp('(^|[^A-Za-z])'+k+'([^A-Za-z]|$)').test(tx));if(un.length)console.log('  설명 없는 글자',L.id,un.join(),s.t[0]?.slice(0,30))}if(note.length)s.tri=note;const legal=(i,c)=>!!board(p).put(i,c);
    if(s.k=='f'){const all=[...Array(z*z).keys()].filter(i=>!g.b[i]&&!(seq.length)),o=3-p.to,q=board(p);let a=ans;const cap=i=>{const r=board(p).put(i,p.to);return r?r.length:0};
      if(s.chk=='활로')a=q.grp(T).L;else if(s.chk=='따냄')a=all.filter(i=>cap(i)>0);else if(s.chk=='금지')a=all.filter(i=>!legal(i,p.to));
      else if(s.chk=='단수')a=all.filter(i=>{const r=board(p);if(!r.put(i,p.to))return false;return r.b[T]&&r.grp(T).L.length==1});
      else if(s.chk=='살림')a=E.solve(p,T,{kind:1,lim:2,budget:2e5}).mv.filter(y=>y.r===0).map(y=>y.m);
      else if(s.chk=='양단수')a=all.filter(i=>{const r=board(p);if(!r.put(i,p.to)||r.grp(i).L.length<2)return false;const st=new Set;r.nb(i).forEach(n=>{if(r.b[n]==o){const h=r.grp(n);if(h.L.length==1)st.add(Math.min(...h.g))}});return st.size>1});
      if(!a.length)say('답 없음 '+s.q,p);if(a.length>4)say('답이 많음 '+a.length,p);s.a=a;for(const i of a)if(s.chk!='금지'&&s.chk!='활로'&&!legal(i,p.to))say('둘 수 없는 답',p);if(T!=null)s.T=T;if(V)console.log(L.id,s.chk||'직접',s.q,a.map(i=>co(i,z)).join())}
    if(s.k=='s'){s.T=T;const def=g.b[T],o={kind:s.kind,lim:s.lim,def,max:14,budget:2e5},r=E.solve(p,T,o),want=s.live?0:1;
      if(!r){say('범위가 넓음 '+E.region(p,T).empty,p)}else{const w=r.mv.filter(y=>y.r===want).map(y=>y.m);if(r.pass===want)say('손 빼도 되는 문제',p);if(!s.kind&&r.mv.some(y=>y.r==='?'))say('못 푼 수가 있음',p);const pv=E.line(p,T,o,29);if(!w.length)say('풀이 없음 '+JSON.stringify(r.mv.map(y=>co(y.m,z)+y.r)),p);if(w.length>3)say('답이 많음 '+w.map(i=>co(i,z)),p);s.a=w;s.pv=pv;s.max=14;if(V)console.log(L.id,'풀기',s.q,'답',w.map(i=>co(i,z)).join(),'수순',pv?.map(i=>co(i,z)).join(' '))}}
  }else if(s.k&&s.k!='c')say('판이 없음 '+s.q);
  if(s.chk=='금지')s.ng=1;delete s.chk;if(!s.t.length)delete s.t;L.s.push(s)}
(async()=>{E=await wake();for(const l of src){let m;if(m=/^# (\d+부)\+$/.exec(l)){flush();L=null;cur=parts.find(p=>p.t.startsWith(m[1]+' '))}else if(m=/^# (.+?) \| (.+)$/.exec(l)){flush();parts.push(cur={t:m[1],d:m[2],L:[]});L=null}else if(m=/^## (\w+) (.+)$/.exec(l)){flush();L={id:m[1],t:m[2],s:[]};cur.L.push(L)}else if(!l.trim())flush();else buf.push(l.trim())}flush();
  const n=parts.flatMap(p=>p.L),P=PR,J=[...rj('joseki.json',[]),...rj('tree.json',[])],W=fs.readFileSync(__dirname+'/terms.txt','utf8').trim().split('\n').map(l=>l.split('|')).sort((a,b)=>a[0].localeCompare(b[0],'ko'));{const id=n.map(l=>l.id);if(new Set(id).size<id.length)console.log('✗ 겹친 이름',id.filter((x,i)=>id.indexOf(x)!=i))}
  fs.writeFileSync(__dirname+'/course.json',JSON.stringify({parts,P,J,W}));console.log('강의',n.length,'단계',n.reduce((a,l)=>a+l.s.length,0),'따라 하기',n.reduce((a,l)=>a+l.s.filter(s=>s.k).length,0),'문제',Object.values(P).reduce((a,x)=>a+x.length,0),'정석',J.length,'용어',W.length,'잘못',bad);process.exit(bad?1:0)})();
