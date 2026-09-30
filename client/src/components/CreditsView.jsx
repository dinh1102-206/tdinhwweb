import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Coins, 
  Check, 
  History, 
  Sparkles, 
  CreditCard,
  Zap,
  ArrowRight
} from 'lucide-react';

export default function CreditsView({ user, onRefreshUser }) {
  const [packages, setPackages] = useState(null);
  const [buying, setBuying] = useState('');

  useEffect(() => {
    fetch('/api/packages')
      .then(res => res.json())
      .then(setPackages)
      .catch(console.error);
  }, []);

  const handlePurchase = async (pkgId) => {
    setBuying(pkgId);
    try {
      const res = await fetch('/api/purchase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ packageId: pkgId })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nạp credit thất bại');
      
      alert(`Đã cộng thành công +${data.added} credit! Dữ liệu đã lưu vào Firestore.`);
      if (onRefreshUser) onRefreshUser();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setBuying('');
    }
  };

  const history = user?.history || [];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Balance Card */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={12} color="#00f2fe" /> FIREBASE FIRESTORE SYNC ACTIVE
          </div>
          <h3 style={{ fontSize: '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#f5f7fc' }}>
            Số dư khả dụng: <span style={{ color: '#00f2fe' }}>{user?.credits ?? 0}</span> <Coins size={20} color="#00f2fe" />
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Credit dùng để duy trì kết nối Voice 24/7, xoay trạng thái Rich Presence và chạy spam ngôn đa tài khoản.
          </p>
        </div>
        <div style={{ fontSize: '12px', color: '#9ba4b5' }}>
          Tài khoản: <strong style={{ color: '#ffffff' }}>@{user?.username}</strong>
        </div>
      </div>

      {/* Packages Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '16px'
      }}>
        {packages && Object.entries(packages).map(([id, pkg]) => (
          <div key={id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div className="pill-badge" style={{ marginBottom: '8px', fontSize: '10px' }}>{id.toUpperCase()}</div>
              <h4 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '4px', color: '#f5f7fc' }}>{pkg.label}</h4>
              <div style={{ fontSize: '26px', fontWeight: 800, color: '#00f2fe', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                {pkg.credits} <span style={{ fontSize: '13px', color: '#848e9f' }}>credit</span>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#38ef7d', marginBottom: '16px' }}>
                {pkg.price}
              </div>

              <div style={{ fontSize: '12px', color: '#9ba4b5', lineHeight: 1.8, marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#38ef7d" /> Treo Voice 24/7 không giới hạn</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#38ef7d" /> Tùy chỉnh Rich Presence &amp; ảnh</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#38ef7d" /> Hệ thống spam ngôn tự động</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#38ef7d" /> Đồng bộ Cloud Firestore</div>
              </div>
            </div>

            <button 
              type="button"
              onClick={() => handlePurchase(id)}
              disabled={buying === id}
              className="btn-neya btn-neya-cyan" 
              style={{ width: '100%', padding: '9px', fontSize: '12px' }}
            >
              {buying === id ? 'Đang xử lý...' : `Nạp ngay gói ${pkg.label} →`}
            </button>
          </div>
        ))}
      </div>

      {/* Transaction History */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px', color: '#f5f7fc' }}>
          <History size={15} color="#00f2fe" /> LỊCH SỬ GIAO DỊCH &amp; SỬ DỤNG CREDIT
        </h4>

        {history.length === 0 ? (
          <div style={{ fontSize: '12px', color: '#616a7d', padding: '12px 0' }}>
            Chưa có lịch sử giao dịch nào.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {history.slice(-10).reverse().map((item, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '8px 12px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  borderRadius: '7px',
                  border: '1px solid rgba(255, 255, 255, 0.05)'
                }}
              >
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: '#f5f7fc', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    {item.type === 'free_signup' ? (
                      <>
                        <Sparkles size={13} color="#00f2fe" /> Thưởng đăng ký tài khoản mới
                      </>
                    ) : item.type.startsWith('purchase') ? (
                      <>
                        <CreditCard size={13} color="#38ef7d" /> Nạp credit: {item.type.replace('purchase:', '')}
                      </>
                    ) : (
                      item.type
                    )}
                  </div>
                  <div style={{ fontSize: '10px', color: '#616a7d', marginTop: '2px' }}>
                    {item.at ? new Date(item.at).toLocaleString('vi-VN') : '—'}
                  </div>
                </div>

                <div style={{ 
                  fontSize: '13px', 
                  fontWeight: 800, 
                  color: item.amount > 0 ? '#38ef7d' : '#ff4b4b',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  {item.amount > 0 ? `+${item.amount}` : item.amount} <Coins size={12} color={item.amount > 0 ? '#38ef7d' : '#ff4b4b'} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
