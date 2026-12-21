(function(root){
'use strict';
const policies={
 KBO:{country:'대한민국',gold:'KBO 골든글러브',mvp:'KBO MVP',mode:'overall'},
 MLB:{country:'미국',gold:'MLB 골드글러브',mvp:'MLB MVP',mode:'defense'},
 NPB:{country:'일본',gold:'NPB 골든글러브',mvp:'NPB MVP',mode:'defense'},
 CPBL:{country:'대만',gold:'CPBL 골든글러브',mvp:'CPBL MVP',mode:'defense'},
 LIDOM:{country:'도미니카공화국',gold:'LIDOM 골든글러브 · 게임상',mvp:'LIDOM MVP',mode:'defense',custom:true},
 ABL:{country:'호주',gold:'ABL 올해의 수비수',mvp:'ABL 헬름스 MVP',mode:'defense'}
};
function requirements(s,h,kind='mvp'){
 const pitcher=root.Game.isPitcher(s),relief=pitcher&&h.pitching&&h.pitching.role!=='starter',scale=h.kind==='winter'?3:1,mode=policies[h.league]?.mode||'overall';
 if(kind==='gold'&&mode==='defense'&&s.pos==='지명타자')return {applicable:false,eligible:false,items:[],reason:'지명타자는 이 수비상의 대상이 아닙니다.'};
 const items=[],add=(stat,label,unit,base)=>{const current=h[stat]||0,required=Math.ceil(base/scale);items.push({stat,label,unit,current,required,missing:Math.max(0,required-current)});};
 if(pitcher){if(relief){add('g','등판','경기',35);add('outs','투구 이닝','이닝',135);}else add('outs','투구 이닝','이닝',324);}else{add('g','출장','경기',90);add('ab','타수','타수',300);}
 if(kind==='gold'&&mode==='defense')add('chances','수비 기회','회',pitcher?relief?15:30:250);
 return {applicable:true,eligible:items.every(i=>i.missing===0),items,reason:''};
}
function measure(s,h){const p=policies[h.league];if(!p)return {trophies:[],eligible:false};
 const G=root.Game,pitcher=G.isPitcher(s),winter=h.kind==='winter',scale=winter?3:1,level=root.World.leagues[h.league].level,q=h.rating??G.ovr(s),era=h.outs?h.er*27/h.outs:99,avg=h.ab?h.h/h.ab:0,fielding=h.chances?1-h.errors/h.chances:0;
 const relief=pitcher&&h.pitching&&h.pitching.role!=='starter';
 const qualified=requirements(s,h,'mvp').eligible;
 const offense=pitcher?relief?h.k*scale*.13+((h.sv||0)*1.1+(h.hld||0)*.75)*scale+(3.8-era)*16+(q-level)*.6+h.outs*scale/60:h.k*scale*.12+h.w*scale*1.3+(4.5-era)*12+(q-level)*.6:(avg-.24)*160+h.hr*scale*.65+h.rbi*scale*.12+h.sb*scale*.18+(h.bb||0)*scale*.07+(q-level)*.35;
 const defense=s.stats[4]*.65+s.stats[5]*.1+(fielding-.95)*300+5;
 const goldEligible=requirements(s,h,'gold').eligible;
 const goldScore=p.mode==='overall'?offense:defense,goldTarget=p.mode==='overall'?(pitcher?65:48):84,mvpTarget=pitcher?88:75;
 return {eligible:qualified,goldEligible,scores:{gold:goldScore,mvp:offense},targets:{gold:goldTarget,mvp:mvpTarget}};
}
function evaluate(s,h,rand=Math.random){if(root.AwardRace)return root.AwardRace.evaluate(s,h,rand);const result=measure(s,h),p=policies[h.league],trophies=[];if(!p)return {trophies,eligible:false};if(result.goldEligible&&result.scores.gold>=result.targets.gold+rand()*10)trophies.push({type:'gold',label:p.gold+' · '+s.pos,league:h.league,year:h.year,pos:s.pos});if(result.eligible&&result.scores.mvp>=result.targets.mvp+rand()*12)trophies.push({type:'mvp',label:p.mvp,league:h.league,year:h.year,pos:s.pos});return {...result,trophies};}
function awardSeason(s,h,rand){if(h.honorsEvaluated)return;const result=evaluate(s,h,rand);h.honorsEvaluated=true;h.trophies=result.trophies;if(result.race)h.awardRace=result.race;if(result.otherAward){h.award=result.otherAward;s.awards++;s.logs.unshift(`${h.year} · ${h.team} | ${h.award} 수상!`);s.logs=s.logs.slice(0,30);}if(!h.trophies.length)return;
 h.award=h.trophies.map(t=>t.label).join(' · ');s.awards+=h.trophies.length;
 for(const t of h.trophies){s.logs.unshift(`${h.year} · ${h.team} | ${t.label} 수상!`);s.logs=s.logs.slice(0,30);}
}
function list(s){return s.history.flatMap(h=>(h.trophies||[]).map(t=>({...t,team:h.team})));}
function tally(s){const all=list(s);return {gold:all.filter(t=>t.type==='gold').length,mvp:all.filter(t=>t.type==='mvp').length};}
function valid(s){if(root.AwardRace&&!root.AwardRace.valid(s))return false;return (s?.history||[]).every(h=>h.trophies===undefined||Array.isArray(h.trophies)&&h.trophies.length<=2&&new Set(h.trophies.map(t=>t.type)).size===h.trophies.length&&h.trophies.every(t=>t&&['gold','mvp'].includes(t.type)&&!!policies[h.league]&&t.league===h.league&&t.year===h.year&&typeof t.pos==='string'&&Object.hasOwn(root.Game.positions,t.pos)&&typeof t.label==='string'&&t.label.length<100));}
root.Honors={policies,requirements,measure,evaluate,awardSeason,list,tally,valid};
if(typeof module!=='undefined')module.exports=root.Honors;
})(globalThis);
