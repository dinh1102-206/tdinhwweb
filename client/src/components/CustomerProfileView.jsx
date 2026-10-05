import React, { useState } from 'react';
import { useModal } from '../context/ModalContext';
import { 
  User, 
  ShieldCheck, 
  Coins, 
  Save, 
  LogOut, 
  Download, 
  Calendar, 
  MessageSquare, 
  Key, 
  CheckCircle2, 
  Layers, 
  Clock 
} from 'lucide-react';

export default function CustomerProfileView({ user, sessions, onRefreshUser, onLogout }) {
  const { toast } = useModal();
  const [customNick, setCustomNick] = useState(user?.customNick || '');
  const [contact, setContact] = useState(user?.contact || '');
  const [notes, setNotes] = useState(user?.notes || '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customNick, contact, notes })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật thất bại');
      const successText = 'Đã lưu thông tin khách hàng thành công vào hệ thống!';
      setMsg(successText);
      toast(successText, 'success');
      if (onRefreshUser) onRefreshUser();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleExportBackup = () => {
    const backupData = {
      user: {
        id: user?.id,
        username: user?.username,
        credits: user?.credits,
        customNick,
        contact
      },
      exportedAt: new Date().toISOString(),
      sessionCount: sessions?.length || 0,
      sessions: (sessions || []).map(s => ({
        label: s.label,
        channelId: s.channelId,
        textChannelId: s.textChannelId,
        spamType: s.spamType,
        tokenPreview: s.tokenPreview
      }))
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdintasked-backup-${user?.username || 'user'}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Profile Banner */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src={user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
              alt={user?.username} 
              style={{ width: '64px', height: '64px', borderRadius: '16px', border: '2px solid rgba(56, 189, 248, 0.45)', boxShadow: '0 0 20px rgba(56, 189, 248, 0.25)' }}
            />
            <div style={{ position: 'absolute', bottom: '-2px', right: '-2px', width: '15px', height: '15px', borderRadius: '50%', background: '#10b981', border: '2.5px solid #080d18', boxShadow: '0 0 8px #10b981' }} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
                {customNick || user?.username || 'Khách hàng tdintasked'}
              </h3>
              <span className="pill-badge active" style={{ fontSize: '10.5px' }}>
                <ShieldCheck size={12} color="#38bdf8" /> VERIFIED CLIENT
              </span>
            </div>
            <div className="mono" style={{ fontSize: '12px', color: '#94a3b8', marginTop: '3px' }}>
              Discord ID: <span style={{ color: '#38bdf8' }}>{user?.id || '—'}</span> · @{user?.username}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            type="button"
            onClick={onLogout}
            className="btn-neya btn-neya-danger"
            style={{ padding: '8px 18px', fontSize: '12px', borderRadius: '10px' }}
          >
            <LogOut size={13} /> Đăng xuất (Log Out)
          </button>
        </div>
      </div>

      {/* Info Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(251, 191, 36, 0.12)', border: '1px solid rgba(251, 191, 36, 0.28)' }}>
            <Coins size={20} color="#fbbf24" />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Số dư Credit
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#fbbf24', marginTop: '2px' }}>
              {(Number(user?.credits) || 0).toLocaleString('en-US')} cr
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Đồng bộ Cloud Firestore
            </div>
          </div>
        </div>

        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.28)' }}>
            <Layers size={20} color="#38bdf8" />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Sessions Token
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', marginTop: '2px' }}>
              {sessions?.length || 0}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Đang hoạt động tự động
            </div>
          </div>
        </div>

        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.28)' }}>
            <Calendar size={20} color="#a855f7" />
          </div>
          <div>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>
              Ngày tham gia
            </div>
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', marginTop: '4px' }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'Mới tham gia'}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Hệ thống tdintasked
            </div>
          </div>
        </div>
      </div>

      {/* Profile Edit Form */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ marginBottom: '18px' }}>
          <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>
            LƯU THÔNG TIN KHÁCH HÀNG &amp; CẤU HÌNH CÁ NHÂN
          </h4>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            Thông tin này được lưu cố định vào cơ sở dữ liệu hệ thống, giúp bạn dễ dàng theo dõi và nhận hỗ trợ kỹ thuật từ đội ngũ tdinh.
          </p>
        </div>

        {msg && (
          <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '12px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={14} color="#10b981" /> {msg}
          </div>
        )}

        <form onSubmit={handleSaveProfile} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
          <div>
            <label className="neya-label">Tên gọi / Biệt danh hiển thị</label>
            <input 
              type="text" 
              className="neya-input" 
              value={customNick}
              onChange={e => setCustomNick(e.target.value)}
              placeholder="VD: tdinh VIP Member"
            />
          </div>

          <div>
            <label className="neya-label">Thông tin liên hệ phụ (Telegram / SĐT / Zalo)</label>
            <input 
              type="text" 
              className="neya-input" 
              value={contact}
              onChange={e => setContact(e.target.value)}
              placeholder="VD: @tdinh_dev (Telegram) hoặc 09xxxx"
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <label className="neya-label">Ghi chú cá nhân (Nhu cầu treo voice / máy chủ riêng / backup)</label>
            <textarea 
              rows={3} 
              className="neya-textarea" 
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Ghi chú riêng của bạn, ví dụ: 5 token chính phòng Lounge, 3 token phòng Karaoke..."
            />
          </div>

          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '6px' }}>
            <button 
              type="submit" 
              disabled={saving}
              className="btn-neya btn-pill btn-glow-primary" 
              style={{ padding: '10px 24px', fontSize: '13px' }}
            >
              <Save size={14} /> {saving ? 'Đang lưu...' : 'Lưu thông tin khách hàng'}
            </button>

            <button 
              type="button" 
              onClick={handleExportBackup}
              className="btn-neya btn-pill btn-glow-ghost" 
              style={{ padding: '10px 20px', fontSize: '13px' }}
            >
              <Download size={14} /> Sao lưu JSON Tokens &amp; Hồ sơ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
