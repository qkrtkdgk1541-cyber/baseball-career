'use strict';
const homeBeforeDevelopmentEvents=UI.home;
UI.home=(s,...args)=>{const content=homeBeforeDevelopmentEvents(s,...args),event=CareerStory.prepare(s);return event?content.replace('<h2>확인할 일</h2>',`<h2>확인할 일</h2><button class="task-row" data-turning><span class="task-icon">✦</span><div><strong>${esc(event.title)}</strong><small>새로운 이야기 · 지금 선택하거나 나중에 진행해요</small></div><span class="chevron">›</span></button>`):content;};
