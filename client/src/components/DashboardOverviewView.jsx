import React from 'react';
import { 
  ArrowRight, 
  Activity
} from 'lucide-react';

export default function DashboardOverviewView({ user, sessions = [], onSelectTab }) {
  const rpcSessions = sessions.filter(s => s.customStatus || s.rpcState || s.activityName);
  const voiceSessions = sessions.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining');
  const onlineSessions = sessions.filter(s => s.state === 'online');
  const totalTokens = sessions.length;

  const statCards = [
    {
      id: 'status',
      title: 'RPC',
      count: rpcSessions.length,
      tag: 'đang chạy',
      color: '#f43f5e',
      tab: 'status'
    },
    {
      id: 'voice',
      title: 'Voice',
      count: voiceSessions.length,
      tag: 'đang chạy',
      color: '#38bdf8',
      tab: 'voice'
    },
    {
      id: 'tokens',
      title: 'Token Online',
      count: onlineSessions.length,
      tag: 'đang chạy',
      color: '#10b981',
      tab: 'tokens'
    },
    {
      id: 'autobot',
      title: 'Giveaway / Bot',
      count: 0,
      tag: 'đang chạy',
      color: '#ec4899',
      tab: 'autobot'
    },
    {
      id: 'ngon',
      title: 'Auto Quest',
      count: 0,
      tag: 'đang chạy',
      color: '#a855f7',
      tab: 'ngon'
    },
    {
      id: 'uptime',
      title: 'Online lâu nhất',
      count: onlineSessions.length > 0 ? `${onlineSessions.length} phiên` : '—',
      tag: '24/7 Cloud',
      color: '#94a3b8',
      tab: 'tokens'
    },
    {
      id: 'plan',
      title: 'Gói hiện tại',
      count: user?.role === 'super_owner' ? 'Root Super' : (user?.role === 'admin' ? 'Admin Pro' : 'Free (2 Token)'),
      tag: 'Gói thành viên',
      color: '#fbbf24',
      tab: 'credits'
    }
  ];

  return (
    <div className="clean-overview-container">
      {/* 1. Header Lời Chào (Welcome Banner) */}
      <div className="overview-welcome-banner">
        <h1 className="overview-welcome-title">
          Chào mừng trở lại, {user?.customNick || user?.username || 'td!102'} 👋
        </h1>
        <p className="overview-welcome-desc">
          Theo dõi tất cả các phiên Discord đang hoạt động của bạn dưới đây.
        </p>
      </div>

      {/* 2. Dàn Stat Cards 7 Cột (Giống giao diện mẫu BunnySayMeow) */}
      <div className="overview-stat-grid">
        {statCards.map((card) => (
          <div 
            key={card.id} 
            className="overview-stat-card"
            onClick={() => onSelectTab && onSelectTab(card.tab)}
            style={{ cursor: 'pointer' }}
          >
            <div className="stat-card-header">
              <span className="stat-card-label">{card.title}</span>
              <span className="stat-card-dot" style={{ background: card.color, boxShadow: `0 0 6px ${card.color}` }} />
            </div>
            <div className="stat-card-value">{card.count}</div>
            <div className="stat-card-status">
              <span>{card.tag}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Khung Bố Cục Chính 2 Cột: Phiên đang hoạt động (Trái) & Phân bổ + Truy cập nhanh (Phải) */}
      <div className="overview-main-columns">
        {/* Cột Trái: Danh sách phiên đang chạy */}
        <div className="overview-sessions-panel">
          <div className="panel-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 className="panel-title">Phiên đang hoạt động</h3>
            </div>
            <span className="panel-badge">{onlineSessions.length}</span>
          </div>

          <div className="panel-body">
            {onlineSessions.length === 0 ? (
              <div className="empty-sessions-box">
                <div className="empty-radar-circle">
                  <Activity size={20} color="#f43f5e" />
                </div>
                <div className="empty-title">Chưa có phiên nào hoạt động</div>
                <div className="empty-desc">
                  Chuyển sang tab Token, Voice, Status hoặc AutoBot để bắt đầu.
                </div>
                <button 
                  type="button" 
                  onClick={() => onSelectTab && onSelectTab('tokens')}
                  className="btn-glow-primary"
                  style={{ marginTop: '16px', padding: '9px 20px', fontSize: '13px', cursor: 'pointer' }}
                >
                  Quản lý Kho Token
                </button>
              </div>
            ) : (
              <div className="active-sessions-list">
                {onlineSessions.map((session, idx) => (
                  <div key={session.token || idx} className="active-session-row">
                    <div className="session-user-info">
                      <img 
                        src={session.user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                        alt="Avatar" 
                        className="session-avatar"
                      />
                      <div>
                        <div className="session-name">
                          {session.user?.username || `Token #${idx + 1}`}
                        </div>
                        <div className="session-sub">
                          {session.voiceState === 'connected' ? '🔊 Đang treo voice' : (session.customStatus || '🟢 Đang trực tuyến')}
                        </div>
                      </div>
                    </div>
                    <div className="session-actions">
                      <button 
                        type="button"
                        onClick={() => onSelectTab && onSelectTab('voice')}
                        className="btn-ghost"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Cột Phải: Phân bổ phiên & Truy cập nhanh */}
        <div className="overview-sidebar-column">
          {/* Box 1: Phân bổ phiên */}
          <div className="overview-side-panel">
            <h4 className="side-panel-title">PHÂN BỔ PHIÊN</h4>
            
            <div className="distribution-list">
              <div className="distribution-item">
                <span className="dist-left">
                  <span className="dist-dot" style={{ background: '#f43f5e' }} />
                  RPC
                </span>
                <span className="dist-right">{rpcSessions.length}/{Math.max(totalTokens, 1)}</span>
              </div>

              <div className="distribution-item">
                <span className="dist-left">
                  <span className="dist-dot" style={{ background: '#38bdf8' }} />
                  Voice
                </span>
                <span className="dist-right">{voiceSessions.length}/{Math.max(totalTokens, 1)}</span>
              </div>

              <div className="distribution-item">
                <span className="dist-left">
                  <span className="dist-dot" style={{ background: '#fbbf24' }} />
                  Status
                </span>
                <span className="dist-right">{rpcSessions.length}/{Math.max(totalTokens, 1)}</span>
              </div>

              <div className="distribution-item">
                <span className="dist-left">
                  <span className="dist-dot" style={{ background: '#ec4899' }} />
                  Giveaway
                </span>
                <span className="dist-right">0/{Math.max(totalTokens, 1)}</span>
              </div>

              <div className="distribution-item">
                <span className="dist-left">
                  <span className="dist-dot" style={{ background: '#10b981' }} />
                  Auto Quest
                </span>
                <span className="dist-right">0/{Math.max(totalTokens, 1)}</span>
              </div>
            </div>
          </div>

          {/* Box 2: Truy cập nhanh */}
          <div className="overview-side-panel">
            <h4 className="side-panel-title">TRUY CẬP NHANH</h4>

            <div className="quick-access-list">
              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('status')}
                className="quick-access-btn"
              >
                <span>Rich Presence</span>
                <ArrowRight size={13} color="#64748b" />
              </button>

              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('voice')}
                className="quick-access-btn"
              >
                <span>Treo Voice</span>
                <ArrowRight size={13} color="#64748b" />
              </button>

              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('tokens')}
                className="quick-access-btn"
              >
                <span>Kho Token</span>
                <ArrowRight size={13} color="#64748b" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
