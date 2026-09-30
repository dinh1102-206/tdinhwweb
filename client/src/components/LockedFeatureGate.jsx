import React, { useState } from 'react';
import { 
  Lock, 
  Unlock, 
  ExternalLink, 
  Sparkles, 
  Clock, 
  Crown, 
  CheckCircle2, 
  Zap, 
  RefreshCw, 
  AlertCircle, 
  Coins, 
  ShieldCheck,
  Gift
} from 'lucide-react';

export default function LockedFeatureGate({ 
  featureId, 
  featuresStatus, 
  userPoints = 0, 
  onRefreshStatus, 
  onRefreshUser 
}) {
  const [loadingLink, setLoadingLink] = useState(false);
  const [unlockingPlan, setUnlockingPlan] = useState(null);
  const [openedLink, setOpenedLink] = useState(false);
  const [pendingToken, setPendingToken] = useState(null);
  const [claimingToken, setClaimingToken] = useState(false);
  const [manualTokenInput, setManualTokenInput] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);
  const [message, setMessage] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const plansData = featuresStatus?.plans || {};
  const currentFeature = plansData[featureId] || {
    name: 'Tính Năng Độc Quyền',
    description: 'Tính năng cao cấp yêu cầu mở khóa bằng Points.',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 }
    }
  };

  const vipPlan = plansData['all'] || null;

  // Xử lý tạo link rút gọn Link4M
  const handleGenerateLink4M = async () => {
    setLoadingLink(true);
    setErrorMsg(null);
    setMessage(null);
    try {
      const res = await fetch('/api/link4m/generate', { method: 'POST' });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Không thể tạo link rút gọn Link4M');
      }

      setOpenedLink(true);
      setPendingToken(data.token);
      setMessage('Đang mở Link4M... Vui lòng hoàn thành vượt link. Sau đó bấm "Tôi Đã Vượt Xong" để nhận +10 Points!');
      
      // Mở link rút gọn trong tab mới
      window.open(data.shortUrl, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi gọi Link4M');
    } finally {
      setLoadingLink(false);
    }
  };

  // Nhận 10 points từ token phiên này
  const handleClaimToken = async (tokenToClaim) => {
    const token = tokenToClaim || pendingToken || manualTokenInput;
    if (!token) {
      setErrorMsg('Vui lòng tạo link Link4M hoặc nhập token xác nhận!');
      return;
    }
    setClaimingToken(true);
    setErrorMsg(null);
    setMessage(null);
    try {
      const res = await fetch('/api/link4m/verify-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim() })
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Xác nhận thất bại');
      }
      setMessage('🎉 Chúc mừng! Bạn đã nhận thành công +10 Points!');
      setPendingToken(null);
      setManualTokenInput('');
      if (onRefreshStatus) await onRefreshStatus();
      if (onRefreshUser) await onRefreshUser();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi khi nhận điểm');
    } finally {
      setClaimingToken(false);
    }
  };

  // Xử lý mở khóa tính năng
  const handleUnlock = async (targetId, planKey, cost) => {
    if (userPoints < cost) {
      setErrorMsg(`Bạn không đủ Points! Cần ${cost} points, hiện có ${userPoints} points. Vui lòng vượt Link4M để nhận +10 Points mỗi lượt!`);
      return;
    }

    setUnlockingPlan(`${targetId}-${planKey}`);
    setErrorMsg(null);
    setMessage(null);

    try {
      const res = await fetch('/api/features/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ featureId: targetId, planKey })
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Mở khóa thất bại');
      }

      setMessage(`🎉 Mở khóa thành công gói ${currentFeature.plans?.[planKey]?.label || planKey}! Tính năng đã sẵn sàng sử dụng.`);
      if (onRefreshStatus) await onRefreshStatus();
      if (onRefreshUser) await onRefreshUser();
    } catch (err) {
      setErrorMsg(err.message || 'Lỗi mở khóa');
    } finally {
      setUnlockingPlan(null);
    }
  };

  const handleManualCheck = async () => {
    setMessage('Đang cập nhật số dư Points & trạng thái...');
    if (onRefreshStatus) await onRefreshStatus();
    if (onRefreshUser) await onRefreshUser();
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', padding: '16px' }}>
      {/* Banner Khóa Tính Năng */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '36px 30px', 
          borderRadius: '16px', 
          border: '1px solid rgba(255, 183, 3, 0.3)',
          background: 'radial-gradient(ellipse at 50% 0%, rgba(255, 183, 3, 0.08) 0%, rgba(14, 18, 27, 0.85) 80%)',
          textAlign: 'center',
          marginBottom: '24px',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: '18px',
          background: 'rgba(255, 183, 3, 0.12)',
          border: '1px solid rgba(255, 183, 3, 0.35)',
          color: '#ffb703',
          marginBottom: '16px',
          boxShadow: '0 0 25px rgba(255, 183, 3, 0.25)'
        }}>
          <Lock size={32} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ 
            fontSize: '11px', 
            fontWeight: 800, 
            letterSpacing: '0.08em', 
            textTransform: 'uppercase', 
            color: '#ffb703', 
            padding: '3px 10px', 
            borderRadius: '20px', 
            background: 'rgba(255, 183, 3, 0.15)',
            border: '1px solid rgba(255, 183, 3, 0.3)'
          }}>
            TÍNH NĂNG BỊ KHÓA
          </span>
          <span style={{
            fontSize: '11px', 
            fontWeight: 700, 
            color: '#38ef7d', 
            padding: '3px 10px', 
            borderRadius: '20px', 
            background: 'rgba(56, 239, 125, 0.1)',
            border: '1px solid rgba(56, 239, 125, 0.25)'
          }}>
            Treo Voice 24/7 Hoàn Toàn Free
          </span>
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#f5f7fc', marginBottom: '10px' }}>
          Mở Khóa: {currentFeature.name}
        </h1>
        <p style={{ fontSize: '14px', color: '#9ba4b5', maxWidth: '620px', margin: '0 auto 20px', lineHeight: 1.6 }}>
          {currentFeature.description}
        </p>

        {/* Thẻ hiển thị Points hiện có & Nút vượt link4m */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '12px',
          margin: '20px 0 10px' 
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: '10px',
            background: 'rgba(0, 0, 0, 0.4)',
            border: '1px solid rgba(0, 242, 254, 0.3)'
          }}>
            <Coins size={18} color="#00f2fe" />
            <span style={{ fontSize: '13px', color: '#9ba4b5', fontWeight: 600 }}>Số dư của bạn:</span>
            <span style={{ fontSize: '18px', fontWeight: 800, color: '#00f2fe' }}>
              💎 {userPoints} Points
            </span>
          </div>

          <button
            type="button"
            onClick={handleGenerateLink4M}
            disabled={loadingLink}
            className="btn-neya btn-neya-primary"
            style={{ 
              padding: '11px 22px', 
              fontSize: '14px', 
              fontWeight: 800,
              background: 'linear-gradient(135deg, #00f2fe, #4facfe)',
              color: '#060913',
              boxShadow: '0 4px 20px rgba(0, 242, 254, 0.35)'
            }}
          >
            {loadingLink ? (
              <RefreshCw size={16} className="spinning" />
            ) : (
              <Zap size={16} />
            )}
            ⚡ Vượt Link4M (+10 Points Miễn Phí)
          </button>

          {pendingToken && (
            <button
              type="button"
              onClick={() => handleClaimToken(pendingToken)}
              disabled={claimingToken}
              className="btn-neya"
              style={{
                padding: '11px 22px',
                fontSize: '14px',
                fontWeight: 800,
                background: 'linear-gradient(135deg, #38ef7d, #11998e)',
                color: '#060913',
                border: 'none',
                boxShadow: '0 4px 20px rgba(56, 239, 125, 0.35)'
              }}
            >
              {claimingToken ? <RefreshCw size={16} className="spinning" /> : <Gift size={16} />}
              Nhận +10 Points Ngay
            </button>
          )}

          <button
            type="button"
            onClick={handleManualCheck}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '10px 16px', fontSize: '13px' }}
            title="Kiểm tra lại số dư sau khi vượt link"
          >
            <RefreshCw size={14} /> Kiểm tra Points
          </button>
        </div>

        {/* Thông báo trạng thái vượt link */}
        {openedLink && (
          <div style={{ 
            marginTop: '16px', 
            padding: '12px 18px', 
            borderRadius: '10px', 
            background: 'rgba(0, 242, 254, 0.1)', 
            border: '1px solid rgba(0, 242, 254, 0.3)',
            fontSize: '13px',
            color: '#00f2fe',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Sparkles size={16} />
            Đã mở link Link4M! Sau khi hoàn thành vượt link, bấm nút <strong>"Nhận +10 Points Ngay"</strong> màu xanh ở trên để cộng điểm.
          </div>
        )}

        {/* Nút mở rộng nhập token thủ công */}
        <div style={{ marginTop: '12px' }}>
          <button 
            type="button"
            onClick={() => setShowManualInput(!showManualInput)}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#828ca0', 
              fontSize: '12px', 
              textDecoration: 'underline', 
              cursor: 'pointer' 
            }}
          >
            {showManualInput ? 'Ẩn nhập token thủ công' : 'Nhập mã Token xác nhận thủ công'}
          </button>

          {showManualInput && (
            <div style={{ 
              display: 'flex', 
              justifyContent: 'center', 
              gap: '8px', 
              marginTop: '10px', 
              maxWidth: '460px', 
              margin: '10px auto 0' 
            }}>
              <input
                type="text"
                placeholder="Dán mã Token (ví dụ: a1b2c3d4...)"
                value={manualTokenInput}
                onChange={(e) => setManualTokenInput(e.target.value)}
                className="input-neya"
                style={{ fontSize: '13px', padding: '8px 12px', flex: 1 }}
              />
              <button
                type="button"
                onClick={() => handleClaimToken(manualTokenInput)}
                disabled={claimingToken || !manualTokenInput.trim()}
                className="btn-neya btn-neya-cyan"
                style={{ fontSize: '12px', padding: '8px 16px', whiteSpace: 'nowrap' }}
              >
                {claimingToken ? 'Đang nhận...' : 'Xác nhận'}
              </button>
            </div>
          )}
        </div>

        {message && (
          <div style={{
            marginTop: '14px',
            padding: '10px 16px',
            borderRadius: '8px',
            background: 'rgba(56, 239, 125, 0.15)',
            border: '1px solid rgba(56, 239, 125, 0.4)',
            color: '#38ef7d',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <CheckCircle2 size={16} /> {message}
          </div>
        )}

        {errorMsg && (
          <div style={{
            marginTop: '14px',
            padding: '10px 16px',
            borderRadius: '8px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            color: '#ff5252',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}>
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}
      </div>

      {/* Danh sách các gói mở khóa tính năng này */}
      <div style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f5f7fc', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} color="#00f2fe" />
          Chọn Thời Gian Mở Khóa ({currentFeature.name})
        </h3>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
          gap: '16px' 
        }}>
          {currentFeature.plans && Object.entries(currentFeature.plans).map(([key, plan]) => {
            const hasEnough = userPoints >= plan.cost;
            const isUnlocking = unlockingPlan === `${featureId}-${key}`;

            return (
              <div 
                key={key} 
                className="glass-panel" 
                style={{ 
                  padding: '20px', 
                  borderRadius: '12px',
                  border: hasEnough ? '1px solid rgba(0, 242, 254, 0.25)' : '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s',
                  background: 'rgba(16, 20, 30, 0.65)'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc' }}>
                      {plan.label}
                    </span>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: 700, 
                      padding: '2px 8px', 
                      borderRadius: '6px', 
                      background: 'rgba(0, 242, 254, 0.1)', 
                      color: '#00f2fe' 
                    }}>
                      {plan.hours} Giờ
                    </span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ fontSize: '26px', fontWeight: 800, color: '#00f2fe', fontFamily: 'Outfit' }}>
                      {plan.cost}
                    </span>
                    <span style={{ fontSize: '13px', color: '#9ba4b5', marginLeft: '6px', fontWeight: 600 }}>
                      Points ({Math.ceil(plan.cost / 10)} lần vượt link)
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleUnlock(featureId, key, plan.cost)}
                  disabled={isUnlocking}
                  className={`btn-neya ${hasEnough ? 'btn-neya-primary' : 'btn-neya-ghost'}`}
                  style={{ 
                    width: '100%', 
                    padding: '10px', 
                    fontSize: '13px',
                    fontWeight: 700,
                    opacity: isUnlocking ? 0.7 : 1
                  }}
                >
                  {isUnlocking ? (
                    <RefreshCw size={14} className="spinning" />
                  ) : hasEnough ? (
                    <Unlock size={14} />
                  ) : (
                    <Lock size={14} />
                  )}
                  {hasEnough ? `Mở khóa (${plan.cost} pts)` : `Cần thêm ${plan.cost - userPoints} pts`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Gói VIP Toàn Bộ Tính Năng (All-In-One Pass) */}
      {vipPlan && (
        <div 
          className="glass-panel" 
          style={{ 
            padding: '24px', 
            borderRadius: '14px', 
            border: '1px solid rgba(255, 183, 3, 0.35)',
            background: 'linear-gradient(135deg, rgba(255, 183, 3, 0.08) 0%, rgba(18, 22, 34, 0.8) 100%)',
            marginTop: '20px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <Crown size={22} color="#ffb703" />
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#ffb703', margin: 0 }}>
              {vipPlan.name}
            </h3>
            <span style={{ 
              fontSize: '11px', 
              fontWeight: 800, 
              padding: '2px 8px', 
              borderRadius: '6px', 
              background: 'rgba(255, 183, 3, 0.2)', 
              color: '#ffb703' 
            }}>
              SIÊU TIẾT KIỆM
            </span>
          </div>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginBottom: '18px' }}>
            {vipPlan.description}
          </p>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
            gap: '12px' 
          }}>
            {vipPlan.plans && Object.entries(vipPlan.plans).map(([key, plan]) => {
              const hasEnough = userPoints >= plan.cost;
              const isUnlocking = unlockingPlan === `all-${key}`;

              return (
                <div 
                  key={key}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    background: 'rgba(0, 0, 0, 0.35)',
                    border: '1px solid rgba(255, 183, 3, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div style={{ marginBottom: '10px' }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f5f7fc' }}>
                      {plan.label}
                    </div>
                    <div style={{ fontSize: '20px', fontWeight: 800, color: '#ffb703', marginTop: '4px' }}>
                      {plan.cost} <span style={{ fontSize: '12px', color: '#9ba4b5' }}>Points</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleUnlock('all', key, plan.cost)}
                    disabled={isUnlocking}
                    className="btn-neya"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      fontSize: '12px',
                      fontWeight: 800,
                      background: hasEnough ? 'linear-gradient(135deg, #ffb703, #fb8500)' : 'rgba(255, 255, 255, 0.05)',
                      color: hasEnough ? '#000' : '#888',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: hasEnough ? 'pointer' : 'not-allowed'
                    }}
                  >
                    {isUnlocking ? (
                      <RefreshCw size={12} className="spinning" />
                    ) : (
                      <Crown size={12} />
                    )}
                    {hasEnough ? `Mở VIP (${plan.cost} pts)` : `Thiếu ${plan.cost - userPoints} pts`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
