import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  Volume2, 
  Sparkles, 
  Key, 
  Repeat, 
  Shield, 
  Terminal, 
  Radio, 
  Bot, 
  FileCode, 
  Zap, 
  ExternalLink,
  X,
  ArrowRight,
  Command,
  Coins
} from 'lucide-react';
import { cyberAudio } from '../utils/cyberAudio';

export default function CommandPaletteModal({ isOpen, onClose, onSelectAction, user }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const commandItems = [
    {
      id: 'voice',
      title: 'Treo Voice 24/7 Vĩnh Cửu',
      category: 'CORE SERVICES',
      desc: 'Giữ kết nối Voice phòng thoại 24/7 không bao giờ dis',
      icon: <Volume2 size={18} style={{ color: '#38bdf8' }} />,
      badge: 'FREE'
    },
    {
      id: 'status',
      title: 'Custom Rich Presence Studio',
      category: 'CORE SERVICES',
      desc: 'Giả lập kính VR Meta Quest, chơi game ảo, Spotify sync',
      icon: <Sparkles size={18} style={{ color: '#a855f7' }} />,
      badge: 'POPULAR'
    },
    {
      id: 'tokens',
      title: 'Kho Quản Lý Token Tập Trung',
      category: 'CORE SERVICES',
      desc: 'Nạp token hàng loạt .txt, phân loại User / Bot, kiểm tra sống chết',
      icon: <Key size={18} style={{ color: '#10b981' }} />,
      badge: 'PRO'
    },
    {
      id: 'ngon',
      title: 'Treo Trụ & Treo Ngôn Auto Chat',
      category: 'AUTOMATION',
      desc: 'Tự động gửi câu ngôn luân phiên, delay thông minh chống spam',
      icon: <Repeat size={18} style={{ color: '#f59e0b' }} />,
      badge: 'VIP'
    },
    {
      id: 'checker',
      title: 'Token Informater Pro (Checker)',
      category: 'CORE SERVICES',
      desc: 'Trích xuất thông tin hồ sơ, avatar, cờ huy hiệu, số điện thoại & Nitro',
      icon: <Radio size={18} style={{ color: '#06b6d4' }} />,
      badge: 'FAST'
    },
    {
      id: 'obfuscator',
      title: 'Python Obfuscator & Code Beautifier',
      category: 'SECURITY',
      desc: 'Mã hóa code Python chống dịch ngược, anti-debug đa lớp',
      icon: <FileCode size={18} style={{ color: '#ec4899' }} />,
      badge: 'NEW'
    },
    {
      id: 'sniper',
      title: 'Username Sniper Proxy',
      category: 'SECURITY',
      desc: 'Săn tag và username Discord hiếm với tốc độ phản hồi mili-giây',
      icon: <Shield size={18} style={{ color: '#ef4444' }} />,
      badge: 'TURBO'
    },
    {
      id: 'scraper',
      title: 'Server Member Scraper',
      category: 'AUTOMATION',
      desc: 'Quét và trích xuất danh sách ID thành viên máy chủ Discord',
      icon: <Bot size={18} style={{ color: '#8b5cf6' }} />,
      badge: 'TOOL'
    },
    {
      id: 'changer',
      title: 'Token Changer Hub',
      category: 'CORE SERVICES',
      desc: 'Đổi mật khẩu và tái sinh token Discord an toàn bảo mật',
      icon: <Zap size={18} style={{ color: '#10b981' }} />,
      badge: 'SAFE'
    },
    {
      id: 'console',
      title: 'Live Terminal Console Logs',
      category: 'SYSTEM',
      desc: 'Xem nhật ký kết nối Gateway WebSocket và tín hiệu Voice trực tiếp',
      icon: <Terminal size={18} style={{ color: '#38bdf8' }} />,
      badge: 'LOGS'
    },
    {
      id: 'credits',
      title: 'Nạp Điểm & Điểm Thưởng (Points)',
      category: 'BILLING',
      desc: 'Xem số dư điểm, vượt link nhận points hoặc nâng cấp gói',
      icon: <Coins size={18} style={{ color: '#fbbf24' }} />,
      badge: '+PTS'
    }
  ];

  const filteredItems = commandItems.filter(item => {
    const q = query.toLowerCase().trim();
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      cyberAudio.playHover();
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd+K do App.jsx xử lý (chỉ một nơi đăng ký phím tắt, tránh mở/đóng chồng nhau).
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        return;
      }

      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        cyberAudio.playHover();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredItems.length));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cyberAudio.playHover();
        setSelectedIndex(prev => (prev - 1 + filteredItems.length) % Math.max(1, filteredItems.length));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredItems[selectedIndex]) {
          cyberAudio.playClick();
          onSelectAction(filteredItems[selectedIndex].id);
          onClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredItems, onClose, onSelectAction]);

  if (!isOpen) return null;

  return (
    <div 
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(5, 7, 13, 0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: 'clamp(20px, 8vh, 80px) 12px 20px',
        animation: 'fadeIn 0.15s ease-out'
      }}
    >
      <div 
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '640px',
          background: 'linear-gradient(160deg, rgba(15, 23, 42, 0.95) 0%, rgba(9, 11, 18, 0.98) 100%)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          borderRadius: '20px',
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.95), 0 0 40px rgba(56, 189, 248, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
          overflow: 'hidden'
        }}
      >
        {/* Search Bar Input */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
          background: 'rgba(255, 255, 255, 0.02)'
        }}>
          <Search size={20} style={{ color: '#38bdf8', flexShrink: 0 }} />
          <input 
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedIndex(0); }}
            placeholder="Tìm nhanh tính năng..."
            style={{
              width: '100%',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: '#ffffff',
              fontSize: '16px',
              fontFamily: 'inherit',
              fontWeight: 500
            }}
          />
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '8px',
              padding: '6px',
              color: '#cbd5e1',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
            title="Đóng (ESC)"
          >
            <X size={16} />
          </button>
        </div>

        {/* Command Items List */}
        <div style={{ maxHeight: '380px', overflowY: 'auto', padding: '8px' }}>
          {filteredItems.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#64748b', fontSize: '14px' }}>
              Không tìm thấy tính năng nào khớp với từ khóa "{query}"
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => {
                    cyberAudio.playClick();
                    onSelectAction(item.id);
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    padding: '12px 14px',
                    borderRadius: '12px',
                    background: isSelected ? 'rgba(56, 189, 248, 0.12)' : 'transparent',
                    border: isSelected ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '10px',
                      background: 'rgba(255, 255, 255, 0.04)',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}>
                      {item.icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '14px', fontWeight: 700, color: isSelected ? '#ffffff' : '#e2e8f0' }}>
                          {item.title}
                        </span>
                        <span style={{
                          fontSize: '9.5px',
                          fontWeight: 800,
                          padding: '1px 6px',
                          borderRadius: '4px',
                          background: 'rgba(56, 189, 248, 0.15)',
                          color: '#38bdf8',
                          letterSpacing: '0.04em'
                        }}>
                          {item.badge}
                        </span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '2px' }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>

                  <ArrowRight size={15} style={{ color: isSelected ? '#38bdf8' : '#64748b', opacity: isSelected ? 1 : 0.4 }} />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div style={{
          padding: '10px 18px',
          background: 'rgba(0, 0, 0, 0.4)',
          borderTop: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '11px',
          color: '#64748b'
        }}>
          <div style={{ display: 'flex', gap: '12px' }}>
            <span>↑↓ để di chuyển</span>
            <span>↵ để chọn</span>
          </div>
          <span style={{ color: '#38bdf8', fontWeight: 600 }}>TDINTASKED SPOTLIGHT SEARCH</span>
        </div>
      </div>
    </div>
  );
}
