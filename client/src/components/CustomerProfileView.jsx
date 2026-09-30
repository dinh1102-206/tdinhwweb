import React, { useState } from 'react';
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
      setMsg('Đã lưu thông tin khách hàng thành công vào hệ thống!');
      if (onRefreshUser) onRefreshUser();
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Profile Banner */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <img 
              src={user?.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
              alt={user?.username} 
              style={{ width: '64px', height: '64px', borderRadius: '50%', border: '2px solid rgba(0, 242, 254, 0.4)' }}
            />
            <div style={{ position: 'absolute', bottom: '0', right: '0', width: '14px', height: '14px', borderRadius: '50%', background: '#38ef7d', border: '2px solid #050608' }} />
          </div>

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f3f5fa' }}>
                {customNick || user?.username || 'Khách hàng tdintasked'}
              </h3>
              <span className="pill-badge active" style={{ fontSize: '10px' }}>
                <ShieldCheck size={11} color="#00f2fe" /> VERIFIED CLIENT
              </span>
            </div>
            <div className="mono" style={{ fontSize: '12px', color: '#848e9f', marginTop: '2px' }}>
              Discord ID: <span style={{ color: '#00f2fe' }}>{user?.id || '—'}</span> · @{user?.username}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            type="button"
            onClick={onLogout}
            className="btn-neya btn-neya-danger"
            style={{ padding: '8px 16px', fontSize: '12px' }}
          >
            <LogOut size={13} /> Đăng xuất (Log Out)
          </button>
        </div>
      </div>

      {/* Info Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>
            Số dư khả dụng
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#00f2fe', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {user?.credits ?? 0} <Coins size={20} color="#00f2fe" />
          </div>
          <div style={{ fontSize: '11px', color: '#5c6575', marginTop: '4px' }}>
            Đồng bộ Cloud Firestore
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>
            Sessions Token
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#38ef7d', display: 'flex', alignItems: 'center', gap: '6px' }}>
            {sessions?.length || 0} <Layers size={20} color="#38ef7d" />
          </div>
          <div style={{ fontSize: '11px', color: '#5c6575', marginTop: '4px' }}>
            Đang hoạt động tự động
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '6px' }}>
            Ngày tham gia
          </div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#f3f5fa', display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
            <Calendar size={15} color="#b388ff" />
            {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN') : 'Mới tham gia'}
          </div>
          <div style={{ fontSize: '11px', color: '#5c6575', marginTop: '6px' }}>
            Hệ thống tdintasked (tdinh)
          </div>
        </div>
      </div>

      {/* Profile Edit Form */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <div style={{ marginBottom: '18px' }}>
          <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#f3f5fa', marginBottom: '4px' }}>
            LƯU THÔNG TIN KHÁCH HÀNG &amp; CẤU HÌNH CÁ NHÂN
          </h4>
          <p style={{ fontSize: '12px', color: '#848e9f' }}>
            Thông tin này được lưu cố định vào cơ sở dữ liệu hệ thống, giúp bạn dễ dàng theo dõi và nhận hỗ trợ kỹ thuật từ đội ngũ tdinh.
          </p>
        </div>

        {msg && (
          <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.1)', border: '1px solid rgba(56, 239, 125, 0.3)', color: '#38ef7d', fontSize: '12px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CheckCircle2 size={14} color="#38ef7d" /> {msg}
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
              className="btn-neya btn-neya-primary" 
              style={{ padding: '10px 22px' }}
            >
              <Save size={14} /> {saving ? 'Đang lưu...' : 'Lưu thông tin khách hàng'}
            </button>

            <button 
              type="button" 
              onClick={handleExportBackup}
              className="btn-neya btn-neya-ghost" 
              style={{ padding: '10px 20px' }}
            >
              <Download size={14} /> Sao lưu JSON Tokens &amp; Hồ sơ
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
