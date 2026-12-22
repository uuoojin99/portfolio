// 프로젝트 모달: 분할형(토폴로지 + 설명 패널 + 콘솔), 노드 선택, 연결 하이라이트, 패킷 시나리오, 필터, 장애 재현
// + 발표 자료 탭: 슬라이드 이미지 뷰어(목차 · 썸네일 · 키보드 · 스와이프), 머리글의 상세 페이지 버튼
(() => {
  const DATA = window.TOPOLOGY;
  if (!DATA) return;
  const ORDER = Object.keys(DATA);
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => matchMedia('(max-width: 900px)').matches;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const KIND = { pc: 'PC', admin: '관리 PC', l2: 'L2 SW', l3: 'L3 SW', router: 'Router', server: 'Server', web: 'Web Server', file: 'File Server', backup: 'Backup Server', cloud: 'Cloud', dc: 'DC', policy: '정책', shield: '보안 점검', script: '자동화', audit: '취약점 분석' };
  const { ICON, dev, chips, sync } = window.TOPO_ICONS; // 장비 그림 (js/topo-icons.js)
  const pic = (type) => `<svg class="tico" viewBox="-27 -22 54 44" aria-hidden="true">${ICON[type] || ICON.server}</svg>`;

  // ---------- 모달 뼈대 ----------
  const root = document.createElement('div');
  root.className = 'pm';
  root.hidden = true;
  root.innerHTML = `
    <div class="pm-bg" data-close></div>
    <div class="pm-box" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
      <header class="pm-hd">
        <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <div class="pm-tt"><h2 id="pmTitle"></h2><p id="pmTool"></p></div>
        <div class="pm-tabs" id="pmTabs" role="tablist" aria-label="보기 전환">
          <button type="button" role="tab" id="pmTabTopo" data-tab="topo" aria-controls="pmTopoView" aria-selected="true">토폴로지</button>
          <button type="button" role="tab" id="pmTabDeck" data-tab="deck" aria-controls="pmDeck" aria-selected="false">발표 자료<small id="pmDeckN"></small></button>
        </div>
        <span class="pm-boot" id="pmBoot" aria-hidden="true"></span>
        <a class="pm-btn pri pm-dtl" id="pmDetailTop" href="#">상세 페이지<span class="pm-dl-long">&nbsp;보기</span> <span aria-hidden="true">→</span></a>
        <button class="pm-ic" type="button" data-close aria-label="닫기">✕</button>
      </header>
      <div class="pm-bar" id="pmBar" role="toolbar" aria-label="시나리오와 필터"></div>
      <div class="pm-main" id="pmTopoView" role="tabpanel" aria-labelledby="pmTabTopo">
        <div class="pm-stage" id="pmStage">
          <svg class="pm-svg" id="pmSvg" role="group" aria-label="토폴로지. 장비를 선택하면 설명이 표시됩니다."></svg>
          <div class="pm-zoom"><button type="button" data-zoom="1" aria-label="확대">+</button><button type="button" data-zoom="-1" aria-label="축소">−</button><button type="button" data-zoom="0" aria-label="전체 보기">⤢</button></div>
          <p class="pm-hint" id="pmHint" aria-hidden="true">장비를 누르면 설명 · 확대하면 드래그로 이동</p>
        </div>
        <aside class="pm-panel" id="pmPanel" aria-live="polite">
          <button class="pm-grab" type="button" id="pmGrab" aria-expanded="false"><span id="pmGrabT"></span><small>탭해서 열기</small></button>
          <div class="pm-pbody" id="pmBody"></div>
        </aside>
      </div>
      <section class="pm-deck" id="pmDeck" role="tabpanel" aria-labelledby="pmTabDeck" hidden>
        <div class="pm-dbar">
          <label class="pm-dsel"><span class="lb">목차</span><select id="pmChap" aria-label="발표 자료 목차로 이동"></select></label>
          <span class="pm-dcount" id="pmCount" aria-live="polite"></span>
          <a class="pm-btn pm-pdf" id="pmPdf" href="#" download><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>PDF<span class="pm-dl-long">&nbsp;받기</span> <small id="pmPdfSize"></small></a>
        </div>
        <div class="pm-dstage" id="pmDStage">
          <button class="pm-dnav prev" type="button" data-slide="-1" aria-label="이전 쪽">‹</button>
          <figure class="pm-slide">
            <img id="pmSlide" alt="" decoding="async">
            <div class="pm-end" id="pmEnd" hidden>
              <p class="k">발표 자료 끝</p>
              <h3>전체 내용은 상세 페이지에서 볼 수 있습니다</h3>
              <p>발표 자료의 내용을 단계별로 정리하고, 검증 영상과 첨부 자료까지 한 페이지에 모았습니다.</p>
              <div class="pm-act"><a class="pm-btn pri" id="pmEndDetail" href="#">상세 페이지 보기 →</a><button class="pm-btn" type="button" data-tab="topo">토폴로지 체험</button><button class="pm-btn" type="button" data-slide-to="1">처음부터</button></div>
            </div>
          </figure>
          <button class="pm-dnav next" type="button" data-slide="1" aria-label="다음 쪽">›</button>
          <p class="pm-dhint" aria-hidden="true">← → 키 또는 좌우로 밀어서 넘기기</p>
        </div>
        <div class="pm-thumbs" id="pmThumbs" aria-label="쪽 목록"></div>
      </section>
      <footer class="pm-ft">
        <div class="pm-con" id="pmCon" aria-hidden="true"></div>
        <div class="pm-nav">
          <a id="pmDetail" href="#">전체 상세 페이지 보기 →</a>
          <div class="pv"><button type="button" data-go="-1">← 이전</button><button type="button" data-go="1">다음 →</button></div>
        </div>
      </footer>
    </div>`;
  document.body.appendChild(root);
  const $ = (id) => root.querySelector('#' + id);
  const svg = $('pmSvg'), body = $('pmBody'), panel = $('pmPanel'), con = $('pmCon'), bar = $('pmBar');

  let view = 'topo', booted = true, cur = null, P = null, nodeEl = {}, linkEl = {}, labelEl = {}, selected = null, lastFocus = null, runId = 0, vb = null, step = 0;

  // ---------- 콘솔 ----------
  let lines = [];
  const fmt = (l) => {
    const tag = l.match(/^<(g|r)>/);
    if (tag) return `<span class="${tag[1]}">${esc(l.slice(3))}</span>`;
    const m = l.match(/^(\S+[#>])(.*)$/);
    const out = m ? `<span class="p">${esc(m[1])}</span>${esc(m[2])}` : esc(l);
    return out.replace(/&lt;g&gt;(.*?)&lt;\/g&gt;/g, '<span class="g">$1</span>');
  };
  const draw = (typing) => { con.innerHTML = lines.slice(-6).map((l) => `<div>${fmt(l)}</div>`).join('') + (typing !== undefined ? `<div>${fmt(typing)}<span class="cur"></span></div>` : '<div><span class="cur"></span></div>'); };
  const say = async (arr, my) => {
    for (const l of arr) {
      if (my !== runId) return;
      if (!reduce && /[#>] /.test(l) && !l.startsWith('<')) {
        for (let i = 1; i <= l.length; i++) { if (my !== runId) return; draw(l.slice(0, i)); await wait(18); }
      }
      lines.push(l); draw(); await wait(reduce ? 0 : 140);
    }
  };

  // ---------- SVG 그리기 ----------
  const el = (tag, attrs = {}, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; };
  const byId = (id) => P.nodes.find((n) => n.id === id);
  const key = (a, b) => [a, b].sort().join('|');
  // 연결된 장비 + related(선으로 잇지 않은 관련 장비, 양쪽에서 모두 보임)
  const neighbors = (id) => [...new Set([...P.links.filter((l) => l[0] === id || l[1] === id).map((l) => (l[0] === id ? l[1] : l[0])), ...(byId(id).related || []), ...P.nodes.filter((n) => (n.related || []).includes(id)).map((n) => n.id)])];

  function build() {
    svg.innerHTML = ''; nodeEl = {}; linkEl = {}; labelEl = {};
    vb = homeVB(); setVB();
    const gz = el('g', {}, svg);
    P.zones.forEach((z) => { const g = el('g', { class: 'z' + (z.dashed ? ' dash' : '') + (z.sub ? ' sub' : '') + (z.ha ? ' ha' : '') }, gz); el('rect', { x: z.x, y: z.y, width: z.w, height: z.h, rx: 4 }, g); el('text', { x: z.x + 14, y: z.y + 20 }, g).textContent = z.label; });
    const gl = el('g', {}, svg);
    // 다섯째 값 opt: { d: 선 경로, lx·ly·an: 글자 자리, sx·sy: 복제 표시 자리 }
    P.links.forEach(([a, b, kind = '', label, opt]) => {
      const A = byId(a), B = byId(b);
      let d;
      if (opt && opt.d) d = opt.d;
      else if (kind === 'vpn') d = `M${A.x + 16} ${A.y + 10} C ${A.x + 60} ${A.y + 90}, ${B.x - 60} ${B.y + 90}, ${B.x - 16} ${B.y + 10}`;
      else d = `M${A.x} ${A.y} L${B.x} ${B.y}`;
      const p = el('path', { d, class: 'lk ' + kind }, gl);
      linkEl[key(a, b)] = p;
      if (opt) { // 글자와 복제 표시를 한 묶음으로: 강조·흐림이 함께 적용된다
        const g = el('g', { class: 'll' }, gl);
        if (label) el('text', { x: opt.lx, y: opt.ly, 'text-anchor': opt.an || 'start' }, g).textContent = label;
        if (opt.sx) g.insertAdjacentHTML('beforeend', sync(opt.sx, opt.sy));
        labelEl[key(a, b)] = g;
      } else if (label) {
        const t = el('text', { class: 'll' + (kind === 'vpn' ? ' vpn' : '') }, gl);
        const len = p.getTotalLength(), pt = p.getPointAtLength(len / 2);
        t.setAttribute('x', pt.x + (kind === 'ether' ? -8 : 6)); t.setAttribute('y', pt.y + (kind === 'vpn' ? 18 : -6));
        if (kind === 'vpn') t.setAttribute('text-anchor', 'middle');
        if (kind === 'ether') t.setAttribute('text-anchor', 'end');
        t.textContent = label; labelEl[key(a, b)] = t;
      }
    });
    const gn = el('g', { id: 'pmNodes' }, svg);
    P.nodes.forEach((n, i) => {
      const g = el('g', { class: 'nd', tabindex: 0, role: 'button', 'aria-label': `${n.label}, ${n.role}`, 'data-id': n.id, transform: `translate(${n.x} ${n.y})` }, gn);
      g.style.animationDelay = (i * 18) + 'ms';
      // 장비 그림 + 아래 이름 (+ 서비스 줄 n.svc). hit은 누르는 영역이자 포커스 테두리
      const ch = n.svc ? chips(n.svc, 42) : null;
      const w = Math.max(56, ch ? ch.w : 0, [...n.label].reduce((s, c) => s + (c.charCodeAt(0) > 0x1100 ? 12 : 7.3), 0)) + 8;
      el('rect', { class: 'hit', x: -w / 2, y: -24, width: w, height: ch ? 94 : 64, rx: 4 }, g);
      g.insertAdjacentHTML('beforeend', dev(n.type));
      el('circle', { class: 'led', cx: -25, cy: n.type === 'l2' ? -8 : -18, r: 3 }, g);
      const t = el('text', { class: 'tx', x: 0, y: 35, 'text-anchor': 'middle' }, g); t.textContent = n.label;
      if (ch) g.insertAdjacentHTML('beforeend', ch.html);
      nodeEl[n.id] = g;
    });
    el('g', { id: 'pmFx' }, svg);
    booted = false; if (view === 'topo') bootAnim();
  }
  function bootAnim() { booted = true; if (!reduce) { svg.classList.add('boot'); setTimeout(() => svg.classList.remove('boot'), 1300); } }

  // ---------- 확대 · 이동 ----------
  // 처음에는 전체가 보이는 최소 축소 상태. 이보다 더 줄일 수 없고, 이 상태에서는 드래그로 움직이지 않는다(확대했을 때만 이동)
  const zoomed = () => vb && vb[2] < P.viewBox[2] - 0.5;
  const setVB = () => { svg.setAttribute('viewBox', vb.join(' ')); svg.classList.toggle('zoomed', zoomed()); };
  const homeVB = () => [...P.viewBox];
  const centerOn = (n) => { if (!mobile() || !zoomed()) return; vb = [n.x - vb[2] / 2, n.y - vb[3] * 0.22, vb[2], vb[3]]; setVB(); };
  const zoom = (f, cx, cy) => {
    const [x, y, w, h] = vb, nw = Math.min(Math.max(w * f, P.viewBox[2] * 0.3), P.viewBox[2]), nh = nw * (h / w);
    if (nw >= P.viewBox[2]) { vb = homeVB(); setVB(); return; }
    cx = cx ?? x + w / 2; cy = cy ?? y + h / 2;
    vb = [cx - (cx - x) * (nw / w), cy - (cy - y) * (nh / h), nw, nh]; setVB();
  };
  const toSvg = (e) => { const r = svg.getBoundingClientRect(), s = Math.max(vb[2] / r.width, vb[3] / r.height); const ox = (r.width * s - vb[2]) / 2, oy = (r.height * s - vb[3]) / 2; return [vb[0] + (e.clientX - r.left) * s - ox, vb[1] + (e.clientY - r.top) * s - oy, s]; };
  svg.addEventListener('wheel', (e) => { e.preventDefault(); const [x, y] = toSvg(e); zoom(e.deltaY > 0 ? 1.12 : 0.89, x, y); }, { passive: false });
  let drag = null; const pts = new Map();
  svg.addEventListener('pointerdown', (e) => {
    pts.set(e.pointerId, e);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; drag = { pinch: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) }; return; }
    drag = { x: e.clientX, y: e.clientY, vb: [...vb], moved: false, id: e.pointerId };
  });
  svg.addEventListener('pointermove', (e) => {
    if (!drag) return; pts.set(e.pointerId, e);
    if (drag.pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); zoom(drag.pinch / d); drag.pinch = d; return; }
    if (!zoomed()) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    if (!drag.moved) { drag.moved = true; svg.setPointerCapture(drag.id); svg.classList.add('drag'); }
    const r = svg.getBoundingClientRect(), s = Math.max(vb[2] / r.width, vb[3] / r.height);
    vb[0] = drag.vb[0] - dx * s; vb[1] = drag.vb[1] - dy * s; setVB();
  });
  const endDrag = (e) => { pts.delete(e.pointerId); if (drag && drag.moved) { svg.classList.remove('drag'); svg.dataset.dragged = '1'; setTimeout(() => delete svg.dataset.dragged, 0); } if (!pts.size) drag = null; };
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
  root.querySelectorAll('[data-zoom]').forEach((b) => b.addEventListener('click', () => { const z = +b.dataset.zoom; if (!z) { vb = homeVB(); setVB(); } else zoom(z > 0 ? 0.8 : 1.25); }));

  // ---------- 강조 ----------
  const clearDim = () => { svg.classList.remove('dim'); svg.querySelectorAll('.on').forEach((e) => e.classList.remove('on')); };
  const focusSet = (ids, links = []) => {
    clearDim(); svg.classList.add('dim');
    ids.forEach((id) => nodeEl[id] && nodeEl[id].classList.add('on'));
    links.forEach((k) => { linkEl[k] && linkEl[k].classList.add('on'); labelEl[k] && labelEl[k].classList.add('on'); });
  };
  const neighborhood = (id) => { const nb = neighbors(id); focusSet([id, ...nb], nb.map((b) => key(id, b))); };
  const clearHl = () => svg.querySelectorAll('.lk.hl,.lk.bad,.lk.good,.ll.bad,.ll.good').forEach((l) => l.classList.remove('hl', 'bad', 'good'));
  const clearStates = () => Object.values(nodeEl).forEach((g) => g.classList.remove('down', 'warn', 'ok'));

  // ---------- 패널 ----------
  const setGrab = (t) => { $('pmGrabT').textContent = t; };
  const openSheet = (full) => { if (!mobile()) return; panel.classList.add('open'); panel.classList.toggle('full', !!full); $('pmGrab').setAttribute('aria-expanded', 'true'); $('pmGrab').querySelector('small').textContent = '탭해서 접기'; };
  const closeSheet = () => { panel.classList.remove('open', 'full'); $('pmGrab').setAttribute('aria-expanded', 'false'); $('pmGrab').querySelector('small').textContent = '탭해서 열기'; };
  $('pmGrab').addEventListener('click', () => (panel.classList.contains('open') ? closeSheet() : openSheet()));

  function showSummary() {
    selected = null; Object.values(nodeEl).forEach((g) => g.classList.remove('sel')); clearDim();
    setGrab('프로젝트 요약');
    body.innerHTML = `
      <h3>${esc(P.title)}</h3>
      <p class="pm-role">${esc(P.summary)}</p>
      <ul class="pm-facts">${P.facts.map(([k, v]) => `<li>${esc(k)}<b>${esc(v)}</b></li>`).join('')}</ul>
      <p class="pm-tip">${esc(P.tip || '토폴로지에서 장비를 누르면 역할, 주소, 적용 기술, 설정이 여기에 표시됩니다. 위쪽 ▶ 버튼으로 시나리오를 재생해 보세요.')}</p>
      <div class="pm-sec"><h4>범례</h4><ul class="pm-legend">
        ${P.legend.map(([c, t]) => `<li class="${c}"><i></i>${esc(t)}</li>`).join('')}
      </ul>
      <ul class="pm-pics">${[...new Set(P.nodes.map((n) => n.type))].map((t) => `<li>${pic(t)}${esc(KIND[t] || '')}</li>`).join('')}</ul></div>`;
  }

  function showNode(id, { focus = false } = {}) {
    const n = byId(id); if (!n) return;
    selected = id;
    Object.entries(nodeEl).forEach(([k, g]) => g.classList.toggle('sel', k === id));
    neighborhood(id);
    setGrab(n.label);
    const nb = neighbors(id);
    body.innerHTML = `
      <h3>${pic(n.type)}${esc(n.label)}</h3>
      <span class="pm-kind">${esc(KIND[n.type] || '')}</span>
      <p class="pm-role">${esc(n.role)}</p>
      ${n.ip.length ? `<div class="pm-sec"><h4>주소 · 인터페이스</h4><ul class="pm-ips">${n.ip.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${n.tech.length ? `<div class="pm-sec"><h4>적용 기술</h4><div class="pm-tags">${n.tech.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>` : ''}
      ${n.config ? `<div class="pm-sec"><details><summary>관련 설정 보기</summary><pre>${esc(n.config)}</pre></details></div>` : ''}
      ${n.trouble ? `<div class="pm-sec"><h4>트러블슈팅</h4><ul class="pm-ts">${n.trouble.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>` : ''}
      ${n.note ? `<div class="pm-sec"><p class="pm-note">자료 표기: ${esc(n.note)}</p></div>` : ''}
      ${nb.length ? `<div class="pm-sec"><h4>연결된 장비</h4><div class="pm-nb">${nb.map((b) => `<button type="button" data-node="${b}">${esc(byId(b).label)}</button>`).join('')}</div></div>` : ''}
      <div class="pm-act"><button class="pm-btn" type="button" data-summary>← 프로젝트 요약</button></div>`;
    body.scrollTop = 0;
    openSheet();
    centerOn(n);
    const my = ++runId;
    if (n.cli) { lines.push(''); say([n.cli.cmd, ...n.cli.out], my); }
    if (focus) nodeEl[id].focus();
  }

  body.addEventListener('click', (e) => {
    const b = e.target.closest('[data-node]'); if (b) { showNode(b.dataset.node, { focus: true }); return; }
    if (e.target.closest('[data-summary]')) { showSummary(); closeSheet(); }
    const s = e.target.closest('[data-step]'); if (s) runStep(+s.dataset.step);
  });

  // 노드 선택 · 호버
  svg.addEventListener('click', (e) => {
    if (svg.dataset.dragged) return;
    const g = e.target.closest('.nd'); if (g) { stopScenario(); showNode(g.dataset.id); }
  });
  svg.addEventListener('keydown', (e) => { const g = e.target.closest('.nd'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); stopScenario(); showNode(g.dataset.id); } });
  svg.addEventListener('pointerover', (e) => { if (mobile() || scen) return; const g = e.target.closest('.nd'); if (g) neighborhood(g.dataset.id); });
  svg.addEventListener('pointerleave', () => { if (scen || filt) return; selected ? neighborhood(selected) : clearDim(); });
  svg.addEventListener('pointerout', (e) => { if (mobile() || scen || filt) return; const g = e.target.closest('.nd'); if (g && !g.contains(e.relatedTarget)) selected ? neighborhood(selected) : clearDim(); });

  // ---------- 상단 바: 시나리오 · 필터 ----------
  let scen = null, filt = null;
  function buildBar() {
    bar.innerHTML = `<span class="lb">시나리오</span>${P.scenarios.map((s) => `<button class="pm-chip sc" type="button" aria-pressed="false" data-sc="${s.id}">${esc(s.label)}</button>`).join('')}
      <span class="sep" aria-hidden="true"></span>
      <label class="lb" for="pmFilter">${esc(P.filterLabel)}</label>
      <select class="pm-sel" id="pmFilter"><option value="">전체</option>${P.filters.map((f) => `<option value="${f.id}">${esc(f.label)}</option>`).join('')}</select>`;
    bar.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => (scen && scen.id === b.dataset.sc ? stopScenario(true) : startScenario(b.dataset.sc))));
    $('pmFilter').addEventListener('change', (e) => applyFilter(e.target.value));
  }

  function applyFilter(id) {
    stopScenario(); filt = id ? P.filters.find((f) => f.id === id) : null;
    if (!filt) { showSummary(); return; }
    Object.values(nodeEl).forEach((g) => g.classList.remove('sel')); selected = null;
    const set = new Set(filt.nodes); const ls = P.links.filter((l) => set.has(l[0]) && set.has(l[1])).map((l) => key(l[0], l[1]));
    focusSet(filt.nodes, ls); ls.forEach((k) => linkEl[k].classList.add('hl'));
    setGrab(P.filterLabel + ' ' + filt.label);
    body.innerHTML = `<h3>${esc(P.filterLabel)} · ${esc(filt.label)}</h3><p class="pm-role">${esc(filt.info)}</p>
      <div class="pm-sec"><h4>포함된 장비</h4><div class="pm-nb">${filt.nodes.map((b) => `<button type="button" data-node="${b}">${esc(byId(b).label)}</button>`).join('')}</div></div>
      <div class="pm-act"><button class="pm-btn" type="button" data-summary>← 프로젝트 요약</button></div>`;
    openSheet();
  }

  function stopScenario(toSummary) {
    runId++; scen = null; step = 0;
    bar.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    $('pmFx') && ($('pmFx').innerHTML = '');
    clearHl(); clearStates();
    if (toSummary) showSummary();
  }

  async function startScenario(id) {
    stopScenario(); filt = null; $('pmFilter').value = '';
    scen = P.scenarios.find((s) => s.id === id);
    bar.querySelectorAll('[data-sc]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sc === id)));
    Object.values(nodeEl).forEach((g) => g.classList.remove('sel')); selected = null;
    setGrab('▶ ' + scen.label);
    if (scen.kind === 'packet') {
      body.innerHTML = `<h3>▶ ${esc(scen.label)}</h3><p class="pm-role">발표 자료의 설정과 검증 출력을 바탕으로 패킷 경로를 보여 줍니다.</p>
        <div class="pm-sec"><h4>경로</h4>${scen.runs.map((r) => `<p class="pm-role" style="margin-top:4px">${r.path.map((p) => esc(byId(p).label)).join(' → ')} <b style="color:${r.result === 'ok' ? 'var(--ok)' : 'var(--bad,#F87171)'}">${r.result === 'ok' ? '✓ 도달' : '✕ 차단'}</b></p>`).join('')}</div>
        <div class="pm-act"><button class="pm-btn pri" type="button" data-replay>다시 재생</button><button class="pm-btn" type="button" data-summary>요약</button></div>`;
      body.querySelector('[data-replay]').addEventListener('click', () => startScenario(id));
      openSheet();
      const my = ++runId; lines.push(''); say(scen.log, my);
      const all = scen.runs.flatMap((r) => r.path);
      focusSet([...new Set(all)], scen.runs.flatMap((r) => r.path.slice(1).map((p, i) => key(r.path[i], p))));
      for (const r of scen.runs) { if (my !== runId) return; await packet(r, my); await wait(300); }
    } else {
      step = 0; renderSteps(); openSheet(); runStep(0, true);
    }
  }

  function renderSteps() {
    body.innerHTML = `<h3>▶ ${esc(scen.label)}</h3><p class="pm-role">발표 자료의 ${esc(scen.from || '트러블슈팅')} 내용을 단계별로 재현합니다.</p>
      <div class="pm-sec"><ol class="pm-steps">${scen.steps.map((s, i) => `<li class="${i < step ? 'done' : i === step ? 'now' : ''}">${esc(s.text)}</li>`).join('')}</ol>
      <div class="pm-act"><button class="pm-btn" type="button" data-step="${step - 1}" ${step === 0 ? 'disabled' : ''}>← 이전</button><button class="pm-btn pri" type="button" data-step="${step + 1}" ${step >= scen.steps.length - 1 ? 'disabled' : ''}>다음 단계 →</button></div></div>
      <div class="pm-act"><button class="pm-btn" type="button" data-summary>← 프로젝트 요약</button></div>`;
  }

  // auto: 시나리오를 누르면 STEP_MS마다 다음 단계로, 마지막 단계에서 멈춤.
  // 이전 · 다음 단계 버튼, 장비 선택, 탭 전환, 닫기는 runId를 바꾸므로 자동 진행이 끝난다. 동작 줄이기 · 움직임 끄기에서는 직접 넘긴다.
  const STEP_MS = 1500;
  const still = () => reduce || document.documentElement.dataset.motion === 'off';
  async function runStep(i, auto) {
    if (!scen || i < 0 || i >= scen.steps.length) return;
    step = i; renderSteps();
    const s = scen.steps[i], my = ++runId;
    if (auto && !still() && i < scen.steps.length - 1) setTimeout(() => { if (my === runId && !still()) runStep(i + 1, true); }, STEP_MS);
    clearHl(); clearStates(); $('pmFx').innerHTML = '';
    Object.entries(s.state || {}).forEach(([id, st]) => nodeEl[id].classList.add(st));
    const ids = Object.keys(s.state || {});
    Object.entries(s.links || {}).forEach(([k, st]) => { const kk = key(...splitKey(k)); linkEl[kk] && linkEl[kk].classList.add(st); labelEl[kk] && labelEl[kk].classList.add(st); });
    const pk = s.packet ? s.packet.path : [];
    focusSet([...new Set([...ids, ...pk])], [...Object.keys(s.links || {}).map((k) => key(...splitKey(k))), ...pk.slice(1).map((p, j) => key(pk[j], p))]);
    lines.push(''); say(s.log, my);
    if (s.packet) await packet(s.packet, my);
  }
  // 'dc01-core01' 같은 키를 장비 id 둘로 나눔 (id에 '-'가 들어간 경우도 처리)
  function splitKey(k) { for (let i = 1; i < k.length; i++) if (k[i] === '-' && byId(k.slice(0, i)) && byId(k.slice(i + 1))) return [k.slice(0, i), k.slice(i + 1)]; return k.split('-'); }

  // ---------- 패킷 애니메이션 ----------
  async function packet(r, my) {
    const fx = $('pmFx');
    const segs = r.path.slice(1).map((b, i) => [r.path[i], b]);
    segs.forEach(([a, b]) => linkEl[key(a, b)] && linkEl[key(a, b)].classList.add('hl'));
    const dot = el('circle', { r: 6, class: 'pk' }, fx);
    for (const [a, b] of segs) {
      if (my !== runId) { dot.remove(); return; }
      const p = linkEl[key(a, b)]; const len = p.getTotalLength();
      const s0 = p.getPointAtLength(0), A = byId(a); const fwd = Math.hypot(s0.x - A.x, s0.y - A.y) < Math.hypot(p.getPointAtLength(len).x - A.x, p.getPointAtLength(len).y - A.y);
      dot.setAttribute('class', 'pk' + (p.classList.contains('vpn') ? ' v' : ''));
      const dur = reduce ? 0 : Math.max(260, len * 2.4), t0 = performance.now();
      await new Promise((res) => {
        const tick = (now) => {
          if (my !== runId) return res();
          const k = dur ? Math.min(1, (now - t0) / dur) : 1, pt = p.getPointAtLength((fwd ? k : 1 - k) * len);
          dot.setAttribute('cx', pt.x); dot.setAttribute('cy', pt.y);
          k < 1 ? requestAnimationFrame(tick) : res();
        };
        requestAnimationFrame(tick);
      });
    }
    const end = byId(r.path.at(-1));
    if (r.result === 'drop') {
      dot.setAttribute('class', 'pk x');
      nodeEl[end.id].classList.add('warn');
      segs.at(-1) && linkEl[key(...segs.at(-1))].classList.replace('hl', 'bad');
      el('circle', { cx: end.x, cy: end.y, r: 30, class: 'boom' }, fx);
      const t = el('text', { x: end.x, y: end.y - 34, 'text-anchor': 'middle', class: 'boom-t' }, fx); t.textContent = '✕ ACL deny';
    } else {
      nodeEl[end.id].classList.add('ok');
      const t = el('text', { x: end.x, y: end.y - 26, 'text-anchor': 'middle', class: 'ok-t' }, fx); t.textContent = '✓ 도달';
      dot.remove();
    }
  }

  // ---------- 자리 표시 (진행 중 프로젝트) ----------
  function buildPlaceholder() {
    svg.innerHTML = ''; nodeEl = {}; linkEl = {}; labelEl = {};
    vb = [...P.viewBox]; setVB();
    const boxes = [[500, 110], [250, 270], [750, 270], [500, 430]];
    const g = el('g', { class: 'pm-ph' }, svg);
    [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([a, b]) => el('path', { d: `M${boxes[a][0]} ${boxes[a][1]} L${boxes[b][0]} ${boxes[b][1]}` }, g));
    boxes.forEach(([x, y]) => { el('rect', { x: x - 110, y: y - 28, width: 220, height: 56, rx: 3 }, g); el('text', { x, y: y + 8, 'text-anchor': 'middle' }, g).textContent = '추가 예정'; });
    el('text', { x: 500, y: 520, 'text-anchor': 'middle', class: 'pm-ph-cap' }, g).textContent = '토폴로지는 프로젝트를 진행하며 추가할 예정입니다';
    el('g', { id: 'pmFx' }, svg);
    bar.innerHTML = '<span class="lb">시나리오 · 필터</span><span class="pm-chip pm-wip" aria-disabled="true">추가 예정</span>';
    setGrab('프로젝트 요약');
    body.innerHTML = `
      <h3>${esc(P.title)}</h3>
      <p class="pm-role">${esc(P.summary)}</p>
      <ul class="pm-facts">${P.facts.map(([k, v]) => `<li>${esc(k)}<b>${esc(v)}</b></li>`).join('')}</ul>
      <div class="pm-sec"><p class="pm-note">세부 구성 · 장비 설명 · 시나리오는 프로젝트를 진행하며 추가할 예정입니다.</p></div>`;
  }

  // ---------- 열기 · 닫기 · 전환 ----------
  function open(id, opener, tab, page) {
    if (!DATA[id]) return;
    if (opener !== false) lastFocus = opener || document.activeElement;
    cur = id; P = DATA[id]; scen = null; filt = null; selected = null; runId++; // selected 초기화: 다른 프로젝트에서 고른 장비가 남아 자리 표시 모달에서 오류 나던 것 수정
    view = tab === 'deck' && P.deck ? 'deck' : 'topo';
    $('pmTitle').textContent = P.title; $('pmTool').textContent = P.tool;
    $('pmDetail').href = P.detail || '#';
    $('pmDetail').style.display = P.detail ? '' : 'none';
    $('pmDetailTop').href = P.detail || '#';
    $('pmDetailTop').hidden = !P.detail;
    $('pmTabs').hidden = !P.deck;
    if (P.deck) setupDeck(page);
    $('pmHint').style.display = P.placeholder ? 'none' : '';
    $('pmBoot').innerHTML = P.placeholder ? `${esc(P.console)} … <em class="w">● 진행 중</em>` : `Connecting to ${esc(P.console)} … <em>● link up</em>`;
    if (root.hidden) { root.hidden = false; root.classList.remove('closing'); document.documentElement.style.overflow = 'hidden'; }
    if (P.placeholder) buildPlaceholder(); else { build(); buildBar(); showSummary(); }
    closeSheet();
    lines = [P.placeholder ? `# ${P.console} · 진행 중 · 콘솔 출력은 추가 예정입니다` : `# ${P.console} 콘솔 · 장비를 누르면 발표 자료의 출력이 표시됩니다`]; draw();
    setView(view, true);
    setTimeout(() => root.querySelector('.pm-ic').focus(), 30);
  }

  // ---------- 탭: 토폴로지 · 발표 자료 ----------
  const tabs = [$('pmTabTopo'), $('pmTabDeck')];
  function setView(v, quiet) {
    view = v === 'deck' && P.deck ? 'deck' : 'topo';
    root.dataset.view = view;
    tabs.forEach((t) => t.setAttribute('aria-selected', t.dataset.tab === view)); // ← → 키는 쪽 넘기기에 쓰므로 탭은 Tab 키로 이동
    $('pmDeck').hidden = view !== 'deck';
    if (view === 'deck') { runId++; showSlide(slide); } else { if (!booted) bootAnim(); }
    if (view !== 'deck') history.replaceState(null, '', '#project-' + cur);
    if (!quiet) (view === 'deck' ? $('pmTabDeck') : $('pmTabTopo')).focus();
  }

  // ---------- 발표 자료 뷰어 ----------
  let slide = 1, deckOf = null;
  const img = $('pmSlide'), thumbs = $('pmThumbs'), chap = $('pmChap'), end = $('pmEnd');
  const pad = (n) => String(n).padStart(2, '0');
  const src = (n, t) => `${P.deck.dir}/${pad(n)}${t ? '-t' : ''}.webp`;
  const chapterOf = (n) => { let c = P.deck.chapters[0]; for (const x of P.deck.chapters) if (x[0] <= n) c = x; return c; };
  function setupDeck(page) {
    const D = P.deck;
    $('pmDeckN').textContent = D.pages + '쪽';
    $('pmPdf').href = D.pdf; $('pmPdfSize').textContent = D.size || '';
    $('pmEndDetail').href = P.detail || '#';
    if (deckOf !== cur) {
      deckOf = cur; slide = 1;
      chap.innerHTML = D.chapters.map(([n, t]) => `<option value="${n}">${pad(n)} · ${esc(t)}</option>`).join('');
      let h = '';
      for (let n = 1; n <= D.pages; n++) h += `<button type="button" class="pm-th" data-slide-to="${n}" aria-label="${n}쪽 · ${esc(chapterOf(n)[1])}"><img src="${src(n, 1)}" alt="" loading="lazy" decoding="async" width="160" height="90"><span>${n}</span></button>`;
      thumbs.innerHTML = h;
    }
    if (page) slide = page; if (slide < 1 || slide > D.pages) slide = 1;
  }
  function showSlide(n) {
    const D = P.deck; if (!D) return;
    slide = Math.min(Math.max(1, n), D.pages + 1);
    const atEnd = slide > D.pages;
    end.hidden = !atEnd; img.hidden = atEnd;
    if (!atEnd) {
      img.src = src(slide);
      img.alt = `${P.title} 발표 자료 ${slide}쪽 · ${chapterOf(slide)[1]}`;
      [slide + 1, slide - 1].forEach((k) => { if (k >= 1 && k <= D.pages) new Image().src = src(k); });
      chap.value = chapterOf(slide)[0];
    }
    $('pmCount').innerHTML = atEnd ? '끝' : `<b>${slide}</b> / ${D.pages}`;
    root.querySelector('.pm-dnav.prev').disabled = slide <= 1;
    root.querySelector('.pm-dnav.next').disabled = atEnd;
    thumbs.querySelectorAll('.pm-th').forEach((b) => b.toggleAttribute('aria-current', +b.dataset.slideTo === slide));
    const a = thumbs.querySelector('[aria-current]');
    if (a) thumbs.scrollTo({ left: a.offsetLeft - (thumbs.clientWidth - a.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
    history.replaceState(null, '', `#project-${cur}-deck${slide > 1 && !atEnd ? '-' + slide : ''}`);
  }
  chap.addEventListener('change', () => showSlide(+chap.value));
  // 좌우로 밀어서 넘기기 (터치)
  let sx = null, sy = 0;
  $('pmDStage').addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
  $('pmDStage').addEventListener('pointerup', (e) => {
    if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showSlide(slide + (dx < 0 ? 1 : -1));
  });
  $('pmDStage').addEventListener('pointercancel', () => { sx = null; });
  function close() {
    runId++; root.classList.add('closing');
    setTimeout(() => { root.hidden = true; root.classList.remove('closing'); document.documentElement.style.overflow = ''; }, reduce ? 0 : 190);
    history.replaceState(null, '', '#projects');
    lastFocus && lastFocus.focus && lastFocus.focus();
  }
  const go = (d) => open(ORDER[(ORDER.indexOf(cur) + d + ORDER.length) % ORDER.length], false);
  root.addEventListener('click', (e) => {
    if (e.target.closest('[data-close]')) close();
    const g = e.target.closest('[data-go]'); if (g) go(+g.dataset.go);
    const t = e.target.closest('[data-tab]'); if (t) setView(t.dataset.tab, !!t.closest('.pm-tabs')); // 탭을 직접 누른 경우는 이미 포커스가 있음
    const sl = e.target.closest('[data-slide]'); if (sl) showSlide(slide + +sl.dataset.slide);
    const st = e.target.closest('[data-slide-to]'); if (st) showSlide(+st.dataset.slideTo);
  });
  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.key === 'Escape') { if (mobile() && panel.classList.contains('open')) closeSheet(); else close(); return; }
    if (view === 'deck' && !e.target.closest('select,input')) { // 발표 자료: ← → 쪽 넘기기, Home · End
      const k = { ArrowRight: 1, ArrowLeft: -1, PageDown: 1, PageUp: -1 }[e.key];
      if (k) { e.preventDefault(); showSlide(slide + k); return; }
      if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); showSlide(e.key === 'Home' ? 1 : P.deck.pages); return; }
    }
    if (view !== 'deck' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && !e.target.closest('select,input,.nd')) { go(e.key === 'ArrowRight' ? 1 : -1); return; }
    if (e.key === 'Tab') { // 포커스를 모달 안에서만 순환
      const f = [...root.querySelectorAll('button,a[href],select,[tabindex="0"]')].filter((x) => !x.disabled && !x.closest('[hidden]') && (x.offsetParent !== null || x.closest('svg')));
      const first = f[0], last = f.at(-1);
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // 카드 연결: data-modal 속성이 있는 링크는 모달로 열고(data-tab으로 첫 탭 지정), 새 탭 열기(Ctrl/⌘ 클릭)는 링크 주소(상세 페이지 · PDF)로 그대로 둠
  document.querySelectorAll('[data-modal]').forEach((a) => a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault(); open(a.dataset.modal, a, a.dataset.tab);
  }));
  const m = location.hash.match(/^#project-([a-z]+)(-deck(?:-(\d+))?)?$/); if (m && DATA[m[1]]) open(m[1], null, m[2] ? 'deck' : 'topo', m[3] ? +m[3] : 1);
  window.openProjectModal = open;
})();
