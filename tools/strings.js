// 강의에서 옮길 글을 차례대로 뽑아, 번역(course/lang/*.json: 한국어 -> 옮긴 말)에 빠졌거나 남는 것이 있는지 본다. node tools/strings.js
const fs=require('fs'),D=__dirname+'/../';
const src=fs.readFileSync(D+'web/lang.js','utf8'),strings=new Function(src.slice(src.indexOf('function courseText'),src.indexOf('const CTM'))+';return courseText')();
module.exports={strings};
if(require.main===module){const o=strings(JSON.parse(fs.readFileSync(D+'course/course.json'))),S=new Set(o);let bad=0;for(const l of['en','ja','zh']){const d=JSON.parse(fs.readFileSync(D+`course/lang/${l}.json`)),a=o.filter(k=>!d[k]),b=Object.keys(d).filter(k=>!S.has(k)),h=Object.values(d).filter(x=>/[가-힣]/.test(x));bad+=a.length+h.length;console.log(l,o.length,'빠짐',a,'남음',b,'한글',h)}process.exit(bad?1:0)}
