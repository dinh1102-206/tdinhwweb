import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Code2, 
  Glasses, 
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
  Info
} from 'lucide-react';

export default function StatusRpcView({ sessions, onRefresh }) {
  const [formData, setFormData] = useState({
    device: 'vr',
    status: 'online',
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

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tự động load cấu hình RPC đã lưu từ Backend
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

  const applyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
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
      rpcButton1Label: preset.rpcButton1Label || prev.rpcButton1Label,
      rpcButton1Url: preset.rpcButton1Url || prev.rpcButton1Url,
    }));
  };

  // Áp dụng Status & RPC cho TẤT CẢ token và LƯU VÀO BACKEND
  const handleApplyAll = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatusMsg('');
    try {
      // 1. Lưu cấu hình cố định vào Backend
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      // 2. Cập nhật và khởi chạy cho tất cả sessions
      const res = await fetch('/api/sessions/update-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Cập nhật thất bại');

      // Tự động kích hoạt toàn bộ token nếu đang tắt
      await fetch('/api/sessions/start-all', { method: 'POST' });

      if (onRefresh) await onRefresh();
      setStatusMsg(`Đã lưu cấu hình và gửi gói lệnh Rich Presence đến Discord Gateway cho ${sessions?.length || 0} token!`);
      setTimeout(() => setStatusMsg(''), 5000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const presets = [
    {
      label: 'Oculus VR 12B Giờ',
      icon: <Glasses size={13} color="#00f2fe" />,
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
      icon: <Crosshair size={13} color="#ff4b4b" />,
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
      icon: <Music size={13} color="#38ef7d" />,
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
      icon: <Tv size={13} color="#b388ff" />,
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
  const errorSessions = sessions?.filter(s => s.state === 'error') || [];
  const stoppedCount = sessions?.filter(s => s.state === 'stopped').length || 0;

  // Format số giờ để hiển thị trên preview
  const formatHours = (hoursStr) => {
    const n = Number(hoursStr);
    if (isNaN(n) || n <= 0) return '0';
    return n.toLocaleString('en-US');
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(340px, 1fr) 350px', gap: '24px', alignItems: 'start' }}>
      {/* Left Form: Cấu hình Rich Presence toàn diện */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div className="pill-badge active" style={{ marginBottom: '8px' }}>
          <Sparkles size={12} color="#00f2fe" /> RICH PRESENCE &amp; GATEWAY IDENTIFY
        </div>
        <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc', marginBottom: '4px' }}>
          Tùy Chỉnh Trạng Thái &amp; Rich Presence Nâng Cao
        </h3>
        <p style={{ fontSize: '13px', color: '#9ba4b5', marginBottom: '16px' }}>
          Giả lập Custom VR Status (Oculus Quest), tùy biến số giờ đã chơi (ví dụ 12938194812 tiếng), các nút bấm (Buttons) và áp dụng cho <strong>tất cả {totalTokens} token</strong>.
        </p>

        {/* Token Live Health Status Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <span className="pill-badge" style={{ 
            color: onlineCount > 0 ? '#38ef7d' : '#9ba4b5', 
            borderColor: onlineCount > 0 ? 'rgba(56, 239, 125, 0.4)' : undefined,
            background: onlineCount > 0 ? 'rgba(56, 239, 125, 0.1)' : undefined
          }}>
            <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: onlineCount > 0 ? '#38ef7d' : '#888', display: 'inline-block', marginRight: '4px' }}></span>
            {onlineCount} / {totalTokens} Token Online
          </span>

          {errorSessions.length > 0 && (
            <span className="pill-badge" style={{ color: '#ff6b6b', borderColor: 'rgba(255, 75, 75, 0.4)', background: 'rgba(255, 75, 75, 0.12)' }}>
              <AlertCircle size={10} style={{ marginRight: '3px' }} /> {errorSessions.length} Token Lỗi (4004)
            </span>
          )}

          {stoppedCount > 0 && (
            <span className="pill-badge" style={{ color: '#ffb703' }}>
              {stoppedCount} Token Chưa Bật
            </span>
          )}

          <button 
            type="button" 
            onClick={async () => {
              await fetch('/api/sessions/start-all', { method: 'POST' });
              if (onRefresh) onRefresh();
            }}
            className="btn-neya btn-neya-ghost" 
            style={{ padding: '3px 8px', fontSize: '11px', marginLeft: 'auto' }}
            title="Gửi lại kết nối cho toàn bộ token"
          >
            <RefreshCw size={11} /> Kết nối lại
          </button>
        </div>

        {/* Error Alert Box if any token is dead */}
        {errorSessions.length > 0 && (
          <div style={{ 
            padding: '12px 14px', 
            borderRadius: '8px', 
            background: 'rgba(255, 75, 75, 0.1)', 
            border: '1px solid rgba(255, 75, 75, 0.35)', 
            color: '#ff6b6b', 
            fontSize: '12px', 
            marginBottom: '16px' 
          }}>
            <div style={{ fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <AlertCircle size={14} /> Phát hiện {errorSessions.length} Token không hợp lệ:
            </div>
            {errorSessions.slice(0, 3).map(s => (
              <div key={s.id} style={{ fontSize: '11px', color: '#ffaaaa', marginBottom: '2px' }}>
                • <strong>{s.username || s.id}</strong>: {s.lastMessage || 'Token hết hạn hoặc sai mật khẩu (Close 4004)'}
              </div>
            ))}
            <div style={{ marginTop: '8px', fontSize: '11px', color: '#b5bac1' }}>
              💡 Token bị đổi mật khẩu hoặc hết hạn thì RPC sẽ không thể hiển thị trên Discord. Vui lòng sang tab <strong>Kho Token</strong> để cập nhật token mới!
            </div>
          </div>
        )}

        {statusMsg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.12)', border: '1px solid rgba(56, 239, 125, 0.35)', color: '#38ef7d', fontSize: '12px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={14} color="#38ef7d" /> {statusMsg}
          </div>
        )}

        {/* Presets */}
        <div style={{ marginBottom: '18px' }}>
          <label className="neya-label">Mẫu nhanh (Presets)</label>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {presets.map((p, idx) => (
              <button 
                key={idx}
                type="button" 
                onClick={() => applyPreset(p)}
                className="btn-neya btn-neya-ghost" 
                style={{ padding: '6px 12px', fontSize: '11px', display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                {p.icon} {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* 1. Thiết bị giả lập Gateway & Online Status */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label className="neya-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Glasses size={12} color="#00f2fe" /> Giả lập Thiết bị (Device Identity)
            </label>
            <select className="neya-select" value={formData.device} onChange={e => handleChange('device', e.target.value)}>
              <option value="vr">VR Status (Oculus Meta Quest VR · android)</option>
              <option value="desktop">Desktop Client (Windows Discord)</option>
              <option value="mobile">Mobile (Android Phone)</option>
              <option value="console">Console (PlayStation 5)</option>
              <option value="web">Web Browser (Chrome)</option>
            </select>
          </div>

          <div>
            <label className="neya-label">Trạng thái Online</label>
            <select className="neya-select" value={formData.status} onChange={e => handleChange('status', e.target.value)}>
              <option value="online">Online (Sáng đèn xanh)</option>
              <option value="idle">Idle (Trạng thái chờ - vàng)</option>
              <option value="dnd">Do Not Disturb (Không làm phiền - đỏ)</option>
              <option value="invisible">Invisible (Ẩn danh)</option>
            </select>
          </div>

          <div style={{ gridColumn: 'span 2' }}>
            <label className="neya-label">Custom Status Text (Tin nhắn trạng thái)</label>
            <input className="neya-input" value={formData.customStatus} onChange={e => handleChange('customStatus', e.target.value)} placeholder="VD: chill with tdintasked..." />
          </div>
        </div>

        {/* 2. Cấu hình RPC Game / Activity */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
          <div>
            <label className="neya-label">Tên Game / App (RPC Name)</label>
            <input className="neya-input" value={formData.rpcName} onChange={e => handleChange('rpcName', e.target.value)} placeholder="VD: VRChat..." />
          </div>

          <div>
            <label className="neya-label">Kiểu hoạt động (Activity Type)</label>
            <select className="neya-select" value={formData.rpcType} onChange={e => handleChange('rpcType', Number(e.target.value))}>
              <option value={0}>Playing (Đang chơi)</option>
              <option value={1}>Streaming (Phát trực tiếp Twitch)</option>
              <option value={2}>Listening (Đang nghe)</option>
              <option value={3}>Watching (Đang xem)</option>
              <option value={5}>Competing (Thi đấu)</option>
            </select>
          </div>

          <div>
            <label className="neya-label">RPC Details (Chi tiết)</label>
            <input className="neya-input" value={formData.rpcDetails} onChange={e => handleChange('rpcDetails', e.target.value)} placeholder="VD: Oculus VR · Cyber Lounge..." />
          </div>

          <div>
            <label className="neya-label">RPC State (Trạng thái phụ)</label>
            <input className="neya-input" value={formData.rpcState} onChange={e => handleChange('rpcState', e.target.value)} placeholder="VD: In Party (5/10)..." />
          </div>
        </div>

        {/* 3. TÙY CHỈNH THỜI GIAN RPC (VÍ DỤ: ĐÃ CHƠI 12938194812 TIẾNG) */}
        <div style={{ 
          background: 'rgba(0, 242, 254, 0.04)', 
          border: '1px solid rgba(0, 242, 254, 0.22)', 
          borderRadius: '8px', 
          padding: '14px', 
          marginBottom: '16px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <Clock size={14} color="#00f2fe" />
            <span style={{ fontSize: '12px', fontWeight: 800, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Thời Gian RPC (Elapsed Timestamp Customizer)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="neya-label">Chế độ đếm thời gian</label>
              <select 
                className="neya-select" 
                value={formData.rpcTimeMode} 
                onChange={e => handleChange('rpcTimeMode', e.target.value)}
              >
                <option value="custom_hours">Số giờ tùy chỉnh (VD: 12938194812 tiếng)</option>
                <option value="live">Live Counter (Tính từ thời điểm hiện tại)</option>
                <option value="none">Không hiển thị thời gian</option>
              </select>
            </div>

            <div>
              <label className="neya-label">
                Số giờ đã chơi tùy chỉnh {formData.rpcTimeMode !== 'custom_hours' && '(Chỉ áp dụng khi chọn Số giờ)'}
              </label>
              <input 
                className="neya-input mono" 
                type="text"
                disabled={formData.rpcTimeMode !== 'custom_hours'}
                value={formData.rpcCustomHours} 
                onChange={e => handleChange('rpcCustomHours', e.target.value.replace(/[^0-9]/g, ''))} 
                placeholder="12938194812" 
                style={{ fontSize: '13px', color: '#00f2fe' }}
              />
            </div>
          </div>
          {formData.rpcTimeMode === 'custom_hours' && (
            <div style={{ fontSize: '11px', color: '#848e9f', marginTop: '6px' }}>
              ✦ Discord sẽ hiển thị hoạt động: <strong>{formatHours(formData.rpcCustomHours)} giờ đã chơi</strong> (tính chuẩn xác theo Epoch Milliseconds).
            </div>
          )}
        </div>

        {/* 4. Large / Small Image URLs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          <div>
            <label className="neya-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Image size={12} color="#00f2fe" /> URL Ảnh lớn (Large Image)
            </label>
            <input className="neya-input mono" value={formData.rpcLargeImage} onChange={e => handleChange('rpcLargeImage', e.target.value)} placeholder="https://..." style={{ fontSize: '11px' }} />
          </div>

          <div>
            <label className="neya-label">Tooltip ảnh lớn</label>
            <input className="neya-input" value={formData.rpcLargeText} onChange={e => handleChange('rpcLargeText', e.target.value)} placeholder="Tooltip ảnh lớn..." />
          </div>

          <div>
            <label className="neya-label" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <Image size={12} color="#00f2fe" /> URL Ảnh nhỏ góc (Small Image)
            </label>
            <input className="neya-input mono" value={formData.rpcSmallImage} onChange={e => handleChange('rpcSmallImage', e.target.value)} placeholder="https://..." style={{ fontSize: '11px' }} />
          </div>

          <div>
            <label className="neya-label">Tooltip ảnh nhỏ</label>
            <input className="neya-input" value={formData.rpcSmallText} onChange={e => handleChange('rpcSmallText', e.target.value)} placeholder="Tooltip ảnh nhỏ..." />
          </div>
        </div>

        {/* 5. Nút bấm tương tác (RPC Buttons) */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          border: '1px solid rgba(255, 255, 255, 0.06)', 
          borderRadius: '8px', 
          padding: '14px', 
          marginBottom: '20px' 
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '10px' }}>
            <ExternalLink size={13} color="#9ba4b5" />
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#f5f7fc' }}>
              Nút bấm tương tác (RPC Buttons)
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label className="neya-label">Tên Nút 1 (Button 1 Label)</label>
              <input className="neya-input" value={formData.rpcButton1Label} onChange={e => handleChange('rpcButton1Label', e.target.value)} placeholder="VD: Vào Discord Server..." />
              <label className="neya-label" style={{ marginTop: '6px' }}>Link Nút 1 (URL)</label>
              <input className="neya-input mono" value={formData.rpcButton1Url} onChange={e => handleChange('rpcButton1Url', e.target.value)} placeholder="https://..." style={{ fontSize: '11px' }} />
            </div>

            <div>
              <label className="neya-label">Tên Nút 2 (Button 2 Label)</label>
              <input className="neya-input" value={formData.rpcButton2Label} onChange={e => handleChange('rpcButton2Label', e.target.value)} placeholder="VD: Ghé thăm Web..." />
              <label className="neya-label" style={{ marginTop: '6px' }}>Link Nút 2 (URL)</label>
              <input className="neya-input mono" value={formData.rpcButton2Url} onChange={e => handleChange('rpcButton2Url', e.target.value)} placeholder="https://..." style={{ fontSize: '11px' }} />
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div>
          <button 
            type="button"
            onClick={handleApplyAll} 
            disabled={saving || totalTokens === 0}
            className="btn-neya btn-neya-cyan glow-effect" 
            style={{ width: '100%', padding: '12px', fontSize: '14px' }}
          >
            <Zap size={15} /> {saving ? 'Đang lưu và áp dụng cho toàn bộ...' : `Áp dụng RPC & VR Status cho TẤT CẢ (${totalTokens} token)`}
          </button>
        </div>
      </div>

      {/* Right: Live Discord Card Preview */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <div style={{ fontSize: '11px', color: '#848e9f', marginBottom: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Xem trước Discord Profile Card
        </div>

        <div className="discord-preview-card" style={{ width: '100%', maxWidth: '340px' }}>
          <div className="discord-banner" style={{ background: 'linear-gradient(135deg, #090c13 0%, #171d2b 100%)' }}>
            <div className="discord-avatar-wrap">
              <img 
                src="https://cdn.discordapp.com/embed/avatars/0.png" 
                alt="Avatar" 
                className="discord-avatar-img"
              />
              <div 
                className="discord-status-indicator" 
                style={{ 
                  background: formData.status === 'online' ? '#23a55a' : formData.status === 'idle' ? '#f0b232' : formData.status === 'dnd' ? '#f23f43' : '#80848e' 
                }}
              />
            </div>
          </div>

          <div className="discord-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="discord-username">tdintasked</div>
              {formData.device === 'vr' && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  background: 'rgba(0, 242, 254, 0.1)',
                  border: '1px solid rgba(0, 242, 254, 0.3)',
                  borderRadius: '4px',
                  padding: '2px 6px',
                  fontSize: '9px',
                  fontWeight: 800,
                  color: '#00f2fe'
                }}>
                  <Glasses size={10} color="#00f2fe" /> METAVR
                </div>
              )}
            </div>

            <div className="discord-handle">@{formData.device} · {formData.status}</div>

            {formData.customStatus && (
              <div style={{ fontSize: '12px', color: '#dbdee1', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MessageSquare size={12} color="#00f2fe" style={{ flexShrink: 0 }} /> {formData.customStatus}
              </div>
            )}

            {formData.rpcName && (
              <div className="discord-rpc-box">
                <div className="discord-rpc-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>
                    {formData.rpcType === 0 ? 'Playing a game' : formData.rpcType === 1 ? 'Streaming' : formData.rpcType === 2 ? 'Listening to' : formData.rpcType === 3 ? 'Watching' : 'Competing in'}
                  </span>
                  {formData.device === 'vr' && (
                    <span style={{ fontSize: '9px', color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '3px' }}>
                      <Glasses size={10} /> Oculus Quest
                    </span>
                  )}
                </div>

                <div className="discord-rpc-content">
                  <div className="discord-rpc-image-wrap">
                    <img 
                      src={formData.rpcLargeImage || "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop"} 
                      alt="RPC Large" 
                      className="discord-rpc-large-img"
                      onError={e => { e.target.src = "https://images.unsplash.com/photo-1622979135225-d2ba269bc1bd?w=150&auto=format&fit=crop"; }}
                    />
                    {formData.rpcSmallImage && (
                      <img 
                        src={formData.rpcSmallImage} 
                        alt="RPC Small" 
                        className="discord-rpc-small-img"
                        onError={e => { e.target.style.display = 'none'; }}
                      />
                    )}
                  </div>
                  <div style={{ overflow: 'hidden' }}>
                    <div className="discord-rpc-title" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {formData.rpcName}
                    </div>
                    {formData.rpcDetails && (
                      <div className="discord-rpc-text" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formData.rpcDetails}
                      </div>
                    )}
                    {formData.rpcState && (
                      <div className="discord-rpc-text" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {formData.rpcState}
                      </div>
                    )}

                    {/* HIỂN THỊ THỜI GIAN ĐÃ CHƠI CHÍNH XÁC */}
                    {formData.rpcTimeMode === 'custom_hours' && (
                      <div className="discord-rpc-text mono" style={{ color: '#00f2fe', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 700 }}>
                        <Clock size={11} color="#00f2fe" /> {formatHours(formData.rpcCustomHours)}h elapsed
                      </div>
                    )}
                    {formData.rpcTimeMode === 'live' && (
                      <div className="discord-rpc-text mono" style={{ color: '#38ef7d', marginTop: '3px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}>
                        <Radio size={10} color="#38ef7d" /> 00:01 elapsed
                      </div>
                    )}
                  </div>
                </div>

                {/* RPC Buttons Preview */}
                {(formData.rpcButton1Label || formData.rpcButton2Label) && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '5px', marginTop: '10px' }}>
                    {formData.rpcButton1Label && (
                      <div style={{
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.06)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textAlign: 'center',
                        color: '#f5f7fc',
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
                        padding: '6px 10px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: 700,
                        textAlign: 'center',
                        color: '#9ba4b5',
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
      </div>
    </div>
  );
}
