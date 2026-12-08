// 공용 스크립트: 라이트/다크 테마 전환, 헤더 스크롤 상태, 모바일 메뉴
// 첫 화면 깜빡임 방지는 각 페이지 <head>의 짧은 인라인 스크립트가 맡고, 여기서는 버튼 동작만 다룬다.
(() => {
  const root = document.documentElement;
  const KEY = 'theme';
  const osLight = matchMedia('(prefers-color-scheme: light)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stored = () => { try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch (_) { return null; } };
  const current = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

  const metaColor = document.querySelector('meta[name="theme-color"]');
  const tg = document.getElementById('tg');

  const sync = () => {
    const t = current();
    if (metaColor) metaColor.content = t === 'light' ? '#F4F6FA' : '#070B14';
    if (tg) {
      const label = t === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환';
      tg.setAttribute('aria-label', label);
      tg.title = label;
      tg.setAttribute('aria-pressed', String(t === 'light'));
    }
  };

  const apply = (t, animate) => {
    if (animate && !reduce) {
      root.classList.add('theme-anim');
      clearTimeout(apply.t);
      apply.t = setTimeout(() => root.classList.remove('theme-anim'), 500);
    }
    root.dataset.theme = t;
    sync();
  };

  if (!root.dataset.theme) root.dataset.theme = stored() || (osLight.matches ? 'light' : 'dark');
  sync();

  if (tg) tg.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, next); } catch (_) { /* 저장이 막힌 환경: 이번 방문에만 적용 */ }
    apply(next, true);
  });

  // 사용자가 직접 고르지 않았다면 OS 설정 변경을 따라감
  osLight.addEventListener('change', (e) => { if (!stored()) apply(e.matches ? 'light' : 'dark', true); });
  // 다른 탭에서 바꾼 테마도 반영
  addEventListener('storage', (e) => { if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue, true); });

  // 헤더: 스크롤하면 반투명 블러 배경
  const hd = document.querySelector('.hd');
  if (!hd) return;
  const onScroll = () => hd.classList.toggle('sc', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 모바일 메뉴
  const mn = document.getElementById('mn');
  const nav = hd.querySelector('.nav');
  if (!mn || !nav) return;
  const setOpen = (open) => {
    hd.classList.toggle('open', open);
    mn.setAttribute('aria-expanded', String(open));
    mn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
  };
  mn.addEventListener('click', () => setOpen(!hd.classList.contains('open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && hd.classList.contains('open')) { setOpen(false); mn.focus(); }
  });
  document.addEventListener('click', (e) => { if (hd.classList.contains('open') && !hd.contains(e.target)) setOpen(false); });
  matchMedia('(min-width: 761px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
})();
