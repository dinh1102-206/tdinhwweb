import React, { useState, useEffect } from 'react';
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
  UserCheck
} from 'lucide-react';

export default function AdminView({ user, onRefreshUser }) {
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [adminData, setAdminData] = useState({ superOwners: [], admins: [] });
  const [newAdminId, setNewAdminId] = useState('');
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isSuperOwner = user?.role === 'super_owner';
  const isAdmin = user?.role === 'admin' || isSuperOwner;

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, adminsRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
        fetch('/api/admin/admins')
      ]);

      if (statsRes.ok) setStats(await statsRes.json());
      if (usersRes.ok) {
        const u = await usersRes.json();
        setUsersList(u.users || []);
      }
      if (adminsRes.ok) setAdminData(await adminsRes.json());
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
    if (!confirm(`Bạn có chắc muốn tước quyền Admin của ID ${targetId}?`)) return;
    setStatusMsg('');
    setErrorMsg('');
    try {
      const res = await fetch(`/api/admin/admins/${targetId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Xóa admin thất bại');
      setStatusMsg(`Đã thu hồi quyền Admin của ID ${targetId}`);
      fetchData();
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setErrorMsg(err.message);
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
    <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '22px' }}>
        <div className="pill-badge active" style={{ marginBottom: '8px' }}>
          <ShieldCheck size={12} color="#00f2fe" /> ADMIN ROOT CONTROL PANEL
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            <h2 style={{ fontSize: '24px', fontWeight: 800, color: '#f5f7fc', letterSpacing: '-0.02em', marginBottom: '4px' }}>
              Bảng Quản Trị Hệ Thống (Master Admin)
            </h2>
            <p style={{ fontSize: '13px', color: '#848e9f' }}>
              Đặc quyền Super Owner: <code className="mono" style={{ color: '#00f2fe' }}>1511259341532041368</code> &amp; <code className="mono" style={{ color: '#00f2fe' }}>917844743369658418</code>
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 12px',
              borderRadius: '6px',
              background: isSuperOwner ? 'rgba(0, 242, 254, 0.12)' : 'rgba(179, 136, 255, 0.12)',
              border: isSuperOwner ? '1px solid rgba(0, 242, 254, 0.35)' : '1px solid rgba(179, 136, 255, 0.35)',
              fontSize: '11px',
              fontWeight: 800,
              color: isSuperOwner ? '#00f2fe' : '#b388ff',
              letterSpacing: '0.06em',
              textTransform: 'uppercase'
            }}>
              {isSuperOwner ? 'SUPER OWNER ROOT' : 'ADMINISTRATOR'}
            </span>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.12)', border: '1px solid rgba(56, 239, 125, 0.35)', color: '#38ef7d', fontSize: '13px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={16} color="#38ef7d" /> {statusMsg}
        </div>
      )}

      {errorMsg && (
        <div style={{ padding: '12px 16px', borderRadius: '8px', background: 'rgba(255, 75, 75, 0.12)', border: '1px solid rgba(255, 75, 75, 0.35)', color: '#ff4b4b', fontSize: '13px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertCircle size={16} /> {errorMsg}
        </div>
      )}

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '22px' }}>
        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Tổng Người Dùng
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#f5f7fc' }}>
            {stats?.totalUsers ?? usersList.length}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Token Đang Hoạt Động
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#00f2fe' }}>
            {stats?.activeSessions ?? 0}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Bộ Nhớ Server (RAM)
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#38ef7d' }}>
            {stats?.memoryUsageMB ? `${stats.memoryUsageMB} MB` : 'Normal'}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '16px' }}>
          <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700, marginBottom: '4px' }}>
            Thời Gian Hoạt Động
          </div>
          <div style={{ fontSize: '24px', fontWeight: 800, color: '#b388ff' }}>
            {stats?.uptimeSeconds ? `${Math.floor(stats.uptimeSeconds / 60)} phút` : 'Online'}
          </div>
        </div>
      </div>

      {/* Super Owner: Admin IDs Management */}
      {isSuperOwner && (
        <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <Cpu size={16} color="#00f2fe" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f5f7fc' }}>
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
            <button type="submit" className="btn-neya btn-neya-cyan glow-effect" style={{ padding: '8px 16px', fontSize: '12px', whiteSpace: 'nowrap' }}>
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
                background: 'rgba(0, 242, 254, 0.08)',
                border: '1px solid rgba(0, 242, 254, 0.3)',
                borderRadius: '6px',
                fontSize: '12px'
              }}>
                <span className="mono" style={{ color: '#00f2fe', fontWeight: 700 }}>{id}</span>
                <span style={{ fontSize: '9px', fontWeight: 800, padding: '2px 5px', borderRadius: '4px', background: 'rgba(0, 242, 254, 0.2)', color: '#00f2fe' }}>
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
                background: 'rgba(179, 136, 255, 0.08)',
                border: '1px solid rgba(179, 136, 255, 0.3)',
                borderRadius: '6px',
                fontSize: '12px'
              }}>
                <span className="mono" style={{ color: '#b388ff', fontWeight: 700 }}>{id}</span>
                <span style={{ fontSize: '9px', fontWeight: 800, padding: '2px 5px', borderRadius: '4px', background: 'rgba(179, 136, 255, 0.2)', color: '#b388ff' }}>
                  ADMIN
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveAdmin(id)}
                  style={{ background: 'none', border: 'none', color: '#ff4b4b', cursor: 'pointer', display: 'flex', padding: '2px' }}
                  title="Tước quyền admin"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Users size={16} color="#00f2fe" />
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f5f7fc' }}>
              Danh Sách Khách Hàng &amp; Phân Quyền
            </h3>
          </div>
          <span style={{ fontSize: '12px', color: '#848e9f' }}>
            Tổng số: {usersList.length} tài khoản
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', textAlign: 'left', color: '#848e9f' }}>
                <th style={{ padding: '10px 12px', fontWeight: 700 }}>NGƯỜI DÙNG</th>
                <th style={{ padding: '10px 12px', fontWeight: 700 }}>DISCORD ID</th>
                <th style={{ padding: '10px 12px', fontWeight: 700 }}>VAI TRÒ</th>
                <th style={{ padding: '10px 12px', fontWeight: 700 }}>CREDITS HIỆN TẠI</th>
                <th style={{ padding: '10px 12px', fontWeight: 700, textAlign: 'right' }}>THAO TÁC CỘNG CREDIT</th>
              </tr>
            </thead>
            <tbody>
              {usersList.map(u => {
                const isUserSuperOwner = u.role === 'super_owner' || ['1511259341532041368', '917844743369658418'].includes(u.id);
                const isUserAdmin = isUserSuperOwner || u.role === 'admin';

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
                          <div style={{ fontWeight: 700, color: '#f5f7fc' }}>
                            {u.customNick || u.username}
                          </div>
                          {u.customNick && <div style={{ fontSize: '10px', color: '#848e9f' }}>@{u.username}</div>}
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      <code className="mono" style={{ color: '#dbdee1' }}>{u.id}</code>
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      {isUserSuperOwner ? (
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: 'rgba(0, 242, 254, 0.15)', color: '#00f2fe' }}>
                          SUPER OWNER
                        </span>
                      ) : isUserAdmin ? (
                        <span style={{ fontSize: '10px', fontWeight: 800, padding: '2px 8px', borderRadius: '4px', background: 'rgba(179, 136, 255, 0.15)', color: '#b388ff' }}>
                          ADMIN
                        </span>
                      ) : (
                        <span style={{ fontSize: '10px', color: '#848e9f' }}>
                          Thành viên
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '10px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 800, color: isUserAdmin ? '#00f2fe' : '#38ef7d' }}>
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
                            style={{ padding: '4px 8px', fontSize: '11px', color: '#00f2fe' }}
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
                            style={{ padding: '4px 8px', fontSize: '11px', color: '#38ef7d' }}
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
