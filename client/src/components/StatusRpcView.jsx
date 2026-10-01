import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Code2, 
  Crosshair, 
  Music, 
  Radio, 
  MessageSquare, 
  Image, 
  Zap, 
  CheckCircle2,
  Clock,
  ExternalLink,
  Users,
  Tv,
  Gamepad2,
  ShieldCheck,
  Monitor,
  AlertCircle,
  RefreshCw,
  Trash2,
  Play,
  Square,
  RotateCcw,
  Check,
  Eye,
  Smartphone,
  Bot,
  Key
} from 'lucide-react';

// Huy hiệu kính VR màu xanh chuẩn Discord Gateway Identify
function VrHeadsetBadge({ size = 18 }) {
  return (
    <svg 
      viewBox="0 0 24 24" 
      width={size} 
      height={size} 
      fill="none" 
      style={{ display: 'block' }}
    >
      <path 
        d="M4 8.5C4 6.567 5.567 5 7.5 5H16.5C18.433 5 20 6.567 20 8.5V13.5C20 15.433 18.433 17 16.5 17H14.5C14 17 13.5 16 12 16C10.5 16 10 17 9.5 17H7.5C5.567 17 4 15.433 4 13.5V8.5Z" 
        fill="#23a55a" 
        stroke="#0b0e14" 
        strokeWidth="1.6" 
      />
      <circle cx="8.5" cy="11" r="2.2" fill="#0b0e14" />
      <circle cx="15.5" cy="11" r="2.2" fill="#0b0e14" />
      <rect x="2" y="9.5" width="2" height="3" rx="0.5" fill="#23a55a" />
      <rect x="20" y="9.5" width="2" height="3" rx="0.5" fill="#23a55a" />
    </svg>
  );
}

// Indicator trạng thái trên Avatar (Hỗ trợ VR Goggles & các status chuẩn)
function AvatarStatusBadge({ status, size = 18 }) {
  if (status === 'vr') {
    return (
      <div 
        style={{
          position: 'absolute',
          bottom: '-3px',
          right: '-3px',
          width: `${size + 4}px`,
          height: `${size + 4}px`,
          background: '#0b0e14',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 0 10px rgba(35, 165, 90, 0.45)',
          border: '2px solid #0b0e14'
        }}
        title="Meta Quest / Discord VR Status (Kính VR Xanh)"
      >
        <VrHeadsetBadge size={size} />
      </div>
    );
  }

  const badgeMap = {
    online: { bg: '#23a55a', shape: 'circle' },
    idle: { bg: '#f0b232', shape: 'moon' },
    dnd: { bg: '#f23f43', shape: 'minus' },
    invisible: { bg: '#80848e', shape: 'ring' },
  };

  const curr = badgeMap[status] || badgeMap.online;

  return (
    <div 
      style={{
        position: 'absolute',
        bottom: '-2px',
        right: '-2px',
        width: `${size + 2}px`,
        height: `${size + 2}px`,
        borderRadius: '50%',
        background: '#0b0e14',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        border: '2px solid #0b0e14'
      }}
    >
      {curr.shape === 'circle' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg }} />
      )}
      {curr.shape === 'minus' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: `${size - 8}px`, height: '2px', background: '#0b0e14', borderRadius: '1px' }} />
        </div>
      )}
      {curr.shape === 'moon' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', background: curr.bg, position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-1px', left: '-1px', width: `${size - 6}px`, height: `${size - 6}px`, borderRadius: '50%', background: '#0b0e14' }} />
        </div>
      )}
      {curr.shape === 'ring' && (
        <div style={{ width: `${size - 4}px`, height: `${size - 4}px`, borderRadius: '50%', border: `2.5px solid ${curr.bg}` }} />
      )}
    </div>
  );
}

export default function StatusRpcView({ sessions, onRefresh }) {
  // Tab chính: Cấu hình Rich Presence (User Token) HOẶC Bot VR Riêng Biệt (Không lưu vào manager)
  const [activeSubTab, setActiveSubTab] = useState('userRpc'); // 'userRpc' | 'botVr'

  const [formData, setFormData] = useState({
    device: 'vr',
    status: 'vr', // 'vr' | 'online' | 'idle' | 'dnd' | 'invisible'
    customStatus: 'chill with tdintasked',
    rpcName: 'VRChat Meta Quest',
    rpcType: 0,
    rpcDetails: 'Oculus VR · Cyber Lounge',
    rpcState: 'In Party (5/10)',
    rpcAppId: '438122941302374400',
    rpcLargeImage: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop',
    rpcLargeText: 'Meta Quest 2 VR',
    rpcSmallImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=100&auto=format&fit=crop',
    rpcSmallText: 'Verified VR Player',
    rpcTimeMode: 'custom_hours', // 'custom_hours' | 'live' | 'none'
    rpcCustomHours: '12938194812',
    rpcStreamUrl: 'https://twitch.tv/discord',
    rpcPartyCurrent: 5,
    rpcPartyMax: 10,
    rpcButton1Label: 'Tham gia VR World',
    rpcButton1Url: 'https://discord.gg',
    rpcButton2Label: 'tdintasked Web',
    rpcButton2Url: 'https://neya.bar'
  });

  const [clearFirst, setClearFirst] = useState(true);
  const [saving, setSaving] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // States riêng biệt cho BOT TOKEN VR (Độc lập, không lưu vào sessions.json)
  const [botTokenInput, setBotTokenInput] = useState('');
  const [botStatusInput, setBotStatusInput] = useState('online');
  const [botTextInput, setBotTextInput] = useState('Discord VR Bot');
  const [botVrStatus, setBotVrStatus] = useState({
    state: 'idle',
    status: 'online',
    customText: 'Discord VR Bot',
    botInfo: null,
    lastError: '',
    hasToken: false,
    tokenPreview: ''
  });
  const [loadingBot, setLoadingBot] = useState(false);
  const [botFeedback, setBotFeedback] = useState('');

  // Lấy trạng thái Bot VR Runner độc lập
  const fetchBotVr = async () => {
    try {
      const res = await fetch('/api/bot-vr');
      if (res.ok) {
        const d = await res.json();
        if (d.ok && d.data) {
          setBotVrStatus(d.data);
          if (d.data.status) setBotStatusInput(d.data.status);
          if (d.data.customText) setBotTextInput(d.data.customText);
        }
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchBotVr();
    const interval = setInterval(fetchBotVr, 4000);
    return () => clearInterval(interval);
  }, []);

  // Tự động nạp cấu hình đã lưu
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          const c = data.config;
          setFormData(prev => ({
            ...prev,
            device: c.device || prev.device,
            status: c.status || prev.status,
            customStatus: c.customStatus !== undefined ? c.customStatus : prev.customStatus,
            rpcName: c.rpcName || prev.rpcName,
            rpcType: c.rpcType !== undefined ? c.rpcType : prev.rpcType,
            rpcDetails: c.rpcDetails !== undefined ? c.rpcDetails : prev.rpcDetails,
            rpcState: c.rpcState !== undefined ? c.rpcState : prev.rpcState,
            rpcAppId: c.rpcAppId !== undefined ? c.rpcAppId : prev.rpcAppId,
            rpcLargeImage: c.rpcLargeImage || prev.rpcLargeImage,
            rpcLargeText: c.rpcLargeText || prev.rpcLargeText,
            rpcSmallImage: c.rpcSmallImage || prev.rpcSmallImage,
            rpcSmallText: c.rpcSmallText || prev.rpcSmallText,
            rpcTimeMode: c.rpcTimeMode || prev.rpcTimeMode,
            rpcCustomHours: c.rpcCustomHours != null ? String(c.rpcCustomHours) : prev.rpcCustomHours,
            rpcStreamUrl: c.rpcStreamUrl || prev.rpcStreamUrl,
            rpcPartyCurrent: c.rpcPartyCurrent != null ? c.rpcPartyCurrent : prev.rpcPartyCurrent,
            rpcPartyMax: c.rpcPartyMax != null ? c.rpcPartyMax : prev.rpcPartyMax,
            rpcButton1Label: c.rpcButton1Label || prev.rpcButton1Label,
            rpcButton1Url: c.rpcButton1Url || prev.rpcButton1Url,
            rpcButton2Label: c.rpcButton2Label || prev.rpcButton2Label,
            rpcButton2Url: c.rpcButton2Url || prev.rpcButton2Url,
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleSelectStatus = (st) => {
    if (st === 'vr') {
      setFormData(prev => ({ ...prev, status: 'vr', device: 'vr' }));
    } else {
      setFormData(prev => ({ ...prev, status: st }));
    }
  };

  const applyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      status: preset.status || prev.status,
      device: preset.device || prev.device,
      rpcName: preset.rpcName || '',
      rpcType: preset.rpcType ?? 0,
      rpcDetails: preset.rpcDetails || '',
      rpcState: preset.rpcState || '',
      rpcAppId: preset.rpcAppId || '',
      rpcLargeImage: preset.rpcLargeImage || '',
      rpcLargeText: preset.rpcLargeText || '',
      rpcSmallImage: preset.rpcSmallImage || '',
      rpcSmallText: preset.rpcSmallText || '',
      rpcTimeMode: preset.rpcTimeMode || prev.rpcTimeMode,
      rpcCustomHours: preset.rpcCustomHours || prev.rpcCustomHours,
      rpcButton1Label: preset.rpcButton1Label || '',
      rpcButton1Url: preset.rpcButton1Url || '',
      rpcButton2Label: preset.rpcButton2Label || '',
      rpcButton2Url: preset.rpcButton2Url || '',
    }));
  };

  // Xóa sạch RPC cũ / Reset Presence
  const handleClearAllRpc = async () => {
    if (!confirm('Bạn có chắc muốn XÓA SẠCH toàn bộ Rich Presence & Activity đang treo trên Discord không?')) return;
    setClearing(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/sessions/clear-rpc', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi khi xóa RPC');
      
      setFormData(prev => ({
        ...prev,
        rpcName: '',
        rpcDetails: '',
        rpcState: '',
        rpcAppId: '',
        rpcLargeImage: '',
        rpcLargeText: '',
        rpcSmallImage: '',
        rpcSmallText: '',
        rpcButton1Label: '',
        rpcButton1Url: '',
        rpcButton2Label: '',
        rpcButton2Url: '',
        rpcTimeMode: 'none'
      }));

      if (onRefresh) await onRefresh();
      setStatusMsg('✅ Đã xóa sạch toàn bộ Rich Presence & Game Activity cũ khỏi Discord Gateway!');
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setClearing(false);
    }
  };

  // Áp dụng Status & RPC cho TẤT CẢ token của User
  const handleApplyAll = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const res = await fetch('/api/sessions/update-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, clearFirst })
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');

      await fetch('/api/sessions/start-all', { method: 'POST' });

      if (onRefresh) await onRefresh();
      setStatusMsg(`✅ Đã gửi lệnh Rich Presence đến Discord Gateway cho ${sessions?.length || 0} token thành công!`);
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  // Kích hoạt Bot VR riêng biệt
  const handleStartBotVr = async () => {
    if (!botTokenInput.trim() && !botVrStatus.hasToken) {
      alert('Vui lòng paste Discord Bot Token vào ô nhập!');
      return;
    }
    setLoadingBot(true);
    setBotFeedback('');
    try {
      const res = await fetch('/api/bot-vr/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: botTokenInput.trim() || undefined,
          status: botStatusInput,
          customText: botTextInput
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khởi động Bot VR thất bại');
      setBotVrStatus(data.data);
      setBotTokenInput('');
      setBotFeedback('🚀 Đã kích hoạt Bot VR thành công! Bot đang mang huy hiệu kính VR xanh trên Discord.');
      setTimeout(() => setBotFeedback(''), 6000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoadingBot(false);
    }
  };

  // Dừng Bot VR
  const handleStopBotVr = async () => {
    setLoadingBot(true);
    setBotFeedback('');
    try {
      const res = await fetch('/api/bot-vr/stop', { method: 'POST' });
      const data = await res.json();
      setBotVrStatus(data.data);
      setBotFeedback('⏹️ Đã dừng Bot VR Gateway.');
      setTimeout(() => setBotFeedback(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoadingBot(false);
    }
  };

  // Cập nhật trạng thái Bot VR
  const handleUpdateBotVr = async () => {
    setLoadingBot(true);
    try {
      const res = await fetch('/api/bot-vr/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: botStatusInput,
          customText: botTextInput
        })
      });
      const data = await res.json();
      setBotVrStatus(data.data);
      setBotFeedback('✅ Đã cập nhật trạng thái hiển thị cho Bot VR');
      setTimeout(() => setBotFeedback(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoadingBot(false);
    }
  };

  const presets = [
    {
      label: 'VRChat Meta Quest',
      icon: <VrHeadsetBadge size={14} />,
      status: 'vr',
      device: 'vr',
      rpcName: 'VRChat',
      rpcAppId: '438122941302374400',
      rpcType: 0,
      rpcDetails: 'Oculus VR · Cyber Lounge',
      rpcState: 'In Party (5/10)',
      rpcLargeImage: 'https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop',
      rpcLargeText: 'Meta Quest VR',
      rpcSmallImage: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=100&auto=format&fit=crop',
      rpcSmallText: 'Oculus Quest 2',
      rpcTimeMode: 'custom_hours',
      rpcCustomHours: '12938194812',
      rpcButton1Label: 'Vào Phòng VR',
      rpcButton1Url: 'https://discord.gg'
    },
    {
      label: 'VALORANT Radiant',
      icon: <Crosshair size={13} color="#f43f5e" />,
      status: 'dnd',
      device: 'desktop',
      rpcName: 'VALORANT',
      rpcAppId: '700136079562375258',
      rpcType: 0,
      rpcDetails: 'Competitive · Ascent',
      rpcState: 'Match Point (12 - 11)',
      rpcLargeImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=150&auto=format&fit=crop',
      rpcLargeText: 'Valorant Ranked',
      rpcSmallImage: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=100&auto=format&fit=crop',
      rpcSmallText: 'Radiant #1',
      rpcTimeMode: 'custom_hours',
      rpcCustomHours: '999999',
      rpcButton1Label: 'Xem Trận Đấu',
      rpcButton1Url: 'https://discord.gg'
    },
    {
      label: 'VS Code Dev',
      icon: <Code2 size={13} color="#38bdf8" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Visual Studio Code',
      rpcAppId: '383226320970055681',
      rpcType: 0,
      rpcDetails: 'Workspace: tdintasked',
      rpcState: 'Editing server.js',
      rpcLargeImage: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=150&auto=format&fit=crop',
      rpcLargeText: 'Visual Studio Code',
      rpcSmallImage: '',
      rpcSmallText: '',
      rpcTimeMode: 'live',
      rpcButton1Label: 'View Repository',
      rpcButton1Url: 'https://github.com'
    },
    {
      label: 'Spotify Phonk',
      icon: <Music size={13} color="#10b981" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Spotify',
      rpcAppId: '',
      rpcType: 2,
      rpcDetails: 'tdintasked Dark Cyber Phonk',
      rpcState: 'album: obsidian darkness',
      rpcLargeImage: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150&auto=format&fit=crop',
      rpcLargeText: 'Spotify Premium',
      rpcSmallImage: '',
      rpcSmallText: '',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Nghe Cùng Trên Spotify',
      rpcButton1Url: 'https://spotify.com'
    }
  ];

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const stoppedCount = sessions?.filter(s => s.state === 'stopped').length || 0;

  const firstSession = sessions && sessions.length > 0 ? sessions[0] : null;
  const previewUsername = firstSession?.username || 'tdintasked';
  const previewAvatar = firstSession?.avatar || 'https://cdn.discordapp.com/embed/avatars/0.png';

  const formatHours = (hoursStr) => {
    const n = Number(hoursStr);
    if (isNaN(n) || n <= 0) return '0';
    return n.toLocaleString('en-US');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Top Header & Sub-Tab Switcher */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Sparkles size={14} color="#38bdf8" />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#38bdf8', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Discord Gateway Presence
            </span>
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
            Tùy Chỉnh Rich Presence &amp; Meta VR Status
          </h3>
          <p style={{ fontSize: '12px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
            Cấu hình Rich Presence Game/Stream cho tài khoản &amp; Bot VR Status chạy độc lập.
          </p>
        </div>

        {/* Tab Switcher: User Accounts vs Dedicated Bot VR */}
        <div style={{ display: 'flex', background: '#07090e', padding: '3px', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
          <button 
            type="button"
            onClick={() => setActiveSubTab('userRpc')}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeSubTab === 'userRpc' ? 'var(--neya-panel-border)' : 'transparent',
              color: activeSubTab === 'userRpc' ? '#38bdf8' : '#8b949e',
              transition: 'all 0.15s ease'
            }}
          >
            <Gamepad2 size={13} /> Rich Presence ({totalTokens} Token)
          </button>

          <button 
            type="button"
            onClick={() => setActiveSubTab('botVr')}
            style={{
              padding: '6px 14px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: '6px',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: activeSubTab === 'botVr' ? 'rgba(35, 165, 90, 0.2)' : 'transparent',
              color: activeSubTab === 'botVr' ? '#23a55a' : '#8b949e',
              transition: 'all 0.15s ease'
            }}
          >
            <VrHeadsetBadge size={14} /> Bot Token VR (Để Riêng)
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* TAB 1: DEDICATED BOT VR (CHẠY ĐỘC LẬP, KHÔNG LƯU VÀO TOKEN MANAGER)   */}
      {/* ==================================================================== */}
      {activeSubTab === 'botVr' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(380px, 1fr) 360px', gap: '16px', alignItems: 'start' }}>
          {/* Left: Bot VR Control Box */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <VrHeadsetBadge size={22} />
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  Bot Token VR Gateway (Chạy Độc Lập)
                </h4>
                <p style={{ fontSize: '11.5px', color: '#8b949e', margin: 0, marginTop: '2px' }}>
                  Paste Bot Token trực tiếp tại đây để treo kính VR xanh. <strong>Hoàn toàn không lưu vào Token Manager chung</strong>.
                </p>
              </div>
            </div>

            {botFeedback && (
              <div style={{ padding: '10px 12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={13} color="#10b981" /> {botFeedback}
              </div>
            )}

            {botVrStatus.lastError && (
              <div style={{ padding: '10px 12px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', fontSize: '12px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={13} color="#f43f5e" /> {botVrStatus.lastError}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* Token Input */}
              <div>
                <label className="neya-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Nhập Discord Bot Token</span>
                  {botVrStatus.hasToken && (
                    <span style={{ color: '#10b981', fontSize: '11px' }}>
                      Đang giữ token: {botVrStatus.tokenPreview}
                    </span>
                  )}
                </label>
                <input 
                  type="password"
                  className="neya-input mono"
                  placeholder={botVrStatus.hasToken ? "Để trống nếu muốn dùng lại Bot Token cũ đang chạy" : "Paste Bot Token tại đây (VD: MTU...)"}
                  value={botTokenInput}
                  onChange={e => setBotTokenInput(e.target.value)}
                  style={{ fontSize: '12px' }}
                />
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Token được bảo mật trong bộ nhớ Gateway phiên hiện tại, không ghi vào database hoặc file sessions.json.
                </span>
              </div>

              {/* Status & Custom Text */}
              <div style={{ display: 'grid', gridTemplateColumns: '150px 1fr', gap: '12px' }}>
                <div>
                  <label className="neya-label">Trạng thái Bot</label>
                  <select 
                    className="neya-select"
                    value={botStatusInput}
                    onChange={e => setBotStatusInput(e.target.value)}
                    style={{ fontSize: '12px', padding: '7px 10px' }}
                  >
                    <option value="online">Online (VR Xanh)</option>
                    <option value="idle">Idle (Chờ)</option>
                    <option value="dnd">DND (Đừng làm phiền)</option>
                  </select>
                </div>

                <div>
                  <label className="neya-label">Dòng chữ hoạt động (Activity Text)</label>
                  <input 
                    type="text"
                    className="neya-input"
                    placeholder="VD: Discord VR Bot, VRChat Meta Quest"
                    value={botTextInput}
                    onChange={e => setBotTextInput(e.target.value)}
                    style={{ fontSize: '12px' }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '10px', marginTop: '6px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                {botVrStatus.state !== 'online' ? (
                  <button 
                    type="button"
                    onClick={handleStartBotVr}
                    disabled={loadingBot}
                    className="btn-neya btn-neya-primary"
                    style={{ padding: '8px 20px', fontSize: '12.5px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Play size={13} /> {loadingBot ? 'Đang kết nối...' : 'Kích Hoạt Bot VR Gateway'}
                  </button>
                ) : (
                  <>
                    <button 
                      type="button"
                      onClick={handleUpdateBotVr}
                      disabled={loadingBot}
                      className="btn-neya btn-neya-primary"
                      style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <RefreshCw size={12} /> Cập nhật trạng thái
                    </button>

                    <button 
                      type="button"
                      onClick={handleStopBotVr}
                      disabled={loadingBot}
                      className="btn-neya btn-neya-danger"
                      style={{ padding: '8px 16px', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}
                    >
                      <Square size={12} /> Dừng Bot VR
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right: Live Bot Card Preview */}
          <div className="glass-panel" style={{ padding: '16px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase', display: 'block', marginBottom: '12px' }}>
              Trạng Thái Bot VR Realtime
            </span>

            <div style={{
              background: '#111214',
              borderRadius: '8px',
              padding: '16px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ position: 'relative', width: '56px', height: '56px' }}>
                  <img 
                    src={botVrStatus.botInfo?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"}
                    alt="Bot Avatar"
                    style={{ width: '56px', height: '56px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  {/* Status Indicator Badge on Bot Avatar */}
                  <AvatarStatusBadge status="vr" size={18} />
                </div>

                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#f2f3f5' }}>
                      {botVrStatus.botInfo?.username || 'Discord Bot'}
                    </span>
                    <span style={{ fontSize: '9px', padding: '1px 4px', background: '#5865F2', color: '#fff', borderRadius: '3px', fontWeight: 700 }}>
                      BOT
                    </span>
                    <span style={{ fontSize: '9.5px', padding: '1px 5px', background: 'rgba(35, 165, 90, 0.15)', color: '#23a55a', border: '1px solid rgba(35, 165, 90, 0.35)', borderRadius: '3px', fontWeight: 600 }}>
                      VR Oculus
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: '#949ba4', marginTop: '2px' }}>
                    ID: {botVrStatus.botInfo?.id || 'Chưa kết nối'}
                  </div>
                </div>
              </div>

              {/* Status Badge Tag */}
              <div style={{
                padding: '8px 12px',
                borderRadius: '6px',
                background: botVrStatus.state === 'online' ? 'rgba(35, 165, 90, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: botVrStatus.state === 'online' ? '1px solid rgba(35, 165, 90, 0.3)' : '1px solid var(--border-subtle)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}>
                <span style={{ fontSize: '11.5px', color: '#8b949e' }}>Kết nối Gateway:</span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: botVrStatus.state === 'online' ? '#10b981' : '#f59e0b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: botVrStatus.state === 'online' ? '#10b981' : '#f59e0b' }} />
                  {botVrStatus.state === 'online' ? 'Đang Chạy VR (Online)' : botVrStatus.state === 'connecting' ? 'Đang kết nối...' : 'Chưa chạy'}
                </span>
              </div>

              {/* Bot Activity display */}
              <div style={{ padding: '8px 10px', borderRadius: '4px', background: 'rgba(0, 0, 0, 0.3)', fontSize: '11.5px', color: '#dbdee1' }}>
                <span style={{ color: '#8b949e', fontSize: '10.5px', display: 'block', marginBottom: '2px' }}>Hoạt động:</span>
                Playing <strong>{botVrStatus.customText || 'Discord VR Bot'}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* TAB 2: RICH PRESENCE CHO DANH SÁCH TOKEN (ĐÃ FIX TRIỆT ĐỂ LỖI RPC)     */}
      {/* ==================================================================== */}
      {activeSubTab === 'userRpc' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(380px, 1fr) 360px', gap: '16px', alignItems: 'start' }}>
          
          {/* LEFT: Controls & Form */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            
            {/* SECTION 1: META STATUS & AVATAR BADGE */}
            <div className="glass-panel" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                    1. Trạng Thái Hiển Thị (Meta Status &amp; Avatar Badge)
                  </h4>
                  <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                    Chọn Meta VR để hiển thị kính VR xanh trên avatar tài khoản.
                  </p>
                </div>
              </div>

              {/* Status Selectors Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: '8px', marginBottom: '14px' }}>
                {/* Meta VR Status */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('vr')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'vr' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                    background: formData.status === 'vr' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ marginBottom: '6px' }}>
                    <VrHeadsetBadge size={22} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: formData.status === 'vr' ? '#10b981' : '#f8fafc' }}>
                    Meta VR Status
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Kính VR Xanh
                  </span>
                </button>

                {/* Online */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('online')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'online' && formData.device !== 'vr' ? '1px solid #10b981' : '1px solid var(--border-subtle)',
                    background: formData.status === 'online' && formData.device !== 'vr' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#23a55a', marginBottom: '10px', marginTop: '4px' }} />
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'online' && formData.device !== 'vr' ? '#10b981' : '#f8fafc' }}>
                    Trực Tuyến
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Chấm Online
                  </span>
                </button>

                {/* Idle */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('idle')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'idle' ? '1px solid #f59e0b' : '1px solid var(--border-subtle)',
                    background: formData.status === 'idle' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#f0b232', marginBottom: '10px', marginTop: '4px', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: '-1px', left: '-1px', width: '10px', height: '10px', borderRadius: '50%', background: '#0b0e14' }} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'idle' ? '#f59e0b' : '#f8fafc' }}>
                    Chờ Máy
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    Mặt trăng Idle
                  </span>
                </button>

                {/* DND */}
                <button 
                  type="button"
                  onClick={() => handleSelectStatus('dnd')}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    padding: '10px 8px',
                    borderRadius: '6px',
                    border: formData.status === 'dnd' ? '1px solid #f43f5e' : '1px solid var(--border-subtle)',
                    background: formData.status === 'dnd' ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: '#f23f43', marginBottom: '10px', marginTop: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '8px', height: '2px', background: '#0b0e14' }} />
                  </div>
                  <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'dnd' ? '#f43f5e' : '#f8fafc' }}>
                    Đừng Làm Phiền
                  </span>
                  <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                    DND Trừ Đỏ
                  </span>
                </button>
              </div>

              {/* Custom Status Input & Platform Options */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 180px', gap: '12px', alignItems: 'end' }}>
                <div>
                  <label className="neya-label">
                    Dòng trạng thái tuỳ chỉnh (Custom Status Text)
                  </label>
                  <input 
                    type="text"
                    className="neya-input"
                    placeholder="Ví dụ: chill with tdintasked"
                    value={formData.customStatus}
                    onChange={e => handleChange('customStatus', e.target.value)}
                    style={{ fontSize: '12.5px' }}
                  />
                </div>

                <div>
                  <label className="neya-label">
                    Nền tảng Gateway
                  </label>
                  <select 
                    className="neya-select"
                    value={formData.device}
                    onChange={e => handleChange('device', e.target.value)}
                    style={{ fontSize: '12px', padding: '7px 10px' }}
                  >
                    <option value="vr">Discord VR (Oculus Meta)</option>
                    <option value="desktop">Desktop Client (Windows)</option>
                    <option value="mobile">Mobile App (Android/iOS)</option>
                    <option value="web">Web Browser (Chrome)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* SECTION 2: RICH PRESENCE CONFIGURATION */}
            <div className="glass-panel" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div>
                  <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                    2. Cấu Hình Hoạt Động (Rich Presence Activity)
                  </h4>
                  <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                    Treo game đang chơi, stream Twitch, nghe Spotify hoặc số giờ ảo tuỳ biến.
                  </p>
                </div>

                {/* Presets Chips */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {presets.map((p, i) => (
                    <button 
                      key={i}
                      type="button"
                      onClick={() => applyPreset(p)}
                      className="btn-neya btn-neya-ghost"
                      style={{ padding: '3px 8px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '4px' }}
                    >
                      {p.icon} {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {/* Row 1: Name, Type, AppId */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 140px 140px', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Tên Game / Ứng Dụng (rpcName)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: VRChat, VALORANT, Visual Studio Code"
                      value={formData.rpcName}
                      onChange={e => handleChange('rpcName', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="neya-label">Loại Hoạt Động</label>
                    <select 
                      className="neya-select"
                      value={formData.rpcType}
                      onChange={e => handleChange('rpcType', Number(e.target.value))}
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    >
                      <option value={0}>Chơi Game (Playing)</option>
                      <option value={1}>Phát Live (Streaming)</option>
                      <option value={2}>Nghe Nhạc (Listening)</option>
                      <option value={3}>Xem (Watching)</option>
                      <option value={5}>Thi Đấu (Competing)</option>
                    </select>
                  </div>

                  <div>
                    <label className="neya-label">Discord App ID</label>
                    <input 
                      type="text"
                      className="neya-input mono"
                      placeholder="VD: 438122941302374400"
                      value={formData.rpcAppId}
                      onChange={e => handleChange('rpcAppId', e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 2: Details & State */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Dòng 1: Chi tiết (Details)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: Oculus VR · Cyber Lounge"
                      value={formData.rpcDetails}
                      onChange={e => handleChange('rpcDetails', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="neya-label">Dòng 2: Trạng thái (State)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="VD: In Party (5/10)"
                      value={formData.rpcState}
                      onChange={e => handleChange('rpcState', e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 3: Time Counter & Custom Hours */}
                <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '12px', alignItems: 'end' }}>
                  <div>
                    <label className="neya-label">Bộ đếm thời gian chơi</label>
                    <select 
                      className="neya-select"
                      value={formData.rpcTimeMode}
                      onChange={e => handleChange('rpcTimeMode', e.target.value)}
                      style={{ fontSize: '12px', padding: '7px 10px' }}
                    >
                      <option value="none">Không hiển thị</option>
                      <option value="custom_hours">Số giờ ảo (12B tiếng)</option>
                      <option value="live">Thời gian thực (Live)</option>
                    </select>
                  </div>

                  {formData.rpcTimeMode === 'custom_hours' ? (
                    <div>
                      <label className="neya-label">
                        Số giờ đã chơi (Hiện: <strong style={{ color: '#38bdf8' }}>{formatHours(formData.rpcCustomHours)} giờ</strong>)
                      </label>
                      <input 
                        type="text"
                        className="neya-input mono"
                        placeholder="12938194812"
                        value={formData.rpcCustomHours}
                        onChange={e => handleChange('rpcCustomHours', e.target.value)}
                      />
                    </div>
                  ) : (
                    <div style={{ fontSize: '12px', color: '#64748b', paddingBottom: '8px' }}>
                      {formData.rpcTimeMode === 'live' ? 'Đồng hồ đếm giây từ lúc bắt đầu online' : 'Ẩn mốc thời gian trên profile'}
                    </div>
                  )}
                </div>

                {/* Streaming URL nếu chọn loại 1 */}
                {Number(formData.rpcType) === 1 && (
                  <div>
                    <label className="neya-label">Twitch / YouTube Stream URL</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="https://twitch.tv/discord"
                      value={formData.rpcStreamUrl}
                      onChange={e => handleChange('rpcStreamUrl', e.target.value)}
                    />
                  </div>
                )}

                {/* Row 4: Images */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Hình ảnh lớn (Large Image URL / Asset Key)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="URL ảnh hoặc key"
                      value={formData.rpcLargeImage}
                      onChange={e => handleChange('rpcLargeImage', e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="neya-label">Hình ảnh nhỏ (Small Image URL / Asset Key)</label>
                    <input 
                      type="text"
                      className="neya-input"
                      placeholder="URL ảnh góc dưới"
                      value={formData.rpcSmallImage}
                      onChange={e => handleChange('rpcSmallImage', e.target.value)}
                    />
                  </div>
                </div>

                {/* Row 5: Buttons */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label className="neya-label">Nút bấm 1 (Nhãn &amp; Link)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Nhãn nút 1"
                        style={{ width: '130px' }}
                        value={formData.rpcButton1Label}
                        onChange={e => handleChange('rpcButton1Label', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="https://discord.gg/..."
                        value={formData.rpcButton1Url}
                        onChange={e => handleChange('rpcButton1Url', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="neya-label">Nút bấm 2 (Nhãn &amp; Link)</label>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="Nhãn nút 2"
                        style={{ width: '130px' }}
                        value={formData.rpcButton2Label}
                        onChange={e => handleChange('rpcButton2Label', e.target.value)}
                      />
                      <input 
                        type="text"
                        className="neya-input"
                        placeholder="https://..."
                        value={formData.rpcButton2Url}
                        onChange={e => handleChange('rpcButton2Url', e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons & Clear-Old Checkbox */}
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', userSelect: 'none' }}>
                  <input 
                    type="checkbox"
                    checked={clearFirst}
                    onChange={e => setClearFirst(e.target.checked)}
                    style={{ cursor: 'pointer', accentColor: '#38bdf8' }}
                  />
                  <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                    Tự động xóa sạch RPC cũ trước khi áp dụng (khuyên dùng để tránh kẹt Game cũ)
                  </span>
                </label>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    type="button"
                    onClick={handleClearAllRpc}
                    disabled={clearing}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '7px 14px', fontSize: '12px' }}
                  >
                    <Trash2 size={12} /> Xóa trắng RPC
                  </button>

                  <button 
                    type="button"
                    onClick={handleApplyAll}
                    disabled={saving}
                    className="btn-neya btn-neya-primary"
                    style={{ padding: '7px 20px', fontSize: '12.5px', fontWeight: 600 }}
                  >
                    <Zap size={13} /> {saving ? 'Đang gửi gói lệnh...' : `Lưu & Áp Dụng Cho Tất Cả (${totalTokens} Token)`}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Realistic Discord Profile Preview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="glass-panel" style={{ padding: '16px', position: 'sticky', top: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                  Xem Trước Discord Profile
                </span>
                <span style={{ fontSize: '10.5px', color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981' }} />
                  Realtime Gateway Preview
                </span>
              </div>

              {/* Realistic Discord User Card */}
              <div style={{
                background: '#111214',
                borderRadius: '8px',
                overflow: 'hidden',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                {/* Banner */}
                <div style={{
                  height: '70px',
                  background: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
                  position: 'relative'
                }} />

                {/* Avatar + Status Indicator */}
                <div style={{ padding: '0 16px', position: 'relative' }}>
                  <div style={{
                    position: 'relative',
                    width: '68px',
                    height: '68px',
                    marginTop: '-34px',
                    marginBottom: '10px'
                  }}>
                    <img 
                      src={previewAvatar}
                      alt="Discord Avatar"
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: '50%',
                        border: '5px solid #111214',
                        background: '#1e1f22',
                        objectFit: 'cover'
                      }}
                    />
                    {/* Status Indicator Badge: VR Goggles or Standard Dot */}
                    <AvatarStatusBadge status={formData.status} size={20} />
                  </div>
                </div>

                {/* User Names */}
                <div style={{ padding: '0 16px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#f2f3f5' }}>
                      {previewUsername}
                    </span>
                    {formData.status === 'vr' && (
                      <span style={{ fontSize: '9.5px', padding: '1px 5px', background: 'rgba(35, 165, 90, 0.15)', color: '#23a55a', border: '1px solid rgba(35, 165, 90, 0.35)', borderRadius: '3px', fontWeight: 600 }}>
                        VR Oculus
                      </span>
                    )}
                  </div>

                  <div style={{ fontSize: '11px', color: '#949ba4', marginTop: '1px' }}>
                    @{previewUsername.toLowerCase()}
                  </div>

                  {/* Custom Status Bubble */}
                  {formData.customStatus && (
                    <div style={{
                      marginTop: '8px',
                      fontSize: '11.5px',
                      color: '#dbdee1',
                      background: 'rgba(255, 255, 255, 0.04)',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      border: '1px solid rgba(255, 255, 255, 0.06)'
                    }}>
                      {formData.customStatus}
                    </div>
                  )}

                  {/* Activity Box (Game / Rich Presence) */}
                  {formData.rpcName && (
                    <div style={{
                      marginTop: '12px',
                      padding: '12px',
                      background: 'rgba(0, 0, 0, 0.3)',
                      borderRadius: '6px',
                      border: '1px solid rgba(255, 255, 255, 0.06)'
                    }}>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: '#b5bac1', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '8px' }}>
                        {formData.rpcType === 1 ? 'Streaming' : formData.rpcType === 2 ? 'Listening to Spotify' : formData.status === 'vr' ? 'Playing in VR' : 'Playing a Game'}
                      </div>

                      <div style={{ display: 'flex', gap: '10px' }}>
                        {/* Image Asset */}
                        <div style={{ position: 'relative', width: '48px', height: '48px', flexShrink: 0 }}>
                          <img 
                            src={formData.rpcLargeImage || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100"} 
                            alt="RPC Large"
                            style={{ width: '48px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                          />
                          {formData.rpcSmallImage && (
                            <img 
                              src={formData.rpcSmallImage} 
                              alt="RPC Small"
                              style={{
                                position: 'absolute',
                                bottom: '-4px',
                                right: '-4px',
                                width: '18px',
                                height: '18px',
                                borderRadius: '50%',
                                border: '2px solid #111214',
                                objectFit: 'cover'
                              }}
                            />
                          )}
                        </div>

                        {/* Text info */}
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#f2f3f5', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {formData.rpcName}
                          </div>
                          {formData.rpcDetails && (
                            <div style={{ fontSize: '11px', color: '#b5bac1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {formData.rpcDetails}
                            </div>
                          )}
                          {formData.rpcState && (
                            <div style={{ fontSize: '11px', color: '#b5bac1', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {formData.rpcState}
                            </div>
                          )}
                          {formData.rpcTimeMode === 'custom_hours' && (
                            <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 600, marginTop: '2px' }}>
                              {formatHours(formData.rpcCustomHours)}h elapsed
                            </div>
                          )}
                          {formData.rpcTimeMode === 'live' && (
                            <div style={{ fontSize: '11px', color: '#10b981', fontWeight: 600, marginTop: '2px' }}>
                              00:15 elapsed
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      {(formData.rpcButton1Label || formData.rpcButton2Label) && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '10px' }}>
                          {formData.rpcButton1Label && (
                            <div style={{
                              padding: '5px 10px',
                              background: 'rgba(255, 255, 255, 0.06)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              textAlign: 'center',
                              color: '#f8fafc',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px'
                            }}>
                              {formData.rpcButton1Label} <ExternalLink size={10} />
                            </div>
                          )}
                          {formData.rpcButton2Label && (
                            <div style={{
                              padding: '5px 10px',
                              background: 'rgba(255, 255, 255, 0.04)',
                              border: '1px solid rgba(255, 255, 255, 0.08)',
                              borderRadius: '4px',
                              fontSize: '11px',
                              fontWeight: 600,
                              textAlign: 'center',
                              color: '#94a3b8',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '5px'
                            }}>
                              {formData.rpcButton2Label} <ExternalLink size={10} />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Active Sessions List Mini */}
              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '11px', fontWeight: 600, color: '#64748b', marginBottom: '8px' }}>
                  Trạng thái kết nối ({sessions?.length || 0} tài khoản)
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '140px', overflowY: 'auto' }}>
                  {sessions && sessions.length > 0 ? (
                    sessions.map((s, idx) => (
                      <div 
                        key={s.id} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between',
                          padding: '4px 8px', 
                          borderRadius: '4px', 
                          background: 'rgba(255, 255, 255, 0.02)',
                          fontSize: '11px' 
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            background: s.state === 'online' ? '#10b981' : s.state === 'connecting' ? '#38bdf8' : '#64748b'
                          }} />
                          <span style={{ fontWeight: 600, color: '#f8fafc' }}>
                            {s.username || s.label}
                          </span>
                        </div>
                        <span className="mono" style={{ fontSize: '10px', color: '#64748b' }}>
                          {s.state}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                      Chưa có token nào trong kho.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
