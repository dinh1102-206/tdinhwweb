// snow.js — hieu ung tuyet roi nhe nhang tren canvas, tu resize theo cua so.
(function () {
  const canvas = document.getElementById('snow-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width, height, flakes;

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  function makeFlakes(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.6 + 0.6,
        speed: Math.random() * 0.6 + 0.25,
        drift: Math.random() * 0.6 - 0.3,
        opacity: Math.random() * 0.6 + 0.3
      });
    }
    return arr;
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const f of flakes) {
      ctx.globalAlpha = f.opacity;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();

      f.y += f.speed;
      f.x += f.drift;

      if (f.y > height + 5) {
        f.y = -5;
        f.x = Math.random() * width;
      }
      if (f.x > width + 5) f.x = -5;
      if (f.x < -5) f.x = width + 5;
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    resize();
    flakes = makeFlakes(Math.min(140, Math.floor((width * height) / 9000)));
  });

  resize();
  flakes = makeFlakes(Math.min(140, Math.floor((width * height) / 9000)));
  draw();
})();
