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
  const preview = $('.pg-open video');
  const shots = Array.from(card.querySelectorAll('[data-shot]'));
  const plainClick = e => !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  let visible = false, paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let index = 0, revision = 0, retried = false;

  function active() {
    return visible && !document.hidden && !paused && !dialog.open;
  }
  function sync() {
    pause.hidden = false;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? '播放预览 · Play preview' : '暂停预览 · Pause preview');
    if (!active()) return preview.pause();
    const shot = shots[index].dataset;
    if (!preview.hasAttribute('src')) {
      preview.muted = true;
      preview.src = '/physical_gym_gallery/films/' + shot.shot + '/' + shot.film;
    }
    const current = revision;
    preview.play().catch(error => {
      if (current === revision && error.name === 'NotAllowedError') {
        paused = true;
        sync();
      }
    });
  }

  function select(i) {
    revision++;
    index = i;
    retried = false;
    const shot = shots[i];
    preview.pause();
    scene.classList.remove('playing');
    preview.removeAttribute('src');
    preview.load();
    scene.href = shot.href;
    $('.pg-open img').src = shot.querySelector('img').src;
    $('.pg-caption').textContent = shot.textContent + ' · ' + shot.dataset.name + ' ↗';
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
  preview.addEventListener('playing', () => {
    if (active()) scene.classList.add('playing');
    else preview.pause();
  });
  preview.addEventListener('ended', () => select((index + 1) % shots.length));
  // A gallery rebuild may change a content hash. Try its current MP4, then keep the local still.
  preview.addEventListener('error', async () => {
    if (!preview.hasAttribute('src') || !preview.error) return;
    scene.classList.remove('playing');
    const current = revision;
    const shot = shots[index].dataset;
    if (!retried) {
      retried = true;
      try {
        const url = '/physical_gym_gallery/films/' + shot.shot + '/film.json';
        const data = await (await fetch(url)).json();
        const mp4 = data.files.video.find(v => v.height === 720 && !v.portrait && v.type.startsWith('video/mp4'));
        if (current !== revision) return;
        if (mp4 && /^v720\.[a-f0-9]+\.mp4$/.test(mp4.src) && mp4.src !== shot.film) {
          shot.film = mp4.src;
          preview.removeAttribute('src');
          sync();
          return;
        }
      } catch { /* Gallery unavailable. The local still and navigation remain usable. */ }
    }
    if (current !== revision) return;
    preview.removeAttribute('src');
    paused = true;
    sync();
  });
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener?.('change', () => {
    if (reduced.matches) { paused = true; sync(); }
  });
  document.addEventListener('visibilitychange', sync);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= 0.15;
      sync();
    }, { threshold: [0, 0.15] }).observe($('.pg-stage'));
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
