(function(root){
'use strict';
const G=root.Game,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const forms={overhand:'오버핸드',sidearm:'사이드암',underhand:'언더핸드'},hands={L:'좌투',R:'우투'};
const roles={starter:{name:'선발',hint:'제구 · 체력 · 구위',weights:[15,20,25,30,3,7]},setup:{name:'필승조',hint:'구위 · 제구 · 멘탈',weights:[20,30,25,5,3,17]},mopup:{name:'패전조',hint:'제구 · 구위 · 체력',weights:[15,20,30,15,5,15]},long:{name:'롱릴리프',hint:'체력 · 제구 · 구위',weights:[12,18,25,35,3,7]},closer:{name:'마무리',hint:'구위 · 구속 · 멘탈',weights:[22,32,20,3,3,20]}};
function setup(s,legacy=false){if(s.pos==='투수'&&!s.pitcher)s.pitcher={form:'overhand',hand:'R',role:'starter',slot:legacy?1:5,decision:null};return s;}
function key(s){return `${s.year}:${s.phase}:${s.history.length}:${s.team}`;}
function configure(s,form,hand){if(s.pos!=='투수'||!forms[form]||!hands[hand])throw Error('투구폼과 주로 던지는 손을 확인해 주세요.');setup(s);s.pitcher.form=form;s.pitcher.hand=hand;}
function roleName(s){const p=s.pitcher;return !p?'선발':p.role==='starter'?p.slot+'선발':roles[p.role].name;}
function chooseRole(s,role,slot=5){if(s.pos!=='투수'||!roles[role]||role==='starter'&&(!Number.isInteger(slot)||slot<1||slot>5)||s.retired||s.event||s.week!==1||s.scheduleGame>0||s.military?.status==='serving')throw Error('시즌 시작 전에 투수 보직을 선택해 주세요.');setup(s);s.pitcher.role=role;s.pitcher.slot=slot;s.pitcher.decision=key(s);delete s.pitcher.usage;s.logs.unshift(`${s.year} · 희망 보직 선택 | ${roleName(s)} 보직으로 시즌을 준비한다.`);s.logs=s.logs.slice(0,30);}
function needsDecision(s){return s.pos==='투수'&&!s.retired&&!s.event&&s.week===1&&!s.scheduleGame&&s.military?.status!=='serving'&&s.pitcher?.decision!==key(s);}
function profile(s){return {...roles[s.pitcher?.role||'starter'],defense:2};}
function snapshot(s){return s.pos==='투수'?{form:s.pitcher?.form||'overhand',hand:s.pitcher?.hand||'R',role:s.pitcher?.role||'starter',slot:s.pitcher?.slot||1}:undefined;}
function select(s,rand){setup(s,true);const p=s.pitcher,k=key(s);if(!p.usage||p.usage.key!==k)p.usage={key:k,last:0,streak:0};const u=p.usage,game=s.scheduleGame;
 if(p.role==='starter')return (game-p.slot)%5===0&&(!u.last||game-u.last>=4);
 const gap=game-u.last;if(u.last&&u.lastOuts>=9&&gap<3)return false;if(u.last&&(gap===1&&u.streak>=2||p.role==='long'&&gap<3))return false;
 return rand()<({setup:.49,mopup:.30,long:.39,closer:.44}[p.role]);
}
function line(s,level,rand){const r=G.empty(),p=s.pitcher,role=p.role,starter=role==='starter';r.g=1;r.gs=starter?1:0;r.gf=role==='closer'?1:0;
 const u=p.usage,game=s.scheduleGame,gap=game-u.last,fatigue=!starter&&u.last&&gap===1?.02:0;u.streak=u.last&&gap===1?u.streak+1:1;u.last=game;
 const opponentLeft=rand()<.38,same=(p.hand==='L')===opponentLeft;
 const formK=p.form==='sidearm'?(same?.014:-.006):p.form==='underhand'?(same?.006:-.016):.008;
 const formRun=p.form==='sidearm'?(same?-.018:.012):p.form==='underhand'?(same?-.025:.018):0;
 const opponentLevel=level+(starter?(3-p.slot)*.7:0);
 r.outs=starter?clamp(12+Math.floor((s.stats[3]-opponentLevel)/7+rand()*8),6,27):role==='long'?clamp(3+Math.floor(rand()*5+(s.stats[3]-level)/18),3,10):role==='setup'&&rand()<.15?6:3;
 u.lastOuts=r.outs;
 const pressure=!!root.Clutch&&(!starter||rand()<.35),concentration=pressure?root.Clutch.adjustment(s,opponentLevel):0;const strike=clamp(.18+(s.stats[0]-opponentLevel)*.002+(s.stats[1]-opponentLevel)*.003+concentration*.5+formK+(same?.008:-.004)-fatigue,.07,.52),walk=clamp(.09-(s.stats[2]-opponentLevel)*.002-concentration*.4+fatigue,.015,.22),run=clamp(.14-(s.stats[1]-opponentLevel)*.0015-(s.stats[2]-opponentLevel)*.0015-(s.stats[5]-opponentLevel)*.0008-(root.CareerFactors?.performance(s)||0)*.006+formRun+fatigue-concentration*1.2,.025,.4);
 for(let i=0;i<Math.ceil(r.outs*4/3);i++){const craft=root.Technique?root.Technique.pitch(s,same,level,rand):{k:0,walk:0,run:0};if(rand()<clamp(strike+craft.k,.05,.6))r.k++;else if(rand()<clamp(walk+craft.walk,.01,.3))r.bb++;if(rand()<clamp(run+craft.run,.015,.45))r.er++;}for(let i=0;i<r.bb;i++)if(rand()<.25)r.er++;
 r.k=Math.min(r.k,r.outs);r.chances=starter?2:1;if(rand()<clamp(.06-(s.stats[4]-level)*.001,.005,.15))r.errors=1;
 if(starter){const support=2+Math.floor(rand()*5);if(support>r.er&&r.outs>=15)r.w=1;else if(support<r.er)r.l=1;}
 else{const draw=rand(),leadChance=role==='closer'?.88:role==='setup'?.8:role==='long'?.2:.05,tiedChance=role==='mopup'?.1:.15;
  if(draw<leadChance){const lead=1+Math.floor(rand()*3),kept=r.er<lead;if(role==='closer'&&kept)r.sv=1;else if(role==='setup'&&kept)r.hld=1;else if(role==='long'&&kept&&rand()<.35)r.hld=1;if(!kept){r.bs=1;if(rand()<.6)r.l=1;}}
  else if(draw<leadChance+tiedChance){if(r.er===0&&rand()<.45)r.w=1;else if(r.er>0&&rand()<.65)r.l=1;}
 }
 if(pressure)root.Clutch.pitch(s,r);return r;
}
function milestones(s){const role=s.pitcher?.role;if(role==='closer')return [10,20,30,40,50].map(n=>['sv',n,n+'세이브']).concat([['k',50,'50탈삼진'],['k',100,'100탈삼진']]);if(role==='setup')return [10,20,30,40].map(n=>['hld',n,n+'홀드']).concat([['k',50,'50탈삼진'],['k',100,'100탈삼진']]);if(role==='long'||role==='mopup')return [['outs',150,'50이닝'],['outs',225,'75이닝'],['outs',300,'100이닝'],['k',50,'50탈삼진'],['k',100,'100탈삼진']];return null;}
function primaryStat(s){return s.pitcher?.role==='closer'?['세이브','sv']:s.pitcher?.role==='setup'?['홀드','hld']:['승리','w'];}
function valid(s){const p=s?.pitcher;if(p===undefined)return true;if(!p||typeof p!=='object')return false;if(s.history?.some(h=>h.pitching&&(!forms[h.pitching.form]||!hands[h.pitching.hand]||!roles[h.pitching.role]||!Number.isInteger(h.pitching.slot)||h.pitching.slot<1||h.pitching.slot>5)))return false;return s.pos==='투수'&&!!forms[p.form]&&!!hands[p.hand]&&!!roles[p.role]&&Number.isInteger(p.slot)&&p.slot>=1&&p.slot<=5&&(p.decision===null||typeof p.decision==='string'&&p.decision.length<200)&&(!p.usage||typeof p.usage.key==='string'&&Number.isInteger(p.usage.last)&&p.usage.last>=0&&p.usage.last<=144&&Number.isInteger(p.usage.streak)&&p.usage.streak>=0&&p.usage.streak<=2);}
const createBefore=G.create;G.create=(...args)=>setup(createBefore(...args));
const migrateBefore=G.migrate;G.migrate=s=>{const v=migrateBefore(s);if(!v)return null;setup(v,true);return valid(v)?v:null;};
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
root.Pitching={forms,hands,roles,setup,key,configure,roleName,chooseRole,needsDecision,profile,snapshot,select,line,milestones,primaryStat,valid};
if(typeof module!=='undefined')module.exports=root.Pitching;
})(globalThis);
