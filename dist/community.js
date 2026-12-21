(function(root){
'use strict';
const hash=t=>[...t].reduce((v,c)=>(Math.imul(v,31)+c.charCodeAt(0))>>>0,29),aliases=['퇴근후직관','오늘도풀카운트','불펜전화받아','기록지보는사람','야구는9회부터','야근대신야구','파울볼수집가','외야석단골','구속보다제구','타석은길게','전광판구경중','내일도야구봄','주말엔더블헤더','삼진은셀프','득점권때못봄','중계켜놓고일함','볼넷도출루다','응원석끝자리','직관가면이김','글러브길들이는중'];
const pitchInnings=n=>Math.floor(n/3)+['','⅓','⅔'][n%3]+'이닝';
const fmt=n=>n>=100000000?(n/100000000).toFixed(1)+'억':Math.round(n/10000).toLocaleString('ko-KR')+'만';
function make(s,kind,entry){const h=entry||s.history.at(-1);if(!h)return [];let seed=hash([s.name,kind,h.year,h.team||h.to,h.hr,h.er,h.salary,h.award].join(':'));const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)],pitcher=s.pos==='투수',winter=h.kind==='winter'||h.winter,scale=winter?3:1,board=h.league==='HS'?'고교야구 게시판':['MLB','A','AA','AAA','NPB'].includes(h.league)?'해외야구 게시판':'야구 팬 게시판',posts=[];
 const add=(text,tone='기록',reply=null)=>posts.push({text,tone,reply});
 if(kind==='transfer'){
 add(`${s.name}, ${h.renewal?'재계약':h.winter?'겨울리그 참가':'새 팀 합류'}… ${h.to}, ${h.contract?.years>1?h.contract.years+'년 총액 '+fmt(h.contract.total)+'원 · ':''}${h.winter?'참가 보수':'연봉'} ${fmt(h.salary)}원 합의.`, '소식');
 add(pick(h.renewal?['남아줬네 ㅋㅋ 내년에도 잘 부탁한다','유니폼 또 안 사도 되겠다. 올해보다 더 잘해보자','일단 잔류 확정이면 한시름 놨다']:h.winter?['겨울에도 야구한다니 좋긴 한데 몸 관리 잘했으면','새 리그에서 어디까지 통할지 궁금하네','겨울리그까지 가네 ㅋㅋ 경험치 많이 먹고 와라']:['오피셜 떴네 ㅋㅋ 새 유니폼 적응부터 해야겠다','이제 남의 팀 선수 아니네. 일단 환영합니다','영입은 했으니 기회는 좀 꾸준히 줬으면']), '기대');
 add(`${h.renewal?'재계약':'계약'} ${h.contract?.years>1?'총액 '+fmt(h.contract.total):'연봉 '+fmt(h.salary)}원이면 결국 성적으로 증명해야지. 시즌 끝나고 다시 보자.`, '신중');
 add(pick(['훈련 때 잘한다는 얘기 말고 실전에서 보고 싶다','팬 마음이야 바로 잘했으면 하는데 적응할 시간은 줘야지','새 시즌 빨리 와라. 벌써 라인업 짜고 있음 ㅋㅋ']), '응원');
 add(pitcher?'구위도 구위인데 건강하게 시즌 도는 게 먼저다':'타순 어디 놓을지 궁금하네. 출루부터 꾸준히 해주면 좋겠다', '전망');
 }else{
 const avg=h.ab?h.h/h.ab:0,era=h.outs?h.er*27/h.outs:99,r=h.teamResult,mvp=h.awardRace?.contests.find(c=>c.kind==='mvp');
 add(`${s.name}, ${h.year}${winter?' 겨울리그':''} 마감. ${pitcher?h.g+'등판 · '+(h.outs?h.er*27/h.outs:0).toFixed(2)+' ERA · '+h.k+'K':h.g+'경기 · 타율 '+avg.toFixed(3)+' · '+h.hr+'홈런 · '+h.rbi+'타점'}${h.award?'… '+h.award+' 수상.':'.'}`,'소식');
 if(pitcher&&h.outs>0){const role=h.pitching?.role;
 if(role==='closer')add(h.sv*scale>=25?pick([`${h.sv}세이브면 9회 맡길 만하지 ㅋㅋ 끝날 때까지 편히 보게 해줘`,`${h.sv}세이브 쌓은 건 인정. 마무리는 꾸준한 게 제일 어렵다`]):`${h.sv}세이브, 블론 ${h.bs||0}개. 내년엔 마무리 자리 지킬 수 있을지 봐야겠네`,'불펜');
 else if(role==='setup')add(`${h.hld}홀드에 ${h.k}K. 세이브보다 티는 덜 나도 이런 이닝 막아주는 게 진짜 크지`,'불펜');
 else add(era<=3.2?pick([`평자 ${era.toFixed(2)}에 ${h.k}K면 박수 쳐야지. 오늘은 안 깐다 ㅋㅋ`,`${h.w}승만 보지 말고 평자 ${era.toFixed(2)}도 봐라. 이 정도면 할 일 했다`]):pick([`평자 ${era.toFixed(2)}면 탈삼진 많아도 점수 준 건 봐야지. 내년엔 좀 줄이자`,`${h.k}K는 좋은데 평자 ${era.toFixed(2)}가 아쉽네. 잡을 때 확실히 잡아야`]),'투구');
 add(h.bb>0?`${pitchInnings(h.outs)}에 볼넷 ${h.bb}개. 제구 잡히면 지금보다 훨씬 편하게 던질 듯`:'볼넷 없이 던진 건 좋네. 다음 시즌도 스트라이크 먼저 잡자','기록',(h.pitching?.role==='starter'?h.outs*scale<324:h.g*scale<35)?'출장 표본도 같이 보자. 적은 경기로 단정하긴 이르다':null);
 }else if(pitcher){add('올해는 등판 기록이 없네. 일단 마운드에서 기회 잡는 것부터 시작하자','출전');add('출장 기록이 없으면 실적을 평가하긴 어렵지. 다음 시즌 준비 잘했으면','신중');}else{
 if(h.hr*scale>=30)add(pick([`${h.hr}홈런 ${h.rbi}타점 ㅋㅋ 이 맛에 중심타선 보는 거지`,`${winter?'48경기에서 ':''}${h.hr}홈런이면 장타는 확실하네. 넘어갈 때 타구음이 다름`,`${h.hr}홈런 쳐줬으면 오늘만큼은 삼진 얘기 쉬자 ㅋㅋ`]),'장타');
 else if(avg>=.3&&h.ab*scale>=300)add(pick([`타율 ${avg.toFixed(3)}에 ${h.h}안타. 방망이는 숫자로 말하는 거지`,`${h.h}안타면 꾸준히 쳤네. 한 방 없어도 계속 살아나가는 게 큼`,`이제 ${s.name} 타석 오면 뭔가 기대하게 됨 ㅋㅋ`]),'타격');
 else add(h.ab*scale<300?`${h.ab}타수면 아직 표본 얘기 나올 수밖에 없음. 출장 더 보고 판단하자`:avg>=.28?`타율 ${avg.toFixed(3)}에 ${h.h}안타면 나쁘지 않지. 내년에는 한 단계 더 올라가보자`:`타율 ${avg.toFixed(3)}는 아쉽다. 잘 맞은 날도 있었는데 꾸준함이 필요해`,'신중');
 add(h.bb>0?`${h.bb}볼넷에 ${h.k}삼진. 타율만 보지 말고 출루도 같이 보자`:`${h.k}삼진보다 볼넷 0개가 더 눈에 들어오네. 존 싸움은 좀 길게 갔으면`,'기록',h.bb>h.k?'ㅇㅇ 출루하면 뒤 타자가 해결할 기회라도 생기지':null);
 }
 if(mvp?.won)add(pick([`MVP 경쟁 뚫었네 ㅋㅋ 후보 기록 보니까 받을 만했다`,`올해 MVP는 ${s.name}. 이건 인정이지`,`MVP까지 받네. 이번 시즌 끝까지 본 보람 있다`]),'수상');
 else if(mvp?.winner)add(mvp.eligible?`${mvp.label} 결과 떴네. 수상자는 ${mvp.winner.name}. ${mvp.rank<=5?'우리 선수 '+mvp.rank+'위라 아쉽긴 한데 경쟁자 기록도 보긴 해야 함':'우린 '+mvp.rank+'위네. 상위권 기록 보니까 아직 격차가 있긴 함'}`:`${mvp.label} 수상자는 ${mvp.winner.name}. 우린 일단 규정 출장부터 채우자`,'수상',mvp.eligible?'팬심 빼고 기록 놓고 보면 이해는 됨. 내년에 다시 붙자':null);
 else if(h.award)add(`${h.award} 받았네. 시즌 내내 고생했다 ㅋㅋ`,'수상');
 if(r)add(r.playerChampion?pick(['개인 성적도 봤고 우승까지 봤다. 이게 야구 보는 맛이지 ㅋㅋ','정규시즌 순위는 순위고 마지막에 우승컵 든 건 우리다 ㅋㅋ','우승 사진 찍었으면 올해 직관비는 안 아깝다']):r.qualified?`${r.rank}위로 가을무대 간 건 좋았는데 마지막이 아쉽네. 우승컵은 ${r.champion} 쪽으로 갔네`:`팀 ${r.rank}위면 개인 기록 좋아도 마냥 웃긴 힘드네. 내년엔 같이 올라가자`,'팀 성적');
 else add(pick(['올해 기록 저장해둔다. 내년에 얼마나 달라지는지 보자','이 선수는 다음 시즌까지 봐야지. 지금 끝낼 얘기는 아닌 듯','결국 안 다치고 꾸준히 나오는 게 제일 중요함']),'다음 시즌');
 }
 const remaining=[...aliases];return posts.map((p,i)=>({name:i===0?'더그아웃 브리핑':remaining.splice(Math.floor(rand()*remaining.length),1)[0],board:i===0?'시즌 소식':board,text:p.text,tone:p.tone,likes:Math.floor(12+rand()*480),...(p.reply?{reply:p.reply}:{}),article:i===0}));
}
root.Community={make};if(typeof module!=='undefined')module.exports=root.Community;
})(globalThis);
