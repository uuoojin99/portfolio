// 라이트/다크 테마 전환 버튼 (세 페이지 공용)
// 첫 화면 깜빡임 방지는 각 페이지 <head>의 짧은 인라인 스크립트가 맡고, 여기서는 버튼 동작만 다룬다.
(() => {
  const root = document.documentElement;
  const KEY = 'theme';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stored = () => { try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch (_) { return null; } };
  const current = () => (root.dataset.theme === 'light' ? 'light' : 'dark');
  const tg = document.getElementById('tg');

  const sync = () => {
    if (!tg) return;
    const label = current() === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환';
    tg.setAttribute('aria-label', label);
    tg.title = label;
  };

  const apply = (t, animate) => {
    if (animate && !reduce) {
      root.classList.add('theme-anim');
      clearTimeout(apply.t);
      apply.t = setTimeout(() => root.classList.remove('theme-anim'), 450);
    }
    root.dataset.theme = t;
    sync();
  };

  if (!root.dataset.theme) root.dataset.theme = stored() || 'light'; // 첫 방문은 라이트 모드 (2026-12-22)
  sync();

  if (tg) tg.addEventListener('click', () => {
    const next = current() === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, next); } catch (_) { /* 저장이 막힌 환경: 이번 방문에만 적용 */ }
    apply(next, true);
  });

  // 다른 탭에서 바꾼 테마도 반영
  addEventListener('storage', (e) => { if (e.key === KEY && (e.newValue === 'light' || e.newValue === 'dark')) apply(e.newValue, true); });
})();
