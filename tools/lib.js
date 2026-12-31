// 문제를 만들 때 함께 쓰는 것들
const{wake,parse}=require('../test/engine.js');const PASS=361;
function board(p){const z=p.z,N=z*z,nb=i=>[i%z?i-1:-1,i%z<z-1?i+1:-1,i-z,i+z<N?i+z:-1].filter(x=>x>=0);const b=new Array(N).fill(0);let ko=-1;for(const[i,c]of p.set||[])b[i]=c;
  const grp=i=>{const c=b[i],g=[i],L=new Set,s=new Set([i]);for(const q of g)for(const r of nb(q))if(!b[r])L.add(r);else if(b[r]==c&&!s.has(r)){s.add(r);g.push(r)}return{g,L:[...L]}};
  const put=(i,c)=>{if(i==PASS){ko=-1;return[]}if(b[i]||i==ko)return null;b[i]=c;let cap=[];for(const r of nb(i))if(b[r]==3-c){const x=grp(r);if(!x.L.length){cap.push(...x.g);x.g.forEach(q=>b[q]=0)}}const m=grp(i);if(!m.L.length){b[i]=0;return null}ko=cap.length==1&&m.g.length==1&&m.L.length==1?cap[0]:-1;return cap};
  let ok=true;for(const[i,c]of p.m||[])if(!put(i,c)){ok=false;break}return{b,grp,put,nb,ok,get ko(){return ko}}}
const show=(p,mark={})=>{const{b}=board(p),z=p.z;return Array.from({length:z},(_,y)=>b.slice(y*z,y*z+z).map((c,x)=>mark[y*z+x]||'.XO'[c]).join(' ')).join('\n')};
// 뒤집고 돌려서 가장 앞선 모양: 겹치는 문제를 거른다
const SYM=z=>Array.from({length:8},(_,s)=>i=>{let x=i%z,y=i/z|0;if(s&1)x=z-1-x;if(s&2)y=z-1-y;if(s&4)[x,y]=[y,x];return y*z+x});
const canon=(p,extra='')=>{const{b}=board(p);let best=null;for(const f of SYM(p.z)){const o=new Array(b.length);b.forEach((c,i)=>o[f(i)]=c);const s=o.join('');if(best==null||s<best)best=s}return best+extra};
module.exports={wake,parse,board,show,canon,SYM,PASS};
