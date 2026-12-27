(() => {
  const key = 'rimi_cookie_preferences_v1';
  const footers = [...document.querySelectorAll('.rimi-cookie-settings')];
  const panel = document.createElement('section');
  panel.className = 'rimi-cookie';
  panel.id = 'rimi-cookie';
  panel.setAttribute('aria-label', 'Настройки cookie');
  panel.hidden = true;
  panel.innerHTML = `<p>Сайт использует cookie и локальное хранилище для работы и сохранения настроек. Вы можете разрешить все или только необходимые. <a href="review-rimi-privacy.html">Подробнее в политике обработки персональных данных</a>.</p>
    <div class="rimi-cookie-actions">
      <button type="button" data-choice="accepted">Согласен</button>
      <button type="button" data-choice="necessary">Только необходимые</button>
    </div>`;
  const shortcut = document.createElement('button');
  shortcut.className = 'rimi-cookie-shortcut';
  shortcut.type = 'button';
  shortcut.textContent = 'Настройки cookie';
  shortcut.hidden = true;
  const isHome=document.body.classList.contains('home-page');
  document.body.append(panel);
  if(isHome)document.body.append(shortcut);

  const triggers = isHome ? [...footers,shortcut] : footers;
  const known = value => value === 'accepted' || value === 'necessary';
  let choice, opener = null;
  try { choice = localStorage.getItem(key); } catch {}
  const url = new URL(location.href);
  const forced = url.searchParams.get('cookie') === 'settings';
  function toggle(open) {
    panel.hidden = !open;
    if(isHome)shortcut.hidden = open;
    triggers.forEach(button => button.setAttribute('aria-expanded',String(open)));
  }
  triggers.forEach(button => {
    button.setAttribute('aria-controls',panel.id);
    button.addEventListener('click',() => {
      opener = button;
      toggle(true);
      panel.querySelector('button').focus({preventScroll:true});
    });
  });
  function closePanel() {
    toggle(false);
    if(opener) opener.focus({preventScroll:true});
    opener = null;
    const clean = new URL(location.href);
    if(clean.searchParams.get('cookie') === 'settings') {
      clean.searchParams.delete('cookie');
      history.replaceState(history.state,'',clean);
    }
  }
  panel.addEventListener('keydown',event => {
    if(event.key === 'Escape' && known(choice)){
      event.preventDefault();
      closePanel();
    }
  });
  panel.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
    choice = button.dataset.choice;
    try { localStorage.setItem(key,choice); } catch {}
    closePanel();
  }));
  window.addEventListener('storage',event => {
    if(event.key === key || event.key === null){
      try { choice = localStorage.getItem(key); } catch {}
      if(!opener)toggle(!known(choice));
    }
  });

  const hero = document.querySelector('.home-page .hero');
  if(hero && 'IntersectionObserver' in window) {
    const setHero = visible => document.body.classList.toggle('rimi-cookie-hero',visible);
    const r = hero.getBoundingClientRect();setHero(r.bottom>0 && r.top<innerHeight && Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>=.45*r.height);
    new IntersectionObserver(([entry]) => setHero(entry.intersectionRatio>=.45),{threshold:.45}).observe(hero);
  }
  toggle(forced || !known(choice));
})();
