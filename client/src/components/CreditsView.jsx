import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Coins, 
  Check, 
  History, 
  Sparkles, 
  CreditCard,
  Zap,
  ArrowRight,
  Lock,
  Unlock,
  RefreshCw,
  ExternalLink
} from 'lucide-react';

export default function CreditsView({ user, onRefreshUser }) {
  const [packages, setPackages] = useState(null);
  const [buying, setBuying] = useState('');
  const [loadingLink, setLoadingLink] = useState(false);
  const [featuresStatus, setFeaturesStatus] = useState(null);

  useEffect(() => {
    fetch('/api/packages')
      .then(res => res.json())
      .then(setPackages)
      .catch(console.error);

    fetch('/api/features/status')
      .then(res => res.json())
      .then(setFeaturesStatus)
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

  const handleEarnPointsLink4M = async () => {
    setLoadingLink(true);
    try {
      const res = await fetch('/api/link4m/generate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Lỗi khi tạo link rút gọn');
      window.open(data.shortUrl, '_blank', 'noopener,noreferrer');
      alert('Đã mở liên kết Link4M! Sau khi hoàn thành vượt link, 10 Points sẽ tự động được cộng vào tài khoản của bạn.');
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoadingLink(false);
    }
  };

  const history = user?.history || [];
  const plans = featuresStatus?.plans || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Balance Card */}
      <div className="glass-panel" style={{ padding: '22px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '8px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <ShieldCheck size={12} color="#00f2fe" /> HỆ THỐNG ĐỒNG BỘ CLOUD FIRESTORE
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#f5f7fc' }}>
              Số dư Credit: <span style={{ color: '#00f2fe' }}>{user?.credits ?? 0}</span> <Coins size={20} color="#00f2fe" />
            </h3>
            <h3 style={{ fontSize: '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', color: '#ffb703' }}>
              Số dư Points: <span style={{ color: '#ffb703' }}>💎 {user?.points ?? 0}</span>
            </h3>
          </div>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '6px' }}>
            Treo Voice 24/7 hoàn toàn <strong>Miễn Phí</strong>. Sử dụng <strong>Points</strong> để mở khóa các tính năng nâng cao (Status RPC, Treo Ngôn, Token Checker, AutoBot, Python Obfuscator...).
          </p>
        </div>
        <div style={{ fontSize: '13px', color: '#9ba4b5' }}>
          Tài khoản: <strong style={{ color: '#ffffff' }}>@{user?.username}</strong>
        </div>
      </div>

      {/* FREE EARN POINTS VIA LINK4M SECTION */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '24px 28px', 
          borderRadius: '16px',
          border: '1px solid rgba(0, 242, 254, 0.35)',
          background: 'radial-gradient(ellipse at 50% 0%, rgba(0, 242, 254, 0.1) 0%, rgba(14, 18, 27, 0.85) 80%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '18px'
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 800, color: '#00f2fe', background: 'rgba(0, 242, 254, 0.15)', padding: '3px 10px', borderRadius: '15px', marginBottom: '8px' }}>
            <Zap size={12} /> KIẾM POINTS MIỄN PHÍ
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc', marginBottom: '6px' }}>
            Vượt Link4M Nhận Ngay +10 Points Mỗi Lần
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', lineHeight: 1.6 }}>
            Chỉ cần bấm nút bên cạnh để lấy liên kết rút gọn. Sau khi vượt qua mã captcha/xác minh của Link4M, hệ thống sẽ tự động cộng 10 Points vào tài khoản. Không giới hạn số lần vượt!
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={handleEarnPointsLink4M}
            disabled={loadingLink}
            className="btn-neya btn-neya-primary"
            style={{
              padding: '12px 24px',
              fontSize: '14px',
              fontWeight: 800,
              background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
              color: '#060913',
              boxShadow: '0 4px 25px rgba(0, 242, 254, 0.35)'
            }}
          >
            {loadingLink ? <RefreshCw size={16} className="spinning" /> : <ExternalLink size={16} />}
            ⚡ Vượt Link4M (+10 Points)
          </button>
          
          <button
            type="button"
            onClick={() => {
              if (onRefreshUser) onRefreshUser();
              fetch('/api/features/status').then(r => r.json()).then(setFeaturesStatus);
            }}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '12px 16px', fontSize: '13px' }}
            title="Làm mới số dư points"
          >
            <RefreshCw size={14} /> Làm Mới
          </button>
        </div>
      </div>

      {/* Feature Unlock Points Pricing Reference */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f5f7fc' }}>
          <Lock size={15} color="#ffb703" /> BẢNG GIÁ MỞ KHÓA TÍNH NĂNG BẰNG POINTS
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
          {plans && Object.entries(plans).map(([key, item]) => (
            <div 
              key={key}
              style={{
                padding: '14px',
                borderRadius: '10px',
                background: key === 'all' ? 'rgba(255, 183, 3, 0.08)' : 'rgba(255, 255, 255, 0.03)',
                border: key === 'all' ? '1px solid rgba(255, 183, 3, 0.3)' : '1px solid rgba(255, 255, 255, 0.06)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '14px', color: key === 'all' ? '#ffb703' : '#f5f7fc' }}>
                  {item.name}
                </strong>
                {key === 'all' && (
                  <span style={{ fontSize: '10px', fontWeight: 800, color: '#ffb703', background: 'rgba(255, 183, 3, 0.2)', padding: '2px 6px', borderRadius: '4px' }}>
                    VIP PASS
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '8px' }}>
                {item.plans && Object.entries(item.plans).map(([pKey, pVal]) => (
                  <span 
                    key={pKey} 
                    style={{ 
                      fontSize: '11px', 
                      background: 'rgba(0, 0, 0, 0.35)', 
                      padding: '3px 8px', 
                      borderRadius: '6px',
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                      color: '#9ba4b5'
                    }}
                  >
                    {pKey}: <strong style={{ color: '#00f2fe' }}>{pVal.cost} pts</strong>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Credit Packages Grid */}
      <div>
        <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f5f7fc' }}>
          <Coins size={15} color="#00f2fe" /> NẠP GÓI CREDIT HỆ THỐNG
        </h4>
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
      </div>

      {/* Transaction History */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px', color: '#f5f7fc' }}>
          <History size={15} color="#00f2fe" /> LỊCH SỬ GIAO DỊCH &amp; ĐỔI POINTS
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
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              >
                <div>
                  <span style={{ fontWeight: 600, color: '#f5f7fc' }}>
                    {item.type === 'link4m_bypass' ? '⚡ Vượt link Link4M nhận thưởng' : item.type.startsWith('unlock:') ? `🔓 Mở khóa tính năng ${item.type.split(':')[1]}` : item.type}
                  </span>
                  <div style={{ fontSize: '10px', color: '#616a7d' }}>
                    {new Date(item.at).toLocaleString('vi-VN')}
                  </div>
                </div>
                <div style={{ 
                  fontWeight: 800, 
                  color: item.amount > 0 ? '#38ef7d' : '#ff5252' 
                }}>
                  {item.amount > 0 ? `+${item.amount}` : item.amount} {item.currency === 'points' ? 'points' : 'credit'}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
