// ───────── 여러 나라 말 ─────────
// 한국어 글이 곧 열쇠다. TR('…')이나 TR`…${x}…`로 부르면 고른 말의 사전(web/lang/*.js)에서 찾고, 없으면 한국어를 그대로 쓴다.
// 사전의 값은 글({0}, {1} 자리에 값이 들어간다)이거나 함수다. '글#까닭'은 같은 한국어를 다른 말로 옮길 때 쓴다
const DICT={/*DICTS*/};
const LANGS=[['ko','한국어','ko','ko-KR'],['en','English','en','en-US'],['ja','日本語','ja','ja-JP'],['zh','简体中文','zh-Hans','zh-CN']];
// 따로 고른 적이 없으면 기기의 말을 따른다. 모르는 말이면 영어
const sysLang=()=>{for(const x of navigator.languages?.length?navigator.languages:[navigator.language||'en']){const l=x.slice(0,2).toLowerCase();if(LANGS.some(y=>y[0]==l))return l}return'en'};
let LANG=LANGS.some(x=>x[0]==store.get('lang',''))?store.get('lang',''):sysLang(),SP,DOT,COL,SEP;
const langVars=()=>{const c=LANG=='ja'||LANG=='zh';SP=c?'':' ';DOT=c?'。':'.';COL=c?'：':': ';SEP=c?'　':'  '};langVars();
function TR(s,...v){const plain=typeof s=='string';let k=plain?s:s.reduce((a,x,i)=>a+`{${i-1}}`+x);const a=/^\s*/.exec(k)[0],b=k.trim()?/\s*$/.exec(k)[0]:'';k=k.trim();if(!k)return a;let t=LANG=='ko'?k.replace(/#.*$/,''):DICT[LANG][k.replace(/\s+/g,' ')]??k;
  t=typeof t=='function'?t(...v):t.replace(/\{(\d)\}/g,(m,i)=>v[i]??m);return a+t+b}
const K=x=>x;
// 일본어와 중국어는 마침표 뒤를 띄우지 않는다
const tidy=t=>LANG=='ja'||LANG=='zh'?String(t).replace(/([。！？…」”）])\s+/g,'$1').replace(/\s+(?=[（「“])/g,''):String(t);
const sent=(l,n=2)=>l.filter(Boolean).slice(0,n).map(x=>' '+x+DOT).join('');
const paren=n=>!n?'':LANG=='ko'||LANG=='en'?` (${TR(n)})`:`（${TR(n)}）`;
// 둔 수를 적는 법: 흑 G3 젖힘 / Black G3 (hane) / 黒G3（ハネ） / 黑G3（扳）
function mv(p,n,c){if(p==PASS)return c?TR(c==1?'흑 통과':'백 통과'):TR('통과');const x=coOf(p,G.z);if(LANG=='ko')return[c?CN[c]:'',x,n].filter(Boolean).join(' ');return(c?LANG=='en'?TR(CN[c])+' ':TR(CN[c])[0]:'')+x+paren(n)}
// 저장해 둔 결과와 이름은 한국어로 적혀 있으므로 보여 줄 때 옮긴다
function resT(r){const m=/^(흑|백) (?:(불계승|시간승|승)|([\d.]+)집 승)$/.exec(r||'');if(!m)return TR(r||'');const c=TR(m[1]);return m[3]?TR`${c} ${m[3]}집 승`:m[2]=='불계승'?TR`${c} 불계승`:m[2]=='시간승'?TR`${c} 시간승`:TR`${c} 승`}
function person(s){const m=/^컴퓨터 (\d+)단계$/.exec(s||'');return m?TR`컴퓨터 ${m[1]}단계`:TR(s||'')}
const spread=n=>LANG=='ko'?`${n}${/뜀$|벌림$/.test(n)?'으로':'로'} 모양을 넓힙니다`:DICT[LANG]['@spread'](TR(n)),tellName=n=>LANG=='ko'?`${n}${/단수|마늘모/.test(n)?'가':'이'} 되는 자리입니다.`:DICT[LANG]['@tell'](n);
function cntT(t){const n=(t.match(/[\d.]*\d/g)||[]).map(Number);if(n.length<6)return t;return TR`흑은 집 ${n[0]}에 따낸 돌 ${J(n[1],'을','를')} 더해 ${n[2]}집, 백은 집 ${n[3]}에 따낸 돌 ${J(n[4],'과','와')} 덤을 더해 ${n[5]}집입니다.`+(n[6]?TR` 죽은 돌 ${n[6]}점은 들어내고 셉니다.`:'')}
// 강의 글은 차례대로 뽑은 목록과 나란히 적힌 번역에서 찾는다. tools/strings.js도 이 함수를 쓴다
function courseText(C){const o=[],seen=new Set,add=x=>{if(typeof x=='string'&&/[가-힣]/.test(x)&&!seen.has(x)){seen.add(x);o.push(x)}};
  for(const p of C.parts){add(p.t);add(p.d);for(const l of p.L){add(l.t);for(const s of l.s){(s.t||[]).forEach(add);add(s.q);(s.o||[]).forEach(add);add(s.e);for(const k in s.note||{})add(s.note[k])}}}
  for(const j of C.J){add(j.k);add(j.n);add(j.d)}for(const[a,b]of C.W){add(a);add(b)}return o}
const CTM={};function CT(t){if(LANG=='ko'||!t)return t;const m=CTM[LANG]??=(()=>{const a=JSON.parse($('tr-'+LANG).textContent);return new Map(courseText(CO).map((k,i)=>[k,a[i]]))})();return m.get(t)??t}
