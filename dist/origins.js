(function(root){
'use strict';
const G=root.Game,W=root.World;
const countries={
 KR:{name:'대한민국',league:'한국 고교야구',pro:'KBO',regions:['서울','부산','대구','인천','광주','대전','울산','세종','경기','강원','충북','충남','전북','전남','경북','경남','제주']},
 US:{name:'미국',league:'미국 고교야구',pro:'MLB · MiLB',regions:['미국 · 플로리다']},
 JP:{name:'일본',league:'일본 고교야구',pro:'NPB',regions:['일본 · 가나가와']},
 TW:{name:'대만',league:'대만 고교야구',pro:'CPBL',regions:['대만 · 신베이']},
 DO:{name:'도미니카공화국',league:'도미니카 육성리그',pro:'MLB · LIDOM',regions:['도미니카 · 보카치카']},
 AU:{name:'호주',league:'호주 유소년 야구',pro:'ABL',regions:['호주 · 뉴사우스웨일스']}
};
Object.assign(W.schools,{'미국 · 플로리다':['IMG 아카데미'],'일본 · 가나가와':['게이오기주쿠 고등학교'],'대만 · 신베이':['구바오 고급가사상업직업학교'],'도미니카 · 보카치카':['양키스 라틴 베이스볼 아카데미'],'호주 · 뉴사우스웨일스':['베이스볼 NSW 하이퍼포먼스 프로그램']});
W.sources.push(['IMG 아카데미 야구','https://www.imgacademy.com/boarding-school/campus-tour/img-academy-baseball-all-access'],['게이오기주쿠 고등학교 야구부','https://www.hs.keio.ac.jp/club/sports/049.html'],['구바오 학교 체육반','https://a01.kpvs.ntpc.edu.tw/p/412-1001-402.php'],['양키스 도미니카 아카데미','https://www.mlb.com/es/yankees/community/dominican-republic-baseball-academy'],['베이스볼 NSW 육성 프로그램','https://www.baseballnsw.com.au/player-development/high-performance-program/']);
function infer(s){return Object.keys(countries).find(k=>countries[k].regions.includes(s.region))||'KR';}
function setup(s,nationality='KR',startCountry=infer(s)){
 if(!countries[nationality]||!countries[startCountry]||!countries[startCountry].regions.includes(s.region))throw Error('국적과 시작 나라·학교를 확인해 주세요.');
 s.nationality=nationality;s.startCountry=startCountry;s.military={status:nationality==='KR'?'pending':'na',remaining:0};return s;
}
const militaryName=s=>({pending:'미필',serving:'복무 중',completed:s.military?.sportsService?'체육요원 복무 완료':'군필',athlete:'체육요원 복무 중',na:'해당 없음'}[s.military?.status]||'미필');
function canEnlist(s){return !s.retired&&(s.originalNationality||s.nationality)==='KR'&&s.military?.status==='pending'&&s.age>=19&&s.phase==='regular'&&!s.event&&s.week===1;}
function militaryRequired(s){return canEnlist(s)&&s.age>=28;}
function enlist(s){if(!canEnlist(s))throw Error('19세 이후, 진로 결정을 마친 정규시즌 시작 전에 입대할 수 있어요.');s.military={status:'serving',remaining:2,savedSalary:s.salary,started:s.year};s.salary=0;note(s,'병역 이행을 시작했다. 두 시즌 동안 공식 경기와 계약 수입이 중단된다.');}
function serviceYear(s){if(s.retired||s.military?.status!=='serving')throw Error('현재 복무 중이 아닙니다.');const m=s.military;s.age=Math.min(36,s.age+1);s.year++;m.remaining--;s.injury=0;
 for(const i of s.focus)s.stats[i]=Math.min(99,s.stats[i]+1);
 note(s,`${s.year} · 복무 ${2-m.remaining}/2년차를 마쳤다. 공식 경기 없이 기초 훈련을 이어갔다.`);
 if(!m.remaining){s.salary=m.savedSalary;m.status='completed';delete m.savedSalary;note(s,'병역 이행을 마치고 야구 무대로 돌아왔다. 복귀 제안을 확인한다.');if(s.age>=36)retire(s);else{s.event=s.league==='HS'?'draft':'market';G.prepareOffers(s,s.event);}}
}
function retire(s){if(s.retired)return;s.retired=true;s.event=null;s.offers=[];s.retiredYear=s.year;note(s,`${s.year} · ${s.age}세, 선수 생활을 마무리했다.`);}
function note(s,text){s.logs.unshift(text);s.logs=s.logs.slice(0,30);}
const createBefore=G.create;G.create=(...args)=>setup(createBefore(...args));
const simulateBefore=G.simulateSeason;G.simulateSeason=(s,...args)=>{if(s.military?.status==='serving')throw Error('복무 일정을 먼저 진행해 주세요.');if(militaryRequired(s))throw Error('이번 시즌 전에 병역 일정을 결정해 주세요.');return simulateBefore(s,...args);};
const purchaseBefore=G.purchase;G.purchase=(s,...args)=>{if(s.military?.status==='serving')throw Error('복무 중에는 상점 상품을 구매할 수 없어요.');return purchaseBefore(s,...args);};
function validOrigin(s){return !!countries[s?.nationality]&&!!countries[s?.startCountry]&&countries[s.startCountry].regions.includes(s.region)&&s.military&&['pending','serving','completed','athlete','na'].includes(s.military.status)&&((s.originalNationality||s.nationality)==='KR'?s.military.status!=='na':s.military.status==='na')&&Number.isInteger(s.military.remaining)&&s.military.remaining>=0&&s.military.remaining<=2&&(s.military.status==='serving'?s.military.remaining>0&&Number.isSafeInteger(s.military.savedSalary)&&s.military.savedSalary>=0&&s.salary===0:s.military.remaining===0);}
const validBefore=G.valid;G.valid=s=>validBefore(s)&&validOrigin(s);
const migrateBefore=G.migrate;G.migrate=s=>{const v=migrateBefore(s);if(!v)return null;if(v.nationality===undefined&&v.startCountry===undefined&&v.military===undefined){setup(v,'KR',infer(v));}return validOrigin(v)?v:null;};
root.Origins={countries,setup,infer,militaryName,canEnlist,militaryRequired,enlist,serviceYear,retire};
if(typeof module!=='undefined')module.exports=root.Origins;
})(globalThis);
