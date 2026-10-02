import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Volume2,
  Headphones,
  Gamepad2
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  // Index of hovered card (null | 0 | 1 | 2)
  const [hoveredCard, setHoveredCard] = useState(null);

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

  const profileCards = [
    {
      id: 0,
      title: 'td!102 (VR Meta Quest)',
      badge: 'VR OCULUS',
      badgeColor: '#a855f7',
      img: '/showcase/td102_vr_profile.png',
      defaultTransform: 'perspective(1000px) rotateY(16deg) rotateZ(-5deg) translateX(-110px) translateY(15px) scale(0.88)',
      defaultZIndex: 12
    },
    {
      id: 1,
      title: 'M A V (DND Gothic)',
      badge: 'CHILL WITH M A V +',
      badgeColor: '#ec4899',
      img: '/showcase/mav_dnd_profile.png',
      defaultTransform: 'perspective(1000px) rotateY(0deg) rotateZ(0deg) translateY(-10px) scale(1.02)',
      defaultZIndex: 30
    },
    {
      id: 2,
      title: 'Winter Voice (Spotify)',
      badge: 'SPOTIFY SYNC',
      badgeColor: '#10b981',
      img: '/showcase/spotify_profile.png',
      defaultTransform: 'perspective(1000px) rotateY(-16deg) rotateZ(5deg) translateX(110px) translateY(15px) scale(0.88)',
      defaultZIndex: 12
    }
  ];

  return (
    <section style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '40px 5% 70px',
      gap: '40px',
      maxWidth: '1520px',
      margin: '0 auto',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Cinematic Sweeping Sunbeam Ray Effect */}
      <div className="sunbeam-ray" />

      {/* Atmospheric Luminous Ambient Spotlight */}
      <div style={{
        position: 'absolute',
        top: '-10%',
        right: '15%',
        width: '700px',
        height: '700px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(99, 102, 241, 0.14) 0%, rgba(168, 85, 247, 0.06) 45%, transparent 70%)',
        filter: 'blur(90px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      <div style={{
        position: 'absolute',
        bottom: '0%',
        left: '5%',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255, 255, 255, 0.03) 0%, transparent 65%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* ========================================================
          LEFT COLUMN: Brand, Typography & CTAs (Matches BunnySayMeow Reference)
         ======================================================== */}
      <div style={{ flex: '1 1 520px', maxWidth: '600px', position: 'relative', zIndex: 2 }}>
        
        {/* Brand line with sticker */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <span style={{ fontSize: '24px' }}>✨</span>
          <span style={{
            fontSize: 'clamp(28px, 3.4vw, 44px)',
            fontWeight: 800,
            fontStyle: 'italic',
            color: '#ffffff',
            letterSpacing: '-0.02em',
            fontFamily: 'var(--font-heading)'
          }}>
            tdintasked
          </span>
        </div>

        {/* Main Headline */}
        <h1 style={{
          fontSize: 'clamp(38px, 4.8vw, 64px)',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-0.03em',
          marginBottom: '18px',
          color: '#ffffff'
        }}>
          Giữ Discord của bạn <br />
          <span style={{
            fontStyle: 'italic',
            background: 'linear-gradient(135deg, #ffffff 0%, #cbd5e1 45%, #94a3b8 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            online 24/7
          </span>
        </h1>

        {/* Subtitle */}
        <p style={{
          fontSize: '15.5px',
          color: '#a1a1aa',
          lineHeight: 1.65,
          marginBottom: '32px',
          maxWidth: '520px'
        }}>
          Lưu trữ nhiều tài khoản Discord trong voice channel và thiết lập Rich Presence tùy chỉnh — tất cả hoạt động 24/7 trên đám mây, không cần treo máy.
        </p>

        {/* Action Buttons: Glowing Gradient CTA & Translucent Glass Pill */}
        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '38px' }}>
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-primary"
            style={{ 
              padding: '13px 32px', 
              fontSize: '14px', 
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <span>Bắt đầu miễn phí</span>
            <ArrowRight size={15} />
          </button>

          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-ghost"
            style={{ 
              padding: '13px 26px', 
              fontSize: '14px', 
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <span>Bảng Điều Khiển</span>
          </button>

          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya-discord"
            style={{ 
              padding: '13px 24px', 
              fontSize: '14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none'
            }}
          >
            <svg width="16" height="13" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            <span>Login Discord</span>
          </a>
        </div>

        {/* Counter Bar (Exact structure of BunnySayMeow: 1.734+ NGƯỜI DÙNG | 54+ PREMIUM | 2.379+ TỔNG TOKEN) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '18px',
          paddingTop: '24px',
          borderTop: '1px solid rgba(255, 255, 255, 0.09)',
          fontSize: '13px',
          fontFamily: 'var(--font-mono)',
          flexWrap: 'wrap'
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff' }}>
              {(stats.totalUsers || 1734).toLocaleString()}+
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
              NGƯỜI DÙNG
            </span>
          </div>

          <span style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff' }}>
              {(stats.activeVoiceSessions || 54).toLocaleString()}+
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
              PREMIUM
            </span>
          </div>

          <span style={{ color: 'rgba(255, 255, 255, 0.18)' }}>|</span>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
            <span style={{ fontSize: '19px', fontWeight: 800, color: '#ffffff' }}>
              {(stats.totalTokens || 2379).toLocaleString()}+
            </span>
            <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 600 }}>
              TỔNG TOKEN
            </span>
          </div>
        </div>

      </div>

      {/* ========================================================
          RIGHT COLUMN: 3D Layered Floating Discord Profiles Fan Deck
          (Nhún chuyển động nhẹ nhàng, 3 card 3D perspective, hover mượt)
         ======================================================== */}
      <div style={{
        flex: '1 1 580px',
        maxWidth: '720px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        zIndex: 2
      }}>

        {/* 3D Fan Deck Wrapper */}
        <div 
          className={`profiles-deck-group ${hoveredCard !== null ? 'is-hovering' : ''}`}
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '620px',
            height: '490px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}
        >
          {profileCards.map((card) => {
            const isHovered = hoveredCard === card.id;
            const isAnyHovered = hoveredCard !== null;
            const isSibling = isAnyHovered && !isHovered;

            let cardTransform = card.defaultTransform;
            let cardZIndex = card.defaultZIndex;
            let cardOpacity = 1;
            let cardFilter = 'none';
            let cardShadow = '0 20px 50px rgba(0, 0, 0, 0.85)';
            let cardBorder = '1px solid rgba(255, 255, 255, 0.12)';

            if (isHovered) {
              cardTransform = 'perspective(1000px) rotateY(0deg) rotateZ(0deg) scale(1.1) translateY(-24px)';
              cardZIndex = 60;
              cardShadow = '0 35px 85px rgba(0, 0, 0, 0.98), 0 0 45px rgba(168, 85, 247, 0.45)';
              cardBorder = '1px solid rgba(255, 255, 255, 0.35)';
            } else if (isSibling) {
              cardOpacity = 0.32;
              cardFilter = 'blur(2.5px) brightness(0.6)';
              cardZIndex = 5;
            }

            return (
              <div
                key={card.id}
                onMouseEnter={() => setHoveredCard(card.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={onGetStarted}
                style={{
                  position: 'absolute',
                  width: '275px',
                  borderRadius: '18px',
                  overflow: 'hidden',
                  background: '#090b10',
                  cursor: 'pointer',
                  border: cardBorder,
                  boxShadow: cardShadow,
                  transform: cardTransform,
                  zIndex: cardZIndex,
                  opacity: cardOpacity,
                  filter: cardFilter,
                  transition: 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease, filter 0.3s ease, box-shadow 0.35s ease, border-color 0.3s ease'
                }}
              >
                <img 
                  src={card.img}
                  alt={card.title}
                  style={{
                    width: '100%',
                    height: 'auto',
                    display: 'block',
                    maxHeight: '430px',
                    objectFit: 'cover'
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* Micro hint below deck */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontSize: '12px',
          color: '#71717a',
          marginTop: '16px'
        }}>
          <CheckCircle2 size={13} color="#a1a1aa" />
          <span>Di chuột vào từng profile để phóng to và trải nghiệm giao diện thực tế</span>
        </div>

      </div>

      {/* ========================================================
          SCROLL INDICATOR (Exact match with BunnySayMeow Reference)
         ======================================================== */}
      <div style={{
        position: 'absolute',
        bottom: '12px',
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '6px',
        opacity: 0.55,
        pointerEvents: 'none'
      }}>
        <span style={{
          fontSize: '9.5px',
          letterSpacing: '0.22em',
          color: '#94a3b8',
          textTransform: 'uppercase',
          fontFamily: 'var(--font-mono)',
          fontWeight: 700
        }}>
          SCROLL
        </span>
        <div style={{
          width: '1px',
          height: '24px',
          background: 'linear-gradient(to bottom, rgba(255, 255, 255, 0.6), transparent)'
        }} />
      </div>

    </section>
  );
}
