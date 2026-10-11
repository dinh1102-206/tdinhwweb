import React, { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';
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
  ExternalLink,
  Key
} from 'lucide-react';

export default function CreditsView({ user, onRefreshUser }) {
  const { toast } = useModal();
  const [packages, setPackages] = useState(null);
  const [buying, setBuying] = useState('');
  const [loadingLink, setLoadingLink] = useState(false);
  const [featuresStatus, setFeaturesStatus] = useState(null);

  useEffect(() => {
    fetch('/api/packages')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('Không tải được danh sách gói'))))
      .then(setPackages)
      .catch((err) => toast('Lỗi: ' + err.message, 'error'));

    fetch('/api/features/status')
      .then(res => (res.ok ? res.json() : Promise.reject(new Error('Không tải được trạng thái tính năng'))))
      .then(setFeaturesStatus)
      .catch((err) => toast('Lỗi: ' + err.message, 'error'));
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

      // Server trả 202 + pending: chưa tích hợp cổng thanh toán nên credit KHÔNG tự cộng.
      if (data && data.pending) {
        toast(data.message || 'Đã ghi nhận yêu cầu nạp, vui lòng chờ Admin xác nhận.', 'info');
        return;
      }
      if (!res.ok) throw new Error(data.error || 'Nạp credit thất bại');

      toast(`Đã cộng thành công +${data.added} credit!`, 'success');
      if (onRefreshUser) onRefreshUser();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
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
      toast('Đã mở liên kết Link4M! Sau khi hoàn thành vượt link, 10 Points sẽ tự động được cộng vào tài khoản của bạn.', 'info');
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoadingLink(false);
    }
  };

  const [keyInput, setKeyInput] = useState('');
  const [redeemLoading, setRedeemLoading] = useState(false);
  const [redeemMsg, setRedeemMsg] = useState(null);

  const handleRedeemKey = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setRedeemLoading(true);
    setRedeemMsg(null);
    try {
      const res = await fetch('/api/keys/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: keyInput.trim() })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Kích hoạt thất bại');
      setRedeemMsg({ ok: true, text: data.message });
      setKeyInput('');
      if (onRefreshUser) onRefreshUser();
    } catch (err) {
      setRedeemMsg({ ok: false, text: err.message });
    } finally {
      setRedeemLoading(false);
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
            <ShieldCheck size={12} color="#38bdf8" /> HỆ THỐNG ĐỒNG BỘ CLOUD FIRESTORE
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '20px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
              Số dư Credit: <span style={{ color: '#fbbf24' }}>{user?.credits ?? 0}</span> <Coins size={18} color="#fbbf24" />
            </h3>
            <h3 style={{ fontSize: '20px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', color: '#38bdf8' }}>
              Số dư Points: <span style={{ color: '#38bdf8' }}>💎 {user?.points ?? 0}</span>
            </h3>
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '6px' }}>
            Treo Voice 24/7 hoàn toàn <strong>Miễn Phí</strong>. Sử dụng <strong>Points</strong> để mở khóa các tính năng nâng cao (Status RPC, Treo Ngôn, Token Checker, AutoBot, Python Obfuscator...).
          </p>
        </div>
        <div style={{ fontSize: '13px', color: '#94a3b8' }}>
          Tài khoản: <strong style={{ color: '#ffffff' }}>@{user?.username}</strong>
        </div>
      </div>

      {/* ACCESS KEY REDEEM PANEL (GIFTCODE / KEY BẢN QUYỀN 1 LẦN DÙNG) */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '22px 26px', 
          borderRadius: '16px',
          border: '1px solid rgba(251, 191, 36, 0.3)',
          background: 'radial-gradient(ellipse at 50% 0%, rgba(251, 191, 36, 0.08) 0%, rgba(17, 24, 39, 0.85) 80%)'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: '#fbbf24', background: 'rgba(251, 191, 36, 0.12)', padding: '3px 10px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Key size={12} /> ACCESS KEY / LICENSE
          </span>
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
          Kích Hoạt Access Key (Key Bản Quyền / Mã Quà Tặng)
        </h3>
        <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '14px', maxWidth: '640px', lineHeight: 1.5 }}>
          Nhập mã Access Key được cấp bởi Admin / Owner để nhận Points hoặc đặc quyền mở khóa tính năng. Mỗi mã chỉ sử dụng được 1 lần duy nhất.
        </p>

        <form onSubmit={handleRedeemKey} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', maxWidth: '600px' }}>
          <input
            type="text"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
            placeholder="Nhập mã Access Key (VD: WINTER-XXXX-XXXX)..."
            className="neya-input mono"
            style={{ flex: '1 1 280px', fontSize: '13px', padding: '10px 14px', textTransform: 'uppercase' }}
          />
          <button
            type="submit"
            disabled={redeemLoading || !keyInput.trim()}
            className="btn-neya btn-pill"
            style={{
              padding: '10px 22px',
              fontSize: '13px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#000000',
              border: 'none',
              cursor: redeemLoading || !keyInput.trim() ? 'not-allowed' : 'pointer',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)'
            }}
          >
            {redeemLoading ? 'Đang xác thực...' : 'Kích Hoạt Key'}
          </button>
        </form>

        {redeemMsg && (
          <div style={{
            marginTop: '12px',
            fontSize: '13px',
            fontWeight: 700,
            color: redeemMsg.ok ? '#4ade80' : '#f87171',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
            <span>{redeemMsg.ok ? '✓' : '✗'}</span>
            <span>{redeemMsg.text}</span>
          </div>
        )}
      </div>

      {/* FREE EARN POINTS VIA LINK4M SECTION */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '24px 28px', 
          borderRadius: '14px',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          background: 'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.08) 0%, rgba(13, 17, 26, 0.85) 80%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '18px'
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: 700, color: '#38bdf8', background: 'rgba(56, 189, 248, 0.1)', padding: '3px 9px', borderRadius: '6px', marginBottom: '8px' }}>
            <Zap size={12} /> KIẾM POINTS MIỄN PHÍ
          </div>
          <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
            Vượt Link4M Nhận Ngay +10 Points Mỗi Lần
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.6 }}>
            Chỉ cần bấm nút bên cạnh để lấy liên kết rút gọn. Sau khi vượt qua mã captcha/xác minh của Link4M, hệ thống sẽ tự động cộng 10 Points vào tài khoản. Không giới hạn số lần vượt!
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={handleEarnPointsLink4M}
            disabled={loadingLink}
            className="btn-neya btn-neya-primary"
            style={{ padding: '10px 20px', fontSize: '13px' }}
          >
            {loadingLink ? <RefreshCw size={14} className="spinning" /> : <ExternalLink size={14} />}
            ⚡ Vượt Link4M (+10 Points)
          </button>
          
          <button
            type="button"
            onClick={() => {
              if (onRefreshUser) onRefreshUser();
              fetch('/api/features/status').then(r => r.json()).then(setFeaturesStatus);
            }}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '10px 16px', fontSize: '12.5px' }}
            title="Làm mới số dư points"
          >
            <RefreshCw size={13} /> Làm Mới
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
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                <strong style={{ fontSize: '14px', color: '#f5f7fc' }}>
                  {item.name}
                </strong>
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
                    {pKey}: <strong style={{ color: '#38bdf8' }}>{pVal.cost} pts</strong>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Credit Packages Grid */}
      <div>
        <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
          <Coins size={15} color="#fbbf24" /> NẠP GÓI CREDIT HỆ THỐNG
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
                <h4 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '4px', color: '#f8fafc' }}>{pkg.label}</h4>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#fbbf24', marginBottom: '2px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  {pkg.credits} <span style={{ fontSize: '12px', color: '#94a3b8' }}>credit</span>
                </div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: '#10b981', marginBottom: '16px' }}>
                  {pkg.price}
                </div>

                <div style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.8, marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#10b981" /> Treo Voice 24/7 không giới hạn</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#10b981" /> Tùy chỉnh Rich Presence &amp; ảnh</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#10b981" /> Hệ thống spam ngôn tự động</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}><Check size={13} color="#10b981" /> Đồng bộ Cloud Firestore</div>
                </div>
              </div>

              <button 
                type="button"
                onClick={() => handlePurchase(id)}
                disabled={buying === id}
                className="btn-neya btn-neya-primary" 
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
        <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
          <History size={15} color="#38bdf8" /> LỊCH SỬ GIAO DỊCH &amp; ĐỔI POINTS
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
