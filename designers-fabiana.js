(() => {
  const video = document.querySelector('.dz-hero-media video');
  if (!video) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function syncMotion() {
    if (reduced.matches || document.hidden) video.pause();
    else video.play().catch(() => {});
  }
  video.muted = true;
  reduced.addEventListener('change', syncMotion);
  document.addEventListener('visibilitychange', syncMotion);
  syncMotion();
})();