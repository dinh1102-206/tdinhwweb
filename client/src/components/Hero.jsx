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
  Square,
  ExternalLink,
  Mic,
  MicOff,
  VolumeX,
  Clock,
  Layers,
  Cpu,
  Search,
  Command,
  Smartphone,
  Monitor
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';
import { cyberAudio } from '../utils/cyberAudio';

export default function Hero({ user, onGetStarted, onOpenPalette }) {
  const containerRef = useRef(null);
  const [activeTab, setActiveTab] = useState('voice'); // 'voice' | 'rpc' | 'matrix'
  const [voiceElapsed, setVoiceElapsed] = useState(52431); // ~14h 33m
  const [rpcElapsed, setRpcElapsed] = useState(9840); // ~2h 44m
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Interactive Voice Simulator State
  const [isVoiceSimActive, setIsVoiceSimActive] = useState(true);
  const [isSimMuted, setIsSimMuted] = useState(false);
  const [isSimDeafened, setIsSimDeafened] = useState(false);

  // Interactive RPC Simulator Preset State
  const rpcPresets = [
    {
      id: 'cyberpunk',
      name: 'Cyberpunk 2077 // VR Mode',
      type: 'PLAYING A GAME',
      details: 'Level 99 • Arasaka Cyber Raid',
      state: 'Party (4/4) • Exploring Night City',
      icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=160&auto=format&fit=crop&q=80',
      badge: '🥽 VR QUEST 3'
    },
    {
      id: 'spotify',
      name: 'Nên Chờ Hay Nên Quên',
      type: 'LISTENING TO SPOTIFY',
      details: 'Hà Nhi • Single 2024',
      state: 'Album: Winter Acoustic Live',
      icon: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=160&auto=format&fit=crop&q=80',
      badge: '🎵 SPOTIFY HI-RES'
    },
    {
      id: 'vscode',
      name: 'Visual Studio Code',
      type: 'DEVELOPING IN VS CODE',
      details: 'Workspace: noxis-home-cluster',
      state: 'Editing: server.js (3,240 lines)',
      icon: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=160&auto=format&fit=crop&q=80',
      badge: '💻 DEV PRO'
    }
  ];
  const [selectedPreset, setSelectedPreset] = useState(rpcPresets[0]);
  const [customGameName, setCustomGameName] = useState('');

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
      if (isVoiceSimActive) setVoiceElapsed(prev => prev + 1);
      setRpcElapsed(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isVoiceSimActive]);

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

  // Toggle Voice Simulator
  const handleToggleVoiceSim = () => {
    if (isVoiceSimActive) {
      cyberAudio.playDiscordLeave();
      setIsVoiceSimActive(false);
    } else {
      cyberAudio.playDiscordJoin();
      setIsVoiceSimActive(true);
    }
  };

  const handleToggleMute = () => {
    const next = !isSimMuted;
    setIsSimMuted(next);
    cyberAudio.playMuteToggle(next);
  };

  const handleToggleDeafen = () => {
    const next = !isSimDeafened;
    setIsSimDeafened(next);
    cyberAudio.playMuteToggle(next);
  };

  return (
    <section 
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="hero-section-container hero-brand-centered"
      style={{ overflow: 'visible', paddingBottom: '70px', position: 'relative', zIndex: 10 }}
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
      <div className="hero-telemetry-capsule" style={{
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
          <span className="brand-title-line" style={{ letterSpacing: '-0.04em' }}>NOXIS HOME</span>
          <span className="brand-subtitle-line">
            Đẳng cấp tự động hóa Discord <span className="brand-highlight">hoàn toàn độc bản.</span>
          </span>
        </h1>

        <p className="hero-brand-description">
          Hạ tầng đám mây độc lập: giữ kết nối Voice 24/7 vĩnh cửu, đồng bộ hoá Rich Presence cao cấp và kiểm soát danh mục Token chuẩn mã hóa.
        </p>
      </div>

      {/* ========================================================
          3. HERO CTA BUTTONS & LIVE METRICS & SPOTLIGHT LAUNCHER
         ======================================================== */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px',
        position: 'relative',
        zIndex: 10,
        marginTop: '32px',
        width: '100%',
        maxWidth: '680px'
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
              onMouseEnter={() => cyberAudio.playHover()}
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
              onMouseEnter={() => cyberAudio.playHover()}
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
              <span>Bắt đầu với Discord</span>
              <ArrowRight size={17} />
            </a>
          )}

          <button 
            type="button"
            onClick={() => {
              cyberAudio.playClick();
              const el = document.querySelector('#features');
              if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
              } else if (onGetStarted) {
                onGetStarted();
              }
            }}
            onMouseEnter={() => cyberAudio.playHover()}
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

        {/* Quick Spotlight Search Trigger Pill (Ctrl + K) */}
        {onOpenPalette && (
          <button
            type="button"
            onClick={() => {
              cyberAudio.playClick();
              onOpenPalette();
            }}
            onMouseEnter={() => cyberAudio.playHover()}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '10px',
              padding: '7px 18px',
              borderRadius: '9999px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              color: '#94a3b8',
              fontSize: '12.5px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 15px rgba(0, 0, 0, 0.4)'
            }}
            onMouseOver={e => {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.6)';
              e.currentTarget.style.background = 'rgba(56, 189, 248, 0.08)';
            }}
            onMouseOut={e => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.25)';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
            }}
          >
            <Search size={13} style={{ color: '#38bdf8' }} />
            <span>Tìm kiếm nhanh 14+ tính năng...</span>
            <span style={{
              fontSize: '10.5px',
              fontFamily: 'monospace',
              padding: '2px 6px',
              borderRadius: '4px',
              background: 'rgba(255, 255, 255, 0.08)',
              color: '#cbd5e1',
              fontWeight: 700
            }}>
              Ctrl K
            </span>
          </button>
        )}

        {/* Live Counters Bottom Pill */}
        <div className="hero-counters-pill" style={{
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
              onClick={() => {
                cyberAudio.playClick();
                setActiveTab('voice');
              }}
              onMouseEnter={() => cyberAudio.playHover()}
            >
              <Volume2 size={15} style={{ color: activeTab === 'voice' ? '#38bdf8' : '#94a3b8' }} />
              <span className="tab-full-label">Voice 24/7 Cloud</span>
              <span className="tab-short-label">Voice 24/7</span>
            </button>

            <button 
              type="button"
              className={`cockpit-tab-item ${activeTab === 'rpc' ? 'active' : ''}`}
              onClick={() => {
                cyberAudio.playClick();
                setActiveTab('rpc');
              }}
              onMouseEnter={() => cyberAudio.playHover()}
            >
              <Gamepad2 size={15} style={{ color: activeTab === 'rpc' ? '#a78bfa' : '#94a3b8' }} />
              <span className="tab-full-label">Custom Rich Presence</span>
              <span className="tab-short-label">Rich Presence</span>
            </button>

            <button 
              type="button"
              className={`cockpit-tab-item ${activeTab === 'matrix' ? 'active' : ''}`}
              onClick={() => {
                cyberAudio.playClick();
                setActiveTab('matrix');
              }}
              onMouseEnter={() => cyberAudio.playHover()}
            >
              <Zap size={15} style={{ color: activeTab === 'matrix' ? '#10b981' : '#94a3b8' }} />
              <span className="tab-full-label">Multi-Token Matrix</span>
              <span className="tab-short-label">Tokens</span>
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
              background: isVoiceSimActive ? 'rgba(56, 189, 248, 0.08)' : 'rgba(255, 255, 255, 0.03)',
              border: isVoiceSimActive ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: isVoiceSimActive ? 'linear-gradient(135deg, #0ea5e9, #6366f1)' : '#334155',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: isVoiceSimActive ? '0 0 18px rgba(56, 189, 248, 0.5)' : 'none',
                  transition: 'all 0.25s ease'
                }}>
                  <Volume2 size={20} color="#fff" />
                </div>
                <div>
                  <div style={{ color: '#ffffff', fontWeight: 750, fontSize: '15px' }}>
                    🔊 ❄️ Chill Voice 24/7 [noxis home Gateway]
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>Bitrate: 384 kbps</span>
                    <span>•</span>
                    <span style={{ color: isVoiceSimActive ? '#10b981' : '#f43f5e' }}>
                      {isVoiceSimActive ? `Live: ${formatTimer(voiceElapsed)}` : 'Đã ngắt kết nối'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls: Join / Leave & Audio Equalizer */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                {isVoiceSimActive && (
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
                )}

                <button
                  type="button"
                  onClick={handleToggleVoiceSim}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    border: 'none',
                    background: isVoiceSimActive ? 'rgba(244, 63, 94, 0.2)' : 'linear-gradient(135deg, #10b981, #059669)',
                    color: isVoiceSimActive ? '#f43f5e' : '#ffffff',
                    boxShadow: isVoiceSimActive ? 'none' : '0 0 15px rgba(16, 185, 129, 0.4)'
                  }}
                >
                  {isVoiceSimActive ? <Square size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                  <span>{isVoiceSimActive ? 'Thử Ngắt Voice' : 'Thử Kết Nối Voice'}</span>
                </button>
              </div>
            </div>

            {/* Token Avatars inside Voice Channel */}
            <div className="discord-mockup-wrap">
              <div className="discord-user-item">
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className={isVoiceSimActive && !isSimMuted ? "discord-speaking-ring" : ""} style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    padding: 2,
                    background: isVoiceSimActive && !isSimMuted ? '#10b981' : 'transparent',
                    boxShadow: isVoiceSimActive && !isSimMuted ? '0 0 14px #10b981' : 'none'
                  }}>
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
                    <div style={{ color: isVoiceSimActive ? '#10b981' : '#64748b', fontSize: '11.5px' }}>
                      {isVoiceSimActive ? (isSimMuted ? 'Micro đang tắt' : 'Đang truyền phát âm thanh • Ping 16ms') : 'Đang chờ kết nối...'}
                    </div>
                  </div>
                </div>

                {/* Interactive Mute / Deafen buttons */}
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button 
                    type="button"
                    onClick={handleToggleDeafen}
                    style={{ 
                      background: isSimDeafened ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255,255,255,0.06)', 
                      border: isSimDeafened ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                      padding: '5px 10px', 
                      borderRadius: '8px', 
                      fontSize: '11.5px', 
                      color: isSimDeafened ? '#f43f5e' : '#e2e8f0', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                    title="Bấm để thử nghiệm bật/tắt Điếc (Deafen)"
                  >
                    <VolumeX size={13} color={isSimDeafened ? "#f43f5e" : "#94a3b8"} />
                    <span>{isSimDeafened ? 'Deafened' : 'Undeaf'}</span>
                  </button>

                  <button 
                    type="button"
                    onClick={handleToggleMute}
                    style={{ 
                      background: isSimMuted ? 'rgba(244, 63, 94, 0.2)' : 'rgba(255,255,255,0.06)', 
                      border: isSimMuted ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                      padding: '5px 10px', 
                      borderRadius: '8px', 
                      fontSize: '11.5px', 
                      color: isSimMuted ? '#f43f5e' : '#e2e8f0', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                    title="Bấm để thử nghiệm bật/tắt Mute"
                  >
                    <MicOff size={13} color={isSimMuted ? "#f43f5e" : "#94a3b8"} />
                    <span>{isSimMuted ? 'Muted' : 'Unmute'}</span>
                  </button>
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
            {/* Quick RPC Presets Switcher */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Mẫu hoạt động:</span>
              {rpcPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    cyberAudio.playClick();
                    setSelectedPreset(preset);
                    setCustomGameName('');
                  }}
                  style={{
                    padding: '5px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: selectedPreset.id === preset.id && !customGameName ? 'rgba(168, 85, 247, 0.25)' : 'rgba(255, 255, 255, 0.04)',
                    color: selectedPreset.id === preset.id && !customGameName ? '#c084fc' : '#94a3b8',
                    border: selectedPreset.id === preset.id && !customGameName ? '1px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)'
                  }}
                >
                  {preset.name.split('//')[0]}
                </button>
              ))}
            </div>

            {/* Simulated Discord Rich Presence Card */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(30, 27, 75, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)',
              border: '1px solid rgba(167, 139, 250, 0.35)',
              borderRadius: '16px',
              padding: '18px',
              display: 'flex',
              gap: '16px',
              alignItems: 'center',
              flexWrap: 'wrap',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6)'
            }}>
              <div style={{ position: 'relative' }}>
                <img 
                  src={selectedPreset.icon} 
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
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: '#a78bfa', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    {selectedPreset.type}
                  </span>
                  <span style={{ fontSize: '9.5px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', padding: '1px 6px', borderRadius: '4px', fontWeight: 700 }}>
                    {selectedPreset.badge}
                  </span>
                </div>

                <div style={{ color: '#ffffff', fontWeight: 800, fontSize: '17px', margin: '2px 0 4px' }}>
                  {customGameName || selectedPreset.name}
                </div>
                <div style={{ color: '#cbd5e1', fontSize: '13px' }}>
                  {selectedPreset.details}
                </div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                  {selectedPreset.state}
                </div>
                <div style={{ color: '#38bdf8', fontSize: '12px', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock size={12} color="#38bdf8" />
                  <span style={{ fontFamily: 'monospace' }}>{formatTimer(rpcElapsed)} elapsed</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <button 
                  type="button" 
                  onClick={() => cyberAudio.playClick()} 
                  className="btn-glow-primary" 
                  style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '8px' }}
                >
                  Xem Profile Discord
                </button>
                <button 
                  type="button" 
                  onClick={() => cyberAudio.playClick()} 
                  className="btn-glow-ghost" 
                  style={{ padding: '8px 16px', fontSize: '12px', borderRadius: '8px' }}
                >
                  Tham Gia Cùng Bạn Bè
                </button>
              </div>
            </div>

            {/* Inline Custom Title Live Tester */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap' }}>Tự gõ tên hoạt động:</span>
              <input
                type="text"
                value={customGameName}
                onChange={e => setCustomGameName(e.target.value)}
                placeholder="Gõ thử tên game / ứng dụng của bạn..."
                className="neya-input mono"
                style={{ fontSize: '12px', padding: '6px 12px', flex: 1 }}
              />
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
