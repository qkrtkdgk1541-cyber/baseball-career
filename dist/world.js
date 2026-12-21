(function(root){
'use strict';
const schools={서울:['덕수고등학교','서울고등학교','휘문고등학교','충암고등학교','장충고등학교','신일고등학교','경기고등학교','배명고등학교'],부산:['경남고등학교','부산고등학교','부산공업고등학교','개성고등학교'],대구:['경북고등학교','대구고등학교','대구상원고등학교'],인천:['인천고등학교','동산고등학교','제물포고등학교'],광주:['광주제일고등학교','광주동성고등학교','광주진흥고등학교'],대전:['대전고등학교','대전제일고등학교'],울산:['울산공업고등학교'],세종:[],경기:['유신고등학교','야탑고등학교','안산공업고등학교','충훈고등학교','부천고등학교'],강원:['강릉고등학교','설악고등학교','원주고등학교'],충북:['세광고등학교','청주고등학교'],충남:['북일고등학교','공주고등학교'],전북:['전주고등학교','군산상일고등학교'],전남:['화순고등학교'],경북:['포항제철고등학교','경주고등학교'],경남:['마산고등학교','마산용마고등학교','김해고등학교','물금고등학교'],제주:['제주고등학교']};
const leagues={HS:{name:'고교야구',country:'대한민국',level:32},KBO:{name:'KBO',country:'대한민국',level:51,description:'한국 프로야구 · 고교 졸업 후 입단'},MLB:{name:'MLB',country:'미국 · 캐나다',level:77,description:'미국 진출은 싱글A부터 · OVR 74 이상이면 메이저 계약 가능'},NPB:{name:'NPB',country:'일본',level:65,description:'일본 프로야구 · 센트럴·퍼시픽 12개 구단'},CPBL:{name:'CPBL',country:'대만',level:48,description:'대만 프로야구 · 6개 구단'},LIDOM:{name:'LIDOM',country:'도미니카공화국',level:59,winter:true,description:'도미니카 겨울리그 · 정규 소속팀 유지, 비시즌 4주 참가'},ABL:{name:'ABL',country:'호주',level:43,winter:true,description:'호주 겨울리그 · 정규 소속팀 유지, 비시즌 4주 참가'},A:{name:'MiLB · 싱글A',country:'미국',level:45},AA:{name:'MiLB · 더블A',country:'미국',level:58},AAA:{name:'MiLB · 트리플A',country:'미국',level:68}};
const make=(prefix,rows)=>rows.map(([name,native],i)=>({id:prefix+'-'+i,name,native:native||name}));
const teams={
 KBO:make('kbo',[['LG 트윈스'],['두산 베어스'],['키움 히어로즈'],['SSG 랜더스'],['KT 위즈'],['한화 이글스'],['삼성 라이온즈'],['KIA 타이거즈'],['롯데 자이언츠'],['NC 다이노스']]),
 NPB:make('npb',[['한신 타이거스','Hanshin Tigers'],['요코하마 DeNA 베이스타스','Yokohama DeNA BayStars'],['요미우리 자이언츠','Yomiuri Giants'],['주니치 드래건스','Chunichi Dragons'],['히로시마 도요 카프','Hiroshima Toyo Carp'],['도쿄 야쿠르트 스왈로스','Tokyo Yakult Swallows'],['후쿠오카 소프트뱅크 호크스','Fukuoka SoftBank Hawks'],['홋카이도 닛폰햄 파이터스','Hokkaido Nippon-Ham Fighters'],['오릭스 버펄로스','Orix Buffaloes'],['도호쿠 라쿠텐 골든이글스','Tohoku Rakuten Golden Eagles'],['사이타마 세이부 라이온스','Saitama Seibu Lions'],['지바 롯데 마린스','Chiba Lotte Marines']]),
 CPBL:make('cpbl',[['중신 브라더스','中信兄弟'],['퉁이 세븐일레븐 라이온스','統一7-ELEVEn獅'],['라쿠텐 몽키스','樂天桃猿'],['푸방 가디언스','富邦悍將'],['웨이취안 드래건스','味全龍'],['타이강 호크스','台鋼雄鷹']]),
 LIDOM:make('lidom',[['티그레스 델 리세이','Tigres del Licey'],['레오네스 델 에스코히도','Leones del Escogido'],['아길라스 시바에냐스','Águilas Cibaeñas'],['에스트레야스 오리엔탈레스','Estrellas Orientales'],['히간테스 델 시바오','Gigantes del Cibao'],['토로스 델 에스테','Toros del Este']]),
 ABL:make('abl',[['애들레이드 자이언츠','Adelaide Giants'],['브리즈번 밴디츠','Brisbane Bandits'],['퍼스 히트','Perth Heat'],['시드니 블루삭스','Sydney Blue Sox']]),
 MLB:[]
};
const sources=[['KBO 구단 소개','https://www.koreabaseball.com/Kbo/League/TeamInfo.aspx'],['MLB 구단 목록','https://www.mlb.com/team'],['MLB·MiLB 2026 구단 데이터','https://statsapi.mlb.com/api/v1/teams?sportIds=1,11,12,14&season=2026'],['NPB 구단 목록','https://npb.jp/eng/teams/'],['CPBL 구단 목록','https://cpbl.com.tw/standings/season'],['LIDOM 구단 목록','https://lidom.com/'],['ABL 2026–27 일정·구단','https://theabl.com.au/schedule2627/'],['학교알리미','https://www.schoolinfo.go.kr/'],['KBSA 대회 정보','https://result.sports.or.kr/BA/']];
root.World={schools,leagues,teams,sources,mainLeagues:['KBO','MLB','NPB','CPBL'],winterLeagues:['LIDOM','ABL'],checkedAt:'2026-10-29'};
if(typeof module!=='undefined')module.exports=root.World;
})(globalThis);
