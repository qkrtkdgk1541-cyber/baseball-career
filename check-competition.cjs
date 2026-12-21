const assert=require('node:assert/strict');const G=require('./dist/engine.js');require('./dist/honors.js');require('./dist/stories.js');require('./dist/origins.js');const P=require('./dist/pitching.js');const C=require('./dist/competition.js');
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function pro(pos='유격수',rating=75){const s=G.create('주전 경쟁',pos,pos==='투수'?'control':'contact');s.league='KBO';s.team=World.teams.KBO[0].name;s.teamId=World.teams.KBO[0].id;s.age=24;s.nationality='US';s.military={status:'na',remaining:0};s.stats=s.stats.map(()=>rating);s.potential=s.stats.map(()=>99);s.growthTraits.fill(1);Object.assign(s.development,{rate:.38,onset:120,surge:1});s.competition.team=s.team;return s;}
function windowReview(s,i,good=true){s.scheduleGame=i*12;s.competition.window={...G.empty(),g:6,...(s.pos==='투수'?{outs:36,er:good?0:16,k:good?14:1,hld:good?2:0,bs:good?0:4}:{ab:40,h:good?22:2,hr:good?3:0,errors:good?0:8})};C.review(s);}
const batter=pro();batter.competition.trust=44;const reply=C.request(batter,'starter');assert.equal(reply.assigned,'주전');assert.equal(C.needsMeeting(batter),false);
for(let i=1;i<=12;i++)windowReview(batter,i);assert.equal(batter.competition.batRole,'core');assert.ok(batter.competition.events.filter(e=>e.type==='promotion').length>=1);
const bad=pro('유격수',30);bad.competition.trust=90;C.request(bad,'starter');bad.competition.batRole='core';for(let i=1;i<=12;i++)windowReview(bad,i,false);assert.equal(bad.competition.batRole,'bench');assert.ok(bad.competition.events.some(e=>e.type==='demotion'));
assert.ok(C.batterChance(batter)>C.batterChance(bad)+.5);
const closer=pro('투수',55);closer.competition.trust=50;const wanted=P.chooseRole(closer,'closer');assert.notEqual(wanted.assigned,'마무리');assert.equal(closer.competition.request.role,'closer');
for(let i=1;i<=12;i++)windowReview(closer,i);assert.equal(closer.pitcher.role,'closer');assert.ok(closer.competition.events.some(e=>e.to==='필승조'));assert.ok(closer.competition.events.some(e=>e.to==='마무리'));
const ace=pro('투수',64);ace.competition.trust=50;P.chooseRole(ace,'starter',1);assert.equal(ace.pitcher.slot,3);for(let i=1;i<=12;i++)windowReview(ace,i);assert.equal(ace.pitcher.slot,1);
const low=pro('유격수',35);low.competition.trust=30;C.request(low,'starter');const lowReport=G.simulateSeason(low,low.focus,rng(77));
const high=pro('유격수',85);high.competition.trust=90;C.request(high,'starter');const highReport=G.simulateSeason(high,high.focus,rng(77));
assert.equal(lowReport.frames.length,144);assert.ok(high.history[0].g>low.history[0].g+50);assert.ok(highReport.frames.every(f=>f.competition));
assert.equal(high.history[0].competition.label,'핵심 타자');assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(high))),high);
const mid=pro('투수',70);mid.competition.trust=50;P.chooseRole(mid,'starter',1);for(let i=0;i<3;i++){G.advance(mid,'rest',rng(70+i));if(mid.event==='coach')G.choose(mid,'stay');}assert.ok(mid.scheduleGame>0);assert.throws(()=>P.chooseRole(mid,'closer'));const restored=G.migrate(JSON.parse(JSON.stringify(mid)));assert.deepEqual(restored,mid);
// Repeated careers exercise mid-season role changes, rest limits and stat reconciliation.
for(const role of ['starter','closer','setup','long']){const s=pro('투수',75);s.competition.trust=55;P.chooseRole(s,role,1);for(let n=0;n<5;n++){
 if(s.event){const o=s.offers.find(o=>o.renewal)||s.offers[0];if(o)G.choose(s,'accept-offer',o.id);if(s.event==='winter')G.choose(s,'skip');}
 if(!s.event){if(C.available(s))P.chooseRole(s,role,1);const r=G.simulateSeason(s,s.focus,rng(100+n));assert.ok(r.frames.every(f=>f.record.sv<=f.record.gf));}
 assert.ok(G.valid(s));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(s))),s);
 }for(const k of Object.keys(G.empty()))assert.equal(s.total[k],s.history.reduce((n,h)=>n+h[k],0));}
// Legacy trust and former meeting preferences no longer affect automatic selection.
for(const pos of ['유격수','투수']){const a=pro(pos,60),b=JSON.parse(JSON.stringify(a));a.competition.trust=0;b.competition.trust=100;assert.deepEqual(C.target(a),C.target(b));assert.equal(C.needsMeeting(a),false);C.begin(a);C.begin(b);assert.equal(C.label(a),C.label(b));}
const automatic=pro('유격수',75);automatic.competition.request.role='rotation';assert.equal(C.needsMeeting(automatic),false);const autoReport=G.simulateSeason(automatic,automatic.focus,rng(161));assert.equal(autoReport.frames.length,144);assert.ok(automatic.history[0].g>80);assert.ok(['주전','핵심 타자'].includes(automatic.history[0].competition.label));assert.ok(automatic.logs.every(t=>!t.includes('면담')&&!t.includes('신뢰')));assert.deepEqual(G.migrate(JSON.parse(JSON.stringify(automatic))),automatic);
const oldMeeting=pro('유격수',85);oldMeeting.competition.key=C.key(oldMeeting);oldMeeting.competition.trust=0;oldMeeting.competition.batRole='bench';delete oldMeeting.competition.selectionModel;C.begin(oldMeeting);assert.equal(oldMeeting.competition.batRole,'core');assert.equal(oldMeeting.competition.selectionModel,2);
const legacy=pro();delete legacy.competition;assert.ok(G.migrate(legacy).competition);const invalid=JSON.parse(JSON.stringify(high));invalid.competition.trust=101;assert.equal(G.migrate(invalid),null);
console.log('PASS: automatic selection without meetings or trust gates, pitcher preferences, batter promotion/demotion and real playing time, bullpen/rotation progression, in-season request lock, partial-save continuation, five-season reconciliation and legacy migration.');

