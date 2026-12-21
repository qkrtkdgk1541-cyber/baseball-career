'use strict';
const summaryBeforeHonors=UI.seasonSummary;
UI.seasonSummary=index=>{
 summaryBeforeHonors(index);
 const h=state.history[index??state.history.length-1];
 if(!h?.trophies?.length)return;
 const box=document.createElement('div');box.className='season-trophy-banner';
 box.innerHTML=h.trophies.map(t=>`<strong>${t.type==='mvp'?'🏆':'🧤'} ${esc(t.label)}</strong>`).join('');
 $('#modal-content .report-hero').append(box);
};
UI.history=UI.seasonSummary;
