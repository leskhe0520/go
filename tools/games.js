// 명국 기보를 course/games.json으로 묶는다. 수와 대국 정보만 담고 다른 사람의 해설은 넣지 않는다
// node tools/games.js <프로 기보 폴더> <본선 .mv 폴더> <master 폴더>
const fs=require('fs'),{board}=require('./lib.js');const[,,PRO,MV,MA]=process.argv,txt=['pro1940-1999.txt','pro2000+.txt'].map(f=>fs.readFileSync(PRO+'/'+f,'utf8').split('\n')).flat();
const main=s=>[...s.matchAll(/;[BW]\[([a-s]{0,2})\]/g)].map(m=>m[1]).join(''),pro=g=>{const l=txt.find(x=>x.includes('GN['+g+']'));if(!l)throw Error(g);return main(l)},mv=f=>fs.readFileSync(MV+'/'+f+'.mv','utf8').trim(),ma=n=>main(fs.readFileSync(MA+'/'+fs.readdirSync(MA).find(f=>f.startsWith(n)),'utf8'));
const G={jowa:[mv('1835-blood-vomiting-game'),0],mimi:[mv('1846-ear-reddening-game'),0],shusai:[mv('1933-game-of-the-century'),0],meijin:[mv('1938-shusai-retirement-game'),0],hiro:[mv('1945-atomic-bomb-game'),0],
 take:[pro('1988-09-03b'),5.5],ing:[pro('1989-09-05a'),8],choego:[pro('1990-02-02a'),5.5],ladder:[pro('2003-04-23a'),6.5],sanghai:[pro('2005-02-26a'),6.5],ag1:[mv('2016-alphago-lee-sedol-game-1'),7.5],ag2:[mv('2016-alphago-lee-sedol-game-2'),7.5],ag4:[mv('2016-alphago-lee-sedol-game-4'),7.5],master:[ma('50'),6.5],kj1:[mv('2017-alphago-ke-jie-game-1'),7.5]},O={};
for(const k in G){const[s,komi]=G[k],m=s.match(/../g).map(q=>(q.charCodeAt(1)-97)*19+q.charCodeAt(0)-97);const b=board({z:19,set:[],m:m.map((x,i)=>[x,1+i%2])});if(!b.ok)console.log('✗ 둘 수 없는 수',k);O[k]={m,k:komi};console.log(k,m.length)}
fs.writeFileSync(__dirname+'/../course/games.json',JSON.stringify(O));
