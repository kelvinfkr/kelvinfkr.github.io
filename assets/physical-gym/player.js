(() => {
  'use strict';
  const card = document.getElementById('physical-gym');
  if (!card) return;
  const $ = selector => card.querySelector(selector);
  const dialog = $('dialog');
  const player = $('dialog video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = $('.pg-pause');
  const scene = $('.pg-open');
  const shots = Array.from(card.querySelectorAll('[data-shot]'));
  const plainClick = e => !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;
  const stage = $('.pg-stage');
  let view, index = 0, visible = false;
  let paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let remaining = 8000, started = 0, timer = 0;

  // One Gallery clip at a time. A local poster also works offline or on a slow connection.
  const running = () => visible && !paused && !document.hidden && !dialog.open;
  const next = () => select((index + 1) % shots.length);
  function scheduleNext(ms) {
    clearTimeout(timer);
    remaining = ms;
    started = performance.now();
    timer = setTimeout(next, ms);
  }

  async function loadPreview(node, id) {
    const folder = '/physical_gym_gallery/films/' + id + '/';
    try {
      const response = await fetch(folder + 'film.json');
      if (!response.ok || node !== view) return;
      const film = await response.json();
      const clip = film.files.video.find(v => !v.portrait && v.height === 720 && v.src.endsWith('.mp4'));
      if (!clip || node !== view) return;
      node.addEventListener('playing', () => {
        if (node !== view || !running()) return;
        node.classList.add('ready');
        // Advance on the last frame, with a timeout in case playback stalls.
        if (Number.isFinite(node.duration))
          scheduleNext((node.duration - node.currentTime) * 1000 + 2000);
      });
      node.addEventListener('ended', () => {
        if (node === view && running()) next();
      });
      node.addEventListener('error', () => node.classList.remove('ready'));
      node.preload = 'none';
      node.src = folder + clip.src;
      if (running()) await node.play();
    } catch {
      // The poster and timed scene switch also work without the Gallery server.
    }
  }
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
    if (!show || paused) {
      view?.pause();
      return;
    }
    scheduleNext(remaining);
    if (!view) {
      view = document.createElement('video');
      view.muted = true;
      view.playsInline = true;
      view.disablePictureInPicture = true;
      view.tabIndex = -1;
      view.setAttribute('aria-hidden', 'true');
      scene.querySelector('img').after(view);
      loadPreview(view, shots[index].dataset.shot);
    } else if (view.src && view.paused) {
      view.play().catch(() => {}); // Keep the poster if autoplay is blocked.
    }
  }
  function select(i) {
    clearTimeout(timer);
    timer = 0;
    remaining = 8000;
    if (view) {
      const previous = view;
      view = null;
      previous.pause();
      previous.removeAttribute('src');
      previous.load();
      previous.remove();
    }
    index = i;
    const shot = shots[i];
    scene.href = shot.href;
    $('.pg-open img').src = shot.dataset.poster;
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
  const folder = base + 'film-v5/';
  const direct = $('.pg-tools a');
  const language = $('#pg-language');
  const picker = $('#pg-resolution');
  const subtitles = $('video track');
  const message = $('.pg-message');
  let hls, library, pending, notice, currentLanguage;
  let englishCaptions = true;
  const mobilePortrait = matchMedia('(max-width: 800px) and (orientation: portrait)');
  const nativeHls = player.canPlayType('application/vnd.apple.mpegurl');
  const loadLibrary = () => library ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = base + 'hls-1.6.15.light.min.js';
    script.onload = () => window.Hls ? resolve(window.Hls) : reject();
    script.onerror = reject;
    document.head.append(script);
  });
  function release() {
    pending?.abort();
    pending = null;
    clearTimeout(notice);
    message.textContent = '';
    hls?.destroy();
    hls = null;
    player.pause();
    player.removeAttribute('src');
    player.load();
  }

  // Keep the requested timestamp even when another change arrives before metadata.
  let seekingTo = 0, resume = true, loading = false;
  const position = () => loading ? seekingTo : player.currentTime;
  const playing = () => loading ? resume : !player.paused;
  function loadFilm(at, play, useMP4 = false, reason = '') {
    if (currentLanguage === 'zh') englishCaptions = subtitles.track.mode === 'showing';
    release();
    pending = new AbortController();
    const { signal } = pending;
    const current = () => !signal.aborted && dialog.open;
    loading = true;
    seekingTo = at;
    resume = play;
    const lang = currentLanguage = language.value;
    const quality = picker.value;
    const vertical = mobilePortrait.matches;
    dialog.classList.toggle('pg-portrait', vertical);
    const stream = lang + (vertical ? '-v' : '');
    const mp4 = folder + stream + '-480.mp4';
    const list = folder + stream + '-' + quality + '/index.m3u8';
    direct.href = mp4 + '#t=' + at;
    player.lang = lang;
    player.poster = folder + (vertical ? 'cover-' + lang + '-vertical.jpg'
      : lang === 'en' ? 'cover-en.jpg' : 'cover.jpg');
    const captions = lang === 'zh' && englishCaptions;
    subtitles.default = captions;
    subtitles.track.mode = captions ? 'showing' : 'disabled';
    if (reason) {
      message.textContent = reason;
      notice = setTimeout(() => { message.textContent = ''; }, 4000);
    }
    function fail() {
      if (!current()) return;
      if (useMP4 || quality === '480') {
        clearTimeout(notice);
        message.textContent = '视频加载失败，请打开 MP4 重试。 / Try the MP4 link.';
        return;
      }
      const next = quality === '2160' ? '1080' : quality === '1080' ? '720' : '480';
      picker.value = next;
      loadFilm(position(), playing(), quality === '720',
        quality === '720' ? '' : '已切换至 ' + next + 'p · Playing at ' + next + 'p');
    }
    player.addEventListener('error', () => { if (player.error) fail(); }, { signal });
    player.addEventListener('loadedmetadata', () => {
      if (current() && at > 0) player.currentTime = at;
    }, { once: true, signal });
    player.addEventListener('loadeddata', () => {
      if (current()) loading = false;
    }, { once: true, signal });
    function start() {
      if (play && current()) player.play().catch(() => { /* Native play stays available. */ });
    }
    function native(url) {
      player.preload = 'auto';
      player.src = url + '#t=' + at;
      start();
    }
    function fallback() {
      if (!current()) return;
      if (nativeHls) return native(list);
      picker.value = '480';
      loadFilm(at, play, true, '已切换至 480p · Playing at 480p');
    }
    if (useMP4 || quality === '480') return native(mp4);
    if (nativeHls && (!window.MediaSource || /Apple/.test(navigator.vendor))) return native(list);
    loadLibrary().then(Hls => {
      if (!current()) return;
      if (!Hls.isSupported()) return fallback();
      hls = new Hls({ startPosition: at, maxBufferLength: 12, maxMaxBufferLength: 18,
        backBufferLength: 12, maxBufferSize: 14 * 1024 * 1024, enableWorker: true });
      hls.on(Hls.Events.ERROR, (_, data) => { if (data.fatal) fail(); });
      hls.loadSource(list);
      hls.attachMedia(player);
      start();
    }).catch(fallback);
  }
  mobilePortrait.addEventListener?.('change', () => {
    if (!dialog.open || document.fullscreenElement || player.webkitDisplayingFullscreen) return;
    loadFilm(position(), playing());
  });
  [picker, language].forEach(control => control.addEventListener('change', () => {
    loadFilm(position(), playing());
  }));
  direct.addEventListener('click', () => { direct.hash = 't=' + position(); });
  card.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
    link.addEventListener('click', e => {
      if (!plainClick(e)) return;
      e.preventDefault();
      dialog.showModal();
      sync();
      loadFilm(Number(link.hash.slice(3)) || 0, true);
    });
  });
  $('dialog button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { release(); sync(); });
})();
