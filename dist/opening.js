'use strict';

const openingStages = [
  {
    id:'fungo', label:'무명', caption:'무명의 시간 끝에서',
    image:'opening-unknown-v71.png', alt:'땀을 흘리며 흙바닥에서 혼자 펑고 타구를 받는 고교 선수'
  },
  {
    id:'draft', label:'드래프트', caption:'내 이름이 불리고',
    image:'opening-draft-v72.png', alt:'드래프트에서 호명된 뒤 일어나 구단 유니폼을 펼쳐 보이는 선수'
  },
  {
    id:'debut', label:'첫 출전', caption:'잊지 못할 첫 출전을 하고',
    image:'opening-debut-v71.png', alt:'글러브를 꼭 쥐고 밝은 그라운드로 첫발을 내딛는 선수의 뒷모습'
  },
  {
    id:'win', label:'우승', caption:'우승 트로피를 들어올려',
    image:'opening-championship-v71.png', alt:'한국시리즈 우승 트로피를 머리 위로 들어 올리는 선수'
  },
  {
    id:'gold', label:'골든글러브', caption:'마침내 골든글러브까지',
    image:'opening-golden-glove-v71.png', alt:'골든글러브 트로피에 입을 맞추는 선수'
  }
];

const openingVisit = (() => {
  const storageKey = 'baseball-visited-networks-v1';
  let network = null;
  function savedNetworks() {
    try {
      const values = JSON.parse(localStorage.getItem(storageKey));
      return Array.isArray(values) ? values.filter(v => typeof v === 'string') : [];
    } catch {
      return [];
    }
  }
  return {
    async known() {
      try {
        const response = await fetch('/api/visit-network', {
          cache: 'no-store',
          signal: AbortSignal.timeout(2500)
        });
        if (!response.ok) return false;
        const { id } = await response.json();
        if (typeof id !== 'string' || !/^[a-f0-9]{64}$/.test(id)) return false;
        network = id;
        return savedNetworks().includes(network);
      } catch {
        return false;
      }
    },
    remember() {
      if (!network) return;
      try {
        const values = savedNetworks().filter(v => v !== network);
        localStorage.setItem(storageKey, JSON.stringify([...values.slice(-31), network]));
      } catch {}
    }
  };
})();

let stopOpening = () => {};
let creationStarted = false;

function showOpening() {
  stopOpening();
  document.body.classList.remove('creating');
  document.body.dataset.screen = 'opening';
  const app = $('#app');
  app.innerHTML = `<section class="opening" aria-labelledby="opening-title">
    <div class="opening-heading">
      <h1 id="opening-title">무명에서<br><em>골글까지</em></h1>
    </div>
    <section class="opening-preview" aria-label="커리어 장면 미리보기">
      ${openingStages.map((stage, i) => `<div class="opening-scene" data-stage="${stage.id}"${i === 0 ? '' : ' hidden'}>
        <div class="opening-art">
          <div class="opening-picture"><img src="assets/${stage.image}" alt="${stage.alt}"></div>
        </div>
        <p class="opening-caption">${stage.caption}</p>
      </div>`).join('')}
      <div class="opening-controls">
        <ol class="opening-steps" aria-label="커리어 단계">
          ${openingStages.map((stage, i) => `<li><button type="button" data-opening-step="${i}">${stage.label}</button></li>`).join('')}
        </ol>
        <button type="button" id="opening-pause">자동 넘기기 멈춤</button>
      </div>
    </section>
    <div class="opening-actions">
      ${state ? '<button type="button" class="primary" id="opening-continue">이 브라우저의 커리어 이어하기</button>' : '<button type="button" class="primary" id="opening-start">새 커리어 시작</button>'}
      ${state ? '' : '<button type="button" class="opening-import">저장 파일 불러오기</button>'}
    </div>
  </section>`;

  let current = 0;
  let timer;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timeline = app.querySelector('.opening-steps');
  const steps = [...timeline.querySelectorAll('[data-opening-step]')];
  const pause = $('#opening-pause');
  const scenes = [...app.querySelectorAll('.opening-scene')];
  function schedule() {
    clearTimeout(timer);
    if (!paused && !document.hidden) {
      timer = setTimeout(() => show((current + 1) % openingStages.length), 4400);
    }
  }
  function show(index) {
    scenes[current].hidden = true;
    current = index;
    scenes[current].hidden = false;
    timeline.style.setProperty('--opening-progress', (100 * index / (steps.length - 1)) + '%');
    steps.forEach((button, i) => {
      button.classList.toggle('is-reached', i <= index);
      if (i === index) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    schedule();
  }
  function updatePause() {
    pause.textContent = paused ? '자동 넘기기 시작' : '자동 넘기기 멈춤';
    pause.setAttribute('aria-pressed', String(paused));
    schedule();
  }
  steps.forEach((button, i) => {
    button.onclick = () => show(i);
  });
  pause.onclick = () => {
    paused = !paused;
    updatePause();
  };
  const importButton = $('.opening-import');
  if (importButton) importButton.onclick = () => $('#import').click();
  const start = $('#opening-start');
  if (start) start.onclick = () => { creationStarted = true; render(); };
  const resume = $('#opening-continue');
  if (resume) resume.onclick = () => { openingVisit.remember(); render(); };
  document.addEventListener('visibilitychange', schedule);
  stopOpening = () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', schedule);
    stopOpening = () => {};
  };
  show(0);
  updatePause();
}

function showSiteSettings() {
  if (document.body.dataset.screen === 'home' && state) {
    UI.settings();
    return;
  }
  modal('설정', `<div class="settings-list">
    <button type="button" id="site-motion-setting">오프닝 자동 넘기기 설정</button>
    <button type="button" id="site-import-setting">저장 파일 불러오기</button>
    ${state ? '<button type="button" id="site-export-setting">저장 파일 내보내기</button>' : ''}
  </div>`);
  const motion = $('#site-motion-setting');
  const pause = $('#opening-pause');
  if (pause) {
    const refresh = () => {
      motion.textContent = pause.textContent;
      motion.setAttribute('aria-pressed', pause.getAttribute('aria-pressed'));
    };
    refresh();
    motion.onclick = () => { pause.click(); refresh(); };
  } else {
    motion.hidden = true;
  }
  $('#site-import-setting').onclick = () => { $('#modal').close(); $('#import').click(); };
  const exportButton = $('#site-export-setting');
  if (exportButton) exportButton.onclick = () => { $('#modal').close(); $('#export').click(); };
}

function showShareDialog() {
  const url = new URL('/', location.href).href;
  modal('게임 공유', `
    <label for="site-share-url">게임 링크</label>
    <input id="site-share-url" type="url" readonly>
    <button type="button" class="primary" id="site-copy-url">링크 복사</button>
    <p class="small" role="status" id="site-copy-status"></p>`);
  const input = $('#site-share-url');
  const status = $('#site-copy-status');
  input.value = url;
  input.onclick = () => input.select();
  $('#site-copy-url').onclick = async () => {
    try {
      await navigator.clipboard.writeText(url);
      status.textContent = '링크를 복사했어요.';
    } catch {
      input.focus();
      input.select();
      status.textContent = '선택된 링크를 복사해 주세요.';
    }
  };
}

for (const button of document.querySelectorAll('[data-site-tool]')) {
  button.onclick = () => {
    switch (button.dataset.siteTool) {
      case 'guide': $('#help').click(); break;
      case 'news':
        modal('업데이트 소식', '<p><strong>오프닝 화면과 상단 메뉴</strong></p><p>커리어 장면을 한 줄 멘트로 소개합니다. 상단에서 안내, 소식, 공유, 설정을 열 수 있어요.</p>');
        break;
      case 'share': showShareDialog(); break;
      case 'settings': showSiteSettings(); break;
    }
  };
}
