import React, { useEffect } from 'react';
import { 
  Terminal, 
  Menu
} from 'lucide-react';

export default function Navbar({ user, onNavigate, activeTab, onToggleMobileSidebar }) {
  useEffect(() => {
    if (activeTab === 'landing') {
      document.body.classList.add('view-landing');
    }
  }, [activeTab]);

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
            width: '26px',
            height: '26px',
            borderRadius: '7px',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.03) 100%)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 4px 12px rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
              <line x1="12" y1="22" x2="12" y2="15.5"></line>
              <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
            </svg>
          </div>
          <span style={{ fontWeight: 800, fontSize: '15px', letterSpacing: '-0.03em', color: '#f8fafc' }}>
            TDINTASKED<span style={{ color: '#94a3b8', fontSize: '12px', marginLeft: '2px', fontWeight: 600 }}>OS</span>
          </span>
        </div>
      </div>

      {/* Góc trên bên phải: Nút hành động nhanh */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {user ? (
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="btn-glow-primary"
            style={{ padding: '6px 14px', fontSize: '12px', borderRadius: '8px' }}
          >
            Vào Bảng Điều Khiển
          </button>
        ) : (
          <a
            href="/auth/discord"
            className="btn-glow-primary"
            style={{ 
              padding: '6px 14px', 
              fontSize: '12px', 
              borderRadius: '8px', 
              textDecoration: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <span>Đăng nhập</span>
            <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </header>
  );
}
