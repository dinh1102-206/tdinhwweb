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
  ArrowRight,
  Lock,
  Volume2
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ onGetStarted }) {
  return (
    <section style={{
      minHeight: 'calc(100vh - 64px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '80px 6% 40px',
      gap: '40px',
      maxWidth: '1360px',
      margin: '0 auto',
      flexWrap: 'wrap'
    }}>
      {/* Left Content */}
      <div style={{ flex: '1 1 500px', maxWidth: '640px' }}>
        <div className="pill-badge active" style={{ marginBottom: '18px' }}>
          <Terminal size={12} color="#00f2fe" /> TDINTASKED · DISCORD SYSTEM V2.0
        </div>
        
        <h1 style={{
          fontSize: 'clamp(36px, 4.6vw, 62px)',
          fontWeight: 800,
          lineHeight: 1.12,
          letterSpacing: '-0.035em',
          marginBottom: '20px',
          color: '#ffffff',
          fontFamily: 'Space Grotesk, sans-serif'
        }}>
          Hiện Diện Tuyệt Đối,<br />
          <span style={{
            background: 'linear-gradient(135deg, #00f2fe 0%, #4facfe 50%, #8b5cf6 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Treo Voice 24/7 Miễn Phí
          </span>
        </h1>

        <p style={{
          fontSize: '14.5px',
          color: '#94a3b8',
          lineHeight: 1.65,
          marginBottom: '28px',
          maxWidth: '540px'
        }}>
          Nền tảng tự động hóa Discord chuyên sâu: Treo Voice 24/7 vĩnh viễn không cần mở máy (hoàn toàn Free). Mở khóa các công cụ cao cấp (Status RPC, Treo Ngôn, Token Checker, Python Obfuscator) chỉ bằng cách vượt link Link4M kiếm Points.
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', marginBottom: '16px' }}>
          <a 
            href="/auth/demo"
            className="btn-neya btn-neya-primary"
            style={{ padding: '13px 26px', fontSize: '14.5px', fontWeight: 800 }}
          >
            <Zap size={16} /> Vào Bảng Điều Khiển (Demo Admin)
          </a>

          <a 
            href="/auth/demo-user"
            className="btn-neya btn-neya-ghost"
            style={{ padding: '13px 22px', fontSize: '14px', fontWeight: 700 }}
          >
            <Lock size={15} color="#f59e0b" /> Test Khóa & Vượt Link4M
          </a>

          <a 
            href={resolveBackendUrl('/auth/discord')} 
            className="btn-neya btn-neya-discord"
            style={{ padding: '13px 22px', fontSize: '14px' }}
          >
            <svg width="18" height="14" viewBox="0 0 127.14 96.36" fill="currentColor">
              <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
            </svg>
            Discord OAuth2
          </a>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '12px', color: '#64748b' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#10b981' }}>
            <Volume2 size={14} /> Treo Voice 100% Free
          </span>
          <span>•</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#00f2fe' }}>
            <Zap size={14} /> Link4M +10 Points/Lượt
          </span>
          <span>•</span>
          <span>Firestore Cloud Sync</span>
        </div>
      </div>

      {/* Right Content: Discord Card Mockup */}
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
              <div className="discord-status-indicator" style={{ background: '#10b981' }}></div>
            </div>
          </div>

          <div className="discord-body">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
              <div className="discord-username">tdinh</div>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <span title="HypeSquad" style={{ display: 'flex', color: '#f47b67' }}><Shield size={13} /></span>
                <span title="Early Supporter" style={{ display: 'flex', color: '#8b5cf6' }}><Gem size={13} /></span>
                <span title="Active Developer" style={{ display: 'flex', color: '#00f2fe' }}><Code2 size={13} /></span>
              </div>
            </div>
            <div className="discord-handle" style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>@tdinhwweb</div>

            <div style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: '8px',
              padding: '8px 12px',
              marginBottom: '10px'
            }}>
              <div style={{ fontSize: '9px', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: '2px' }}>
                TRẠNG THÁI HIỆN TẠI
              </div>
              <div style={{ fontSize: '12px', color: '#10b981', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Sparkles size={12} color="#10b981" /> Voice 24/7 Đang Hoạt Động (Free)
              </div>
            </div>

            <div className="discord-rpc-box">
              <div className="discord-rpc-header" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <Gamepad2 size={12} /> Playing on Meta Quest VR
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
                  <div className="discord-rpc-title">VRChat · Night Chill</div>
                  <div className="discord-rpc-text">Phòng: Voice Lounge #01</div>
                  <div className="discord-rpc-text mono" style={{ color: '#10b981', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Radio size={10} color="#10b981" /> 24/7 Treo vĩnh viễn
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '14px' }}>
              <div className="btn-neya btn-neya-ghost" style={{ padding: '6px', fontSize: '11px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: '8px' }}>
                <Headphones size={12} color="#10b981" /> Voice 24/7 Free
              </div>
              <div className="btn-neya btn-neya-ghost" style={{ padding: '6px', fontSize: '11px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', borderRadius: '8px' }}>
                <Lock size={12} color="#f59e0b" /> Khóa (Points)
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
