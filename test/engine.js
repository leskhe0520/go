// 엔진 시험: 규칙, 축, 사활, 셈. node test/engine.js
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const load=()=>new Function('performance',fs.readFileSync(R+'/web/brain.js','utf8')+';return{wakeEngine,PASS}')(performance);
const parse=(rows,first=1,o={})=>{const z=o.z||rows.length,set=[];rows.forEach((r,y)=>[...r.replace(/\s/g,'')].forEach((c,x)=>{if(c=='X'||c=='O')set.push([y*z+x,c=='X'?1:2])}));return{z,rule:0,komi:6.5,first,set,m:[],...o}};
module.exports={load,parse,wake:()=>load().wakeEngine(fs.readFileSync(R+'/engine/engine.wasm'),fs.readFileSync(R+'/engine/net.bin'))};
if(require.main===module)(async()=>{const t0=performance.now(),E=await module.exports.wake();console.log('준비',(performance.now()-t0|0)+'ms');let bad=0;const ok=(n,c,x)=>{console.log(c?'  ok  ':'  실패',n,x??'');if(!c)bad++};
  for(const z of[9,13,19]){const p={z,rule:0,komi:6.5,first:1,m:[]},t=performance.now(),r=E.think(p,{visits:200});console.log(z+'줄',(200e3/(performance.now()-t)|0)+' 방문/초','승률',r.w.toFixed(3),'집',r.s.toFixed(2),r.top.slice(0,3).map(x=>[x.m%z,x.m/z|0,x.n]).join(' '))}
  const at=(x,y,z=9)=>y*z+x;
  // 직선 4궁은 산다, 직선 3궁은 급소에 먼저 두는 쪽이 이긴다
  let p=parse(['XXXXX....','OOOOOX...','....OX...','OOOOOX...','XXXXX....','.........','.........','.........','.........']);// 백 직3 아님: 4궁
  ok('직선 4궁은 산다',E.value(p,at(0,1))===0,E.value(p,at(0,1)));
  p=parse(['XXXXX....','OOOOX....','...OX....','OOOOX....','XXXXX....','.........','.........','.........','.........']);
  let s=E.solve(p,at(0,1));ok('직선 3궁 급소',s.mv.filter(m=>m.r===1).map(m=>m.m).join()==at(1,2),JSON.stringify(s));
  p.first=2;s=E.solve(p,at(0,1));ok('직선 3궁 살리기',s.mv.filter(m=>m.r===0).map(m=>m.m).join()==at(1,2),JSON.stringify(s));
  p=parse(['.........','.........','..XO.....','...X.....','.........','.........','.........','.........','.........'].map((r,i)=>i==2?'..XOX....':i==1?'.........':r));
  ok('활로 하나는 바로 잡는다',E.value(p,at(3,2),{kind:1})===1);
  // 축: 막힘 없는 판에서는 잡힌다
  p=parse(['.........','.........','...X.....','..XO.....','..X......','.........','.........','.........','.........']);
  s=E.solve(p,at(3,3),{kind:1,lim:2});ok('축',s.mv.some(m=>m.r===1),JSON.stringify(s.mv.filter(m=>m.r===1)));
  // 셈: 반으로 나눈 판
  p=parse(Array(9).fill('...XO....'),1,{m:[[361,1],[361,2]]});const c=E.count(p);ok('집 세기',c.s==27-36-6.5,c.s);
  p=parse(Array.from({length:9},(_,i)=>i==4?'O.XXOO.X.':'..XXOO...'),1,{m:[[361,1],[361,2]]});const d=E.count(p);ok('죽은 돌',d.s==(18+1)-(27+1)-6.5&&d.dead.length==2,d.s+' '+d.dead);
  p.rule=1;const d2=E.count(p);ok('중국식',d2.s==36-45-6.5,d2.s);
  process.exit(bad?1:0)})();
