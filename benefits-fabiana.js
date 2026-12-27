(()=>{const card=document.querySelector('[data-fabiana-entrance]');
if(!card||typeof card.animate!=='function'||!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)return;io.disconnect();card.animate([{transform:'translateX(32px)'},{transform:'translateX(0)'}],{duration:540,easing:'cubic-bezier(.22,.72,.24,1)'});},{threshold:.17});io.observe(card);
})();