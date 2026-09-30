import React from 'react';
import { 
  Zap, 
  Shield, 
  Gem, 
  Code2, 
  Sparkles, 
  Gamepad2, 
  Radio, 
  Headphones, 
  MessageSquare,
  Terminal,
  ArrowRight
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  return (
    <section style={{
      minHeight: 'calc(100vh - 62px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '80px 6% 40px',
      gap: '36px',
      maxWidth: '1360px',
      margin: '0 auto',
      flexWrap: 'wrap'
    }}>
      {/* Left Content */}
      <div style={{ flex: '1 1 480px', maxWidth: '620px' }}>
        <div className="pill-badge active" style={{ marginBottom: '18px' }}>
          <Terminal size={12} color="#00f2fe" /> TDINTASKED · TDINH AUTOMATION V2.0
        </div>
        
        <h1 style={{
          fontSize: 'clamp(34px, 4.8vw, 64px)',
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: '-0.03em',
          marginBottom: '20px',
          color: '#ffffff'
        }} className="lc">
          hiện diện<br />
          tuyệt đối,<br />
          <span style={{
            background: 'linear-gradient(135deg, #ffffff 0%, #00f2fe 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            hoạt động<br />độc lập 24/7.
          </span>
        </h1>

        <p style={{
          fontSize: '14px',
          color: '#848e9f',
          lineHeight: 1.6,
          marginBottom: '28px',
          maxWidth: '520px'
        }}>
          Hệ sinh thái tự động hóa Discord chuyên sâu do <strong>tdinh</strong> phát triển. Treo voice channel vĩnh cửu 24/7 không cần treo máy, xoay vòng Rich Presence, và hệ thống Treo Trụ / Treo Ngôn đa luồng cực nhanh.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya btn-neya-discord glow-effect"
            style={{ padding: '12px 28px', fontSize: '15px', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
          >
            <svg width="20" height="15" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            Đăng nhập hệ thống qua Discord <ArrowRight size={16} />
          </a>
        </div>

        <p style={{ fontSize: '11px', color: '#4d5666', marginTop: '14px' }}>
          Đăng nhập an toàn qua OAuth2 chuẩn Discord · Tặng ngay 50 credit ban đầu
        </p>
      </div>

      {/* Right Content: 3D Discord Profile Card */}
      <div style={{
        flex: '1 1 360px',
        display: 'flex',
        justifyContent: 'center',
        position: 'relative'
      }}>
        <div className="discord-preview-card">
          <div className="discord-banner" style={{ background: 'linear-gradient(135deg, #0d121c 0%, #171d2b 100%)' }}>
            <div className="discord-avatar-wrap">
              <img 
                src="https://cdn.discordapp.com/embed/avatars/0.png" 
                alt="Avatar" 
                className="discord-avatar-img"
              />
              <div className="discord-status-indicator" style={{ background: '#38ef7d' }}></div>
            </div>
          </div>

          <div className="discord-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
              <div className="discord-username">p6kt</div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <span title="HypeSquad" style={{ display: 'flex', color: '#f47b67' }}><Shield size={13} /></span>
                <span title="Early Supporter" style={{ display: 'flex', color: '#9d4edd' }}><Gem size={13} /></span>
                <span title="Active Developer" style={{ display: 'flex', color: '#00f2fe' }}><Code2 size={13} /></span>
              </div>
            </div>
            <div className="discord-handle" style={{ color: '#848e9f', fontSize: '12px', marginBottom: '8px' }}>@p6kt</div>

            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '6px',
              padding: '6px 10px',
              marginBottom: '10px'
            }}>
              <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#848e9f', fontWeight: 700, marginBottom: '2px' }}>
                GIỚI THIỆU (ABOUT ME)
              </div>
              <div style={{ fontSize: '12px', color: '#38ef7d', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Sparkles size={12} color="#38ef7d" /> tdinh web
              </div>
            </div>

            <div className="discord-rpc-box">
              <div className="discord-rpc-header" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Gamepad2 size={12} /> Playing on Meta Quest
              </div>
              <div className="discord-rpc-content">
                <div className="discord-rpc-image-wrap">
                  <img 
                    src="https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop" 
                    alt="RPC Large" 
                    className="discord-rpc-large-img"
                  />
                  <img 
                    src="https://images.unsplash.com/photo-1578632767115-351597cf2477?w=100&auto=format&fit=crop" 
                    alt="RPC Small" 
                    className="discord-rpc-small-img"
                  />
                </div>
                <div>
                  <div className="discord-rpc-title">VRChat · Winter World</div>
                  <div className="discord-rpc-text">Voice Channel: Lounge 01</div>
                  <div className="discord-rpc-text mono" style={{ color: '#38ef7d', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Radio size={10} color="#38ef7d" /> 24/7 Connected
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginTop: '12px' }}>
              <div className="btn-neya btn-neya-ghost" style={{ padding: '5px', fontSize: '11px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: '6px' }}>
                <Headphones size={11} /> Voice 24/7
              </div>
              <div className="btn-neya btn-neya-ghost" style={{ padding: '5px', fontSize: '11px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: '6px' }}>
                <MessageSquare size={11} /> Auto Ngôn
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
