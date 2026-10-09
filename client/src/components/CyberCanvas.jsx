import React, { useEffect, useRef } from 'react';

/**
 * CyberCanvas.jsx — Space Warp Starfield & Cyber Particle Network Background
 * Kết hợp Warp 3D Starfield trôi dạt theo không gian chiều sâu (Z-axis) và hiệu ứng parallax phản ứng theo chuột,
 * tạo cảm giác du hành vũ trụ không gian sâu cực kỳ mượt mà (60FPS GPU tối ưu).
 */
export default function CyberCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    // Mouse coordinates & smooth lerp parallax target
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX - width / 2) * 0.001;
      mouseY = (e.clientY - height / 2) * 0.001;
    };

    const handleMouseLeave = () => {
      mouseX = 0;
      mouseY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    // 1. Khởi tạo Space Starfield (400 ngôi sao 3D có chiều sâu z)
    const starCount = 380;
    const stars = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * width,
      size: Math.random() * 1.5 + 0.5,
      // Đa sắc độ: trắng tinh tú, xanh cyan, tím neon điểm xuyết
      hue: Math.random() > 0.8 ? (Math.random() > 0.5 ? 'rgba(56, 189, 248, ' : 'rgba(168, 85, 247, ') : 'rgba(255, 255, 255, '
    }));

    // 2. Chùm hạt constellation liên kết neon nhẹ điểm xuyết
    const constellationCount = 20;
    const constellationPoints = Array.from({ length: constellationCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: Math.random() * 1.6 + 0.8
    }));

    const render = () => {
      // Clear canvas với nền trong suốt để hoà quyện cùng ánh sáng nền của web
      ctx.clearRect(0, 0, width, height);

      // Lerp mouse target cho chuyển động mượt mà
      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      // --- VẼ CÁC NGÔI SAO SPACE STARFIELD (WARP EFFECT) ---
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.z -= 0.65;
        if (star.z <= 0) {
          star.z = width;
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
        }

        const k = 250 / star.z;
        const px = star.x * k + width / 2 + targetX * 160;
        const py = star.y * k + height / 2 + targetY * 160;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const depthRatio = 1 - star.z / width;
          const pSize = Math.max(0.4, depthRatio * star.size * 2);
          const alpha = Math.min(1, Math.max(0.15, depthRatio * 0.95));

          ctx.fillStyle = `${star.hue}${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, pSize, 0, Math.PI * 2);
          ctx.fill();

          // Ngôi sao gần thì có vầng sáng phát quang
          if (pSize > 2.2) {
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(56, 189, 248, 0.6)';
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      // --- VẼ CÁC CHÙM DÂY LIÊN KẾT CHÒM SAO ĐIỂM XUYẾT ---
      for (let i = 0; i < constellationPoints.length; i++) {
        const cp = constellationPoints[i];
        cp.x += cp.vx;
        cp.y += cp.vy;
        if (cp.x < 0) cp.x = width;
        else if (cp.x > width) cp.x = 0;
        if (cp.y < 0) cp.y = height;
        else if (cp.y > height) cp.y = 0;

        for (let j = i + 1; j < constellationPoints.length; j++) {
          const cp2 = constellationPoints[j];
          const dist = Math.hypot(cp.x - cp2.x, cp.y - cp2.y);
          if (dist < 130) {
            const lineAlpha = (1 - dist / 130) * 0.12;
            ctx.beginPath();
            ctx.moveTo(cp.x, cp.y);
            ctx.lineTo(cp2.x, cp2.y);
            ctx.strokeStyle = `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 1,
        opacity: 0.95
      }} 
      aria-hidden="true" 
    />
  );
}
