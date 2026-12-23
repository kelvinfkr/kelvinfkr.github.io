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


  // MP4 remains the direct, script-free fallback. No playlists load before a click.
  if (!dialog.showModal) return;
  const base = '/assets/physical-gym/';
  const direct = $('.pg-tools a');
  const before = $('.pg-launch .pg-quality');
  const picker = $('.pg-tools .pg-quality');
  const message = $('.pg-message');
  let hls, library, generation = 0, pending = null, vertical = false, notice;
  const setQuality = value => { before.value = picker.value = value; };
  const mp4 = () => vertical ? new URL(film.dataset.portrait, location.href).href : film.href;
  const nativeHls = player.canPlayType('application/vnd.apple.mpegurl');
  const loadLibrary = () => library ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = base + 'hls-1.6.15.light.min.js';
    script.onload = () => window.Hls ? resolve(window.Hls) : reject();
    script.onerror = reject;
    document.head.append(script);
  });
  function release() {
    generation++;
    if (pending) pending.abort();
    pending = null;
    clearTimeout(notice);
    message.textContent = '';
    if (hls) hls.destroy();
    hls = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  let seekingTo = 0, resume = true, loading = false;
  function loadFilm(quality, at, play, reason = '') {
    release();
    const run = generation;
    pending = new AbortController();
    const { signal } = pending;
    loading = true;
    seekingTo = at;
    resume = play;
    setQuality(quality);
    const url = mp4();
    direct.href = url + '#t=' + at;
    if (reason) {
      message.textContent = reason;
      notice = setTimeout(() => { message.textContent = ''; }, 4500);
    }
    // Show the title only over the opening fade, never on chapter jumps.
    if (play && at < 0.92) {
      const cover = new Image();
      cover.alt = '';
      cover.src = player.poster;
      Object.assign(cover.style, { position:'absolute', pointerEvents:'none', margin:'0', width:'100%', left:'0', bottom:'0', height:'auto', borderRadius:'0' });
      dialog.appendChild(cover);
      signal.addEventListener('abort', () => cover.remove(), {once:true});
      const update = () => {
        if (signal.aborted) return;
        const t = player.currentTime;
        if (t >= 0.92) return cover.remove();
        cover.style.opacity = Math.min(1, (0.92 - t) / 0.38);
        if (!player.paused && cover.isConnected) requestAnimationFrame(update);
      };
      player.addEventListener('playing', update, {signal});
      player.addEventListener('seeking', () => { if (player.currentTime >= .92) cover.remove(); }, {signal});
    }
    const current = () => generation === run && dialog.open;
    const fail = () => {
      dialog.querySelector('img')?.remove();
      if (!current()) return;
      const time = loading ? at : player.currentTime;
      const go = loading ? play : !player.paused;
      if (quality === '720') {
        message.textContent = '视频加载失败，请打开 MP4 重试。 / Try the MP4 link.';
        clearTimeout(notice);
        return;
      }
      const next = quality === '2160' ? '1080' : '720';
      loadFilm(next, time, go, '已切换至 ' + next + 'p · Playing at ' + next + 'p');
    };
    player.addEventListener('error', () => { if (player.error) fail(); }, { signal });
    player.addEventListener('loadedmetadata', () => {
      if (current() && at > 0) player.currentTime = at;
    }, { once: true, signal });
    player.addEventListener('loadeddata', () => {
      if (current()) loading = false;
    }, { once: true, signal });
    const start = () => {
      if (play && current()) player.play().catch(() => { /* Keep native controls available. */ });
    };
    if (quality === '720') {
      player.preload = 'auto';
      player.src = url;
      start();
      return;
    }
    const list = base + 'film-v3/' + (vertical ? 'tall-' : 'wide-') + quality + '/index.m3u8';
    if (nativeHls && (!window.MediaSource || /Apple/.test(navigator.vendor))) {
      player.preload = 'auto';
      player.src = list + '#t=' + at;
      start();
      return;
    }
    loadLibrary().then(Hls => {
      if (!current()) return;
      if (!Hls.isSupported()) {
        if (!nativeHls) return fail();
        player.preload = 'auto';
        player.src = list + '#t=' + at;
        start();
        return;
      }
      hls = new Hls({ startPosition: at, maxBufferLength: 12, maxMaxBufferLength: 18,
        backBufferLength: 12, maxBufferSize: 14 * 1024 * 1024, enableWorker: true });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) fail(); });
      hls.loadSource(list);
      hls.attachMedia(player);
      start();
    }).catch(fail);
  }
  before.hidden = false;
  before.addEventListener('change', () => setQuality(before.value));
  picker.addEventListener('change', () => {
    const at = loading ? seekingTo : player.currentTime;
    const play = loading ? resume : !player.paused;
    loadFilm(picker.value, at, play);
  });
  card.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
    link.addEventListener('click', e => {
      if (!plainClick(e)) return;
      e.preventDefault();
      vertical = portrait.matches;
      player.poster = base + (vertical ? 'title-1.webp' : 'title-0.webp');
      $('video track[srclang="en"]').track.mode = 'showing';
      dialog.classList.toggle('pg-portrait', vertical);
      dialog.showModal();
      sync();
      loadFilm(before.value, Number(link.hash.slice(3)) || 0, true);
    });
  });
  $('dialog button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { release(); sync(); });
})();
