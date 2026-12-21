(function(root){
'use strict';
const catalog={
 slugger:{name:'거포',focus:[1,0],stats:[49,50,38,35,42,42]},
 contact:{name:'교타자',focus:[0,2],stats:[53,32,44,43,42,42]},
 athlete:{name:'호타준족',focus:[0,3],stats:[48,43,37,49,40,39]},
 runner:{name:'마성의 주자',focus:[3,5],stats:[40,32,40,54,42,48]},
 catcher:{name:'안방마님',focus:[4,5],stats:[39,40,38,32,57,50],position:'포수'},
 charger:{name:'돌격대장',focus:[1,3],stats:[40,52,35,51,40,38]},
 speed:{name:'5툴 선수',focus:[3,4],stats:[42,42,42,44,44,42]}
};
const types=pos=>Object.keys(catalog).filter(k=>!catalog[k].position||catalog[k].position===pos);
root.BatterTypes={catalog,types,label:type=>catalog[type]?.name||'타자'};
if(typeof module!=='undefined')module.exports=root.BatterTypes;
})(globalThis);
