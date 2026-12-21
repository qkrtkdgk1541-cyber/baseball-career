(function(root){
'use strict';const G=root.Game;
const setup=s=>s.clutchSeason??={pa:0,h:0,k:0,bb:0,appearances:0,outs:0,er:0,escapes:0,latest:''};
const adjustment=(s,level)=>Math.max(-.035,Math.min(.045,(s.stats[5]-level)*.0009));
function bat(s,outcome){const c=setup(s);c.pa++;if(outcome==='hit')c.h++;if(outcome==='k')c.k++;if(outcome==='walk')c.bb++;c.latest=outcome==='hit'?'멘탈 · 승부처에서 안타를 만들었어요.':outcome==='walk'?'멘탈 · 승부처에서 공을 골라 볼넷으로 출루했어요.':outcome==='k'?'멘탈 · 압박이 큰 타석에서 삼진으로 물러났어요.':'멘탈 · 승부처에서 범타로 물러났어요.';}
function pitch(s,r){const c=setup(s);c.appearances++;c.outs+=r.outs;c.er+=r.er;if(!r.er)c.escapes++;c.latest=!r.er?'멘탈 · 압박 속에서도 무실점으로 이닝을 마쳤어요.':'멘탈 · 긴장된 승부에서 '+r.er+'자책점을 허용했어요.';}
function valid(s){const c=s.clutchSeason;if(c===undefined)return true;return c&&['pa','h','k','bb','appearances','outs','er','escapes'].every(k=>Number.isInteger(c[k])&&c[k]>=0)&&c.h+c.k+c.bb<=c.pa&&c.escapes<=c.appearances&&typeof c.latest==='string'&&c.latest.length<120;}
const vb=G.valid;G.valid=s=>vb(s)&&valid(s);const mb=G.migrate;G.migrate=s=>{const v=mb(s);return v&&valid(v)?v:null;};
root.Clutch={setup,adjustment,bat,pitch,valid};if(typeof module!=='undefined')module.exports=root.Clutch;
})(globalThis);
