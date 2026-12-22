(() => {
  'use strict';
  const card = document.getElementById('physical-gym');
  if (!card) return;
  const $ = selector => card.querySelector(selector);
  const dialog = $('dialog');
  const player = $('dialog video');
  const film = $('.pg-film');
  const portrait = matchMedia('(max-width: 800px) and (orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = $('.pg-pause');
  const scene = $('.pg-open');
  const shots = Array.from(card.querySelectorAll('[data-shot]'));
  const plainClick = e => !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  const stage = $('.pg-stage');
  let view, svg, index = 0, visible = false;
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let remaining = 8000, started = 0, timer = 0;

  // Only one same-origin SVG is live. Its own timeline stops with the carousel.
  function sync() {
    const show = visible && !document.hidden && !dialog.open;
    pause.hidden = false;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? '播放预览 · Play preview' : '暂停预览 · Pause preview');
    if (timer) {
      clearTimeout(timer);
      remaining = Math.max(0, remaining - (performance.now() - started));
      timer = 0;
    }
    if (show && !view) {
      const node = document.createElement('object');
      node.type = 'image/svg+xml';
      node.tabIndex = -1;
      node.setAttribute('aria-hidden', 'true');
      node.addEventListener('load', () => {
        if (node !== view) return;
        const root = node.contentDocument?.documentElement;
        if (root?.localName !== 'svg') return;
        svg = root;
        node.classList.add('ready');
        sync();
      });
      node.data = '/assets/physical-gym/' + shots[index].dataset.shot + '.svg?v=5';
      view = node;
      scene.prepend(node);
    }
    if (!show || paused) {
      svg?.pauseAnimations?.();
      return;
    }
    svg?.unpauseAnimations?.();
    started = performance.now();
    timer = setTimeout(() => select((index + 1) % shots.length), remaining);
  }
  function select(i) {
    clearTimeout(timer);
    timer = 0;
    remaining = 8000;
    view?.remove();
    svg = view = null;
    index = i;
    const shot = shots[i];
    scene.href = shot.href;
    $('.pg-open img').src = shot.querySelector('img').src;
    $('.pg-caption').textContent = shot.textContent.trim() + ' · ' + shot.dataset.name + ' ↗';
    shots.forEach((el, n) => {
      if (n === i) el.setAttribute('aria-current', 'true');
      else el.removeAttribute('aria-current');
    });
    sync();
  }
  shots.forEach((shot, i) => shot.addEventListener('click', e => {
    if (!plainClick(e)) return;
    e.preventDefault();
    select(i);
  }));
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener?.('change', () => {
    if (reduced.matches) { paused = true; sync(); }
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.15;
      sync();
    }, { threshold: [0, 0.15] }).observe(stage);
  } else {
    visible = true;
    paused = true;
    sync();
  }


  // Preserve direct MP4 links for browsers without dialog support and for modified clicks.
  if (!dialog.showModal) return;
  const direct = $('.pg-tools a');
  const wide = film.href;
  let start = 0;
  function loadFilm(vertical) {
    dialog.classList.toggle('pg-portrait', vertical);
    const src = vertical ? new URL(film.dataset.portrait, location.href).href : wide;
    direct.href = src + '#t=' + start;
    if (player.src !== src) player.src = src;
    player.currentTime = start;
    player.play().catch(() => { /* Native controls remain available. */ });
  }
  card.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
    link.addEventListener('click', e => {
      if (!plainClick(e)) return;
      e.preventDefault();
      start = Number(link.hash.slice(3)) || 0;
      dialog.showModal();
      sync();
      loadFilm(portrait.matches);
    });
  });
  player.addEventListener('error', () => {
    if (dialog.open && dialog.classList.contains('pg-portrait')) loadFilm(false);
  });
  $('dialog button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { player.pause(); sync(); });
})();
