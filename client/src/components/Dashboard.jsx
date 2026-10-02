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
import UsernameSniperView from './UsernameSniperView';
import ServerScraperView from './ServerScraperView';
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
  Target,
  Server,
  Compass,
  ChevronRight,
  Activity
} from 'lucide-react';

export default function Dashboard({ 
  user, 
  onRefreshUser, 
  onLogout, 
  mobileSidebarOpen, 
  onCloseMobileSidebar,
  activeTab: propActiveTab,
  onSelectTab: propOnSelectTab,
  onNavigateOverview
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

  // Kiểm tra trạng thái mở khóa của tính năng
  const isFeatureActive = (id) => {
    if (['overview', 'tokens', 'voice', 'credits', 'profile', 'admin', 'scraper'].includes(id)) return true;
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

  const navSections = [
    {
      title: 'ĐIỀU HƯỚNG',
      items: [
        { id: 'overview', icon: <Compass size={14} color="#38bdf8" />, label: 'Tổng Quan (Overview)', badge: 'HOME', badgeColor: '#38bdf8', badgeBg: 'rgba(56, 189, 248, 0.12)' }
      ]
    },
    {
      title: 'CORE SERVICES',
      items: [
        { id: 'tokens', icon: <Key size={14} />, label: 'Kho Token (Quản lý)', badge: sessions?.length ? `${sessions.length}` : null },
        { id: 'voice', icon: <Volume2 size={14} color="#10b981" />, label: 'Treo Voice 24/7', badge: 'FREE', badgeColor: '#10b981', badgeBg: 'rgba(16, 185, 129, 0.12)' },
        { id: 'status', icon: <Sparkles size={14} />, label: 'Status & RPC' },
        { id: 'ngon', icon: <Repeat size={14} />, label: 'Treo Trụ & Treo Ngôn' },
      ]
    },
    {
      title: 'AUTOMATION & SECURITY',
      items: [
        { id: 'scraper', icon: <Server size={14} color="#818cf8" />, label: 'Server Scraper', badge: 'PRO', badgeColor: '#818cf8', badgeBg: 'rgba(129, 140, 248, 0.15)' },
        { id: 'autobot', icon: <Bot size={14} />, label: 'AutoBot & Tương Tác' },
        { id: 'checker', icon: <ShieldCheck size={14} color="#10b981" />, label: 'Token Checker Pro' },
        { id: 'sniper', icon: <Target size={14} color="#f43f5e" />, label: 'Username Sniper', badge: 'PROXY', badgeColor: '#f43f5e', badgeBg: 'rgba(244, 63, 94, 0.15)' },
        { id: 'obfuscator', icon: <Shield size={14} color="#38bdf8" />, label: 'Python Obfuscator' },
        { id: 'webhook', icon: <Bell size={14} />, label: 'Discord Webhook' },
        { id: 'changer', icon: <RefreshCw size={14} />, label: 'Token Changer' },
      ]
    },
    {
      title: 'SYSTEM & LOGS',
      items: [
        { id: 'console', icon: <Terminal size={14} />, label: 'Live Console Logs' },
        { id: 'credits', icon: <Coins size={14} color="#fbbf24" />, label: 'Nạp Credit & Points' },
        { id: 'profile', icon: <User size={14} />, label: 'Hồ Sơ Khách Hàng' },
        ...(isUserAdmin ? [
          { id: 'admin', icon: <Cpu size={14} color="#38bdf8" />, label: 'Admin Root Panel', badge: 'ROOT', badgeColor: '#38bdf8', badgeBg: 'rgba(56, 189, 248, 0.15)' }
        ] : [])
      ]
    }
  ];

  const getNavBadge = (item) => {
    if (item.badge) {
      return { 
        text: item.badge, 
        color: item.badgeColor || '#94a3b8', 
        bg: item.badgeBg || 'rgba(255, 255, 255, 0.06)' 
      };
    }

    if (['overview', 'tokens', 'voice', 'credits', 'profile', 'admin', 'scraper'].includes(item.id)) {
      return null;
    }

    const active = isFeatureActive(item.id);
    if (active) {
      if (isUserAdmin) return null;
      const rem = featuresStatus?.features?.[item.id]?.remainingHours;
      return { 
        text: rem ? `${rem}h` : 'ACTIVE', 
        color: '#10b981', 
        bg: 'rgba(16, 185, 129, 0.12)' 
      };
    }

    return { text: '🔒 Khóa', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' };
  };

  const handleSelectTab = (id) => {
    if (id === 'overview') {
      if (onNavigateOverview) {
        onNavigateOverview();
      } else {
        window.location.href = '/';
      }
      return;
    }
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

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const voiceCount = sessions?.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining').length || 0;

  const tabMetaMap = {
    overview: { label: 'Tổng Quan Hệ Thống', category: 'NAVIGATION' },
    tokens: { label: 'Kho Quản Lý Token', category: 'CORE SERVICES' },
    voice: { label: 'Treo Voice 24/7 (Miễn Phí)', category: 'CORE SERVICES' },
    status: { label: 'Status & Rich Presence', category: 'CORE SERVICES' },
    ngon: { label: 'Treo Trụ & Treo Ngôn', category: 'CORE SERVICES' },
    scraper: { label: 'Server Scraper Pro', category: 'AUTOMATION' },
    autobot: { label: 'AutoBot & Tương Tác', category: 'AUTOMATION' },
    checker: { label: 'Token Checker Pro', category: 'SECURITY' },
    sniper: { label: 'Username Sniper Proxy', category: 'SECURITY' },
    obfuscator: { label: 'Python Obfuscator', category: 'SECURITY' },
    webhook: { label: 'Discord Webhook Hub', category: 'AUTOMATION' },
    changer: { label: 'Token Changer Hub', category: 'AUTOMATION' },
    console: { label: 'Live Console Logs', category: 'SYSTEM & LOGS' },
    credits: { label: 'Nạp Credit & Điểm Thưởng', category: 'BILLING & POINTS' },
    profile: { label: 'Hồ Sơ Khách Hàng', category: 'ACCOUNT' },
    admin: { label: 'Admin Root Control Panel', category: 'ADMINISTRATION' }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'transparent', paddingTop: 'var(--header-height)' }}>
      {/* Mobile Backdrop */}
      {mobileSidebarOpen && (
        <div 
          onClick={onCloseMobileSidebar}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            backdropFilter: 'blur(4px)',
            zIndex: 49
          }}
        />
      )}

      {/* Flush Developer Sidebar */}
      <aside 
        className={`dashboard-sidebar ${mobileSidebarOpen ? 'open' : ''}`}
        onWheel={(e) => e.stopPropagation()}
      >
        <div style={{ flex: 1 }}>
          {mobileSidebarOpen && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 6px 8px' }}>
              <button 
                type="button"
                onClick={onCloseMobileSidebar} 
                style={{ background: 'none', border: 'none', color: '#94a3b8', display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {navSections.map((section, sIdx) => (
            <div key={sIdx} style={{ marginBottom: '12px' }}>
              <div className="sidebar-section-title">{section.title}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                {section.items.map(item => {
                  const badge = getNavBadge(item);
                  const isLocked = !isFeatureActive(item.id);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
                      style={{
                        opacity: isLocked && activeTab !== item.id ? 0.7 : 1
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', color: activeTab === item.id ? '#38bdf8' : '#8b949e' }}>
                        {item.icon}
                      </span>
                      <span style={{ flex: 1, textAlign: 'left', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {item.label}
                      </span>
                      {badge && (
                        <span style={{ 
                          fontSize: '10px', 
                          padding: '2px 8px', 
                          borderRadius: '9999px', 
                          background: badge.bg,
                          color: badge.color,
                          fontWeight: 700,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                          letterSpacing: '0.02em'
                        }}>
                          {badge.text}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer Strip */}
        <div style={{
          padding: '12px 14px',
          background: 'rgba(10, 16, 30, 0.65)',
          border: '1px solid rgba(56, 189, 248, 0.16)',
          borderRadius: '16px',
          backdropFilter: 'blur(20px) saturate(180%)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div 
              onClick={() => handleSelectTab('profile')}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', overflow: 'hidden' }}
              title="Xem hồ sơ"
            >
              <div style={{ position: 'relative' }}>
                <img 
                  src={user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                  alt="Avatar" 
                  style={{ width: '30px', height: '30px', borderRadius: '50%', border: '1.5px solid rgba(56, 189, 248, 0.4)' }}
                />
                <span style={{
                  position: 'absolute',
                  bottom: '0px',
                  right: '0px',
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: '#10b981',
                  border: '1.5px solid #080d18',
                  boxShadow: '0 0 6px #10b981'
                }} />
              </div>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#f8fafc', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.customNick || user?.username}
                </div>
                <div style={{ fontSize: '10.5px', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
                  💎 {user?.points ?? 0} pts
                </div>
              </div>
            </div>
            <button 
              type="button"
              onClick={handleLogout}
              className="btn-neya btn-neya-ghost" 
              style={{ padding: '5px 8px', fontSize: '11px', color: '#f43f5e', borderRadius: '8px' }}
              title="Đăng xuất"
            >
              <LogOut size={13} />
            </button>
          </div>

          <button
            type="button"
            onClick={handleQuickLink4M}
            disabled={generatingLink}
            className="btn-neya btn-pill btn-glow-ghost"
            style={{ 
              width: '100%', 
              padding: '7px 12px', 
              fontSize: '11.5px', 
              color: '#38bdf8',
              borderColor: 'rgba(56, 189, 248, 0.35)',
              background: 'rgba(56, 189, 248, 0.08)'
            }}
          >
            {generatingLink ? <RefreshCw size={12} className="spinning" /> : <Zap size={12} color="#38bdf8" />}
            Vượt Link4M (+10 Pts)
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        {/* Cockpit Telemetry HUD Header */}
        <div className="cockpit-telemetry-hud">
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div style={{
              width: '38px',
              height: '38px',
              borderRadius: '11px',
              background: 'rgba(56, 189, 248, 0.12)',
              border: '1px solid rgba(56, 189, 248, 0.28)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 0 16px rgba(56, 189, 248, 0.2)'
            }}>
              <Activity size={18} color="#38bdf8" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ 
                  fontSize: '10px', 
                  fontFamily: 'var(--font-mono)', 
                  fontWeight: 700, 
                  color: '#38bdf8', 
                  letterSpacing: '0.08em', 
                  textTransform: 'uppercase' 
                }}>
                  {tabMetaMap[activeTab]?.category || 'DASHBOARD'} // {activeTab.toUpperCase()}
                </span>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: '#64748b' }} />
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '10px', color: '#10b981', fontWeight: 600 }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                  CLUSTER ONLINE
                </span>
              </div>
              <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', lineHeight: 1.2, marginTop: '2px' }}>
                {tabMetaMap[activeTab]?.label || 'Bảng Điều Khiển'}
              </h2>
            </div>
          </div>

          {/* Right Status Clusters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <div className="telemetry-stat-chip">
              <span style={{ color: '#10b981' }}>●</span>
              <span>{onlineCount}/{totalTokens} Live</span>
            </div>
            <div className="telemetry-stat-chip">
              <Volume2 size={12} color="#38bdf8" />
              <span>{voiceCount} Voice</span>
            </div>
            <div className="telemetry-stat-chip" style={{ color: '#fbbf24', borderColor: 'rgba(251, 191, 36, 0.25)', background: 'rgba(251, 191, 36, 0.08)' }}>
              <Coins size={12} color="#fbbf24" />
              <span>{user?.credits ?? 0} cr</span>
            </div>
            <div className="telemetry-stat-chip" style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.25)', background: 'rgba(56, 189, 248, 0.08)' }}>
              <span>💎 {user?.points ?? 0} pts</span>
            </div>

            <button
              type="button"
              onClick={() => {
                fetchSessions();
                fetchFeaturesStatus();
                if (onRefreshUser) onRefreshUser();
              }}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '6px 10px', borderRadius: '9px', fontSize: '11px' }}
              title="Làm mới trạng thái cluster"
            >
              <RefreshCw size={12} className={loading ? 'spinning' : ''} />
            </button>
          </div>
        </div>

        {activeTab === 'tokens' && <TokenManagerView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'voice' && <VoiceView sessions={sessions} onRefresh={fetchSessions} />}
        {activeTab === 'status' && renderLockedOrActiveView('status', <StatusRpcView sessions={sessions} onRefresh={fetchSessions} />)}
        {activeTab === 'ngon' && renderLockedOrActiveView('ngon', <NgonView sessions={sessions} onRefresh={fetchSessions} />)}
        {activeTab === 'autobot' && renderLockedOrActiveView('autobot', <AutoBotView sessions={sessions} onRefreshSessions={fetchSessions} />)}
        {activeTab === 'checker' && renderLockedOrActiveView('checker', <TokenCheckerView sessions={sessions} />)}
        {activeTab === 'sniper' && renderLockedOrActiveView('sniper', <UsernameSniperView />)}
        {activeTab === 'scraper' && <ServerScraperView />}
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
