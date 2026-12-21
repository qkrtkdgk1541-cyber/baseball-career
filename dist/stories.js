(function(root){
'use strict';
const G=root.Game;
const scenarios=[
 {id:'mentor',title:'전력 분석 코치와의 개인 세션',description:'코치가 훈련과 경기 영상을 함께 보자고 해요.',choices:[{id:'challenge',title:'영상을 파고든다',description:'부담은 조금 생기지만 훈련의 방향을 더 정확하게 잡아요.',effects:{growthPace:5,morale:-2},outcome:'영상에서 반복되는 습관을 발견했어요. 다음 훈련에 적용해 보기로 했어요.'},{id:'rest',title:'내 감각을 믿는다',description:'분석보다 자신감을 다지고 익숙한 루틴을 이어가요.',effects:{morale:7},outcome:'자신의 감각을 믿고 자신 있게 경기에 나서기로 했어요.'}]},
 {id:'camp',title:'새로운 훈련 프로그램',description:'색다른 훈련으로 한 단계 성장할 기회가 찾아왔어요.',choices:[{id:'challenge',title:'낯선 훈련에 도전한다',description:'새로운 자극이 성장에 도움이 될 수 있어요.',effects:{growthPace:8,morale:-3},outcome:'낯선 훈련에 적응하며 배우는 속도가 빨라졌어요.'},{id:'rest',title:'익숙한 루틴을 다듬는다',description:'안정적으로 훈련하며 자신감을 쌓아요.',effects:{growthPace:2,morale:6},outcome:'훈련의 리듬을 되찾으며 의욕이 높아졌어요.'}]},
 {id:'press',title:'기자회견의 한마디',description:'기자가 새 시즌의 각오를 물었어요. 어떻게 답할까요?',choices:[{id:'challenge',title:'동료와 함께 좋은 야구를 하겠다',description:'함께 뛴 동료에게 공을 돌려요.',effects:{reputation:4,morale:5},outcome:'팀을 생각하는 답변에 좋은 반응이 이어졌어요.'},{id:'rest',title:'더 큰 무대에서 증명하겠다',description:'자신 있는 목표로 사람들의 관심을 모아요.',effects:{reputation:7,morale:-2},outcome:'당당한 포부가 주목받았어요. 기대에 따른 부담도 생겼어요.'}]}
];
function note(s,text){s.logs.unshift(text);s.logs=s.logs.slice(0,30);}
function prepare(s){
 if(s.retired||s.event||s.week!==1||s.scheduleGame||s.military?.status==='serving')return null;
 const career=root.CareerEvents?.prepare(s);if(career)return career;
 const proposed=root.FocusDevelopment?.prepare(s);if(proposed)return proposed;
 const n=s.history.filter(h=>h.kind==='regular').length;
 if(s.phase==='winter')return null;
 const key='regular:'+n;if(s.storyChoices?.some(c=>c.key===key))return null;
 const scenario=scenarios[n%scenarios.length];return {key,...scenario,...(scenario.id==='mentor'?{description:G.isPitcher(s)?'투구 영상을 보며 구종 선택과 타자 상대 방법을 점검해 볼까요?':'타석 영상을 보며 타이밍과 선구안을 점검해 볼까요?'}:{})};
}
function choose(s,key,id,option,preset){if(typeof key==='string'&&key.startsWith('career:')){const e=root.CareerEvents.prepare(s);if(!e||e.key!==key)throw Error('현재 제안만 선택할 수 있어요.');const r=root.CareerEvents.choose(s,key,id);rememberResult(s,e,id,r);return r;}if(typeof key==='string'&&key.startsWith('focus:')){const e=root.FocusDevelopment.prepare(s);if(!e)throw Error('현재 선택할 수 있는 역할 제안이 없어요.');const r=root.FocusDevelopment.choose(s,key,id,option,preset);if(Array.isArray(option)&&id==='accept')e.choices.find(c=>c.id===id).title=option.map(i=>G.statNames(s)[i]).join(' · ')+' 중심으로 훈련한다';rememberResult(s,e,id,r);return r;}const event=prepare(s);if(!event||event.key!==key||!event.choices.some(c=>c.id===id))throw Error('이미 지나갔거나 선택할 수 없는 전환점입니다.');
 const before=[...s.stats],choice=event.choices.find(c=>c.id===id);let status='success',outcome=choice.outcome,effects=choice.effects;if(['mentor','camp'].includes(event.id)){const seed=[...(s.name+key+id)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,73),roll=typeof option==='function'?option():((Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;if(roll>=.85){status='failed';effects={growthPace:-2,morale:-3};outcome='새 훈련 방식이 아직 맞지 않았어요. 기본부터 다시 다듬어 보기로 했어요.';}else if(roll>=.55){status='neutral';effects={};outcome='훈련을 마쳤지만 아직 뚜렷한 변화는 없었어요. 다음 기회를 준비해요.';}}root.CareerFactors.apply(s,effects);
 s.storyChoices??=[];s.storyChoices.push({key,id,title:event.title,year:s.year,choice:event.choices.find(c=>c.id===id).title});
 note(s,`${s.year} · ${event.title} | ${s.storyChoices.at(-1).choice}.`);
 const result={before,after:[...s.stats],outcome,status};rememberResult(s,event,id,result);return result;
}
function rememberResult(s,event,id,result){s.storyResult={version:1,key:event.key,eventId:event.id,choiceId:id,title:event.title,choice:event.choices.find(c=>c.id===id).title,outcome:result.outcome,before:[...result.before],after:[...result.after],year:s.year,focus:[...s.focus],focusChanged:event.id==='focus-role'&&id==='accept',...(result.status?{status:result.status}:{})};}
function acknowledge(s,key){if(!s.storyResult)return;if(s.storyResult.key!==key)throw Error('현재 선택 결과를 확인해 주세요.');s.storyResult=null;}
function validResult(s){const r=s?.storyResult;if(r===undefined||r===null)return true;const text=(v,n)=>typeof v==='string'&&v.length>0&&v.length<=n,line=a=>Array.isArray(a)&&a.length===6&&a.every(v=>Number.isInteger(v)&&v>=1&&v<=99);if(!r||r.version!==1||!text(r.key,40)||!['mentor','camp','press','focus-role','captain','naturalization'].includes(r.eventId)||!text(r.title,80)||!text(r.choice,80)||!text(r.outcome,240)||!line(r.before)||!line(r.after)||!Number.isInteger(r.year)||!Array.isArray(r.focus)||r.focus.length!==2||new Set(r.focus).size!==2||!r.focus.every(i=>Number.isInteger(i)&&i>=0&&i<6)||typeof r.focusChanged!=='boolean')return false;if(['captain','naturalization'].includes(r.eventId))return !!root.CareerEvents?.resultValid(s,r);if(r.status!==undefined&&!['success','neutral','failed'].includes(r.status))return false;return r.eventId==='focus-role'?!!s.focusChoices?.some(c=>c.key===r.key&&c.year===r.year&&c.decision===r.choiceId&&r.focusChanged===(c.decision==='accept')&&c.toFocus.every(i=>r.focus.includes(i))):!r.focusChanged&&!!s.storyChoices?.some(c=>c.key===r.key&&c.year===r.year&&c.id===r.choiceId&&c.title===r.title&&c.choice===r.choice);}

const chooseBase=G.choose;
G.choose=function(s,id,offerId){const o=s.offers?.find(o=>o.id===offerId||(id==='stay'&&o.renewal)),from=s.team,fromLeague=s.league;chooseBase(s,id,offerId);
 if(o&&['accept-offer','stay'].includes(id)){s.transfers??=[];s.transfers.push({year:s.year,from,fromLeague,to:s.team,league:s.league,salary:s.salary,winter:o.winter,renewal:o.renewal||from===s.team});s.transfers=s.transfers.slice(-80);}
};
const simulateBase=G.simulateSeason;
G.simulateSeason=function(s,focus,rand){const report=simulateBase(s,focus,rand),h=s.history.at(-1);if(h&&h.year===report.year&&h.team===report.team){h.growth={before:[...report.before],after:[...report.after],beforeOvr:report.beforeOvr,afterOvr:report.afterOvr,focus:[...report.focus]};}return report;};
const validBase=G.valid;
function validStory(s){return (s?.storyChoices===undefined||Array.isArray(s.storyChoices)&&s.storyChoices.length<=40&&new Set(s.storyChoices.map(c=>c.key)).size===s.storyChoices.length&&s.storyChoices.every(c=>c&&typeof c.key==='string'&&c.key.length<40&&['challenge','rest'].includes(c.id)&&Number.isInteger(c.year)&&typeof c.title==='string'&&c.title.length<80&&typeof c.choice==='string'&&c.choice.length<80))&&(s?.transfers===undefined||Array.isArray(s.transfers)&&s.transfers.length<=80&&s.transfers.every(t=>t&&Number.isInteger(t.year)&&typeof t.from==='string'&&typeof t.to==='string'&&Object.hasOwn(root.World.leagues,t.league)&&Number.isSafeInteger(t.salary)&&t.salary>=0&&typeof t.winter==='boolean'));}
const validGrowth=s=>(s?.history||[]).every(h=>h.growth===undefined||h.growth&&[h.growth.before,h.growth.after].every(a=>Array.isArray(a)&&a.length===6&&a.every(n=>Number.isFinite(n)&&n>=1&&n<=99))&&[h.growth.beforeOvr,h.growth.afterOvr].every(Number.isInteger)&&Array.isArray(h.growth.focus)&&h.growth.focus.length===2&&new Set(h.growth.focus).size===2&&h.growth.focus.every(i=>Number.isInteger(i)&&i>=0&&i<6));
G.valid=s=>validBase(s)&&validStory(s)&&validGrowth(s)&&validResult(s);
const migrateBase=G.migrate;G.migrate=s=>{const v=migrateBase(s);return v&&validStory(v)&&validGrowth(v)&&validResult(v)?v:null;};
root.CareerStory={scenarios,prepare,choose,acknowledge,validResult};
if(typeof module!=='undefined')module.exports=root.CareerStory;
})(globalThis);
