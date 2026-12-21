(function(root){
'use strict';
const G=root.Game,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const pitches={four:{name:'포심 패스트볼',kind:'속구',k:.008,walk:-.004,run:0},sinker:{name:'싱커',kind:'속구',k:-.006,walk:0,run:-.014},slider:{name:'슬라이더',kind:'변화구',k:.025,walk:.007,run:-.003},curve:{name:'커브',kind:'변화구',k:.018,walk:.012,run:-.006},change:{name:'체인지업',kind:'완급',k:.012,walk:.003,run:-.01},splitter:{name:'스플리터',kind:'완급',k:.024,walk:.014,run:-.012}};
const directions={balanced:{name:'스프레이',detail:'타구를 고르게 보내며 컨택과 장타의 균형을 유지합니다.',hit:0,hr:0},pull:{name:'당겨치기',detail:'장타 확률이 높아지는 대신 안타 확률이 소폭 낮아집니다.',hit:-.009,hr:.018},opposite:{name:'밀어치기',detail:'안타 확률이 높아지는 대신 홈런 확률이 낮아집니다.',hit:.014,hr:-.02}};
const approaches={balanced:{name:'균형',detail:'공격성과 선구안의 균형을 유지합니다.',k:0,bb:0,hit:0,hr:0},aggressive:{name:'공격적',detail:'장타를 노리지만 삼진이 늘고 볼넷이 줄어듭니다.',k:.025,bb:-.025,hit:-.004,hr:.01},patient:{name:'신중한',detail:'볼넷과 출루를 노리는 대신 장타 기회가 소폭 줄어듭니다.',k:-.012,bb:.025,hit:.003,hr:-.005}};
const key=s=>`season:${s.history.length}`;
function setup(s){if(s.technique)return s.technique;
 if(s.pos==='투수'){const defaults={velocity:{four:55,slider:40,change:35},breaking:{four:40,slider:55,curve:48},control:{four:48,change:48,slider:40},stamina:{sinker:48,change:42,curve:40}},known={...(defaults[s.type]||defaults.control)};s.technique={kind:'pitching',known,active:Object.keys(known),training:s.type==='breaking'?'slider':Object.keys(known)[0],learned:null,usage:{},season:null};}
 else s.technique={kind:'batting',direction:'balanced',approach:'balanced',familiarity:{'balanced:balanced':60},season:null};
 return s.technique;
}
function editable(s){return !s.retired&&!s.event&&s.week===1&&!s.scheduleGame&&s.military?.status!=='serving';}
function configurePitch(s,active,training){const t=setup(s);if(s.pos!=='투수'||!editable(s)||!Array.isArray(active)||active.length<2||active.length>4||new Set(active).size!==active.length||!active.every(id=>Object.hasOwn(t.known,id))||!active.includes(training))throw Error('시즌 시작 전에 보유 구종 2~4개와 그중 집중 훈련할 한 구종을 선택해 주세요.');t.active=[...active];t.training=training;}
function learn(s,id){const t=setup(s);if(s.pos!=='투수'||!editable(s)||!pitches[id]||Object.hasOwn(t.known,id)||t.learned===key(s))throw Error('새 구종은 시즌 시작 전에 한 시즌당 하나만 배울 수 있어요.');t.known[id]=25;t.learned=key(s);note(s,`${pitches[id].name}을 배우기 시작했다. 실전 운용 전 숙련도를 쌓아야 한다.`);}
function configureBat(s,direction,approach){const t=setup(s);if(s.pos==='투수'||!editable(s)||!directions[direction]||!approaches[approach])throw Error('타격 성향은 시즌 시작 전에 선택할 수 있어요.');t.direction=direction;t.approach=approach;t.familiarity[direction+':'+approach]??=35;}
function note(s,text){s.logs.unshift(`${s.year} · ${text}`);s.logs=s.logs.slice(0,30);}
function train(s,rand){const t=setup(s);if(t.season!==key(s)){t.season=key(s);if(t.kind==='pitching')t.usage={};}
 const age=s.age<25?1:s.age<31?.65:.35;
 if(t.kind==='pitching'){if(rand()<.8)t.known[t.training]=Math.min(99,t.known[t.training]+(.3+rand()*.7)*age);}
 else{const k=t.direction+':'+t.approach;t.familiarity[k]=Math.min(99,t.familiarity[k]+(1+rand())*age);}
}
function pitch(s,same,level,rand){const t=setup(s);let choice=t.active[0],total=0;const weighted=t.active.map(id=>{const w=1+t.known[id]/100+(id==='change'&&!same||id==='slider'&&same?.35:0);total+=w;return {id,w};});let roll=rand()*total;for(const row of weighted){roll-=row.w;if(roll<=0){choice=row.id;break;}}
 const p=pitches[choice],mastery=t.known[choice],quality=(mastery-Math.max(40,level*.85))/100;
 t.usage[choice]=(t.usage[choice]||0)+1;t.known[choice]=Math.min(99,mastery+.012*(s.age<30?1:.5));
 return {id:choice,k:p.k+quality*.06,walk:p.walk-quality*.025,run:p.run-quality*.035+(choice==='change'&&!same?-.008:choice==='slider'&&!same?.005:0)};
}
function batEffects(s){const t=setup(s),d=directions[t.direction],a=approaches[t.approach],skill=t.familiarity[t.direction+':'+t.approach],adapt=clamp((55-skill)/100,0,.3);return {hit:d.hit+a.hit-adapt*.025,hr:d.hr+a.hr,k:a.k+adapt*.02,bb:a.bb-adapt*.01};}
function batting(s,level,games,rand){const r=G.empty(),effects=batEffects(s);r.g=games;const pa=games*(3+Math.floor(rand()*2)),strike=clamp(.17+(level-s.stats[0])*.001+(level-s.stats[2])*.001+effects.k,.04,.35),walk=clamp(.055+(s.stats[2]-level)*.0014+effects.bb,.02,.2),hit=clamp(.245+(s.stats[0]-level)*.003+(s.stats[2]-level)*.001+(root.CareerFactors?.performance(s)||0)*.006+effects.hit,.12,.43);
 for(let i=0;i<pa;i++){const pressure=!!root.Clutch&&rand()<.28,bonus=pressure?root.Clutch.adjustment(s,level):0;if(rand()<walk+bonus*.25){r.bb++;if(pressure)root.Clutch.bat(s,'walk');continue;}r.ab++;if(rand()<strike-bonus*.5){r.k++;if(pressure)root.Clutch.bat(s,'k');continue;}if(rand()<clamp((hit+bonus)/(1-strike),.1,.7)){r.h++;if(pressure)root.Clutch.bat(s,'hit');if(rand()<clamp((s.stats[1]-level+30)/170+effects.hr,.02,.36))r.hr++;}else if(pressure)root.Clutch.bat(s,'out');}
 r.rbi=r.hr;for(let i=0;i<r.hr;i++)if(rand()<.55)r.rbi+=1+Math.floor(rand()*3);for(let i=0;i<r.h-r.hr;i++)if(rand()<.35)r.rbi+=1+(rand()<.15?1:0);
 for(let i=0;i<r.h-r.hr;i++)if(rand()<s.stats[3]/220&&rand()<clamp(.55+(s.stats[3]-level)*.006,.25,.95))r.sb++;
 r.chances=games*G.profile(s).defense;const error=clamp(.055-(s.stats[4]-level)*.001-(s.stats[5]-level)*.0002,.004,.14);for(let i=0;i<r.chances;i++)if(rand()<error)r.errors++;
 return r;
}
function snapshot(s){return JSON.parse(JSON.stringify(setup(s)));}
function validTechnique(t,pitcher){if(!t||t.kind!==(pitcher?'pitching':'batting')||!(t.season===null||typeof t.season==='string'&&t.season.length<50))return false;
 if(pitcher)return t.known&&typeof t.known==='object'&&!Array.isArray(t.known)&&Object.keys(t.known).length>=2&&Object.keys(t.known).length<=6&&Object.entries(t.known).every(([id,n])=>!!pitches[id]&&Number.isFinite(n)&&n>=1&&n<=99)&&Array.isArray(t.active)&&t.active.length>=2&&t.active.length<=4&&new Set(t.active).size===t.active.length&&t.active.every(id=>Object.hasOwn(t.known,id))&&t.active.includes(t.training)&&(t.learned===null||typeof t.learned==='string'&&t.learned.length<50)&&t.usage&&typeof t.usage==='object'&&!Array.isArray(t.usage)&&Object.entries(t.usage).every(([id,n])=>Object.hasOwn(t.known,id)&&Number.isSafeInteger(n)&&n>=0);
 return !!directions[t.direction]&&!!approaches[t.approach]&&t.familiarity&&typeof t.familiarity==='object'&&!Array.isArray(t.familiarity)&&Object.keys(t.familiarity).length<=9&&Object.entries(t.familiarity).every(([k,n])=>{const[d,a]=k.split(':');return !!directions[d]&&!!approaches[a]&&Number.isFinite(n)&&n>=1&&n<=99;})&&Object.hasOwn(t.familiarity,t.direction+':'+t.approach);
}
function valid(s){if(!s)return false;return (s.technique===undefined||validTechnique(s.technique,s.pos==='투수'))&&(!Array.isArray(s.history)||s.history.every(h=>(h.technique===undefined||validTechnique(h.technique,s.pos==='투수'))&&(h.techniqueBefore===undefined||validTechnique(h.techniqueBefore,s.pos==='투수'))));}
const simulateBefore=G.simulateSeason;G.simulateSeason=(s,...args)=>{const before=snapshot(s),report=simulateBefore(s,...args),h=s.history.at(-1);if(h&&h.year===report.year&&h.team===report.team)h.techniqueBefore=before;return report;};
const createBefore=G.create;G.create=(...args)=>{const s=createBefore(...args);setup(s);return s;};
const migrateBefore=G.migrate;G.migrate=s=>{const v=migrateBefore(s);if(!v)return null;setup(v);return valid(v)?v:null;};
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
root.Technique={pitches,directions,approaches,key,setup,editable,configurePitch,learn,configureBat,train,pitch,batEffects,batting,snapshot,valid};
if(typeof module!=='undefined')module.exports=root.Technique;
})(globalThis);
