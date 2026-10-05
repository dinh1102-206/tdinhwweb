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
      toast('Vui lòng nhập đầy đủ Server ID (Guild ID) và Voice Channel ID!', 'warning');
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
      const msg = `Đã kết nối Voice thành công cho TẤT CẢ (${sessions?.length || 0}) token!`;
      setStatusMsg(msg);
      toast(msg, 'success');
      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Persistent Voice Hang System
            </span>
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
            Tự Động Treo Voice 24/7 Toàn Bộ Token (Miễn Phí)
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '3px' }}>
            Chỉ cần nhập ID một lần duy nhất — toàn bộ token trong kho sẽ đồng loạt tham gia phòng voice và duy trì kết nối 24/7 vĩnh viễn.
          </p>
        </div>

        <div className="telemetry-stat-chip" style={{ 
          fontSize: '12.5px', 
          padding: '6px 14px', 
          borderColor: connectedCount > 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255, 255, 255, 0.08)',
          background: connectedCount > 0 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
          color: connectedCount > 0 ? '#10b981' : '#94a3b8'
        }}>
          <Radio size={14} color={connectedCount > 0 ? '#10b981' : '#94a3b8'} />
          Đang trong voice: <strong style={{ color: connectedCount > 0 ? '#10b981' : '#f8fafc' }}>{connectedCount} / {totalTokens} token</strong>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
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
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '9px', 
              cursor: 'pointer', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: '#f8fafc',
              padding: '8px 14px',
              borderRadius: '10px',
              background: mute ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: mute ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.18s ease'
            }}>
              <input 
                type="checkbox" 
                checked={mute} 
                onChange={e => setMute(e.target.checked)} 
                style={{ width: '15px', height: '15px', accentColor: '#38bdf8' }}
              />
              <MicOff size={14} color={mute ? "#38bdf8" : "#94a3b8"} />
              Tắt mic (Self Mute)
            </label>

            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '9px', 
              cursor: 'pointer', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: '#f8fafc',
              padding: '8px 14px',
              borderRadius: '10px',
              background: deaf ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: deaf ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.18s ease'
            }}>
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
              className="btn-neya btn-pill btn-glow-primary"
              style={{ padding: '9px 24px', fontSize: '13px', gap: '8px' }}
            >
              <Play size={13} fill="currentColor" /> {loading ? 'Đang gửi lệnh...' : `Kích hoạt treo Voice cho TẤT CẢ (${totalTokens} token)`}
            </button>

            <button 
              type="button" 
              onClick={handleLeaveAll}
              disabled={loading || connectedCount === 0}
              className="btn-neya btn-neya-danger"
              style={{ padding: '9px 20px', fontSize: '13px', borderRadius: '10px' }}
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
          <div style={{ padding: '28px', textAlign: 'center', color: '#94a3b8' }}>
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
                    padding: '12px 14px',
                    background: 'rgba(11, 16, 28, 0.78)',
                    backdropFilter: 'blur(16px)',
                    WebkitBackdropFilter: 'blur(16px)',
                    border: isConn ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    boxShadow: isConn ? '0 4px 18px rgba(56, 189, 248, 0.12)' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="mono" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>#{idx + 1}</span>
                    <img 
                      src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                      alt="Avatar" 
                      style={{ 
                        width: '28px', 
                        height: '28px', 
                        borderRadius: '8px',
                        border: isConn ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: isConn ? '0 0 10px rgba(56, 189, 248, 0.35)' : 'none'
                      }}
                    />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                      {s.username || s.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isConn && (
                      <div className="voice-wave-indicator" title="Voice Stream Active">
                        <span />
                        <span />
                        <span />
                      </div>
                    )}
                    <span 
                      className="pill-badge" 
                      style={{ 
                        fontSize: '10.5px', 
                        padding: '3px 8px',
                        borderRadius: '7px',
                        color: isConn ? '#38bdf8' : '#94a3b8',
                        background: isConn ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                        borderColor: isConn ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                        fontWeight: 600
                      }}
                    >
                      {isConn ? '● Trong Voice' : '○ Rời Voice'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
