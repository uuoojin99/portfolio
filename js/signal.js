// 배경 그리드 위로 신호가 흐르는 효과 (히어로 · 상세 페이지 상단)
// 빛줄기가 그리드 선을 따라 가로·세로로 천천히 지나가고, 지나간 선은 잠깐 밝아졌다 사라진다.
// transform · opacity만 움직인다. 휴대폰 폭과 "동작 줄이기"에서는 멈춘다.
(() => {
  if (!Element.prototype.animate) return;
  const GRID = 44;          // .hero::before, .ph::before의 background-size와 같아야 함
  const HEAD = 170;         // 머리 길이(px), signal.css와 같게
  const MAX = 40;           // 한 영역에 동시에 흐르는 최대 개수 (처음부터 이만큼 채워서 시작)
  const FADE = 4200;        // 꼬리가 사라지는 시간(ms)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 760px)');
  const rand = (a, b) => a + Math.random() * (b - a);

  const setup = (host, cx, cy) => {
    const layer = document.createElement('div');
    layer.className = 'sig';
    layer.setAttribute('aria-hidden', 'true');
    host.prepend(layer);

    let timer = 0, inView = true;
    const live = new Set();
    const allowed = () => !reduce.matches && !small.matches && inView && !document.hidden;

    // 마스크가 보이는 쪽(그리드가 진한 곳) 근처의 선을 고른다
    const pickLine = (size, center) => {
      const n = Math.floor(size / GRID);
      if (n < 2) return null;
      const t = Math.min(0.98, Math.max(0.02, center + rand(-0.42, 0.42)));
      return Math.max(1, Math.min(n - 1, Math.round((size * t) / GRID))) * GRID;
    };

    // progress: 0이면 가장자리에서 출발, 0~1이면 이미 그만큼 지나간 상태로 시작(첫 화면용)
    const beam = (progress = 0) => {
      const w = layer.clientWidth, h = layer.clientHeight;
      const horiz = Math.random() < 0.6;
      const along = horiz ? w : h;
      const at = horiz ? pickLine(h, cy) : pickLine(w, cx);
      if (at == null || along < 200) return;
      const fwd = Math.random() < 0.5;
      const speed = rand(180, 330);                      // px/s
      const dur = ((along + HEAD) / speed) * 1000;
      const trailDur = dur * (along / (along + HEAD));
      const ax = horiz ? 'X' : 'Y';

      const head = document.createElement('i');
      head.className = horiz ? 'bx' : 'by';
      const trail = document.createElement('i');
      trail.className = horiz ? 'tx' : 'ty';
      const pos = (v) => (horiz ? `translate(0,${at}px) translateX(${v}px)` : `translate(${at}px,0) translateY(${v}px)`);
      const flip = fwd ? '' : ` scale${ax}(-1)`;
      if (horiz) trail.style.width = w + 'px'; else trail.style.height = h + 'px';
      trail.style.transformOrigin = horiz ? (fwd ? '0 0' : '100% 0') : (fwd ? '0 0' : '0 100%');
      if (!fwd) trail.style.background = `linear-gradient(${horiz ? '270deg' : '0deg'},transparent,var(--pri))`;
      layer.append(trail, head);
      live.add(head);

      const peak = rand(0.55, 0.85);
      const skip = progress * dur;
      const anims = [];
      anims.push(head.animate([
        { transform: pos(fwd ? -HEAD : along) + flip, opacity: 0 },
        { opacity: peak, offset: 0.08 },
        { opacity: peak, offset: 0.92 },
        { transform: pos(fwd ? along : -HEAD) + flip, opacity: 0 }
      ], { duration: dur, easing: 'linear' }));

      const tp = (s) => (horiz ? `translate(0,${at}px) scaleX(${s})` : `translate(${at}px,0) scaleY(${s})`);
      anims.push(trail.animate([{ transform: tp(0) }, { transform: tp(1) }], { duration: trailDur, easing: 'linear', fill: 'forwards' }));
      const total = trailDur + FADE;
      const glow = rand(0.16, 0.26);
      const fade = trail.animate([
        { opacity: 0 },
        { opacity: glow, offset: 0.1 * (trailDur / total) + 0.02 },
        { opacity: glow, offset: trailDur / total },
        { opacity: 0 }
      ], { duration: total, easing: 'ease-out', fill: 'forwards' });
      anims.push(fade);
      if (skip) anims.forEach((a) => { a.currentTime = skip; });

      fade.finished.catch(() => {}).then(() => { head.remove(); trail.remove(); live.delete(head); });
    };

    const tick = () => {
      timer = 0;
      if (!allowed()) return;
      if (live.size < MAX) beam();
      timer = setTimeout(tick, rand(120, 330));
    };
    // 시작할 때 비어 있는 만큼 한꺼번에 채운다. 진행 위치를 흩어 놓아 처음부터 고르게 흐르게 한다.
    const fill = () => { while (live.size < MAX) { const n = live.size; beam(rand(0.05, 0.9)); if (live.size === n) break; } };
    const start = () => { if (!timer && allowed()) { fill(); timer = setTimeout(tick, 400); } };
    const stop = () => { clearTimeout(timer); timer = 0; };
    const update = () => {
      if (allowed()) start(); else stop();
      if (reduce.matches || small.matches) layer.replaceChildren(), live.clear();
    };

    new IntersectionObserver(([e]) => { inView = e.isIntersecting; update(); }).observe(host);
    reduce.addEventListener('change', update);
    small.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    update();
  };

  const hero = document.querySelector('.hero');
  if (hero) {
    setup(hero, 0.7, 0.3);
    // 왼쪽 소개 글 뒤에서는 신호가 보이지 않게: 글자가 실제로 있는 줄 영역(버튼 포함)을 감싸는 사각형만 가린다
    const text = hero.querySelector('.hg > div');
    const layer = hero.querySelector('.sig');
    if (text && layer) {
      const PAD = 10;
      const range = document.createRange();
      const cut = () => {
        // 글자 줄 상자만 모은다 (블록 요소 상자는 칸 너비 전체라서 제외)
        const boxes = [...text.querySelectorAll('.btn,.st')].map((b) => b.getBoundingClientRect());
        const walk = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode());) {
          if (!n.data.trim()) continue;
          range.selectNodeContents(n);
          boxes.push(...range.getClientRects());
        }
        boxes.splice(0, boxes.length, ...boxes.filter((r) => r.width && r.height));
        if (!boxes.length) return;
        // 등장 애니메이션 중이면 아래로 밀려 있는 만큼 보정
        const shift = new DOMMatrixReadOnly(getComputedStyle(text.firstElementChild).transform).m42 || 0;
        const h = hero.getBoundingClientRect();
        const l = Math.min(...boxes.map((r) => r.left)), t = Math.min(...boxes.map((r) => r.top)) - shift;
        const r = Math.max(...boxes.map((b) => b.right)), b = Math.max(...boxes.map((x) => x.bottom)) - shift;
        layer.style.setProperty('--tx', Math.round(l - h.left - PAD) + 'px');
        layer.style.setProperty('--ty', Math.round(t - h.top - PAD) + 'px');
        layer.style.setProperty('--tw', Math.round(r - l + PAD * 2) + 'px');
        layer.style.setProperty('--th', Math.round(b - t + PAD * 2) + 'px');
      };
      new ResizeObserver(cut).observe(hero);
      new ResizeObserver(cut).observe(text);
      if (document.fonts) document.fonts.ready.then(cut);
      setTimeout(cut, 1500);
      cut();
    }
  }
  const ph = document.querySelector('.ph');
  if (ph) setup(ph, 0.8, 0.2);
})();
