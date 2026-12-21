(function(root){
'use strict';const G=root.Game,clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const setup=s=>s.longevity??={version:1,offset:0,protection:0,remaining:0,carry:Array(6).fill(0),lastYear:null};
const retirementAge=s=>Math.min(45,36+Math.floor(s.longevity?.offset||0));
const biological=s=>s.age-(s.longevity?.offset||0);
function apply(s,e){const l=setup(s),before=l.offset;l.offset=clamp(l.offset+e.offset,0,9);l.protection=l.remaining?Math.max(l.protection,e.protection):e.protection;l.remaining=Math.max(l.remaining,2);return {offset:l.offset-before,protection:l.protection,remaining:l.remaining};}
function season(s){if(s.phase!=='regular')return null;const l=setup(s);if(l.lastYear===s.year)return null;l.lastYear=s.year;const before=[...s.stats],load=Math.max(0,biological(s)-29)*.25,shield=l.remaining?1-l.protection:1;
 for(let i=0;i<6;i++){const amount=load*shield*(i===5?.25:[2,4].includes(i)?.65:1)+l.carry[i],loss=Math.floor(amount+1e-9);s.stats[i]=Math.max(1,s.stats[i]-loss);l.carry[i]=s.stats[i]===1?0:amount-loss;}
 if(l.remaining)l.remaining--;const losses=before.map((v,i)=>v-s.stats[i]);return {losses,protected:shield<1,retirementAge:retirementAge(s)};}
function valid(s){const l=s.longevity;if(l===undefined)return true;return l&&l.version===1&&Number.isFinite(l.offset)&&l.offset>=0&&l.offset<=9&&Number.isFinite(l.protection)&&l.protection>=0&&l.protection<=.8&&Number.isInteger(l.remaining)&&l.remaining>=0&&l.remaining<=2&&Array.isArray(l.carry)&&l.carry.length===6&&l.carry.every(n=>Number.isFinite(n)&&n>=0&&n<1)&&(l.lastYear===null||Number.isInteger(l.lastYear));}
const vb=G.valid;G.valid=s=>vb(s)&&valid(s);const mb=G.migrate;G.migrate=s=>{const v=mb(s);return v&&valid(v)?v:null;};
root.Longevity={setup,apply,season,biological,retirementAge,valid};if(typeof module!=='undefined')module.exports=root.Longevity;
})(globalThis);
