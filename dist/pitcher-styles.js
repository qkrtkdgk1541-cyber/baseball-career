(function(root){
'use strict';const G=root.Game;
const groups={starter:'선발',relief:'중간계투',closer:'마무리'};
const catalog={
 'starter:velocity':{group:'starter',type:'velocity',name:'불꽃 에이스',focus:[0,3]},
 'starter:breaking':{group:'starter',type:'breaking',name:'구종 마스터',focus:[1,2]},
 'starter:stamina':{group:'starter',type:'stamina',name:'철완',focus:[3,2]},
 'starter:control':{group:'starter',type:'control',name:'느림의 미학',focus:[1,2]},
 'relief:velocity':{group:'relief',type:'velocity',name:'구조대',focus:[1,5]},
 'relief:breaking':{group:'relief',type:'breaking',name:'구종 마스터',focus:[1,2]},
 'relief:control':{group:'relief',type:'control',name:'느림의 미학',focus:[1,2]},
 'relief:stamina':{group:'relief',type:'stamina',name:'마당쇠',focus:[3,5]},
 'closer:velocity':{group:'closer',type:'velocity',name:'구조대',focus:[1,5]},
 'closer:breaking':{group:'closer',type:'breaking',name:'결정구 장인',focus:[1,2]},
 'closer:control':{group:'closer',type:'control',name:'강심장',focus:[2,5]}
};
const group=role=>role==='starter'?'starter':role==='closer'?'closer':'relief';
const requested=s=>s.competition?.request?.role||s.pitcher?.role||'starter';
const options=s=>{const role=typeof s==='string'?s:requested(s),g=groups[role]?role:group(role),types=g==='starter'?['velocity','breaking','stamina','control']:g==='relief'?(role==='long'?['stamina','breaking','control']:['velocity','breaking','control','stamina']):['velocity','breaking','control'];return types.map(type=>({...catalog[g+':'+type],key:g+':'+type,focus:[...catalog[g+':'+type].focus]}));};
const entry=s=>s.pos==='투수'&&catalog[s.pitchStyle]?.type===s.type?catalog[s.pitchStyle]:null;
function createCandidate(d,type){const role=groups[d.pitchRole]?d.pitchRole:'starter',style=options(role).find(v=>v.type===type);if(!style)throw Error('선택한 보직에 맞는 유형을 골라 주세요.');const s=G.create(d.name,d.pos,type,d.region,d.school);s.pitchStyle=style.key;s.pitcher.role=role==='relief'?(type==='stamina'?'long':'setup'):role;s.pitcher.slot=5;if(s.competition)s.competition.request={role:s.pitcher.role,slot:5};if(style.name==='느림의 미학')s.stats=[28,54,55,37,40,42];
 if(root.Technique){const known=style.name==='구종 마스터'?{four:36,slider:50,curve:46,change:42}:style.name==='느림의 미학'?{sinker:38,curve:52,change:52}:null;if(known){s.technique={kind:'pitching',known,active:Object.keys(known),training:style.name==='느림의 미학'?'change':'slider',learned:null,usage:{},season:null};}}
 s.potential=s.potential.map((n,i)=>Math.max(n,s.stats[i]));s.focus=[...style.focus];s.focusRoute={version:1,type:s.type,focus:[...s.focus]};return s;}
function valid(s){return s.pitchStyle===undefined||!!entry(s);}
const mainBefore=G.mainStats;G.mainStats=s=>entry(s)?[...entry(s).focus]:mainBefore(s);
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
const migrateBefore=G.migrate;G.migrate=s=>{const v=migrateBefore(s);return v&&valid(v)?v:null;};
root.PitcherStyles={groups,catalog,group,requested,options,entry,createCandidate,valid};if(typeof module!=='undefined')module.exports=root.PitcherStyles;
})(globalThis);
