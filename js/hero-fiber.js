/* 맨 위 배경: 광케이블 다발 (2026-12-23, index.html 전용, 스타일은 css/hero-fiber.css)
   왼쪽 아래에서 들어온 케이블이 프로필 · 이력사항 박스 뒤에서 한 줄기로 모였다가 오른쪽 위로 퍼져 나간다.
   케이블은 천천히 물결치고, 그 위로 빛(패킷)이 지나간다. 마우스를 가까이 대면 케이블이 살짝 비켜난다.
   - 글을 읽는 데 방해되지 않게 박스(불투명) 뒤에만 그리고, 넓게 퍼지는 곳은 양옆 여백이다.
   - 움직임 끄기(html[data-motion=off]) · 동작 줄이기에서는 정지 화면 한 장, 화면 밖이거나 탭이 숨겨지면 멈춘다. */
(() => {
  const cv = document.querySelector('.hero .fib');
  if (!cv) return;
  const hero = cv.parentElement, ctx = cv.getContext('2d'), root = document.documentElement;
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  const STEP = 14; // 곡선을 나누는 간격(px)
  let W = 0, H = 0, n = 0, light = true, fibers = [], lights = [], raf = 0, seen = true, t = 6, last = 0;
  const mouse = { x: 0, y: 0, on: 0, k: 0 }; // k: 비켜나는 정도 0~1

  const colors = () => {
    light = root.dataset.theme === 'light';
    const cs = getComputedStyle(root), v = (k) => cs.getPropertyValue(k).trim();
    const set = [v('--pri'), light ? '#2F6FDE' : '#5B9BFF', v('--warn')]; // 시안 · 파랑 · 노랑(드물게)
    fibers = Array.from({ length: n }, (_, i) => ({ u: n > 1 ? (i / (n - 1)) * 2 - 1 : 0, c: set[i % 9 === 4 ? 2 : i % 3 === 1 ? 1 : 0], a: (light ? 0.3 : 0.26) + 0.2 * ((i * 7) % 5) / 4 }));
  };
  const newLight = (any) => ({ f: Math.floor(Math.random() * n), p: any ? Math.random() : 0, v: 120 + Math.random() * 130, dir: Math.random() < 0.5 ? 1 : -1, len: 70 + Math.random() * 70 });
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    n = W < 700 ? 16 : 34;
    colors(); lights = Array.from({ length: W < 700 ? 5 : 12 }, () => newLight(true));
  };
  // 케이블 u(-1~1)의 x 자리 높이
  const yAt = (u, x) => {
    const q = x / W, e = q * q * (3 - 2 * q), h = Math.min(H, 1100);
    const edge = Math.pow(Math.abs(q * 2 - 1), 1.5);          // 가운데 0, 양 끝 1
    const mid = h * (0.74 - 0.5 * e), spread = 26 + edge * h * 0.27;
    let y = mid + u * spread + Math.sin(x * 0.0052 + u * 2.4 + t * 0.42) * (5 + 15 * edge) + Math.sin(x * 0.0021 - t * 0.27 + u * 4.2) * (4 + 12 * edge);
    if (mouse.k > 0.01) { const dx = x - mouse.x, dy = y - mouse.y; y += Math.tanh(dy / 45) * 30 * mouse.k * Math.exp(-(dx * dx + dy * dy) / 9800); }
    return y;
  };
  const line = (u, a, b) => { ctx.beginPath(); ctx.moveTo(a, yAt(u, a)); for (let x = a + STEP; x < b; x += STEP) ctx.lineTo(x, yAt(u, x)); ctx.lineTo(b, yAt(u, b)); ctx.stroke(); };
  const draw = () => {
    ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    for (const f of fibers) { ctx.strokeStyle = f.c; ctx.globalAlpha = f.a; line(f.u, 0, W); }
    for (const l of lights) {
      const f = fibers[l.f]; if (!f) continue;
      const x = l.dir > 0 ? l.p * (W + 2 * l.len) - l.len : W + l.len - l.p * (W + 2 * l.len);
      ctx.strokeStyle = ctx.fillStyle = f.c;
      for (let i = 0; i < 5; i++) { // 꼬리: 뒤로 갈수록 옅게
        const a = x - l.dir * l.len * (i + 1) / 5, b = x - l.dir * l.len * i / 5;
        ctx.globalAlpha = 0.95 * (1 - i / 5); ctx.lineWidth = 2.4 - i * 0.25; line(f.u, Math.min(a, b), Math.max(a, b));
      }
      const y = yAt(f.u, x);
      ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05); last = now; t += dt;
    mouse.k += (mouse.on - mouse.k) * Math.min(dt * 5, 1);
    lights.forEach((l, i) => { l.p += l.v * dt / (W + 2 * l.len); if (l.p > 1) lights[i] = newLight(false); });
    draw(); raf = requestAnimationFrame(step);
  };
  const run = () => {
    cancelAnimationFrame(raf); raf = 0;
    if (mq.matches || root.dataset.motion === 'off') { mouse.k = 0; draw(); } else if (seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); }
  };
  hero.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = hero.getBoundingClientRect(); mouse.x = e.clientX - b.left; mouse.y = e.clientY - b.top; mouse.on = 1; });
  hero.addEventListener('pointerleave', () => { mouse.on = 0; });
  new ResizeObserver(() => { if (hero.clientWidth !== W || hero.clientHeight !== H) { size(); run(); } }).observe(hero);
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(); }).observe(hero);
  new MutationObserver(() => { colors(); run(); }).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-motion'] });
  document.addEventListener('visibilitychange', run); mq.addEventListener('change', run);
  size(); run();
})();
