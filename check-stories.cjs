const assert=require('node:assert/strict');
const Game=require('./dist/engine.js');
const Story=require('./dist/stories.js');
const s=Game.create('전환점','유격수','contact');
assert.ok(Story.prepare(s));
const r=Game.simulateSeason(s,s.focus);
assert.deepEqual(s.history[0].growth.before,r.before);
if(s.event==='offers')Game.choose(s,'decline-offers');
if(Story.prepare(s)?.id==='focus-role')Story.choose(s,Story.prepare(s).key,'keep');const event=Story.prepare(s);assert.ok(event);
const before=[...s.stats],pace=s.factors.growthPace;Story.choose(s,event.key,'challenge',()=>.1);assert.ok(s.factors.growthPace>pace);assert.deepEqual(s.stats,before);assert.equal(Object.hasOwn(s,'energy'),false);
assert.equal(Story.prepare(s),null);
assert.throws(()=>Story.choose(s,event.key,'rest'));
assert.deepEqual(Game.migrate(JSON.parse(JSON.stringify(s))),s);
const bad=JSON.parse(JSON.stringify(s));bad.storyChoices.push(bad.storyChoices[0]);assert.equal(Game.migrate(bad),null);
const t=Game.create('계약','유격수','contact');t.stats=t.stats.map(()=>80);t.potential=t.stats.map(()=>99);Game.prepareOffers(t,'school');t.event='offers';
const o=t.offers.find(o=>!o.winter);assert.ok(o);Game.choose(t,'accept-offer',o.id);
assert.equal(t.transfers[0].from,t.school);assert.equal(t.transfers[0].to,t.team);assert.equal(t.transfers[0].salary,o.salary);
assert.ok(Game.valid(t));assert.deepEqual(Game.migrate(JSON.parse(JSON.stringify(t))),t);
// Run a full career through the wrapped season and contract methods.
for(let i=0;i<120&&!t.retired;i++){
 if(t.event){const offer=t.offers.find(o=>!o.winter)||t.offers[0];if(offer)Game.choose(t,'accept-offer',offer.id);else Game.choose(t,t.event==='winter'?'skip':t.event==='offers'?'decline-offers':'wait-offers');}
 if(!t.event&&!t.retired){const e=Story.prepare(t);if(e)Story.choose(t,e.key,e.id==='focus-role'?'keep':'rest');Game.simulateSeason(t,t.focus);}
 assert.ok(Game.valid(t));
}
assert.ok(t.retired);assert.ok(t.history.every(h=>h.growth));
console.log('PASS: durable growth reports, one-time turning points, hidden morale/growth effects without condition, fixed-salary transfer receipts, save roundtrip and full career.');
