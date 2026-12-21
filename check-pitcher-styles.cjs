const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('./check-season-experience.cjs');
const P=require('./dist/pitcher-styles.js'),G=Game,clone=s=>JSON.parse(JSON.stringify(s));
const UI={},store=new Map(),localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
vm.runInNewContext(fs.readFileSync('dist/onboarding-ui.js','utf8'),{UI,Game:G,Origins,PitcherStyles:P,localStorage});
const pools={};
for(const group of Object.keys(P.groups)){
 const d={name:'보직별 후보',pos:'투수',pitchRole:group,region:'서울',school:G.schools.서울[0]};
 for(let n=0;n<25;n++){
  UI.makeCandidates(d);const rows=Object.values(d.candidates);assert.equal(rows.length,3);pools[group]=rows.map(s=>s.pitchStyle).sort();
  for(const s of rows){const e=P.entry(s);assert.equal(e.group,group);assert.equal(s.stats.reduce((a,b)=>a+b,0),256);assert.deepEqual(s.focus,e.focus);assert.deepEqual(G.mainStats(s),e.focus);assert.equal(new Set(e.focus).size,2);assert.ok(e.focus.every(i=>s.stats[i]>Math.max(...s.stats.filter((_,j)=>!e.focus.includes(j)))));assert.equal(P.group(s.competition.request.role),group);assert.ok(G.valid(s));assert.deepEqual(G.migrate(clone(s)),s);}
 }
}
assert.notDeepEqual(pools.starter,pools.relief);assert.notDeepEqual(pools.relief,pools.closer);assert.ok(!P.options('closer').some(v=>v.type==='stamina'));assert.ok(P.options('long').some(v=>v.name==='마당쇠'));
const d={name:'보직 전환',pos:'투수',pitchRole:'starter',region:'서울',school:G.schools.서울[0]},s=P.createCandidate(d,'velocity');s.history.push({...G.empty(),year:2026,age:16,team:s.team,league:'HS',kind:'regular'});s.age=17;s.year=2027;
const oldStats=[...s.stats],oldFocus=[...s.focus],oldStyle=s.pitchStyle;Pitching.chooseRole(s,'closer');assert.deepEqual(s.focus,oldFocus);assert.equal(s.pitchStyle,oldStyle);
const event=CareerStory.prepare(s);assert.equal(event.id,'focus-role');assert.equal(P.catalog[event.target.style].group,'closer');const preset=P.options(s).find(v=>v.type==='breaking');CareerStory.choose(s,event.key,'accept',preset.focus,preset.key);assert.equal(s.pitchStyle,preset.key);assert.deepEqual(s.focus,[1,2]);assert.deepEqual(s.stats,oldStats);assert.ok(G.migrate(clone(s)));assert.throws(()=>CareerStory.choose(s,event.key,'accept',preset.focus));
const legacy=G.create('기존 투수','투수','control');assert.equal(legacy.pitchStyle,undefined);assert.ok(G.migrate(clone(legacy)));const bad=clone(s);bad.pitchStyle='closer:stamina';assert.equal(G.migrate(bad),null);const bat=G.create('타자','포수','slugger');bat.pitchStyle='closer:velocity';assert.equal(G.migrate(bat),null);
UI.rememberCreation({...d,name:'설정 유지',jersey:0,nationality:'KR',startCountry:'KR',pitchRole:'closer'});assert.equal(UI.creationPreferences().pitchRole,'closer');
for(const group of Object.keys(P.groups)){const player=P.createCandidate({...d,pitchRole:group},P.options(group)[0].type);let seed=34;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);G.simulateSeason(player,player.focus,rand);assert.ok(G.valid(player));assert.deepEqual(G.migrate(clone(player)),player);assert.equal(P.entry(player).group,group);}
console.log('PASS: distinct starter/relief/closer archetypes, two leading stats/equal budgets, long-relief option, role requests, no automatic focus changes, coach-only transitions, complete seasons, legacy saves and creation preferences.');
