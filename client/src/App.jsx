import React, { useState, useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import SecurityGuard from './components/SecurityGuard';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import Dashboard from './components/Dashboard';
import './styles/neya-theme.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [activeView, setActiveView] = useState('landing');
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/me');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setActiveView('dashboard');
      } else {
        setUser(null);
        setActiveView('landing');
      }
    } catch (_) {
      setUser(null);
      setActiveView('landing');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();

    // Check for login errors in URL
    const params = new URLSearchParams(window.location.search);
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
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } catch (_) {}
    setUser(null);
    setActiveView('landing');
    window.location.href = '/';
  };

  return (
    <div>
      <SecurityGuard />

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
        onNavigate={(view) => {
          if (view === 'dashboard' && !user) {
            window.location.href = '/auth/discord';
            return;
          }
          setActiveView(view);
        }} 
        activeTab={activeView}
        onToggleMobileSidebar={() => setMobileSidebarOpen(prev => !prev)}
        onLogout={handleLogout}
      />

      {/* View Switcher */}
      {activeView === 'landing' || !user ? (
        <>
          <Hero onGetStarted={() => {
            if (user) setActiveView('dashboard');
            else window.location.href = '/auth/discord';
          }} />
          <Features onNavigate={(view) => {
            if (view === 'dashboard' && !user) {
              window.location.href = '/auth/discord';
              return;
            }
            setActiveView(view);
          }} />
        </>
      ) : (
        <Dashboard 
          user={user} 
          onRefreshUser={fetchUser} 
          onLogout={handleLogout}
          mobileSidebarOpen={mobileSidebarOpen}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
        />
      )}
    </div>
  );
}
