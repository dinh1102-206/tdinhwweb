import React, { useState } from 'react';
import { 
  Zap, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Headphones, 
  Volume2, 
  Coins, 
  Radio, 
  CheckCircle2, 
  Heart, 
  UserPlus, 
  Phone, 
  MoreHorizontal,
  ExternalLink
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  // Index của card đang được hover (null | 0 | 1 | 2)
  const [hoveredCard, setHoveredCard] = useState(null);

  return (
    <section style={{
      minHeight: 'calc(100vh - 56px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '60px 5% 50px',
      gap: '40px',
      maxWidth: '1520px',
      margin: '0 auto',
      position: 'relative'
    }}>
      {/* Deep Burgundy & Cyan Space Aura Background (Khớp theo phong cách BunnySayMeow) */}
      <div style={{
        position: 'absolute',
        top: '5%',
        right: '10%',
        width: '550px',
        height: '550px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(236, 72, 153, 0.16) 0%, rgba(168, 85, 247, 0.1) 40%, transparent 70%)',
        filter: 'blur(75px)',
        pointerEvents: 'none',
        zIndex: -1
      }} />
      <div style={{
        position: 'absolute',
        bottom: '10%',
        left: '5%',
        width: '450px',
        height: '450px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, transparent 65%)',
        filter: 'blur(70px)',
        pointerEvents: 'none',
        zIndex: -1
      }} />

      {/* LEFT COLUMN: Typography & Slogan */}
      <div style={{ flex: '1 1 520px', maxWidth: '620px' }}>
        {/* Brand Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 14px',
          borderRadius: '9999px',
          background: 'rgba(236, 72, 153, 0.1)',
          border: '1px solid rgba(236, 72, 153, 0.3)',
          color: '#f472b6',
          fontSize: '12px',
          fontWeight: 700,
          marginBottom: '20px',
          letterSpacing: '0.04em'
        }}>
          <span>🌸</span>
          <span>TDINTASKED · BUNNYSAYMEOW EDITION</span>
        </div>

        {/* Tiêu đề theo yêu cầu người dùng: Phía sau lớp vỏ đơn giản là một hệ thống vĩ mô */}
        <h1 style={{
          fontSize: 'clamp(34px, 4.2vw, 56px)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: '-0.035em',
          marginBottom: '14px',
          color: '#ffffff',
          fontFamily: 'var(--font-heading)'
        }}>
          Phía sau lớp vỏ đơn giản là một hệ thống vĩ mô
        </h1>

        {/* Slogan phụ: Giữ Discord của bạn online 24/7 */}
        <div style={{
          fontSize: 'clamp(22px, 2.5vw, 32px)',
          fontWeight: 700,
          fontStyle: 'italic',
          background: 'linear-gradient(135deg, #f472b6 0%, #c084fc 50%, #38bdf8 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          marginBottom: '18px',
          letterSpacing: '-0.02em'
        }}>
          Giữ Discord của bạn online 24/7
        </div>

        {/* Đoạn giới thiệu */}
        <p style={{
          fontSize: '15px',
          color: '#94a3b8',
          lineHeight: 1.7,
          marginBottom: '28px',
          maxWidth: '540px'
        }}>
          Lưu trữ nhiều tài khoản Discord trong voice channel và thiết lập Rich Presence tùy chỉnh — tất cả hoạt động 24/7 trên đám mây, tự động hóa cao cấp không cần treo máy.
        </p>

        {/* Action Buttons: Pill Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '32px' }}>
          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-neya btn-pill"
            style={{ 
              padding: '12px 30px', 
              fontSize: '14px', 
              fontWeight: 700,
              background: 'linear-gradient(135deg, #ec4899 0%, #db2777 50%, #9333ea 100%)',
              color: '#ffffff',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              boxShadow: '0 0 25px rgba(236, 72, 153, 0.45)',
              cursor: 'pointer'
            }}
          >
            Bắt đầu miễn phí
          </button>

          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-neya btn-pill btn-glow-ghost"
            style={{ padding: '12px 24px', fontSize: '14px', fontWeight: 600 }}
          >
            Vào Bảng Điều Khiển <ArrowRight size={14} />
          </button>

          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya btn-pill btn-neya-discord"
            style={{ padding: '12px 20px', fontSize: '13.5px' }}
          >
            <svg width="15" height="12" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            Login Discord
          </a>
        </div>

        {/* Stats Counter Bar (Khớp như trong hình ảnh tham khảo) */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px',
          paddingTop: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          fontSize: '12.5px',
          color: '#94a3b8',
          flexWrap: 'wrap'
        }}>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '15px', fontWeight: 800 }}>1.734+</strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>NGƯỜI DÙNG</span>
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.15)' }}>|</span>
          <div>
            <strong style={{ color: '#fbbf24', fontSize: '15px', fontWeight: 800 }}>54+</strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>PREMIUM</span>
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.15)' }}>|</span>
          <div>
            <strong style={{ color: '#38bdf8', fontSize: '15px', fontWeight: 800 }}>2.379+</strong>{' '}
            <span style={{ fontSize: '10.5px', textTransform: 'uppercase', letterSpacing: '0.04em' }}>TỔNG TOKEN</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: 3D Fanned Overlapping Discord Profiles Deck (3 Card nghiêng đè lên nhau) */}
      <div style={{
        flex: '1 1 540px',
        maxWidth: '680px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        {/* Caption text theo yêu cầu: "vài ví dụ" thay cho "xài mẫu" */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 14px',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(12px)',
          fontSize: '12px',
          fontWeight: 600,
          color: '#e2e8f0',
          marginBottom: '20px'
        }}>
          <Sparkles size={13} color="#f472b6" />
          <span>Vài ví dụ thực tế (Di chuột để phóng to)</span>
        </div>

        {/* 3D Overlapping Profiles Container */}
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
              CARD 0 (BÊN TRÁI): td!102 (VR Oculus Quest 3)
             ======================================================== */}
          <div
            onMouseEnter={() => setHoveredCard(0)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={onGetStarted}
            style={{
              position: 'absolute',
              left: '10px',
              width: '260px',
              cursor: 'pointer',
              borderRadius: '18px',
              overflow: 'hidden',
              background: '#0e1118',
              border: hoveredCard === 0 ? '2px solid rgba(236, 72, 153, 0.6)' : '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: hoveredCard === 0
                ? '0 30px 70px rgba(0, 0, 0, 0.9), 0 0 30px rgba(236, 72, 153, 0.4)'
                : '0 16px 45px rgba(0, 0, 0, 0.75)',
              transform: hoveredCard === 0
                ? 'scale(1.06) translateY(-14px) rotate(0deg)'
                : hoveredCard !== null
                  ? 'scale(0.95) rotate(-8deg) translateY(24px)'
                  : 'rotate(-8deg) translateY(18px)',
              zIndex: hoveredCard === 0 ? 30 : 10,
              opacity: hoveredCard !== null && hoveredCard !== 0 ? 0.45 : 1,
              filter: hoveredCard !== null && hoveredCard !== 0 ? 'blur(2.5px) brightness(0.65)' : 'none',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600 }}>Ví dụ 1: VR Oculus</span>
              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(34, 197, 94, 0.2)', color: '#22c55e', fontWeight: 700 }}>LIVE</span>
            </div>
            <img 
              src="/showcase/td102_vr_profile.png" 
              alt="Profile td!102 VR Oculus"
              style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '360px', objectFit: 'cover' }}
            />
          </div>

          {/* ========================================================
              CARD 1 (TRUNG TÂM, NỔI BẬT): Anni (Lavender / BunnySayMeow)
             ======================================================== */}
          <div
            onMouseEnter={() => setHoveredCard(1)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={onGetStarted}
            style={{
              position: 'absolute',
              width: '280px',
              cursor: 'pointer',
              borderRadius: '20px',
              overflow: 'hidden',
              background: '#e9e7f5',
              color: '#2e2744',
              border: hoveredCard === 1 ? '2px solid rgba(236, 72, 153, 0.7)' : '1px solid rgba(255, 255, 255, 0.25)',
              boxShadow: hoveredCard === 1
                ? '0 32px 80px rgba(0, 0, 0, 0.95), 0 0 35px rgba(236, 72, 153, 0.45)'
                : '0 22px 60px rgba(0, 0, 0, 0.8)',
              transform: hoveredCard === 1
                ? 'scale(1.07) translateY(-18px) rotate(0deg)'
                : hoveredCard !== null
                  ? 'scale(0.95) translateY(0px)'
                  : 'translateY(-6px)',
              zIndex: hoveredCard === 1 ? 30 : 20,
              opacity: hoveredCard !== null && hoveredCard !== 1 ? 0.45 : 1,
              filter: hoveredCard !== null && hoveredCard !== 1 ? 'blur(2.5px) brightness(0.65)' : 'none',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* Lavender Profile Banner */}
            <div style={{
              height: '110px',
              background: 'url("https://images.unsplash.com/photo-1534447677768-be436bb09401?w=400&auto=format&fit=crop") center/cover',
              position: 'relative'
            }}>
              <div style={{ position: 'absolute', top: '8px', right: '8px', padding: '3px 6px', background: 'rgba(0,0,0,0.5)', borderRadius: '9999px', color: '#fff', fontSize: '10px' }}>
                <MoreHorizontal size={12} />
              </div>
            </div>

            {/* Avatar with circle frame + status */}
            <div style={{ padding: '0 16px', position: 'relative' }}>
              <div style={{
                position: 'relative',
                width: '64px',
                height: '64px',
                marginTop: '-32px',
                marginBottom: '8px'
              }}>
                <img 
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&auto=format&fit=crop" 
                  alt="Anni Avatar"
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    border: '4px solid #e9e7f5',
                    objectFit: 'cover'
                  }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: '2px',
                  right: '2px',
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: '#23a55a',
                  border: '2px solid #e9e7f5'
                }} />
              </div>

              {/* Name & Handle */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#1e1933', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Anni
                    <span style={{ fontSize: '10px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(147, 51, 234, 0.15)', color: '#7e22ce', fontWeight: 700 }}>
                      PRO
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#574d75', marginTop: '1px' }}>
                    embeanni • cục cưng
                  </div>
                </div>
              </div>

              {/* Badges */}
              <div style={{ display: 'flex', gap: '5px', marginTop: '6px' }}>
                <span style={{ fontSize: '11px' }}>🔮</span>
                <span style={{ fontSize: '11px' }}>💎</span>
                <span style={{ fontSize: '11px' }}>🌸</span>
                <span style={{ fontSize: '11px' }}>⭐</span>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                <button
                  type="button"
                  style={{
                    flex: 1,
                    padding: '6px 10px',
                    borderRadius: '9999px',
                    background: '#6d44b8',
                    color: '#ffffff',
                    border: 'none',
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                  }}
                >
                  <UserPlus size={11} /> Thêm Bạn
                </button>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#d4cfea', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#4a3d6b' }}>
                  <Phone size={12} />
                </div>
              </div>

              {/* Bio & Details Box */}
              <div style={{
                marginTop: '12px',
                padding: '10px',
                background: '#dcd8ef',
                borderRadius: '12px',
                marginBottom: '14px',
                fontSize: '11px',
                color: '#3d3455',
                lineHeight: 1.45
              }}>
                <div style={{ fontWeight: 700, marginBottom: '2px', color: '#27203b' }}>
                  Tiểu sử
                </div>
                <div>🌸 own : discord.gg/bunnysaymeow</div>
                <div style={{ color: '#6d44b8', fontWeight: 600 }}>ig/buni.anni</div>
              </div>
            </div>
          </div>

          {/* ========================================================
              CARD 2 (BÊN PHẢI): M A V (Portal DND / Spider Web)
             ======================================================== */}
          <div
            onMouseEnter={() => setHoveredCard(2)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={onGetStarted}
            style={{
              position: 'absolute',
              right: '10px',
              width: '260px',
              cursor: 'pointer',
              borderRadius: '18px',
              overflow: 'hidden',
              background: '#0d1017',
              border: hoveredCard === 2 ? '2px solid rgba(236, 72, 153, 0.6)' : '1px solid rgba(255, 255, 255, 0.12)',
              boxShadow: hoveredCard === 2
                ? '0 30px 70px rgba(0, 0, 0, 0.9), 0 0 30px rgba(236, 72, 153, 0.4)'
                : '0 16px 45px rgba(0, 0, 0, 0.75)',
              transform: hoveredCard === 2
                ? 'scale(1.06) translateY(-14px) rotate(0deg)'
                : hoveredCard !== null
                  ? 'scale(0.95) rotate(8deg) translateY(24px)'
                  : 'rotate(8deg) translateY(18px)',
              zIndex: hoveredCard === 2 ? 30 : 10,
              opacity: hoveredCard !== null && hoveredCard !== 2 ? 0.45 : 1,
              filter: hoveredCard !== null && hoveredCard !== 2 ? 'blur(2.5px) brightness(0.65)' : 'none',
              transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            <div style={{ padding: '8px 12px', background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: '10px', color: '#94a3b8', fontWeight: 600 }}>Ví dụ 3: M A V (DND)</span>
              <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.2)', color: '#f87171', fontWeight: 700 }}>DND</span>
            </div>
            <img 
              src="/showcase/mav_dnd_profile.png" 
              alt="Profile M A V DND"
              style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '360px', objectFit: 'cover' }}
            />
          </div>
        </div>

        {/* Small hint at bottom */}
        <p style={{
          fontSize: '12px',
          color: '#64748b',
          textAlign: 'center',
          marginTop: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          <CheckCircle2 size={13} color="#10b981" /> Di chuột vào từng card để phóng to và làm mờ các card xung quanh
        </p>
      </div>
    </section>
  );
}
