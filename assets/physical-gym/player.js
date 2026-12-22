(() => {
  'use strict';
  const card = document.getElementById('physical-gym');
  const $ = selector => card.querySelector(selector);
  const dialog = $('dialog');
  const player = $('dialog video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pause = $('.pg-pause');
  const stageBox = $('.pg-stage');
  const canvas = $('canvas');
  const poster = $('.pg-stage img');
  const metrics = $('.pg-metrics');
  const open = $('.pg-open');
  const buttons = Array.from(card.querySelectorAll('[data-shot]'));
  const base = '/physical_gym/';
  const scenes = [
    ['Tokamak', 'tokamak.html?a=vs_open&b=pid_wobble', '仿真回放'],
    ['Drone racing', 'quadrotor_race.html', '飞手实测轨迹'],
    ['Rocket landing', 'rocket_landing.html?a=early_burn&b=late_burn', '仿真回放'],
    ['Fast charging', 'battery_fastcharge.html', '仿真回放'],
    ['Blast furnace', 'blast_furnace.html', '仿真回放']
  ];
  let stage, shot, lensShift, engine;
  let index = 0, revision = 0, frame = 0, elapsed = 0, previous = 0, readAt = 0;
  let visible = false, paused = reduced.matches || Boolean(navigator.connection?.saveData);
  let loading = false, failed = false;

  // Use only the published replay modules, with stills when WebGL is unavailable.
  async function init() {
    const [{ Stage }, kit] = await Promise.all([
      import('/physical_gym/js/cover/stage.js'),
      import('/physical_gym/js/cover/kit.js')
    ]);
    lensShift = kit.lensShift;
    stage = new Stage(canvas, 2);
  }
  function resize() {
    if (!shot) return;
    const w = stageBox.clientWidth, h = stageBox.clientHeight;
    if (!w || !h) return;
    stage.setSize(w, h);
    const film = shot.film;
    lensShift(film.camera, w, h, 0.5, 0.43);
    film.look.cx = 0.5;
    film.look.cy = 0.57;
    film.scene.traverse(obj => {
      const u = obj.material?.uniforms;
      if (u?.uRes) u.uRes.value.set(w / 2, h / 2);
      if (u?.uPxScale) u.uPxScale.value = h * stage.dpr;
    });
    draw();
  }
  function draw() {
    const { film } = shot;
    film.update(elapsed);
    film.look.left = 0;
    film.camera.updateProjectionMatrix();
    film.camera.updateMatrixWorld();
    stage.render(film.scene, film.camera, film.look, elapsed);
    stageBox.classList.add('playing');
    if (elapsed < readAt) return;
    readAt = elapsed + 0.1;
    const list = film.readouts(elapsed);
    if (!metrics.childElementCount) {
      for (const row of list) {
        const span = document.createElement('span');
        span.append(row.k + ' ', document.createElement('b'), ' ' + row.u);
        metrics.append(span);
      }
    }
    list.forEach((row, i) => { metrics.children[i].querySelector('b').textContent = row.v; });
  }
  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function still() {
    stop();
    failed = true;
    pause.hidden = true;
    stageBox.classList.remove('playing');
    metrics.replaceChildren();
    shot?.film.dispose();
    shot = null;
  }
  function tick(now) {
    frame = 0;
    if (!shot || !active()) return;
    if (previous && now - previous < 32) {
      frame = requestAnimationFrame(tick);
      return;
    }
    elapsed += previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (elapsed >= shot.duration) {
      select((index + 1) % buttons.length);
      return;
    }
    try { draw(); } catch { still(); return; }
    frame = requestAnimationFrame(tick);
  }
  async function load() {
    const request = revision;
    loading = true;
    try {
      engine ||= init();
      await engine;
      if (request !== revision) return;
      const id = buttons[index].dataset.shot;
      const { default: def } = await import(base + 'js/cover/shot_' + id + '.js');
      const run = await def.load();
      if (request !== revision) return;
      const film = def.create(run, { renderer: stage.renderer, portrait: false, tier: stage.q });
      shot = { film, duration: def.dur };
      elapsed = readAt = 0;
      resize();
    } catch {
      if (request === revision) still();
    } finally {
      if (request === revision) { loading = false; sync(); }
    }
  }
  function active() {
    return visible && !paused && !document.hidden && !dialog.open && !failed;
  }
  function sync() {
    pause.hidden = failed;
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? '播放回放 · Play' : '暂停回放 · Pause');
    if (!active()) return stop();
    if (!shot && !loading) load();
    else if (shot && !frame) frame = requestAnimationFrame(tick);
  }
  function select(i) {
    stop();
    revision++;
    shot?.film.dispose();
    shot = null;
    loading = failed = false;
    index = i;
    const [title, path, source] = scenes[i];
    const btn = buttons[i];
    stageBox.classList.remove('playing');
    poster.src = base + 'img/cover/' + btn.dataset.shot + '.webp';
    metrics.replaceChildren();
    open.href = base + path;
    open.textContent = btn.textContent + ' · ' + title + ' ↗';
    $('.pg-source').textContent = source;
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    sync();
  }
  buttons.forEach((btn, i) => btn.addEventListener('click', () => select(i)));
  pause.addEventListener('click', () => { paused = !paused; sync(); });
  reduced.addEventListener?.('change', () => { paused = reduced.matches; sync(); });
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', still);
  new ResizeObserver(resize).observe(stageBox);
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.15;
    sync();
  }, { threshold: [0, 0.15] }).observe(stageBox);

  // Direct links still work without JavaScript. Suspend the GPU during playback.
  if (!dialog.showModal) return;
  card.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      dialog.showModal();
      sync();
      if (!player.hasAttribute('src')) player.src = $('.pg-film').href;
      player.currentTime = Number(link.hash.slice(3)) || 0;
      player.play().catch(() => {});
    });
  });
  $('dialog button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { player.pause(); sync(); });
})();
