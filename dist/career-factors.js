(function(root){
'use strict';
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
function setup(s){if(!s.factors)s.factors={version:1,reputation:clamp((s.scout||0)*.65+8),morale:60,growthPace:50};delete s.energy;return s.factors;}
function valid(s){const f=s?.factors;return !Object.hasOwn(s||{},'energy')&&!!f&&f.version===1&&['reputation','morale','growthPace'].every(k=>Number.isInteger(f[k])&&f[k]>=0&&f[k]<=100);}
function apply(s,effects){const f=setup(s),actual={};for(const key of ['reputation','morale','growthPace']){const before=f[key];f[key]=clamp(before+(effects[key]||0));actual[key]=f[key]-before;}return actual;}
function growth(s){const f=setup(s);return (.8+f.growthPace*.004)*(.96+f.morale*.0008);}
function performance(s){return (setup(s).morale-50)/50;}
function training(s,rand){if(rand()<.2)apply(s,{growthPace:1,morale:1});}
function season(s,h){const good=s.pos==='투수'?h.outs>0&&h.er*27/h.outs<=3.6:h.ab>0&&h.h/h.ab>=.28;apply(s,{reputation:(h.g?good?4:1:0)+(h.award?4:0),morale:good?3:-3,growthPace:s.factors.growthPace>55?-1:s.factors.growthPace<45?1:0});}
root.CareerFactors={setup,valid,apply,growth,performance,training,season};
if(typeof module!=='undefined')module.exports=root.CareerFactors;
})(globalThis);
