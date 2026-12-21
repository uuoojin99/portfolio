/* 백본 회선 + 섹션 포트 — 스타일은 css/backbone.css
   index.html 전용. 포트 대상: 섹션 제목(h2)과 프로젝트 카드. 진행 중 카드(.wipc)는 노란 LED. */
(()=>{
  const first=document.getElementById('about'),last=document.getElementById('contact');
  if(!first||!last)return;
  const targets=[...document.querySelectorAll('#about h2,#projects h2,#projects .card,#skills h2,#contact h2')];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bb=document.createElement('div');bb.className='bb';bb.setAttribute('aria-hidden','true');
  const fill=document.createElement('i');fill.className='bb-fill';
  const head=document.createElement('i');head.className='bb-head';
  bb.append(fill,head);
  const ports=targets.map(el=>{
    const p=document.createElement('i');p.className='bb-pt'+(el.classList.contains('wipc')?' wip':'');
    const b=document.createElement('i');b.className='bb-br';
    bb.append(b,p);return{el,p,b,y:0};
  });
  document.body.appendChild(bb);
  /* .rv 등장 효과의 transform을 피하려고 offsetTop으로 잰다 */
  const absTop=el=>{let y=0;while(el){y+=el.offsetTop;el=el.offsetParent}return y};
  let top=0,len=0;
  const layout=()=>{
    const wrap=first.querySelector('.wrap');
    const cl=wrap.getBoundingClientRect().left+parseFloat(getComputedStyle(wrap).paddingLeft);
    const x=Math.round(cl*.45);
    top=absTop(first);
    len=absTop(last)+last.offsetHeight*.5-top;
    bb.style.left=x+'px';bb.style.top=top+'px';bb.style.height=len+'px';
    bb.classList.toggle('on',cl>=40);
    for(const o of ports){
      /* 접혀 있는 카드(더보기)는 포트를 숨긴다. 펼치면 body 크기가 바뀌어 다시 계산된다 */
      const hid=!o.el.offsetParent;o.p.hidden=o.b.hidden=hid;if(hid)continue;
      /* 제목은 글자 가운데, 카드는 위쪽 테두리에서 조금 아래 */
      o.y=Math.round(absTop(o.el)-top+(o.el.matches('h2')?o.el.offsetHeight/2:28));
      o.p.style.top=o.y+'px';o.b.style.top=o.y+'px';o.b.style.width=Math.max(cl-x-20,0)+'px';
    }
    paint();
  };
  const paint=()=>{
    const tip=reduce?len:Math.min(Math.max(scrollY+innerHeight*.6-top,0),len);
    fill.style.height=tip+'px';head.style.transform=`translateY(${tip}px)`;
    for(const o of ports){const up=o.y<=tip;o.p.classList.toggle('up',up);o.b.classList.toggle('up',up)}
  };
  let raf=0;
  addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})},{passive:true});
  new ResizeObserver(layout).observe(document.body);
  addEventListener('load',layout);
  document.fonts&&document.fonts.ready.then(layout);
  layout();
})();
