import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight, 
  Sparkles, 
  Volume2, 
  Gamepad2, 
  Zap, 
  ShieldCheck, 
  Headphones, 
  Radio, 
  CheckCircle2, 
  Play, 
  ExternalLink,
  Mic,
  MicOff,
  VolumeX,
  Clock,
  Layers,
  Cpu
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Hero({ user, onGetStarted }) {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState('voice'); // 'voice' | 'rpc' | 'matrix'
  const [voiceElapsed, setVoiceElapsed] = useState(52431); // ~14h 33m
  const [rpcElapsed, setRpcElapsed] = useState(9840); // ~2h 44m
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Live telemetry metrics
  const [stats, setStats] = useState({
    totalUsers: 1734,
    totalTokens: 2379,
    onlineTokens: 890,
    activeVoiceSessions: 54
  });

  // Fetch real statistics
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

  // Ticking timers for live preview simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setVoiceElapsed(prev => prev + 1);
      setRpcElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x: px, y: py });
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="hero-section-container hero-brand-centered"
      style={{ overflow: 'visible', paddingBottom: '70px' }}
    >
      {/* Dynamic Luminous Multi-Layer Aura */}
      <div 
        className="hero-ambient-aura"
        style={{
          transform: `translate(${(mousePos.x - 50) * 0.3}px, ${(mousePos.y - 50) * 0.3}px)`
        }}
      >
        <div className="aura-core" />
        <div className="aura-halo" />
        <div className="aura-sweep" />
      </div>

      <div className="sunbeam-ray" />

      {/* ========================================================
          1. TOP TELEMETRY CAPSULE (HUD STATUS)
         ======================================================== */}
      <div style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '12px',
        padding: '7px 22px',
        borderRadius: '9999px',
        background: 'rgba(11, 16, 28, 0.88)',
        border: '1px solid rgba(56, 189, 248, 0.35)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7), 0 0 20px rgba(56, 189, 248, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        backdropFilter: 'blur(24px)',
        fontSize: '12px',
        color: '#e2e8f0',
        fontFamily: 'var(--font-mono, monospace)',
        marginBottom: '28px',
        position: 'relative',
        zIndex: 5
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#ffffff', fontWeight: 700 }}>
          <span style={{ 
            width: '8px', 
            height: '8px', 
            borderRadius: '50%', 
            background: '#10b981', 
            boxShadow: '0 0 10px #10b981', 
            animation: 'livePulse 1.8s infinite' 
          }} />
          LIVE DISCORD CLOUD GATEWAY
        </span>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>•</span>
        <span style={{ color: '#38bdf8' }}>LATENCY 18ms</span>
        <span style={{ color: 'rgba(255, 255, 255, 0.3)' }}>•</span>
        <span style={{ color: '#a78bfa', fontWeight: 600 }}>{(stats.totalTokens || 2379).toLocaleString()} TOKENS SYNC</span>
      </div>

      {/* ========================================================
          2. HERO MAIN TITLE & TYPOGRAPHY
         ======================================================== */}
      <div className="hero-center-brand-wrap" style={{ position: 'relative', zIndex: 6 }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
          <span className="hero-brand-pill">
            <span style={{ 
              width: '6px', 
              height: '6px', 
              borderRadius: '50%', 
              background: '#38bdf8', 
              boxShadow: '0 0 10px #38bdf8' 
            }} />
            <span>DISCORD 24/7 ULTRA AUTOMATION SYSTEM</span>
          </span>
        </div>

        <h1 className="hero-main-heading">
          <span className="brand-title-line" style={{ letterSpacing: '-0.04em' }}>TDINTASKED</span>
          <span className="brand-subtitle-line">
            Đẳng cấp tự động hóa Discord <span className="brand-highlight">hoàn toàn độc bản.</span>
          </span>
        </h1>

        <p className="hero-brand-description">
          Hạ tầng đám mây độc lập: giữ kết nối Voice 24/7 vĩnh cửu, đồng bộ hoá Rich Presence cao cấp và kiểm soát danh mục Token chuẩn mã hóa.
        </p>
      </div>

      {/* ========================================================
          3. HERO CTA BUTTONS & LIVE METRICS
         ======================================================== */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '22px',
        position: 'relative',
        zIndex: 10,
        marginTop: '32px',
        width: '100%',
        maxWidth: '620px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          flexWrap: 'wrap',
          justifyContent: 'center'
        }}>
          {user ? (
            <button 
              type="button"
              onClick={onGetStarted}
              className="btn-glow-primary hero-btn-brand"
              style={{ 
                padding: '14px 34px', 
                fontSize: '15px', 
                fontWeight: 750,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                cursor: 'pointer',
                borderRadius: '14px'
              }}
            >
              <span>Vào Bảng Điều Khiển</span>
              <ArrowRight size={17} />
            </button>
          ) : (
            <a 
              href={resolveBackendUrl('/auth/discord')} 
              className="btn-glow-primary hero-btn-brand"
              style={{ 
                padding: '14px 34px', 
                fontSize: '15px', 
                fontWeight: 750,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '11px',
                textDecoration: 'none',
                cursor: 'pointer',
                borderRadius: '14px'
              }}
            >
              <svg width="18" height="15" viewBox="0 0 127.14 96.36" fill="currentColor">
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
              </svg>
              <span>Đăng nhập Discord</span>
              <ArrowRight size={17} />
            </a>
          )}

          <button 
            type="button"
            onClick={onGetStarted}
            className="btn-glow-ghost hero-btn-secondary"
            style={{ 
              padding: '14px 28px', 
              fontSize: '15px', 
              fontWeight: 650,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '9px',
              borderRadius: '14px'
            }}
          >
            <Sparkles size={16} style={{ color: '#38bdf8' }} />
            <span>Khám phá tính năng</span>
          </button>
        </div>

        {/* Live Counters Bottom Pill */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          flexWrap: 'wrap',
          fontSize: '12.5px',
          fontFamily: 'var(--font-mono, monospace)',
          color: '#94a3b8',
          padding: '8px 22px',
          borderRadius: '9999px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(56, 189, 248, 0.15)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.4)'
        }}>
          <div>
            <strong style={{ color: '#ffffff', fontSize: '14px' }}>
              {(stats.totalUsers || 1734).toLocaleString()}
            </strong> Thành Viên
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
          <div>
            <strong style={{ color: '#38bdf8', fontSize: '14px' }}>
              {(stats.activeVoiceSessions || 54).toLocaleString()}
            </strong> Voice 24/7
          </div>
          <span style={{ color: 'rgba(255, 255, 255, 0.2)' }}>•</span>
          <div>
            <strong style={{ color: '#a78bfa', fontSize: '14px' }}>
              {(stats.totalTokens || 2379).toLocaleString()}
            </strong> Kho Tokens
          </div>
        </div>
      </div>

      {/* ========================================================
          4. HERO LIVE INTERACTIVE COCKPIT / HOLOGRAPHIC SHOWCASE
         ======================================================== */}
      <div className="hero-cockpit-stage">
        {/* Cockpit Tab Switcher */}
        <div className="cockpit-tabs-header">
          <div className="cockpit-tabs-group">
            <button 
              type="button"
              className={`cockpit-tab-item ${activeTab === 'voice' ? 'active' : ''}`}
              onClick={() => setActiveTab('voice')}
            >
              <Volume2 size={15} style={{ color: activeTab === 'voice' ? '#38bdf8' : '#94a3b8' }} />
              <span>Voice 24/7 Cloud</span>
            </button>

            <button 
              type="button"
              className={`cockpit-tab-item ${activeTab === 'rpc' ? 'active' : ''}`}
              onClick={() => setActiveTab('rpc')}
            >
              <Gamepad2 size={15} style={{ color: activeTab === 'rpc' ? '#a78bfa' : '#94a3b8' }} />
              <span>Custom Rich Presence</span>
            </button>

            <button 
              type="button"
              className={`cockpit-tab-item ${activeTab === 'matrix' ? 'active' : ''}`}
              onClick={() => setActiveTab('matrix')}
            >
              <Zap size={15} style={{ color: activeTab === 'matrix' ? '#10b981' : '#94a3b8' }} />
              <span>Multi-Token Matrix</span>
            </button>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="cockpit-telemetry-tag">
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
              AUTONOMOUS CLOUD ACTIVE
            </span>
          </div>
        </div>

        {/* ================== TAB 1: VOICE 24/7 PREVIEW ================== */}
        {activeTab === 'voice' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 18px',
              borderRadius: '14px',
              background: 'rgba(56, 189, 248, 0.06)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 15px rgba(56, 189, 248, 0.4)'
                }}>
                  <Volume2 size={20} color="#fff" />
                </div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 750, fontSize: '15px' }}>
                    🔊 ❄️ Chill Voice 24/7 [tdintasked Gateway]
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>Bitrate: 384 kbps</span>
                    <span>•</span>
                    <span style={{ color: '#10b981' }}>Live: {formatTimer(voiceElapsed)}</span>
                  </div>
                </div>
              </div>

              {/* Live Audio Equalizer Waveform */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div className="eq-visualizer">
                  {[0.4, 0.9, 0.6, 1.0, 0.5, 0.8, 0.3, 0.9, 0.7, 0.4, 0.85, 0.6].map((rate, i) => (
                    <div 
                      key={i} 
                      className="eq-bar" 
                      style={{ 
                        animationDelay: `${i * 0.12}s`, 
                        animationDuration: `${0.8 + rate * 0.6}s` 
                      }} 
                    />
                  ))}
                </div>
                <span style={{ fontSize: '11px', color: '#38bdf8', fontFamily: 'monospace', fontWeight: 700 }}>AUDIO LIVE</span>
              </div>
            </div>

            {/* Token Avatars inside Voice Channel */}
            <div className="discord-mockup-wrap">
              <div className="discord-user-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className="discord-speaking-ring">
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" 
                      alt="User 1" 
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span>tdinh (Master Host)</span>
                      <span style={{ background: '#38bdf8', color: '#000', fontSize: '10px', padding: '1px 5px', borderRadius: '4px', fontWeight: 800 }}>VIP</span>
                    </div>
                    <div style={{ color: '#10b981', fontSize: '11.5px' }}>Đang phát sóng âm thanh • Ping 16ms</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <span style={{ background: 'rgba(255,255,255,0.06)', padding: '5px 8px', borderRadius: '6px', fontSize: '11px', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <VolumeX size={13} color="#f43f5e" /> Deafened
                  </span>
                  <span style={{ background: 'rgba(255,255,255,0.06)', padding: '5px 8px', borderRadius: '6px', fontSize: '11px', color: '#e2e8f0', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <MicOff size={13} color="#f43f5e" /> Muted
                  </span>
                </div>
              </div>

              <div className="discord-user-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', border: '2px solid #10b981', padding: 2 }}>
                    <img 
                      src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80" 
                      alt="User 2" 
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} 
                    />
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 700, fontSize: '13.5px' }}>Voice Keeper Cloud Bot #01</div>
                    <div style={{ color: '#94a3b8', fontSize: '11.5px' }}>Treo độc lập 24/7 • Anti-Disconnect Shield</div>
                  </div>
                </div>
                <span style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.3)', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>
                  CONNECTED
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ================== TAB 2: RICH PRESENCE PREVIEW ================== */}
        {activeTab === 'rpc' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(167, 139, 250, 0.3)',
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              flexWrap: 'wrap'
            }}>
              <div style={{ position: 'relative' }}>
                <img 
                  src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=160&auto=format&fit=crop&q=80" 
                  alt="RPC Game Icon"
                  style={{ width: '76px', height: '76px', borderRadius: '16px', objectFit: 'cover', boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: -4,
                  right: -4,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#6366f1',
                  border: '2px solid #0f172a',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '11px'
                }}>
                  🎮
                </span>
              </div>

              <div style={{ flex: 1, minWidth: '220px' }}>
                <div style={{ fontSize: '11.5px', color: '#a78bfa', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  PLAYING A GAME • CUSTOM RPC
                </div>
                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '17px', margin: '2px 0 4px' }}>
                  Cyberpunk 2077 // Meta Quest 3 VR
                </div>
                <div style={{ color: '#cbd5e1', fontSize: '13px' }}>
                  Level 99 • Arasaka Cyber Raid [Max Diff]
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={12} color="#38bdf8" />
                  <span style={{ color: '#38bdf8', fontFamily: 'monospace' }}>{formatTimer(rpcElapsed)} elapsed</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button type="button" className="btn-glow-primary" style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '8px' }}>
                  Xem Profile Discord
                </button>
                <button type="button" className="btn-glow-ghost" style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '8px' }}>
                  Tham Gia Trận Đấu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================== TAB 3: TOKEN MATRIX PREVIEW ================== */}
        {activeTab === 'matrix' && (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '12px'
          }}>
            {[
              { name: 'Gateway Token Alpha', role: 'Voice 24/7 Room A', ping: '14ms', status: 'Online' },
              { name: 'Matrix Token Beta', role: 'Custom RPC Simulation', ping: '18ms', status: 'Online' },
              { name: 'Guardian Token Delta', role: 'Auto-Reconnect 100%', ping: '12ms', status: 'Active' },
              { name: 'Backup Cloud Node', role: 'Zero Disconnect Shield', ping: '20ms', status: 'Ready' }
            ].map((node, i) => (
              <div key={i} style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ color: '#ffffff', fontWeight: 700, fontSize: '13px' }}>{node.name}</span>
                  <span style={{ 
                    width: 8, 
                    height: 8, 
                    borderRadius: '50%', 
                    background: '#10b981', 
                    boxShadow: '0 0 8px #10b981' 
                  }} />
                </div>
                <div style={{ color: '#94a3b8', fontSize: '11.5px' }}>{node.role}</div>
                <div style={{ 
                  marginTop: '4px', 
                  fontSize: '11px', 
                  fontFamily: 'monospace', 
                  color: '#38bdf8', 
                  display: 'flex', 
                  justifyContent: 'space-between',
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  paddingTop: '6px'
                }}>
                  <span>Latency: {node.ping}</span>
                  <span style={{ color: '#10b981' }}>{node.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
