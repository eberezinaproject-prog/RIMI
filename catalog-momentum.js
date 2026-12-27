function mountRimiMomentum(projectMode=false) {
  const id=(catalog,project)=>document.getElementById(projectMode?project:catalog);
  const tiles = id('grid','realized-row');
  const track = id('catalog-track','realized-track');
  if(!tiles||!track)return;
  const tabs = document.getElementById('tabs');
  const prev = id('catalog-prev','realized-prev');
  const next = id('catalog-next','realized-next');
  const count = id('catalog-count','realized-count');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const models = projectMode ? window.RIMI_REALIZED_PROJECTS.map(([name,subtitle,frames])=>({name,subtitle,frames,n:frames.length})) : window.MODELS;
  const onHome=!!document.querySelector('.home-catalog');
  const hoverPointer=matchMedia('(hover:hover) and (pointer:fine)');
  const autoButton = id('catalog-auto','realized-pause');
  const buffer = 2;
  let playing = !reduce.matches, autoTimer = 0, scrollIdle = 0, inside = !onHome;
  const realIndex = i => (i-buffer+modelSet.length)%modelSet.length;
  function autoState(){
    autoButton.textContent=playing?'Ⅱ':'▶';
    autoButton.setAttribute('aria-label',playing?'Поставить автолистание на паузу':'Запустить автолистание');
    count.setAttribute('aria-live',playing?'off':'polite');
  }
  let driftFrame=0;
  function stopDrift(){
    clearTimeout(autoTimer);
    cancelAnimationFrame(driftFrame);
    driftFrame=0;
    track.classList.remove('is-drifting');
  }
  function canDrift(){
    const cookie=document.querySelector('.rimi-cookie');
    return !dialog.open&&playing&&inside&&!document.hidden&&cards.length>1&&!drag&&!track.matches(':hover')
      &&!track.contains(document.activeElement)&&!(cookie&&!cookie.hidden&&cookie.contains(document.activeElement));
  }
  function schedule(delay=1250){
    stopDrift();
    if(!canDrift())return;
    autoTimer=setTimeout(()=>{
      if(!canDrift())return;
      if(settleFrame){schedule();return}
      normalize();
      track.classList.add('is-drifting');
      const origin=target(buffer), span=target(buffer+modelSet.length)-origin;
      let position=track.scrollLeft,last=0;
      function drift(now){
        if(!canDrift()){stopDrift();return}
        if(last){
          position+=Math.min(now-last,40)*0.064;
          if(position>=origin+span)position-=span;
          track.scrollLeft=position;
        }
        last=now;driftFrame=requestAnimationFrame(drift);
      }
      driftFrame=requestAnimationFrame(drift);
    },delay);
  }
  function normalize(){
    if(!modelSet.length||drag||settleFrame)return;
    const i=nearest(track.scrollLeft),mapped=realIndex(i)+buffer;
    if(i===mapped)return;
    track.classList.add('is-settling');
    track.scrollLeft=target(mapped);
    track.classList.remove('is-settling');
    update();
  }
  const dialog=id('catalog-model-preview','realized-barona-dialog');
  const shell=dialog.querySelector('.momentum-modal-shell'), modalCopy=dialog.querySelector('.momentum-modal-copy');
  const modalImg=id('catalog-model-image','realized-barona-image'), closeButton=dialog.querySelector('.momentum-close');
  let dialogIndex=0, angle=1, lastTrigger=null, modalMotion=null, closing=false;
  let cards = [], modelSet = [], active = 0, selected = '', drag = null, suppressClick = false;
  let scrollFrame = 0, settleFrame = 0, resizeFrame = 0;

  const nav = document.querySelector('#hdr .catalog-nav');
  if(!projectMode && !onHome && nav){nav.classList.add('on');nav.setAttribute('aria-current','page')}
  if(!projectMode)for(const [id,title] of [['modern','Современные'],['classic','Классические'],['wardrobe','Гардеробные']]){
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.t = id; b.textContent = title;
    const n = document.createElement('b');
    n.setAttribute('aria-hidden','true');
    n.textContent = models.filter(m=>m.type===id).length;
    b.append(n); tabs.append(b);
    b.addEventListener('click', () => {
      if(selected===id)return;
      if(!onHome)history.pushState(null,'','#'+id); draw(id);
    });
  }
  function card(m,i,clone=false){
    const a=document.createElement(projectMode?'button':'a');a.className='momentum-tile';
    if(projectMode){a.type='button'; if(!clone)a.dataset.project=String(i);if(m===models[0])a.classList.add('is-portrait');}else a.href='model.html?id='+m.id; if(clone){a.tabIndex=-1;a.setAttribute('aria-hidden','true')}
    a.setAttribute('aria-label',projectMode?m.name+(m.subtitle?' — '+m.subtitle:''):m.name+': описание и другие ракурсы');
    const visual=document.createElement('span');visual.className='momentum-visual';
    const img=new Image();img.draggable=false;img.alt='';img.decoding='async';
    img.loading=i<3?'eager':'lazy';img.src=projectMode?m.frames[0][0]:'img/catalog/'+m.id+'/01.jpg';
    visual.append(img);
    const cap=document.createElement('span');cap.className='momentum-caption';
    const name=document.createElement('b');name.textContent=m.name;
    const glow=document.createElement('span');glow.className='momentum-glow';glow.setAttribute('aria-hidden','true');
    const go=document.createElement('span');go.className='momentum-go';go.setAttribute('aria-hidden','true');
    cap.append(name);if(projectMode&&m.subtitle){const sub=document.createElement('small');sub.textContent=m.subtitle;cap.append(sub)}visual.append(glow,cap,go);a.append(visual);
    function resetHover(){
      a.classList.remove('is-pointer-lit');
      for(const key of ['--hover-rx','--hover-ry','--hover-x','--hover-y'])visual.style.removeProperty(key);
    }
    a.addEventListener('pointermove',e=>{
      if(!hoverPointer.matches||e.pointerType!=='mouse'||e.buttons||drag||dialog.open)return;
      const r=visual.getBoundingClientRect();
      const clamp=v=>Math.max(0,Math.min(1,v));
      const x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
      a.classList.add('is-pointer-lit');
      visual.style.setProperty('--mx',x*100+'%');visual.style.setProperty('--my',y*100+'%');
      if(reduce.matches)return;
      visual.style.setProperty('--hover-ry',(x-.5)*7+'deg');
      visual.style.setProperty('--hover-rx',-(y-.5)*7+'deg');
      visual.style.setProperty('--hover-x',-(x-.5)*Math.min(26,r.width*.08)+'px');
      visual.style.setProperty('--hover-y',-(y-.5)*Math.min(18,r.height*.08)+'px');
    });
    for(const event of ['pointerleave','pointerdown','pointercancel','lostpointercapture'])a.addEventListener(event,resetHover);
    a.addEventListener('focus',()=>{if(!drag && cards[active]!==a)finish(i,false)});
    return a;
  }
  function target(i){
    const c=cards[i], first=cards[0];
    const pad = parseFloat(getComputedStyle(tiles).paddingLeft)||0;
    return c.offsetLeft-first.offsetLeft+pad+(c.offsetWidth-track.clientWidth)/2;
  }
  const cap=(x,min,max)=>Math.min(max,Math.max(min,x));
  function nearest(x){
    return cards.reduce((best,c,i)=>Math.abs(target(i)-x)<Math.abs(target(best)-x)?i:best,0);
  }
  function update(){
    scrollFrame=0;
    if(!cards.length)return;
    const x=track.scrollLeft; const step=cards.length>1?target(1)-target(0):cards[0].offsetWidth;
    const i=nearest(x);
    if(i!==active||!count.value){
      active=i; const n=realIndex(i); count.value=(n+1)+' / '+modelSet.length;
      count.setAttribute('aria-label',(projectMode?'Проект ':'Модель ')+(n+1)+' из '+modelSet.length+': '+modelSet[n].name);
    }
    prev.disabled=false;next.disabled=false;
    if(reduce.matches)return;
    cards.forEach((c,j)=>{
      const position=(target(j)-x)/Math.max(1,step);
      const d=Math.min(2.6,Math.abs(position)),small=track.clientWidth<=760;
      c.style.setProperty('--tuck',(-Math.sign(position)*d*step*(small?.02:.035))+'px'); c.style.setProperty('--turn',cap(-position*7,-17,17)+'deg');
      c.style.setProperty('--depth',(-d*(small?38:29))+'px');
      c.style.setProperty('--dip', (Math.min(22,(small?10:7)*d))+'px');
      c.style.setProperty('--scale',String(1-(small?.13:.158)*d));
      c.style.setProperty('--shine',((target(j)-x)/track.clientWidth*200)+'px');
      c.style.zIndex=String(Math.round((1-d)*100));
    });
  }
  function cancel(){
    cancelAnimationFrame(settleFrame); settleFrame=0;
    track.classList.remove('is-settling');
  }
  function finish(i,animate=true,pace=0){
    if(!cards.length)return;
    stopDrift();
    cancel();
    const to=cap(target(cap(i,0,cards.length-1)),0,track.scrollWidth-track.clientWidth), from=track.scrollLeft;
    if(reduce.matches||!animate||Math.abs(to-from)<2){track.scrollLeft=to;update();return}
    track.classList.add('is-settling');
    const start=performance.now(), duration=pace||cap(260+Math.abs(to-from)*.23,320,650);
    function frame(now){
      const t=cap((now-start)/duration,0,1);
      track.scrollLeft=from+(to-from)*(1-(1-t)**3);
      if(t<1)settleFrame=requestAnimationFrame(frame);
      else{cancel();normalize();update()}
    }
    settleFrame=requestAnimationFrame(frame);
  }
  function draw(type){
    cancel();selected=type;
    if(!projectMode){tabs.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.t===type);b.setAttribute('aria-pressed',String(b.dataset.t===type))});
    document.getElementById('ttl').textContent=type==='wardrobe'?'Гардеробные':(type==='classic'?'Классические кухни':'Современные кухни'); document.querySelector('.catalog-offer').hidden=type==='wardrobe';
    }
    modelSet=projectMode?models:models.filter(m=>m.type===type);
    cards=[...modelSet.slice(-buffer).map((m,i)=>card(m,i,true)),...modelSet.map((m,i)=>card(m,i)),...modelSet.slice(0,buffer).map((m,i)=>card(m,i,true))];
    tiles.replaceChildren(...cards);count.value='';active=buffer;finish(buffer,false);schedule();
    if(!reduce.matches){
      cards.slice(0,7).forEach((a,i)=>a.animate(
        [{opacity:0,translate:'0 54px',scale:.94},{opacity:1,translate:'0 0',scale:1}],
        {duration:850,delay:Math.abs(i-buffer)*55+100,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'}));
    }

  }
  track.addEventListener('scroll',()=>{
    if(!scrollFrame)scrollFrame=requestAnimationFrame(update);
    if(!settleFrame&&!drag&&!driftFrame){clearTimeout(scrollIdle);scrollIdle=setTimeout(normalize,140)}
  },{passive:true});
  prev.addEventListener('click',()=>{normalize();finish(active-1);schedule(4200)});
  next.addEventListener('click',()=>{normalize();finish(active+1);schedule(4200)});
  autoButton.addEventListener('click',()=>{playing=!playing;autoState();schedule(1000)});
  track.addEventListener('mouseenter',stopDrift);
  track.addEventListener('mouseleave',()=>schedule());
  track.addEventListener('focusin',stopDrift);
  track.addEventListener('focusout',()=>requestAnimationFrame(()=>schedule()));
  document.addEventListener('visibilitychange',()=>schedule());
  reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;autoState();schedule()}});
  new IntersectionObserver(([entry])=>{inside=entry.isIntersecting;schedule()},{threshold:.25}).observe(track);
  autoState();
  track.addEventListener('keydown',e=>{
    const i={ArrowLeft:active-1,ArrowRight:active+1,Home:buffer,End:cards.length-buffer-1}[e.key];
    if(i===undefined||e.altKey||e.ctrlKey||e.metaKey)return;
    e.preventDefault();finish(i);schedule(4200);
  });
  track.addEventListener('wheel',()=>{cancel();schedule(4200)},{passive:true});
  track.addEventListener('pointerdown',e=>{
    cancel();
    if(e.pointerType!=='mouse'||e.button!==0){schedule(5500);return}
    drag={id:e.pointerId,x:e.clientX,original:track.scrollLeft,lastX:e.clientX,time:e.timeStamp,v:0,moved:false};
    suppressClick=false;
  });
  track.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.moved && Math.abs(e.clientX-drag.x)<6)return;
    if(!drag.moved){drag.moved=true;track.setPointerCapture(e.pointerId);track.classList.add('is-dragging')}
    const dt=e.timeStamp-drag.time;
    if(dt>0)drag.v=.3*drag.v+.7*(drag.lastX-e.clientX)/dt;
    drag.lastX=e.clientX;drag.time=e.timeStamp;
    track.scrollLeft=drag.original+drag.x-e.clientX;
  });
  function drop(e){
    if(!drag||drag.id!==e.pointerId)return;
    const d=drag;drag=null;
    if(!d.moved)return;
    suppressClick=true;
    const v=e.timeStamp-d.time>115?0:d.v;
    const extra=reduce.matches?0:cap(v*190,-track.clientWidth*1.35,track.clientWidth*1.35);
    const i=nearest(track.scrollLeft+extra);
    track.classList.remove('is-dragging');finish(i);schedule(4200);
    setTimeout(()=>{suppressClick=false},0);
  }
  track.addEventListener('pointerup',drop);
  track.addEventListener('pointercancel',drop);
  track.addEventListener('pointerleave',()=>{if(drag&&!drag.moved)drag=null});
  track.addEventListener('click',e=>{
    if(suppressClick){e.preventDefault();e.stopImmediatePropagation();return}
    const link=e.target.closest('.momentum-tile');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
    const i=cards.indexOf(link);if(i<0||typeof dialog.showModal!=='function')return;
    e.preventDefault();openModel(realIndex(i),link);
  },true);
  function openModel(i,link){
    const from=link.querySelector('.momentum-visual').getBoundingClientRect();
    cancel();stopDrift();lastTrigger=link;closing=false;
    dialogIndex=i;angle=1;renderModel(false);
    dialog.showModal();document.documentElement.classList.add('momentum-dialog-open');
    if(window.__lenis)window.__lenis.stop();
    closeButton.focus({preventScroll:true});
    const to=shell.getBoundingClientRect();
    if(reduce.matches)return;
    modalMotion=shell.animate([
      {transformOrigin:'top left',transform:'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px) scale('+(from.width/to.width)+','+(from.height/to.height)+')'},
      {transformOrigin:'top left',transform:'translate(0,0) scale(1,1)'}],
      {duration:550,easing:'cubic-bezier(.72,0,.24,1)'});
    modalCopy.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:280,delay:280,fill:'backwards',easing:'ease-out'});
  }
  function modelPhoto(m,i){return projectMode?m.frames[i-1][0]:'img/catalog/'+m.id+'/'+String(i).padStart(2,'0')+'.jpg'}
  function renderModel(animate){
    const m=modelSet[dialogIndex];
    id('catalog-model-title','realized-barona-title').textContent=m.name;
    if(projectMode){
      const subtitle=document.getElementById('realized-project-subtitle');subtitle.textContent=m.subtitle;subtitle.hidden=!m.subtitle;
      document.getElementById('realized-angles').hidden=m.n<=1;
    }else{
      document.getElementById('catalog-model-summary').textContent=m.description||window.RIMI_CATALOG_SUMMARIES?.[m.id]||window.RIMI_MODEL_DESCRIPTIONS?.[m.id]||'';
      document.getElementById('catalog-model-more').href='model.html?id='+m.id+'#angles-title';
    }
    renderAngle(animate);
  }
  let angleRequest=0;
  function renderAngle(animate){
    const token=++angleRequest,m=modelSet[dialogIndex],i=angle,url=modelPhoto(m,i);
    dialog.classList.toggle("is-photo-gallery",!projectMode&&i!==1);
    const apply=()=>{
      if(token!==angleRequest)return;
      modalImg.src=url;modalImg.alt=m.name+' — '+(projectMode?m.frames[i-1][1]:'ракурс '+i);
      if(animate&&!reduce.matches)modalImg.animate([{opacity:.42},{opacity:1}],{duration:310,easing:'ease-out'});
    };
    id('catalog-angle-count','realized-barona-count').value='Ракурс '+i+' / '+m.n;
    if(!animate){apply();return}
    const image=new Image();image.src=url;image.decode().then(apply,apply);
  }
  function modelStep(d){
    if(closing)return;
    const candidate=dialogIndex+d;
    dialogIndex=(candidate+modelSet.length)%modelSet.length;angle=1;renderModel(true);
    finish(candidate+buffer);
  }
  function angleStep(d){
    if(closing)return;
    const n=modelSet[dialogIndex].n;if(n<=1)return;angle=(angle-1+d+n)%n+1;renderAngle(true);
  }
  function closeModel(){
    if(closing)return;
    closing=true;
    if(modalMotion)modalMotion.cancel();
    const card=cards[dialogIndex+buffer];
    const to=card?.querySelector('.momentum-visual').getBoundingClientRect(),from=shell.getBoundingClientRect();
    if(!to||reduce.matches||to.right<0||to.left>innerWidth){dialog.close();return}
    modalMotion=shell.animate([
      {transformOrigin:'top left',transform:'none',opacity:1},
      {transformOrigin:'top left',transform:'translate('+(to.left-from.left)+'px,'+(to.top-from.top)+'px) scale('+(to.width/from.width)+','+(to.height/from.height)+')',opacity:.28}
    ],{duration:420,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
    modalMotion.finished.then(()=>dialog.close(),()=>dialog.close());
  }
  closeButton.addEventListener('click',closeModel);
  dialog.addEventListener('cancel',e=>{e.preventDefault();closeModel()});
  dialog.addEventListener('click',e=>{if(e.target===dialog)closeModel()});
  dialog.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();angleStep(e.key==='ArrowRight'?1:-1)}});
  dialog.addEventListener('close',()=>{
    dialog.classList.remove("is-photo-gallery");angleRequest++;if(modalMotion)modalMotion.cancel();modalMotion=null;closing=false;
    document.documentElement.classList.remove('momentum-dialog-open');
    if(window.__lenis)window.__lenis.start();
    const card=cards[dialogIndex+buffer]||lastTrigger;
    if(card?.isConnected){finish(dialogIndex+buffer,false);card.focus({preventScroll:true})}
    schedule();
  });
  id('catalog-angle-prev','realized-barona-prev').addEventListener('click',()=>angleStep(-1));
  id('catalog-angle-next','realized-barona-next').addEventListener('click',()=>angleStep(1));
  id('catalog-model-prev','realized-project-prev').addEventListener('click',()=>modelStep(-1));
  id('catalog-model-next','realized-project-next').addEventListener('click',()=>modelStep(1));
  track.addEventListener('dragstart',e=>e.preventDefault());
  new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{finish(active,false);schedule()})}).observe(track);
  const route=()=>{const t=location.hash==='#wardrobe'?'wardrobe':(location.hash==='#classic'?'classic':'modern');if(t!==selected)draw(t)};
  if(projectMode||onHome)draw('modern');
  else{window.addEventListener('hashchange',route);window.addEventListener('popstate',route);route()}
}
mountRimiMomentum();
if(window.RIMI_REALIZED_PROJECTS)mountRimiMomentum(true);
