import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  Menu, 
  X, 
  Sparkles, 
  Volume2, 
  VolumeX,
  Gamepad2, 
  Users, 
  HelpCircle, 
  ShieldCheck, 
  ArrowRight, 
  Zap, 
  Coins, 
  Search 
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';
import { cyberAudio } from '../utils/cyberAudio';

export default function Navbar({ user, onNavigate, activeTab, onToggleMobileSidebar, onOpenPalette }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(cyberAudio.isSoundEnabled());

  const handleToggleSound = () => {
    const nextState = cyberAudio.toggleSound();
    setSoundEnabled(nextState);
  };

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (activeTab === 'landing') {
      document.body.classList.add('view-landing');
    } else {
      document.body.classList.remove('view-landing');
    }
  }, [activeTab]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Trang chủ', id: 'landing', icon: <Zap size={14} /> },
    { label: 'Tính năng', href: '#features', icon: <Sparkles size={14} /> },
    { label: 'Rich Presence', href: '#showcase', icon: <Gamepad2 size={14} /> },
    { label: 'Máy chủ đối tác', href: '#partners', icon: <Users size={14} /> },
    { label: 'Hỏi đáp (FAQ)', href: '#faq', icon: <HelpCircle size={14} /> }
  ];

  const handleLinkClick = (link) => {
    setMobileMenuOpen(false);
    if (link.id) {
      onNavigate(link.id);
    } else if (link.href) {
      if (activeTab !== 'landing') {
        onNavigate('landing');
        setTimeout(() => {
          const el = document.querySelector(link.href);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      } else {
        const el = document.querySelector(link.href);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      <header className={`topbar-header ${scrolled ? 'is-scrolled' : ''}`} style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--header-height, 64px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 5%',
        background: scrolled ? 'rgba(7, 10, 18, 0.92)' : 'rgba(7, 10, 18, 0.75)',
        backdropFilter: 'blur(24px) saturate(160%)',
        WebkitBackdropFilter: 'blur(24px) saturate(160%)',
        borderBottom: '1px solid rgba(56, 189, 248, 0.15)',
        boxShadow: scrolled ? '0 10px 30px rgba(0, 0, 0, 0.7)' : '0 4px 20px rgba(0, 0, 0, 0.4)',
        transition: 'all 0.25s ease'
      }}>
        {/* Left: Brand & Mobile Sidebar Toggle (if in dashboard) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {user && activeTab !== 'landing' && onToggleMobileSidebar && (
            <button 
              type="button"
              onClick={onToggleMobileSidebar}
              className="mobile-toggle-btn btn-neya btn-neya-ghost"
              style={{ padding: '6px 9px', fontSize: '12px', borderRadius: '8px' }}
              title="Mở thanh điều hướng"
            >
              <Menu size={16} />
            </button>
          )}

          <div 
            onClick={() => onNavigate('landing')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
          >
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'linear-gradient(135deg, rgba(56, 189, 248, 0.25) 0%, rgba(99, 102, 241, 0.15) 100%)',
              border: '1px solid rgba(56, 189, 248, 0.45)',
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 0 15px rgba(56, 189, 248, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
                <line x1="12" y1="22" x2="12" y2="15.5"></line>
                <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
              </svg>
            </div>
            <div>
              <span style={{ fontWeight: 900, fontSize: '16px', letterSpacing: '-0.03em', color: '#ffffff' }}>
                TDINTASKED
              </span>
              <span style={{ 
                color: '#38bdf8', 
                fontSize: '11px', 
                marginLeft: '4px', 
                fontWeight: 800,
                padding: '1px 5px',
                borderRadius: '4px',
                background: 'rgba(56, 189, 248, 0.12)',
                border: '1px solid rgba(56, 189, 248, 0.3)'
              }}>
                OS
              </span>
            </div>
          </div>
        </div>

        {/* Center: Desktop Navigation Links (when on landing page) */}
        {activeTab === 'landing' && (
          <nav className="desktop-nav-menu">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              {navLinks.map((link, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    cyberAudio.playClick();
                    handleLinkClick(link);
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#94a3b8',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    padding: '8px 14px',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  onMouseEnter={(e) => {
                    cyberAudio.playHover();
                    e.currentTarget.style.color = '#ffffff';
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = '#94a3b8';
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  {link.label}
                </button>
              ))}
            </div>
          </nav>
        )}

        {/* Right: Quick CTA Buttons & Mobile Drawer Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {onOpenPalette && (
            <button
              type="button"
              onClick={() => {
                cyberAudio.playClick();
                onOpenPalette();
              }}
              className="desktop-search-pill"
              title="Mở bảng lệnh nhanh (Ctrl + K)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#94a3b8',
                fontSize: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                cyberAudio.playHover();
                e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.4)';
                e.currentTarget.style.color = '#ffffff';
                e.currentTarget.style.background = 'rgba(56, 189, 248, 0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = '#94a3b8';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
              }}
            >
              <Search size={13} style={{ color: '#38bdf8' }} />
              <span className="search-pill-text">Tìm nhanh</span>
              <kbd className="kbd-shortcut" style={{
                fontSize: '10px',
                padding: '1px 5px',
                borderRadius: '4px',
                background: 'rgba(0, 0, 0, 0.4)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#cbd5e1',
                fontFamily: 'monospace'
              }}>Ctrl K</kbd>
            </button>
          )}

          {/* Sci-Fi Web Audio SFX Toggle */}
          <button
            type="button"
            onClick={handleToggleSound}
            className="btn-sound-toggle"
            title={soundEnabled ? 'Tắt âm thanh hiệu ứng (Mute SFX)' : 'Bật âm thanh hiệu ứng (Enable SFX)'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: soundEnabled ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.04)',
              border: `1px solid ${soundEnabled ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.08)'}`,
              color: soundEnabled ? '#38bdf8' : '#64748b',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => {
              cyberAudio.playHover();
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
            }}
          >
            {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 10px',
                borderRadius: '9999px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '12px',
                color: '#fbbf24',
                fontFamily: 'var(--font-mono, monospace)'
              }}>
                <Coins size={13} />
                <span>{user.points || 0} pts</span>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="btn-glow-primary"
                style={{ 
                  padding: '7px 16px', 
                  fontSize: '13px', 
                  borderRadius: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  cursor: 'pointer'
                }}
              >
                <span>Bảng Điều Khiển</span>
                <ArrowRight size={14} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <a
                href={resolveBackendUrl('/auth/discord')}
                className="btn-glow-primary nav-login-btn"
                style={{ 
                  padding: '7px 18px', 
                  fontSize: '13px', 
                  borderRadius: '10px', 
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  cursor: 'pointer',
                  fontWeight: 700
                }}
              >
                <span>Đăng nhập</span>
                <ArrowRight size={14} />
              </a>

              {/* Mobile Landing Hamburger Toggle */}
              {activeTab === 'landing' && (
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(prev => !prev)}
                  className="mobile-landing-menu-btn btn-neya btn-neya-ghost"
                  style={{ padding: '6px 9px', borderRadius: '8px' }}
                  title="Menu trang"
                >
                  {mobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Sliding Glass Drawer (for landing navigation) */}
      {mobileMenuOpen && (
        <div style={{
          position: 'fixed',
          top: 'var(--header-height, 64px)',
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(5, 7, 13, 0.96)',
          backdropFilter: 'blur(28px)',
          WebkitBackdropFilter: 'blur(28px)',
          zIndex: 99,
          padding: '20px 16px calc(24px + env(safe-area-inset-bottom, 16px)) 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          borderBottom: '1px solid rgba(56, 189, 248, 0.2)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
            ĐIỀU HƯỚNG TRANG WEB
          </div>

          {onOpenPalette && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPalette();
              }}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                color: '#38bdf8',
                fontSize: '14.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                marginBottom: '4px',
                textAlign: 'left'
              }}
            >
              <Search size={16} />
              <span>Tìm nhanh tính năng...</span>
            </button>
          )}

          {navLinks.map((link, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleLinkClick(link)}
              style={{
                width: '100%',
                padding: '12px 16px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                color: '#f8fafc',
                fontSize: '15px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                textAlign: 'left'
              }}
            >
              <span style={{ color: '#38bdf8' }}>{link.icon}</span>
              <span>{link.label}</span>
            </button>
          ))}

          <div style={{ marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <a
              href={resolveBackendUrl('/auth/discord')}
              className="btn-glow-primary"
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '12px',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                textDecoration: 'none',
                fontWeight: 700,
                fontSize: '15px'
              }}
            >
              <span>Đăng nhập Discord ngay</span>
              <ArrowRight size={16} />
            </a>
          </div>
        </div>
      )}
    </>
  );
}
