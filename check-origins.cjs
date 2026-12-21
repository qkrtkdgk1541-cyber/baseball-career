const assert=require('node:assert/strict');
const G=require('./dist/engine.js');require('./dist/stories.js');const O=require('./dist/origins.js');
for(const [id,c]of Object.entries(O.countries)){
 const region=c.regions.find(r=>G.schools[r].length),s=O.setup(G.create('해외 선수','투수','control',region,G.schools[region][0]),id,id);
 assert.equal(s.startCountry,id);assert.equal(s.military.status,id==='KR'?'pending':'na');assert.ok(G.valid(s));
 G.simulateSeason(s,s.focus);assert.ok(G.valid(s));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(s))),s);
}
const koreanAbroad=O.setup(G.create('유학생','유격수','contact','미국 · 플로리다','IMG 아카데미'),'KR','US');
koreanAbroad.age=28;assert.ok(O.militaryRequired(koreanAbroad));assert.throws(()=>G.simulateSeason(koreanAbroad,koreanAbroad.focus),/병역/);
assert.throws(()=>O.enlist({...koreanAbroad,event:'draft'}));
const before=JSON.stringify(koreanAbroad.total),income=koreanAbroad.careerEarnings,year=koreanAbroad.year;
O.enlist(koreanAbroad);assert.equal(koreanAbroad.salary,0);assert.throws(()=>G.simulateSeason(koreanAbroad,koreanAbroad.focus),/복무/);assert.throws(()=>G.purchase(koreanAbroad,'gear'),/복무/);
O.serviceYear(koreanAbroad);assert.equal(koreanAbroad.military.remaining,1);assert.ok(G.valid(koreanAbroad));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(koreanAbroad))),koreanAbroad);
O.serviceYear(koreanAbroad);assert.equal(koreanAbroad.year,year+2);assert.equal(koreanAbroad.military.status,'completed');assert.equal(koreanAbroad.event,'draft');assert.equal(koreanAbroad.careerEarnings,income);assert.equal(JSON.stringify(koreanAbroad.total),before);assert.ok(G.valid(koreanAbroad));
const foreignInKorea=O.setup(G.create('외국 선수','유격수','contact'),'US','KR');foreignInKorea.age=28;assert.equal(O.canEnlist(foreignInKorea),false);assert.equal(O.militaryRequired(foreignInKorea),false);
const legacy=G.create('기존 선수','유격수','contact');delete legacy.nationality;delete legacy.startCountry;delete legacy.military;const migrated=G.migrate(legacy);assert.equal(migrated.nationality,'KR');assert.equal(migrated.startCountry,'KR');
const bad=JSON.parse(JSON.stringify(migrated));bad.startCountry='US';assert.equal(G.migrate(bad),null);
O.retire(koreanAbroad);assert.ok(koreanAbroad.retired);assert.equal(koreanAbroad.event,null);assert.deepEqual(koreanAbroad.offers,[]);assert.equal(JSON.stringify(koreanAbroad.total),before);assert.ok(G.valid(koreanAbroad));
assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(koreanAbroad))),koreanAbroad);
console.log('PASS: six-country creation, independent nationality, foreign schooling, military deadline/eligibility, two service seasons without games/pay, return offers, old saves and retirement.');
