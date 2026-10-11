import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Users, 
  Coins, 
  Zap, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  Activity,
  Terminal,
  Lock,
  UserCheck,
  Key,
  Globe,
  Settings,
  Sparkles,
  ExternalLink,
  Copy,
  Check,
  Cloud
} from 'lucide-react';
import TurnstileWidget from './TurnstileWidget';
import { useModal } from '../context/ModalContext';

export default function AdminView({ user, onRefreshUser }) {
  const { confirm, toast } = useModal();
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [adminData, setAdminData] = useState({ superOwners: [], admins: [] });
  const [newAdminId, setNewAdminId] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Access Keys Management State
  const [keysList, setKeysList] = useState([]);
  const [newKeyCode, setNewKeyCode] = useState('');
  const [newKeyPoints, setNewKeyPoints] = useState(100);
  const [newKeyPrizeLabel, setNewKeyPrizeLabel] = useState('');
  const [copiedKey, setCopiedKey] = useState(null);

  // Partner Servers Management State
  const [partnersList, setPartnersList] = useState([]);
  const [partnerInviteInput, setPartnerInviteInput] = useState('');
  const [partnerResolving, setPartnerResolving] = useState(false);
  const [previewPartner, setPreviewPartner] = useState(null);

  // Debounce kiểm tra invite: trước đây gọi API ngay mỗi lần gõ 1 ký tự => spam Discord API
  const inviteCheckTimer = useRef(null);

  // System Settings State
  const [settings, setSettings] = useState({
    targetGuildId: '1531113946663354539',
    discordBotToken: '',
    hasBotToken: false,
    cloudflareTurnstileSiteKey: '',
    cloudflareTurnstileSecretKey: '',
    hasTurnstileSecret: false,
    maskedTurnstileSecret: '',
    realIp: '',
    country: '',
    ray: ''
  });
  const [turnstileTestStatus, setTurnstileTestStatus] = useState(null);

  const isSuperOwner = user?.role === 'super_owner';
  const isAdmin = user?.role === 'admin' || isSuperOwner;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, adminsRes, keysRes, partnersRes, settingsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
        fetch('/api/admin/admins'),
        fetch('/api/admin/keys'),
        fetch('/api/partner-servers'),
        fetch('/api/admin/settings')
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsersList(u.users || []);
      }
      if (adminsRes.ok) setAdminData(await adminsRes.json());
      if (keysRes.ok) {
        const k = await keysRes.json();
        setKeysList(k.keys || []);
      }
      if (partnersRes.ok) {
        const p = await partnersRes.json();
        setPartnersList(p.partners || []);
      }
      if (settingsRes.ok) {
        const s = await settingsRes.json();
        if (s.settings) setSettings(s.settings);
      }
    } catch (err) {
      setErrorMsg('Lỗi tải dữ liệu Admin: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCredits = async (targetUserId, amount, action = 'add') => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: targetUserId, amount, action })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Cập nhật credit thất bại');
      setStatusMsg(`Đã cập nhật credit cho user ${targetUserId} thành công!`);
      fetchData();
      if (onRefreshUser) onRefreshUser();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAddAdmin = async (e) => {
    e.preventDefault();
    if (!newAdminId.trim()) return;
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch('/api/admin/admins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: newAdminId.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Thêm admin thất bại');
      setStatusMsg(`Đã cấp quyền Admin cho ID ${newAdminId}!`);
      setNewAdminId('');
      fetchData();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleRemoveAdmin = async (targetId) => {
    const ok = await confirm({
      title: 'Tước Quyền Admin',
      message: `Bạn có chắc muốn tước quyền Admin của người dùng ID ${targetId}?`,
      confirmText: 'Tước Quyền',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/admins/${targetId}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Xóa admin thất bại');
      toast(`Đã thu hồi quyền Admin của ID ${targetId}`, 'success');
      fetchData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  // Generate Key
  const handleGenerateKey = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: newKeyCode.trim() || undefined,
          points: Number(newKeyPoints) || 100,
          prizeLabel: newKeyPrizeLabel.trim() || `${newKeyPoints} Points (Access Key)`
        })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Tạo key thất bại');
      toast(`Đã sinh Access Key mới thành công: ${data.key?.code}`, 'success');
      setNewKeyCode('');
      setNewKeyPrizeLabel('');
      fetchData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDeleteKey = async (id) => {
    const ok = await confirm({
      title: 'Xóa Access Key',
      message: 'Bạn có chắc chắn muốn xóa mã Access Key này khỏi hệ thống không? Hành động này không thể hoàn tác.',
      confirmText: 'Xóa Key',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    try {
      await fetch(`/api/admin/keys/${id}`, { method: 'DELETE' });
      toast('Đã xóa Access Key thành công!', 'success');
      fetchData();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  // Check / Preview Discord Invite
  const handleCheckInvite = async (inv) => {
    const clean = (inv || '').trim();
    if (!clean || clean.length < 2) {
      setPreviewPartner(null);
      return;
    }
    try {
      const res = await fetch(`/api/admin/resolve-invite?invite=${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (res.ok && data.ok) {
        setPreviewPartner(data.server);
      } else {
        setPreviewPartner(null);
      }
    } catch (_) {
      setPreviewPartner(null);
    }
  };

  // Add Partner Server (Auto-fetch info from invite)
  const handleAddPartner = async (e) => {
    e.preventDefault();
    const cleanInvite = partnerInviteInput.trim();
    if (!cleanInvite) {
      toast('Vui lòng dán Link mời hoặc Mã Invite Discord!', 'warning');
      return;
    }

    setPartnerResolving(true);
    setStatusMsg('');
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/partner-servers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invite: cleanInvite })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Không thể lấy thông tin server từ link invite này!');
      }

      toast(`🎉 Đã tự động lấy thông tin và thêm server "${data.partner?.name}" thành công!`, 'success');
      setPartnerInviteInput('');
      setPreviewPartner(null);
      fetchData();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setPartnerResolving(false);
    }
  };

  const handleDeletePartner = async (id) => {
    const ok = await confirm({
      title: 'Xóa Server Đối Tác',
      message: 'Bạn có chắc chắn muốn xóa server đối tác này khỏi danh sách hiển thị trên hệ thống không?',
      confirmText: 'Xóa Ngay',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    try {
      await fetch(`/api/admin/partner-servers/${id}`, { method: 'DELETE' });
      toast('Đã xóa server đối tác thành công!', 'success');
      fetchData();
    } catch (err) {
      toast('Lỗi xóa: ' + err.message, 'error');
    }
  };

  // Save System Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetGuildId: settings.targetGuildId,
          discordBotToken: settings.discordBotToken || undefined,
          cloudflareTurnstileSiteKey: settings.cloudflareTurnstileSiteKey || undefined,
          cloudflareTurnstileSecretKey: settings.cloudflareTurnstileSecretKey || undefined,
          adminWebhookUrl: settings.adminWebhookUrl || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lưu cài đặt thất bại');
      setStatusMsg('Đã cập nhật cấu hình hệ thống & Cloudflare thành công!');
      fetchData();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleTestTurnstile = async (token) => {
    try {
      const res = await fetch('/api/cloudflare/turnstile/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setTurnstileTestStatus({ success: true, message: 'Xác thực Cloudflare Turnstile thành công 100%!' });
      } else {
        setTurnstileTestStatus({ success: false, message: data.error || 'Xác thực thất bại' });
      }
    } catch (err) {
      setTurnstileTestStatus({ success: false, message: err.message });
    }
  };

  if (!isAdmin) {
    return (
      <div className="glass-panel" style={{ padding: '40px', textAlign: 'center' }}>
        <Lock size={36} color="#ff4b4b" style={{ margin: '0 auto 16px' }} />
        <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#f5f7fc', marginBottom: '8px' }}>
          Truy Cập Bị Từ Chối (Access Denied)
        </h3>
        <p style={{ fontSize: '13px', color: '#848e9f' }}>
          Tài khoản của bạn không có đặc quyền Quản Trị Viên (Admin Root).
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Header */}
      <div>
        <div className="pill-badge active" style={{ marginBottom: '8px' }}>
          <ShieldCheck size={12} color="#38bdf8" /> ADMIN ROOT CONTROL PANEL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Bảng Quản Trị Hệ Thống (Master Admin)
            </h2>
            <p style={{ fontSize: '13px', color: '#94a3b8' }}>
              Đặc quyền Super Owner: <code className="mono" style={{ color: '#38bdf8' }}>1511259341532041368</code> &amp; <code className="mono" style={{ color: '#38bdf8' }}>917844743369658418</code>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '8px',
              background: isSuperOwner ? 'rgba(56, 189, 248, 0.12)' : 'rgba(168, 85, 247, 0.12)',
              border: isSuperOwner ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(168, 85, 247, 0.35)',
              fontSize: '11px',
              fontWeight: 800,
              color: isSuperOwner ? '#38bdf8' : '#a855f7',
              letterSpacing: '0.06em',
              textTransform: 'uppercase'
            }}>
              {isSuperOwner ? 'SUPER OWNER ROOT' : 'ADMINISTRATOR'}
            </span>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} color="#10b981" /> {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 18px', borderRadius: '10px', background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.35)', color: '#f43f5e', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {errorMsg}
        </div>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
        <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: '14px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Tổng Người Dùng
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
            {stats?.totalUsers ?? usersList.length}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px 20px', borderRadius: '14px' }}>
          <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Token Đang Hoạt Động
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
            {stats?.activeSessions ?? 0}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Tổng Access Keys
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#fbbf24' }}>
            {keysList.length}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Server Đối Tác
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#b388ff' }}>
            {partnersList.length}
          </div>
        </div>
      </div>

      {/* ========================================================
          1. ACCESS KEY GENERATOR & MANAGEMENT (KEYGEN 1 LẦN DÙNG)
         ======================================================== */}
      <div className="glass-panel" style={{ padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Key size={17} color="#fbbf24" />
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#f5f7fc', margin: 0 }}>
            Key Generator &amp; Quản Lý Access Key (Dùng 1 lần duy nhất)
          </h3>
        </div>
        <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
          Sinh mã bản quyền / giftcode dành riêng cho khách hàng VIP. Người dùng nhập mã để nhận Points hoặc phần thưởng tự chọn.
        </p>

        {/* Keygen Form */}
        <form onSubmit={handleGenerateKey} style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr)) 160px',
          gap: '12px',
          alignItems: 'flex-end',
          marginBottom: '20px'
        }}>
          <div>
            <label className="neya-label">Mã Code (Để trống để tự sinh ngẫu nhiên)</label>
            <input
              type="text"
              value={newKeyCode}
              onChange={(e) => setNewKeyCode(e.target.value.toUpperCase())}
              placeholder="VD: VIP-WINTER-999"
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label className="neya-label">Số Points Cộng Thêm</label>
            <input
              type="number"
              value={newKeyPoints}
              onChange={(e) => setNewKeyPoints(e.target.value)}
              placeholder="100"
              className="neya-input"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label className="neya-label">Mô tả Giải Thưởng (Prize Label)</label>
            <input
              type="text"
              value={newKeyPrizeLabel}
              onChange={(e) => setNewKeyPrizeLabel(e.target.value)}
              placeholder="VD: Gói VIP 1 Tháng (100 Pts)"
              className="neya-input"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <button
            type="submit"
            className="btn-neya btn-pill"
            style={{
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#000000',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            <Plus size={14} /> Sinh Key Mới
          </button>
        </form>

        {/* Keys Table */}
        <div style={{ overflowX: 'auto', maxHeight: '300px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', color: '#94a3b8', textAlign: 'left' }}>
                <th style={{ padding: '8px' }}>Mã Access Key</th>
                <th style={{ padding: '8px' }}>Phần Thưởng</th>
                <th style={{ padding: '8px' }}>Points</th>
                <th style={{ padding: '8px' }}>Trạng Thái</th>
                <th style={{ padding: '8px' }}>Người Dùng / Thời Gian</th>
                <th style={{ padding: '8px', textAlign: 'right' }}>Thao Tác</th>
              </tr>
            </thead>
            <tbody>
              {keysList.map(k => (
                <tr key={k.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                  <td style={{ padding: '8px' }}>
                    <code style={{ color: '#fbbf24', fontWeight: 700, fontSize: '12.5px' }}>{k.code}</code>
                  </td>
                  <td style={{ padding: '8px', color: '#e2e8f0' }}>{k.prizeLabel}</td>
                  <td style={{ padding: '8px', color: '#38bdf8', fontWeight: 700 }}>+{k.points}</td>
                  <td style={{ padding: '8px' }}>
                    {k.used ? (
                      <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', fontWeight: 700, fontSize: '10.5px' }}>
                        ĐÃ SỬ DỤNG
                      </span>
                    ) : (
                      <span style={{ padding: '2px 6px', borderRadius: '4px', background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', fontWeight: 700, fontSize: '10.5px' }}>
                        CHƯA DÙNG (LIVE)
                      </span>
                    )}
                  </td>
                  <td style={{ padding: '8px', color: '#64748b', fontSize: '11px' }}>
                    {k.used ? `${k.usedBy} (${new Date(k.usedAt).toLocaleDateString('vi-VN')})` : '—'}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => handleDeleteKey(k.id)}
                      style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '4px' }}
                      title="Xóa Key"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
              {keysList.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '16px', color: '#64748b' }}>
                    Chưa có Access Key nào được tạo.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ========================================================
          2. CÀI ĐẶT HỆ THỐNG & BOT GUILD JOIN
         ======================================================== */}
      <div className="glass-panel" style={{ padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Settings size={17} color="#38bdf8" />
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Cấu Hình Hệ Thống &amp; Tự Động Thêm Thành Viên Vào Server (Guild Join)
          </h3>
        </div>
        <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
          Khi thành viên đăng nhập xác thực OAuth2 (`scope=identify guilds.join`), hệ thống sẽ gọi Bot Token để tự động thêm họ vào Server Discord của bạn.
        </p>

        <form onSubmit={handleSaveSettings} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr)) 160px', gap: '14px', alignItems: 'flex-end' }}>
          <div>
            <label className="neya-label">Target Guild ID Server</label>
            <input
              type="text"
              value={settings.targetGuildId}
              onChange={(e) => setSettings({ ...settings, targetGuildId: e.target.value })}
              placeholder="1531113946663354539"
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label className="neya-label">
              Discord Bot Token {settings.hasBotToken ? <span style={{ color: '#4ade80' }}>(Đã cấu hình)</span> : <span style={{ color: '#f87171' }}>(Chưa có)</span>}
            </label>
            <input
              type="password"
              value={settings.discordBotToken}
              onChange={(e) => setSettings({ ...settings, discordBotToken: e.target.value })}
              placeholder={settings.hasBotToken ? '•••••••••••••••• (Nhập nếu muốn đổi)' : 'Dán Bot Token vào đây...'}
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label className="neya-label">
              Discord Admin Webhook {settings.hasAdminWebhook ? <span style={{ color: '#4ade80' }}>(Đã bật thông báo)</span> : <span style={{ color: '#94a3b8' }}>(Chưa cấu hình)</span>}
            </label>
            <input
              type="text"
              value={settings.adminWebhookUrl || ''}
              onChange={(e) => setSettings({ ...settings, adminWebhookUrl: e.target.value })}
              placeholder={settings.hasAdminWebhook ? '•••••••••••• (Đã cấu hình - Nhập để đổi)' : 'https://discord.com/api/webhooks/...'}
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <button
            type="submit"
            className="btn-neya btn-pill"
            style={{
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Lưu Cấu Hình
          </button>
        </form>
      </div>

      {/* ========================================================
          CLOUDFLARE MANAGEMENT PANEL (PROXY, TURNSTILE & TUNNEL)
         ======================================================== */}
      <div className="glass-panel" style={{ padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cloud size={18} color="#f97316" />
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Tích Hợp Cloudflare (Proxy, Turnstile &amp; Tunnel)
            </h3>
          </div>
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            padding: '3px 10px',
            borderRadius: '6px',
            background: 'rgba(249, 115, 22, 0.12)',
            color: '#f97316',
            border: '1px solid rgba(249, 115, 22, 0.3)'
          }}>
            Cloudflare Suite Active
          </span>
        </div>

        <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '18px' }}>
          Hệ thống đã kích hoạt phân giải IP thực qua <strong>CF-Connecting-IP</strong>, bảo mật <strong>Turnstile Anti-Bot</strong> và hỗ trợ <strong>Cloudflare Tunnel</strong> đưa website ra Internet với HTTPS miễn phí.
        </p>

        {/* 3 Quick Status Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
              Client Real IP (Cloudflare)
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
              {settings.realIp || '127.0.0.1 (Local)'}
            </div>
          </div>

          <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
              Quốc Gia (CF-IPCountry)
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', fontFamily: 'var(--font-mono)' }}>
              {settings.country || 'VN'}
            </div>
          </div>

          <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
              Cloudflare Ray ID
            </div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#a855f7', fontFamily: 'var(--font-mono)' }}>
              {settings.ray || 'Direct (Chưa qua Proxy)'}
            </div>
          </div>
        </div>

        {/* Turnstile Keys Form */}
        <form onSubmit={handleSaveSettings} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr)) 160px', gap: '14px', alignItems: 'flex-end', marginBottom: '22px' }}>
          <div>
            <label className="neya-label">Cloudflare Turnstile Site Key</label>
            <input
              type="text"
              value={settings.cloudflareTurnstileSiteKey}
              onChange={(e) => setSettings({ ...settings, cloudflareTurnstileSiteKey: e.target.value })}
              placeholder="1x0000000000000000 (Site Key do Cloudflare cấp)"
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <div>
            <label className="neya-label">
              Turnstile Secret Key {settings.hasTurnstileSecret ? <span style={{ color: '#4ade80' }}>(Đã có: {settings.maskedTurnstileSecret})</span> : <span style={{ color: '#f87171' }}>(Chưa có)</span>}
            </label>
            <input
              type="password"
              value={settings.cloudflareTurnstileSecretKey}
              onChange={(e) => setSettings({ ...settings, cloudflareTurnstileSecretKey: e.target.value })}
              placeholder={settings.hasTurnstileSecret ? '•••••••••••••••• (Nhập nếu muốn đổi)' : 'Dán Secret Key vào đây...'}
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px' }}
            />
          </div>

          <button
            type="submit"
            className="btn-neya btn-pill"
            style={{
              padding: '10px 18px',
              fontSize: '12.5px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #f97316 0%, #ea580c 100%)',
              color: '#ffffff',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            Lưu Cloudflare
          </button>
        </form>

        {/* Live Turnstile Test Box */}
        <div style={{
          padding: '16px',
          borderRadius: '10px',
          background: 'rgba(255, 255, 255, 0.02)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          marginBottom: '20px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#f8fafc' }}>
              Kiểm Tra Trực Tiếp Cloudflare Turnstile (Live Anti-Bot Widget):
            </span>
            {turnstileTestStatus && (
              <span style={{
                fontSize: '12px',
                fontWeight: 700,
                color: turnstileTestStatus.success ? '#10b981' : '#f43f5e'
              }}>
                {turnstileTestStatus.message}
              </span>
            )}
          </div>
          <TurnstileWidget
            siteKey={settings.cloudflareTurnstileSiteKey}
            onVerify={handleTestTurnstile}
            onError={() => setTurnstileTestStatus({ success: false, message: 'Lỗi tải widget Turnstile' })}
          />
        </div>

        {/* Cloudflare Tunnel Guide */}
        <div style={{
          padding: '16px',
          borderRadius: '10px',
          background: 'rgba(56, 189, 248, 0.04)',
          border: '1px solid rgba(56, 189, 248, 0.15)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <Terminal size={14} color="#38bdf8" />
            <strong style={{ fontSize: '13px', color: '#38bdf8' }}>Khởi Động Cloudflare Tunnel (Đưa Web Ra Internet):</strong>
          </div>
          <p style={{ fontSize: '12px', color: '#cbd5e1', margin: '4px 0 10px' }}>
            Để lấy link HTTPS công khai miễn phí (chống DDoS, dùng cho Discord OAuth2 redirect mà không cần mở port modem):
          </p>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#090b10',
            padding: '10px 14px',
            borderRadius: '6px',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            fontFamily: 'var(--font-mono)',
            fontSize: '12px',
            color: '#4ade80'
          }}>
            <span>npm run tunnel &nbsp;<span style={{ color: '#94a3b8' }}>(hoặc nhấp đúp file <code style={{ color: '#f97316' }}>tunnel.bat</code>)</span></span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText('npm run tunnel');
                toast('Đã copy lệnh npm run tunnel');
              }}
              style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px' }}
            >
              <Copy size={13} /> Copy
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================
          3. QUẢN LÝ MÁY CHỦ ĐỐI TÁC (PARTNER SERVERS)
         ======================================================== */}
      <div className="glass-panel" style={{ padding: '22px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <Globe size={17} color="#a855f7" />
          <h3 style={{ fontSize: '17px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Quản Lý Server Đối Tác (Hiển Thị Marquee Ở Trang Chủ)
          </h3>
        </div>
        <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
          Chỉ cần dán link mời (hoặc mã invite) của Server Discord. Hệ thống sẽ <strong>tự động lấy toàn bộ thông tin</strong> (Tên server, Icon, Banner, Số lượng thành viên, Trực tuyến, Mô tả) và hiển thị trực tiếp.
        </p>

        {/* Single Invite Input Form */}
        <form onSubmit={handleAddPartner} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: '18px' }}>
          <div style={{ flex: '1 1 340px' }}>
            <label className="neya-label">Link Mời Discord hoặc Mã Invite</label>
            <input
              type="text"
              value={partnerInviteInput}
              onChange={(e) => {
                const val = e.target.value;
                setPartnerInviteInput(val);
                if (inviteCheckTimer.current) clearTimeout(inviteCheckTimer.current);
                inviteCheckTimer.current = setTimeout(() => handleCheckInvite(val), 600);
              }}
              placeholder="Dán link mời (VD: https://discord.gg/winter hoặc mã invite...)"
              className="neya-input mono"
              style={{ width: '100%', fontSize: '13px', padding: '10px 14px' }}
            />
          </div>

          <button
            type="submit"
            disabled={partnerResolving || !partnerInviteInput.trim()}
            className="btn-neya btn-pill"
            style={{
              padding: '10px 24px',
              fontSize: '13px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
              color: '#ffffff',
              border: 'none',
              cursor: partnerResolving || !partnerInviteInput.trim() ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 16px rgba(168, 85, 247, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            {partnerResolving ? (
              <>
                <span className="spinning">⏳</span>
                <span>Đang lấy thông tin server...</span>
              </>
            ) : (
              <>
                <Plus size={15} />
                <span>+ Thêm Server Đối Tác</span>
              </>
            )}
          </button>
        </form>

        {/* Live Preview Card if resolved */}
        {previewPartner && (
          <div style={{
            marginBottom: '20px',
            padding: '14px 18px',
            borderRadius: '14px',
            background: 'rgba(168, 85, 247, 0.08)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <img
                src={previewPartner.icon}
                alt="Icon"
                style={{ width: '46px', height: '46px', borderRadius: '12px', objectFit: 'cover' }}
              />
              <div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>{previewPartner.name}</span>
                  {previewPartner.verified && (
                    <span style={{ fontSize: '9px', padding: '1px 5px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8', fontWeight: 700 }}>
                      VERIFIED
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                  👥 {previewPartner.memberCount?.toLocaleString()} thành viên · 🟢 {previewPartner.onlineCount?.toLocaleString()} trực tuyến
                </div>
                {previewPartner.description && (
                  <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                    {previewPartner.description}
                  </div>
                )}
              </div>
            </div>

            <div style={{ fontSize: '12px', color: '#a855f7', fontWeight: 700 }}>
              ✓ Đã nhận diện thông tin từ Discord
            </div>
          </div>
        )}

        {/* Partner list */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          {partnersList.map(p => (
            <div key={p.id} style={{
              padding: '12px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                <img
                  src={p.icon || "https://cdn.discordapp.com/embed/avatars/0.png"}
                  alt={p.name}
                  style={{ width: '36px', height: '36px', borderRadius: '10px', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.src = "https://cdn.discordapp.com/embed/avatars/0.png"; }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.name}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>
                    👥 {p.memberCount} members · 🟢 {p.onlineCount} online
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDeletePartner(p.id)}
                style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '6px' }}
                title="Xóa đối tác"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================
          4. SUPER OWNER: ADMIN IDS MANAGEMENT
         ======================================================== */}
      {isSuperOwner && (
        <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Cpu size={16} color="#38bdf8" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>
              Quản Lý Danh Sách Admin (Extensible Discord IDs)
            </h3>
          </div>

          <form onSubmit={handleAddAdmin} style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
            <input 
              className="neya-input mono"
              value={newAdminId}
              onChange={(e) => setNewAdminId(e.target.value)}
              placeholder="Nhập Discord ID người dùng cần thăng cấp Admin..."
              style={{ flex: 1, fontSize: '13px' }}
            />
            <button type="submit" className="btn-neya btn-neya-primary" style={{ padding: '8px 16px', fontSize: '12px', whiteSpace: 'nowrap' }}>
              <Plus size={14} /> Thêm Admin
            </button>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {adminData.superOwners?.map(id => (
              <div key={id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                background: 'rgba(56, 189, 248, 0.08)',
                border: '1px solid rgba(56, 189, 248, 0.3)',
                borderRadius: '8px',
                fontSize: '12px'
              }}>
                <span className="mono" style={{ color: '#38bdf8', fontWeight: 700 }}>{id}</span>
                <span style={{ fontSize: '9px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8' }}>
                  SUPER OWNER (GỐC)
                </span>
              </div>
            ))}

            {adminData.admins?.filter(id => !adminData.superOwners?.includes(id)).map(id => (
              <div key={id} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                background: 'rgba(168, 85, 247, 0.08)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '8px',
                fontSize: '12px'
              }}>
                <span className="mono" style={{ color: '#c084fc', fontWeight: 700 }}>{id}</span>
                <span style={{ fontSize: '9px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc' }}>
                  ADMIN
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveAdmin(id)}
                  style={{ background: 'none', border: 'none', color: '#f43f5e', cursor: 'pointer', display: 'flex', padding: '2px' }}
                  title="Tước quyền admin"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          5. USERS TABLE
         ======================================================== */}
      <div className="glass-panel" style={{ padding: '20px', borderRadius: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} color="#38bdf8" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>
              Danh Sách Khách Hàng &amp; Phân Quyền
            </h3>
          </div>
          <span style={{ fontSize: '12px', color: '#94a3b8' }}>
            Tổng số: {usersList.length} tài khoản
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', color: '#94a3b8' }}>
                <th style={{ padding: '10px 12px' }}>Khách Hàng</th>
                <th style={{ padding: '10px 12px' }}>Discord ID</th>
                <th style={{ padding: '10px 12px' }}>Vai Trò</th>
                <th style={{ padding: '10px 12px' }}>Credits</th>
                <th style={{ padding: '10px 12px', textAlign: 'right' }}>Thao Tác Nạp</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map((u) => {
                const role = u.role;
                const isUserAdmin = role === 'super_owner' || role === 'admin';

                return (
                  <tr key={u.id} style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.04)' }}>
                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img 
                          src={u.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                          alt="Avatar" 
                          style={{ width: '28px', height: '28px', borderRadius: '50%' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: '#f8fafc' }}>
                            {u.customNick || u.username}
                          </div>
                          {u.contact && (
                            <div style={{ fontSize: '10px', color: '#38bdf8' }}>
                              LH: {u.contact}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      <span className="mono" style={{ color: '#94a3b8' }}>{u.id}</span>
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      {role === 'super_owner' ? (
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8' }}>
                          SUPER OWNER
                        </span>
                      ) : role === 'admin' ? (
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '6px', background: 'rgba(168, 85, 247, 0.15)', color: '#c084fc' }}>
                          ADMIN
                        </span>
                      ) : (
                        <span style={{ fontSize: '10px', color: '#94a3b8' }}>
                          Thành viên
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, color: isUserAdmin ? '#38bdf8' : '#10b981' }}>
                        <Coins size={12} />
                        <span>{isUserAdmin ? '999,999,999 (Vô hạn)' : (u.credits ?? 0).toLocaleString()}</span>
                      </div>
                    </td>

                    <td style={{ padding: '10px 12px', textAlign: 'right' }}>
                      {!isUserAdmin && (
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => handleAddCredits(u.id, 500)}
                            className="btn-neya btn-neya-ghost"
                            style={{ padding: '4px 8px', fontSize: '11px' }}
                          >
                            +500
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddCredits(u.id, 5000)}
                            className="btn-neya btn-neya-ghost"
                            style={{ padding: '4px 8px', fontSize: '11px', color: '#38bdf8' }}
                          >
                            +5,000
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const amount = prompt(`Nhập số credit mới cần đặt cho user ${u.username}:`, u.credits || 0);
                              if (amount !== null) {
                                handleAddCredits(u.id, amount, 'set');
                              }
                            }}
                            className="btn-neya btn-neya-ghost"
                            style={{ padding: '4px 8px', fontSize: '11px', color: '#10b981' }}
                          >
                            Đặt Số
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
