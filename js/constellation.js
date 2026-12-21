/* 네트워크 별자리 배경 — 스타일은 css/constellation.css
   노드 수는 화면 넓이에 비례(최대 90). 760px 이하·동작 줄이기 설정에서는 움직이지 않는 한 장면만 그린다.
   탭이 숨겨지면 멈춘다. 테마를 바꾸면 색을 다시 읽는다. */
(()=>{
  const cv=document.createElement('canvas');cv.className='cst';cv.setAttribute('aria-hidden','true');
  document.body.prepend(cv);
  const ctx=cv.getContext('2d'),root=document.documentElement;
  const LINK=160;                     /* 이 거리(px) 안의 노드끼리 링크 */
  let W=0,H=0,nodes=[],col={},raf=0,still=false;
  const mqMotion=matchMedia('(prefers-reduced-motion: reduce)'),mqSmall=matchMedia('(max-width:760px)');
  const readColors=()=>{
    const cs=getComputedStyle(root),light=root.dataset.theme==='light';
    col={pri:cs.getPropertyValue('--pri').trim()||'#2BC4E0',
         ink:light?'20,21,24':'255,255,255',
         line:light?.13:.15, dot:light?.28:.34};
  };
  const build=()=>{
    const dpr=Math.min(devicePixelRatio||1,2);
    W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(90,Math.round(W*H/16000));
    nodes=Array.from({length:n},(_,i)=>({x:Math.random()*W,y:Math.random()*H,
      vx:(Math.random()-.5)*.18,vy:(Math.random()-.5)*.18,hub:i%9===0}));
  };
  const draw=()=>{
    ctx.clearRect(0,0,W,H);
    for(let i=0;i<nodes.length;i++){const a=nodes[i];
      for(let j=i+1;j<nodes.length;j++){const b=nodes[j],dx=a.x-b.x,dy=a.y-b.y,d2=dx*dx+dy*dy;
        if(d2<LINK*LINK){const k=1-Math.sqrt(d2)/LINK;
          ctx.strokeStyle=`rgba(${col.ink},${(col.line*k).toFixed(3)})`;ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}
    for(const p of nodes){
      if(p.hub){ctx.fillStyle=col.pri;ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(p.x,p.y,2.4,0,7);ctx.fill();ctx.globalAlpha=1}
      else{ctx.fillStyle=`rgba(${col.ink},${col.dot})`;ctx.beginPath();ctx.arc(p.x,p.y,1.6,0,7);ctx.fill()}}
  };
  const step=()=>{
    for(const p of nodes){p.x+=p.vx;p.y+=p.vy;
      if(p.x<-20)p.x=W+20;else if(p.x>W+20)p.x=-20;
      if(p.y<-20)p.y=H+20;else if(p.y>H+20)p.y=-20}
    draw();raf=requestAnimationFrame(step);
  };
  const stop=()=>{cancelAnimationFrame(raf);raf=0};
  const start=()=>{stop();still=mqMotion.matches||mqSmall.matches||root.dataset.motion==='off';if(still||document.hidden)draw();else raf=requestAnimationFrame(step)};
  let rt=0;
  addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{build();start()},150)});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  mqMotion.addEventListener('change',start);mqSmall.addEventListener('change',start);
  new MutationObserver(()=>{readColors();start()}).observe(root,{attributes:true,attributeFilter:['data-theme','data-motion']}); /* 테마 색 다시 읽기, 떠 있는 버튼의 움직임 끄기(data-motion=off)면 정지 화면 */
  readColors();build();start();
})();
