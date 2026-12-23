/* 히어로 배경: 도트 지도 + 대한민국에서 뻗는 VPN 선 (2026-12-22, index.html 전용, 스타일은 index.html의 .hmap · .harc)
   - 지도: 대륙을 아주 대략적인 경위도 다각형으로 적고, 격자 점 중 육지에 드는 점만 찍는다 (장식용, 정확한 지도 아님).
   - VPN 선: 대한민국(히어로 오른쪽 위)에서 고루 퍼진 4곳으로 뻗는 노란 점선 곡선, 선마다 패킷 빛 하나 (아래 "대한민국 기준 VPN 선").
   - .hgrid 안에 넣어 소개 글 영역 구멍(마스크)을 그대로 따른다.
   - 움직임 끄기(html[data-motion=off])면 SVG 애니메이션을 멈춘다. 펄스 링은 CSS라 index.html 규칙으로 멈춘다. */
(() => {
  const host = document.querySelector('.hero .hgrid, .ph .hgrid'); // 메인 히어로 또는 상세 페이지 상단
  if (!host) return;
  const NS = 'http://www.w3.org/2000/svg', root = document.documentElement;

  // ---------- 도트 지도 ----------
  const LAND = [ // [경도, 위도] 다각형
    [[-168,66],[-160,70],[-140,70],[-125,72],[-95,74],[-80,72],[-62,66],[-55,52],[-66,45],[-75,38],[-81,31],[-80,25],[-90,29],[-97,26],[-97,20],[-87,15],[-83,9],[-78,8],[-90,14],[-105,20],[-112,30],[-117,33],[-124,40],[-124,48],[-135,58],[-150,60],[-165,60]],
    [[-55,60],[-45,60],[-20,70],[-20,80],[-60,82],[-72,76],[-55,68]],
    [[-78,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-55],[-72,-50],[-72,-30],[-70,-18],[-81,-5],[-80,2]],
    [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[10,58],[5,62],[15,69],[28,71],[40,67],[40,60],[30,55],[28,45],[23,40],[20,40],[15,38],[12,44],[8,44],[3,42]],
    [[-6,50],[2,51],[-2,57],[-5,58],[-6,55]],
    [[-17,21],[-10,30],[-5,36],[10,37],[20,32],[32,31],[35,28],[43,12],[51,11],[40,-5],[40,-15],[35,-25],[20,-35],[17,-29],[12,-17],[13,-5],[9,4],[-8,4],[-17,14]],
    [[44,-25],[50,-15],[48,-13],[43,-20]],
    [[28,45],[40,40],[35,36],[36,32],[43,13],[52,15],[58,22],[66,25],[72,20],[77,8],[80,15],[88,22],[92,21],[98,16],[103,1],[105,10],[109,12],[108,21],[118,24],[122,31],[120,38],[126,37],[129,35],[130,42],[140,46],[142,53],[135,55],[156,58],[163,60],[180,66],[180,70],[140,73],[110,77],[80,73],[60,70],[40,67],[40,60],[30,55]],
    [[130,31],[135,34],[141,38],[141,45],[145,44],[140,36]],
    [[95,5],[105,-6],[115,-8],[120,-8],[119,1],[110,2]],
    [[131,-1],[150,-6],[141,-9]],
    [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[130,-32],[115,-34]],
  ];
  const inside = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const COLS = 110, ROWS = 42, LAT0 = 80, LAT1 = -58;
  let dots = '';
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const lon = -180 + (c + 0.5) * (360 / COLS), lat = LAT0 - (r + 0.5) * ((LAT0 - LAT1) / ROWS);
    if (LAND.some((p) => inside(lon, lat, p))) dots += `<circle cx="${c + 0.5}" cy="${r + 0.5}" r=".2"/>`;
  }
  const MW = COLS, toCol = (lon) => (lon + 180) / 360 * COLS, toRow = (lat) => (LAT0 - lat) / ((LAT0 - LAT1) / ROWS);

  // ---------- 대한민국 기준 VPN 선 (2026-12-22 사용자 요청) ----------
  // 지도를 가로로 이어 붙이고, 대한민국을 히어로 오른쪽(오른쪽 여백, 좁으면 패널 오른쪽 위 띠)에 맞춘다.
  // 목적지는 아래 도시 후보 중 히어로 전체에 고루 흩어지도록 화면 크기마다 4곳을 골라 잇는다 (선은 박스 뒤로 지나가도 된다).
  // 선은 대한민국에서 뻗는 연출이며 실제 연결 정보가 아니다.
  const KR = [127, 37.5];
  const CITY = [[-0.1, 51.5], [8.7, 50.1], [-9.1, 38.7], [37.6, 55.8], [55.3, 25.2], [72.9, 19.1], [103.8, 1.3], [106.8, -6.2],
    [130.8, -12.5], [115.9, -31.9], [151.2, -33.9], [174.8, -36.8], [-122.3, 47.6], [-122.4, 37.8], [-118.2, 34], [-96.8, 32.8],
    [-87.6, 41.9], [-74, 40.7], [-46.6, -23.5], [28, -26.2], [31.2, 30], [36.8, -1.3], [-149.9, 61.2], [-99.1, 19.4], [-77, -12], [121, 14.6], [114.2, 22.3], [121.5, 25], [138.6, -34.9], [145, -37.8], [147.2, -9.4]];
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'hmap'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><g id="hmapTile">${dots}</g></defs><g id="hmapDots"><use href="#hmapTile" x="${-MW}"/><use href="#hmapTile"/><use href="#hmapTile" x="${MW}"/></g><g class="harc" id="harc"></g>`;
  host.append(svg);
  const g = svg.getElementById('harc');

  const hero = host.parentElement;
  const cols = [...hero.querySelectorAll('.pfg > *, .cvb')]; // 메인: 사진 · 프로필 · 이력사항 박스
  const head = !cols.length, wrap = hero.querySelector('.wrap'); // head: 상세 페이지 상단 (박스 대신 글자 줄을 피해서 선을 긋는다)
  const layout = () => {
    const hb = hero.getBoundingClientRect(), w = hb.width, h = hb.height;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const rel = (b, p) => [b.left - hb.left - p, b.top - hb.top - p, b.right - hb.left + p, b.bottom - hb.top + p];
    // head: 글자 줄들을 감싸는 사각형 하나를 박스로 본다 (선이 글 사이를 비집고 지나가지 않게)
    const box = head ? [[...wrap.children].flatMap((el) => { const r = document.createRange(); r.selectNodeContents(el); return [...r.getClientRects()].filter((b) => b.width).map((b) => rel(b, 12)); }).reduce((u, b) => [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])], [1e9, 1e9, -1e9, -1e9])] : cols.map((el) => rel(el.getBoundingClientRect(), 10));
    // head: 메인 히어로처럼 글 영역은 그리드·지도를 비운다 (.hgrid 마스크 구멍)
    if (head) { const [a, b, c, d] = box[0]; host.style.cssText = `--tx:${a}px;--ty:${b}px;--tw:${c - a}px;--th:${d - b}px`; }
    // 대한민국 자리: 오른쪽 여백이 넉넉하면 그 가운데, 아니면 오른쪽 칸의 오른쪽 위 / 위쪽 띠 (2026-12-22 사용자 요청)
    const right = head ? rel(wrap.getBoundingClientRect(), 0)[2] - parseFloat(getComputedStyle(wrap).paddingRight) : Math.max(...box.map((b) => b[2] - 10)), margin = w - right;
    const x0 = margin >= 70 ? right + margin / 2 : right - 40;
    const s = Math.max(w / MW, 9);                 // 지도 한 칸(px)
    const kc = toCol(KR[0]), kr = toRow(KR[1]);
    // 세로 자리: 메인은 지도를 맨 위 영역의 세로 가운데로 내린다 (박스에 가려도 됨, 2026-12-23 사용자 요청).
    // 세로로 긴 모바일에서는 첫 화면에서 벗어나지 않게 140px까지만 내린다
    const y0 = head ? 108 : Math.min((h - ROWS * s) / 2, 140) + kr * s;
    const ox = x0 - kc * s, oy = y0 - kr * s;
    svg.getElementById('hmapDots').setAttribute('transform', `translate(${ox} ${oy}) scale(${s})`);
    const seen = (x, y) => x > 6 && x < w - 6 && y > 4 && y < h - 6 && !box.some(([a, b, c, d]) => x > a && x < c && y > b && y < d);
    const curve = (x1, y1, sign, bend) => {
      const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), k = Math.min(d * bend, bend * 260) * sign;
      const cx = (x0 + x1) / 2 - dy / d * k, cy = (y0 + y1) / 2 + dx / d * k;
      let v = 0; for (let t = 0.1; t <= 1.001; t += 0.05) { const u = 1 - t; if (seen(u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1)) v++; }
      return { x1, y1, cx, cy, d, f: v / 19 };
    };
    // 목적지: 히어로 안에 드는 도시 후보 전부 (선과 끝점이 박스 뒤로 지나가도 된다, 2026-12-22 사용자 요청)
    const inHero = (x, y) => x > 6 && x < w - 6 && y > 4 && y < h - 6;
    const cand = [];
    CITY.forEach(([lon, lat]) => [-MW, 0, MW].forEach((sh) => {
      const x1 = ox + (toCol(lon) + sh) * s, y1 = oy + toRow(lat) * s;
      if (!inHero(x1, y1) || Math.hypot(x1 - x0, y1 - y0) < 150) return;
      const c = [curve(x1, y1, 1, 0.15), curve(x1, y1, -1, 0.15)].sort((p, q) => q.f - p.f)[0]; // 덜 가려지는 쪽으로 휘게
      if (!head || c.f > 0.9) cand.push(c); // 상세 페이지 상단은 글자 위를 지나지 않는 선만
    }));
    // 고루 퍼지도록: 대한민국과 이미 고른 곳에서 가장 먼 도시를 차례로 4곳 고른다 (히어로 전체에 흩어지게)
    const pick = [];
    while (pick.length < 4) {
      const far = (c) => Math.min(Math.hypot(c.x1 - x0, c.y1 - y0) * 1.5, ...pick.map((p) => Math.hypot(c.x1 - p.x1, c.y1 - p.y1)));
      const c = cand.filter((c) => !pick.includes(c)).sort((p, q) => far(q) - far(p))[0];
      if (!c) break; pick.push(c);
    }
    // 맨 오른쪽 선은 호주 위쪽(다윈)으로 바꾼다 (2026-12-22 사용자 요청)
    if (!head && pick.length) {
      const x1 = ox + toCol(130.8) * s, y1 = oy + toRow(-12.5) * s;
      const i = pick.reduce((m, p, j) => (p.x1 > pick[m].x1 ? j : m), 0);
      pick[i] = [curve(x1, y1, 1, 0.15), curve(x1, y1, -1, 0.15)].sort((p, q) => q.f - p.f)[0];
    }
    let h2 = '';
    pick.forEach((p, i) => {
      h2 += `<path id="harc${i}" class="harc-ln" d="M${x0} ${y0}Q${p.cx} ${p.cy} ${p.x1} ${p.y1}"/>`
        + `<g class="harc-pt dst" transform="translate(${p.x1} ${p.y1})"><circle class="ring" r="3"/><circle class="core" r="2.6"/></g>`
        + `<circle class="harc-pk" r="2.8"><animateMotion dur="${(2.6 + p.d / 260).toFixed(2)}s" begin="${(i * 0.9).toFixed(1)}s" repeatCount="indefinite" calcMode="linear"><mpath href="#harc${i}"/></animateMotion></circle>`;
    });
    h2 += `<g class="harc-pt kr" transform="translate(${x0} ${y0})"><circle class="ring" r="4"/><circle class="core" r="3.4"/><text x="-9" y="4" text-anchor="end">KR</text></g>`;
    g.innerHTML = h2;
    sync();
  };

  // 움직임 끄기와 맞추기
  const still = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sync = () => (still() ? svg.pauseAnimations() : svg.unpauseAnimations());
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-motion'] });
  new ResizeObserver(layout).observe(hero); layout();
  if (document.fonts) document.fonts.ready.then(layout);
})();
