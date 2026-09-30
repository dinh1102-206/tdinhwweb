/* Cursor: soft trail + glow ring */
(function () {
  if (window.matchMedia('(hover: none)').matches) return;

  const dot = document.createElement('div');
  const ring = document.createElement('div');
  const trail = document.createElement('div');
  dot.className = 'cursor-dot';
  ring.className = 'cursor-ring';
  trail.className = 'cursor-trail';
  document.body.appendChild(trail);
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  let mx = -100, my = -100;
  let rx = -100, ry = -100;
  let tx = -100, ty = -100;
  let hover = false;

  window.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  }, { passive: true });

  window.addEventListener('mousedown', () => document.body.classList.add('cursor-click'));
  window.addEventListener('mouseup', () => document.body.classList.remove('cursor-click'));

  document.addEventListener('mouseover', (e) => {
    const t = e.target.closest('a, button, [data-cursor-hover], input, select, textarea, .nav-link, .sess-actions button');
    hover = !!t;
    document.body.classList.toggle('cursor-hover', hover);
  });

  function frame() {
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;
    tx += (mx - tx) * 0.08;
    ty += (my - ty) * 0.08;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
    trail.style.transform = `translate3d(${tx}px,${ty}px,0)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
