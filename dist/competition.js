(function(root){
'use strict';
const G=root.Game,P=root.Pitching,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const batNames={bench:'벤치',rotation:'로테이션',starter:'주전',core:'핵심 타자'},batOrder=Object.keys(batNames);
const key=s=>`${s.year}:${s.phase}:${s.history.length}:${s.team}`;
function setup(s){if(!s.competition){const level=root.World.leagues[s.league].level;s.competition={selectionModel:2,trust:clamp(45+(G.ovr(s)-level)*1.1,27,63),form:0,batRole:'bench',request:s.pos==='투수'?{role:s.pitcher.role,slot:s.pitcher.slot}:{role:'starter',slot:5},meeting:null,key:null,team:s.team,window:G.empty(),events:[],reason:'실력과 경기 성적에 따라 출전 기회가 정해져요.'};}return s.competition;}
function label(s){return s.pos==='투수'?P.roleName(s):batNames[setup(s).batRole];}
function available(s){return !s.retired&&!s.event&&s.week===1&&!s.scheduleGame&&s.military?.status!=='serving';}
function needsMeeting(){return false;}
function readiness(s,request=setup(s).request){return G.ovr(s.pos==='투수'?{...s,pitcher:{...s.pitcher,role:request.role,slot:request.slot}}:s)-root.World.leagues[s.league].level;}
function target(s){const c=setup(s),d=readiness(s),score=d+c.form*4,r=c.request;
 if(s.pos!=='투수')return {batRole:score>=28?'core':score>=-2?'starter':score>=-12?'rotation':'bench'};
 const fallback={role:s.stats[3]>=root.World.leagues[s.league].level-5?'long':'mopup',slot:5};
 if(r.role==='starter'){if(score<-5)return fallback;const best=score>=24?1:score>=16?2:score>=8?3:score>=0?4:5;return {role:'starter',slot:Math.max(r.slot,best)};}
 if(r.role==='closer'){if(score>=8)return {role:'closer',slot:5};if(score>=-4)return {role:'setup',slot:5};return fallback;}
 if(r.role==='setup'||r.role==='mopup')return score>=-4?{role:'setup',slot:5}:{role:'mopup',slot:5};
 return score>=-8?{role:'long',slot:5}:{role:'mopup',slot:5};
}
function rank(s){if(s.pos!=='투수')return batOrder.indexOf(setup(s).batRole);const p=s.pitcher;return p.role==='starter'?8-p.slot:{mopup:0,long:1,setup:2,closer:3}[p.role];}
function assign(s,next,game,reason,opening=false){const c=setup(s),from=label(s),oldRank=rank(s);
 if(s.pos==='투수'){s.pitcher.role=next.role;s.pitcher.slot=next.slot;}else c.batRole=next.batRole;
 const to=label(s);c.reason=reason;
 if(from!==to||opening){const e={game,type:opening?'opening':rank(s)>oldRank?'promotion':'demotion',from,to,trust:Math.round(c.trust),reason};c.events.push(e);c.events=c.events.slice(-20);s.logs.unshift(`${s.year} · ${game?game+'경기 평가':'시즌 기용'} | ${from} → ${to}. ${reason}`);s.logs=s.logs.slice(0,30);}
}
function begin(s){const c=setup(s),k=key(s);if(c.key===k&&c.selectionModel===2)return;c.selectionModel=2;
 if(c.team!==s.team)c.team=s.team;
 c.key=k;c.window=G.empty();c.events=[];c.form=0;
 assign(s,target(s),s.scheduleGame||0,'현재 실력과 최근 성적에 따라 시즌 기용을 정했습니다.',true);
}
function request(s,role='starter',slot=5){if(!available(s))throw Error('진로 결정을 마친 뒤 시즌 시작 전에 희망 보직을 선택할 수 있어요.');
 if(s.pos==='투수'&&(!P.roles[role]||!Number.isInteger(slot)||slot<1||slot>5)||s.pos!=='투수'&&!['starter','rotation'].includes(role))throw Error('요청할 역할을 확인해 주세요.');
 const c=setup(s);c.selectionModel=2;c.request={role,slot};c.meeting=key(s);
 if(c.team!==s.team)c.team=s.team;
 c.key=key(s);c.window=G.empty();c.events=[];c.form=0;
 const allocation=target(s);
 assign(s,allocation,0,'희망 보직을 반영했습니다. 실제 기용은 실력과 최근 성적으로 정해집니다.',true);
 if(s.pos==='투수')s.pitcher.decision=P.key(s);
 return {requested:s.pos==='투수'?(role==='starter'?slot+'선발':P.roles[role].name):(role==='rotation'?'로테이션':'주전'),assigned:label(s),trust:Math.round(c.trust),reason:c.reason};
}
function record(s,line){const c=setup(s);for(const k of Object.keys(c.window))c.window[k]+=line[k]||0;}
function review(s){const c=setup(s),w=c.window,d=readiness(s);let form=0;
 if(s.pos==='투수'&&w.outs>=6)form=clamp((3.8-w.er*27/w.outs)*.8+(w.sv+w.hld)*.18-w.bs*.25,-4,4);
 else if(s.pos!=='투수'&&w.ab>=12)form=clamp((w.h/w.ab-.26)*14+((w.h+w.bb)/(w.ab+w.bb)-.33)*12+w.hr*.18+w.sb*.08-w.errors*.08,-4,4);
 c.form=Math.round(form*10)/10||0;c.window=G.empty();
 if(s.scheduleGame%24!==0)return;
 const wanted=target(s);if(s.pos!=='투수'){const current=batOrder.indexOf(c.batRole),dest=batOrder.indexOf(wanted.batRole);wanted.batRole=batOrder[current+Math.sign(dest-current)];}
 else if(s.pitcher.role==='starter'&&wanted.role==='starter')wanted.slot=s.pitcher.slot+Math.sign(wanted.slot-s.pitcher.slot);
 assign(s,wanted,s.scheduleGame,form>1?'최근 활약과 훈련 성과에 따라 출전 기회를 조정했습니다.':form<-1?'최근 부진으로 기용 계획을 다시 평가했습니다.':'현재 실력과 꾸준함을 반영해 기용 계획을 평가했습니다.');
}
function batterChance(s){const c=setup(s);return clamp(({bench:.23,rotation:.55,starter:.84,core:.97}[c.batRole]),.1,.99);}
function snapshot(s){const c=setup(s);return {trust:Math.round(c.trust),form:c.form,label:label(s),requested:s.pos==='투수'?(c.request.role==='starter'?c.request.slot+'선발':P.roles[c.request.role].name):(c.request.role==='rotation'?'로테이션':'주전'),reason:c.reason};}
function valid(s){const c=s?.competition;const str=(x,n)=>typeof x==='string'&&x.length<=n;
 const event=e=>e&&Number.isInteger(e.game)&&e.game>=0&&e.game<=144&&['opening','promotion','demotion'].includes(e.type)&&str(e.from,40)&&str(e.to,40)&&str(e.reason,200)&&Number.isFinite(e.trust)&&e.trust>=0&&e.trust<=100;
 const snap=v=>v&&Number.isFinite(v.trust)&&v.trust>=0&&v.trust<=100&&Number.isFinite(v.form)&&Math.abs(v.form)<=4&&str(v.label,40)&&str(v.requested,40)&&str(v.reason,200)&&Array.isArray(v.events)&&v.events.length<=20&&v.events.every(event);
 if(Array.isArray(s?.history)&&s.history.some(h=>h.competition!==undefined&&!snap(h.competition)))return false;
 if(s?.lastReport?.competition!==undefined&&!snap(s.lastReport.competition))return false;
 if(c===undefined)return true;
 return !!c&&Number.isFinite(c.trust)&&c.trust>=0&&c.trust<=100&&Number.isFinite(c.form)&&Math.abs(c.form)<=4&&Object.hasOwn(batNames,c.batRole)&&c.request&&(s.pos==='투수'?!!P.roles[c.request.role]:['starter','rotation'].includes(c.request.role))&&Number.isInteger(c.request.slot)&&c.request.slot>=1&&c.request.slot<=5&&(c.meeting===null||str(c.meeting,200))&&(c.key===null||str(c.key,200))&&str(c.team,100)&&str(c.reason,200)&&c.window&&Object.keys(G.empty()).every(k=>Number.isInteger(c.window[k])&&c.window[k]>=0)&&Array.isArray(c.events)&&c.events.length<=20&&c.events.every(e=>e&&Number.isInteger(e.game)&&e.game>=0&&e.game<=144&&['opening','promotion','demotion'].includes(e.type)&&str(e.from,40)&&str(e.to,40)&&str(e.reason,200)&&Number.isFinite(e.trust)&&e.trust>=0&&e.trust<=100);
}
const createBefore=G.create;G.create=(...args)=>{const s=createBefore(...args);setup(s);return s;};
const simulateBefore=G.simulateSeason;G.simulateSeason=(s,...args)=>{if(!s.event&&!s.retired&&s.military?.status!=='serving')begin(s);const report=simulateBefore(s,...args);report.competition={...snapshot(s),events:JSON.parse(JSON.stringify(s.competition.events))};const h=s.history.at(-1);if(h&&h.year===report.year&&h.team===report.team)h.competition=JSON.parse(JSON.stringify(report.competition));return report;};
const migrateBefore=G.migrate;G.migrate=s=>{const v=migrateBefore(s);if(!v)return null;setup(v);return valid(v)?v:null;};
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
P.chooseRole=(s,role,slot=5)=>request(s,role,slot);
root.Competition={batNames,setup,key,label,available,needsMeeting,readiness,target,begin,request,record,review,batterChance,snapshot,valid};
if(typeof module!=='undefined')module.exports=root.Competition;
})(globalThis);
