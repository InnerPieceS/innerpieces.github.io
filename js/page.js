(() => {
  'use strict';
  // The teaser starts by itself and loops (autoplay, loop, muted in the HTML); the explainers start paused.
  const hero = document.getElementById('teaser-video');
  hero.play().catch(() => {});

  const overview = document.getElementById('overview-video');
  const chapters = [...document.querySelectorAll('[data-seek]')];
  let chapterRequest = 0;
  for (const button of chapters) button.addEventListener('click', () => {
    const request = ++chapterRequest;
    const seek = () => {
      if (request !== chapterRequest) return;
      overview.currentTime = Number(button.dataset.seek);
      overview.play().catch(() => { overview.focus(); });
    };
    if (overview.readyState >= 1) seek();
    else {
      overview.addEventListener('loadedmetadata', seek, { once: true });
      overview.load();
    }
  });
  overview.addEventListener('timeupdate', () => {
    const active = chapters.filter(b => Number(b.dataset.seek) <= overview.currentTime).at(-1);
    for (const button of chapters) {
      if (button === active) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    }
  });
  // Videos keep playing while you scroll. When the page loses focus (another window or tab), playing videos hold and
  // resume when you come back; a video you paused stays paused.
  const videos = [...document.querySelectorAll('video')];
  const held = new Set();
  const hold = () => { for (const v of videos) if (!v.paused) { held.add(v); v.pause(); } };
  const resume = () => {
    if (document.hidden) return;
    for (const v of held) v.play().catch(() => {});
    held.clear();
  };
  for (const v of videos) v.addEventListener('play', () => held.delete(v));
  window.addEventListener('blur', hold);
  window.addEventListener('focus', resume);
  document.addEventListener('visibilitychange', () => { if (document.hidden) hold(); else if (document.hasFocus()) resume(); });
})();
