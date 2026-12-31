// 19줄 다음 한 수: 프로 대국의 장면 가운데, 프로가 둔 수와 엔진의 답이 같고 다른 자리보다 뚜렷이 나은 것. node tools/mine19.js <초> <씨앗> <나올 파일> <기보 묶음…>
const{wake,board}=require('./lib.js'),fs=require('fs');const[,,SEC,SEED,OUTF,...SRC]=process.argv;let sd=+SEED*104729;const rnd=()=>{sd=(sd*1103515245+12345)&0x7fffffff;return sd/0x7fffffff};
const all=SRC.flatMap(f=>fs.readFileSync(f,'utf8').split('\n')).filter(l=>l.length>900);
(async()=>{const E=await wake(),end=Date.now()+SEC*1e3,P={next19:[]};let n=0;while(Date.now()<end){const l=all[rnd()*all.length|0],m=[...l.matchAll(/;[BW]\[([a-s]{2})\]/g)].map(x=>(x[1].charCodeAt(1)-97)*19+x[1].charCodeAt(0)-97);if(/HA\[|AB\[/.test(l)||m.length<150)continue;
  for(let k=0;k<3;k++){n++;const at=16+(rnd()*110|0),bd=board({z:19,set:[],m:m.slice(0,at).map((x,i)=>[x,1+i%2])});if(!bd.ok)break;if(bd.ko>=0)continue;const to=1+at%2,b=bd.b,p={z:19,rule:0,komi:6.5,first:1,set:b.map((c,i)=>[i,c]).filter(x=>x[1]),m:[],to},a=m[at],r=E.think(p,{visits:16,top:2});if(r.top[0].m!=a||r.pol[a]>.8||r.w<.08||r.w>.92)continue;
    // 바로 앞 수에 대한 뻔한 응수는 뺀다
    const pr=m[at-1],near=Math.max(Math.abs(pr%19-a%19),Math.abs((pr/19|0)-(a/19|0)))<=2;if(near&&rnd()<.7)continue;
    const q=E.think(p,{visits:220,top:5,seed:5}),sg=to==1?1:-1,t=q.top[0],alt=q.top.slice(1).filter(y=>y.n>4);if(t.m!=a||t.n<130||!alt.length)continue;const gap=Math.min(...alt.map(y=>(t.s-y.s)*sg));if(gap<2.5||gap>25)continue;const q2=E.think(p,{visits:260,top:1,seed:77});if(q2.top[0].m!=a)continue;
    P.next19.push({z:19,b:b.join(''),t:to,a:[a],pv:t.pv.slice(0,8),gap:+gap.toFixed(1),n:1,alt:alt.slice(0,3).map(y=>[y.m,+((t.s-y.s)*sg).toFixed(1)])});fs.writeFileSync(OUTF,JSON.stringify(P));break}
  }console.log('본 장면',n,'문제',P.next19.length)})();
