'use strict';
// Creation preferences are separate from the career save; loading them never resumes a career.
const creationPreferencesKey='baseball-creation-settings-v1';
UI.creationPreferences=()=>{try{const p=JSON.parse(localStorage.getItem(creationPreferencesKey));if(!p||(p.pitchRole!==undefined&&!['starter','relief','closer'].includes(p.pitchRole))||typeof p.name!=='string'||!p.name.trim()||p.name.length>16||!Number.isInteger(p.jersey)||p.jersey<0||p.jersey>99||!Game.selectablePositions.includes(p.pos)||!Origins.countries[p.nationality]||!Origins.countries[p.startCountry]||!Origins.countries[p.startCountry].regions.includes(p.region)||!Game.schools[p.region]?.includes(p.school))return null;return p;}catch{return null;}};
UI.rememberCreation=d=>{const p={name:d.name,jersey:Number(d.jersey),pos:d.pos,nationality:d.nationality,startCountry:d.startCountry,region:d.region,school:d.school,pitchRole:d.pitchRole||d.pitchStyle?.split(':')[0]||'starter',throwForm:d.throwForm||d.pitcher?.form||'overhand',throwHand:d.throwHand||d.pitcher?.hand||'R',usResident:d.usResident??d.amateurProfile?.usResident??d.startCountry==='US'};try{localStorage.setItem(creationPreferencesKey,JSON.stringify(p));}catch{}};
UI.makeCandidates=d=>{
 if(d.pos==='투수'&&typeof PitcherStyles!=='undefined'&&!PitcherStyles.groups[d.pitchRole])d.pitchRole='starter';
 const previous=Object.keys(d.candidates||{}).join(','),types=d.pos==='투수'?(typeof PitcherStyles!=='undefined'?PitcherStyles.options(d.pitchRole||'starter').map(v=>v.type):['velocity','breaking','control','stamina']):Game.batterTypes(d.pos);
 for(let i=types.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[types[i],types[j]]=[types[j],types[i]];}
 if(types.slice(0,3).join(',')===previous)types.push(types.shift());
 const candidates={};for(const type of types.slice(0,3)){
  const c=d.pos==='투수'&&typeof PitcherStyles!=='undefined'?PitcherStyles.createCandidate(d,type):Game.create(d.name,d.pos,type,d.region,d.school),base=[...c.stats];
  for(let j=0;j<30;j++){const from=Math.floor(Math.random()*6),to=Math.floor(Math.random()*6);if(from!==to&&c.stats[from]>base[from]-4&&c.stats[to]<base[to]+4){c.stats[from]--;c.stats[to]++;}}
  // Keep both advertised strengths above the other attributes without changing the total.
  const main=Game.mainStats(c),other=[0,1,2,3,4,5].filter(i=>!main.includes(i));
  for(const i of main){let donor=other.reduce((a,b)=>c.stats[a]>c.stats[b]?a:b);while(c.stats[i]<=c.stats[donor]){c.stats[i]++;c.stats[donor]--;donor=other.reduce((a,b)=>c.stats[a]>c.stats[b]?a:b);}}
  const old=d.candidates?.[type];if(old&&old.stats.every((n,i)=>n===c.stats[i])){c.stats[main[0]]++;c.stats[other[0]]--;}
  c.potential=c.potential.map((n,i)=>Math.max(n,c.stats[i]));
  candidates[type]=c;
 }
 d.candidates=candidates;d.type=Object.keys(candidates)[0];d.focus=[];d.focusInitialized=false;
};
UI.candidateChoices=d=>{
 if(!d.candidates)UI.makeCandidates(d);
 $('#wizard-content').innerHTML=`${d.pos==='투수'&&typeof PitcherStyles!=='undefined'?'<div class="pitch-style-tabs" role="group" aria-label="육성할 투수 보직">'+Object.entries(PitcherStyles.groups).map(([id,name])=>'<button type="button" data-style-role="'+id+'" aria-pressed="'+((d.pitchRole||'starter')===id)+'">'+name+'</button>').join('')+'</div>':''}<p class="candidate-note small">능력치 합계는 모두 ${Object.values(d.candidates)[0].stats.reduce((a,n)=>a+n,0)} · 주요 능력치 두 가지가 달라요.</p><div class="candidate-list">${Object.entries(d.candidates).map(([type,c])=>`<button class="card style-card ${type===d.type?'selected':''}" data-style="${type}" aria-pressed="${type===d.type}"><div class="row"><strong>${esc(playerType(c))}</strong><span class="selection-circle">${type===d.type?'✓':'○'}</span></div><div class="candidate-strengths">${Game.mainStats(c).map(i=>`<span class="stat-chip">${Game.statNames(c)[i]} ${c.stats[i]}</span>`).join('')}</div>${type===d.type?`<div class="style-attributes">${Game.statNames(c).map((n,i)=>`<div class="attribute-row ${Game.mainStats(c).includes(i)?'main-attribute':''}"><span>${n}</span><div class="bar"><i style="width:${c.stats[i]}%"></i></div><b>${c.stats[i]}</b></div>`).join('')}</div>`:''}</button>`).join('')}</div><button class="quiet reroll-candidates" id="other-candidates">다른 후보 보기 ↻</button>`;
 document.querySelectorAll('[data-style-role]').forEach(b=>b.onclick=()=>{if(d.pitchRole===b.dataset.styleRole)return;d.pitchRole=b.dataset.styleRole;d.candidates=null;UI.makeCandidates(d);UI.creation();});
 document.querySelectorAll('[data-style]').forEach(b=>b.onclick=()=>{d.type=b.dataset.style;d.focus=[];d.focusInitialized=false;UI.creation();});
 $('#other-candidates').onclick=()=>{UI.makeCandidates(d);UI.creation();};
};
// Compact rows retain every nationality, school, pitching and draft eligibility choice.
UI.identity=d=>{
 d.nationality??='KR';d.startCountry??='KR';d.throwForm??='overhand';d.throwHand??='R';
 const previous=UI.creationPreferences(),select=(id,label,html)=>`<div class="identity-row"><label for="${id}">${label}</label><select id="${id}">${html}</select></div>`;
 $('#wizard-content').innerHTML=`<section class="card previous-settings"><div><strong>지난 설정 불러오기</strong><small>${previous?esc(previous.name)+' · '+esc(previous.pos)+' · '+esc(previous.school):'처음 만든 선수의 설정이 여기에 저장돼요.'}</small></div><button id="load-creation-settings" ${previous?'':'disabled'}>불러오기</button></section><div class="card info-form"><div class="identity-fields"><div><label for="name">이름</label><input id="name" autocomplete="off" maxlength="16" value="${esc(d.name)}"></div><div><label for="jersey">등번호</label><input id="jersey" type="text" inputmode="numeric" pattern="[0-9]{1,2}" maxlength="2" autocomplete="off" value="${esc(d.jersey)}"></div></div></div><div class="card info-form identity-options">${select('position','포지션',Game.selectablePositions.map(p=>`<option ${p===d.pos?'selected':''}>${p}</option>`).join(''))}<div id="pitcher-identity"></div>${select('nationality','국적',Object.entries(Origins.countries).map(([id,c])=>`<option value="${id}" ${d.nationality===id?'selected':''}>${c.name}</option>`).join(''))}${select('start-country','시작 나라 · 리그',Object.entries(Origins.countries).map(([id,c])=>`<option value="${id}" ${d.startCountry===id?'selected':''}>${c.name} · ${id==='US'?'MLB':id==='KR'?'KBO':id==='JP'?'NPB':id==='TW'?'CPBL':id==='DO'?'LIDOM':'ABL'}</option>`).join(''))}<div id="draft-identity"></div>${select('region','지역','')}${select('school','학교 · 육성팀','')}</div><p class="small identity-hint" id="origin-note"></p>`;
 const readLoose=()=>{for(const [key,id] of [['name','name'],['jersey','jersey'],['pos','position'],['nationality','nationality'],['startCountry','start-country'],['region','region'],['school','school'],['throwForm','throw-form'],['throwHand','throw-hand']])if($('#'+id))d[key]=$('#'+id).value;if($('#us-resident'))d.usResident=$('#us-resident').value==='yes';};
 const schools=()=>{const list=Game.schools[$('#region').value]||[];$('#school').innerHTML=list.map(n=>`<option ${n===d.school?'selected':''}>${esc(n)}</option>`).join('');$('#wizard-next').disabled=!list.length;};
 const regions=()=>{$('#region').innerHTML=Origins.countries[$('#start-country').value].regions.map(r=>`<option ${r===d.region?'selected':''}>${esc(r)}</option>`).join('');schools();};
 const pitching=()=>{$('#pitcher-identity').innerHTML=$('#position').value==='투수'?select('throw-form','투구폼',Object.entries(Pitching.forms).map(([id,n])=>`<option value="${id}" ${id===d.throwForm?'selected':''}>${n}</option>`).join(''))+select('throw-hand','던지는 손',Object.entries(Pitching.hands).map(([id,n])=>`<option value="${id}" ${id===d.throwHand?'selected':''}>${n}</option>`).join('')):'';};
 const residency=()=>{$('#draft-identity').innerHTML=$('#start-country').value==='US'?select('us-resident','신인 참가 경로',`<option value="yes" ${d.usResident!==false?'selected':''}>미국·캐나다 거주 · 드래프트</option><option value="no" ${d.usResident===false?'selected':''}>국제 아마추어 · 비거주</option>`):'';};
 const hint=()=>{$('#origin-note').textContent=$('#nationality').value==='KR'?'한국 국적은 해외에서 시작해도 병역 일정이 적용돼요.':'16세, 선택한 나라의 학교·육성 무대에서 시작해요.';};
 regions();pitching();residency();hint();
 $('#position').onchange=()=>{readLoose();pitching();};$('#start-country').onchange=()=>{readLoose();regions();residency();};$('#region').onchange=schools;$('#nationality').onchange=hint;
 $('#jersey').oninput=e=>{e.target.value=e.target.value.replace(/[^0-9]/g,'').slice(0,2);};
 $('#wizard-content').addEventListener('input',readLoose);$('#wizard-content').addEventListener('change',readLoose);
 $('#load-creation-settings').onclick=()=>{if(!previous)return;Object.assign(d,previous,{step:1,candidates:null,focus:[],focusInitialized:false});UI.creation();};
};
const creationBeforeCompact=UI.creation,renderBeforeCompact=UI.render,bindBeforeCompact=UI.bind,summaryBeforeCompact=UI.seasonSummary;
UI.creation=()=>{creationBeforeCompact();$('.wizard').dataset.step=UI.draft.step;};
UI.render=()=>{if(state&&!UI.creationPreferences())UI.rememberCreation(state);renderBeforeCompact();document.body.dataset.screen=state?tab:'creation';};
UI.bind=()=>{
 if(tab==='season'&&state&&!state.event){const app=$('#app'),overview=app.querySelector('.season-overview'),history=[...app.children].find(e=>e.querySelector('h2')?.textContent==='전체 시즌');
  if(overview){const extra=[...app.children].filter(e=>e!==overview&&e!==history&&!e.matches('.bottom-nav,.season-cta,.screen-heading,.pitch-role-preference')&&!e.querySelector('[data-training]'));
   if(extra.length){const details=document.createElement('details');details.className='card season-settings';details.innerHTML='<summary>시즌 준비와 세부 정보 <span>기용 · 훈련 · 대표팀 · 계약</span></summary>';overview.after(details);extra.forEach(e=>details.append(e));}
  }
  if(history){const details=document.createElement('details');details.className='card season-archive';details.innerHTML=`<summary>지난 시즌 기록 <span>${state.history.length}시즌</span></summary>`;history.replaceWith(details);details.append(history);const settings=app.querySelector('.season-settings');if(settings)settings.append(details);}
 }
 if(tab==='season'&&state?.pos==='투수'&&!state.event){const preference=$('#season-pitch-role')?.closest('.pitch-role-preference'),info=[...$('#app').children].find(e=>e.querySelector('[data-training]'));if(preference&&info){const rows=info.querySelectorAll('.detail-list>div');if(rows[1])rows[1].remove();preference.querySelector('p')?.remove();preference.classList.remove('card');info.querySelector('[data-training]').before(preference);}}
 if(tab==='season'&&state?.event){const app=$('#app'),paths=app.querySelector('.path-list');if(paths){const extra=[...app.children].filter(e=>!e.matches('.next-story,.path-list,.bottom-nav,.screen-heading')&&!e.querySelector('[data-draft-ceremony]'));if(extra.length){const details=document.createElement('details');details.className='card season-settings';details.innerHTML='<summary>시즌 정보와 지난 기록</summary>';paths.after(details);extra.forEach(e=>details.append(e));}}}
 bindBeforeCompact();
};
UI.seasonSummary=index=>{summaryBeforeCompact(index);const body=$('#modal-content .modal-body');if(!body)return;const awards=body.querySelector('.awards-review');if(awards){const details=document.createElement('details');details.className='report-disclosure';details.innerHTML='<summary>개인상 결과 비교</summary>';[...awards.children].filter(e=>e.matches('p,details')).forEach(e=>details.append(e));awards.append(details);awards.querySelectorAll('.award-contest').forEach(e=>e.open=false);}const sections=[...body.querySelectorAll(':scope > .report-section')];for(const section of sections){const h=section.querySelector('h3');if(!h)continue;const details=document.createElement('details');details.className='report-disclosure';const summary=document.createElement('summary');summary.textContent=h.textContent;h.remove();details.append(summary);section.replaceWith(details);details.append(section);} };
const summaryBeforeFinalFold=UI.seasonSummary;
UI.seasonSummary=index=>{summaryBeforeFinalFold(index);const body=$('#modal-content .modal-body');if(!body)return;const h=state.history[index??state.history.length-1],g=h?.growth||state.lastReport,growth=body.querySelector('.report-growth');if(growth&&g){const remaining=[...growth.children].filter((e,i)=>!g.focus.includes(i));if(remaining.length){const details=document.createElement('details');details.className='report-disclosure other-growth';details.innerHTML='<summary>다른 능력치 변화</summary>';const rows=document.createElement('div');rows.className='report-growth';remaining.forEach(e=>rows.append(e));details.append(rows);growth.after(details);}}
 const sections=[...body.querySelectorAll(':scope > .report-disclosure:not(.other-growth)')];if(sections.length){const details=document.createElement('details');details.className='report-disclosure season-full-review';details.innerHTML='<summary>시즌 상세 기록과 소식</summary>';sections[0].before(details);sections.forEach(e=>details.append(e));const line=body.querySelector(':scope > .pitch-line-detail');if(line)details.append(line);}
};
UI.history=UI.seasonSummary;
