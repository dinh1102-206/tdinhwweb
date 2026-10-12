import React, { useState, useRef } from 'react';
import { 
  Sparkles, 
  Volume2, 
  Gamepad2, 
  ShieldCheck, 
  Layers, 
  Clock, 
  Headphones, 
  Zap,
  ArrowLeftRight
} from 'lucide-react';
import { cyberAudio } from '../utils/cyberAudio';

export default function ProfileComparisonSection({ onGetStarted }) {
  const [sliderPos, setSliderPos] = useState(50); // 0 to 100%
  const containerRef = useRef(null);
  const isDragging = useRef(false);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(rect.width - 5, clientX - rect.left));
    const percentage = (x / rect.width) * 100;
    setSliderPos(percentage);
  };

  const handleMouseDown = () => {
    isDragging.current = true;
    cyberAudio.playHover();
  };

  const handleMouseUp = () => {
    isDragging.current = false;
  };

  const handleMouseMove = (e) => {
    if (isDragging.current) {
      handleMove(e.clientX);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches && e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <section style={{
      maxWidth: '1240px',
      margin: '70px auto 80px',
      padding: '0 5%',
      position: 'relative',
      zIndex: 10
    }}>
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 12px',
          borderRadius: '999px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          color: '#38bdf8',
          fontSize: '11px',
          fontFamily: 'var(--font-mono, monospace)',
          fontWeight: 700,
          letterSpacing: '0.06em',
          textTransform: 'uppercase',
          marginBottom: '14px'
        }}>
          <Sparkles size={13} color="#38bdf8" />
          <span>SỰ KHÁC BIỆT THỰC TẾ (BEFORE VS AFTER)</span>
        </div>

        <h2 style={{
          fontSize: 'clamp(26px, 3.2vw, 38px)',
          fontWeight: 800,
          color: '#ffffff',
          marginBottom: '12px',
          letterSpacing: '-0.03em'
        }}>
          Biến Profile Tầm Thường Thành Tâm Điểm Máy Chủ
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14.5px', maxWidth: '620px', margin: '0 auto', lineHeight: 1.6 }}>
          Kéo thanh trượt để so sánh trực quan giữa tài khoản Discord thông thường và tài khoản được kích hoạt siêu công nghệ bởi noxis home.
        </p>
      </div>

      {/* Interactive Split Comparison Frame */}
      <div 
        ref={containerRef}
        className="profile-comparison-frame"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
        style={{
          position: 'relative',
          height: '440px',
          borderRadius: '24px',
          overflow: 'hidden',
          border: '1px solid rgba(56, 189, 248, 0.3)',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.9), 0 0 35px rgba(56, 189, 248, 0.15)',
          userSelect: 'none',
          cursor: 'ew-resize',
          touchAction: 'pan-y'
        }}
      >
        {/* ================= RIGHT / AFTER LAYER (TDINTASKED GOD-TIER) ================= */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, #090e1a 0%, #05070e 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          <div className="comparison-profile-card" style={{
            width: '100%',
            maxWidth: '460px',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(56, 189, 248, 0.4)',
            borderRadius: '20px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.8), 0 0 30px rgba(56, 189, 248, 0.2)',
            overflow: 'hidden'
          }}>
            {/* Top Banner */}
            <div style={{
              height: '90px',
              background: 'linear-gradient(90deg, #0284c7, #6366f1, #a855f7)',
              position: 'relative'
            }}>
              <span style={{
                position: 'absolute',
                top: '12px',
                right: '14px',
                fontSize: '11px',
                fontWeight: 800,
                color: '#ffffff',
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '3px 8px',
                borderRadius: '6px',
                backdropFilter: 'blur(10px)'
              }}>
                ✨ NOXIS HOME ACTIVATED
              </span>
            </div>

            {/* Avatar & Badges */}
            <div style={{ padding: '0 20px 20px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-36px', marginBottom: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <img 
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80" 
                    alt="Avatar"
                    style={{ width: '72px', height: '72px', borderRadius: '50%', border: '4px solid #0f172a', objectFit: 'cover' }}
                  />
                  {/* VR Headset Green Status Indicator */}
                  <span style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '24px',
                    height: '24px',
                    borderRadius: '50%',
                    background: '#10b981',
                    border: '3px solid #0f172a',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '11px'
                  }}>
                    🥽
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.3)', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                    🎙️ Voice 24/7
                  </span>
                  <span style={{ background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.3)', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                    💎 VR Quest
                  </span>
                </div>
              </div>

              <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '17px' }}>tdinh#1102</div>
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '14px' }}>Giữ kết nối Voice 24/7 • noxis home OS</div>

              {/* Rich Presence Activity */}
              <div style={{
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '12px',
                display: 'flex',
                gap: '12px',
                alignItems: 'center'
              }}>
                <div style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px'
                }}>
                  🎮
                </div>
                <div>
                  <div style={{ fontSize: '11px', color: '#a855f7', fontWeight: 800 }}>PLAYING A GAME</div>
                  <div style={{ color: '#ffffff', fontWeight: 700, fontSize: '13px' }}>Cyberpunk 2077 // VR Mode</div>
                  <div style={{ color: '#10b981', fontSize: '11px', marginTop: '2px' }}>🔊 Đang trong phòng: ❄️ Chill Voice 24/7</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ================= LEFT / BEFORE LAYER (BORING PLAIN DISCORD) ================= */}
        <div style={{
          position: 'absolute',
          inset: 0,
          width: `${sliderPos}%`,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #11141b 0%, #0d1017 100%)',
          borderRight: '2px solid #38bdf8',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px'
        }}>
          {/* Card must stay full size so it clips naturally */}
          <div className="comparison-profile-card" style={{
            width: '100%',
            maxWidth: '460px',
            background: 'rgba(24, 28, 38, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '20px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.8)',
            overflow: 'hidden'
          }}>
            {/* Top Gray Banner */}
            <div style={{ height: '90px', background: '#334155', position: 'relative' }}>
              <span style={{
                position: 'absolute',
                top: '12px',
                left: '14px',
                fontSize: '11px',
                fontWeight: 700,
                color: '#94a3b8',
                background: 'rgba(0, 0, 0, 0.5)',
                padding: '3px 8px',
                borderRadius: '6px'
              }}>
                ❌ DISCORD THƯỜNG (CHƯA TREO)
              </span>
            </div>

            {/* Avatar & No Badges */}
            <div style={{ padding: '0 20px 20px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '-36px', marginBottom: '12px' }}>
                <div style={{ position: 'relative' }}>
                  <img 
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80" 
                    alt="Avatar"
                    style={{ width: '72px', height: '72px', borderRadius: '50%', border: '4px solid #1e293b', objectFit: 'cover', filter: 'grayscale(60%)' }}
                  />
                  <span style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    background: '#64748b',
                    border: '3px solid #1e293b'
                  }} />
                </div>
              </div>

              <div style={{ color: '#94a3b8', fontWeight: 700, fontSize: '17px' }}>tdinh#1102</div>
              <div style={{ color: '#64748b', fontSize: '12px', marginBottom: '14px' }}>Chưa có trạng thái... (Offline khi tắt máy)</div>

              <div style={{
                background: 'rgba(0, 0, 0, 0.2)',
                border: '1px dashed rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '16px',
                textAlign: 'center',
                color: '#64748b',
                fontSize: '12px'
              }}>
                Không có Rich Presence • Không có Voice 24/7
              </div>
            </div>
          </div>
        </div>

        {/* ================= DRAGGABLE SPLIT HANDLE ================= */}
        <div 
          onMouseDown={handleMouseDown}
          onTouchStart={handleMouseDown}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${sliderPos}%`,
            transform: 'translateX(-50%)',
            width: '40px',
            cursor: 'ew-resize',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 30
          }}
        >
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
            border: '2px solid #ffffff',
            boxShadow: '0 0 20px rgba(56, 189, 248, 0.8), 0 4px 12px rgba(0, 0, 0, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff'
          }}>
            <ArrowLeftRight size={16} />
          </div>
        </div>
      </div>
    </section>
  );
}
