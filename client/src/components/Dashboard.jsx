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
  Bell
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

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 3000);
    return () => clearInterval(interval);
  }, []);

  // Đổi hình nền sắc nét tự động theo từng phần riêng biệt
  useEffect(() => {
    // Xóa tất cả view class cũ
    Object.values(VIEW_WALLPAPERS).forEach(cls => document.body.classList.remove(cls));
    document.body.classList.remove('view-landing');

    // Thêm class nền riêng cho mục hiện tại
    const targetCls = VIEW_WALLPAPERS[activeTab] || 'view-tokens';
    document.body.classList.add(targetCls);

    return () => {
      document.body.classList.remove(targetCls);
    };
  }, [activeTab]);

  const navItems = [
    { id: 'tokens', icon: <Key size={16} />, label: 'Kho Token (Quản lý)', badge: sessions?.length ? `${sessions.length}` : null },
    { id: 'voice', icon: <Volume2 size={16} />, label: 'Treo Voice 24/7' },
    { id: 'status', icon: <Sparkles size={16} />, label: 'Status & RPC' },
    { id: 'ngon', icon: <Repeat size={16} />, label: 'Treo Trụ & Treo Ngôn' },
    { id: 'autobot', icon: <Bot size={16} color="#00f2fe" />, label: 'AutoBot & Tương Tác', badge: 'PRO' },
    { id: 'checker', icon: <ShieldCheck size={16} color="#38ef7d" />, label: 'Token Checker Pro' },
    { id: 'console', icon: <Terminal size={16} color="#00f2fe" />, label: 'Live Console Logs', badge: 'LIVE' },
    { id: 'webhook', icon: <Bell size={16} color="#ffb703" />, label: 'Discord Webhook' },
    { id: 'changer', icon: <RefreshCw size={16} />, label: 'Token Changer' },
    { id: 'obfuscator', icon: <Shield size={16} />, label: 'Python Obfuscator' },
    { id: 'credits', icon: <Coins size={16} />, label: 'Nạp Credit' },
    { id: 'profile', icon: <User size={16} />, label: 'Hồ Sơ Khách Hàng' },
    ...(isUserAdmin ? [
      { id: 'admin', icon: <Cpu size={16} color="#00f2fe" />, label: 'Admin Root Panel', badge: 'ROOT' }
    ] : [])
  ];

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
            {navItems.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
              >
                <span style={{ display: 'flex', alignItems: 'center', color: activeTab === item.id ? '#00f2fe' : '#9ba4b5' }}>
                  {item.icon}
                </span>
                <span style={{ flex: 1 }}>{item.label}</span>
                {item.badge && (
                  <span style={{ 
                    fontSize: '10px', 
                    padding: '1px 6px', 
                    borderRadius: '4px', 
                    background: activeTab === item.id ? 'rgba(0, 242, 254, 0.2)' : 'rgba(255, 255, 255, 0.08)',
                    color: activeTab === item.id ? '#00f2fe' : '#9ba4b5',
                    fontWeight: 700 
                  }}>
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* User Profile Mini Footer */}
        <div className="glass-panel" style={{ padding: '12px', borderRadius: '10px' }}>
          <div 
            onClick={() => handleSelectTab('profile')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', cursor: 'pointer' }}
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
              <div style={{ fontSize: '11px', color: '#00f2fe', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Coins size={11} color="#00f2fe" /> {user?.credits ?? 0} credit
              </div>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleLogout}
            className="btn-neya btn-neya-danger" 
            style={{ width: '100%', padding: '6px 10px', fontSize: '11px', borderRadius: '6px' }}
          >
            <LogOut size={12} /> Đăng xuất (Log Out)
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        {activeTab === 'tokens' && <TokenManagerView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'voice' && <VoiceView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'status' && <StatusRpcView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'ngon' && <NgonView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'autobot' && <AutoBotView sessions={sessions} onRefreshSessions={fetchSessions} />}
        {activeTab === 'checker' && <TokenCheckerView sessions={sessions} />}
        {activeTab === 'console' && <ConsoleView sessions={sessions} />}
        {activeTab === 'webhook' && <WebhookView sessions={sessions} onRefreshSessions={fetchSessions} />}
        {activeTab === 'changer' && <TokenChangerView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'obfuscator' && <ObfuscatorView />}
        {activeTab === 'credits' && <CreditsView user={user} onRefreshUser={onRefreshUser} />}
        {activeTab === 'profile' && <CustomerProfileView user={user} sessions={sessions} onRefreshUser={onRefreshUser} onLogout={handleLogout} />}
        {activeTab === 'admin' && isUserAdmin && <AdminView user={user} onRefreshUser={onRefreshUser} />}
      </main>
    </div>
  );
}
