/* 히어로 오른쪽 기술 패널 (2026-12-22, index.html 전용, 스타일은 css/hero-panel.css)
   주제 탭 → 토폴로지 → 기술 설명 → 콘솔. 기술을 고르면 토폴로지에서 그 기술이 쓰인 자리가 강조되고 콘솔이 바뀐다.
   - 내용은 발표 자료(js/topology-data.js · 상세 페이지)와 LAC README 기준. 구성은 해당 기술만 보이게 간추린 것.
   - nodes: { 이름: [화면 글자, x, y, 그림(js/topo-icons.js), 아래 작은 글자, 1이면 글자를 오른쪽에] }
   - links: { 이름: [시작, 끝, 종류('' | vpn | ether | repl | dash)] }
   - tech: on 강조할 노드 · 링크, bad 차단된 링크, down 꺼진 노드, tag 강조할 때 뜨는 글자 [글자, x, y]
   - 콘솔 줄: '<g>' 초록, '<r>' 빨강, '# '로 시작하면 설명 줄 (실제 출력이 자료에 없는 기술은 하는 일을 적는다) */
(() => {
  const box = document.getElementById('heroPanel'), TI = window.TOPO_ICONS;
  if (!box || !TI) return;
  const DATA = [
    { id: 'net', name: '네트워크',
      nodes: { pc: ['부서 PC', 36, 150, 'pc'], sw: ['SW1', 122, 150, 'l2'], core: ['CORE-SW1', 212, 150, 'l3'], edge: ['EDGE-RTR', 304, 150, 'router', '본사'], net: ['Internet', 372, 44, 'cloud'], br: ['EDGE-RTR2', 438, 150, 'router', '지사'] },
      links: { a: ['pc', 'sw'], b: ['sw', 'core'], c: ['core', 'edge'], d: ['edge', 'net'], e: ['net', 'br'], v: ['edge', 'br', 'vpn'] },
      tech: [
        { t: 'VLAN', d: '부서별로 네트워크를 분리', on: ['pc', 'sw', 'a', 'b'], tag: ['VLAN 10 · HR', 79, 118], c: ['SW1# sh interfaces status', 'Fa0/1   connected  trunk', '<g>Fa0/3   connected  10'] },
        { t: 'OSPF', d: '내부 경로를 라우터끼리 자동으로 공유', on: ['core', 'edge', 'c'], tag: ['Area 0', 258, 118], c: ['EDGE-RTR# sh ip route', '<g>O    192.168.10.0/27 [110/2] via 10.10.10.1', 'S*   0.0.0.0/0 [1/0] via 101.0.113.2'] },
        { t: 'NAT', d: '사설 주소와 공인 주소를 변환', on: ['edge', 'net', 'd'], tag: ['사설 → 공인', 290, 88], c: ['EDGE-RTR# show running-config', 'ip nat inside source static 172.16.10.10 101.0.113.3'] },
        { t: 'IPsec VPN', d: '본사와 지사를 암호화 터널로 연결', on: ['edge', 'br', 'v'], tag: ['암호화 터널', 371, 136], c: ['EDGE-RTR# show crypto ipsec sa', '#pkts encrypt: 39, #pkts decrypt: 37', '<g>Status: ACTIVE'] },
      ] },
    { id: 'ha', name: '이중화',
      nodes: { vip: ['G/W', 125, 34, 'router', '192.168.10.30', 1], c1: ['CORE-SW1', 60, 146, 'l3', 'Active'], c2: ['CORE-SW2', 190, 146, 'l3', 'Standby'], pc: ['사용자 PC', 360, 40, 'pc'], d1: ['HQ-DC-01', 295, 146, 'dc', 'DC'], d2: ['HQ-CORE-01', 425, 146, 'dc', '보조 DC'] },
      links: { a: ['vip', 'c1'], b: ['vip', 'c2', 'dash'], e: ['c1', 'c2', 'ether'], p: ['pc', 'd1'], q: ['pc', 'd2', 'dash'], r: ['d1', 'd2', 'repl'] },
      tech: [
        { t: 'HSRP', d: '코어 스위치 두 대로 게이트웨이를 이중화', on: ['vip', 'c1', 'c2', 'a', 'b'], c: ['CORE-SW1# show standby brief', '<g>Vl10 10 110 P Active local 192.168.10.28 192.168.10.30'] },
        { t: 'EtherChannel', d: '여러 포트를 하나로 묶어 대역폭 확장', on: ['c1', 'c2', 'e'], tag: ['Fa0/10-11', 125, 134], c: ['CORE-SW1# show running-config', 'interface FastEthernet0/10', '<g>channel-group 1 mode active'] },
        { t: 'DC 이중화', d: 'DC 장애 시 보조 DC가 대체', on: ['pc', 'd2', 'q'], down: ['d1'], c: ['PS> nltest /dsgetdc:ad.abc999.com /force', '<g>DC: \\\\HQ-CORE-01.ad.abc999.com', '주소: \\\\192.168.123.5'] },
      ] },
    { id: 'sec', name: '보안',
      nodes: { dev: ['DEV PC', 40, 46, 'pc'], sal: ['SALES PC', 40, 158, 'pc'], edge: ['EDGE-RTR', 150, 102, 'router'], cl: ['DEV-CLOUD', 262, 46, 'cloud'], ki: ['KISA 점검', 282, 158, 'shield'], dc: ['HQ-DC-01', 424, 46, 'dc'], pc: ['사용자 PC', 424, 158, 'pc'] },
      links: { a: ['dev', 'edge'], b: ['sal', 'edge'], c: ['edge', 'cl'], k: ['ki', 'edge', 'dash'], m: ['ki', 'dc', 'dash'], g: ['dc', 'pc'] },
      tech: [
        { t: 'ACL', d: 'DEV 부서만 DEV-CLOUD 접근 허용', on: ['dev', 'edge', 'cl', 'a', 'c'], bad: ['b'], c: ['EDGE-RTR · ACL 102', '<g>40 permit ip 192.168.10.64 0.0.0.31 host 150.10.10.1', '<r>50 deny ip any host 150.10.10.1'] },
        { t: 'GPO · LAPS', d: '보안 정책 일괄 적용, 로컬 계정 관리', on: ['dc', 'pc', 'g'], tag: ['정책 적용', 382, 112], c: ['PS> gpupdate /force', '# GPO 우선순위 조정 후 정책 적용 확인', '# 스키마 업데이트 후 LAPS 적용 확인'] },
        { t: 'KISA 점검', d: '가이드 항목에 따라 장비와 서버를 점검', on: ['ki', 'edge', 'dc', 'k', 'm'], c: ['# KISA 보안 점검 결과', '<g>네트워크 장비 15개 항목 양호', '<g>Windows 서버 11개 항목 양호'] },
      ] },
    { id: 'auto', name: '자동화',
      nodes: { ps: ['PowerShell', 46, 46, 'script'], rep: ['점검 보고서', 156, 46, 'policy'], dc: ['HQ-DC-01', 46, 158, 'dc'], ui: ['웹 · TUI', 190, 158, 'dash'], lac: ['LAC 중앙', 300, 102, 'lac'], n1: ['Node 1', 432, 46, 'node'], n2: ['Node 2', 432, 158, 'node'] },
      links: { a: ['ps', 'dc'], b: ['ps', 'rep'], u: ['ui', 'lac'], s: ['lac', 'n1'], t: ['lac', 'n2'] },
      tech: [
        { t: 'PowerShell', d: '계정 생성과 일일 점검 보고서 자동화', on: ['ps', 'rep', 'dc', 'a', 'b'], tag: ['계정 생성', 84, 112], c: ['# 사용자 생성: Users.csv로 계정 생성, 그룹 지정', '# 일일 운영 점검: 일자별 보고서 생성'] },
        { t: 'LAC', d: '우분투 여러 대를 관리하는 도구 직접 제작', on: ['ui', 'lac', 'u'], c: ['# 리눅스 관리 센터 v1.1.0', '# 18개 화면을 웹과 터미널(TUI)에서 같은 기능으로', '# 작업은 감사 로그에 기록'] },
        { t: 'SSH', d: '노드에는 설치 없이 키만 등록해 연결', on: ['lac', 'n1', 'n2', 's', 't'], tag: ['SSH 키', 368, 106], c: ['# 중앙 서버가 SSH로 노드를 관리', '# 노드에는 중앙의 SSH 키만 등록'] },
      ] },
  ];

  const root = document.documentElement, $ = (s) => box.querySelector(s);
  const tabs = $('.hp-tabs'), svg = $('.hp-svg'), list = $('.hp-tech'), desc = $('.hp-desc'), con = $('.hp-con'), ttl = $('.hp-ttl');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const still = () => reduce || root.dataset.motion === 'off';
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let ti = 0, ki = 0, run = 0;

  // ---------- 콘솔 ----------
  const line = (l) => {
    if (l.startsWith('# ')) return `<span class="n">${esc(l)}</span>`;
    const p = l.match(/^(\S+[#>])( .*)$/);
    if (p) return `<span class="p">${esc(p[1])}</span>${esc(p[2])}`;
    const m = l.match(/^(.*?)<([gr])>(.*)$/);
    return m ? `${esc(m[1])}<span class="${m[2]}">${esc(m[3])}</span>` : esc(l);
  };
  const type = async (rows) => {
    const id = ++run, cur = '<i class="hp-cur"></i>';
    // 입력 중에는 글자 끝에, 출력이 끝나면 다음 줄 프롬프트 뒤에 커서가 깜빡인다
    const put = (a, done) => { con.innerHTML = a.map((l, i) => `<div>${line(l)}${!done && i === a.length - 1 ? cur : ''}</div>`).join('') + (done ? `<div>${cmd ? `<span class="p">${esc(rows[0].split(' ')[0])}</span> ` : ''}${cur}</div>` : ''); };
    const cmd = /^\S+[#>] /.test(rows[0]) && !rows[0].startsWith('# ');
    if (still() || !cmd) { put(rows, true); return; }
    const at = rows[0].indexOf(' ') + 1;
    for (let i = at; i <= rows[0].length; i++) {
      put([rows[0].slice(0, i)]);
      await new Promise((r) => setTimeout(r, 24));
      if (id !== run) return;
      if (still()) break; // 움직임을 끄면 남은 글자를 한 번에 보여 준다
    }
    put(rows, true);
  };

  // ---------- 토폴로지 ----------
  const draw = () => {
    const D = DATA[ti], K = D.tech[ki], on = new Set(K.on), bad = new Set(K.bad), down = new Set(K.down);
    let h = '', pk = '';
    Object.entries(D.links).forEach(([id, [a, b, c = '']], i) => {
      const [, x1, y1] = D.nodes[a], [, x2, y2] = D.nodes[b], pid = `hp-${D.id}-${id}`;
      const st = bad.has(id) ? ' bad' : on.has(id) ? ' on' : '';
      h += `<path id="${pid}" class="hp-lk ${c}${st}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
      if (bad.has(id)) { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; h += `<path class="hp-x" d="M${mx - 6} ${my - 6}l12 12M${mx + 6} ${my - 6}l-12 12"/>`; }
      if (st === ' on' && !reduce) pk += `<circle class="pk${c === 'vpn' ? ' w' : ''}" r="3.4"><animateMotion dur="1.8s" begin="${(i * 0.3).toFixed(1)}s" repeatCount="indefinite"><mpath href="#${pid}"/></animateMotion></circle>`;
    });
    h += pk;
    Object.entries(D.nodes).forEach(([id, [t, x, y, ic, sub, side]]) => {
      const st = down.has(id) ? ' down' : on.has(id) ? ' on' : '';
      h += `<g class="hp-nd${st}" data-n="${id}" transform="translate(${x} ${y})"><rect class="hit" ${side ? 'x="-32" y="-26" width="150"' : 'x="-42" y="-26" width="84"'} height="${side || !sub ? 66 : 80}"/>${TI.dev(ic)}${st === ' down' ? '<path class="hp-x" d="M-10 -8L10 12M10 -8L-10 12"/>' : ''}<text class="nm" ${side ? 'x="33" y="0"' : 'y="36" text-anchor="middle"'}>${t}</text>${sub ? `<text class="sb" ${side ? 'x="33" y="15"' : 'y="50" text-anchor="middle"'}>${st === ' down' ? '강제 종료' : sub}</text>` : ''}</g>`;
    });
    if (K.tag) h += `<text class="hp-tag" x="${K.tag[1]}" y="${K.tag[2]}" text-anchor="middle">${K.tag[0]}</text>`;
    svg.innerHTML = h;
    svg.setAttribute('aria-label', `${D.name} 구성도, ${K.t} 강조: ${K.d}`);
  };

  const pick = (k) => {
    ki = k;
    [...list.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === k)));
    draw();
    const K = DATA[ti].tech[k], host = K.c[0].match(/^([A-Z][\w-]+)(?:#| ·)/);
    desc.textContent = K.d;
    ttl.textContent = host ? host[1] : /^PS>/.test(K.c[0]) || K.t === 'PowerShell' ? 'Windows PowerShell' : K.t;
    type(K.c);
  };
  const open = (t, k = 0) => {
    ti = t;
    [...tabs.children].forEach((b, i) => { b.setAttribute('aria-selected', String(i === t)); b.tabIndex = i === t ? 0 : -1; });
    $('.hp-body').setAttribute('aria-labelledby', 'hpTab' + t);
    list.innerHTML = DATA[t].tech.map((x, i) => `<button type="button" data-k="${i}">${x.t}</button>`).join('');
    pick(k);
  };

  // ---------- 자동 전환: 2.5초마다 다음 기술, 끝나면 다음 탭 ----------
  // 마우스를 올렸거나 키보드 포커스가 있을 때, 화면 밖 · 탭 숨김 · 움직임 끄기 · 동작 줄이기에서는 멈춘다.
  // 마우스가 벗어나면 그때부터 2.5초 뒤에 다시 넘어간다. 마우스가 없는 터치는 누른 뒤 5초만 멈춘다.
  let hover = false, seen = true, hold = 0, timer = 0;
  box.addEventListener('pointerenter', (e) => { hover = e.pointerType === 'mouse'; });
  box.addEventListener('pointerleave', () => { hover = false; start(); });
  new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; }, { threshold: 0.3 }).observe(box);
  const next = () => {
    if (still() || hover || !seen || document.hidden || Date.now() < hold || box.querySelector(':focus-visible')) return;
    ki + 1 < DATA[ti].tech.length ? pick(ki + 1) : open((ti + 1) % DATA.length);
  };
  const start = () => { clearInterval(timer); timer = setInterval(next, 2500); };
  const touch = () => { hold = hover ? 0 : Date.now() + 5000; };
  start();

  tabs.innerHTML = DATA.map((d, i) => `<button type="button" role="tab" id="hpTab${i}" aria-controls="hpBody">${d.name}</button>`).join('');
  tabs.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { touch(); open([...tabs.children].indexOf(b)); } });
  tabs.addEventListener('keydown', (e) => {
    const n = DATA.length, t = { ArrowRight: (ti + 1) % n, ArrowLeft: (ti + n - 1) % n, Home: 0, End: n - 1 }[e.key];
    if (t === undefined) return;
    e.preventDefault(); touch(); open(t); tabs.children[t].focus();
  });
  list.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { touch(); pick(+b.dataset.k); } });
  // 장비를 누르면 그 장비가 쓰인 기술로 바뀐다. 이미 골라져 있으면 같은 장비의 다음 기술로
  svg.addEventListener('click', (e) => {
    const g = e.target.closest('.hp-nd'); if (!g) return;
    const D = DATA[ti], n = g.dataset.n;
    const hit = D.tech.map((K, i) => i).filter((i) => { const K = D.tech[i]; return [...K.on, ...(K.down || [])].includes(n) || (K.bad || []).some((l) => D.links[l].slice(0, 2).includes(n)); });
    if (!hit.length) return;
    touch(); pick(hit[(hit.indexOf(ki) + 1) % hit.length]);
  });
  open(0);
})();
