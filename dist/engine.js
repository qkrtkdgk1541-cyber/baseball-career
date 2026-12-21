(function(root){
'use strict';
const names=['컨택','파워','선구안','주루','수비','멘탈'],pitchingNames=['구속','구위','제구','체력','수비','멘탈'];
const B=root.BatterTypes||(typeof require==='function'?require('./batter-types.js'):null);
const W=root.World||(typeof require==='function'?require('./world.js'):null);
if(!W.teams.MLB.length&&typeof require==='function')require('./mlb-clubs.js');
const schools=W.schools;
const R=root.Recruitment||(typeof require==='function'?require('./recruitment.js'):null);
const recruitmentApi=()=>({ovr,profile,isPitcher,salaryFor});
function potentialRating(s){return R.potential(s,recruitmentApi());}
function prepareOffers(s,context,rand=Math.random){const offers=R.generate(s,context,rand,recruitmentApi());s.offers=root.Contracts?root.Contracts.prepare(s,context,rand,offers):offers;return s.offers;}
// Recalibrate old private ceilings once; preserve all earned stats and reports.
function upgradeGrowth(s){if(s.growthModel===2)return true;if(s.growthModel!==undefined)return false;if(!Array.isArray(s.potential)||s.potential.length!==6||!s.potential.every(n=>Number.isInteger(n)&&n>=1&&n<=99))return false;s.potential=s.potential.map((n,i)=>{const start=Math.max(n,Math.ceil(s.stats[i]));return Math.min(99,Math.round(start+(99-start)*.6));});s.growthModel=2;return true;}
function growthRate(s){return root.Development.rate(s);}
function growthRoom(s,i){const v=s.stats[i],stage=v<70?1:v<85?.85:v<94?.65:.45;return stage*(v>=(s.potential?.[i]??99)?.75:1);}
// Carry sub-point training forward: small gains must not disappear between blocks or saves.
function gainStat(s,i,n,rand){s.growthCarry??=Array(6).fill(0);const before=s.stats[i],progress=s.growthCarry[i]+n,gain=Math.floor(progress+1e-9);s.stats[i]=clamp(before+gain,1,99);s.growthCarry[i]=s.stats[i]===99?0:Math.max(0,progress-gain);return s.stats[i]-before;}
function integerState(s){if(s.statModel===2)return true;if(s.statModel!==undefined||!Array.isArray(s.stats)||s.stats.length!==6||!s.stats.every(n=>Number.isFinite(n)&&n>=1&&n<=99))return false;s.stats=s.stats.map(Math.round);const roundReport=r=>{if(r)for(const k of ['before','after'])if(Array.isArray(r[k]))r[k]=r[k].map(Math.round);};roundReport(s.lastReport);for(const h of s.history||[])roundReport(h.growth);s.statModel=2;return true;}
function ensurePotential(s){if(!s.potential)s.potential=s.stats.map((n,i)=>Math.min(99,Math.max(Math.ceil(n),Math.round(55+(s.growthTraits[i]-.65)*55))));}

// Weights sum to 100. Rating governs selection, scouting and promotion.
const positions={
 '투수':{weights:[20,25,30,15,3,7],hint:'제구 · 구위 · 구속',defense:2},
 '포수':{weights:[18,15,12,3,35,17],hint:'수비 · 컨택 · 멘탈',defense:9},
 '1루수':{weights:[27,35,20,3,10,5],hint:'파워 · 컨택 · 선구안',defense:6},
 '2루수':{weights:[23,8,12,22,28,7],hint:'수비 · 컨택 · 주루',defense:10},
 '3루수':{weights:[23,27,12,5,25,8],hint:'파워 · 수비 · 컨택',defense:7},
 '유격수':{weights:[18,7,10,23,35,7],hint:'수비 · 주루 · 컨택',defense:11},
 '좌익수':{weights:[25,28,15,15,12,5],hint:'파워 · 컨택 · 선구안',defense:5},
 '중견수':{weights:[20,10,10,28,27,5],hint:'주루 · 수비 · 컨택',defense:8},
 '우익수':{weights:[22,27,13,10,23,5],hint:'파워 · 수비 · 컨택',defense:6},
 '지명타자':{weights:[30,35,25,3,0,7],hint:'파워 · 컨택 · 선구안',defense:0},
 '외야수':{weights:[23,23,13,19,17,5],hint:'컨택 · 파워 · 주루',defense:6}
};
const selectablePositions=Object.keys(positions).filter(p=>p!=='외야수');
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const empty=()=>({ab:0,h:0,hr:0,rbi:0,sb:0,g:0,outs:0,er:0,k:0,bb:0,w:0,l:0,chances:0,errors:0,gs:0,gf:0,sv:0,hld:0,bs:0});
const isPitcher=s=>s.pos==='투수',statNames=s=>isPitcher(s)?pitchingNames:names;
function profile(s){if(isPitcher(s)&&root.Pitching)return root.Pitching.profile(s);return positions[s.pos]||positions['외야수'];}
function ovr(s){return Math.round(s.stats.reduce((v,n,i)=>v+n*profile(s).weights[i]/100,0));}
function create(name,pos,type,region='서울',school=schools[region]?.[0]){
 if(!selectablePositions.includes(pos)||!schools[region]?.includes(school))throw Error('지역·학교·포지션을 확인해 주세요.');
 if(!(pos==='투수'?['velocity','breaking','control','stamina']:B.types(pos)).includes(type))throw Error('선수 유형을 확인해 주세요.');
 let stats=[43,40,38,43,42,42];
 if(type==='slugger'){stats[1]+=10;stats[0]+=6;stats[3]-=8}else if(type==='contact'){stats[0]+=10;stats[2]+=6;stats[1]-=8}else if(type==='speed'){stats[3]+=10;stats[4]+=6;stats[1]-=8}else if(type==='velocity'){stats[0]+=12;stats[1]+=4;stats[2]-=8}else if(type==='breaking'){stats[1]+=12;stats[2]+=6;stats[0]-=10}else if(type==='control'){stats[2]+=12;stats[5]+=4;stats[0]-=8}else{stats[3]+=10;stats[2]+=6;stats[1]-=8}
 if(pos!=='투수')stats=[...B.catalog[type].stats];
 return {version:3,name:name.trim().slice(0,16)||'김루키',pos,type,region,school,age:16,year:2026,week:1,league:'HS',team:school,teamId:null,orgId:null,phase:'regular',mainContract:null,stats,scout:0,history:[],logs:[`${region} ${school} 야구부에 입부했다. ${pos}, 등번호 27번. 나의 이야기가 시작된다.`],season:empty(),total:empty(),event:null,retired:false,injury:0,awards:0};
}
function log(s,t){s.logs.unshift(t);s.logs=s.logs.slice(0,30)}
const shopItems=[{id:'gear',icon:'🧤',name:'맞춤 야구 장비',description:'포지션에 맞춘 장비와 기본기 훈련',cost:2500000,gain:1},{id:'coach',icon:'⚾',name:'개인 코칭 프로그램',description:'집중 능력치 전문 코치와 훈련',cost:8000000,gain:2},{id:'camp',icon:'🏟️',name:'프리미엄 트레이닝 캠프',description:'전문 시설에서 집중 육성',cost:30000000,gain:3}];
function shopBalance(s){return Math.max(0,s.careerEarnings-(s.shopSpent||0));}
function shopSeason(s){return `season:${s.history.length}`;}
function purchase(s,id){
 if(root.MarketShop)return root.MarketShop.purchase(s,id);
 const item=shopItems.find(i=>i.id===id);
 if(!item||s.retired)throw Error('지금 구매할 수 없는 상품입니다.');
 if(s.focus.length!==2)throw Error('먼저 집중 능력치 두 가지를 선택해 주세요.');
 if((s.purchases||[]).some(p=>p.season===shopSeason(s)))throw Error('이번 시즌에는 이미 구매했습니다. 다음 시즌에 다시 방문해 주세요.');
 if(shopBalance(s)<item.cost)throw Error('보유 자금이 부족합니다. 시즌 수입으로 자금을 모아 주세요.');
 s.shopSpent=(s.shopSpent||0)+item.cost;s.purchases??=[];
 s.purchases.push({id,season:shopSeason(s),cost:item.cost});
 for(const i of s.focus)s.stats[i]=Math.min(99,s.stats[i]+item.gain);
 log(s,`${s.year} · ${item.name} 구매. 집중 능력치 훈련을 마쳤다.`);
}
const trainingKeys=['contact','power','eye','speed','field','mind'];
const mainStatPairs={...Object.fromEntries(Object.entries(B.catalog).map(([k,v])=>[k,v.focus])),contact:[0,2],slugger:[1,0],speed:[3,4],velocity:[0,1],breaking:[1,2],control:[2,5],stamina:[3,2]};
function mainStats(s){return [...(mainStatPairs[s.type]||defaultFocus(s))];}
function defaultFocus(s){return profile(s).weights.map((w,i)=>({w,i})).sort((a,b)=>b.w-a.w).slice(0,2).map(v=>v.i);}
function salaryFor(s,league=s.league){
 const base={HS:0,A:35000000,AA:42000000,AAA:55000000,KBO:30000000,NPB:150000000,CPBL:30000000,MLB:1100000000,LIDOM:4000000,ABL:2000000}[league];
 if(!base)return 0;
 const last=[...s.history].reverse().find(h=>h.kind==='regular');
 const performance=last?(isPitcher(s)?clamp(last.outs?1.5-last.er*27/last.outs/6:.6,.6,1.5):clamp(last.ab?last.h/last.ab*3.6:.6,.6,1.5)):1;
 const factor=1+Math.max(0,ovr(s)-45)**2/90;
 return Math.round(base*factor*performance/100000)*100000;
}
function initializeAnnual(s){s.version=4;s.focus=mainStats(s);const talent=Math.random();s.growthTraits=Array.from({length:6},()=>clamp(.65+Math.pow(talent,1.25)*.7+(Math.random()-.5)*.12,.65,1.35));s.salary=salaryFor(s);s.careerEarnings=0;s.lastReport=null;s.offers=[];s.offerWinter=false;const base=58+Math.pow(talent,1.4)*38,legend=talent>.99;s.potential=s.stats.map((n,i)=>Math.min(99,Math.max(Math.ceil(n),legend?99:Math.round(base+(Math.random()-.5)*8+(s.focus.includes(i)?1:0)))));s.growthModel=2;s.contractModel=2;integerState(s);root.CareerFactors?.setup(s);root.FocusDevelopment?.setup(s);root.Development?.create(s,Math.random);return s;}
function highSchoolOffers(s,rand){if(s.league!=='HS'||s.age>=19||s.retired)return;prepareOffers(s,'school',rand);if(s.offers.length){s.event='offers';log(s,'종합 스카우트 평가를 마친 구단의 제안이 도착했다.');}}
function milestoneRules(s){if(!isPitcher(s)&&['athlete','runner','charger','catcher','speed'].includes(s.type)){const hits=[['h',100,'100안타'],['h',150,'150안타']],runs=[['sb',20,'20도루'],['sb',40,'40도루']],homers=[['hr',10,'10홈런'],['hr',20,'20홈런']];return s.type==='runner'?[...runs,['sb',60,'60도루'],...hits]:s.type==='charger'?[...homers,...runs,['rbi',100,'100타점']]:s.type==='catcher'?[['chances',500,'수비 기회 500회'],['chances',1000,'수비 기회 1,000회'],...hits,...homers]:[...hits,...runs,...homers];}const roleRules=isPitcher(s)&&root.Pitching?.milestones(s);if(roleRules)return roleRules;return isPitcher(s)?s.type==='stamina'?[['outs',300,'100이닝'],['outs',450,'150이닝'],['outs',600,'200이닝'],['w',10,'10승'],['w',15,'15승']]:s.type==='control'?[['w',5,'5승'],['w',10,'10승'],['w',15,'15승'],['k',100,'100탈삼진']]:[['k',50,'50탈삼진'],['k',100,'100탈삼진'],['k',150,'150탈삼진'],['k',200,'200탈삼진'],['w',10,'10승']]:s.type==='slugger'?[['hr',10,'10홈런'],['hr',20,'20홈런'],['hr',30,'30홈런'],['hr',40,'40홈런'],['hr',50,'50홈런'],['rbi',50,'50타점'],['rbi',100,'100타점'],['rbi',150,'150타점']]:s.type==='speed'?[['sb',10,'10도루'],['sb',20,'20도루'],['sb',30,'30도루'],['sb',40,'40도루'],['sb',50,'50도루'],['h',100,'100안타']]:[['h',50,'50안타'],['h',100,'100안타'],['h',150,'150안타'],['h',200,'200안타']];}
function simulateSeason(s,focus,rand=Math.random){
 if(s.event||s.retired)throw Error('먼저 진로 선택을 마쳐 주세요.');
 if(!Array.isArray(focus)||focus.length!==2||new Set(focus).size!==2||!focus.every(i=>Number.isInteger(i)&&i>=0&&i<6))throw Error('서로 다른 능력치 두 가지를 선택해 주세요.');
 if(root.FocusDevelopment&&(!root.FocusDevelopment.locked(s)||!root.FocusDevelopment.same(focus,s.focus)))throw Error('집중 육성은 코치의 역할 제안에서만 변경할 수 있어요.');
 const before=[...s.stats],beforeOvr=ovr(s),year=s.year,league=s.league,team=s.team,phase=s.phase,earnings=s.careerEarnings;let steps=0;
 const frames=[],trainingCounts=[0,0];
 do{const training=(()=>{const slot=trainingCounts[0]===trainingCounts[1]?(rand()<.5?0:1):trainingCounts[0]<trainingCounts[1]?0:1;trainingCounts[slot]++;return trainingKeys[focus[slot]];})();advance(s,training,rand,frame=>frames.push(frame));if(s.event==='coach')choose(s,'stay');steps++;}while(!s.event&&!s.retired&&s.year===year&&s.phase===phase&&steps<(phase==='winter'?4:12));
 s.lastReport={year,league,team,phase,before,after:[...s.stats],beforeOvr,afterOvr:ovr(s),earned:s.careerEarnings-earnings,weeks:steps,focus:[...focus],frames,scheduledGames:phase==='winter'?48:144,achievements:frames.flatMap(f=>f.achievements)};
 return s.lastReport;
}
function batting(s,level,games,rand){
 if(root.Technique)return root.Technique.batting(s,level,games,rand);
 const line=empty();line.g=games;line.ab=games*(3+Math.floor(rand()*2));
 const p=clamp(.245+(s.stats[0]-level)*.003+(s.stats[2]-level)*.001+(root.CareerFactors?.performance(s)||0)*.006,.12,.43);
 for(let i=0;i<line.ab;i++)if(rand()<p){line.h++;if(rand()<clamp((s.stats[1]-level+30)/170,.03,.32))line.hr++;}
 line.rbi=line.hr;for(let i=0;i<line.hr;i++)if(rand()<.55)line.rbi+=1+Math.floor(rand()*3);for(let i=0;i<line.h-line.hr;i++)if(rand()<.35)line.rbi+=1+(rand()<.15?1:0);
 for(let i=0;i<Math.max(0,line.h-line.hr);i++)if(rand()<s.stats[3]/220&&rand()<clamp(.55+(s.stats[3]-level)*.006,.25,.95))line.sb++;
 line.chances=games*profile(s).defense;
 const errorRate=clamp(.055-(s.stats[4]-level)*.001-(s.stats[5]-level)*.0002,.004,.14);
 for(let i=0;i<line.chances;i++)if(rand()<errorRate)line.errors++;
 return line;
}
function pitching(s,level,rand){
 if(root.Pitching)return root.Pitching.line(s,level,rand);
 const line=empty();line.g=1;
 const innings=clamp(4+Math.floor((s.stats[3]-level)/18+rand()*3),2,9);line.outs=innings*3;
 const strikeout=clamp(.18+(s.stats[0]-level)*.002+(s.stats[1]-level)*.003,.07,.48);
 const walk=clamp(.09-(s.stats[2]-level)*.002,.015,.22);
 const runChance=clamp(.14-(s.stats[1]-level)*.0015-(s.stats[2]-level)*.0015-(s.stats[5]-level)*.0008-(root.CareerFactors?.performance(s)||0)*.006,.025,.38);
 for(let i=0;i<innings*4;i++){if(rand()<strikeout)line.k++;else if(rand()<walk)line.bb++;if(rand()<runChance)line.er++;}
 for(let i=0;i<line.bb;i++)if(rand()<.25)line.er++;
 line.chances=2;if(rand()<clamp(.06-(s.stats[4]-level)*.001,.005,.15))line.errors=1;
 const support=2+Math.floor(rand()*5);if(support>line.er&&innings>=5)line.w=1;else if(support<line.er)line.l=1;
 return line;
}
function advance(s,training,rand=Math.random,onGame){
 if(s.event||s.retired)return;
 if(!integerState(s)||!upgradeGrowth(s))throw Error('선수 성장 데이터를 확인해 주세요.');
 if(root.FocusDevelopment&&!root.FocusDevelopment.locked(s))throw Error('집중 육성 방향을 확인해 주세요.');
 const requestedIndex={contact:0,power:1,eye:2,speed:3,field:4,mind:5}[training];if(requestedIndex!==undefined&&!s.focus.includes(requestedIndex))throw Error('현재 역할의 집중 능력치만 훈련할 수 있어요.');
 if(root.Contracts)root.Contracts.setup(s);
 if(root.TeamRace)root.TeamRace.begin(s);
 if(root.Competition)root.Competition.begin(s);
 root.Development.begin(s);
 if(root.Technique)root.Technique.train(s,rand);root.CareerFactors?.training(s,rand);
 let report=[];const idx={contact:0,power:1,eye:2,speed:3,field:4,mind:5}[training];
 if(idx!==undefined){const gain=growthRate(s)*growthRoom(s,idx)*(.9+rand()*.9)*(s.growthTraits?.[idx]||1);gainStat(s,idx,gain,rand);report.push(statNames(s)[idx]+' 집중 훈련에서 성장했다.');}else{report.push('기본기 훈련을 이어갔다.');}
 const resting=s.injury>0;if(resting){s.injury--;report.push('회복에 집중하며 경기를 쉬었다.');}else if(rand()>.988){s.injury=2;report.push('근육 통증으로 2주간 재활이 필요하다.');}
 s.scheduleGame??=(s.week-1)*12;s.achievements??=[];
 const block=empty();
 for(let game=0;game<12;game++){
  const level=W.leagues[s.league].level,q=ovr(s);s.scheduleGame++;
  const selected=!resting&&!s.injury&&(isPitcher(s)?(root.Pitching?root.Pitching.select(s,rand):(s.scheduleGame-1)%5===0):rand()<(root.Competition?root.Competition.batterChance(s):clamp(.85+(q-level)*.006,.45,1)));
  const clutchMark=root.Clutch?root.Clutch.setup(s).pa+root.Clutch.setup(s).appearances:0;const line=selected?(isPitcher(s)?pitching(s,level,rand):batting(s,level,1,rand)):empty();
  const teamFrame=root.TeamRace?root.TeamRace.play(s,line,rand):null;
  for(const k of Object.keys(line)){s.season[k]+=line[k];s.total[k]+=line[k];}
  for(const k of Object.keys(line))block[k]+=line[k];
  if(root.Competition)root.Competition.record(s,line);

  const hits=[];for(const [stat,target,label]of milestoneRules(s)){const id=stat+':'+target;if(s.season[stat]>=target&&!s.achievements.some(a=>a.id===id)){const a={id,stat,target,label,game:s.scheduleGame};s.achievements.push(a);hits.push(a);log(s,`${s.year} · ${s.scheduleGame}경기 | ${label} 달성!`);}}
  if(root.Competition&&s.scheduleGame%12===0)root.Competition.review(s);
  const waiver=root.Stove?.tick(s);if(onGame)onGame({...(root.Clutch&&root.Clutch.setup(s).pa+root.Clutch.setup(s).appearances>clutchMark?{clutch:root.Clutch.setup(s).latest}:{}),...(waiver?{waiver}:{}),game:s.scheduleGame,played:selected,record:{...s.season},achievements:hits,...(teamFrame?{team:teamFrame}:{}),...(root.Competition?{competition:root.Competition.snapshot(s),coachEvent:s.competition.events.find(e=>e.game===s.scheduleGame)||null}:{})});
 }

 // Base practice continues on the bench; actual playing time adds match learning.
 const experienceOpportunity=root.Development.advance(s,block);
 for(let i=0;i<6;i++){const focus=s.focus.includes(i)?1.1:1,experience=(.36+rand()*.38)*growthRate(s)*growthRoom(s,i)*(s.growthTraits?.[i]||1)*focus*experienceOpportunity;gainStat(s,i,experience,rand);}

 report.push(isPitcher(s)?`${block.g}등판 ${block.outs/3}이닝 · ${block.k}탈삼진.`:`${block.g}경기 ${block.ab}타수 ${block.h}안타 · ${block.hr}홈런 · ${block.rbi}타점.`);
 log(s,`${s.year} · ${s.week}주 | ${report.join(' ')}`);s.week++;
 if(s.week===7&&!s.history.some(h=>h.kind==='regular'))s.event='coach';if(s.week>(s.phase==='winter'?4:12))endSeason(s,rand);
}
// Compare individual rates, then weight by opportunities and the difficulty of the stage.
// Team wins, RBI and awards do not directly buy development points.
function performanceGrowth(s,line=s.season){
 const l=line,level=W.leagues[s.league].level,difficulty=clamp(.8+(level-32)*.008,.8,1.16),winter=s.phase==='winter'?1/3:1;
 const score=(value,baseline,range)=>clamp((value-baseline)/range,0,1),points=Array(6).fill(0);
 if(isPitcher(s)&&l.outs>=30){const exposure=Math.min(1,l.outs/(s.pitcher?.role&&s.pitcher.role!=='starter'?150:360)),era=l.er*27/l.outs,k9=l.k*27/l.outs,bb9=l.bb*27/l.outs;
  points[0]=score(k9,6,6)*1.5;points[1]=(score(k9,6,6)+score(4.5-era,0,3))*1.5;points[2]=score(4-bb9,0,3)*3;points[3]=score(l.outs,90,360)*2;points[5]=score(4.5-era,0,3)*2;
  for(let i=0;i<6;i++)points[i]*=exposure;
 }else if(!isPitcher(s)&&l.ab>=60){const exposure=Math.min(1,l.ab/400),avg=l.h/l.ab,hr=l.hr/l.ab;
  points[0]=score(avg,.24,.11)*3*exposure;points[1]=score(hr,.015,.06)*3*exposure;points[2]=score(l.bb/Math.max(1,l.ab+l.bb),.045,.10)*3*exposure;points[3]=score(l.sb/Math.max(1,l.h-l.hr),.04,.3)*3*exposure;points[5]=(score(avg,.25,.10)+score(hr,.02,.05))*exposure;
 }
 if(l.chances>=30)points[4]=score(1-l.errors/l.chances,.95,.045)*3*Math.min(1,l.chances/250);
 return points.map(n=>n*difficulty*winter*root.Development.performanceScale(s));
}
function endSeason(s,rand){
 const performanceBefore=[...s.stats];performanceGrowth(s).forEach((n,i)=>{if(n>0)gainStat(s,i,n,rand);});const performanceGains=s.stats.map((n,i)=>n-performanceBefore[i]);
 const teamResult=root.TeamRace?root.TeamRace.finish(s,rand):null;const aging=root.Longevity?.season(s);const clutch=root.Clutch?JSON.parse(JSON.stringify(root.Clutch.setup(s))):null;
 const earned=s.salary||0;s.careerEarnings=(s.careerEarnings||0)+earned;
 s.history.push({...(aging?{aging}:{}),...(clutch?{clutch}:{}),...(teamResult?{teamResult}:{}),year:s.year,age:s.age,team:s.team,league:s.league,kind:s.phase,salary:earned,performanceGains,developmentMoment:root.Development.moment(s),rating:ovr(s),scheduledGames:s.phase==='winter'?48:144,achievements:[...(s.achievements||[])],...(root.Technique?{technique:root.Technique.snapshot(s)}:{}),...(root.Pitching&&isPitcher(s)?{pitching:root.Pitching.snapshot(s)}:{}),...s.season});
 const excellent=isPitcher(s)?s.season.outs>=90&&s.season.er*27/s.season.outs<=3:s.season.ab>40&&s.season.h/s.season.ab>=.31;
 if(root.AwardRace||root.Honors?.policies[s.league])root.Honors.awardSeason(s,s.history[s.history.length-1],rand);
 else if(excellent){s.awards++;s.history[s.history.length-1].award=`시즌 우수 ${isPitcher(s)?'투수':'타자'}`;log(s,`시즌 우수 ${isPitcher(s)?'투수':'타자'}에 선정되었다.`);}
 root.CareerFactors?.season(s,s.history.at(-1));
 if(root.Contracts)root.Contracts.finishSeason(s,s.history.at(-1));
 if(root.NationalTeam)root.NationalTeam.finishSeason(s,s.history.at(-1),rand);
 if(root.Stove)root.Stove.finish(s,s.history.at(-1));if(root.Clutch)delete s.clutchSeason;s.week=1;s.season=empty();s.injury=0;s.scheduleGame=0;s.achievements=[];
 if(s.phase==='winter'){Object.assign(s,s.mainContract);s.mainContract=null;s.phase='regular';if(s.offerWinter){s.offerWinter=false;log(s,'고교생 겨울리그 참가를 마치고 학교로 돌아왔다. 다음 고교 시즌을 준비한다.');return;}finishYear(s,rand);return;}
 if(s.league==='HS'||s.age>=(root.Longevity?.retirementAge(s)||36)-1){finishYear(s,rand);return;}
 if(root.Contracts&&s.deal?.remaining>0){s.event='winter';prepareOffers(s,'winter',rand);log(s,'다년 계약이 남아 소속 구단에서 계속 뛴다. 비시즌 일정을 선택한다.');return;}
 s.event='market';prepareOffers(s,'market',rand);log(s,'정규시즌 종료. 재계약·해외 진출과 겨울리그 참가를 결정할 시간이다.');
}
function contract(s){return {league:s.league,team:s.team,teamId:s.teamId,orgId:s.orgId,salary:s.salary};}
function setMlbLevel(s,level){const org=W.teams.MLB.find(t=>t.id===s.orgId);if(!org)throw Error('MLB 소속 구단을 확인해 주세요.');const club=level==='MLB'?org:org.affiliates[level];s.league=level;s.team=club.name;s.teamId=club.id;}
function sign(s,league,teamId,draft=false,quotedSalary=null){
 if(!W.mainLeagues.includes(league))throw Error('정규 리그를 선택해 주세요.');
 const club=W.teams[league].find(t=>t.id===teamId);if(!club)throw Error('입단할 구단을 선택해 주세요.');
 if(league==='MLB'){s.orgId=club.id;setMlbLevel(s,draft?'A':ovr(s)>=74?'MLB':ovr(s)>=67?'AAA':ovr(s)>=55?'AA':'A');}
 else{s.league=league;s.team=club.name;s.teamId=club.id;s.orgId=null;}
 s.salary=quotedSalary??salaryFor(s);log(s,`${W.leagues[s.league].name} · ${s.team}와 계약했다. 시즌 연봉 ${s.salary.toLocaleString('ko-KR')}원.${league==='MLB'&&s.league!=='MLB'?' MLB 원소속팀: '+club.name+'.':''}`);
}
function finishYear(s,rand){
 if(root.Draft&&s.league==='HS'&&s.age>=18){s.amateurOffseason={year:s.year,entryYear:s.year+1};s.event='draft';prepareOffers(s,'draft',rand);log(s,'마지막 아마추어 시즌 종료. 참가 자격 확인 후 신인 지명을 기다린다.');return;}
 s.age++;s.year++;
 if(s.age>=19&&s.league==='HS'){s.event='draft';prepareOffers(s,'draft',rand);log(s,'고교 마지막 시즌이 끝났다. 진로를 결정할 시간이다.');return;}
 // Promotion is part of a club's actual proposal, with its quoted salary, rather than a silent level change.
 if(s.age>=(root.Longevity?.retirementAge(s)||36)){s.retired=true;s.event=null;log(s,'마지막 경기를 마치고 모자를 벗었다. 나의 야구 인생이 기록으로 남는다.');}else{if(s.league==='HS')s.salary=0;log(s,`${s.year} 시즌 개막. ${s.team}에서 새로운 도전을 시작한다.`);highSchoolOffers(s,rand);}
}
function choose(s,id,teamId){
 if(s.event==='coach'){if(root.FocusDevelopment&&!root.FocusDevelopment.locked(s))throw Error('집중 육성 방향을 확인해 주세요.');root.CareerFactors?.apply(s,{growthPace:3,morale:2});const focus=Array.isArray(s.focus)&&s.focus.length===2&&new Set(s.focus).size===2?s.focus:mainStats(s);for(const i of focus)s.stats[i]=Math.min(99,s.stats[i]+2);log(s,'코치 집중 레슨 · '+focus.map(i=>statNames(s)[i]).join(' · ')+' 각각 최대 +2.');s.event=null;return;}
 if(!['offers','draft','market','winter'].includes(s.event))throw Error('현재 결정할 구단 제안이 없습니다.');
 const context=s.event;
 if((context==='offers'&&id==='decline-offers')||(context==='winter'&&id==='skip')||(context==='draft'&&id==='wait-offers')){s.offers=[];s.event=null;if(context==='winter')finishYear(s,Math.random);else log(s,context==='offers'?'학교에 남아 성장하기로 했다.':'프로 제안을 거절하고 미계약 훈련을 이어간다.');return;}
 const renewal=id==='stay'?s.offers.find(o=>o.renewal):null;
 const offer=renewal||s.offers.find(o=>o.id===teamId);
 if(!offer||!['accept-offer','stay'].includes(id)||offer.year!==s.year)throw Error('도착한 구단 제안만 수락할 수 있습니다.');
 const school=s.league==='HS';
 if(offer.winter){const club=W.teams[offer.league].find(t=>t.id===offer.teamId);s.mainContract=contract(s);s.phase='winter';s.league=offer.league;s.team=club.name;s.teamId=club.id;s.orgId=null;s.week=1;s.scheduleGame=0;s.season=empty();s.injury=0;s.offerWinter=school;s.salary=offer.salary;s.event=null;s.offers=[];}
 else{sign(s,offer.league,offer.teamId,false,offer.salary);if(offer.league==='MLB')setMlbLevel(s,offer.entryLeague);s.salary=offer.salary;s.offers=[];s.event=null;if(context==='market'){s.event='winter';prepareOffers(s,'winter');}}
 log(s,'구단 제안 수락 · '+s.team+' · '+(offer.winter?'참가 보수 ':'연봉 ')+offer.salary.toLocaleString('ko-KR')+'원.');
}
function canonicalSchool(name){const aliases={'한빛고':'서울고등학교','용마고':'마산용마고등학교','부산공고':'부산공업고등학교','울산공고':'울산공업고등학교','안산공고':'안산공업고등학교'};return aliases[name]||Object.values(schools).flat().find(n=>n===name||n.replace('고등학교','고')===name)||null;}
function migrate(s){
 if(!s||![1,2,3,4].includes(s.version)||!Array.isArray(s.stats)||s.stats.length!==6||!Array.isArray(s.history)||!Array.isArray(s.logs))return null;const v=JSON.parse(JSON.stringify(s)),legacyMarket=s.contractModel!==2;
 if(v.version<3){
  const oldSchool=v.school||(v.league==='HS'?v.team:v.history?.find(r=>r.league==='HS')?.team)||'한빛고',school=canonicalSchool(oldSchool);if(!school)return null;
  v.region=Object.keys(schools).find(r=>schools[r].includes(school));v.school=school;v.version=3;v.phase='regular';v.mainContract=null;v.orgId=null;v.teamId=null;
  v.season={...empty(),...v.season};v.total={...empty(),...v.total};v.history=v.history?.map(r=>({...empty(),...r,kind:'regular',team:r.league==='HS'?canonicalSchool(r.team)||school:r.team}));
  const yankees=W.teams.MLB.find(t=>t.id==='147');
  function realTeam(league,team){if(league==='HS')return school;if(league==='KBO')return W.teams.KBO[0].name;if(['A','AA','AAA'].includes(league))return yankees.affiliates[league].name;if(league==='MLB')return yankees.name;return team;}
  const oldTeam=v.team;v.team=realTeam(v.league,v.team);
  if(v.league==='KBO')v.teamId=W.teams.KBO[0].id;else if(['A','AA','AAA','MLB'].includes(v.league)){v.orgId='147';setMlbLevel(v,v.league);}
  v.history=v.history?.map(r=>({...r,team:realTeam(r.league,r.team)}));
  v.logs=v.logs?.map(t=>t.replaceAll(oldSchool,school).replaceAll('한빛고',school).replaceAll('서울 블루윙스',W.teams.KBO[0].name).replaceAll('뉴욕 스카이라인',yankees.name).replaceAll('리버시티 AAA',yankees.affiliates.AAA.name).replaceAll('리버시티 AA',yankees.affiliates.AA.name).replaceAll('리버시티 A',yankees.affiliates.A.name));
  if(v.event==='overseas')v.event='market';
  if(oldTeam!==v.team)log(v,'실명 구단 업데이트: 현재 소속과 과거 기록의 가상 팀명을 실제 팀명으로 전환했다. 경기 기록은 유지된다.');
 }
 if(v.version===3){initializeAnnual(v);v.careerEarnings=v.history?.reduce((n,h)=>n+(h.salary||0),0)||0;if(v.mainContract)v.mainContract.salary=salaryFor(v,v.mainContract.league);}
 for(const r of [v.season,v.total,...v.history,...(v.lastReport?.frames||[]).map(f=>f.record)])if(r)for(const k of ['gs','gf','sv','hld','bs'])if(r[k]===undefined)r[k]=0;
 if(v.offers===undefined)v.offers=[];if(v.offerWinter===undefined)v.offerWinter=false;
 root.CareerFactors?.setup(v);
 if(v.development===undefined){if(!Array.isArray(v.growthTraits)||v.growthTraits.length!==6||!v.growthTraits.every(n=>Number.isFinite(n)&&n>=.65&&n<=1.35))return null;root.Development?.create(v,undefined,true);}else root.Development?.upgrade(v);
 if(!v.focusRoute&&Array.isArray(v.focus)&&v.focus.length<2&&v.focus.every(i=>Number.isInteger(i)&&i>=0&&i<6))v.focus=mainStats(v);
 root.FocusDevelopment?.setup(v);
 ensurePotential(v);
 if(!integerState(v)||!upgradeGrowth(v))return null;
 if(legacyMarket){v.contractModel=2;const seedText=v.name+v.year+v.event;let seed=[...seedText].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17);const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);if(['offers','draft','market','winter'].includes(v.event)){prepareOffers(v,v.event==='offers'?'school':v.event,rand);if(v.event==='offers'&&!v.offers.length)v.event=null;}}
 return valid(v)?v:null;
}
function valid(s){
 if(root.Development&&!root.Development.valid(s))return false;
 if(s?.history?.some(h=>h.developmentMoment!==undefined&&(typeof h.developmentMoment!=='string'||h.developmentMoment.length>160)))return false;
 if(s?.history?.some(h=>h.performanceGains!==undefined&&(!Array.isArray(h.performanceGains)||h.performanceGains.length!==6||!h.performanceGains.every(n=>Number.isInteger(n)&&n>=0&&n<=4))))return false;
 if(s?.growthCarry!==undefined&&(!Array.isArray(s.growthCarry)||s.growthCarry.length!==6||!s.growthCarry.every(n=>Number.isFinite(n)&&n>=0&&n<1)))return false;
 if(root.FocusDevelopment&&!root.FocusDevelopment.valid(s))return false;
 if(root.CareerFactors&&!root.CareerFactors.valid(s))return false;
 if(root.Contracts&&!root.Contracts.valid(s))return false;
 if(root.Draft&&!root.Draft.valid(s))return false;
 if(root.TeamRace&&!root.TeamRace.valid(s))return false;
 if(root.Technique&&!root.Technique.valid(s))return false;
 if(root.Pitching&&!root.Pitching.valid(s))return false;
 if(root.Competition&&!root.Competition.valid(s))return false;
 if(root.Honors&&!root.Honors.valid(s))return false;
 if(root.NationalTeam&&!root.NationalTeam.valid(s))return false;
 if(s?.shopSpent!==undefined&&(!Number.isSafeInteger(s.shopSpent)||s.shopSpent<0||s.shopSpent>s.careerEarnings))return false;
 if(s?.shopSpent>0&&!Array.isArray(s.purchases))return false;
 if(s?.purchases!==undefined&&(!Array.isArray(s.purchases)||s.purchases.length>80||!s.purchases.every(p=>p&&([2,3,4,5,6].includes(p.version)?root.MarketShop?.validReceipt(p):shopItems.some(i=>i.id===p.id&&i.cost===p.cost))&&typeof p.season==='string'&&p.season.length<40)||new Set(s.purchases.map(p=>p.season)).size!==s.purchases.length||s.purchases.reduce((n,p)=>n+p.cost,0)!==(s.shopSpent||0)))return false;
 if(s.growthModel!==undefined&&s.growthModel!==2||s.statModel!==undefined&&s.statModel!==2||s.statModel===2&&!s.stats?.every(Number.isInteger))return false;
 if(s?.contractModel!==2||!Array.isArray(s.potential)||s.potential.length!==6||!s.potential.every(n=>Number.isInteger(n)&&n>=1&&n<=99))return false;
 const amount=n=>Number.isSafeInteger(n)&&n>=0;
 if(s?.offers!==undefined&&(!Array.isArray(s.offers)||s.offers.length>6||!s.offers.every(o=>o&&typeof o.id==='string'&&o.id.length<=100&&[...W.mainLeagues,...W.winterLeagues].includes(o.league)&&W.teams[o.league]?.some(t=>t.id===o.teamId)&&amount(o.salary)&&o.salary>0&&o.year===s.year&&(o.league==='MLB'?['A','AA','AAA','MLB'].includes(o.entryLeague):o.entryLeague===o.league)&&o.winter===!!W.leagues[o.league].winter)))return false;
 if(s?.event==='offers'&&(s.league!=='HS'||!s.offers?.length||s.age>=19))return false;
 if(s?.offerWinter!==undefined&&typeof s.offerWinter!=='boolean')return false;
 if(s?.offerWinter&&(s.phase!=='winter'||s.mainContract?.league!=='HS'))return false;
 const report=s?.lastReport;
 const reportValid=report===null||!!report&&Number.isInteger(report.year)&&Object.hasOwn(W.leagues,report.league)&&typeof report.team==='string'&&['regular','winter'].includes(report.phase)&&[report.before,report.after].every(a=>Array.isArray(a)&&a.length===6&&a.every(n=>Number.isFinite(n)&&n>=1&&n<=99))&&[report.beforeOvr,report.afterOvr,report.weeks].every(Number.isInteger)&&amount(report.earned)&&Array.isArray(report.focus)&&report.focus.length===2&&new Set(report.focus).size===2&&report.focus.every(i=>Number.isInteger(i)&&i>=0&&i<6);
 if(!reportValid||s?.mainContract&&!amount(s.mainContract.salary)||s?.history?.some(h=>h.salary!==undefined&&!amount(h.salary)))return false;
 const lineValid=r=>r&&Object.keys(empty()).every(k=>Number.isInteger(r[k])&&r[k]>=0)&&r.h<=r.ab&&r.hr<=r.h&&r.errors<=r.chances&&r.w+r.l<=r.g&&r.gs<=r.g&&r.gf<=r.g&&r.sv+r.hld<=r.g&&r.bs<=r.g&&r.sv<=r.gf;
 const achievementValid=a=>a&&typeof a.id==='string'&&['hr','rbi','h','sb','k','w','outs','sv','hld','chances'].includes(a.stat)&&Number.isInteger(a.target)&&a.target>0&&typeof a.label==='string'&&a.label.length<=50&&Number.isInteger(a.game)&&a.game>=1&&a.game<=144;
 if(s?.scheduleGame!==undefined&&(!Number.isInteger(s.scheduleGame)||s.scheduleGame<0||s.scheduleGame>144))return false;
 if(s?.achievements!==undefined&&(!Array.isArray(s.achievements)||s.achievements.length>30||!s.achievements.every(achievementValid)))return false;
 if(report?.frames!==undefined&&(!Array.isArray(report.frames)||report.frames.length>144||![48,144].includes(report.scheduledGames)||!Array.isArray(report.achievements)||report.achievements.length>30||!report.achievements.every(achievementValid)||!report.frames.every(f=>f&&Number.isInteger(f.game)&&f.game>=1&&f.game<=report.scheduledGames&&typeof f.played==='boolean'&&lineValid(f.record)&&Array.isArray(f.achievements)&&f.achievements.length<=30&&f.achievements.every(achievementValid))))return false;
 const contractValid=c=>{if(!c||!Object.hasOwn(W.leagues,c.league))return false;if(c.league==='HS')return c.team===s.school&&c.teamId===null&&c.orgId===null;if(['A','AA','AAA','MLB'].includes(c.league)){const org=W.teams.MLB.find(t=>t.id===c.orgId),club=c.league==='MLB'?org:org?.affiliates[c.league];return !!club&&club.name===c.team&&club.id===c.teamId;}return W.teams[c.league]?.some(t=>t.id===c.teamId&&t.name===c.team)&&c.orgId===null;};
 return !!s&&s.version===4&&Array.isArray(s.focus)&&s.focus.length<=2&&new Set(s.focus).size===s.focus.length&&s.focus.every(i=>Number.isInteger(i)&&i>=0&&i<6)&&s.growthTraits?.length===6&&s.growthTraits.every(n=>Number.isFinite(n)&&n>=.65&&n<=1.35)&&Number.isSafeInteger(s.salary)&&s.salary>=0&&Number.isSafeInteger(s.careerEarnings)&&s.careerEarnings>=0&&typeof s.name==='string'&&s.name.length<=16&&Object.hasOwn(positions,s.pos)&&typeof s.school==='string'&&schools[s.region]?.includes(s.school)&&contractValid(s)&&['regular','winter'].includes(s.phase)&&(s.phase==='winter'?(W.winterLeagues.includes(s.league)&&contractValid(s.mainContract)&&!W.winterLeagues.includes(s.mainContract.league)):(!W.winterLeagues.includes(s.league)&&s.mainContract===null))&&Number.isInteger(s.age)&&s.age>=16&&s.age<=45&&Number.isInteger(s.week)&&s.week>=1&&s.week<=(s.phase==='winter'?4:12)&&s.stats?.length===6&&s.stats.every(v=>Number.isFinite(v)&&v>=1&&v<=99)&&Array.isArray(s.logs)&&s.logs.length<=30&&s.logs.every(t=>typeof t==='string')&&Array.isArray(s.history)&&s.history.length<=80&&s.history.every(r=>typeof r.team==='string'&&Object.hasOwn(W.leagues,r.league)&&Number.isInteger(r.year)&&Number.isInteger(r.age)&&['regular','winter'].includes(r.kind)&&lineValid(r))&&lineValid(s.season)&&lineValid(s.total)&&Number.isFinite(s.scout)&&s.scout>=0&&s.scout<=100&&typeof s.team==='string'&&Number.isInteger(s.year)&&Number.isInteger(s.injury)&&Number.isInteger(s.awards)&&[null,'coach','draft','market','winter','offers'].includes(s.event)&&typeof s.retired==='boolean';
}
const createBase=create;
root.Game={batterTypes:B.types,create:(...args)=>initializeAnnual(createBase(...args)),advance,simulateSeason,performanceGrowth,milestoneRules,salaryFor,potentialRating,prepareOffers,choose,ovr,valid,migrate,names,pitchingNames,statNames,mainStats,isPitcher,profile,positions,selectablePositions,schools,empty,shopItems,shopBalance,shopSeason,purchase};if(typeof module!=='undefined'){module.exports=root.Game;require('./career-factors.js');require('./focus-development.js');require('./development.js');}
})(globalThis);

