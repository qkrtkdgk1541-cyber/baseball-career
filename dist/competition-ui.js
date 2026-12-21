'use strict';
// Playing time stays automatic. Legacy trust fields are kept only for save compatibility.
UI.playingReason=t=>String(t).replaceAll('감독 신뢰','현재 실력').replaceAll('감독의 신뢰','경기 평가').replaceAll('시즌 전 면담','시즌 기용').replaceAll('희망 역할을 들었습니다.','');
UI.liveCoach=frame=>{const c=frame.competition;if(!c)return '';return `<div class="row"><strong>${esc(c.label)}</strong><small>실력·성적에 따른 자동 기용</small></div>${frame.coachEvent?`<p class="coach-live-event">${esc(frame.coachEvent.from)} → ${esc(frame.coachEvent.to)}</p>`:''}`;};
UI.coachReview=h=>{const c=h.competition;if(!c)return '';return `<section class="report-section"><h3>시즌 출전 역할</h3><strong>${esc(c.label)}</strong>${c.events.map(e=>`<div class="coach-history"><small>${e.game?e.game+'경기 후':'시즌 시작'}</small><strong>${esc(e.from)} → ${esc(e.to)}</strong></div>`).join('')}<p class="small">실력과 최근 성적에 따라 출전 기회가 자동으로 정해집니다.</p></section>`;};
const summaryBeforeCompetition=UI.seasonSummary;
UI.seasonSummary=index=>{summaryBeforeCompetition(index);const h=state.history[index??state.history.length-1];if(h?.competition)$('#modal-content .modal-body').insertAdjacentHTML('beforeend',UI.coachReview(h));};UI.history=UI.seasonSummary;

const newsBeforeAutoSelection=UI.news;UI.news=s=>UI.playingReason(newsBeforeAutoSelection(s));
