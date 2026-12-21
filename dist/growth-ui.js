'use strict';
const summaryBeforeGrowthPace=UI.seasonSummary;
UI.seasonSummary=index=>{summaryBeforeGrowthPace(index);const hero=$('#modal-content .report-hero'),growth=$('#modal-content .report-growth');if(hero&&growth)hero.insertAdjacentElement('afterend',growth);};
UI.history=UI.seasonSummary;

const summaryBeforePerformance=UI.seasonSummary;
UI.seasonSummary=index=>{summaryBeforePerformance(index);const h=state.history[index??state.history.length-1],body=$('#modal-content .modal-body');if(!body||!h?.performanceGains?.some(n=>n>0))return;const detail=document.createElement('details');detail.className='report-disclosure';detail.innerHTML='<summary>성적에 따른 성장</summary><p class="small">이번 시즌 성적과 출장량을 반영한 성장으로, 위 능력치 변화에 포함돼요.</p><div class="detail-list">'+h.performanceGains.map((n,i)=>n>0?'<div><span>'+esc(Game.statNames(state)[i])+'</span><b>+'+n+'</b></div>':'').join('')+'</div>';body.querySelector('.report-growth')?.after(detail);};
UI.history=UI.seasonSummary;

const summaryBeforeDevelopment=UI.seasonSummary;
UI.seasonSummary=index=>{summaryBeforeDevelopment(index);const text=state.history[index??state.history.length-1]?.developmentMoment;if(text)$('#modal-content .report-hero')?.insertAdjacentHTML('beforeend','<p class="small">'+esc(text)+'</p>');};
UI.history=UI.seasonSummary;
