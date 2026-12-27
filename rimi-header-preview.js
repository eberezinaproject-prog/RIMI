(() => {
  const header = document.querySelector('#hdr');
  const buttons = header.querySelectorAll('nav .rimi-glass-link');
  function measure() {
    const frame = header.getBoundingClientRect();
    header.style.setProperty('--header-width', frame.width + 'px');
    buttons.forEach(button => button.style.setProperty('--button-left', (button.getBoundingClientRect().left - frame.left) + 'px'));
  }
  new ResizeObserver(measure).observe(header);
  document.fonts.ready.then(measure);
  measure();
})();
