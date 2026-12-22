(() => {
  'use strict';
  const card = document.getElementById('physical-gym');
  const film = card.querySelector('.pg-film');
  const preview = film.querySelector('video');
  const dialog = card.querySelector('dialog');
  const player = dialog.querySelector('video');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  // Play a single silent preview on entry. The full movie loads on demand.
  function tease() {
    if (document.hidden || dialog.open || reduced.matches || navigator.connection?.saveData) return;
    preview.muted = true;
    preview.play().catch(() => {});
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < 0.45) return;
      observer.disconnect();
      tease();
    }, { threshold: 0.45 });
    observer.observe(film);
  }
  film.addEventListener('mouseenter', tease);
  reduced.addEventListener?.('change', () => { if (reduced.matches) preview.pause(); });

  // Direct MP4 links also work without JavaScript or dialog support.
  if (!dialog.showModal) return;
  card.querySelectorAll('a[aria-haspopup="dialog"]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.button !== 0 || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      preview.pause();
      dialog.showModal();
      if (!player.hasAttribute('src')) player.src = film.href;
      player.currentTime = Number(link.hash.slice(3)) || 0;
      player.play().catch(() => {}); // Native controls remain available.
    });
  });
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => player.pause());
})();
