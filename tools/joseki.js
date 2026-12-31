// 정석과 포석 수순을 엔진으로 확인하고, 이어지는 수순과 형세를 붙인다. node tools/joseki.js -> course/joseki.json
const{wake,board}=require('./lib.js'),fs=require('fs');const C='ABCDEFGHJKLMNOPQRST',at=s=>(19-+s.slice(1))*19+C.indexOf(s[0]),co=i=>C[i%19]+(19-(i/19|0));
const D=[ // 종류, 이름, 먼저 놓인 흑, 백, 먼저 두는 쪽, 수순, 설명
['화점','날일자 받음','Q16 D4','D16 Q4',2,'R14 O17 S16 R17 R11','가장 기본이 되는 정석입니다. 흑은 귀를, 백은 오른쪽 변을 차지합니다.'],
['화점','한 칸 받음','Q16 D4','D16 Q4',2,'R14 O16 S16 R17 R11','받는 돌이 한 줄 높습니다. 중앙으로 힘이 뻗는 대신 아래가 조금 비어 있습니다.'],
['화점','붙여 뻗기','Q16 D4','D16 Q4',2,'R14 R15 S15 S16 S14 Q14','흑이 아래로 붙여 귀를 굳히고 백은 변에서 튼튼해집니다.'],
['화점','한 칸 협공','Q16 Q4','D16 D4',2,'R14 R12 R17 R16 Q17 P16 O17','흑이 협공하자 백은 달아나지 않고 삼삼으로 들어갑니다.'],
['화점','양걸침','Q16 D4','D16 Q4 R14',2,'O17','흑이 다른 곳에 두는 사이 백이 양쪽에서 걸친 모양입니다. 흑은 한쪽에 붙여 힘을 얻습니다.'],
['소목','날일자 걸침, 마늘모','R16 D4','D16 Q4',2,'P17 Q15 K17','옛날부터 쓰인 튼튼한 정석입니다. 흑은 중앙으로 머리를 내밉니다.'],
['소목','날일자 걸침, 변으로 받기','R16 D4','D16 Q4',2,'P17 R14 K17','흑이 오른쪽 변을 넓히고 백은 위쪽에 자리를 잡습니다.'],
['소목','높은 걸침, 아래 붙임','R16 D4','D16 Q4',2,'P16 P17 O17 Q17 O16 R14 K16','흑은 귀의 집, 백은 위쪽 모양입니다. 가장 알기 쉬운 소목 정석입니다.'],
['소목','높은 걸침, 바깥 붙임','R16 D4','D16 Q4',2,'P16 Q15','흑이 비스듬히 받아 오른쪽 변을 중시합니다.'],
['소목','날일자 걸침, 한 칸 협공','R16 Q4','D16 D4',2,'P17 N17','흑이 위쪽을 중시해 바로 협공합니다.'],
['굳힘','날일자 굳힘','R16 Q4','D16 D4',1,'P17','귀의 집을 단단히 지키는 굳힘입니다.'],
['굳힘','한 칸 굳힘','R16 Q4','D16 D4',1,'P16','중앙으로 힘이 뻗는 굳힘입니다.'],
['포석','삼연성','','',1,'Q16 D4 Q4 D16 Q10','오른쪽에 큰 모양을 펼칩니다. 집보다 공격과 세력을 중시합니다.'],
['포석','중국식','','',1,'Q16 D4 R4 D16 R9','소목과 변의 돌이 어울려, 상대가 들어오면 공격하기 좋습니다.'],
['포석','소목과 굳힘','','',1,'R16 D4 Q3 D16 P17','집을 확실하게 챙기는 단단한 포석입니다.'],
['포석','마주 보는 화점','','',1,'Q16 D4 D16 Q4','대각선으로 귀를 나눠 가지면 싸움이 많은 바둑이 됩니다.']];
(async()=>{const E=await wake(),out=[];for(const[k,n,b,w,first,seq,d]of D){const set=[...b.split(' ').filter(Boolean).map(s=>[at(s),1]),...w.split(' ').filter(Boolean).map(s=>[at(s),2])],P=(m)=>({z:19,rule:0,komi:6.5,first,set,m:m.map((x,i)=>[x,i%2?3-first:first])});
  const base=seq.split(' ').map(at);if(!board(P(base)).ok)throw n;let prev=null,worst=0,W='';for(let i=0;i<=base.length;i++){const r=E.think(P(base.slice(0,i)),{visits:160,top:1});if(prev!=null){const loss=(prev-r.s)*((i-1)%2==0?(first==1?1:-1):(first==1?-1:1));if(loss>worst){worst=loss;W=co(base[i-1])}}prev=r.s}
  let m=[...base];while(m.length<base.length+(k=='굳힘'?0:6)){const r=E.think(P(m),{visits:160,top:1});m.push(r.top[0].m)}
  console.log(k,n,'가장 큰 손해',worst.toFixed(1),W,'흑 집차',prev.toFixed(1),'다음',m.slice(base.length).map(co).join(' '));out.push({k,n,d,b:set.filter(x=>x[1]==1).map(x=>x[0]),w:set.filter(x=>x[1]==2).map(x=>x[0]),f:first,m:base,x:m.slice(base.length),s:+prev.toFixed(1)})}
fs.writeFileSync(__dirname+'/../course/joseki.json',JSON.stringify(out))})();
