import React, { useEffect, useRef } from 'react';

/**
 * CursorFollower — Hiệu ứng vệt sao & hào quang tinh thể tối giản (Crystal Stardust & Glow Trail)
 * - Hoàn toàn KHÔNG CÓ vòng tròn hay khung viền bao quanh (No ring follower).
 * - Vầng sáng spotlight mềm mại rọi theo trỏ chuột (Soft Ambient Spotlight).
 * - Chấm tâm thanh thoát phát sáng trực tiếp ở đầu ngón trỏ chuột (Center Glow Dot).
 * - Vệt hạt bụi sao tuyết trắng bạc trôi lơ lửng và tan dần rõ nét (Stardust Trail).
 * - Vụ nổ tinh thể sao khi nhấp chuột (Click Sparkle Burst).
 * - Tương thích 100% mọi màn hình, hỗ trợ High-DPI (Retina / 4K / 125%-150% scaling).
 */
export default function CursorFollower() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = window.devicePixelRatio || 1;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    const mouse = { x: -200, y: -200, active: false, hover: false };
    const particles = [];
    const maxParticles = 55;
    let lastX = -200;
    let lastY = -200;
    let lastSpawn = 0;

    const colors = [
      'rgba(255, 255, 255, ',     // Pure Crystal White
      'rgba(241, 245, 249, ',     // Slate Light Silver
      'rgba(226, 232, 240, ',     // Titanium Silver
      'rgba(203, 213, 225, '      // Frost Whisper
    ];

    const addParticles = (x, y, count = 1, isClick = false) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) {
          particles.shift();
        }

        const angle = isClick 
          ? Math.random() * Math.PI * 2 
          : Math.atan2(y - lastY, x - lastX) + (Math.random() - 0.5) * 1.5;
        const speed = isClick 
          ? Math.random() * 3.2 + 1.2 
          : Math.random() * 1.2 + 0.3;

        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed * (isClick ? 1 : -0.6) + (Math.random() - 0.5) * 0.6,
          vy: Math.sin(angle) * speed * (isClick ? 1 : -0.6) + (Math.random() - 0.5) * 0.6 - 0.2,
          size: isClick ? Math.random() * 3.2 + 1.8 : Math.random() * 2.8 + 1.4,
          life: 1.0,
          decay: isClick ? Math.random() * 0.035 + 0.025 : Math.random() * 0.025 + 0.018,
          colorBase: colors[Math.floor(Math.random() * colors.length)]
        });
      }
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const target = e.target;
      if (target) {
        const isInteractive = target.closest(
          'a, button, input, select, textarea, [role="button"], .dark-card, .btn-dark-primary, .sidebar-nav-item, .clickable'
        );
        mouse.hover = Boolean(isInteractive);
      }

      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);

      if (dist > 3 && now - lastSpawn > 14) {
        addParticles(e.clientX, e.clientY, dist > 20 ? 2 : 1, false);
        lastSpawn = now;
      }

      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleClick = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
      addParticles(e.clientX, e.clientY, 10, true);
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleClick, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    let animationFrameId;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (mouse.active) {
        // 1. Vầng sáng rọi nền mềm mại (Soft Ambient Spotlight - Không chói, không viền)
        const radius = mouse.hover ? 160 : 120;
        const spotGrad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          radius
        );
        spotGrad.addColorStop(0, mouse.hover ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.08)');
        spotGrad.addColorStop(0.4, 'rgba(203, 213, 225, 0.03)');
        spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = spotGrad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // 2. Điểm tâm định vị thanh mảnh (Center Glowing Core Dot - Tự nhiên, không có vòng bao)
        ctx.save();
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = mouse.hover ? 12 : 8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, mouse.hover ? 3 : 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Vệt bụi sao lướt sau con trỏ (Stardust Trail - Trắng tinh thể băng tuyết)
      if (particles.length > 0) {
        ctx.save();
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= p.decay;

          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }

          const alpha = Math.max(0, p.life * 0.85);
          ctx.shadowColor = 'rgba(255, 255, 255, 0.7)';
          ctx.shadowBlur = 6;
          ctx.fillStyle = `${p.colorBase}${alpha})`;

          ctx.beginPath();
          ctx.arc(p.x, p.y, Math.max(0.6, p.size * p.life), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleClick);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 99999,
        mixBlendMode: 'screen'
      }}
      aria-hidden="true"
    />
  );
}
