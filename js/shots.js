/* 스크린샷 모달 — 리눅스 관리 센터(LAC) 카드의 [웹 화면] [TUI 화면]
   프로젝트 모달(js/modal.js)과 같은 뼈대·스타일(css/modal.css의 .pm-*)을 쓴다.
   닫기: ✕ 버튼 · 배경 클릭 · Esc. 탭 두 개(웹 / TUI), ← →로 전환. Ctrl/⌘ 클릭은 이미지 주소로 그대로 이동. */
(() => {
  const SHOTS = {
    web: { label: '웹 화면', src: 'images/lac-dashboard.png', alt: 'LAC 웹 대시보드', cap: '웹 대시보드 · 18개 관리 화면을 웹에서 사용' },
    tui: { label: 'TUI 화면', src: 'images/lac-tui.png', alt: 'LAC 터미널 화면(TUI)', cap: '터미널 화면(TUI) · 웹과 같은 기능을 서버 터미널에서 사용' },
  };
  const KEYS = Object.keys(SHOTS);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const root = document.createElement('div');
  root.className = 'pm shm';
  root.hidden = true;
  root.innerHTML = `
    <div class="pm-bg" data-close></div>
    <div class="pm-box shm-box" role="dialog" aria-modal="true" aria-labelledby="shmTitle">
      <header class="pm-hd">
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="pm-tt"><h2 id="shmTitle">리눅스 관리 센터 (LAC)</h2><p>Ubuntu · Python · Flask · SSH · Tailscale</p></div>
        <div class="pm-tabs" role="tablist" aria-label="화면 전환">
          ${KEYS.map((k) => `<button type="button" role="tab" data-shot="${k}" aria-selected="false" aria-controls="shmStage">${SHOTS[k].label}</button>`).join('')}
        </div>
        <a class="pm-btn pri" href="https://github.com/uuoojin99/linux-web-admincenter" target="_blank" rel="noopener">GitHub<span class="pm-dl-long">&nbsp;저장소</span> <span aria-hidden="true">↗</span></a>
        <button class="pm-ic" type="button" data-close aria-label="닫기">✕</button>
      </header>
      <div class="shm-stage" id="shmStage" role="tabpanel"><img id="shmImg" alt="" decoding="async"></div>
      <p class="shm-cap" id="shmCap"></p>
    </div>`;
  document.body.appendChild(root);
  const img = root.querySelector('#shmImg'), cap = root.querySelector('#shmCap');
  let cur = 'web', lastFocus = null;

  const show = (k) => {
    cur = k; const S = SHOTS[k];
    img.src = S.src; img.alt = S.alt; cap.textContent = S.cap;
    root.querySelectorAll('[data-shot]').forEach((b) => b.setAttribute('aria-selected', b.dataset.shot === k));
  };
  const open = (k, from) => {
    lastFocus = from || document.activeElement; show(k);
    root.hidden = false; root.classList.remove('closing'); document.documentElement.style.overflow = 'hidden';
    setTimeout(() => root.querySelector('.pm-ic').focus(), 30);
  };
  const close = () => {
    root.classList.add('closing');
    setTimeout(() => { root.hidden = true; root.classList.remove('closing'); document.documentElement.style.overflow = ''; }, reduce ? 0 : 190);
    lastFocus && lastFocus.focus && lastFocus.focus();
  };

  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) { close(); return; }
    const t = e.target.closest('[data-shot]'); if (t) show(t.dataset.shot);
  });
  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const i = KEYS.indexOf(cur) + (e.key === 'ArrowRight' ? 1 : -1); show(KEYS[(i + KEYS.length) % KEYS.length]); return; }
    if (e.key === 'Tab') { // 포커스를 모달 안에서만 순환
      const f = [...root.querySelectorAll('button,a[href]')].filter((x) => x.offsetParent !== null);
      const first = f[0], last = f.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  window.openShots = open; // js/card-deck.js가 LAC 카드의 웹 화면을 누르면 부른다
  document.querySelectorAll('a[data-shot]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); open(a.dataset.shot, a);
  }));
})();
