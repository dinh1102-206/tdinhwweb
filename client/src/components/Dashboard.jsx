import React, { useState, useEffect } from 'react';
import TokenManagerView from './TokenManagerView';
import VoiceView from './VoiceView';
import StatusRpcView from './StatusRpcView';
import NgonView from './NgonView';
import CreditsView from './CreditsView';
import TokenChangerView from './TokenChangerView';
import CustomerProfileView from './CustomerProfileView';
import ObfuscatorView from './ObfuscatorView';
import AdminView from './AdminView';
import AutoBotView from './AutoBotView';
import TokenCheckerView from './TokenCheckerView';
import ConsoleView from './ConsoleView';
import WebhookView from './WebhookView';
import LockedFeatureGate from './LockedFeatureGate';
import { 
  Key, 
  RefreshCw, 
  Volume2, 
  Sparkles, 
  Repeat, 
  Coins, 
  LogOut, 
  User, 
  X,
  Radio,
  Shield,
  Cpu,
  Bot,
  ShieldCheck,
  Terminal,
  Bell,
  Lock,
  Unlock,
  Zap,
  Crown
} from 'lucide-react';

const VIEW_WALLPAPERS = {
  tokens: 'view-tokens',
  voice: 'view-voice',
  status: 'view-status',
  ngon: 'view-ngon',
  autobot: 'view-autobot',
  checker: 'view-checker',
  console: 'view-console',
  webhook: 'view-webhook',
  changer: 'view-changer',
  obfuscator: 'view-obfuscator',
  admin: 'view-admin',
  credits: 'view-credits',
  profile: 'view-profile'
};

export default function Dashboard({ 
  user, 
  onRefreshUser, 
  onLogout, 
  mobileSidebarOpen, 
  onCloseMobileSidebar,
  activeTab: propActiveTab,
  onSelectTab: propOnSelectTab
}) {
  const [internalTab, setInternalTab] = useState('tokens');
  const activeTab = propActiveTab || internalTab;
  const setActiveTab = propOnSelectTab || setInternalTab;
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [featuresStatus, setFeaturesStatus] = useState(null);
  const [generatingLink, setGeneratingLink] = useState(false);

  const isUserAdmin = user?.role === 'super_owner' || user?.role === 'admin';

  const fetchSessions = async () => {
    try {
      const res = await fetch('/api/sessions');
      if (res.ok) {
        const data = await res.json();
        setSessions(data);
      }
    } catch (err) {
      console.error('Fetch sessions error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturesStatus = async () => {
    try {
      const res = await fetch('/api/features/status');
      if (res.ok) {
        const data = await res.json();
        setFeaturesStatus(data);
      }
    } catch (err) {
      console.error('Fetch features status error:', err);
    }
  };

  useEffect(() => {
    fetchSessions();
    fetchFeaturesStatus();
    const interval = setInterval(fetchSessions, 3000);
    const featInterval = setInterval(fetchFeaturesStatus, 10000);
    return () => {
      clearInterval(interval);
      clearInterval(featInterval);
    };
  }, []);

  // Đổi hình nền sắc nét tự động theo từng phần riêng biệt
  useEffect(() => {
    Object.values(VIEW_WALLPAPERS).forEach(cls => document.body.classList.remove(cls));
    document.body.classList.remove('view-landing');

    const targetCls = VIEW_WALLPAPERS[activeTab] || 'view-tokens';
    document.body.classList.add(targetCls);

    return () => {
      document.body.classList.remove(targetCls);
    };
  }, [activeTab]);

  // Kiểm tra trạng thái mở khóa của tính năng
  const isFeatureActive = (id) => {
    if (['tokens', 'voice', 'credits', 'profile', 'admin'].includes(id)) return true;
    if (isUserAdmin) return true;
    if (!featuresStatus) return false;
    return Boolean(featuresStatus?.features?.[id]?.unlocked);
  };

  // Tạo link rút gọn Link4M nhanh từ sidebar
  const handleQuickLink4M = async () => {
    setGeneratingLink(true);
    try {
      const res = await fetch('/api/link4m/generate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Lỗi tạo link');
      window.open(data.shortUrl, '_blank', 'noopener,noreferrer');
      alert('Đã mở liên kết Link4M! Sau khi hoàn thành vượt link, bạn sẽ nhận được +10 Points để mở khóa tính năng.');
    } catch (err) {
      alert('Lỗi Link4M: ' + err.message);
    } finally {
      setGeneratingLink(false);
    }
  };

  const navItems = [
    { id: 'tokens', icon: <Key size={16} />, label: 'Kho Token (Quản lý)', badge: sessions?.length ? `${sessions.length}` : null },
    { id: 'voice', icon: <Volume2 size={16} color="#38ef7d" />, label: 'Treo Voice 24/7', badge: 'FREE', badgeColor: '#38ef7d', badgeBg: 'rgba(56, 239, 125, 0.15)' },
    { id: 'status', icon: <Sparkles size={16} />, label: 'Status & RPC' },
    { id: 'ngon', icon: <Repeat size={16} />, label: 'Treo Trụ & Treo Ngôn' },
    { id: 'autobot', icon: <Bot size={16} color="#00f2fe" />, label: 'AutoBot & Tương Tác' },
    { id: 'checker', icon: <ShieldCheck size={16} color="#38ef7d" />, label: 'Token Checker Pro' },
    { id: 'console', icon: <Terminal size={16} color="#00f2fe" />, label: 'Live Console Logs' },
    { id: 'webhook', icon: <Bell size={16} color="#ffb703" />, label: 'Discord Webhook' },
    { id: 'changer', icon: <RefreshCw size={16} />, label: 'Token Changer' },
    { id: 'obfuscator', icon: <Shield size={16} />, label: 'Python Obfuscator' },
    { id: 'credits', icon: <Coins size={16} />, label: 'Nạp Credit & Points' },
    { id: 'profile', icon: <User size={16} />, label: 'Hồ Sơ Khách Hàng' },
    ...(isUserAdmin ? [
      { id: 'admin', icon: <Cpu size={16} color="#00f2fe" />, label: 'Admin Root Panel', badge: 'ROOT', badgeColor: '#00f2fe', badgeBg: 'rgba(0, 242, 254, 0.2)' }
    ] : [])
  ];

  const getNavBadge = (item) => {
    if (item.badge) {
      return { 
        text: item.badge, 
        color: item.badgeColor || '#9ba4b5', 
        bg: item.badgeBg || 'rgba(255, 255, 255, 0.08)' 
      };
    }

    if (['tokens', 'voice', 'credits', 'profile', 'admin'].includes(item.id)) {
      return null;
    }

    const active = isFeatureActive(item.id);
    if (active) {
      if (isUserAdmin) return null;
      if (featuresStatus?.vipAll?.unlocked) {
        return { text: 'VIP', color: '#ffb703', bg: 'rgba(255, 183, 3, 0.2)' };
      }
      const rem = featuresStatus?.features?.[item.id]?.remainingHours;
      return { 
        text: rem ? `${rem}h` : 'ACTIVE', 
        color: '#38ef7d', 
        bg: 'rgba(56, 239, 125, 0.15)' 
      };
    }

    return { text: '🔒 Khóa', color: '#ffb703', bg: 'rgba(255, 183, 3, 0.12)' };
  };

  const handleSelectTab = (id) => {
    setActiveTab(id);
    if (onCloseMobileSidebar) onCloseMobileSidebar();
  };

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/auth/logout';
    }
  };

  const renderLockedOrActiveView = (featId, ComponentView) => {
    if (isFeatureActive(featId)) {
      return ComponentView;
    }
    return (
      <LockedFeatureGate 
        featureId={featId}
        featuresStatus={featuresStatus}
        userPoints={user?.points ?? 0}
        onRefreshStatus={fetchFeaturesStatus}
        onRefreshUser={onRefreshUser}
      />
    );
  };

  return (
    <div className="dashboard-container">
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div 
          onClick={onCloseMobileSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.75)',
            backdropFilter: 'blur(6px)',
            zIndex: 49
          }}
        />
      )}

      {/* Sleek Sidebar */}
      <aside 
        className={`dashboard-sidebar ${mobileSidebarOpen ? 'open' : ''}`}
        onWheel={(e) => e.stopPropagation()}
      >
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 8px 12px' }}>
            <div style={{ fontSize: '10px', fontWeight: 800, color: '#616a7d', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              tdintasked console
            </div>
            {mobileSidebarOpen && (
              <button 
                type="button"
                onClick={onCloseMobileSidebar} 
                style={{ background: 'none', border: 'none', color: '#9ba4b5', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {navItems.map(item => {
              const badge = getNavBadge(item);
              const isLocked = !isFeatureActive(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
                  style={{
                    opacity: isLocked && activeTab !== item.id ? 0.75 : 1
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', color: activeTab === item.id ? '#00f2fe' : '#9ba4b5' }}>
                    {item.icon}
                  </span>
                  <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>
                  {badge && (
                    <span style={{ 
                      fontSize: '10px', 
                      padding: '2px 7px', 
                      borderRadius: '5px', 
                      background: badge.bg,
                      color: badge.color,
                      fontWeight: 800,
                      letterSpacing: '0.02em',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}>
                      {badge.text}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* User Profile Mini Footer with Points & Link4M Button */}
        <div className="glass-panel" style={{ padding: '12px', borderRadius: '12px' }}>
          <div 
            onClick={() => handleSelectTab('profile')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', cursor: 'pointer' }}
            title="Xem hồ sơ khách hàng"
          >
            <img 
              src={user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
              alt="Avatar" 
              style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1.5px solid rgba(0, 242, 254, 0.4)' }}
            />
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: '#f5f7fc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user?.customNick || user?.username}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                <div style={{ fontSize: '11px', color: '#00f2fe', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Coins size={11} color="#00f2fe" /> {user?.credits ?? 0} cr
                </div>
                <div style={{ fontSize: '11px', color: '#ffb703', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '3px' }}>
                  💎 {user?.points ?? 0} pts
                </div>
              </div>
            </div>
          </div>

          {/* Quick Link4M Earn Points button */}
          <button
            type="button"
            onClick={handleQuickLink4M}
            disabled={generatingLink}
            className="btn-neya btn-neya-cyan"
            style={{ 
              width: '100%', 
              padding: '7px 10px', 
              fontSize: '11px', 
              borderRadius: '7px', 
              marginBottom: '6px',
              fontWeight: 800,
              background: 'linear-gradient(135deg, rgba(0, 242, 254, 0.2), rgba(79, 172, 254, 0.25))',
              border: '1px solid rgba(0, 242, 254, 0.35)',
              color: '#00f2fe'
            }}
          >
            {generatingLink ? <RefreshCw size={11} className="spinning" /> : <Zap size={11} />}
            ⚡ Vượt Link4M (+10 Points)
          </button>

          <button 
            type="button"
            onClick={handleLogout}
            className="btn-neya btn-neya-danger" 
            style={{ width: '100%', padding: '6px 10px', fontSize: '11px', borderRadius: '7px' }}
          >
            <LogOut size={11} /> Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        {activeTab === 'tokens' && <TokenManagerView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'voice' && <VoiceView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'status' && renderLockedOrActiveView('status', <StatusRpcView sessions={sessions} onRefresh={fetchSessions} />)}
        {activeTab === 'ngon' && renderLockedOrActiveView('ngon', <NgonView sessions={sessions} onRefresh={fetchSessions} />)}
        {activeTab === 'autobot' && renderLockedOrActiveView('autobot', <AutoBotView sessions={sessions} onRefreshSessions={fetchSessions} />)}
        {activeTab === 'checker' && renderLockedOrActiveView('checker', <TokenCheckerView sessions={sessions} />)}
        {activeTab === 'console' && renderLockedOrActiveView('console', <ConsoleView sessions={sessions} />)}
        {activeTab === 'webhook' && renderLockedOrActiveView('webhook', <WebhookView sessions={sessions} onRefreshSessions={fetchSessions} />)}
        {activeTab === 'changer' && renderLockedOrActiveView('changer', <TokenChangerView sessions={sessions} onRefresh={fetchSessions} />)}
        {activeTab === 'obfuscator' && renderLockedOrActiveView('obfuscator', <ObfuscatorView />)}
        {activeTab === 'credits' && <CreditsView user={user} onRefreshUser={onRefreshUser} />}
        {activeTab === 'profile' && <CustomerProfileView user={user} sessions={sessions} onRefreshUser={onRefreshUser} onLogout={handleLogout} />}
        {activeTab === 'admin' && isUserAdmin && <AdminView user={user} onRefreshUser={onRefreshUser} />}
      </main>
    </div>
  );
}
