// 엔진끼리 둔 판에서 문제를 뽑는다. node tools/mine.js <초> <씨앗> <나올 파일>
const{wake,board,canon,PASS}=require('./lib.js'),fs=require('fs');const[,,SEC=600,SEED=1,OUTF='/tmp/w/m1.json']=process.argv;
let sd=+SEED*7919;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
(async()=>{const E=await wake(),end=Date.now()+SEC*1e3,P={cap:[],save:[],ladder:[],net:[],sac:[],race:[],live:[],kill:[],end:[],count:[],next:[]},seen=new Set;let games=0,last=Date.now();
  const add=(k,p,x)=>{const{b}=board(p),c=canon(p,k);if(seen.has(c))return false;seen.add(c);P[k].push({z:p.z,b:b.join(''),t:p.to,...x});return true};
  const flatten=p=>{const{b,ko}=board(p);if(ko>=0)return null;return{z:p.z,rule:0,komi:p.komi,first:1,set:b.map((c,i)=>[i,c]).filter(x=>x[1]),m:[],to:p.to}};
  while(Date.now()<end){games++;const z=rnd()<.75?9:13,p={z,rule:0,komi:6.5,first:1,set:[],m:[],to:1},per={};const T=.7+rnd()*.7;let ps=0;
    while(p.m.length<z*z*1.15&&ps<2){const r=E.think(p,{visits:1,top:1}),pol=r.pol.map((q,i)=>q>.004?Math.pow(q,1/T):0),tot=pol.reduce((a,b)=>a+b,0);let x=rnd()*tot,m=0;for(;m<pol.length-1&&(x-=pol[m])>0;m++);if(m==z*z)m=PASS;
      if(m!=PASS){const t=board({...p,m:[...p.m]});if(!t.put(m,p.to))m=PASS}ps=m==PASS?ps+1:0;p.m.push([m,p.to]);p.to=3-p.to;const n=p.m.length;if(n<14||n%3||per.n>9)continue;
      const f=flatten(p);if(!f)continue;const{b,grp}=board(f),done=new Set,near=p.m.at(-1)[0];
      for(let i=0;i<b.length;i++){if(!b[i]||done.has(i))continue;const g=grp(i);g.g.forEach(q=>done.add(q));const L=g.L.length,sz=g.g.length,atk=b[i]!=f.to,def=b[i];
        const lim=(k,n)=>(per[k]=(per[k]||0)+1)<=n;
        // 한 수로 따내기, 단수에서 살리기
        if(atk&&L==1&&P.cap.length<60&&sz>=2){const all=[];const d2=new Set;b.forEach((c,j)=>{if(c&&c!=f.to&&!d2.has(j)){const h=grp(j);h.g.forEach(q=>d2.add(q));if(h.L.length==1)all.push(h.L[0])}});if(new Set(all).size==1&&lim('cap',1))add('cap',f,{T:i,a:[g.L[0]],n:1})}
        if(!atk&&L==1&&sz>=2&&P.save.length<0+(process.env.ALL?60:0)){const s=E.solve(f,i,{kind:1,lim:3,budget:6e3});if(s&&s.pass===1){const a=s.mv.filter(y=>y.r===0).map(y=>y.m);if(a.length==1&&s.mv.length>=3&&s.mv.every(y=>y.r!=='?')&&lim('save',1))add('save',f,{T:i,a,lim:3,n:1})}}
        // 잡기: 축, 장문, 희생
        if(atk&&(L==2||L==3)&&sz>=2){const LM=L,s=E.solve(f,i,{kind:1,lim:LM,budget:6e3});if(s&&s.pass===0){const w=s.mv.filter(y=>y.r===1).map(y=>y.m);if(w.length==1&&s.mv.length>=4&&s.mv.every(y=>y.r!=='?')){const o={kind:1,lim:LM,def,budget:4e4},pv=E.line(f,i,o,25);if(pv&&pv.length>=3){
              const t=board(f);t.put(w[0],f.to);const mg=t.grp(w[0]),isLib=g.L.includes(w[0]);let k;
              if(mg.L.length<=1&&mg.g.length<=3&&!(t.b[i]==0))k='sac';else if(!isLib)k='net';else if(LM==2&&pv.length>=7)k='ladder';else k=L==3?'race':null;
              if(k&&P[k].length<160&&lim(k,2))add(k,f,{T:i,a:w,lim:LM,n:pv.length,pv})}}}}
        // 사활
        if(sz>=3||L>=2){const R=E.region(f,i);if(R.empty>=3&&R.empty<=9){const own=R.pts.filter(q=>b[q]==def).length;if(own>=4&&!R.pts.some(q=>b[q]==def&&grp(q).g.length>sz)){const s=E.solve(f,i,{budget:6e3,max:9});if(s&&s.mv.length&&s.mv.every(y=>y.r!=='?')){const want=atk?1:0,k=atk?'kill':'live';if(s.pass===1-want){const w=s.mv.filter(y=>y.r===want).map(y=>y.m),ko=s.mv.some(y=>y.r==='ko');if(w.length==1&&!ko&&s.mv.length>=3){const pv=E.line(f,i,{def,budget:6e3,max:9},15);if(pv&&P[k].length<220&&lim(k,2))add(k,f,{T:i,a:w,n:pv.length,pv})}}}}}}
      }}
    // 셈 연습
    if(z==9&&ps>=2){const c=E.count(p),f=flatten(p);if(f&&c.own.every(v=>Math.abs(v)>.8||Math.abs(v)<.12)&&c.dead.length<=3&&P.count.length<60){const{b}=board(f);const k=[0,...'12'].map((_,i)=>i);let ok=1;b.forEach((v,i)=>{if(!v&&Math.abs(c.own[i])<.5)ok=0});const cp=board(p);let cb=0,cw=0;{const t=board({...p,m:[]});for(const[m,cc]of p.m){const x=t.put(m,cc);if(x&&x.length)cc==1?cb+=x.length:cw+=x.length}}if(ok)add('count',f,{cap:[cb,cw],dead:c.dead,s:c.s})}}
    if(Date.now()-last>3e4){last=Date.now();fs.writeFileSync(OUTF,JSON.stringify(P));console.log(games,Object.entries(P).map(([k,v])=>k+':'+v.length).join(' '))}}
  fs.writeFileSync(OUTF,JSON.stringify(P));console.log('끝',games,Object.entries(P).map(([k,v])=>k+':'+v.length).join(' '))})();
