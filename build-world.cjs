// One-time data preparation from the MLB-owned public Stats API response.
const fs=require('node:fs');
const raw=JSON.parse(fs.readFileSync('mlb-team-research.json','utf8').replace(/^\uFEFF/,''));
const korean={108:'로스앤젤레스 에인절스',109:'애리조나 다이아몬드백스',110:'볼티모어 오리올스',111:'보스턴 레드삭스',112:'시카고 컵스',113:'신시내티 레즈',114:'클리블랜드 가디언스',115:'콜로라도 로키스',116:'디트로이트 타이거스',117:'휴스턴 애스트로스',118:'캔자스시티 로열스',119:'로스앤젤레스 다저스',120:'워싱턴 내셔널스',121:'뉴욕 메츠',133:'애슬레틱스',134:'피츠버그 파이리츠',135:'샌디에이고 파드리스',136:'시애틀 매리너스',137:'샌프란시스코 자이언츠',138:'세인트루이스 카디널스',139:'탬파베이 레이스',140:'텍사스 레인저스',141:'토론토 블루제이스',142:'미네소타 트윈스',143:'필라델피아 필리스',144:'애틀랜타 브레이브스',145:'시카고 화이트삭스',146:'마이애미 말린스',147:'뉴욕 양키스',158:'밀워키 브루어스'};
const teams=raw.filter(t=>t.sport.id===1).map(t=>({id:String(t.id),name:korean[t.id]||t.name,native:t.name,affiliates:Object.fromEntries([['A',14],['AA',12],['AAA',11]].map(([level,id])=>{const a=raw.filter(a=>a.parentOrgId===t.id&&a.sport.id===id);if(a.length!==1)throw Error(t.name+' '+level+' affiliates: '+a.length);return [level,{id:String(a[0].id),name:a[0].name}]}))})).sort((a,b)=>a.name.localeCompare(b.name,'ko'));
if(teams.length!==30)throw Error('Expected 30 MLB organizations');
fs.writeFileSync('dist/mlb-clubs.js','// MLB Stats API · 2026 season · fetched 2026-10-29\nWorld.teams.MLB='+JSON.stringify(teams,null,2)+';\n');
console.log('Prepared 30 MLB clubs and 90 real MiLB affiliates.');
