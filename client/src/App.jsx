import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, X, Server, Check } from 'lucide-react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Dashboard from './components/Dashboard';
import RpcShowcaseSection from './components/RpcShowcaseSection';
import PartnerServersSection from './components/PartnerServersSection';
import TermsOfService from './components/TermsOfService';
import PrivacyPolicy from './components/PrivacyPolicy';
import Footer from './components/Footer';
import FaqSection from './components/FaqSection';
import CursorFollower from './components/CursorFollower';
import CyberCanvas from './components/CyberCanvas';
import CommandPaletteModal from './components/CommandPaletteModal';
import ProfileComparisonSection from './components/ProfileComparisonSection';
import SecurityGuard from './components/SecurityGuard';
import { getBackendBase, setBackendBase, isHostedOnPages, resolveBackendUrl } from './utils/backendConfig';
import { parseCurrentRoute, updateUrl } from './utils/router';
import './styles/neya-theme.css';
import './styles/winter-polish.css';
import './styles/dark-theme.css';
import './styles/hero-centerpiece.css';
import './styles/obsidian-luxury.css';
export default function App() {
  const initialRoute = parseCurrentRoute();
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState(initialRoute.view);
  const [activeTab, setActiveTab] = useState(initialRoute.tab);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [backendInput, setBackendInput] = useState(getBackendBase());
  const isPages = isHostedOnPages();
  const videoRef = useRef(null);
  const videoDashboardRef = useRef(null);

  const isDashboard = (activeView === 'dashboard' && Boolean(user)) || (loading && initialRoute.view === 'dashboard');

  // Guarantee seamless background video autoplay across all browsers
  useEffect(() => {
    const playBoth = () => {
      [videoRef.current, videoDashboardRef.current].forEach((v) => {
        if (v) {
          v.defaultMuted = true;
          v.muted = true;
          const promise = v.play();
          if (promise !== undefined) {
            promise.catch(() => {});
          }
        }
      });
    };

    playBoth();

    // Fallback: trigger playback on user touch/click anywhere on document
    const handleFirstInteraction = () => {
      playBoth();
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener('click', handleFirstInteraction);
      window.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);

  // Ensure active view's video is playing on navigation switch
  useEffect(() => {
    if (isDashboard) {
      if (videoDashboardRef.current) {
        videoDashboardRef.current.play().catch(() => {});
      }
    } else {
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    }
  }, [isDashboard]);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        if (data && data.authToken) {
          localStorage.setItem('td_auth_token', data.authToken);
        }
        setUser(data);
        const currentRoute = parseCurrentRoute();
        const targetView = currentRoute.view;
        const targetTab = currentRoute.tab || 'tokens';
        setActiveView(targetView);
        setActiveTab(targetTab);
        updateUrl(targetView, targetTab);
        return;
      }

      // If /api/me returned 401 but we have a stored td_auth_token, try recovering session
      const savedToken = localStorage.getItem('td_auth_token');
      if (savedToken) {
        try {
          const recRes = await fetch('/api/auth/recover', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: savedToken })
          });
          if (recRes.ok) {
            const recData = await recRes.json();
            if (recData && recData.user) {
              setUser(recData.user);
              const currentRoute = parseCurrentRoute();
              const targetView = currentRoute.view;
              const targetTab = currentRoute.tab || 'tokens';
              setActiveView(targetView);
              setActiveTab(targetTab);
              updateUrl(targetView, targetTab);
              return;
            }
          }
        } catch (_) {}
      }

      setUser(null);
      setActiveView('landing');
      updateUrl('landing');
    } catch (_) {
      setUser(null);
      setActiveView('landing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // 1. Check for login token passed via URL (e.g. from OAuth2 callback or demo login)
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get('token');
    if (tokenParam) {
      localStorage.setItem('td_auth_token', tokenParam.trim());
      params.delete('token');
      const cleanSearch = params.toString() ? `?${params.toString()}` : '';
      window.history.replaceState({}, document.title, `${window.location.pathname}${cleanSearch}${window.location.hash}`);
    }

    fetchUser();

    const handlePopState = () => {
      const route = parseCurrentRoute();
      setActiveView(route.view);
      if (route.tab) setActiveTab(route.tab);
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);

    // Check for login errors in URL
    const err = params.get('error');
    if (err) {
      const errMap = {
        missing_code: 'Không nhận được mã xác thực từ Discord.',
        token_exchange_failed: 'Lỗi trao đổi token xác thực với máy chủ Discord.',
        user_fetch_failed: 'Không lấy được thông tin hồ sơ tài khoản Discord.',
        server_error: 'Lỗi máy chủ trong quá trình xử lý OAuth2.'
      };
      setAuthError(errMap[err] || `Đăng nhập thất bại: ${err}`);
      // Clean query string from browser URL
      window.history.replaceState({}, document.title, window.location.pathname);
    }

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  // Global Shortcut: Ctrl+K / Cmd+K to open Command Palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectView = (view, tab) => {
    if (view === 'dashboard' && !user) {
      window.location.href = '/auth/discord';
      return;
    }
    const nextTab = tab || (view === 'dashboard' ? (activeTab || 'tokens') : '');
    setActiveView(view);
    if (nextTab) setActiveTab(nextTab);
    updateUrl(view, nextTab);
  };

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setActiveView('dashboard');
    updateUrl('dashboard', tab);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (_) {}
    localStorage.removeItem('td_auth_token');
    setUser(null);
    setActiveView('landing');
    updateUrl('landing');
    window.location.href = '/';
  };

  return (
    <div>
      {/* Anti-Steal & Anti-Skid Security Shield */}
      <SecurityGuard />

      {/* Vệt bụi sao li ti tối giản theo chuyển động chuột (Không có vòng tròn) */}
      <CursorFollower />

      {/* Cyber Constellation Particle Network (60fps Canvas) */}
      <CyberCanvas />

      {/* Command Palette Modal (Ctrl + K / Raycast Spotlight) */}
      <CommandPaletteModal
        isOpen={isPaletteOpen}
        onClose={() => setIsPaletteOpen(false)}
        onSelectAction={(actionId) => {
          setIsPaletteOpen(false);
          if (actionId === 'landing') {
            handleSelectView('landing');
          } else {
            handleSelectView('dashboard', actionId);
          }
        }}
        user={user}
      />

      {/* Background Container & Landing Ambient Lighting */}
      <div className="app-bg-solid-wrapper">
        <div className="app-bg-solid" />

        {/* Ánh sáng nền đa tầng cho Landing Page */}
        {!isDashboard && (
          <div className="landing-ambient-lights" aria-hidden="true">
            <div className="landing-light-spotlight" />
            <div className="landing-aurora-orb landing-orb-cyan" />
            <div className="landing-aurora-orb landing-orb-purple" />
            <div className="landing-aurora-orb landing-orb-blue" />
            <div className="landing-aurora-orb landing-orb-emerald" />
            <div className="landing-light-horizon" />
            <div className="landing-light-grid" />
          </div>
        )}
      </div>

      {isDashboard && <div className="app-bg-overlay dashboard-overlay" />}

      {/* Main App Content (Layered above video & overlay) */}
      <div className="app-content-container" style={{ position: 'relative', zIndex: 2 }}>

      {/* Auth Error Notification Banner */}
      {authError && (
        <div style={{
          position: 'fixed',
          top: '75px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 9999,
          background: 'rgba(255, 75, 43, 0.92)',
          backdropFilter: 'blur(10px)',
          color: '#ffffff',
          padding: '10px 20px',
          borderRadius: '8px',
          boxShadow: '0 8px 30px rgba(255, 75, 43, 0.4)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          fontSize: '13px',
          fontWeight: 600
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={15} color="#ffffff" /> {authError}
          </span>
          <button 
            onClick={() => setAuthError('')}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Top Navbar */}
      <Navbar 
        user={user} 
        onNavigate={(view) => handleSelectView(view)} 
        activeTab={activeView}
        onToggleMobileSidebar={() => setMobileSidebarOpen(prev => !prev)}
        onLogout={handleLogout}
        onOpenPalette={() => setIsPaletteOpen(true)}
      />

      {/* View Switcher */}
      {activeView === 'terms' ? (
        <TermsOfService onBack={() => handleSelectView(user ? 'dashboard' : 'landing')} />
      ) : activeView === 'privacy' ? (
        <PrivacyPolicy onBack={() => handleSelectView(user ? 'dashboard' : 'landing')} />
      ) : activeView === 'landing' || !user ? (
        <>
          <Hero 
            user={user} 
            onGetStarted={() => handleSelectView('dashboard')} 
            onOpenPalette={() => setIsPaletteOpen(true)}
          />
          <ProfileComparisonSection 
            onGetStarted={() => handleSelectView('dashboard')} 
          />
          <RpcShowcaseSection onGetStarted={() => handleSelectView('dashboard', 'status')} />
          <PartnerServersSection onNavigateAdmin={() => handleSelectView('dashboard', 'admin')} />
          <Features onNavigate={(view) => handleSelectView(view)} />
          <FaqSection onGetStarted={() => handleSelectView('dashboard')} />
          <Footer onNavigate={(v) => handleSelectView(v)} />
        </>
      ) : (
        <Dashboard 
          user={user} 
          onRefreshUser={fetchUser} 
          onLogout={handleLogout}
          mobileSidebarOpen={mobileSidebarOpen}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
          onToggleMobileSidebar={() => setMobileSidebarOpen(prev => !prev)}
          activeTab={activeTab}
          onSelectTab={handleSelectTab}
          onNavigateOverview={() => handleSelectView('landing')}
        />
      )}
      {/* GitHub Pages Backend Connector Widget */}
      {isPages && (
        <>
          <div style={{
            position: 'fixed',
            bottom: '16px',
            right: '16px',
            zIndex: 9999
          }}>
            <button
              type="button"
              onClick={() => setShowConfigModal(true)}
              className="btn-neya btn-neya-ghost"
              style={{
                background: 'rgba(8, 10, 15, 0.92)',
                border: '1px solid rgba(0, 242, 254, 0.4)',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6), 0 0 10px rgba(0, 242, 254, 0.2)',
                padding: '7px 12px',
                fontSize: '11px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Server size={13} style={{ color: '#00f2fe' }} />
              <span>{backendInput ? 'Backend: Connected' : '⚙️ Cấu hình Backend API'}</span>
            </button>
          </div>

          {showConfigModal && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.8)',
              backdropFilter: 'blur(8px)',
              zIndex: 10000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '16px'
            }}>
              <div className="glass-panel" style={{
                maxWidth: '460px',
                width: '100%',
                padding: '24px',
                position: 'relative'
              }}>
                <button
                  type="button"
                  onClick={() => setShowConfigModal(false)}
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    background: 'none',
                    border: 'none',
                    color: '#848e9f',
                    cursor: 'pointer'
                  }}
                >
                  <X size={18} />
                </button>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                  <Server size={18} style={{ color: '#00f2fe' }} />
                  <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc' }}>
                    Kết Nối Backend (GitHub Pages)
                  </h3>
                </div>

                <p style={{ fontSize: '12px', color: '#9ba4b5', lineHeight: 1.5, marginBottom: '16px' }}>
                  GitHub Pages chỉ chạy giao diện tĩnh (HTML/CSS/JS). Để dùng các tính năng Bot Discord, Voice 24/7, Treo ngôn, và Obfuscator, bạn hãy nhập URL của máy chủ Backend (VD: link deploy trên Render.com hoặc VPS):
                </p>

                <div style={{ marginBottom: '16px' }}>
                  <label className="neya-label">Địa chỉ Backend Server URL</label>
                  <input
                    type="url"
                    className="neya-input mono"
                    placeholder="https://tdinhwweb.onrender.com"
                    value={backendInput}
                    onChange={(e) => setBackendInput(e.target.value)}
                  />
                  <span style={{ fontSize: '10px', color: '#616a7d', marginTop: '4px', display: 'block' }}>
                    Ví dụ: https://tdinhwweb.onrender.com hoặc https://api.yourdomain.com
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    className="btn-neya btn-neya-ghost"
                    onClick={() => {
                      setBackendBase('');
                      setBackendInput('');
                      setShowConfigModal(false);
                      window.location.reload();
                    }}
                  >
                    Xóa kết nối
                  </button>
                  <button
                    type="button"
                    className="btn-neya btn-neya-cyan"
                    onClick={() => {
                      setBackendBase(backendInput);
                      setShowConfigModal(false);
                      window.location.reload();
                    }}
                  >
                    <Check size={14} /> Lưu & Áp dụng
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      </div>
    </div>
  );
}
