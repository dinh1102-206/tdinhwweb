import React, { useEffect } from 'react';
import { 
  Terminal, 
  Menu, 
  Coins, 
  Zap, 
  ArrowRight, 
  LogOut 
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

  return (
    <nav style={{
      position: 'fixed',
      top: '12px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '94%',
      maxWidth: '1360px',
      height: '54px',
      zIndex: 100,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      background: 'rgba(5, 6, 8, 0.82)',
      backdropFilter: 'blur(18px)',
      WebkitBackdropFilter: 'blur(18px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '10px',
      boxShadow: '0 8px 30px rgba(0, 0, 0, 0.55)'
    }}>
      {/* Brand Logo & Mobile Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user && onToggleMobileSidebar && (
          <button 
            type="button"
            onClick={onToggleMobileSidebar}
            className="mobile-toggle-btn btn-neya btn-neya-ghost"
            style={{ padding: '5px 8px', fontSize: '13px', borderRadius: '6px' }}
            title="Mở menu"
          >
            <Menu size={15} />
          </button>
        )}
        <div 
          onClick={() => onNavigate('landing')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
        >
          <div style={{
            width: '26px',
            height: '26px',
            borderRadius: '6px',
            background: 'linear-gradient(135deg, rgba(56,189,248,0.15) 0%, rgba(99,102,241,0.15) 100%)',
            border: '1px solid rgba(56,189,248,0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Terminal size={14} color="#38bdf8" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontWeight: 800, fontSize: '15px', letterSpacing: '-0.02em', color: '#f8fafc' }}>
              tdintasked<span style={{ color: '#38bdf8' }}>.</span>
            </span>
            <span style={{ fontSize: '8px', color: '#64748b', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginTop: '-3px' }}>
              tdinh system
            </span>
          </div>
        </div>
      </div>

      {/* Nav Links */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', fontSize: '12px', fontWeight: 600, letterSpacing: '0.02em' }}>
        <span 
          onClick={() => onNavigate('landing')} 
          style={{ cursor: 'pointer', color: activeTab === 'landing' ? '#38bdf8' : '#94a3b8', transition: 'color 0.15s ease' }}
        >
          Trang chủ
        </span>
        <span 
          onClick={() => onNavigate(user ? 'dashboard' : 'landing')} 
          style={{ cursor: 'pointer', color: activeTab === 'dashboard' ? '#38bdf8' : '#94a3b8', transition: 'color 0.15s ease' }}
        >
          Bảng điều khiển
        </span>
      </div>

      {/* Auth Actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {user ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* Credit Badge */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              padding: '4px 10px',
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.22)',
              borderRadius: '7px',
              fontSize: '11px',
              fontWeight: 700,
              color: '#fbbf24'
            }}>
              <Coins size={12} color="#fbbf24" />
              <span>{user.credits ?? 0} cr</span>
            </div>

            {/* User Mini Profile Chip */}
            <div 
              onClick={() => onNavigate('dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                padding: '3px 9px 3px 4px',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '7px',
                cursor: 'pointer',
                transition: 'border-color 0.15s ease'
              }}
              title="Vào bảng điều khiển"
            >
              <img 
                src={user.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                alt="Avatar" 
                style={{ width: '22px', height: '22px', borderRadius: '4px' }}
              />
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc' }}>
                {user.customNick || user.username}
              </span>
            </div>

            {/* Log Out Button */}
            <button
              type="button"
              onClick={handleLogoutClick}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '5px 10px', fontSize: '11px', borderRadius: '7px', color: '#94a3b8' }}
              title="Đăng xuất khỏi hệ thống"
            >
              <LogOut size={12} />
              <span>Đăng xuất</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <a 
              href="/auth/demo"
              className="btn-neya btn-neya-ghost"
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px', color: '#00f2fe' }}
              title="Vào xem Dashboard ngay trên localhost"
            >
              <Zap size={13} /> Demo Admin
            </a>
            <a 
              href="/auth/demo-user"
              className="btn-neya btn-neya-ghost"
              style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px', color: '#f59e0b' }}
              title="Vào xem tài khoản thường (Khóa tính năng)"
            >
              Test Khóa Link4M
            </a>
            <a 
              href={resolveBackendUrl('/auth/discord')} 
              className="btn-neya btn-neya-discord"
              style={{ padding: '6px 16px', fontSize: '12px', borderRadius: '8px' }}
            >
              <svg width="14" height="11" viewBox="0 0 127.14 96.36" fill="currentColor" style={{ marginRight: '6px' }}>
                <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
              </svg>
              Discord
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}
