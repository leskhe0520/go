// 끝내기와 다음 한 수: 엔진이 깊이 읽어 한 자리만 뚜렷이 좋은 장면을 고른다. node tools/mine2.js <초> <씨앗> <나올 파일>
const{wake,board,canon,PASS}=require('./lib.js'),fs=require('fs');const[,,SEC,SEED,OUTF]=process.argv;let sd=+SEED*104729;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
(async()=>{const E=await wake(),end=Date.now()+SEC*1e3,P={end:[],next:[]},seen=new Set;let g=0;
  while(Date.now()<end){g++;const z=9,p={z,rule:0,komi:6.5,first:1,set:[],m:[],to:1};let ps=0,got=0;
    while(p.m.length<90&&ps<2){const n=p.m.length,r=E.think(p,{visits:n<6?1:16,top:3}),pol=r.pol.map(q=>q>.01?Math.pow(q,.8):0),t=pol.reduce((a,b)=>a+b,0);let x=rnd()*t,m=0;if(n<6||rnd()<.3){for(;m<pol.length-1&&(x-=pol[m])>0;m++);if(m==81)m=PASS}else m=r.top[0].m;if(m!=PASS&&!board(p).put(m,p.to))m=PASS;
      if(n>=10&&n%4==0&&got<4&&r.top[0].m!=PASS&&(r.pol[r.top[0].m]<.85)){const{b,ko}=board(p);if(ko<0){const f={z,rule:0,komi:6.5,first:1,set:b.map((c,i)=>[i,c]).filter(x=>x[1]),m:[],to:p.to},q=E.think(f,{visits:350,top:4,seed:5}),sg=p.to==1?1:-1,a=q.top[0],alt=q.top.slice(1).filter(y=>y.n>6);
          const settled=q.own.filter(v=>Math.abs(v)>.75).length/81,k=settled>.72?'end':'next',c=canon(f,k);if(a.m!=PASS&&a.n>200&&alt.length&&!seen.has(c)){const gap=Math.min(...alt.map(y=>(a.s-y.s)*sg));
            if(gap>=(k=='end'?1.2:3)&&(k=='end'||(q.w>.03&&q.w<.97))){const q2=E.think(f,{visits:500,top:1,seed:99});if(q2.top[0].m==a.m){seen.add(c);got++;P[k].push({z,b:b.join(''),t:p.to,a:[a.m],pv:a.pv.slice(0,8),gap:+gap.toFixed(1),n:1,alt:alt.slice(0,3).map(y=>[y.m,+((a.s-y.s)*sg).toFixed(1)])})}}}}}
      ps=m==PASS?ps+1:0;p.m.push([m,p.to]);p.to=3-p.to}
    fs.writeFileSync(OUTF,JSON.stringify(P));if(g%5==0)console.log(g,P.end.length,P.next.length)}})();
