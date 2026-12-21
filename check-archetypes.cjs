const assert=require('node:assert/strict');const G=require('./dist/engine.js');
const types={contact:[0,2],slugger:[1,0],speed:[3,4],velocity:[0,1],breaking:[1,2],control:[2,5],stamina:[3,2]};
for(const [type,pair]of Object.entries(types)){
 const s=G.create(type,['contact','slugger','speed'].includes(type)?'유격수':'투수',type);
 assert.deepEqual(G.mainStats(s),pair);assert.equal(new Set(G.mainStats(s)).size,2);assert.deepEqual(s.focus,pair);
 const other=s.stats.filter((_,i)=>!pair.includes(i));assert.ok(pair.every(i=>s.stats[i]>Math.max(...other)),'the two advertised stats must both lead the starting spread');
 assert.equal(s.stats.reduce((a,b)=>a+b,0),256,'all archetypes have the same starting stat budget');
 delete s.focusRoute;s.focus=[4,5];assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(s))).focus,[4,5],'legacy focus is retained until a coach proposal is accepted');
}
console.log('PASS: all seven archetypes have exactly two distinct main stats, matching starting strengths/default focus, equal stat budget and preserved custom focus.');
