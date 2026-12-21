const assert=require('node:assert/strict');const G=require('./dist/engine.js');require('./dist/honors.js');require('./dist/stories.js');require('./dist/origins.js');const P=require('./dist/pitching.js');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const make=()=>{const s=G.create('투수 테스트','투수','velocity');s.nationality='US';s.military={status:'na',remaining:0};return s;};
for(let slot=1;slot<=5;slot++){
 const s=make();P.chooseRole(s,'starter',slot);const r=G.simulateSeason(s,s.focus,rng(123+slot)),games=r.frames.filter(f=>f.played).map(f=>f.game);
 assert.equal(r.frames.length,144);assert.ok(games.length>10&&games.length<=29);assert.ok(games.every(g=>(g-slot)%5===0));assert.equal(s.history[0].gs,s.history[0].g);assert.equal(s.history[0].sv,0);assert.equal(s.history[0].hld,0);assert.equal(s.history[0].pitching.slot,slot);assert.ok(G.valid(s));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(s))),s);
}
const totals={};
for(const role of ['setup','mopup','long','closer']){
 const s=make();s.stats=s.stats.map(()=>85);s.potential=s.potential.map(()=>99);P.chooseRole(s,role);const r=G.simulateSeason(s,s.focus,rng(999)),h=s.history[0],games=r.frames.filter(f=>f.played).map(f=>f.game);totals[role]={games:h.g,outs:h.outs,sv:h.sv,hld:h.hld};
 assert.ok(h.g>20);assert.equal(h.gs,0);assert.ok(h.sv+h.hld<=h.g);assert.ok(r.frames.every(f=>f.record.k<=f.record.outs));
 if(role==='long')assert.ok(games.every((g,i)=>i===0||g-games[i-1]>=3));else assert.ok(games.every((g,i)=>i<2||!(g===games[i-1]+1&&g===games[i-2]+2)));
 assert.ok(r.frames.every(f=>f.record.sv<=f.record.gf));assert.ok(G.valid(s));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(s))),s);
 assert.equal(h.pitching.role,role);assert.throws(()=>P.chooseRole(s,'starter',1));
 for(const k of Object.keys(G.empty()))assert.equal(s.total[k],h[k]);
}
assert.ok(totals.closer.sv>10);assert.ok(totals.setup.hld>10);assert.equal(totals.setup.sv,0);assert.equal(totals.closer.hld,0);assert.ok(totals.long.outs/totals.long.games>totals.closer.outs/totals.closer.games);
const formResults=[];for(const form of Object.keys(P.forms))for(const hand of ['L','R']){const s=make(),before=[...s.stats];P.configure(s,form,hand);assert.deepEqual(s.stats,before);P.chooseRole(s,'closer');G.simulateSeason(s,s.focus,rng(555));assert.equal(s.history[0].pitching.form,form);assert.equal(s.history[0].pitching.hand,hand);formResults.push(s.history[0].er+':'+s.history[0].k);}
assert.ok(new Set(formResults).size>1,'form/hand affect match results');
const old=make();delete old.pitcher;for(const r of [old.season,old.total])for(const k of ['gs','gf','sv','hld','bs'])delete r[k];const migrated=G.migrate(old);assert.equal(migrated.pitcher.slot,1);assert.equal(migrated.total.sv,0);assert.ok(G.valid(migrated));
const bad=JSON.parse(JSON.stringify(migrated));bad.pitcher.slot=6;assert.equal(G.migrate(bad),null);
const relief=make();P.chooseRole(relief,'closer');relief.stats=relief.stats.map(()=>99);const h={...G.empty(),year:2026,league:'KBO',kind:'regular',g:60,outs:180,er:6,k:95,sv:45,gf:60,chances:60,errors:0,pitching:P.snapshot(relief)};assert.ok(Honors.evaluate(relief,h,()=>0).trophies.some(t=>t.type==='mvp'));
console.log('PASS: five rotation slots, relief workloads/rest, SV/HLD separation, save ledger, six form/hand combinations, role snapshots, relief MVP and old save migration.');

const breaking=G.create('변화구 투수','투수','breaking');
assert.deepEqual(breaking.stats,[33,52,44,43,42,42]);assert.deepEqual(breaking.focus,[1,2]);
P.configure(breaking,'underhand','L');P.chooseRole(breaking,'setup');
const breakingReport=G.simulateSeason(breaking,breaking.focus,rng(778));
assert.equal(breakingReport.frames.length,144);assert.ok(breaking.total.k>0);assert.ok(breaking.total.hld>0);
assert.equal(breaking.type,'breaking');assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(breaking))),breaking);
console.log('PASS: breaking-ball archetype, stuff/control focus, handedness/form/role combination and season/save roundtrip.');
