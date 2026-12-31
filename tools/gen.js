// 지어 낸 사활 후보(tools/gen.c)의 수순 길이를 재고, 길고 깔끔한 것만 문제 꼴로 남긴다. node tools/gen.js <나올 파일> <후보…>
const{wake,board,canon}=require('./lib.js'),fs=require('fs');const[,,OUTF,...SRC]=process.argv;
(async()=>{const E=await wake(),P={live3:[],kill3:[]},seen=new Set,z=9;let n=0;
  for(const l of SRC.flatMap(f=>fs.readFileSync(f,'utf8').split('\n'))){if(!/^\d \d+ \d+ \d{81}$/.test(l))continue;n++;const[t,T,a,bs]=l.split(' ').map((x,i)=>i<3?+x:x),b=[...bs].map(Number),p={z,rule:0,komi:6.5,first:t,set:b.map((c,i)=>[i,c]).filter(x=>x[1]),m:[],to:t},o={def:1,max:14,budget:3e5,kind:0};
    const c=canon(p,t);if(seen.has(c))continue;seen.add(c);const pv=E.line(p,T,o,29);if(!pv||pv.length<5||pv[0]!=a)continue;
    // 여러 점을 따인 자리에 다시 두는 수순이면 후절수다
    const q=board(p);let cs=t,cap={},big={},ut=0;for(const m of pv){if(cs==t&&cap[m]==cs)ut=Math.max(ut,big[m]);const k=q.put(m,cs);if(k&&k.length>=2)k.forEach(x=>{cap[x]=3-cs;big[x]=k.length});cs=3-cs}
    P[t==1?'live3':'kill3'].push({z,b:bs,t,T,a:[a],n:pv.length,pv,ut})}
  const len={};for(const k in P)for(const x of P[k])len[k+x.n]=(len[k+x.n]||0)+1;fs.writeFileSync(OUTF,JSON.stringify(P));console.log('후보',n,'남은 것',P.live3.length,P.kill3.length,'후절수',[...P.live3,...P.kill3].filter(x=>x.ut).length,JSON.stringify(len))})();
