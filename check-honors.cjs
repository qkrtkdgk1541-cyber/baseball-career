const assert=require('node:assert/strict');const G=require('./dist/engine.js');require('./dist/stories.js');require('./dist/origins.js');const H=require('./dist/honors.js');
const s=G.create('골글 후보','유격수','contact');s.stats=s.stats.map(()=>95);s.potential=s.stats.map(()=>99);
const h={...G.empty(),year:2026,age:25,league:'KBO',team:'LG 트윈스',kind:'regular',g:144,ab:580,h:210,hr:45,rbi:135,sb:25,chances:600,errors:2};
for(const league of Object.keys(H.policies)){const result=H.evaluate(s,{...h,league},()=>0);assert.deepEqual(result.trophies.map(t=>t.type),['gold','mvp'],league);}
assert.deepEqual(H.evaluate(s,{...h,league:'HS'},()=>0).trophies,[]);
assert.deepEqual(H.evaluate(s,{...h,g:5,ab:20,h:15,hr:10},()=>0).trophies,[],'too few appearances cannot win');
const dh={...s,pos:'지명타자'};assert.equal(H.evaluate(dh,{...h,league:'MLB'},()=>0).trophies.some(t=>t.type==='gold'),false);assert.ok(H.evaluate(dh,h,()=>0).trophies.some(t=>t.type==='gold'));
const result=H.evaluate(s,h,()=>0);s.potential=s.potential.map(()=>96);assert.deepEqual(H.evaluate(s,h,()=>0),result,'hidden potential never determines an award');
const winter={...h,league:'ABL',kind:'winter',g:48,ab:194,h:70,hr:15,rbi:45,sb:9,chances:200,errors:1};assert.equal(H.evaluate(s,winter,()=>0).trophies.length,2);
const receipt={...h};const awards=s.awards;H.awardSeason(s,receipt,()=>0);assert.equal(s.awards,awards+2);H.awardSeason(s,receipt,()=>0);assert.equal(s.awards,awards+2,'award evaluation is idempotent');
const pro=G.create('시즌 MVP','유격수','slugger');pro.nationality='US';pro.military={status:'na',remaining:0};pro.league='KBO';pro.team=World.teams.KBO[0].name;pro.teamId=World.teams.KBO[0].id;pro.age=25;pro.stats=pro.stats.map(()=>99);pro.potential=pro.potential.map(()=>99);
G.simulateSeason(pro,pro.focus,()=>0);assert.equal(pro.history[0].trophies.length,2);assert.equal(pro.awards,2);assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(pro))),pro);
const old=G.create('기존 기록','유격수','contact');assert.ok(G.migrate(old));
const bad=JSON.parse(JSON.stringify(pro));bad.history[0].trophies.push(bad.history[0].trophies[0]);assert.equal(G.migrate(bad),null);
console.log('PASS: six league awards, performance/appearance gates, KBO vs defensive DH eligibility, winter normalization, no potential influence, idempotence, season integration and save compatibility.');
