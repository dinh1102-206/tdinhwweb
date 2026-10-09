import React, { useEffect, useRef } from 'react';

/**
 * CyberCanvas.jsx — Space Starfield Background (Chính xác 100% nguyên mẫu)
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

    // Tọa độ chuột
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const handleMouseMove = (e) => {
      mouseX = (e.clientX - width / 2) * 0.001;
      mouseY = (e.clientY - height / 2) * 0.001;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Tạo các ngôi sao trôi trong không gian
    const stars = Array.from({ length: 400 }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * width,
      size: Math.random() * 1.5
    }));

    function animate() {
      ctx.fillStyle = 'rgba(2, 2, 5, 0.3)';
      ctx.fillRect(0, 0, width, height);

      targetX += (mouseX - targetX) * 0.05;
      targetY += (mouseY - targetY) * 0.05;

      // Vẽ các ngôi sao
      stars.forEach((star) => {
        star.z -= 0.6;
        if (star.z <= 0) star.z = width;

        const k = 250 / star.z;
        const px = star.x * k + width / 2 + targetX * 150;
        const py = star.y * k + height / 2 + targetY * 150;

        if (px >= 0 && px <= width && py >= 0 && py <= height) {
          const pSize = Math.max(0, (1 - star.z / width) * star.size * 2);
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px, py, pSize, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animId = requestAnimationFrame(animate);
    }

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      id="spaceCanvas"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        display: 'block',
        pointerEvents: 'none',
        zIndex: 0
      }} 
      aria-hidden="true" 
    />
  );
}
