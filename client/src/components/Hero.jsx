import React, { useState } from 'react';
import { 
  Zap, 
  Shield, 
  Sparkles, 
  ArrowRight, 
  Volume2, 
  ExternalLink,
  Lock,
  Headphones,
  Sliders,
  CheckCircle2,
  Layers,
  Radio
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  // Switch giữa 2 mẫu Discord Profile thực tế mà user yêu cầu
  const [selectedShowcase, setSelectedShowcase] = useState('td102'); // 'td102' | 'mav'

  return (
    <section style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '70px 6% 60px',
      gap: '48px',
      maxWidth: '1440px',
      margin: '0 auto',
      position: 'relative'
    }}>
      {/* Ambient background glow for Hero section */}
      <div style={{
        position: 'absolute',
        top: '10%',
        left: '5%',
        width: '450px',
        height: '450px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56, 189, 248, 0.12) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        zIndex: -1
      }} />

      {/* LEFT COLUMN: Asymmetric Typography & Slogan */}
      <div style={{ flex: '1 1 540px', maxWidth: '640px' }}>
        {/* Glow Pill Badge */}
        <div 
          className="pill-badge active" 
          style={{ 
            marginBottom: '22px', 
            padding: '5px 14px', 
            fontSize: '11.5px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span style={{ 
            width: '7px', 
            height: '7px', 
            borderRadius: '50%', 
            background: '#38bdf8', 
            boxShadow: '0 0 10px #38bdf8' 
          }} />
          <span style={{ fontWeight: 700, letterSpacing: '0.06em' }}>
            AFTERLIFE AESTHETIC · DISCORD SYSTEM V2.5
          </span>
        </div>
        
        {/* Main Bold Headline */}
        <h1 style={{
          fontSize: 'clamp(40px, 4.8vw, 68px)',
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: '-0.04em',
          marginBottom: '22px',
          color: '#ffffff',
          fontFamily: 'var(--font-heading)'
        }}>
          Hiện Diện Đẳng Cấp,<br />
          <span style={{
            background: 'linear-gradient(135deg, #38bdf8 0%, #a855f7 50%, #ec4899 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 40px rgba(168, 85, 247, 0.25)'
          }}>
            Treo Voice 24/7 Vĩnh Viễn.
          </span>
        </h1>

        {/* Minimal Chic Subtitle */}
        <p style={{
          fontSize: '15px',
          color: '#94a3b8',
          lineHeight: 1.7,
          marginBottom: '32px',
          maxWidth: '560px',
          fontWeight: 400
        }}>
          Nền tảng tự động hóa Discord thế hệ mới theo phong cách tối giản không gian số. Treo tài khoản 24/7 trong phòng voice hoàn toàn miễn phí, độc quyền trạng thái <strong>Meta Quest VR</strong>, trình chiếu ảnh luân phiên 5 giây, và mở khóa toàn năng công cụ chỉ với Link4M Points.
        </p>

        {/* Action Buttons: Pill Rounded-Full with Neon Glow */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '28px' }}>
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-neya btn-pill btn-glow-primary"
            style={{ 
              padding: '12px 28px', 
              fontSize: '13.5px',
              cursor: 'pointer'
            }}
          >
            <Zap size={16} /> Vào Bảng Điều Khiển <ArrowRight size={15} />
          </button>

          <a 
            href="/auth/demo"
            className="btn-neya btn-pill btn-glow-ghost"
            style={{ padding: '12px 22px', fontSize: '13.5px' }}
          >
            <Sparkles size={15} color="#38bdf8" /> Trải Nghiệm Demo
          </a>

          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya btn-pill btn-neya-discord"
            style={{ padding: '12px 20px', fontSize: '13.5px' }}
          >
            <svg width="16" height="13" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            Discord Login
          </a>
        </div>

        {/* Feature Pills with Neon Micro-Dots */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: '12px',
            color: '#10b981',
            fontWeight: 600
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
            Treo Voice 24/7 Miễn Phí 100%
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            background: 'rgba(56, 189, 248, 0.08)',
            border: '1px solid rgba(56, 189, 248, 0.25)',
            fontSize: '12px',
            color: '#38bdf8',
            fontWeight: 600
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} />
            VR Oculus Quest Trực Quan
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 14px',
            borderRadius: '9999px',
            background: 'rgba(168, 85, 247, 0.08)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            fontSize: '12px',
            color: '#c084fc',
            fontWeight: 600
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#c084fc', boxShadow: '0 0 8px #c084fc' }} />
            Link4M +10 Points Tự Động
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Asymmetric Floating 3D Showcase Card (Actual Discord Profile Screenshots) */}
      <div style={{
        flex: '1 1 420px',
        maxWidth: '460px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Selector Switcher between 2 Profile Presets */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px',
          borderRadius: '9999px',
          background: 'rgba(17, 24, 39, 0.8)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(16px)',
          marginBottom: '16px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4)'
        }}>
          <button
            type="button"
            onClick={() => setSelectedShowcase('td102')}
            style={{
              padding: '6px 16px',
              borderRadius: '9999px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: selectedShowcase === 'td102' ? 'linear-gradient(135deg, #a855f7 0%, #ec4899 100%)' : 'transparent',
              color: selectedShowcase === 'td102' ? '#ffffff' : '#94a3b8',
              boxShadow: selectedShowcase === 'td102' ? '0 0 16px rgba(168, 85, 247, 0.45)' : 'none'
            }}
          >
            👓 Mẫu 1: td!102 (VR Oculus)
          </button>

          <button
            type="button"
            onClick={() => setSelectedShowcase('mav')}
            style={{
              padding: '6px 16px',
              borderRadius: '9999px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              background: selectedShowcase === 'mav' ? 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)' : 'transparent',
              color: selectedShowcase === 'mav' ? '#ffffff' : '#94a3b8',
              boxShadow: selectedShowcase === 'mav' ? '0 0 16px rgba(56, 189, 248, 0.45)' : 'none'
            }}
          >
            🕷️ Mẫu 2: M A V (Portal DND)
          </button>
        </div>

        {/* 3D Floating Showcase Container */}
        <div className="hero-showcase-wrapper">
          {/* Ambient Purple/Cyan Orb Behind */}
          <div 
            className="hero-glow-orb" 
            style={{
              background: selectedShowcase === 'td102' 
                ? 'radial-gradient(circle, rgba(236, 72, 153, 0.35) 0%, rgba(168, 85, 247, 0.25) 50%, transparent 70%)'
                : 'radial-gradient(circle, rgba(56, 189, 248, 0.35) 0%, rgba(37, 99, 235, 0.25) 50%, transparent 70%)',
              top: '10%',
              right: '-10%'
            }}
          />

          {/* Floating Glassmorphic Device Mockup */}
          <div className="hero-showcase-card" style={{ maxWidth: '340px' }}>
            {/* Top Bar inside mockup */}
            <div style={{
              padding: '12px 16px',
              background: 'rgba(0, 0, 0, 0.45)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ef4444' }} />
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b' }} />
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981' }} />
              </div>
              <span style={{ fontSize: '11px', color: '#94a3b8', fontFamily: 'var(--font-mono)' }}>
                discord.app/profile
              </span>
              <span style={{
                fontSize: '10px',
                padding: '2px 6px',
                borderRadius: '4px',
                background: selectedShowcase === 'td102' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                color: selectedShowcase === 'td102' ? '#22c55e' : '#f87171',
                border: selectedShowcase === 'td102' ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                fontWeight: 700
              }}>
                {selectedShowcase === 'td102' ? 'VR LIVE' : 'DND MODE'}
              </span>
            </div>

            {/* Actual Screenshot Content */}
            <div style={{ position: 'relative', overflow: 'hidden' }}>
              <img
                src={selectedShowcase === 'td102' ? '/showcase/td102_vr_profile.png' : '/showcase/mav_dnd_profile.png'}
                alt={selectedShowcase === 'td102' ? 'Discord Profile td!102 VR Oculus' : 'Discord Profile M A V'}
                style={{
                  width: '100%',
                  height: 'auto',
                  display: 'block',
                  objectFit: 'cover',
                  filter: 'contrast(1.02)'
                }}
              />

              {/* Bottom Subtle Overlay Gradient with Quick Action */}
              <div style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                padding: '16px 14px 14px',
                background: 'linear-gradient(to top, rgba(9, 11, 16, 0.95) 0%, rgba(9, 11, 16, 0.6) 60%, transparent 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <div style={{ fontSize: '11.5px', color: '#f8fafc', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {selectedShowcase === 'td102' ? (
                    <>
                      <span style={{ color: '#22c55e' }}>👓</span> VR Oculus + Nitro Profile
                    </>
                  ) : (
                    <>
                      <span style={{ color: '#c084fc' }}>🔮</span> Custom State + DND
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={onGetStarted}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '9999px',
                    background: 'rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  Dùng mẫu này <ArrowRight size={10} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Small Caption */}
        <p style={{
          fontSize: '12px',
          color: '#64748b',
          textAlign: 'center',
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <CheckCircle2 size={13} color="#10b981" /> Hồ sơ Discord thực tế được tối ưu hóa hiển thị
        </p>
      </div>
    </section>
  );
}
