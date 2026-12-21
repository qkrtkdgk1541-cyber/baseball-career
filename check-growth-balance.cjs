const assert=require('node:assert/strict'),G=require('./dist/engine.js');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
for(const [pos,type,focus] of [['포수','slugger',[1,0]],['유격수','contact',[0,2]],['중견수','speed',[3,4]],['투수','velocity',[0,1]],['투수','breaking',[1,2]],['투수','control',[2,5]],['투수','stamina',[3,2]],['포수','slugger',[4,5]]]){
 const s=G.create('코치 보상',pos,type);s.stats.fill(40);s.potential.fill(99);delete s.focusRoute;s.focus=focus;FocusDevelopment.setup(s);s.event='coach';G.choose(s,'stay');for(let i=0;i<6;i++)assert.equal(s.stats[i],focus.includes(i)?42:40,'coach must follow the two chosen focus stats');assert.equal(s.event,null);
}
const capped=G.create('성장 제한','포수','slugger');capped.stats.fill(40);capped.potential.fill(99);capped.potential[1]=40;capped.focus=[1,0];capped.event='coach';G.choose(capped,'stay');assert.equal(capped.stats[1],42);assert.equal(capped.stats[0],42);
let contact=0,power=0,higher=0;
for(let n=1;n<=500;n++){
 const s=G.create('동일 조건 비교','포수','slugger');s.stats.fill(40);s.potential.fill(99);s.growthTraits.fill(1);G.simulateSeason(s,[1,0],rng(n));const delta=s.lastReport.after.map((v,i)=>v-40-s.history[0].performanceGains[i]);contact+=delta[0];power+=delta[1];if(delta[0]>delta[1])higher++;
 const attempts=i=>s.logs.filter(t=>new RegExp(G.statNames(s)[i]+' (집중 훈련에서 성장했다|훈련을 했지만)').test(t)).length;
 assert.ok(Math.abs(attempts(0)-attempts(1))<=1,'focused training opportunities must be balanced across rests');assert.equal(s.lastReport.frames.length,144);assert.ok(G.valid(s));assert.ok(G.migrate(JSON.parse(JSON.stringify(s))));
}
assert.ok(Math.abs(contact-power)/500<.3,'equal aptitude and ceilings must not systematically favor contact');assert.ok(higher>0&&higher<500,'neither stat should consistently dominate');
console.log(`PASS: coach follows chosen focus for all seven types, custom focus and soft potential; 500 age-16 catcher seasons, contact +${(contact/500).toFixed(2)}, power +${(power/500).toFixed(2)}, balanced training attempts and save compatibility.`);
