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
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* Banner Khóa Tính Năng - Cyber Vault */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '38px 28px', 
          borderRadius: '20px', 
          border: '1px solid rgba(56, 189, 248, 0.25)',
          background: 'radial-gradient(ellipse at 50% 0%, rgba(56, 189, 248, 0.12) 0%, rgba(10, 16, 28, 0.82) 75%)',
          textAlign: 'center',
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
          background: 'rgba(56, 189, 248, 0.12)',
          border: '1px solid rgba(56, 189, 248, 0.35)',
          color: '#38bdf8',
          marginBottom: '16px',
          boxShadow: '0 0 25px rgba(56, 189, 248, 0.25)'
        }}>
          <Lock size={32} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '10px' }}>
          <span style={{ 
            fontSize: '11px', 
            fontWeight: 800, 
            letterSpacing: '0.08em', 
            textTransform: 'uppercase', 
            color: '#38bdf8', 
            padding: '3px 12px', 
            borderRadius: '20px', 
            background: 'rgba(56, 189, 248, 0.12)',
            border: '1px solid rgba(56, 189, 248, 0.3)'
          }}>
            TÍNH NĂNG BỊ KHÓA
          </span>
          <span style={{
            fontSize: '11px', 
            fontWeight: 700, 
            color: '#10b981', 
            padding: '3px 12px', 
            borderRadius: '20px', 
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.3)'
          }}>
            Treo Voice 24/7 Hoàn Toàn Free
          </span>
        </div>

        <h1 style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', marginBottom: '10px' }}>
          Mở Khóa: {currentFeature.name}
        </h1>
        <p style={{ fontSize: '14px', color: '#94a3b8', maxWidth: '640px', margin: '0 auto 20px', lineHeight: 1.6 }}>
          {currentFeature.description}
        </p>

        {/* Thẻ hiển thị Points hiện có & Nút vượt link4m */}
        <div style={{ 
          display: 'flex', 
          flexWrap: 'wrap', 
          alignItems: 'center', 
          justifyContent: 'center', 
          gap: '12px',
          margin: '18px 0 10px' 
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '9px 18px',
            borderRadius: '12px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(12px)'
          }}>
            <Coins size={16} color="#fbbf24" />
            <span style={{ fontSize: '12.5px', color: '#94a3b8', fontWeight: 500 }}>Số dư của bạn:</span>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
              💎 {userPoints} Points
            </span>
          </div>

          <button
            type="button"
            onClick={handleGenerateLink4M}
            disabled={loadingLink}
            className="btn-neya btn-neya-primary"
            style={{ padding: '9px 20px', fontSize: '13px' }}
          >
            {loadingLink ? (
              <RefreshCw size={14} className="spinning" />
            ) : (
              <Zap size={14} />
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
                padding: '9px 18px',
                fontSize: '13px',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                border: '1px solid rgba(16, 185, 129, 0.5)',
                boxShadow: '0 4px 18px rgba(16, 185, 129, 0.35)',
                borderRadius: '10px'
              }}
            >
              {claimingToken ? <RefreshCw size={14} className="spinning" /> : <Gift size={14} />}
              Nhận +10 Points Ngay
            </button>
          )}

          <button
            type="button"
            onClick={handleManualCheck}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '9px 16px', fontSize: '12.5px' }}
            title="Kiểm tra lại số dư sau khi vượt link"
          >
            <RefreshCw size={13} /> Kiểm tra Points
          </button>
        </div>

        {/* Thông báo trạng thái vượt link */}
        {openedLink && (
          <div style={{ 
            marginTop: '16px', 
            padding: '12px 18px', 
            borderRadius: '12px', 
            background: 'rgba(56, 189, 248, 0.1)', 
            border: '1px solid rgba(56, 189, 248, 0.3)',
            fontSize: '13px',
            color: '#38bdf8',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            <Sparkles size={16} />
            Đã mở link Link4M! Sau khi hoàn thành vượt link, bấm nút <strong>"Nhận +10 Points Ngay"</strong> màu xanh ở trên để cộng điểm.
          </div>
        )}

        {/* Nút mở rộng nhập token thủ công */}
        <div style={{ marginTop: '14px' }}>
          <button 
            type="button"
            onClick={() => setShowManualInput(!showManualInput)}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: '#94a3b8', 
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
                className="btn-neya btn-neya-primary"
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
            borderRadius: '10px',
            background: 'rgba(16, 185, 129, 0.12)',
            border: '1px solid rgba(16, 185, 129, 0.35)',
            color: '#10b981',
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
            borderRadius: '10px',
            background: 'rgba(244, 63, 94, 0.12)',
            border: '1px solid rgba(244, 63, 94, 0.35)',
            color: '#f43f5e',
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
      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Clock size={16} color="#38bdf8" />
          Chọn Thời Gian Mở Khóa ({currentFeature.name})
        </h3>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', 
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
                  padding: '22px', 
                  borderRadius: '16px',
                  border: hasEnough ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
                  background: hasEnough ? 'rgba(12, 18, 32, 0.72)' : 'rgba(10, 14, 24, 0.65)',
                  boxShadow: hasEnough ? '0 12px 30px -8px rgba(56, 189, 248, 0.12)' : 'none'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <span style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc' }}>
                      {plan.label}
                    </span>
                    <span style={{ 
                      fontSize: '11px', 
                      fontWeight: 600, 
                      padding: '3px 10px', 
                      borderRadius: '8px', 
                      background: 'rgba(56, 189, 248, 0.12)', 
                      color: '#38bdf8',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      fontFamily: 'var(--font-mono)'
                    }}>
                      {plan.hours} Giờ
                    </span>
                  </div>

                  <div style={{ marginBottom: '16px' }}>
                    <span style={{ fontSize: '28px', fontWeight: 800, color: hasEnough ? '#38bdf8' : '#e2e8f0', fontFamily: 'var(--font-mono)' }}>
                      {plan.cost}
                    </span>
                    <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '6px', fontWeight: 500 }}>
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
                    padding: '11px', 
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
    </div>
  );
}

