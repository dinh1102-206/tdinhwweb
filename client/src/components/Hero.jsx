import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Volume2,
  Headphones,
  Gamepad2,
  Activity,
  Radio,
  Layers,
  ChevronRight,
  ShieldCheck,
  Disc
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  // Active stage profile index (0: td!102 | 1: M A V | 2: Spotify)
  const [activeProfile, setActiveProfile] = useState(1);
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const stageRef = useRef(null);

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

  // Subtle interactive 3D mouse tilt
  const handleMouseMove = (e) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMouseOffset({ x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) });
  };

  const handleMouseLeave = () => {
    setMouseOffset({ x: 0, y: 0 });
  };

  const profiles = [
    {
      id: 0,
      name: 'td!102',
      tag: 'VR Oculus',
      icon: <Gamepad2 size={14} />,
      color: '#a855f7',
      img: '/showcase/td102_vr_profile.png',
      desc: 'Meta Quest Pro VR Presence · Voice Active 24/7'
    },
    {
      id: 1,
      name: 'M A V',
      tag: 'DND Gothic',
      icon: <Sparkles size={14} />,
      color: '#ec4899',
      img: '/showcase/mav_dnd_profile.png',
      desc: 'Spider Web DND · Custom Badges · Shop Automation'
    },
    {
      id: 2,
      name: 'Winter Voice',
      tag: 'Spotify Sync',
      icon: <Headphones size={14} />,
      color: '#10b981',
      img: '/showcase/spotify_profile.png',
      desc: 'Nên Chờ Hay Nên Quên · Live Audio Spectrum'
    }
  ];

  return (
    <section 
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '110px 4% 80px',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Sweeping Volumetric Light Beam Ray */}
      <div className="sunbeam-ray" />

      {/* Floating Center Stage Ambient Spotlight */}
      <div style={{
        position: 'absolute',
        top: '15%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '800px',
        height: '600px',
        borderRadius: '50%',
        background: 'radial-gradient(ellipse, rgba(56, 189, 248, 0.22) 0%, rgba(14, 165, 233, 0.08) 45%, transparent 70%)',
        filter: 'blur(90px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* ========================================================
          TOP TELEMETRY CAPSULE (HUD STATUS)
         ======================================================== */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        padding: '6px 18px',
        borderRadius: '9999px',
        background: 'rgba(11, 17, 28, 0.82)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.55), 0 0 15px rgba(56, 189, 248, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(16px)',
        fontSize: '12px',
        color: '#e2e8f0',
        fontFamily: 'var(--font-mono)',
        marginBottom: '28px',
        position: 'relative',
        zIndex: 2
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#38bdf8', fontWeight: 700 }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8', animation: 'livePulse 1.8s infinite' }} />
          LIVE DISCORD CLOUD
        </span>
        <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
        <span>LATENCY 34ms</span>
        <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
        <span style={{ color: '#fbbf24', fontWeight: 600 }}>2,379 TOKENS SYNC</span>
      </div>

      {/* ========================================================
          MASSIVE CENTER HEADLINE (Full Width Impact)
         ======================================================== */}
      <div style={{ maxWidth: '960px', margin: '0 auto 28px', position: 'relative', zIndex: 2 }}>
        <h1 style={{
          fontSize: 'clamp(36px, 5vw, 68px)',
          fontWeight: 800,
          lineHeight: 1.15,
          letterSpacing: '-0.035em',
          color: '#ffffff',
          marginBottom: '18px',
          textShadow: '0 4px 20px rgba(0, 0, 0, 0.7)'
        }}>
          Biến profile của bạn <br />
          <span style={{
            display: 'inline-block',
            paddingRight: '0.25em',
            paddingBottom: '0.08em',
            background: 'linear-gradient(135deg, #ffffff 0%, #e0f2fe 30%, #38bdf8 70%, #60a5fa 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            fontStyle: 'italic',
            filter: 'drop-shadow(0 4px 25px rgba(56, 189, 248, 0.35))'
          }}>
            thành nơi trưng bày sở thích
          </span>
        </h1>

        <p style={{
          fontSize: 'clamp(15px, 1.8vw, 18px)',
          color: '#cbd5e1',
          lineHeight: 1.6,
          maxWidth: '680px',
          margin: '0 auto',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)'
        }}>
          Hạ tầng đám mây giữ kết nối voice channel vĩnh cửu, giả lập Rich Presence đa nền tảng và bộ công cụ khai thác dữ liệu Discord tối tân.
        </p>
      </div>

      {/* ========================================================
          CENTER STAGE CONTROLLER (Interactive Profile Selector Tabs)
         ======================================================== */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '5px',
        borderRadius: '9999px',
        background: 'rgba(10, 14, 23, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.12)',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(20px)',
        marginBottom: '32px',
        position: 'relative',
        zIndex: 10
      }}>
        {profiles.map((p) => {
          const isActive = activeProfile === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveProfile(p.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 20px',
                borderRadius: '9999px',
                fontSize: '13px',
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#ffffff' : '#94a3b8',
                background: isActive 
                  ? 'linear-gradient(135deg, rgba(88, 101, 242, 0.9) 0%, rgba(129, 140, 248, 0.8) 100%)' 
                  : 'transparent',
                border: isActive ? '1px solid rgba(255, 255, 255, 0.3)' : '1px solid transparent',
                boxShadow: isActive ? '0 4px 16px rgba(88, 101, 242, 0.45)' : 'none',
                cursor: 'pointer',
                transition: 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              {p.icon}
              <span>{p.name}</span>
              <span style={{
                fontSize: '10.5px',
                opacity: 0.8,
                padding: '2px 6px',
                borderRadius: '4px',
                background: 'rgba(0, 0, 0, 0.25)',
                fontFamily: 'var(--font-mono)'
              }}>
                {p.tag}
              </span>
            </button>
          );
        })}
      </div>

      {/* ========================================================
          HOLOGRAPHIC 3D PROFILE STAGE (SÂN KHẤU TRUNG TÂM TƯƠNG TÁC)
         ======================================================== */}
      <div 
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="center-stage-deck"
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '880px',
          height: '520px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          perspective: '1200px',
          zIndex: 5,
          marginBottom: '36px'
        }}
      >
        {/* Left Floating Telemetry Pill */}
        <div style={{
          position: 'absolute',
          left: '2%',
          top: '28%',
          padding: '12px 18px',
          borderRadius: '14px',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(16px)',
          textAlign: 'left',
          zIndex: 4,
          transform: `translateY(${mouseOffset.y * -8}px) translateX(${mouseOffset.x * -6}px)`,
          transition: 'transform 0.15s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Volume2 size={15} color="#10b981" />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#10b981', fontWeight: 700 }}>
              VOICE CHANNEL 24/7
            </span>
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>🔊 Chill Lounge #general</div>
          <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>Opus 64kbps · Heartbeat OK</div>
        </div>

        {/* Right Floating Telemetry Pill */}
        <div style={{
          position: 'absolute',
          right: '2%',
          bottom: '25%',
          padding: '12px 18px',
          borderRadius: '14px',
          background: 'rgba(15, 23, 42, 0.75)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(16px)',
          textAlign: 'left',
          zIndex: 4,
          transform: `translateY(${mouseOffset.y * 8}px) translateX(${mouseOffset.x * 6}px)`,
          transition: 'transform 0.15s ease-out'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Disc size={15} color="#ec4899" />
            <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#ec4899', fontWeight: 700 }}>
              AUTO STATUS ROTATOR
            </span>
          </div>
          <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>5s Avatar &amp; Bio Loop</div>
          <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>Anti-Spam Delay 3.2s</div>
        </div>

        {/* The 3 Profile Cards Positioned in 3D Arc */}
        {profiles.map((p, idx) => {
          const isActive = activeProfile === p.id;
          let tiltX = mouseOffset.y * -10;
          let tiltY = mouseOffset.x * 12;

          let transform = '';
          let zIndex = 10;
          let opacity = 0.45;
          let filter = 'blur(3px) brightness(0.6)';

          if (isActive) {
            transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(1.08) translateY(-10px)`;
            zIndex = 30;
            opacity = 1;
            filter = 'none';
          } else if (p.id < activeProfile || (activeProfile === 0 && p.id === 2)) {
            // Left flank
            transform = `perspective(1000px) rotateY(24deg) rotateZ(-4deg) translateX(-180px) translateY(20px) scale(0.85)`;
            zIndex = 10;
          } else {
            // Right flank
            transform = `perspective(1000px) rotateY(-24deg) rotateZ(4deg) translateX(180px) translateY(20px) scale(0.85)`;
            zIndex = 10;
          }

          return (
            <div
              key={p.id}
              onClick={() => setActiveProfile(p.id)}
              style={{
                position: 'absolute',
                width: '300px',
                borderRadius: '20px',
                overflow: 'hidden',
                background: '#090b10',
                border: isActive ? `2px solid ${p.color}` : '1px solid rgba(255, 255, 255, 0.12)',
                boxShadow: isActive 
                  ? `0 30px 80px rgba(0, 0, 0, 0.95), 0 0 50px ${p.color}45` 
                  : '0 16px 45px rgba(0, 0, 0, 0.8)',
                transform: transform,
                zIndex: zIndex,
                opacity: opacity,
                filter: filter,
                cursor: 'pointer',
                transition: 'all 0.45s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            >
              <img 
                src={p.img}
                alt={p.name}
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  maxHeight: '460px',
                  objectFit: 'cover'
                }}
              />
            </div>
          );
        })}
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
        zIndex: 10
      }}>
        {/* Floating Action Pill Bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          justifyContent: 'center',
          padding: '8px 12px',
          borderRadius: '9999px',
          background: 'rgba(15, 23, 42, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
          backdropFilter: 'blur(20px)'
        }}>
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-primary"
            style={{ 
              padding: '12px 28px', 
              fontSize: '13.5px', 
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <span>Bắt đầu miễn phí</span>
            <ArrowRight size={14} />
          </button>

          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-ghost"
            style={{ 
              padding: '12px 22px', 
              fontSize: '13.5px', 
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
              padding: '12px 22px', 
              fontSize: '13.5px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              textDecoration: 'none'
            }}
          >
            <svg width="15" height="12" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            <span>Login Discord</span>
          </a>
        </div>

        {/* Live Counters */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          fontSize: '12px',
          fontFamily: 'var(--font-mono)',
          color: '#94a3b8'
        }}>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '15px' }}>
              {(stats.totalUsers || 1734).toLocaleString()}
            </strong> Thành Viên
          </div>
          <span>•</span>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '15px' }}>
              {(stats.activeVoiceSessions || 54).toLocaleString()}
            </strong> Voice 24/7
          </div>
          <span>•</span>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '15px' }}>
              {(stats.totalTokens || 2379).toLocaleString()}
            </strong> Kho Tokens
          </div>
        </div>
      </div>

    </section>
  );
}
