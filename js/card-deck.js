/* 프로젝트 카드 미니 토폴로지 ↔ 발표 자료 표지 (index.html 전용, 스타일은 index.html의 .mtw · .mtd · .mtn)
   발표 자료가 있는 카드(window.TOPOLOGY[key].deck)와 리눅스 관리 센터 카드(data-alt="lac", 웹 화면 스크린샷)의 토폴로지 영역에 좌우 화살표를 붙인다.
   화살표는 두 화면만 오간다: 미니 토폴로지 ↔ 발표 자료 표지(1쪽). 쪽을 넘기지는 않는다 (2026-12-22 사용자 요청).
   표지 뒤로 2·3쪽 썸네일이 오른쪽 아래 대각선으로 펼쳐지고, 누르면 발표 자료 모달이 1쪽부터 열린다.
   화살표는 마우스를 올리거나 포커스가 있을 때 보이고, 터치 기기에서는 늘 보인다. 터치는 좌우로 밀어서도 바꾼다.
   가만히 두면 5초마다 모든 카드가 함께 서서히 바뀐다 (아래 공용 시계). */
(() => {
  const DATA = window.TOPOLOGY || {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrow = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

  const cards = [], PERIOD = 5000; // 자동 전환 간격 (2026-12-22 사용자 요청: 5초, 모든 카드 동시에)
  // 카드마다 전환될 화면: 발표 자료가 있는 카드는 표지, 리눅스 관리 센터(data-alt="lac")는 웹 화면 스크린샷 (2026-12-22)
  const spec = (mtp) => {
    const D = mtp.dataset.modal && DATA[mtp.dataset.modal] && DATA[mtp.dataset.modal].deck;
    if (D) {
      const src = (n, t) => `${D.dir}/${String(n).padStart(2, '0')}${t ? '-t' : ''}.webp`;
      return { imgs: [src(1), src(2, true), src(3, true)], alt: '발표 자료 표지', label: '발표 자료', sub: `${D.pages}쪽`, go: '눌러서 발표 자료 보기',
        aria: `발표 자료 ${D.pages}쪽 열기`, what: '발표 자료 표지', open: (el) => window.openProjectModal && window.openProjectModal(mtp.dataset.modal, el, 'deck', 1) };
    }
    if (mtp.dataset.alt === 'lac') return { imgs: ['images/lac-dashboard.png', 'images/lac-tui.png'], alt: 'LAC 웹 대시보드', label: '웹 화면', sub: 'LAC 대시보드', go: '눌러서 크게 보기',
      aria: '리눅스 관리 센터 웹 화면 크게 보기', what: '웹 화면', open: (el) => window.openShots && window.openShots('web', el) };
    return null;
  };
  document.querySelectorAll('#projects a.mtp[data-modal], #projects a.mtp[data-alt]').forEach((mtp) => {
    const S = spec(mtp);
    if (!S) return;

    const w = document.createElement('div');
    w.className = 'mtw';
    mtp.before(w); w.appendChild(mtp);
    const back = S.imgs.slice(1).map((s, i) => `<img class="b${i + 1}" alt="" decoding="async" loading="lazy" src="${s}">`).reverse().join('');
    w.insertAdjacentHTML('beforeend', `
      <button class="mtd" type="button" tabindex="-1" aria-hidden="true" aria-haspopup="dialog" aria-label="${S.aria}">
        <span class="mtd-st">${back}<img class="f" alt="${S.alt}" decoding="async" loading="lazy" src="${S.imgs[0]}"></span>
        <span class="mtd-lb"><b>${S.label}</b><span>${S.sub}</span></span>
        <span class="mtd-go" aria-hidden="true">${S.go}</span>
      </button>
      <button class="mtn prev" type="button" aria-label="토폴로지와 ${S.what} 바꿔 보기">${arrow('M15 5l-7 7 7 7')}</button>
      <button class="mtn next" type="button" aria-label="토폴로지와 ${S.what} 바꿔 보기">${arrow('M9 5l7 7-7 7')}</button>
      <span class="mtc" aria-live="polite"></span>`);
    const deck = w.querySelector('.mtd'), cnt = w.querySelector('.mtc');
    let on = false;

    // 표지와 토폴로지는 겹쳐 두고 .mtw.on 으로 서서히 바꾼다 (CSS 전환 0.8초). 안 보이는 쪽은 포커스·읽기에서 뺀다
    const set = (v) => {
      if (v === on) return; on = v;
      w.classList.toggle('on', on);
      deck.tabIndex = on ? 0 : -1; deck.setAttribute('aria-hidden', String(!on));
      cnt.textContent = on ? S.what : '토폴로지';
    };
    const toggle = () => set(!on);
    w.querySelectorAll('.mtn').forEach((b) => b.addEventListener('click', toggle));
    deck.addEventListener('click', () => S.open(deck));
    // 터치: 좌우로 밀어서 바꾸기
    let sx = null, sy = 0, moved = false;
    w.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; moved = false; } });
    w.addEventListener('pointerup', (e) => {
      if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { moved = true; toggle(); }
    });
    w.addEventListener('pointercancel', () => { sx = null; });
    // 밀어서 바꾼 직후의 클릭은 모달을 열지 않음
    w.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    // 자동 전환: 모든 카드가 같은 시계(아래 setInterval)를 따라 같은 순간에 바뀐다.
    // 마우스를 올렸거나 키보드 포커스가 있는 카드는 그 차례를 건너뛰고, 다음 차례에 다른 카드와 같은 화면으로 맞춰진다.
    const paused = () => w.matches(':hover') || !!w.querySelector(':focus-visible');
    cards.push((v) => { if (!paused()) set(v); });
  });
  // 공용 시계: 5초마다 모든 카드를 토폴로지 ↔ 표지로 함께 바꾼다. 동작 줄이기 설정에서는 자동 전환 없음
  let showDeck = false;
  if (!reduce && cards.length) setInterval(() => { if (document.hidden || document.documentElement.dataset.motion === 'off') return; // 움직임 끄기면 자동 전환 안 함
    showDeck = !showDeck; cards.forEach((f) => f(showDeck)); }, PERIOD);
})();
