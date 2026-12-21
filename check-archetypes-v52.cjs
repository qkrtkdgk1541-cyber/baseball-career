const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('./check-pitcher-styles.cjs');
const G=Game,B=BatterTypes,P=PitcherStyles,clone=s=>JSON.parse(JSON.stringify(s));
assert.deepEqual(Object.values(B.catalog).map(v=>v.name),['거포','교타자','호타준족','마성의 주자','안방마님','돌격대장','5툴 선수']);
const UI={};vm.runInNewContext(fs.readFileSync('dist/onboarding-ui.js','utf8'),{UI,Game:G,Origins,PitcherStyles:P,localStorage:{getItem:()=>null}});
for(const pos of G.selectablePositions.filter(v=>v!=='투수')){
 const seen=new Set(),d={name:'유형 검증',pos,region:'서울',school:G.schools.서울[0]};
 for(let n=0;n<100;n++){UI.makeCandidates(d);for(const s of Object.values(d.candidates)){seen.add(s.type);assert.equal(s.stats.reduce((a,b)=>a+b,0),256);assert.equal(s.focus.length,2);assert.ok(G.valid(s),'invalid season '+s.type);assert.deepEqual(G.migrate(clone(s)),s);}}
 assert.deepEqual([...seen].sort(),B.types(pos).sort());
}
assert.throws(()=>G.create('불가','1루수','catcher'));
for(const type of B.types('포수')){const s=G.create('새 유형','포수',type);G.simulateSeason(s,s.focus,()=>.4);assert.ok(G.valid(s));assert.deepEqual(G.migrate(clone(s)),s);}
const d={name:'느림 검증',pos:'투수',pitchRole:'starter',region:'서울',school:G.schools.서울[0]},slow=P.createCandidate(d,'control'),master=P.createCandidate(d,'breaking');
assert.ok(slow.stats[0]<master.stats[0]);assert.notDeepEqual(slow.technique,master.technique);assert.equal(master.technique.active.length,4);
slow.history.push({...G.empty(),year:2026,age:16,team:slow.team,league:'HS',kind:'regular'});slow.year=2027;slow.age=17;
const before=clone(slow),event=CareerStory.prepare(slow);CareerStory.choose(slow,event.key,'accept',[1,2],'starter:breaking');assert.equal(slow.pitchStyle,'starter:breaking');assert.deepEqual(slow.stats,before.stats);assert.deepEqual(slow.technique,before.technique);assert.deepEqual(slow.potential,before.potential);assert.ok(G.migrate(clone(slow)));
assert.equal(P.entry(P.createCandidate({...d,pitchRole:'relief'},'stamina')).name,'마당쇠');assert.equal(P.createCandidate({...d,pitchRole:'relief'},'stamina').pitcher.role,'long');
console.log('PASS: seven batter roles, catcher restriction, every candidate reachable, equal budgets, seasons/save roundtrips, contrasting arsenals, explicit same-pair pitcher conversion without free gains.');
