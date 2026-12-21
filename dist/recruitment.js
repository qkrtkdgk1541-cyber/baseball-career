(function(root){
'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=id=>{let n=[...String(id)].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,7);n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return (n^(n>>>16))>>>0;};
function clubProfile(league,team){const h=hash(league+':'+team.id);return {budget:.72+(h%661)/1000,strategy:h%3===0?'유망주 육성':h%3===1?'즉시 전력':'균형 영입',needIndex:(h>>>5)%6};}
function potential(s,G){return Math.max(G.ovr(s),Math.round(s.potential.reduce((n,v,i)=>n+v*G.profile(s).weights[i]/100,0)));}
function evaluate(s,G){const current=G.ovr(s),pot=potential(s,G),last=[...s.history].reverse().find(h=>h.kind==='regular'),prev=s.history.filter(h=>h.kind==='regular').at(-2);const growth=last?.rating!==undefined&&prev?.rating!==undefined?last.rating-prev.rating:Math.max(0,current-(s.lastReport?.beforeOvr??current));let form=0;
 if(last){const level=root.World.leagues[last.league].level;if(G.isPitcher(s))form=last.outs?clamp((4.5-last.er*27/last.outs)*1.2+(last.sv||0)*.035+(last.hld||0)*.025,-5,5): -3;else form=last.ab?clamp((last.h/last.ab-.26)*25+((last.h+(last.bb||0))/(last.ab+(last.bb||0))-.33)*15+last.hr/15-1,-5,5):-3;form*=level/77;}
 return {current,potential:pot,growth:Math.round(growth*10)/10||0,form:Math.round(form*10)/10||0,young:s.age<=24};
}
function entry(s,league,e){if(league==='MLB'){if(e.current>=74)return 'MLB';if(e.current>=65)return 'AAA';if(e.current>=55)return 'AA';if(e.young&&e.current>=35&&e.potential>=58||e.current>=45)return 'A';return null;}
 const floor={KBO:45,NPB:61,CPBL:43,LIDOM:48,ABL:35}[league];
 if(e.current>=floor)return league;
 if(e.young&&['KBO','CPBL'].includes(league)&&e.current>=floor-5&&e.potential>=68)return league;
 return null;}
function quote(s,league,team,G,e=evaluate(s,G)){const marketLeague=root.World.teams.MLB.some(t=>t.id===team.id)?'MLB':league;const p=clubProfile(marketLeague,team),agePremium=e.young?1+Math.max(0,e.potential-e.current)/100:1;const fit=1+(s.stats[p.needIndex]-e.current)/250;return Math.max(100000,Math.round(G.salaryFor(s,league)*p.budget*agePremium*fit*(1+clamp(e.growth,-4,8)/60)/100000)*100000);}
function generate(s,context,rand,G){const W=root.World,e=evaluate(s,G),candidates=[];const leagues=context==='winter'?W.winterLeagues:context==='school'?[...W.mainLeagues,...W.winterLeagues]:W.mainLeagues;
 for(const league of leagues){const stage=entry(s,league,e);if(!stage)continue;for(const team of W.teams[league]){const p=clubProfile(league,team),level=W.leagues[stage].level,development=['A','AA'].includes(stage)||p.strategy==='유망주 육성';const score=e.current+e.form+clamp(e.growth,-3,7)*.7+(development&&e.young?(e.potential-e.current)*.26:0);const probability=clamp(.035+(score-level+8)/130+(root.CareerFactors?.setup(s).reputation||0)/1800,.015,.45);if(rand()<probability)candidates.push(makeOffer(s,league,stage,team,G,e,false));}}
 const isPro=s.league!=='HS'&&!W.winterLeagues.includes(s.league);
 if(context==='market'&&isPro){const league=s.orgId?'MLB':s.league,team=W.teams[league].find(t=>t.id===(s.orgId||s.teamId));if(team){const stage=league==='MLB'?(entry(s,league,e)||s.league):s.league;const renewal=makeOffer(s,league,stage,team,G,e,true);const i=candidates.findIndex(o=>o.league===league&&o.teamId===team.id);if(i>=0)candidates.splice(i,1);candidates.unshift(renewal);}}
 // A graduating player receives a trial offer only from a level they already qualify for.
 if(context==='draft'&&!candidates.length){const choices=W.mainLeagues.map(k=>({k,stage:entry(s,k,e)})).filter(v=>v.stage).sort((a,b)=>W.leagues[a.stage].level-W.leagues[b.stage].level);if(choices.length){const c=choices[0],team=W.teams[c.k][hash(s.name+s.year)%W.teams[c.k].length];candidates.push(makeOffer(s,c.k,c.stage,team,G,e,false));}}
 const selected=[];for(const offer of candidates)if(selected.length<6&&selected.filter(o=>o.league===offer.league).length<2)selected.push(offer);for(const offer of candidates)if(selected.length<6&&!selected.includes(offer))selected.push(offer);return selected;
}
function makeOffer(s,league,stage,team,G,e,renewal){const p=clubProfile(league,team);return {id:s.year+'-'+league+'-'+team.id,league,entryLeague:stage,teamId:team.id,salary:quote(s,stage,team,G,e),year:s.year,winter:!!root.World.leagues[league].winter,renewal,strategy:p.strategy,budget:p.budget,evaluation:{...e},reason:(renewal?'현 소속팀 재계약 · ':p.strategy+' · ')+(stage==='A'?'구단 스카우트 평가에 따른 마이너 육성 계약':e.current>=root.World.leagues[stage].level?'현재 실력과 해당 리그에서의 경쟁력 평가':'연령·성장 여지를 고려한 영입')};}
root.Recruitment={clubProfile,potential,evaluate,entry,quote,generate};if(typeof module!=='undefined')module.exports=root.Recruitment;
})(globalThis);
