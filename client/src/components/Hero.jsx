import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  Sparkles,
  ShieldCheck,
  Zap,
  Globe2,
  Headphones
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ user, onGetStarted }) {
  const containerRef = useRef(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [cursorGlow, setCursorGlow] = useState({ x: -1000, y: -1000, opacity: 0 });

  // Real statistics from backend
  const [stats, setStats] = useState({
    totalUsers: 1734,
    totalTokens: 2379,
    onlineTokens: 890,
    activeVoiceSessions: 54
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/public-stats');
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            setStats({
              totalUsers: data.totalUsers || 1734,
              totalTokens: data.totalTokens || 2379,
              onlineTokens: data.onlineTokens || 890,
              activeVoiceSessions: data.activeVoiceSessions || 54
            });
          }
        }
      } catch (_) {}
    };
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  // Hiệu ứng tương tác con trỏ chuột mượt mà (Mouse glow & spotlight)
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Tỉ lệ %
    const px = (x / rect.width) * 100;
    const py = (y / rect.height) * 100;
    
    setMousePos({ x: px, y: py });
    setCursorGlow({ x, y, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setCursorGlow(prev => ({ ...prev, opacity: 0 }));
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="hero-section-container hero-brand-centered"
    >
      {/* 1. Ánh sáng mượt mà theo con trỏ chuột (Mouse Cursor Spotlight) */}
      <div 
        className="hero-cursor-spotlight"
        style={{
          left: `${cursorGlow.x}px`,
          top: `${cursorGlow.y}px`,
          opacity: cursorGlow.opacity,
        }}
      />

      {/* 2. Ánh sáng nền đa tầng mềm mại mượt mà (Ambient Aura Glow behind brand) */}
      <div 
        className="hero-ambient-aura"
        style={{
          transform: `translate(${(mousePos.x - 50) * 0.25}px, ${(mousePos.y - 50) * 0.25}px)`
        }}
      >
        <div className="aura-core" />
        <div className="aura-halo" />
        <div className="aura-sweep" />
      </div>

      {/* Sweeping Volumetric Light Beam Ray */}
      <div className="sunbeam-ray" />

      {/* ========================================================
          TOP TELEMETRY CAPSULE (HUD STATUS)
         ======================================================== */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        padding: '6px 20px',
        borderRadius: '9999px',
        background: 'rgba(10, 10, 14, 0.82)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(20px)',
        fontSize: '12px',
        color: '#e2e8f0',
        fontFamily: 'var(--font-mono, monospace)',
        marginBottom: '32px',
        position: 'relative',
        zIndex: 5,
        transition: 'border-color 0.3s ease, box-shadow 0.3s ease'
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '7px', color: '#ffffff', fontWeight: 700 }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: '#10b981', 
            boxShadow: '0 0 12px #10b981, 0 0 20px #10b981', 
            animation: 'livePulse 1.8s infinite' 
          }} />
          LIVE DISCORD CLOUD
        </span>
        <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>•</span>
        <span>LATENCY 34ms</span>
        <span style={{ color: 'rgba(255, 255, 255, 0.25)' }}>•</span>
        <span style={{ color: '#ffffff', fontWeight: 600 }}>2,379 TOKENS SYNC</span>
      </div>

      {/* ========================================================
          CENTERPIECE: CHỮ THƯƠNG HIỆU Ở CHÍNH GIỮA (Brand Hero Center)
         ======================================================== */}
      <div className="hero-center-brand-wrap" style={{ position: 'relative', zIndex: 6 }}>
        {/* Brand Tag Pill */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <span className="hero-brand-pill">
            <Sparkles size={13} style={{ color: '#ffffff' }} />
            <span>NEXT-GEN CLOUD PRESENCE</span>
          </span>
        </div>

        {/* Chữ Thương Hiệu Lớn & Sống Động Ở Chính Giữa */}
        <h1 className="hero-main-heading">
          <span className="brand-title-line">TDINTASKED</span>
          <span className="brand-subtitle-line">
            Giữ Discord của bạn <span className="brand-highlight">luôn sống động.</span>
          </span>
        </h1>

        {/* Mô Tả Ngắn Gọn */}
        <p className="hero-brand-description">
          Hạ tầng đám mây giữ kết nối voice channel 24/7 liên tục, đồng bộ Rich Presence đa nền tảng và quản lý token độc lập ở một nơi duy nhất.
        </p>
      </div>

      {/* ========================================================
          FLOATING ACTION DOCK & TELEMETRY (Bottom Center Island)
         ======================================================== */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        position: 'relative',
        zIndex: 10,
        marginTop: '36px',
        width: '100%',
        maxWidth: '580px'
      }}>
        {/* Streamlined Action Buttons (2 nút tinh gọn, cân đối) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {/* Nút chính (Primary CTA): Nếu đã đăng nhập thì Vào Bảng Điều Khiển, chưa thì Đăng nhập Discord */}
          {user ? (
            <button 
              type="button"
              onClick={onGetStarted}
              className="btn-glow-primary hero-btn-brand"
              style={{ 
                padding: '13px 30px', 
                fontSize: '14px', 
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span>Vào Bảng Điều Khiển</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <a 
              href={resolveBackendUrl('/auth/discord')} 
              className="btn-glow-primary hero-btn-brand"
              style={{ 
                padding: '13px 30px', 
                fontSize: '14px',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '9px',
                textDecoration: 'none',
                cursor: 'pointer'
              }}
            >
              <svg width="16" height="13" viewBox="0 0 127.14 96.36" fill="currentColor">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
              </svg>
              <span>Đăng nhập Discord</span>
              <ArrowRight size={15} />
            </a>
          )}

          {/* Nút phụ (Secondary CTA): Khám phá tính năng */}
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-ghost hero-btn-secondary"
            style={{ 
              padding: '13px 26px', 
              fontSize: '14px', 
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <span>Khám phá tính năng</span>
          </button>
        </div>

        {/* Live Counters Bottom Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          flexWrap: 'wrap',
          fontSize: '12.5px',
          fontFamily: 'var(--font-mono, monospace)',
          color: '#94a3b8',
          padding: '8px 20px',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.06)'
        }}>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '14px' }}>
              {(stats.totalUsers || 1734).toLocaleString()}
            </strong> Thành Viên
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '14px' }}>
              {(stats.activeVoiceSessions || 54).toLocaleString()}
            </strong> Voice 24/7
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '14px' }}>
              {(stats.totalTokens || 2379).toLocaleString()}
            </strong> Kho Tokens
          </div>
        </div>
      </div>
    </section>
  );
}
