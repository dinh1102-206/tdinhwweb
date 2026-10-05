import React, { useEffect, useRef } from 'react';

/**
 * CursorFollower — Hiệu ứng bụi sao tinh thể bạc tối giản (Winter Stardust Trail)
 * - Tuyệt đối KHÔNG có vòng tròn hay khung viền bao quanh con trỏ chuột.
 * - Chỉ tạo vệt hạt sáng li ti màu trắng tuyết / bạc tan dần phía sau chuyển động của chuột.
 * - Không màu mè, không gây rối mắt, tự biến mất khi chuột đứng yên.
 * - Tối ưu 100% Canvas 2D, tắt tự động trên màn hình cảm ứng.
 */
export default function CursorFollower() {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Không kích hoạt trên thiết bị cảm ứng
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize, { passive: true });

    const particles = [];
    const maxParticles = 38;
    let lastX = -100;
    let lastY = -100;
    let lastSpawn = 0;

    const spawnParticles = (x, y, count = 1, isClick = false) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) {
          particles.shift();
        }

        const angle = isClick ? Math.random() * Math.PI * 2 : Math.atan2(y - lastY, x - lastX) + (Math.random() - 0.5) * 1.2;
        const speed = isClick ? Math.random() * 2.5 + 0.8 : Math.random() * 0.9 + 0.2;

        particles.push({
          x: x + (Math.random() - 0.5) * 4,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(angle) * speed * (isClick ? 1 : -0.4) + (Math.random() - 0.5) * 0.4,
          vy: Math.sin(angle) * speed * (isClick ? 1 : -0.4) + (Math.random() - 0.5) * 0.4 - 0.2,
          size: isClick ? Math.random() * 2.2 + 1.2 : Math.random() * 2.0 + 1.0,
          life: 1.0,
          decay: isClick ? Math.random() * 0.04 + 0.03 : Math.random() * 0.035 + 0.025,
          shimmer: Math.random() > 0.4
        });
      }
    };

    const handleMouseMove = (e) => {
      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);

      // Chỉ tạo hạt khi chuột di chuyển một khoảng nhất định và cách nhau ít nhất 18ms
      if (dist > 4 && now - lastSpawn > 18) {
        spawnParticles(e.clientX, e.clientY, dist > 25 ? 2 : 1, false);
        lastSpawn = now;
      }

      lastX = e.clientX;
      lastY = e.clientY;
    };

    const handleClick = (e) => {
      spawnParticles(e.clientX, e.clientY, 8, true);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('click', handleClick, { passive: true });

    let animationFrameId;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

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

          // Độ mờ hạt đơn sắc trắng/bạc tinh khôi, hoàn toàn không màu mè
          const alpha = Math.max(0, p.life * (p.shimmer ? 0.75 : 0.5));
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
          ctx.shadowBlur = 4;

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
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
        zIndex: 99999
      }}
      aria-hidden="true"
    />
  );
}
