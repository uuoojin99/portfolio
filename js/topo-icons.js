/* 토폴로지 장비 그림: 입체 아이콘 (모달 js/modal.js · 메인 카드 미니 토폴로지 index.html · 히어로 패널 js/hero-panel.js 공용, 2026-12-22)
   가운데가 (0,0)인 SVG 조각. 빛은 왼쪽 위에서 온다. 색은 css/modal.css 끝의 "입체 장비 그림"에서 정한다:
   종류별 색은 .t-이름의 --c(몸체) · --b(배지). 앞면 · 원통에는 이 파일의 그라데이션(#tiF · #tiC)을 덮어 명암을 준다
   .i1 앞면 · .i2 윗면(가장 밝음) · .i3 옆면(가장 어두움) · .i4 화면 · .a1 역할 배지(평면) · .fx .fo .fs .hd 평면 그림의 몸체 · 접힌 곳 · 화면 · 손잡이
   .ic 안쪽 선 · .ac 역할 선 · .ad 역할 점 */
(() => {
  // 상자: 앞면(x,y,w,h)에 오른쪽 위로 d, e만큼 두께를 준다
  const box = (x, y, w, h, d, e) => `<path class="i2" d="M${x} ${y}l${d} ${-e}h${w}l${-d} ${e}Z"/><path class="i3" d="M${x + w} ${y}l${d} ${-e}v${h}l${-d} ${e}Z"/><rect class="i1" x="${x}" y="${y}" width="${w}" height="${h}"/><rect fill="url(#tiF)" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  const tower = (x) => `${box(x, -14, 20, 33, 9, 6)}<path class="ic" d="M${x + 4} -8h12M${x + 4} -3h12M${x + 4} 2h12"/><circle class="ad" cx="${x + 5}" cy="13" r="1.6"/>`;
  const monitor = (inner) => `<path class="i3" d="M-6 11H3L6 17H-9Z"/><ellipse class="i1" cx="-1.5" cy="17" rx="11" ry="3"/>${box(-22, -14, 38, 25, 6, 4)}<rect class="i4" x="-19" y="-11" width="32" height="19"/>${inner}`;
  // 평면 그림: 프로그램 화면 · 문서 · 방패, 그리고 서버에 붙는 역할 배지 (입체는 실제 장비에만, 2026-12-22 사용자 요청)
  const win = (inner) => `<rect class="fx" x="-23" y="-17" width="46" height="35" rx="4"/><path class="fs" d="M-21 -8H21V13A3 3 0 0 1 18 16H-18A3 3 0 0 1 -21 13Z"/><path class="dt" d="M-18 -12.500h.1M-13.500 -12.500h.1M-9 -12.500h.1"/>${inner}`;
  const paper = (inner) => `<path class="fx" d="M-13 -19H5L14 -10V16A3 3 0 0 1 11 19H-13A3 3 0 0 1 -16 16V-16A3 3 0 0 1 -13 -19Z"/><path class="fo" d="M5 -19V-13A3 3 0 0 0 8 -10H14Z"/>${inner}`;
  const CLOUD = 'M-15 14H15A9.5 9.5 0 0 0 17 -4.8A13 13 0 0 0 -8 -8.6A8.6 8.6 0 0 0 -18 -3A9 9 0 0 0 -15 14Z';
  const SHIELD = 'M0 -19L16 -13V0C16 10 9 16 0 19C-9 16 -16 10 -16 0V-13Z';
  const ICON = {
    pc: monitor('<path class="ic" d="M-15 -7h12M-15 -2h20M-15 3h9"/>'),
    admin: monitor('<path class="ac" d="M-14 -7l5.5 5.5-5.5 5.5M-4 4.5H6"/>'),
    phone: `${box(-11, -15, 18, 34, 5, 4)}<rect class="i4" x="-8.5" y="-11" width="13" height="24"/><path class="ac" d="M-6 1l3 3 5.5 -6"/><path class="ic" d="M-3.5 16h3"/>`,
    l2: `<g transform="translate(0 5)">${box(-26, -1, 40, 14, 12, 12)}<path class="pt" d="M-22 4h6v5h-6zM-13 4h6v5h-6zM-4 4h6v5h-6zM5 4h6v5h-6z"/><path class="ac" d="M-12 -5H6M2 -8L6 -5L1 -2.6M20 -9.5H2M6.5 -12L2 -9.5L5 -7"/></g>`,
    l3: `${box(-20, -11, 32, 30, 9, 7)}<circle class="ic" cx="-4" cy="4" r="3.6"/><path class="ac" d="M-8 0L-15 -7M-15 -2.4v-4.6h4.6M0 0L7 -7M2.4 -7h4.6v4.6M-8 8L-15 15M-15 10.4v4.6h4.6M0 8L7 15M2.4 15h4.6v-4.6"/>`,
    router: '<path class="i1" d="M-24 -7V8C-24 13.5 -13.3 18 0 18S24 13.5 24 8V-7Z"/><path fill="url(#tiC)" d="M-24 -7V8C-24 13.5 -13.3 18 0 18S24 13.5 24 8V-7Z"/><path class="ol" d="M-24 -7V8C-24 13.5 -13.3 18 0 18S24 13.5 24 8V-7"/><ellipse class="i2" cy="-7" rx="24" ry="10"/><path class="ac" d="M-18 -7H-5M-9 -9.500L-5 -7L-9 -4.500M18 -7H5M9 -9.500L5 -7L9 -4.500M0 -9V-14.500M-3.500 -12.500L0 -14.800L3.500 -12.500M0 -5V.500M-3.500 -1.500L0 .800L3.500 -1.500"/>',
    cloud: `<path class="i3" transform="translate(4 4)" d="${CLOUD}"/><path class="i1" d="${CLOUD}"/><path fill="url(#tiF)" d="${CLOUD}"/><path class="hi" d="M-14.500 -5.500A7 7 0 0 1 -6.500 -6.500A11 11 0 0 1 8 -10.500"/>`,
    server: tower(-14),
    dc: tower(-23) + '<path class="a1" d="M9 -5L23 19H-5Z"/><path class="ac" d="M9 5L3 14H15Z"/><circle class="ad" cx="9" cy="5" r="2.4"/><circle class="ad" cx="3" cy="14" r="2.4"/><circle class="ad" cx="15" cy="14" r="2.4"/>',
    web: tower(-23) + '<circle class="a1" cx="11" cy="8" r="12"/><path class="ac" d="M-1 8H23M11 -4C4 3 4 13 11 20M11 -4C18 3 18 13 11 20"/>',
    file: tower(-23) + '<path class="a1" d="M-3 17V2A2 2 0 0 1 -1 0H6L9 3H22A2 2 0 0 1 24 5V17A2 2 0 0 1 22 19H-1A2 2 0 0 1 -3 17Z"/><path class="ac" d="M-3 8H24"/>',
    backup: tower(-23) + '<path class="a1" d="M0 2C0 -3 22 -3 22 2V15C22 20 0 20 0 15Z"/><path class="ac" d="M0 2C0 7 22 7 22 2M0 8.500C0 13.500 22 13.500 22 8.500"/>',
    policy: paper('<path class="ic" d="M0 -4H7M0 4H7M0 12H7"/><path class="ac" d="M-11 -4l2.300 2.300 4 -4.500M-11 4l2.300 2.300 4 -4.500M-11 12l2.300 2.300 4 -4.500"/>'),
    shield: `<path class="fx" d="${SHIELD}"/><path class="ac" d="M-7 0l5 5 10 -11"/>`,
    script: win('<path class="ac" d="M-15 -2.500l6 5.500-6 5.500M-4 9H7"/>'),
    audit: paper('<path class="ic" d="M-10 -11H1M-10 -5H-3M-10 1H-6"/>') + '<path class="hd" d="M14 12L21 19"/><circle class="a1" cx="7" cy="5" r="9.500"/><path class="ac" d="M3 5l3 3 5 -6"/>',
    dash: win('<path class="ac" d="M-17 10A7.500 7.500 0 0 1 -2 10M-9.500 10L-6 4.500"/><path class="ic" d="M5 10.500V4M10 10.500V-2M15 10.500V1.500"/>'),
    lac: tower(-26) + `<rect class="a1" x="-5" y="-4" width="28" height="23" rx="3"/><path class="ac" d="M-5 2H23M1 14V9M6 14V5.500M11 14V8M15 7H19M15 11H19"/>`,
    node: tower(-19) + `<rect class="a1" x="-1" y="2" width="23" height="17" rx="3"/><path class="ac" d="M4 6.500l4 4-4 4M11 14.500h6"/>`,
  };
  Object.keys(ICON).forEach((k) => { ICON[k] = `<g class="ti t-${k}">${ICON[k]}</g>`; });
  // 공용 명암: 앞면(왼쪽 위가 밝음) · 원통 · 바닥 그림자. 페이지에 한 번만 넣고 모든 토폴로지가 같이 쓴다
  const st = (o, c, a) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`;
  document.body.insertAdjacentHTML('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
    <linearGradient id="tiF" x1="0" y1="0" x2=".7" y2="1">${st(0, '#fff', .3)}${st(.45, '#fff', 0)}${st(.55, '#0A1624', 0)}${st(1, '#0A1624', .2)}</linearGradient>
    <linearGradient id="tiC">${st(0, '#0A1624', .16)}${st(.28, '#fff', .32)}${st(.55, '#fff', 0)}${st(1, '#0A1624', .38)}</linearGradient>
    <radialGradient id="tiG">${st(0, '#0A1220', 1)}${st(.5, '#0A1220', .6)}${st(1, '#0A1220', 0)}</radialGradient></defs></svg>`);
  // 바닥 그림자 + 장비. 마우스를 올리면 그림자는 그대로 두고 장비(.kt)만 떠오른다. 평면 그림에는 바닥 그림자가 없다
  const FLAT = ['policy', 'audit', 'shield', 'script', 'dash'];
  const dev = (type) => `<g class="dev">${FLAT.includes(type) ? '' : '<ellipse class="fl" fill="url(#tiG)" cx="2" cy="19" rx="30" ry="6"/>'}<g class="kt dv">${ICON[type] || ICON.server}</g></g>`;
  // 서비스 줄에 쓰는 작은 그림 (14×14, 왼쪽 위가 0,0). 구성은 발표 자료 토폴로지의 서버별 역할 표시와 같다
  const SVC = {
    ds: 'M7 1.5L12.5 11.5H1.5ZM7 5.5v3',
    dns: 'M7 1a6 6 0 1 0 0 12a6 6 0 1 0 0 -12M1 7H13M7 1C3.5 4 3.5 10 7 13M7 1C10.5 4 10.5 10 7 13',
    dhcp: 'M2 5H12V11H2ZM5 5V2M9 5V2M7 11V13',
    cs: 'M7 1a4 4 0 1 0 0 8a4 4 0 1 0 0 -8M4.5 8.5L3.5 13L7 11L10.5 13L9.5 8.5',
    web: 'M1 2.5H13V11.5H1ZM1 5.5H13M3 4h.1M5 4h.1',
    down: 'M7 1V9M3.5 6L7 9.5L10.5 6M1.5 12.5H12.5',
    mail: 'M1 3H13V11H1ZM1 3.5L7 8L13 3.5',
    folder: 'M1 3H5.5L7 5H13V11.5H1Z',
    move: 'M1 2.5H6V11.5H1ZM8 7H13M10.5 4.5L13 7L10.5 9.5',
    pie: 'M7 1a6 6 0 1 0 6 6H7ZM9 1.3A6 6 0 0 1 12.7 5H9Z',
    sync: 'M2 6A5 5 0 0 1 11.5 4.5M12 1.5V5H8.5M12 8A5 5 0 0 1 2.5 9.5M2 12.5V9H5.5',
    disk: 'M1.5 3.5C1.5 1.2 12.5 1.2 12.5 3.5V10.5C12.5 12.8 1.5 12.8 1.5 10.5ZM1.5 3.5C1.5 5.8 12.5 5.8 12.5 3.5M1.5 7C1.5 9.3 12.5 9.3 12.5 7',
    ps: 'M1 2H13V12H1ZM3.5 5L6 7L3.5 9M7.5 9.5H10.5',
    gear: 'M7 4.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0 -5M7 1V3M7 11V13M1 7H3M11 7H13M2.8 2.8L4.2 4.2M9.8 9.8L11.2 11.2M11.2 2.8L9.8 4.2M4.2 9.8L2.8 11.2',
    lock: 'M2.5 6.5H11.5V12.5H2.5ZM4.5 6.5V4.5a2.5 2.5 0 0 1 5 0V6.5',
    log: 'M2.5 1H11.5V13H2.5ZM5 4.5H9M5 7H9M5 9.5H7.5',
  };
  const TX = (s) => [...s].reduce((n, c) => n + (c.charCodeAt(0) > 0x1100 ? 10.5 : 6.3), 0);
  // 서비스 줄 하나: [[그림, 글자], …] → 가운데 정렬된 띠. y는 띠의 위쪽
  const chips = (list, y) => {
    const ws = list.map(([, t]) => 18 + TX(t)), W = ws.reduce((a, b) => a + b, 0) + (list.length - 1) * 8 + 16;
    let x = -W / 2 + 8;
    const cells = list.map(([k, t], i) => { const s = `<path class="ac" transform="translate(${x.toFixed(1)} ${y + 5})" d="${SVC[k]}"/><text x="${(x + 18).toFixed(1)}" y="${y + 16}">${t}</text>`; x += ws[i] + 8; return s; }).join('');
    return { w: W, html: `<g class="svc"><rect x="${-W / 2}" y="${y}" width="${W}" height="24" rx="3"/>${cells}</g>` };
  };
  // 복제 표시 (둥근 화살표 두 개)
  const sync = (x, y, r = 13) => `<g class="syn" transform="translate(${x} ${y})"><circle r="${r}"/><path class="spin" transform="scale(${r / 13})" d="M-6.5 -1.5A6.5 6.5 0 0 1 5 -4M5.5 -7.5V-3.5H1.5M6.5 1.5A6.5 6.5 0 0 1 -5 4M-5.5 7.5V3.5H-1.5"/></g>`;
  window.TOPO_ICONS = { ICON, dev, SVC, chips, sync };
})();
