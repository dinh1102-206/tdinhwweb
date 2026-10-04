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
            width: '22px',
            height: '22px',
            borderRadius: '4px',
            background: '#161b22',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Terminal size={12} color="#ffffff" />
          </div>
          <span style={{ fontWeight: 700, fontSize: '14px', letterSpacing: '-0.02em', color: '#f8fafc' }}>
            tdintasked<span style={{ color: '#ffffff' }}>.</span>
          </span>
        </div>
      </div>

      {/* Góc trên bên phải đã được dọn sạch để không trùng lặp các nút điều hướng */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Empty for clean minimalist header */}
      </div>
    </header>
  );
}
