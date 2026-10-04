import React, { useEffect, useRef } from 'react';

/**
 * CursorFollower — Hiệu ứng ánh sáng & hạt sao (Stardust Trail) mượt mà lướt theo con trỏ chuột
 * Tối ưu hóa 100% hiệu năng với Canvas 2D + RAF, tự động tắt trên màn hình cảm ứng.
 */
export default function CursorFollower() {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Không kích hoạt trên thiết bị cảm ứng (Mobile / Tablet không có chuột)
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

    // Tọa độ chuột thực tế & tọa độ làm mượt (lerp)
    const mouse = { x: -100, y: -100, active: false };
    const ring = { x: -100, y: -100, size: 28, targetSize: 28, hover: false, clicking: false };

    // Bể hạt phát sáng (Particle Pool)
    const particles = [];
    const maxParticles = 45;
    const colors = [
      'rgba(0, 242, 254, ',   // Neon Cyan
      'rgba(56, 189, 248, ',  // Sky Blue
      'rgba(168, 85, 247, ',  // Electric Violet
      'rgba(255, 255, 255, '   // Pure Specular White
    ];

    let lastSpawn = 0;

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      // Tạo hạt bụi sao phát sáng khi di chuột
      const now = performance.now();
      if (now - lastSpawn > 18) {
        lastSpawn = now;
        if (particles.length < maxParticles) {
          particles.push({
            x: mouse.x + (Math.random() - 0.5) * 6,
            y: mouse.y + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.5) * 1.4,
            vy: (Math.random() - 0.5) * 1.4 - 0.3,
            size: Math.random() * 2.8 + 1.2,
            life: 1.0,
            decay: Math.random() * 0.025 + 0.02,
            colorBase: colors[Math.floor(Math.random() * colors.length)]
          });
        }
      }

      // Kiểm tra xem chuột có đang hover vào phần tử tương tác không
      const target = e.target;
      if (target) {
        const isInteractive = target.closest(
          'a, button, input, select, textarea, [role="button"], .dark-card, .btn-dark-primary, .sidebar-nav-item, .clickable'
        );
        ring.hover = Boolean(isInteractive);
        ring.targetSize = isInteractive ? 46 : 28;
      }
    };

    const handleMouseDown = () => {
      ring.clicking = true;
      ring.targetSize = 20;
    };

    const handleMouseUp = () => {
      ring.clicking = false;
      ring.targetSize = ring.hover ? 46 : 28;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mousedown', handleMouseDown, { passive: true });
    window.addEventListener('mouseup', handleMouseUp, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave, { passive: true });

    let animationFrameId;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (mouse.active) {
        // 1. Hiệu ứng vầng sáng Ambient Spotlight chiếu rọi nền phía sau con trỏ
        const spotGrad = ctx.createRadialGradient(
          mouse.x,
          mouse.y,
          0,
          mouse.x,
          mouse.y,
          ring.hover ? 220 : 160
        );
        spotGrad.addColorStop(0, 'rgba(0, 242, 254, 0.08)');
        spotGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.035)');
        spotGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = spotGrad;
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, ring.hover ? 220 : 160, 0, Math.PI * 2);
        ctx.fill();

        // 2. Chấm tâm định vị chuột (Center Core Dot)
        ctx.save();
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3. Vòng Aura mềm lướt đuổi theo chuột (Smooth Trailing Ring with Lerp)
        const lerpFactor = 0.22;
        ring.x += (mouse.x - ring.x) * lerpFactor;
        ring.y += (mouse.y - ring.y) * lerpFactor;
        ring.size += (ring.targetSize - ring.size) * 0.25;

        ctx.save();
        ctx.shadowColor = ring.hover ? '#00f2fe' : 'rgba(0, 242, 254, 0.4)';
        ctx.shadowBlur = ring.hover ? 14 : 6;
        ctx.strokeStyle = ring.hover
          ? 'rgba(0, 242, 254, 0.85)'
          : 'rgba(0, 242, 254, 0.45)';
        ctx.lineWidth = ring.hover ? 1.8 : 1.2;

        if (ring.hover) {
          ctx.fillStyle = 'rgba(0, 242, 254, 0.06)';
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.size / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 4. Vẽ các hạt bụi sao phát sáng (Stardust Particle Trail)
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

        const alpha = Math.max(0, p.life * 0.7);
        ctx.shadowColor = '#00f2fe';
        ctx.shadowBlur = 6;
        ctx.fillStyle = `${p.colorBase}${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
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
