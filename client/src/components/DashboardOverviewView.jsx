import React, { useState, useEffect } from 'react';
import { readApiError } from '../utils/api';
import { 
  ArrowRight, 
  Activity, 
  Sparkles, 
  Volume2, 
  ShieldCheck, 
  Key, 
  Clock, 
  Crown, 
  Zap, 
  Radio,
  Sliders,
  Terminal,
  Cpu,
  Layers,
  CheckCircle2,
  Play,
  Square,
  RotateCcw,
  Trash2,
  Server
} from 'lucide-react';
import { useModal } from '../context/ModalContext';

export default function DashboardOverviewView({ user, sessions = [], onSelectTab, onRefresh }) {
  const { confirm, toast } = useModal();
  const [guildId, setGuildId] = useState('');
  const [channelId, setChannelId] = useState('');
  const [bulkLoading, setBulkLoading] = useState(false);
  const [bulkStatusMsg, setBulkStatusMsg] = useState('');

  // Tự nạp Server ID & Channel ID đã lưu từ trước
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          if (data.config.guildId) setGuildId(data.config.guildId);
          if (data.config.channelId) setChannelId(data.config.channelId);
        }
      })
      .catch(() => {});
  }, []);

  const handleBulkVoiceJoin = async () => {
    if (!guildId.trim() || !channelId.trim()) {
      toast('Vui lòng nhập Server ID và Voice Channel ID!', 'warning');
      return;
    }
    setBulkLoading(true);
    setBulkStatusMsg('Đang gửi lệnh kết nối Voice cả dàn...');
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guildId: guildId.trim(), channelId: channelId.trim(), mute: true, deaf: true })
      });
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'join', guildId: guildId.trim(), channelId: channelId.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi thao tác');
      toast(`✅ Đã kết nối Voice thành công cho ${data.count || sessions.length} token!`, 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setBulkLoading(false);
      setBulkStatusMsg('');
    }
  };

  const handleBulkVoiceLeave = async () => {
    const ok = await confirm({
      title: 'Giải Tán Voice Cả Dàn',
      message: 'Bạn có chắc chắn muốn cho TẤT CẢ các token rời khỏi phòng thoại ngay lập tức không?',
      confirmText: 'Rời Voice Cả Dàn',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setBulkLoading(true);
    try {
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leave' })
      });
      if (!res.ok) throw new Error(await readApiError(res, 'Không thể cho token rời phòng voice'));
      const data = await res.json();
      toast(`✅ Toàn bộ ${data.count || 0} token đã rời phòng voice.`, 'info');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkStart = async () => {
    setBulkLoading(true);
    try {
      const res = await fetch('/api/sessions/start-all', { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Không thể khởi chạy token'));
      const data = await res.json();
      toast(`⚡ Đã kích hoạt Gateway Heartbeat cho ${data.count || sessions.length} token!`, 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkStop = async () => {
    const ok = await confirm({
      title: 'Tạm Dừng Tất Cả Token',
      message: 'Ngắt kết nối Gateway và tạm dừng hoạt động của toàn bộ token trong hệ thống?',
      confirmText: 'Tạm Dừng Tất Cả',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setBulkLoading(true);
    try {
      const res = await fetch('/api/sessions/stop-all', { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Không thể dừng token'));
      const data = await res.json();
      toast(`⏹️ Đã tạm dừng toàn bộ ${data.count || 0} token.`, 'info');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setBulkLoading(false);
    }
  };
  const rpcSessions = sessions.filter(s => s.customStatus || s.rpcState || s.activityName);
  const voiceSessions = sessions.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining');
  const onlineSessions = sessions.filter(s => s.state === 'online');
  const totalTokens = sessions.length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* 1. ARCHITECTURE COMMAND BANNER (Hero Panel phong cách Obsidian) */}
      <div className="obsidian-console-panel" style={{
        padding: '32px 34px',
        borderRadius: '24px',
        position: 'relative',
        background: 'radial-gradient(ellipse at 15% 30%, rgba(255, 255, 255, 0.06) 0%, transparent 60%), linear-gradient(135deg, rgba(14, 18, 26, 0.95) 0%, rgba(7, 9, 14, 0.98) 100%)',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 24px 60px rgba(0, 0, 0, 0.9)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '24px'
      }}>
        {/* Left Side: Welcoming & User Details */}
        <div style={{ maxWidth: '640px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '4px 12px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              fontSize: '11px',
              fontFamily: 'var(--font-mono, monospace)',
              fontWeight: 700,
              color: '#ffffff',
              letterSpacing: '0.04em'
            }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981' }} />
              OBSIDIAN CLUSTER LIVE
            </span>

            <span style={{
              fontSize: '11px',
              padding: '4px 10px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.04)',
              color: '#94a3b8',
              border: '1px solid rgba(255, 255, 255, 0.08)'
            }}>
              {user?.role === 'super_owner' ? '★ ROOT ARCHITECT' : (user?.role === 'admin' ? '★ PRO ADMIN' : 'STANDARD OPERATOR')}
            </span>
          </div>

          <h1 style={{ 
            fontSize: '28px', 
            fontWeight: 850, 
            letterSpacing: '-0.03em', 
            color: '#ffffff',
            margin: '0 0 8px 0',
            lineHeight: 1.2
          }}>
            Trung Tâm Điều Hành <span style={{
              background: 'linear-gradient(135deg, #ffffff 0%, #38bdf8 50%, #818cf8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 0 12px rgba(56, 189, 248, 0.4))'
            }}>{user?.customNick || user?.username || 'Chủ Tài Khoản'}</span>
          </h1>

          <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0, lineHeight: 1.6 }}>
            Theo dõi, định tuyến và tối ưu hóa toàn bộ các tiến trình Discord độc lập. Hạ tầng tự phục hồi 24/7 bảo vệ tối đa tính liên tục của kết nối.
          </p>
        </div>

        {/* Right Side: Quick Action Pills */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onSelectTab && onSelectTab('voice')}
            className="btn-glow-primary"
            style={{
              padding: '12px 22px',
              fontSize: '13px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <Volume2 size={15} />
            <span>Kích Hoạt Voice 24/7</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab && onSelectTab('tokens')}
            className="btn-neya-ghost"
            style={{
              padding: '12px 20px',
              fontSize: '13px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <Key size={15} />
            <span>Quản Lý Token ({totalTokens})</span>
          </button>
        </div>
      </div>

      {/* 1.5. 1-CLICK MASTER CONTROL (BULK OPERATIONS NHANH TRỰC TIẾP) */}
      <div className="obsidian-console-panel">
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Zap size={16} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Điều Khiển Master Cấp Tốc (1-Click Bulk Operations)
                </h3>
                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono, monospace)', padding: '2px 6px', borderRadius: '4px', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255, 255, 255, 0.12)', color: '#cbd5e1', fontWeight: 700 }}>
                  CLUSTER COMMAND
                </span>
              </div>
              <p style={{ fontSize: '11.5px', color: '#64748b', margin: '2px 0 0' }}>
                Thao tác hàng loạt cho toàn bộ {totalTokens} token đang có trong hệ thống ngay tại Tổng quan
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              type="button"
              disabled={bulkLoading}
              onClick={handleBulkStart}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '6px 12px', fontSize: '11.5px', gap: '6px' }}
              title="Khởi chạy gateway heartbeat cho tất cả token"
            >
              <Play size={12} fill="currentColor" /> Chạy Lại Tất Cả
            </button>

            <button
              type="button"
              disabled={bulkLoading}
              onClick={handleBulkStop}
              className="btn-neya btn-neya-danger"
              style={{ padding: '6px 12px', fontSize: '11.5px', gap: '6px' }}
              title="Tạm dừng toàn bộ token"
            >
              <Square size={12} fill="currentColor" /> Tạm Dừng Tất Cả
            </button>
          </div>
        </div>

        {/* Inline Fast Voice Connection Form */}
        <div className="overview-fast-voice-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(180px, 1fr) minmax(180px, 1fr) auto auto',
          gap: '12px',
          alignItems: 'center'
        }}>
          <div>
            <input 
              type="text" 
              className="neya-input mono" 
              value={guildId}
              onChange={e => setGuildId(e.target.value)}
              placeholder="Server ID (Guild ID)"
              style={{ fontSize: '12px', padding: '8px 12px' }}
            />
          </div>

          <div>
            <input 
              type="text" 
              className="neya-input mono" 
              value={channelId}
              onChange={e => setChannelId(e.target.value)}
              placeholder="Voice Channel ID (Phòng thoại)"
              style={{ fontSize: '12px', padding: '8px 12px' }}
            />
          </div>

          <button
            type="button"
            disabled={bulkLoading || totalTokens === 0}
            onClick={handleBulkVoiceJoin}
            className="btn-glow-primary"
            style={{
              padding: '8px 18px',
              fontSize: '12px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            <Volume2 size={13} />
            <span>{bulkLoading ? 'Đang gửi...' : 'Vào Voice Cả Dàn'}</span>
          </button>

          <button
            type="button"
            disabled={bulkLoading}
            onClick={handleBulkVoiceLeave}
            className="btn-neya btn-neya-ghost"
            style={{
              padding: '8px 14px',
              fontSize: '12px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#f43f5e',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              whiteSpace: 'nowrap'
            }}
          >
            <Square size={12} fill="currentColor" />
            <span>Giải Tán Voice</span>
          </button>
        </div>
      </div>

      {/* 2. METRIC TILES MATRIX (Phong cách gờ kim loại Obsidian nguyên khối) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px'
      }}>
        {/* Tile 1: Voice 24/7 */}
        <div 
          onClick={() => onSelectTab && onSelectTab('voice')}
          className="obsidian-monolith-tile"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '140px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              VOICE SIGNALING
            </span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'rgba(56, 189, 248, 0.1)',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#38bdf8'
            }}>
              <Volume2 size={16} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 850, color: '#ffffff', letterSpacing: '-0.03em', margin: '6px 0 2px' }} className="mono">
              {voiceSessions.length}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: voiceSessions.length ? '#10b981' : '#64748b' }} />
              {voiceSessions.length ? 'Đang truyền tín hiệu phòng' : 'Chưa có phòng kết nối'}
            </div>
          </div>
        </div>

        {/* Tile 2: Rich Presence */}
        <div 
          onClick={() => onSelectTab && onSelectTab('status')}
          className="obsidian-monolith-tile"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '140px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              CUSTOM RICH PRESENCE
            </span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff'
            }}>
              <Sparkles size={16} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 850, color: '#ffffff', letterSpacing: '-0.03em', margin: '6px 0 2px' }} className="mono">
              {rpcSessions.length}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: rpcSessions.length ? '#10b981' : '#64748b' }} />
              {rpcSessions.length ? 'Trạng thái phát trực tiếp' : 'Chưa gán activity'}
            </div>
          </div>
        </div>

        {/* Tile 3: Live Tokens */}
        <div 
          onClick={() => onSelectTab && onSelectTab('tokens')}
          className="obsidian-monolith-tile"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '140px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              GATEWAY SESSIONS
            </span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'rgba(16, 185, 129, 0.1)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#10b981'
            }}>
              <ShieldCheck size={16} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '32px', fontWeight: 850, color: '#ffffff', letterSpacing: '-0.03em', margin: '6px 0 2px' }} className="mono">
              {onlineSessions.length}<span style={{ fontSize: '16px', color: '#64748b', fontWeight: 600 }}>/{totalTokens}</span>
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: onlineSessions.length ? '#10b981' : '#64748b' }} />
              {onlineSessions.length ? 'Đang duy trì heartbeat' : 'Tất cả đang offline'}
            </div>
          </div>
        </div>

        {/* Tile 4: Service Level & Tier */}
        <div 
          onClick={() => onSelectTab && onSelectTab('credits')}
          className="obsidian-monolith-tile"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '140px'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '11.5px', fontWeight: 800, color: '#94a3b8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              HẠ TẦNG DỊCH VỤ
            </span>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'rgba(251, 191, 36, 0.1)',
              border: '1px solid rgba(251, 191, 36, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fbbf24'
            }}>
              <Crown size={16} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: '22px', fontWeight: 850, color: '#ffffff', letterSpacing: '-0.02em', margin: '6px 0 2px' }}>
              {user?.role === 'super_owner' ? 'Root Super' : (user?.role === 'admin' ? 'Admin Pro' : 'Free Tier')}
            </div>
            <div style={{ fontSize: '11.5px', color: '#64748b' }}>
              {user?.points ?? 0} Points khả dụng
            </div>
          </div>
        </div>
      </div>

      {/* 3. DUAL ARCHITECTURE MONITOR (Cột Trái: Trạng thái phiên trực tiếp | Cột Phải: Bộ điều hướng nhanh) */}
      <div className="overview-dual-monitor" style={{
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: '20px',
        alignItems: 'flex-start'
      }}>
        {/* Left Console: Phiên đang chạy */}
        <div className="obsidian-console-panel" style={{ minHeight: '380px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
            paddingBottom: '16px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                Giám Sát Phiên Thời Gian Thực
              </h3>
              <p style={{ fontSize: '12px', color: '#64748b', margin: '4px 0 0' }}>
                Danh sách các tài khoản đang giữ kết nối liên tục với hệ thống
              </p>
            </div>
            <span style={{
              fontSize: '11px',
              fontFamily: 'var(--font-mono, monospace)',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#ffffff'
            }}>
              {onlineSessions.length} RUNNING
            </span>
          </div>

          {onlineSessions.length === 0 ? (
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '50px 20px',
              textAlign: 'center'
            }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)'
              }}>
                <Activity size={22} color="#94a3b8" />
              </div>
              <div style={{ fontSize: '15px', fontWeight: 750, color: '#f1f5f9', marginBottom: '6px' }}>
                Chưa có phiên Discord nào được kích hoạt
              </div>
              <p style={{ fontSize: '12.5px', color: '#64748b', maxWidth: '360px', margin: '0 0 18px', lineHeight: 1.5 }}>
                Bạn có thể nạp token vào kho để kích hoạt Treo Voice 24/7 hoặc tạo Rich Presence độc bản ngay lập tức.
              </p>
              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('tokens')}
                className="btn-glow-primary"
                style={{ padding: '10px 24px', fontSize: '13px', cursor: 'pointer' }}
              >
                Mở Kho Quản Lý Token
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {onlineSessions.map((session, idx) => (
                <div 
                  key={session.token || idx} 
                  className="active-session-row"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 16px',
                    borderRadius: '14px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img 
                      src={session.user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                      alt="Avatar" 
                      style={{ width: '36px', height: '36px', borderRadius: '50%', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                    />
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 700, color: '#ffffff' }}>
                        {session.user?.username || `Session #${idx + 1}`}
                      </div>
                      <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                        {session.voiceState === 'connected' ? '🔊 Đang kết nối phòng Voice' : (session.customStatus || '🟢 Gateway duy trì trực tuyến')}
                      </div>
                    </div>
                  </div>

                  <button 
                    type="button"
                    onClick={() => onSelectTab && onSelectTab('voice')}
                    className="btn-neya-ghost"
                    style={{ padding: '7px 14px', fontSize: '12px' }}
                  >
                    Xem chi tiết
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Console: Command Router Quick Access */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {/* Box 1: Điều hướng nhanh */}
          <div className="obsidian-console-panel" style={{ padding: '22px 20px' }}>
            <h4 style={{ 
              fontSize: '11px', 
              fontWeight: 800, 
              color: '#94a3b8', 
              letterSpacing: '0.08em', 
              textTransform: 'uppercase', 
              margin: '0 0 16px' 
            }}>
              LỐI TẮT HỆ THỐNG
            </h4>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('voice')}
                className="quick-access-btn"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Volume2 size={15} color="#38bdf8" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Treo Voice 24/7 Cloud</span>
                </div>
                <ArrowRight size={13} color="#64748b" />
              </button>

              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('status')}
                className="quick-access-btn"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Sparkles size={15} color="#ffffff" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Tạo Rich Presence VIP</span>
                </div>
                <ArrowRight size={13} color="#64748b" />
              </button>

              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('sniper')}
                className="quick-access-btn"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Zap size={15} color="#f43f5e" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Username Sniper (Proxy)</span>
                </div>
                <ArrowRight size={13} color="#64748b" />
              </button>

              <button 
                type="button" 
                onClick={() => onSelectTab && onSelectTab('checker')}
                className="quick-access-btn"
                style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <ShieldCheck size={15} color="#10b981" />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Token Checker Pro</span>
                </div>
                <ArrowRight size={13} color="#64748b" />
              </button>
            </div>
          </div>

          {/* Box 2: Thông tin an toàn & bảo mật */}
          <div className="obsidian-console-panel" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <ShieldCheck size={16} color="#10b981" />
              <span style={{ fontSize: '12.5px', fontWeight: 750, color: '#f8fafc' }}>
                Bảo Vệ Token Đa Tầng
              </span>
            </div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0, lineHeight: 1.55 }}>
              Mọi token lưu trữ đều được cô lập độc lập trên bộ nhớ tiến trình, tự phát hiện khi pass đổi để ngắt phiên tức thì.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
