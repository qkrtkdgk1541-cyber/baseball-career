const assert=require('node:assert/strict');require('./check-player-looks.cjs');const G=Game,F=FocusDevelopment,S=CareerStory,clone=s=>JSON.parse(JSON.stringify(s));
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function ready(pos,type,n=1){const s=G.create('역할 제안',pos,type);for(let i=0;i<n;i++)s.history.push({year:2026+i,age:16+i,team:s.team,league:'HS',kind:'regular',...G.empty()});return s;}
for(const [pos,type] of [['포수','slugger'],['유격수','contact'],['중견수','speed'],['투수','velocity'],['투수','breaking'],['투수','control'],['투수','stamina']]){
 const s=ready(pos,type),e=F.prepare(s);assert.ok(e);assert.deepEqual(F.prepare(s),e);assert.notEqual(e.target.type,s.type);assert.equal(e.target.focus.length,2);assert.equal(F.same(e.target.focus,s.focus),false);
 const old=clone(s),stats=[...s.stats],potential=[...s.potential],income=s.careerEarnings;const result=S.choose(s,e.key,'accept');assert.equal(s.type,e.target.type);assert.deepEqual(s.focus,e.target.focus);assert.deepEqual(s.focus,G.mainStats(s));assert.deepEqual(s.stats,stats);assert.deepEqual(s.potential,potential);assert.equal(s.careerEarnings,income);assert.ok(result.outcome);assert.equal(F.prepare(s),null);assert.throws(()=>S.choose(s,e.key,'accept'));assert.ok(G.valid(s));assert.deepEqual(G.migrate(clone(s)),s);
 const keep=clone(old);S.choose(keep,e.key,'keep');assert.equal(keep.type,old.type);assert.deepEqual(keep.focus,old.focus);assert.deepEqual(keep.stats,old.stats);assert.equal(F.prepare(keep),null);
 const wrong=clone(old),other=[0,1,2,3,4,5].filter(i=>!wrong.focus.includes(i)).slice(0,2);assert.throws(()=>G.simulateSeason(wrong,other,rng(3)),/코치/);assert.deepEqual(wrong.focus,old.focus);assert.throws(()=>G.advance(wrong,['contact','power','eye','speed','field','mind'][other[0]],rng(4)),/현재 역할/);
 const tampered=clone(old);tampered.focus=other;assert.equal(G.migrate(tampered),null);
 const r=G.simulateSeason(s,s.focus,rng(90));assert.deepEqual(r.focus,e.target.focus);assert.equal(r.frames.length,144);assert.ok(G.valid(s));
}
for(const n of [0,2])assert.equal(F.prepare(ready('포수','slugger',n)),null);
for(const fields of [{event:'market'},{retired:true},{week:2},{scheduleGame:12},{military:{status:'serving'}}])assert.equal(F.prepare(Object.assign(ready('포수','slugger'),fields)),null);
const legacy=ready('포수','slugger');delete legacy.focusRoute;legacy.focus=[4,5];const restored=G.migrate(legacy);assert.deepEqual(restored.focus,[4,5]);const offered=F.prepare(restored);S.choose(restored,offered.key,'keep');assert.deepEqual(restored.focus,[4,5]);
const incomplete=G.create('예전 미완성','유격수','contact');delete incomplete.focusRoute;incomplete.focus=[];assert.deepEqual(G.migrate(incomplete).focus,G.mainStats(incomplete));
const stale=ready('투수','control');const e=F.prepare(stale);stale.history.push({year:2027,age:17,team:stale.team,league:'HS',kind:'regular',...G.empty()});assert.throws(()=>S.choose(stale,e.key,'accept'));
console.log('PASS: coach-only focus changes for all seven archetypes; exactly two proposed stats; accept/keep and no duplicate/stale rewards; no instant stat/potential/money change; 144-game growth and saved new role; direct selection rejected; old custom and incomplete saves migrated.');
