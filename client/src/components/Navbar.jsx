import React, { useEffect } from 'react';
import { 
  Terminal, 
  Menu, 
  Coins, 
  Zap, 
  ArrowRight, 
  LogOut,
  Shield
} from 'lucide-react';
import { resolveBackendUrl } from '../utils/backendConfig';

export default function Navbar({ user, onNavigate, activeTab, onToggleMobileSidebar, onLogout }) {
  useEffect(() => {
    if (activeTab === 'landing') {
      document.body.classList.add('view-landing');
    }
  }, [activeTab]);

  const handleLogoutClick = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/auth/logout';
    }
  };

  const isUserAdmin = user?.role === 'super_owner' || user?.role === 'admin';

  return (
    <header className="topbar-header">
      {/* Brand & Mobile Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {user && onToggleMobileSidebar && (
          <button 
            type="button"
            onClick={onToggleMobileSidebar}
            className="mobile-toggle-btn btn-neya btn-neya-ghost"
            style={{ padding: '4px 7px', fontSize: '12px' }}
            title="Mở menu"
          >
            <Menu size={14} />
          </button>
        )}
        <div 
          onClick={() => onNavigate('landing')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <div style={{
            width: '22px',
            height: '22px',
            borderRadius: '4px',
            background: '#161b22',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Terminal size={12} color="#38bdf8" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '14px', letterSpacing: '-0.02em', color: '#f8fafc' }}>
            tdintasked<span style={{ color: '#38bdf8' }}>.</span>
          </span>
        </div>
      </div>

      {/* Right Actions & Auth */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Dedicated View Switcher Button (not tab style) */}
        {activeTab === 'landing' ? (
          <button
            type="button"
            onClick={() => onNavigate(user ? 'dashboard' : 'landing')}
            className="btn-neya btn-pill"
            style={{
              padding: '6px 15px',
              fontSize: '12px',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #3f3f46 0%, #27272a 100%)',
              color: '#f4f4f5',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              boxShadow: '0 2px 10px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
          >
            <span>Bảng Điều Khiển</span>
            <ArrowRight size={12} />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onNavigate('landing')}
            className="btn-neya btn-pill btn-glow-ghost"
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#d4d4d8',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              background: 'rgba(255, 255, 255, 0.04)',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            Tổng Quan
          </button>
        )}

        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Credit & Points Indicators */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '4px 12px',
              borderRadius: '9999px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              backdropFilter: 'blur(12px)',
              fontSize: '11px',
              fontFamily: 'var(--font-mono)'
            }}>
              <span style={{ color: '#fbbf24', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                <Coins size={12} color="#fbbf24" /> {user.credits ?? 0} cr
              </span>
              <span style={{ color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 600 }}>
                💎 {user.points ?? 0} pts
              </span>
            </div>

            {/* User Chip */}
            <div 
              onClick={() => onNavigate('dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '3px 12px 3px 4px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '9999px',
                cursor: 'pointer',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.15s ease'
              }}
              title="Vào console"
            >
              <img 
                src={user.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                alt="Avatar" 
                style={{ width: '22px', height: '22px', borderRadius: '50%' }}
              />
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
                {user.customNick || user.username}
              </span>
              {isUserAdmin && (
                <span style={{
                  fontSize: '9.5px',
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: '9999px',
                  background: 'rgba(56, 189, 248, 0.15)',
                  color: '#38bdf8',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  letterSpacing: '0.04em'
                }}>
                  ROOT
                </span>
              )}
            </div>

            {/* Logout button */}
            <button
              type="button"
              onClick={handleLogoutClick}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '6px 10px', fontSize: '11.5px', color: '#94a3b8', borderRadius: '9999px' }}
              title="Đăng xuất"
            >
              <LogOut size={12} />
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a 
              href="/auth/demo"
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 14px', fontSize: '12px', color: '#38bdf8' }}
              title="Đăng nhập tài khoản Demo Root Admin"
            >
              <Zap size={12} /> Demo Admin
            </a>
            <a 
              href="/auth/demo-user"
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 14px', fontSize: '12px', color: '#f59e0b' }}
              title="Đăng nhập tài khoản Thường (Test Khóa Link4M)"
            >
              Test Khóa Link4M
            </a>
            <a 
              href={resolveBackendUrl('/auth/discord')} 
              className="btn-neya btn-pill btn-neya-discord"
              style={{ padding: '6px 16px', fontSize: '12px' }}
            >
              <svg width="14" height="11" viewBox="0 0 127.14 96.36" fill="currentColor" style={{ marginRight: '6px' }}>
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
              </svg>
              Login Discord
            </a>
          </div>
        )}
      </div>
    </header>
  );
}
