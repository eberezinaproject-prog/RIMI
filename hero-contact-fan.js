(()=>{"use strict";
const group=document.querySelector('[data-hero-fan]');if(!group)return;
const hero=group.closest('.hero'),root=document.documentElement;
const tiles=[...group.querySelectorAll('.rimi-fan-tile')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timers=[],ready=false,inView=false,hover=false,focus=false,paused=false;
function clear(){timers.forEach(clearTimeout);timers=[];group.classList.remove('is-fan-open')}
function eligible(){return ready&&inView&&!document.hidden&&!reduced.matches&&!hover&&!focus&&!paused}
function schedule(delay=600){
 clear();
 if(!eligible())return;
 timers.push(setTimeout(()=>{
  if(!eligible())return;
  group.classList.add('is-fan-open');
  timers.push(setTimeout(()=>group.classList.remove('is-fan-open'),1160),setTimeout(()=>schedule(0),4050));
 },delay));
}
function pose(tile){tiles.forEach(x=>x.toggleAttribute('data-lift',x===tile))}
function introEnd(){if(root.classList.contains('preview-intro'))return;ready=true;schedule(475);observer.disconnect()}
const observer=new MutationObserver(introEnd);
observer.observe(root,{attributes:true,attributeFilter:['class']});introEnd();
if(hero&&'IntersectionObserver' in window)new IntersectionObserver(([entry])=>{const visible=entry.intersectionRatio>=.45;if(inView===visible)return;inView=visible;schedule(475)},{threshold:.45}).observe(hero);
else{inView=true;schedule(475)}
document.addEventListener('visibilitychange',()=>schedule(475));
reduced.addEventListener('change',()=>schedule(475));
group.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover=true;clear()}});
group.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch'){hover=false;if(!focus)pose(null);schedule(750)}});
group.addEventListener('focusin',()=>{focus=true;clear()});
group.addEventListener('focusout',e=>{if(!group.contains(e.relatedTarget)){focus=false;pose(null);schedule(750)}});
tiles.forEach(t=>{
 t.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')pose(t)});
 t.addEventListener('focus',()=>pose(t));
 t.addEventListener('click',()=>pose(t));
});
document.addEventListener('pointerdown',e=>{if(!group.contains(e.target))pose(null)});
const toggle=document.createElement('button');toggle.type='button';toggle.className='rimi-fan-pause';toggle.textContent='Приостановить анимацию';
toggle.addEventListener('click',()=>{paused=!paused;toggle.textContent=paused?'Возобновить анимацию':'Приостановить анимацию';pose(null);schedule(475)});
group.append(toggle);
})();