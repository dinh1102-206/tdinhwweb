import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Gamepad2, 
  Headphones, 
  Play, 
  Pause, 
  Volume2, 
  Clock, 
  CheckCircle, 
  Flame,
  ArrowRight,
  ExternalLink
} from 'lucide-react';

export default function RpcShowcaseSection({ onGetStarted }) {
  // Live elapsed timer for cute cat game
  const [catTimer, setCatTimer] = useState(6145); // in seconds (~1h 42m)
  const [isPlayingSpotify, setIsPlayingSpotify] = useState(true);
  const [spotifyProgress, setSpotifyProgress] = useState(138); // 2:18
  const spotifyDuration = 225; // 3:45

  useEffect(() => {
    const timer = setInterval(() => {
      setCatTimer(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!isPlayingSpotify) return;
    const progressTimer = setInterval(() => {
      setSpotifyProgress(prev => {
        if (prev >= spotifyDuration) return 0;
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(progressTimer);
  }, [isPlayingSpotify]);

  const formatSeconds = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatHours = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <section id="showcase" className="fade-in-section is-visible" style={{
      maxWidth: '1440px',
      margin: '40px auto 70px',
      padding: '0 5%',
      position: 'relative'
    }}>
      {/* Ambient Section Glow */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '92%',
        maxWidth: '1100px',
        height: '420px',
        background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.05) 0%, rgba(203, 213, 225, 0.02) 45%, transparent 75%)',
        filter: 'blur(75px)',
        pointerEvents: 'none',
        zIndex: 0
      }} aria-hidden="true" />

      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '46px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 12px',
          borderRadius: '6px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#e2e8f0',
          fontSize: '11.5px',
          fontFamily: 'var(--font-mono)',
          fontWeight: 600,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '14px'
        }}>
          <Sparkles size={13} color="#ffffff" />
          <span>Make Your Profile Better</span>
        </div>

        <h2 style={{
          fontSize: 'clamp(28px, 3.5vw, 44px)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#f4f4f5',
          marginBottom: '12px'
        }}>
          Tùy biến diện mạo Discord không giới hạn
        </h2>

        <p style={{
          fontSize: '15px',
          color: '#a1a1aa',
          maxWidth: '640px',
          margin: '0 auto',
          lineHeight: 1.6
        }}>
          Biến tài khoản Discord của bạn thành tâm điểm với Rich Presence giả lập độc quyền: Chơi game ảo, nghe nhạc Spotify đồng bộ, và hiển thị trạng thái động 24/7.
        </p>
      </div>

      {/* Two Showcase Cards Side-by-Side */}
      <div className="rpc-showcase-grid" style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
        gap: '24px',
        alignItems: 'stretch'
      }}>

        {/* ========================================================
            CARD 1: PLAYING WITH CUTE CAT
           ======================================================== */}
        <div 
          onClick={onGetStarted}
          className="glass-panel"
          style={{
            padding: '24px',
            borderRadius: '16px',
            background: 'rgba(14, 18, 27, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            backdropFilter: 'blur(16px)',
            cursor: 'pointer',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Card Top Label */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Gamepad2 size={16} />
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                  HOẠT ĐỘNG CHƠI GAME
                </span>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>
                  Cute Cat Sim
                </div>
              </div>
            </div>

            <span style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'rgba(34, 197, 94, 0.15)',
              color: '#4ade80',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
              PLAYING
            </span>
          </div>

          {/* Discord Activity Mockup Inside */}
          <div style={{
            background: 'rgba(10, 13, 20, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '16px',
            display: 'flex',
            gap: '16px',
            alignItems: 'center',
            marginBottom: '18px'
          }}>
            {/* Game / Pet Art with Badge */}
            <div style={{ position: 'relative', width: '84px', height: '84px', flexShrink: 0 }}>
              <div 
                style={{
                  width: '84px',
                  height: '84px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(244, 63, 94, 0.2) 0%, rgba(139, 92, 246, 0.2) 100%)',
                  border: '1px solid rgba(244, 63, 94, 0.35)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 8px 24px rgba(244, 63, 94, 0.15)'
                }}
              >
                <Gamepad2 size={38} color="#f43f5e" />
              </div>
              {/* Small activity badge */}
              <div style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: '#090c15',
                border: '2px solid #090c15',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <span style={{ fontSize: '13px' }}>🎮</span>
              </div>
            </div>

            {/* Activity Details */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                playing with cute cat
              </div>
              <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                Chơi đùa cùng bé mèo tai cụp
              </div>
              <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                Chế độ: Động Tác Đáng Yêu
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontSize: '11.5px',
                color: '#38bdf8',
                marginTop: '6px',
                fontFamily: 'var(--font-mono)'
              }}>
                <Clock size={12} />
                <span>{formatHours(catTimer)} đã trôi qua</span>
              </div>
            </div>
          </div>

          {/* Interactive Button CTA */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#71717a' }}>
              Tự động đổi ảnh mỗi 5s hoặc cố định
            </span>
            <span style={{
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#38bdf8',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Cài mẫu này <ArrowRight size={13} />
            </span>
          </div>
        </div>


        {/* ========================================================
            CARD 2: SPOTIFY - NÊN CHỜ HAY NÊN QUÊN (HÀ NHI)
           ======================================================== */}
        <div 
          onClick={onGetStarted}
          className="glass-panel"
          style={{
            padding: '24px',
            borderRadius: '16px',
            background: 'rgba(14, 18, 27, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            backdropFilter: 'blur(16px)',
            cursor: 'pointer',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
            position: 'relative',
            overflow: 'hidden'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Card Top Label */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '28px',
                height: '28px',
                borderRadius: '8px',
                background: 'rgba(29, 185, 84, 0.15)',
                border: '1px solid rgba(29, 185, 84, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#1db954'
              }}>
                <Headphones size={16} />
              </div>
              <div>
                <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 700 }}>
                  ĐANG NGHE SPOTIFY
                </span>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>
                  Spotify Rich Presence
                </div>
              </div>
            </div>

            <span style={{
              fontSize: '11px',
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'rgba(29, 185, 84, 0.15)',
              color: '#1db954',
              border: '1px solid rgba(29, 185, 84, 0.3)',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#1db954', display: 'inline-block' }} />
              LISTENING
            </span>
          </div>

          {/* Spotify Card Interior */}
          <div style={{
            background: 'rgba(10, 13, 20, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '16px',
            padding: '16px',
            marginBottom: '18px'
          }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              {/* Album Art with Spotify Badge */}
              <div style={{ position: 'relative', width: '84px', height: '84px', flexShrink: 0 }}>
                <div 
                  style={{
                    width: '84px',
                    height: '84px',
                    borderRadius: '16px',
                    background: 'linear-gradient(135deg, rgba(29, 185, 84, 0.25) 0%, rgba(16, 185, 129, 0.2) 100%)',
                    border: '1px solid rgba(29, 185, 84, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 24px rgba(29, 185, 84, 0.15)'
                  }}
                >
                  <Headphones size={38} color="#1db954" />
                </div>
                {/* Spotify Logo badge */}
                <div style={{
                  position: 'absolute',
                  bottom: '-4px',
                  right: '-4px',
                  width: '26px',
                  height: '26px',
                  borderRadius: '50%',
                  background: '#1db954',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)'
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#000">
                    <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                  </svg>
                </div>
              </div>

              {/* Song Meta */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Nên chờ hay nên quên
                </div>
                <div style={{ fontSize: '13px', color: '#1db954', fontWeight: 600, marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Hà Nhi
                </div>
                <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  Album: Nên chờ hay nên quên
                </div>
              </div>
            </div>

            {/* Spotify Audio Progress Bar */}
            <div style={{ marginTop: '14px' }}>
              <div style={{
                width: '100%',
                height: '4px',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.1)',
                position: 'relative',
                overflow: 'hidden'
              }}>
                <div style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: `${(spotifyProgress / spotifyDuration) * 100}%`,
                  background: '#1db954',
                  borderRadius: '9999px',
                  transition: 'width 0.5s linear'
                }} />
              </div>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '11px',
                color: '#64748b',
                marginTop: '6px',
                fontFamily: 'var(--font-mono)'
              }}>
                <span>{formatSeconds(spotifyProgress)}</span>
                <span style={{ color: '#1db954', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ display: 'inline-flex', gap: '2px', alignItems: 'flex-end', height: '10px' }}>
                    <span style={{ width: '2px', height: '8px', background: '#1db954', animation: 'spin 1s infinite alternate' }} />
                    <span style={{ width: '2px', height: '10px', background: '#1db954', animation: 'spin 0.7s infinite alternate' }} />
                    <span style={{ width: '2px', height: '6px', background: '#1db954', animation: 'spin 1.2s infinite alternate' }} />
                  </span>
                  Đang phát
                </span>
                <span>{formatSeconds(spotifyDuration)}</span>
              </div>
            </div>
          </div>

          {/* Interactive Button CTA */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', color: '#71717a' }}>
              Tương thích mọi tài khoản Discord
            </span>
            <span style={{
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#1db954',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              Cài mẫu này <ArrowRight size={13} />
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
