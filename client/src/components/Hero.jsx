import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  CheckCircle2, 
  ExternalLink,
  Layers,
  Radio,
  Server
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  // Index of hovered card (null | 0 | 1)
  const [hoveredCard, setHoveredCard] = useState(null);

  // Real statistics from backend
  const [stats, setStats] = useState({
    totalUsers: 1,
    totalTokens: 0,
    onlineTokens: 0,
    activeVoiceSessions: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/public-stats');
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok) {
            setStats({
              totalUsers: data.totalUsers || 1,
              totalTokens: data.totalTokens || 0,
              onlineTokens: data.onlineTokens || 0,
              activeVoiceSessions: data.activeVoiceSessions || 0
            });
          }
        }
      } catch (_) {}
    };
    fetchStats();
    const interval = setInterval(fetchStats, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <section style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '50px 5% 40px',
      gap: '48px',
      maxWidth: '1520px',
      margin: '0 auto',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Animated Cinematic Sweeping Sunbeam Ray Effect */}
      <div className="sunbeam-ray" />

      {/* Subtle Monochrome Dark Gray Ambient Glow */}
      <div style={{
        position: 'absolute',
        top: '6%',
        right: '10%',
        width: '560px',
        height: '560px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(161, 161, 170, 0.08) 0%, rgba(82, 82, 91, 0.03) 45%, transparent 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        bottom: '8%',
        left: '6%',
        width: '460px',
        height: '460px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(255, 255, 255, 0.03) 0%, transparent 65%)',
        filter: 'blur(75px)',
        pointerEvents: 'none',
        zIndex: 0
      }} />

      {/* LEFT COLUMN: Typography & Slogan (Tone màu xám titan cao cấp) */}
      <div style={{ flex: '1 1 520px', maxWidth: '620px', position: 'relative', zIndex: 2 }}>
        {/* Brand Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '5px 14px',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#e4e4e7',
          fontSize: '11.5px',
          fontWeight: 600,
          marginBottom: '22px',
          letterSpacing: '0.05em'
        }}>
          <Zap size={13} color="#a1a1aa" />
          <span>TDINTASKED · DISCORD INFRASTRUCTURE SUITE</span>
        </div>

        {/* Tiêu đề chính theo đúng yêu cầu */}
        <h1 style={{
          fontSize: 'clamp(34px, 4.2vw, 56px)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: '-0.035em',
          marginBottom: '14px',
          color: '#f4f4f5',
          fontFamily: 'var(--font-heading)'
        }}>
          Phía sau lớp vỏ đơn giản là một hệ thống vĩ mô
        </h1>

        {/* Slogan phụ: Ánh kim bạc xám sang trọng */}
        <div style={{
          fontSize: 'clamp(20px, 2.3vw, 30px)',
          fontWeight: 700,
          fontStyle: 'italic',
          background: 'linear-gradient(135deg, #ffffff 0%, #d4d4d8 50%, #a1a1aa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '20px',
          letterSpacing: '-0.02em'
        }}>
          Giữ Discord của bạn online 24/7
        </div>

        {/* Đoạn giới thiệu */}
        <p style={{
          fontSize: '15px',
          color: '#a1a1aa',
          lineHeight: 1.7,
          marginBottom: '32px',
          maxWidth: '540px'
        }}>
          Lưu trữ nhiều tài khoản Discord trong voice channel và thiết lập Rich Presence tùy chỉnh — tất cả hoạt động 24/7 trên đám mây, tự động hóa cao cấp không cần treo máy.
        </p>

        {/* Action Buttons: Tone màu xám / Dark Zinc với hiệu ứng Hover mượt mà */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '34px' }}>
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-neya btn-pill"
            style={{ 
              padding: '12px 30px', 
              fontSize: '14px', 
              fontWeight: 700,
              background: 'linear-gradient(135deg, #3f3f46 0%, #27272a 60%, #18181b 100%)',
              color: '#fafafa',
              border: '1px solid rgba(255, 255, 255, 0.22)',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15)',
              cursor: 'pointer',
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(255, 255, 255, 0.15), 0 4px 20px rgba(0, 0, 0, 0.8)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.15)';
            }}
          >
            Bắt đầu miễn phí
          </button>

          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-neya btn-pill btn-glow-ghost"
            style={{ 
              padding: '12px 24px', 
              fontSize: '14px', 
              fontWeight: 600,
              color: '#d4d4d8',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.3)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
            }}
          >
            Vào Bảng Điều Khiển <ArrowRight size={14} />
          </button>

          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya btn-pill btn-neya-discord"
            style={{ 
              padding: '12px 20px', 
              fontSize: '13.5px',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
            }}
          >
            <svg width="15" height="12" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            Login Discord
          </a>
        </div>

        {/* THÔNG SỐ THẬT (REAL PUBLIC STATS FROM BACKEND API) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '12.5px',
          color: '#71717a',
          flexWrap: 'wrap'
        }}>
          <div>
            <strong style={{ color: '#f4f4f5', fontSize: '15px', fontWeight: 800 }}>
              {stats.totalUsers}
            </strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>NGƯỜI DÙNG</span>
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.12)' }}>|</span>
          <div>
            <strong style={{ color: '#22c55e', fontSize: '15px', fontWeight: 800 }}>
              {stats.onlineTokens}
            </strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>TOKEN LIVE ONLINE</span>
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.12)' }}>|</span>
          <div>
            <strong style={{ color: '#38bdf8', fontSize: '15px', fontWeight: 800 }}>
              {stats.activeVoiceSessions}
            </strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>VOICE ACTIVE</span>
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.12)' }}>|</span>
          <div>
            <strong style={{ color: '#d4d4d8', fontSize: '15px', fontWeight: 800 }}>
              {stats.totalTokens}
            </strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>TỔNG TOKEN QUẢN LÝ</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: 3D Overlapping Discord Profiles Deck (Nhún chuyển động nhẹ, không có chữ "Ví dụ") */}
      <div 
        className="profiles-deck-container"
        style={{
          flex: '1 1 540px',
          maxWidth: '680px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          zIndex: 2
        }}
      >
        {/* Caption text: Trải nghiệm thực tế */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '5px 16px',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(12px)',
          fontSize: '12px',
          fontWeight: 600,
          color: '#d4d4d8',
          marginBottom: '24px'
        }}>
          <Sparkles size={13} color="#a1a1aa" />
          <span>Live Discord Profiles · Tương tác động</span>
        </div>

        {/* 3D Overlapping Profiles Container (td!102 & M A V) */}
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '560px',
          height: '460px',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          {/* ========================================================
              CARD 0 (BÊN TRÁI): td!102 (VR Oculus Presence)
              Nhún chuyển động nhẹ nhàng bằng class float-profile-card-0
             ======================================================== */}
          <div
            className="float-profile-card-0"
            onMouseEnter={() => setHoveredCard(0)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={onGetStarted}
            style={{
              position: 'absolute',
              left: '20px',
              width: '280px',
              cursor: 'pointer',
              borderRadius: '18px',
              overflow: 'hidden',
              background: '#0a0d14',
              border: hoveredCard === 0 ? '2px solid rgba(255, 255, 255, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: hoveredCard === 0
                ? '0 30px 70px rgba(0, 0, 0, 0.95), 0 0 30px rgba(255, 255, 255, 0.15)'
                : '0 16px 45px rgba(0, 0, 0, 0.8)',
              transform: hoveredCard === 0
                ? 'scale(1.06) translateY(-14px) rotate(0deg)'
                : hoveredCard !== null
                  ? 'scale(0.95) rotate(-6deg) translateY(18px)'
                  : undefined,
              zIndex: hoveredCard === 0 ? 30 : 10,
              opacity: hoveredCard !== null && hoveredCard !== 0 ? 0.45 : 1,
              filter: hoveredCard !== null && hoveredCard !== 0 ? 'blur(2.5px) brightness(0.65)' : 'none',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Clean Header - NO "Ví dụ" */}
            <div style={{ 
              padding: '8px 12px', 
              background: 'rgba(18, 20, 26, 0.85)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)' 
            }}>
              <span style={{ fontSize: '11px', color: '#e4e4e7', fontWeight: 600 }}>VR Oculus Presence</span>
              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', fontWeight: 700 }}>LIVE</span>
            </div>
            <img 
              src="/showcase/td102_vr_profile.png" 
              alt="Profile td!102 VR Oculus"
              style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '380px', objectFit: 'cover' }}
            />
          </div>

          {/* ========================================================
              CARD 1 (BÊN PHẢI): M A V (Portal DND / Spider Web)
              Nhún chuyển động nhẹ nhàng bằng class float-profile-card-1
             ======================================================== */}
          <div
            className="float-profile-card-1"
            onMouseEnter={() => setHoveredCard(1)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={onGetStarted}
            style={{
              position: 'absolute',
              right: '20px',
              width: '280px',
              cursor: 'pointer',
              borderRadius: '18px',
              overflow: 'hidden',
              background: '#090b10',
              border: hoveredCard === 1 ? '2px solid rgba(255, 255, 255, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: hoveredCard === 1
                ? '0 30px 70px rgba(0, 0, 0, 0.95), 0 0 30px rgba(255, 255, 255, 0.15)'
                : '0 16px 45px rgba(0, 0, 0, 0.8)',
              transform: hoveredCard === 1
                ? 'scale(1.06) translateY(-14px) rotate(0deg)'
                : hoveredCard !== null
                  ? 'scale(0.95) rotate(6deg) translateY(18px)'
                  : undefined,
              zIndex: hoveredCard === 1 ? 30 : 15,
              opacity: hoveredCard !== null && hoveredCard !== 1 ? 0.45 : 1,
              filter: hoveredCard !== null && hoveredCard !== 1 ? 'blur(2.5px) brightness(0.65)' : 'none',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Clean Header - NO "Ví dụ" */}
            <div style={{ 
              padding: '8px 12px', 
              background: 'rgba(18, 20, 26, 0.85)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)' 
            }}>
              <span style={{ fontSize: '11px', color: '#e4e4e7', fontWeight: 600 }}>Custom Rich Presence & Bio</span>
              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', fontWeight: 700 }}>DND</span>
            </div>
            <img 
              src="/showcase/mav_dnd_profile.png" 
              alt="Profile M A V DND"
              style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '380px', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Small hint at bottom */}
        <p style={{
          fontSize: '12px',
          color: '#71717a',
          textAlign: 'center',
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <CheckCircle2 size={13} color="#a1a1aa" /> Di chuột vào từng card để phóng to và làm mờ card còn lại
        </p>
      </div>
    </section>
  );
}
