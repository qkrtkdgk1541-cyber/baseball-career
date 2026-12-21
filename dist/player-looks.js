(function(root){
'use strict';
const G=root.Game,list=[{"id":"lg","name":"LG 트윈스","short":"LG","league":"KBO","col":0,"row":0},{"id":"kia","name":"KIA 타이거즈","short":"KIA","league":"KBO","col":1,"row":0},{"id":"samsung","name":"삼성 라이온즈","short":"삼성","league":"KBO","col":2,"row":0},{"id":"hanwha","name":"한화 이글스","short":"한화","league":"KBO","col":3,"row":0},{"id":"lotte","name":"롯데 자이언츠","short":"롯데","league":"KBO","col":4,"row":0},{"id":"doosan","name":"두산 베어스","short":"두산","league":"KBO","col":0,"row":1},{"id":"ssg","name":"SSG 랜더스","short":"SSG","league":"KBO","col":1,"row":1},{"id":"kt","name":"KT 위즈","short":"KT","league":"KBO","col":2,"row":1},{"id":"nc","name":"NC 다이노스","short":"NC","league":"KBO","col":3,"row":1},{"id":"kiwoom","name":"키움 히어로즈","short":"키움","league":"KBO","col":4,"row":1},{"id":"yankees","name":"뉴욕 양키스","short":"양키스","league":"MLB","col":0,"row":2},{"id":"dodgers","name":"LA 다저스","short":"다저스","league":"MLB","col":1,"row":2},{"id":"redsox","name":"보스턴 레드삭스","short":"보스턴","league":"MLB","col":2,"row":2},{"id":"cubs","name":"시카고 컵스","short":"컵스","league":"MLB","col":3,"row":2},{"id":"sfgiants","name":"샌프란시스코 자이언츠","short":"SF","league":"MLB","col":4,"row":2},{"id":"mets","name":"뉴욕 메츠","short":"메츠","league":"MLB","col":0,"row":3},{"id":"phillies","name":"필라델피아 필리스","short":"필리스","league":"MLB","col":1,"row":3},{"id":"cardinals","name":"세인트루이스 카디널스","short":"카디널스","league":"MLB","col":2,"row":3},{"id":"braves","name":"애틀랜타 브레이브스","short":"애틀랜타","league":"MLB","col":3,"row":3},{"id":"astros","name":"휴스턴 애스트로스","short":"휴스턴","league":"MLB","col":4,"row":3},{"id":"yomiuri","name":"요미우리 자이언츠","short":"요미우리","league":"NPB","col":0,"row":4},{"id":"hanshin","name":"한신 타이거스","short":"한신","league":"NPB","col":1,"row":4},{"id":"softbank","name":"후쿠오카 소프트뱅크 호크스","short":"소프트뱅크","league":"NPB","col":2,"row":4},{"id":"orix","name":"오릭스 버펄로스","short":"오릭스","league":"NPB","col":3,"row":4},{"id":"fighters","name":"홋카이도 닛폰햄 파이터스","short":"닛폰햄","league":"NPB","col":4,"row":4}],legacy={batter:'yankees',pitcher:'dodgers',fielder:'lg'},asset='assets/standing-uniform-atlas-v71.png';
function resolve(s){const id=legacy[s?.appearance]||s?.appearance;return list.find(l=>l.id===id)||list[0];}
function valid(s){return s?.appearance===undefined||typeof s.appearance==='string'&&(list.some(l=>l.id===s.appearance)||Object.hasOwn(legacy,s.appearance));}
function choose(s,id){if(!s||!list.some(l=>l.id===id))throw Error('선수의 유니폼 모습을 선택해 주세요.');s.appearance=id;}
// Centers of the visible figures in the 1254px square uniform atlas, in sheet order.
const previewCenters = [
  [[140.5,128.5],[384.5,129.5],[627.5,129.5],[871.5,129.5],[1115.5,129.5]],
  [[140.5,378.5],[384.5,380],[628.5,379.5],[872,379.5],[1116,379.5]],
  [[141,628],[385,628.5],[628,629],[871.5,628.5],[1116,628.5]],
  [[140.5,877],[384.5,878],[628,878],[871.5,878],[1116.5,878]],
  [[141,1128],[385.5,1129],[628.5,1129],[872,1128.5],[1116.5,1129]]
];
function previewCenter(s) {
  const { col, row } = resolve(s);
  return previewCenters[row][col].map(pixel => (pixel / 1254 * 100).toFixed(4) + '%');
}
function cell(s,width,height){const l=resolve(s);return {x:l.col*width/5,y:l.row*height/5,width:width/5,height:height/5};}
const create=G.create;G.create=(...args)=>{const s=create(...args);s.appearance='lg';return s;};
const validBefore=G.valid;G.valid=s=>validBefore(s)&&valid(s);
const migrate=G.migrate;G.migrate=s=>{const v=migrate(s);if(!v||!valid(v))return null;v.appearance=resolve(v).id;return v;};
root.PlayerLooks={list,asset,resolve,choose,cell,valid,previewCenter};if(typeof module!=='undefined')module.exports=root.PlayerLooks;
})(globalThis);
