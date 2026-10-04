import React, { useEffect, useRef } from 'react';

/**
 * CursorFollower — Hiệu ứng con trỏ chuột tối giản, tinh tế (Minimal & Sleek)
 * Chỉ một vòng aura thanh mảnh nhẹ nhàng đuổi theo chuột và điểm tâm mượt mà,
 * không hạt bụi màu mè, không gây chói mắt.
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

    // Tọa độ chuột thực tế & vòng đuổi theo
    const mouse = { x: -100, y: -100, active: false };
    const ring = { x: -100, y: -100, size: 24, targetSize: 24, hover: false, clicking: false };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;

      const target = e.target;
      if (target) {
        const isInteractive = target.closest(
          'a, button, input, select, textarea, [role="button"], .dark-card, .btn-dark-primary, .sidebar-nav-item, .clickable'
        );
        ring.hover = Boolean(isInteractive);
        ring.targetSize = isInteractive ? 36 : 24;
      }
    };

    const handleMouseDown = () => {
      ring.clicking = true;
      ring.targetSize = 18;
    };

    const handleMouseUp = () => {
      ring.clicking = false;
      ring.targetSize = ring.hover ? 36 : 24;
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
        // 1. Chấm tâm thanh mảnh (Dot)
        ctx.save();
        ctx.fillStyle = ring.hover ? 'rgba(56, 189, 248, 0.9)' : 'rgba(255, 255, 255, 0.75)';
        ctx.beginPath();
        ctx.arc(mouse.x, mouse.y, ring.clicking ? 1.5 : 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Vòng tròn mềm mại, nhẹ nhàng đuổi theo chuột (Smooth Follow Ring)
        const lerpFactor = 0.22;
        ring.x += (mouse.x - ring.x) * lerpFactor;
        ring.y += (mouse.y - ring.y) * lerpFactor;
        ring.size += (ring.targetSize - ring.size) * 0.2;

        ctx.save();
        ctx.strokeStyle = ring.hover ? 'rgba(56, 189, 248, 0.45)' : 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = 1;
        if (ring.hover) {
          ctx.fillStyle = 'rgba(56, 189, 248, 0.04)';
          ctx.beginPath();
          ctx.arc(ring.x, ring.y, ring.size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, ring.size / 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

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
        zIndex: 99999
      }}
      aria-hidden="true"
    />
  );
}
