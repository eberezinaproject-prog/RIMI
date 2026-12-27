(()=>{
 const gift=document.querySelector('[data-rimi-gift]');
 const video=gift?.querySelector('video'), button=gift?.querySelector('button');
 if(!video||!button)return;
 button.hidden=false;
 button.addEventListener('click',()=>{
   if(!video.paused&&!video.ended)return;
   video.muted=true;
   if(!video.getAttribute('src'))video.src=video.dataset.src;
   if(video.ended)video.currentTime=0;
   video.play().catch(()=>{});
 });
 video.addEventListener('ended',()=>button.setAttribute('aria-label','Открыть подарок ещё раз'));
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!video.paused)video.pause();});
})();