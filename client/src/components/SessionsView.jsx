import React, { useState } from 'react';
import { 
  Radio, 
  Volume2, 
  MessageSquare, 
  Play, 
  Square, 
  Pause, 
  RefreshCw, 
  Trash2, 
  User, 
  Layers 
} from 'lucide-react';
import { useModal } from '../context/ModalContext';
import { readApiError } from '../utils/api';

export default function SessionsView({ sessions, onRefresh }) {
  const { confirm, toast } = useModal();
  const [changingId, setChangingId] = useState(null);

  const handleToggle = async (id, currentState) => {
    const act = (currentState === 'online' || currentState === 'connecting') ? 'stop' : 'start';
    try {
      const res = await fetch(`/api/sessions/${id}/${act}`, { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Thao tác thất bại'));
      onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    }
  };

  const handleRegenToken = async (id) => {
    const ok = await confirm({
      title: 'Đổi Token Mới (Cơ Chế Bảo Mật)',
      message: 'Hệ thống sẽ tự động cấp phát chuỗi token mới cho phiên này và ngắt kết nối token cũ an toàn. Bạn có muốn tiếp tục?',
      confirmText: 'Tiếp Tục Đổi',
      cancelText: 'Huỷ Bỏ',
      danger: false
    });
    if (!ok) return;

    setChangingId(id);
    try {
      const res = await fetch(`/api/sessions/${id}/regenerate-token`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        toast('Lỗi đổi token: ' + (data.error || 'Thất bại'), 'error');
      } else {
        toast(`Đã đổi token thành công cho @${data.result.username || 'user'}! Token mới đã được cập nhật vào session.`, 'success');
        onRefresh();
      }
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setChangingId(null);
    }
  };

  const handleDelete = async (id) => {
    const ok = await confirm({
      title: 'Xóa Session',
      message: 'Bạn có chắc chắn muốn xóa session này khỏi danh sách quản lý không?',
      confirmText: 'Xóa Ngay',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    try {
      const res = await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await readApiError(res, 'Xóa session thất bại'));
      toast('Đã xóa session thành công!', 'success');
      onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    }
  };

  const handleStartAll = async () => {
    try {
      const res = await fetch('/api/sessions/start-all', { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Khởi chạy thất bại'));
      toast('Đã khởi chạy kết nối tất cả session!', 'success');
      onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    }
  };

  const handleStopAll = async () => {
    try {
      const res = await fetch('/api/sessions/stop-all', { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Dừng session thất bại'));
      toast('Đã dừng tất cả session!', 'info');
      onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    }
  };

  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const voiceCount = sessions?.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining').length || 0;
  const spamCount = sessions?.filter(s => s.spamming).length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Bar with Counters & Batch Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="pill-badge active" style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Layers size={12} /> tổng: {sessions?.length || 0}
          </div>
          <div className="pill-badge" style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Radio size={12} color="#10b981" /> online: {onlineCount}
          </div>
          <div className="pill-badge" style={{ color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Volume2 size={12} color="#38bdf8" /> voice: {voiceCount}
          </div>
          <div className="pill-badge" style={{ color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <MessageSquare size={12} color="#f43f5e" /> spam: {spamCount}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button 
            onClick={handleStartAll} 
            className="btn-neya btn-neya-primary" 
            style={{ padding: '8px 16px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Play size={13} fill="currentColor" /> Bật tất cả
          </button>
          <button 
            onClick={handleStopAll} 
            className="btn-neya btn-neya-ghost" 
            style={{ padding: '8px 16px', fontSize: '12px', color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.3)', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Square size={13} fill="currentColor" /> Dừng tất cả
          </button>
        </div>
      </div>

      {!sessions || sessions.length === 0 ? (
        <div className="glass-panel" style={{ padding: '48px', textAlign: 'center', color: '#94a3b8', borderRadius: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
            <Layers size={36} color="#38bdf8" style={{ opacity: 0.8 }} />
          </div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#ffffff', marginBottom: '6px' }}>Chưa có session nào</div>
          <p style={{ fontSize: '13px', color: '#94a3b8' }}>
            Nhấn vào mục "Thêm token" ở thanh menu bên trái để paste token và khởi tạo tài khoản.
          </p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {sessions.map(s => (
            <div key={s.id} className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>{s.label}</div>
                  <div className="mono" style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>
                    {s.device} · {s.tokenPreview}
                  </div>
                </div>

                <div 
                  className={`pill-badge ${s.state === 'online' ? 'active' : ''}`}
                  style={{ 
                    color: s.state === 'online' ? '#10b981' : s.state === 'error' ? '#f43f5e' : '#94a3b8',
                    borderColor: s.state === 'online' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(255,255,255,0.1)'
                  }}
                >
                  ● {s.state}
                </div>
              </div>

              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <User size={13} /> {s.username || 'Chưa đăng nhập'} {s.lastMessage ? `· ${s.lastMessage}` : ''}
              </div>

              <div style={{ display: 'flex', gap: '14px', fontSize: '12px', color: '#64748b', marginBottom: '16px', flexWrap: 'wrap' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Volume2 size={12} /> Voice: <b style={{ color: s.voiceState === 'connected' ? '#10b981' : '#94a3b8' }}>{s.voiceState}</b>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <MessageSquare size={12} /> Spam: <b style={{ color: s.spamming ? '#10b981' : '#94a3b8' }}>{s.spamming ? 'Bật' : 'Tắt'}</b>
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button 
                  onClick={() => handleToggle(s.id, s.state)}
                  className={`btn-neya ${s.state === 'online' || s.state === 'connecting' ? 'btn-neya-ghost' : 'btn-neya-primary'}`}
                  style={{ flex: 1, padding: '8px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                >
                  {s.state === 'online' || s.state === 'connecting' ? (
                    <><Pause size={12} /> Tạm dừng</>
                  ) : (
                    <><Play size={12} fill="currentColor" /> Kích hoạt</>
                  )}
                </button>
                <button
                  onClick={() => handleRegenToken(s.id)}
                  disabled={changingId === s.id}
                  title="Tái tạo token mới an toàn qua hệ thống Cloud"
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '8px 12px', fontSize: '12px', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.3)', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <RefreshCw size={12} className={changingId === s.id ? "spinning" : ""} />
                  {changingId === s.id ? 'Đang đổi...' : 'Đổi token'}
                </button>
                <button 
                  onClick={() => handleDelete(s.id)}
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '8px 12px', fontSize: '12px', color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.3)', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Trash2 size={12} /> Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
