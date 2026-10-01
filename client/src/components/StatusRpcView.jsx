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
  RotateCcw,
  Check,
  Eye,
  Smartphone,
  Bot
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
  const [formData, setFormData] = useState({
    device: 'vr',
    status: 'vr', // 'vr' | 'online' | 'idle' | 'dnd' | 'invisible'
    customStatus: 'chill with tdintasked',
    rpcName: 'VRChat Meta Quest',
    rpcType: 0,
    rpcDetails: 'Oculus VR · Cyber Lounge',
    rpcState: 'In Party (5/10)',
    rpcAppId: '',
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

  // Chọn Status Presets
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

  // Xóa sạch RPC cũ / Reset Presence cho tất cả token
  const handleClearAllRpc = async () => {
    if (!confirm('Bạn có chắc muốn XÓA SẠCH toàn bộ Rich Presence & Activity đang treo trên Discord không?')) return;
    setClearing(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/sessions/clear-rpc', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi khi xóa RPC');
      
      // Xóa form RPC
      setFormData(prev => ({
        ...prev,
        rpcName: '',
        rpcDetails: '',
        rpcState: '',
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

  // Áp dụng Status & RPC cho TẤT CẢ token
  const handleApplyAll = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      // 1. Lưu cấu hình cố định vào Backend
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      // 2. Cập nhật và gửi lệnh Presence đến Discord Gateway (kèm tùy chọn clearFirst nếu bật)
      const res = await fetch('/api/sessions/update-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, clearFirst })
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');

      // Tự động kích hoạt toàn bộ token nếu có token đang tắt
      await fetch('/api/sessions/start-all', { method: 'POST' });

      if (onRefresh) await onRefresh();
      setStatusMsg(`✅ Đã gửi gói lệnh Status & Rich Presence đến Discord Gateway cho ${sessions?.length || 0} token thành công!`);
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const presets = [
    {
      label: 'Meta VR 12B Giờ',
      icon: <VrHeadsetBadge size={14} />,
      status: 'vr',
      device: 'vr',
      rpcName: 'VRChat Meta Quest',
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
      label: 'Valorant Radiant',
      icon: <Crosshair size={13} color="#f43f5e" />,
      status: 'dnd',
      device: 'desktop',
      rpcName: 'VALORANT',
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
      label: 'Spotify Phonk Live',
      icon: <Music size={13} color="#10b981" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Spotify',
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
    },
    {
      label: 'Twitch 4.5K Viewers',
      icon: <Tv size={13} color="#a855f7" />,
      status: 'online',
      device: 'desktop',
      rpcName: 'Twitch Live',
      rpcType: 1,
      rpcDetails: 'Cyber Code & Music Stream',
      rpcState: '4,520 người đang xem',
      rpcLargeImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=150&auto=format&fit=crop',
      rpcLargeText: 'Twitch Partner',
      rpcSmallImage: '',
      rpcSmallText: '',
      rpcTimeMode: 'live',
      rpcButton1Label: 'Xem Luồng Stream',
      rpcButton1Url: 'https://twitch.tv'
    }
  ];

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const connectingCount = sessions?.filter(s => s.state === 'connecting').length || 0;
  const errorSessions = sessions?.filter(s => s.state === 'error') || [];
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
      {/* Top Monitor Header Bar */}
      <div className="glass-panel" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <Sparkles size={14} color="#38bdf8" />
            <span style={{ fontSize: '11px', fontWeight: 600, color: '#38bdf8', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
              Meta Presence Gateway
            </span>
          </div>
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
            Trạng Thái Meta Status &amp; Rich Presence Nâng Cao
          </h3>
          <p style={{ fontSize: '12px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
            Huy hiệu kính VR xanh trên Avatar, số giờ ảo tuỳ chỉnh (12B giờ), tự động xóa RPC cũ trước khi áp dụng.
          </p>
        </div>

        {/* Live Token Status Badges & Quick Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <div className="stats-bar-item" style={{ background: 'rgba(255, 255, 255, 0.03)', padding: '5px 10px', borderRadius: '6px' }}>
            <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: onlineCount > 0 ? '#10b981' : '#64748b', display: 'inline-block' }} />
            <span style={{ fontSize: '11.5px', color: '#94a3b8' }}>Live:</span>
            <strong style={{ color: onlineCount > 0 ? '#10b981' : '#94a3b8', fontSize: '12px' }}>
              {onlineCount} / {totalTokens}
            </strong>
          </div>

          {stoppedCount > 0 && (
            <button 
              type="button" 
              onClick={async () => {
                await fetch('/api/sessions/start-all', { method: 'POST' });
                if (onRefresh) onRefresh();
              }}
              className="btn-neya btn-neya-ghost" 
              style={{ padding: '5px 10px', fontSize: '11.5px', color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.3)' }}
              title="Khởi động các token đang tắt"
            >
              <Play size={11} /> Bật {stoppedCount} token đang tắt
            </button>
          )}

          <button 
            type="button" 
            onClick={async () => {
              await fetch('/api/sessions/start-all', { method: 'POST' });
              if (onRefresh) onRefresh();
            }}
            className="btn-neya btn-neya-ghost" 
            style={{ padding: '5px 10px', fontSize: '11.5px' }}
            title="Kết nối lại toàn bộ token"
          >
            <RefreshCw size={11} /> Kết nối lại
          </button>

          <button 
            type="button" 
            onClick={handleClearAllRpc}
            disabled={clearing}
            className="btn-neya btn-neya-danger" 
            style={{ padding: '5px 12px', fontSize: '11.5px' }}
            title="Xóa toàn bộ game/activity đang treo trên Discord"
          >
            <Trash2 size={11} /> {clearing ? 'Đang xóa...' : 'Xóa sạch RPC cũ'}
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '12.5px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#10b981" /> {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '6px', background: 'rgba(244, 63, 94, 0.1)', border: '1px solid rgba(244, 63, 94, 0.3)', color: '#f43f5e', fontSize: '12.5px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={14} color="#f43f5e" /> {errorMsg}
        </div>
      )}

      {/* Main 2-Column Responsive Layout */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(380px, 1fr) 360px', gap: '16px', alignItems: 'start' }}>
        
        {/* LEFT COLUMN: Controls & Settings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* SECTION 1: META STATUS & AVATAR BADGE */}
          <div className="glass-panel" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <div>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  1. Trạng Thái Hiển Thị (Meta Status &amp; Avatar Badge)
                </h4>
                <p style={{ fontSize: '11.5px', color: '#8b949e', marginTop: '2px', margin: 0 }}>
                  Chọn Meta Quest VR để hiển thị kính VR xanh trên Avatar (không phải RPC game).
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

              {/* Invisible */}
              <button 
                type="button"
                onClick={() => handleSelectStatus('invisible')}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  padding: '10px 8px',
                  borderRadius: '6px',
                  border: formData.status === 'invisible' ? '1px solid #94a3b8' : '1px solid var(--border-subtle)',
                  background: formData.status === 'invisible' ? 'rgba(148, 163, 184, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                  textAlign: 'center'
                }}
              >
                <div style={{ width: '14px', height: '14px', borderRadius: '50%', border: '2.5px solid #80848e', marginBottom: '10px', marginTop: '4px' }} />
                <span style={{ fontSize: '11.5px', fontWeight: 600, color: formData.status === 'invisible' ? '#94a3b8' : '#f8fafc' }}>
                  Tàng Hình
                </span>
                <span style={{ fontSize: '9.5px', color: '#64748b', marginTop: '2px' }}>
                  Ẩn Offline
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
                  Thiết lập game đang chơi, stream Twitch, nghe Spotify hoặc số giờ ảo tuỳ biến.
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
                    placeholder="VD: VRChat Meta Quest, VALORANT"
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
                  <label className="neya-label">Application ID</label>
                  <input 
                    type="text"
                    className="neya-input mono"
                    placeholder="Snowflake ID (tuỳ chọn)"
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
                  <label className="neya-label">Hình ảnh lớn (Large Image URL)</label>
                  <input 
                    type="text"
                    className="neya-input"
                    placeholder="URL ảnh hoặc discord asset key"
                    value={formData.rpcLargeImage}
                    onChange={e => handleChange('rpcLargeImage', e.target.value)}
                  />
                </div>

                <div>
                  <label className="neya-label">Hình ảnh nhỏ (Small Image URL)</label>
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

            {/* SECTION 3: SUBMIT ACTIONS & CLEAR-OLD OPTION */}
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

        {/* RIGHT COLUMN: Realistic Discord Profile Preview */}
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
                  {firstSession?.isBot && (
                    <span style={{ fontSize: '9px', padding: '1px 4px', background: '#5865F2', color: '#fff', borderRadius: '3px', fontWeight: 700 }}>
                      BOT
                    </span>
                  )}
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
                      {/* Image Asset with overlay */}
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
                        {s.isBot && (
                          <span style={{ fontSize: '8px', padding: '0 3px', background: '#5865F2', color: '#fff', borderRadius: '2px', fontWeight: 700 }}>
                            BOT
                          </span>
                        )}
                      </div>
                      <span className="mono" style={{ fontSize: '10px', color: '#64748b' }}>
                        {s.state}
                      </span>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: '11px', color: '#64748b', textAlign: 'center', padding: '10px 0' }}>
                    Chưa có token nào. Hãy sang tab Kho Token để nạp.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
