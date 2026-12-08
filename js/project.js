// 프로젝트 상세 페이지 공용 스크립트: 스크롤 등장, 목차 활성화
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 스크롤 등장
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.08 });
  document.querySelectorAll('.rv').forEach((el) => (reduce ? el.classList.add('in') : io.observe(el)));

  // 목차: 현재 읽는 섹션 표시
  const links = [...document.querySelectorAll('.toc a')];
  const secs = links.map((a) => document.querySelector(a.getAttribute('href')));
  const spy = () => {
    const y = scrollY + innerHeight * 0.3;
    let k = 0;
    secs.forEach((s, i) => { if (s && s.offsetTop <= y) k = i; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) k = secs.length - 1;
    links.forEach((a, i) => a.classList.toggle('on', i === k));
  };
  addEventListener('scroll', spy, { passive: true });
  spy();
})();
