// 화면 글에서 옮겨야 할 말을 모두 뽑는다: TR('…'), TR`…`, K('…'), page.html의 글. node tools/uikeys.js 는 빠진 말과 쓰이지 않는 말을 보여 준다
const fs=require('fs'),D=__dirname+'/../web/',H=/[가-힣]/;
function keys(){const o=new Set,add=k=>{k=k.replace(/\s+/g,' ').trim();if(H.test(k))o.add(k)};
  for(const f of['app','learn','coach','sgf','together','pwa','rules','lang']){const s=fs.readFileSync(D+f+'.js','utf8');for(const m of s.matchAll(/\b(?:TR|K)\((['"])((?:\\.|(?!\1).)*)\1\)/g))add(m[2].replace(/\\(.)/g,'$1'));
    for(const m of s.matchAll(/\bTR`/g)){let i=m.index+3,k='',n=0;for(;s[i]!='`';){if(s[i]=='$'&&s[i+1]=='{'){k+=`{${n++}}`;i+=2;for(let d=1,q=0;d;i++){if(s[i]=='`'){q^=1}if(s[i]=='{')d++;if(s[i]=='}')d--}}else k+=s[i++]}add(k)}}
  // 수 이름, 두지 못하는 까닭, 단계 이름처럼 안에서도 쓰는 말
  const r=fs.readFileSync(D+'rules.js','utf8'),nm=r.slice(r.indexOf('function nameOf'),r.indexOf('// ── 두는 까닭')),af=r.slice(r.indexOf('function after'),r.indexOf('// 끝난 판 세기'));for(const x of[nm,af])for(const m of x.matchAll(/'([^']*[가-힣][^']*)'/g))add(m[1]);
  for(const x of['흑','백','큰 실수','실수','아쉬움','나','상대','컴퓨터','내 대국','붙여넣은 기보'])add(x);for(const m of fs.readFileSync(D+'brain.js','utf8').matchAll(/n:'([^']+)'/g))add(m[1]);
  let p=fs.readFileSync(D+'page.html','utf8').split('<body>')[1].replace(/<style>[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->/g,'');for(const m of p.matchAll(/<(\w+)[^>]*\bdata-h\b[^>]*>([\s\S]*?)<\/\1>/g))add(m[2]);p=p.replace(/<(\w+)[^>]*\bdata-h\b[^>]*>[\s\S]*?<\/\1>/g,'');for(const m of p.matchAll(/(?:aria-label|title|placeholder)="([^"]*)"/g))add(m[1]);for(const t of p.replace(/<[^>]*>/g,'\n').split('\n'))add(t);return[...o]}
module.exports={keys};
if(require.main===module){const K=keys();console.log(K.length);if(process.argv[2]=='all'){console.log(K.join('\n'));process.exit()}
  for(const l of['en','ja','zh']){const d=new Function('return '+fs.readFileSync(D+`lang/${l}.js`,'utf8'))();console.log(l,'빠짐',K.filter(k=>!(k in d)),'안 쓰임',Object.keys(d).filter(k=>!K.includes(k)))}}
