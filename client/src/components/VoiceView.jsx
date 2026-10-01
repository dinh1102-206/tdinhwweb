import React, { useState, useEffect } from 'react';
import { Volume2, Radio, Square, Play, MicOff, Headphones, CheckCircle2, AlertCircle, Save } from 'lucide-react';
import { useModal } from '../context/ModalContext';

export default function VoiceView({ sessions, onRefresh }) {
  const { confirm, toast } = useModal();
  const [guildId, setGuildId] = useState('');
  const [channelId, setChannelId] = useState('');
  const [mute, setMute] = useState(true);
  const [deaf, setDeaf] = useState(true);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tự động load cấu hình đã lưu từ Backend
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          if (data.config.guildId) setGuildId(data.config.guildId);
          if (data.config.channelId) setChannelId(data.config.channelId);
          if (data.config.mute !== undefined) setMute(data.config.mute);
          if (data.config.deaf !== undefined) setDeaf(data.config.deaf);
        }
      })
      .catch(() => {});
  }, []);

  // Áp dụng treo voice cho TẤT CẢ token và LƯU BACKEND
  const handleJoinAll = async (e) => {
    if (e) e.preventDefault();
    if (!guildId.trim() || !channelId.trim()) {
      alert('Vui lòng nhập đầy đủ Server ID (Guild ID) và Voice Channel ID!');
      return;
    }

    setLoading(true);
    setStatusMsg('');
    try {
      // 1. Lưu cấu hình cố định vào Backend
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guildId: guildId.trim(),
          channelId: channelId.trim(),
          mute,
          deaf
        })
      });

      // 2. Kích hoạt tham gia voice cho tất cả token
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          guildId: guildId.trim(),
          channelId: channelId.trim(),
          mute,
          deaf
        })
      });
      if (!res.ok) throw new Error('Thao tác thất bại');
      setStatusMsg(`Đã lưu cấu hình vào Backend và kích hoạt Voice cho TẤT CẢ (${sessions?.length || 0}) token!`);
      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Cho TẤT CẢ token rời voice
  const handleLeaveAll = async () => {
    const ok = await confirm({
      title: 'Rời Phòng Voice',
      message: 'Bạn có chắc chắn muốn cho TẤT CẢ các token đang treo voice ngắt kết nối và rời khỏi phòng thoại không?',
      confirmText: 'Rời Phòng Voice',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setLoading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leave' })
      });
      if (!res.ok) throw new Error('Thao tác thất bại');
      toast('Đã cho TẤT CẢ token rời phòng voice thành công!', 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const connectedCount = sessions?.filter(s => s.voiceState === 'connected').length || 0;
  const totalTokens = sessions?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px' }}>
            <Volume2 size={12} color="#38bdf8" /> HỆ THỐNG VOICE HANG 24/7
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc' }}>
            Tự Động Treo Voice 24/7 Toàn Bộ Token
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>
            Chỉ cần nhập ID một lần duy nhất — toàn bộ token trong kho sẽ đồng loạt tham gia phòng voice và duy trì kết nối 24/7.
          </p>
        </div>

        <div className={`pill-badge ${connectedCount > 0 ? 'active' : ''}`}>
          <Radio size={12} color={connectedCount > 0 ? '#10b981' : '#94a3b8'} />
          Đang trong voice: <strong style={{ color: connectedCount > 0 ? '#10b981' : '#94a3b8' }}>{connectedCount} / {totalTokens} token</strong>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: '#10b981', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#10b981" /> {statusMsg}
        </div>
      )}

      {/* Control Panel: Áp dụng cho TẤT CẢ Token */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <form onSubmit={handleJoinAll}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '18px' }}>
            <div>
              <label className="neya-label">Server ID (Guild ID) *</label>
              <input 
                type="text" 
                className="neya-input mono" 
                value={guildId}
                onChange={e => setGuildId(e.target.value)}
                placeholder="VD: 120539129482910492"
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                ID của máy chủ Discord chứa kênh voice
              </span>
            </div>

            <div>
              <label className="neya-label">Voice Channel ID (Kênh Thoại) *</label>
              <input 
                type="text" 
                className="neya-input mono" 
                value={channelId}
                onChange={e => setChannelId(e.target.value)}
                placeholder="VD: 120539129482910499"
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                ID của kênh thoại cần treo 24/7
              </span>
            </div>
          </div>

          {/* Tùy chọn Mute / Deafen */}
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 500, color: '#f8fafc' }}>
              <input 
                type="checkbox" 
                checked={mute} 
                onChange={e => setMute(e.target.checked)} 
                style={{ width: '15px', height: '15px', accentColor: '#38bdf8' }}
              />
              <MicOff size={14} color={mute ? "#38bdf8" : "#94a3b8"} />
              Tắt mic (Self Mute)
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 500, color: '#f8fafc' }}>
              <input 
                type="checkbox" 
                checked={deaf} 
                onChange={e => setDeaf(e.target.checked)} 
                style={{ width: '15px', height: '15px', accentColor: '#38bdf8' }}
              />
              <Headphones size={14} color={deaf ? "#38bdf8" : "#94a3b8"} />
              Tắt tai nghe (Self Deafen)
            </label>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button 
              type="submit" 
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-neya-primary"
              style={{ padding: '9px 20px', fontSize: '13px' }}
            >
              <Play size={13} fill="currentColor" /> {loading ? 'Đang gửi lệnh...' : `Kích hoạt treo Voice cho TẤT CẢ (${totalTokens} token)`}
            </button>

            <button 
              type="button" 
              onClick={handleLeaveAll}
              disabled={loading || connectedCount === 0}
              className="btn-neya btn-neya-danger"
              style={{ padding: '10px 20px', fontSize: '13px' }}
            >
              <Square size={13} fill="currentColor" /> Cho tất cả rời Voice
            </button>
          </div>
        </form>
      </div>

      {/* Realtime Tokens Voice Status */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc', marginBottom: '14px' }}>
          TRẠNG THÁI VOICE TỪNG TOKEN ({totalTokens})
        </h4>

        {totalTokens === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#9ba4b5' }}>
            Chưa có token nào. Vui lòng vào mục "Kho Token" để nạp danh sách token trước.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
            {sessions.map((s, idx) => {
              const isConn = s.voiceState === 'connected';
              return (
                <div 
                  key={s.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    borderRadius: '8px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="mono" style={{ fontSize: '10px', color: '#616a7d' }}>#{idx + 1}</span>
                    <img 
                      src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                      alt="Avatar" 
                      style={{ width: '24px', height: '24px', borderRadius: '50%' }}
                    />
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#f5f7fc' }}>
                      {s.username || s.label}
                    </span>
                  </div>

                  <span 
                    className="pill-badge" 
                    style={{ 
                      fontSize: '10px', 
                      padding: '2px 7px',
                      color: isConn ? '#38ef7d' : '#9ba4b5',
                      borderColor: isConn ? 'rgba(56, 239, 125, 0.3)' : 'rgba(255,255,255,0.08)'
                    }}
                  >
                    {isConn ? '● Trong Voice' : '○ Rời Voice'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
