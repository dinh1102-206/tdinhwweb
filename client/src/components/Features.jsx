import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Volume2, 
  Sparkles, 
  Repeat, 
  ShieldCheck, 
  Bot, 
  Terminal, 
  Bell, 
  ArrowRight,
  Shield,
  Zap,
  Server,
  Activity,
  Key,
  Radio,
  Lock,
  Headphones
} from 'lucide-react';

export default function Features({ onNavigate }) {
  // Soundwave heights randomized for natural audio pulsation
  const waveHeights = [14, 22, 10, 26, 18, 8, 24, 16, 28, 12, 20, 15, 25, 9, 21, 14];

  return (
    <section id="features" className="fade-in-section is-visible" style={{
      padding: '50px 6% 90px',
      maxWidth: '1440px',
      margin: '0 auto',
      position: 'relative'
    }}>
      {/* Ambient Section Glow */}
      <div style={{
        position: 'absolute',
        top: '25%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '90%',
        maxWidth: '1100px',
        height: '450px',
        background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.05) 0%, rgba(203, 213, 225, 0.02) 45%, transparent 75%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} aria-hidden="true" />

      {/* High-Tech Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '48px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 12px',
          borderRadius: '6px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#e2e8f0',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: '16px'
        }}>
          <Radio size={12} color="#10b981" />
          <span>CAPABILITIES & ARCHITECTURE</span>
        </div>

        <h2 style={{
          fontSize: 'clamp(28px, 3.4vw, 42px)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#ffffff',
          marginBottom: '12px',
          lineHeight: 1.15
        }}>
          Hạ tầng tự động hóa Discord chuyên sâu
        </h2>

        <p style={{
          color: '#9ca3af',
          fontSize: '15px',
          maxWidth: '680px',
          margin: '0 auto',
          lineHeight: 1.6
        }}>
          Được thiết kế theo tiêu chuẩn kỹ thuật tối tân: Giữ kết nối Voice 24/7 vĩnh cửu trên Cloud, giả lập trạng thái hoạt động độc quyền và bộ công cụ khai thác server toàn diện.
        </p>
      </div>

      {/* Titanium Bento Grid */}
      <div className="features-bento-grid">

        {/* ========================================================
            BENTO CARD 1: 24/7 Persistent Voice Engine (Hero - 8 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'voice')}
          className="glass-panel bento-span-8"
          style={{
            padding: '30px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
            minHeight: '320px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7), 0 0 30px rgba(16, 185, 129, 0.08)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          {/* Header Info */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '9px',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.25)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#10b981'
                }}>
                  <Volume2 size={18} />
                </div>
                <div>
                  <span style={{
                    fontSize: '10.5px',
                    fontFamily: 'var(--font-mono)',
                    color: '#6b7280',
                    fontWeight: 700,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase'
                  }}>
                    CORE VOICE ENGINE
                  </span>
                  <h3 style={{ fontSize: '19px', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                    Treo Voice 24/7 Vĩnh Viễn &amp; Chống Rớt Mạng
                  </h3>
                </div>
              </div>

              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '3px 10px',
                borderRadius: '6px',
                background: 'rgba(16, 185, 129, 0.1)',
                border: '1px solid rgba(16, 185, 129, 0.25)',
                color: '#10b981',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)'
              }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', animation: 'livePulse 1.8s infinite' }} />
                100% FREE
              </div>
            </div>

            <p style={{ color: '#9ca3af', fontSize: '14px', lineHeight: 1.6, maxWidth: '620px', margin: 0 }}>
              Hạ tầng máy chủ duy trì gói tin voice RTP độc lập. Tự động kết nối lại (auto-reconnect) khi Discord Gateway bảo trì hoặc rớt kết nối, giữ sáng mic và không bao giờ bị văng channel ngay cả khi bạn tắt máy tính.
            </p>
          </div>

          {/* Interactive Visual Waveform & Telemetry Box */}
          <div style={{
            marginTop: '24px',
            background: 'rgba(0, 0, 0, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            borderRadius: '12px',
            padding: '16px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            {/* Audio Wave Visualizer */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '3px', height: '28px' }}>
                {waveHeights.map((h, idx) => (
                  <div 
                    key={idx}
                    style={{
                      width: '3px',
                      height: `${h}px`,
                      background: '#10b981',
                      borderRadius: '2px',
                      opacity: 0.85,
                      animation: `soundwave 1.2s ease-in-out infinite alternate`,
                      animationDelay: `${(idx * 0.08).toFixed(2)}s`
                    }}
                  />
                ))}
              </div>
              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                <div style={{ color: '#ffffff', fontWeight: 600 }}>🔊 #voice-chill-lounge</div>
                <div style={{ color: '#6b7280', fontSize: '11px' }}>Bitrate: 64kbps · Opus Codec</div>
              </div>
            </div>

            {/* Live Telemetry Chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                padding: '4px 10px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '11.5px',
                fontFamily: 'var(--font-mono)',
                color: '#d1d5db'
              }}>
                <span style={{ color: '#10b981', fontWeight: 700 }}>● 38ms</span> Gateway v10
              </div>
              <div style={{
                padding: '4px 10px',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                fontSize: '11.5px',
                fontFamily: 'var(--font-mono)',
                color: '#9ca3af'
              }}>
                Uptime 99.98%
              </div>
            </div>
          </div>

          {/* Action Footer */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: '20px',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Không giới hạn số lượng token voice</span>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              fontWeight: 600,
              color: '#ffffff'
            }}>
              Khám phá cấu hình <ArrowRight size={13} />
            </div>
          </div>
        </div>

        {/* ========================================================
            BENTO CARD 2: Multi-Token Management Matrix (4 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'tokens')}
          className="glass-panel bento-span-4"
          style={{
            padding: '26px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '320px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Layers size={18} />
              </div>
              <span style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#9ca3af',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                CONCURRENCY
              </span>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Kho Token Song Song
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '13.5px', lineHeight: 1.55, margin: 0 }}>
              Quản trị hàng chục tài khoản Discord cùng lúc. Kiểm tra trạng thái Live/Dead, nạp/xóa tức thời và bật/tắt toàn bộ bằng 1 click.
            </p>

            {/* Token Slot Mini Stack */}
            <div style={{ marginTop: '18px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)'
              }}>
                <span style={{ color: '#ffffff' }}>● Token #01 (tdinh_prime)</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>ONLINE</span>
              </div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '6px 10px',
                borderRadius: '8px',
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.05)',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)'
              }}>
                <span style={{ color: '#ffffff' }}>● Token #02 (sniper_bot)</span>
                <span style={{ color: '#10b981', fontWeight: 600 }}>ONLINE</span>
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Quản trị token</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#ffffff' }}>
              Mở kho token <ArrowRight size={13} />
            </div>
          </div>
        </div>

        {/* ========================================================
            BENTO CARD 3: Rich Presence & VR Meta Quest (4 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'status')}
          className="glass-panel bento-span-4"
          style={{
            padding: '26px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '260px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Sparkles size={18} />
              </div>
              <span style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#9ca3af',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                CUSTOM RPC
              </span>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Rich Presence &amp; Meta Quest VR
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '13.5px', lineHeight: 1.55, margin: 0 }}>
              Giả lập trạng thái chơi game ảo, kính VR Meta Quest, VS Code và tính năng đổi ảnh luân phiên 5 giây độc quyền.
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Tùy biến hiển thị</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#ffffff' }}>
              Cấu hình RPC <ArrowRight size={13} />
            </div>
          </div>
        </div>

        {/* ========================================================
            BENTO CARD 4: Server Scraper Pro (4 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'scraper')}
          className="glass-panel bento-span-4"
          style={{
            padding: '26px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '260px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Server size={18} />
              </div>
              <span style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#9ca3af',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                EXTRACTOR
              </span>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Server Scraper Toàn Diện
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '13.5px', lineHeight: 1.55, margin: 0 }}>
              Nhập Token và Guild ID, trích xuất tức thời cây thư mục kênh (Category, Voice, Text) và toàn bộ phân cấp Role đúng thứ tự chuẩn JSON.
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Xuất JSON chuẩn</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#ffffff' }}>
              Mở công cụ <ArrowRight size={13} />
            </div>
          </div>
        </div>

        {/* ========================================================
            BENTO CARD 5: Treo Trụ & Treo Ngôn Engine (4 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'ngon')}
          className="glass-panel bento-span-4"
          style={{
            padding: '26px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '260px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-3px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '9px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff'
              }}>
                <Repeat size={18} />
              </div>
              <span style={{
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#9ca3af',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                padding: '2px 8px',
                borderRadius: '6px'
              }}>
                AUTO LOOP
              </span>
            </div>

            <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#ffffff', marginBottom: '8px' }}>
              Treo Trụ &amp; Treo Ngôn
            </h3>
            <p style={{ color: '#9ca3af', fontSize: '13.5px', lineHeight: 1.55, margin: 0 }}>
              Cơ chế Treo Trụ giữ nguyên tin nhắn xuống dòng và Treo Ngôn xoay vòng danh mục câu thoại thông minh, kiểm soát tốc độ gửi an toàn.
            </p>
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: '14px',
            borderTop: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
            <span style={{ fontSize: '12px', color: '#6b7280' }}>Kiểm soát rate-limit</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', fontWeight: 600, color: '#ffffff' }}>
              Mở tính năng <ArrowRight size={13} />
            </div>
          </div>
        </div>

        {/* ========================================================
            BENTO CARD 6: Security, Token Checker & Obfuscator (12 cols)
           ======================================================== */}
        <div 
          onClick={() => onNavigate('dashboard', 'checker')}
          className="glass-panel bento-span-12"
          style={{
            padding: '26px 30px',
            borderRadius: '16px',
            background: 'linear-gradient(180deg, rgba(14, 18, 27, 0.85) 0%, rgba(9, 11, 17, 0.95) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.09)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '20px',
            transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 16px 40px rgba(0, 0, 0, 0.7)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.09)';
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '780px' }}>
            <div style={{
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0
            }}>
              <ShieldCheck size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: '#6b7280', fontWeight: 700, letterSpacing: '0.06em' }}>
                  SECURITY &amp; TELEMETRY
                </span>
                <span style={{ fontSize: '10.5px', color: '#10b981', fontFamily: 'var(--font-mono)' }}>● HARDENED</span>
              </div>
              <h4 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', margin: '0 0 4px 0' }}>
                Token Checker Pro, Mã Hóa Python &amp; Webhook Giám Sát
              </h4>
              <p style={{ color: '#9ca3af', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                Bảo vệ mã nguồn chống dịch ngược, rà soát số lượng lớn token (Nitro, 2FA, phone) và cảnh báo tức thời về máy chủ riêng qua Webhook.
              </p>
            </div>
          </div>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 18px',
            borderRadius: '9px',
            background: '#ffffff',
            color: '#060709',
            fontSize: '12.5px',
            fontWeight: 700,
            boxShadow: '0 2px 10px rgba(255, 255, 255, 0.2)'
          }}>
            <span>Mở Bảng Điều Khiển</span>
            <ArrowRight size={13} />
          </div>
        </div>

      </div>
    </section>
  );
}
