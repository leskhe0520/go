// 풀이 문제를 화면과 같은 차례로 끝까지 두어 본다: 답을 두고, 상대의 응수를 받고, 끝날 때까지. 막히는 문제의 이름을 적는다
const{wake}=require('./lib.js');
const trial=(E,x,k)=>{const kd=!/live|kill|under/.test(k),def=+x.b[x.T],o={kind:kd?1:0,lim:x.lim||3,def,max:14,budget:6e5},p={z:x.z,rule:0,komi:6.5,first:x.t,set:[...x.b].map((c,i)=>[i,+c]).filter(y=>y[1]),m:[],to:x.t},want=x.t==def?0:1;let q=p;
  for(let i=0;i<20;i++){const s=i?E.solve(q,x.T,o):{mv:[{m:x.a[0],r:want}]};if(!s)return'범위';const g=s.mv.filter(y=>y.r===want)[0];if(!g)return'답 없음';q={...q,m:[...q.m,[g.m,q.to]],to:3-q.to};const{board}=require('./lib.js');if(want&&!board(q).b[x.T])return'';const r=E.answer(q,x.T,o);if(!r||r.v=='?')return'판정 못 함';if(r.v!==want)return'뒤집힘 '+r.v;if(r.done)return'';q={...q,m:[...q.m,[r.m,q.to]],to:3-q.to};if(!want&&!board(q).b[x.T])return'잡힘'}return'끝없음'};
module.exports={trial};
if(require.main===module)(async()=>{const E=await wake(),P=require('../course/problems.json');let bad=0;for(const k in P)if(!/cap|count|next|end/.test(k)){const c={};P[k].forEach((x,i)=>{const r=trial(E,x,k);if(r){bad++;(c[r]??=[]).push(i)}});console.log(k,P[k].length,JSON.stringify(c))}console.log('막힌 문제',bad)})();
