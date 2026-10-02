import React, { useState } from 'react';
import { 
  RefreshCw, 
  Key, 
  ShieldCheck, 
  Play, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Check, 
  Download, 
  UploadCloud, 
  Eye, 
  EyeOff,
  User,
  Zap,
  Info,
  Image as ImageIcon,
  Lock,
  Edit3
} from 'lucide-react';
import { useModal } from '../context/ModalContext';

export default function TokenChangerView({ sessions = [], onRefresh }) {
  const { confirm, toast } = useModal();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' (đổi tên/avatar) | 'regen' (đổi chuỗi token)

  // ----------------------------------------------------
  // PROFILE CHANGER STATES (ĐỔI TÊN & AVATAR)
  // ----------------------------------------------------
  const [profileToken, setProfileToken] = useState('');
  const [profileUsername, setProfileUsername] = useState('');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileBio, setProfileBio] = useState('');
  const [avatarPreview, setAvatarPreview] = useState('');
  const [avatarBase64, setAvatarBase64] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileStatus, setProfileStatus] = useState(null);

  // ----------------------------------------------------
  // REGEN TOKEN STATES (HANDOFF)
  // ----------------------------------------------------
  const [mode, setMode] = useState('pool');
  const [customTokens, setCustomTokens] = useState('');
  const [autoApply, setAutoApply] = useState(true);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showTokens, setShowTokens] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Handle avatar file selection
  const handleAvatarFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Vui lòng chọn file hình ảnh hợp lệ (PNG, JPG, WEBP, GIF)!');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      alert('Dung lượng ảnh tối đa là 8MB!');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUri = event.target.result;
      setAvatarPreview(dataUri);
      setAvatarBase64(dataUri);
    };
    reader.readAsDataURL(file);
  };

  // Submit Profile Update (Username, Avatar, Bio, Password)
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileToken.trim()) {
      alert('Vui lòng chọn hoặc nhập Token Discord!');
      return;
    }

    if (!profileUsername.trim() && !avatarBase64 && !profileBio.trim()) {
      alert('Vui lòng nhập Username mới, chọn Avatar mới, hoặc nhập Bio để cập nhật!');
      return;
    }

    setProfileLoading(true);
    setProfileStatus(null);

    try {
      const res = await fetch('/api/token/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: profileToken.trim(),
          username: profileUsername.trim() || undefined,
          password: profilePassword.trim() || undefined,
          avatar: avatarBase64 || undefined,
          bio: profileBio.trim() || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Cập nhật hồ sơ Token thất bại');
      }

      setProfileStatus({
        ok: true,
        message: data.message,
        user: data.user
      });

      if (onRefresh) onRefresh();
    } catch (err) {
      setProfileStatus({
        ok: false,
        error: err.message
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // ----------------------------------------------------
  // TOKEN REGEN HANDLERS
  // ----------------------------------------------------
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setCustomTokens(content);
      const count = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).length;
      setStatusMsg(`Đã tải file thành công: ${file.name} (${count} token)`);
      setTimeout(() => setStatusMsg(''), 4000);
    };
    reader.readAsText(file);
  };

  const handleStartChange = async () => {
    let tokensToProcess = [];
    if (mode === 'pool') {
      if (!sessions || sessions.length === 0) {
        alert('Kho token hiện đang trống! Hãy sang mục "Kho Token" để nạp token trước hoặc chọn chế độ "Nhập token tự do".');
        return;
      }
      tokensToProcess = sessions.map(s => s.token).filter(Boolean);
    } else {
      tokensToProcess = customTokens.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
      if (tokensToProcess.length === 0) {
        alert('Vui lòng nhập hoặc tải file danh sách token cần đổi!');
        return;
      }
    }

    const ok = await confirm({
      title: 'Đổi Token Mới (Discord Handoff)',
      message: `Hệ thống sẽ thực hiện ĐỔI TOKEN MỚI (Discord Handoff Exchange) cho ${tokensToProcess.length} tài khoản. Token cũ sẽ bị ngắt kết nối và thay thế bằng Token mới. Bạn có muốn tiếp tục?`,
      confirmText: 'Tiến Hành Đổi',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setLoading(true);
    setResults(null);
    setStatusMsg('');

    try {
      const res = await fetch('/api/tokens/change', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens: tokensToProcess,
          applyToSessions: autoApply
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Quá trình đổi token thất bại');

      setResults(data);
      setStatusMsg(`Đổi token hoàn tất: ${data.successCount} thành công, ${data.failCount} thất bại.`);
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Top Header Card */}
      <div className="glass-panel" style={{
        padding: '20px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px' }}>
            <RefreshCw size={12} color="#38bdf8" /> TOKEN SUITE &amp; PROFILE CUSTOMIZER
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc' }}>
            Token Changer (Đổi Tên, Đổi Avatar &amp; Tái Tạo Chuỗi Token)
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Công cụ toàn diện giúp tùy biến hồ sơ Discord Token (Đổi Tên, Đổi Avatar) hoặc sinh chuỗi Token mới qua Handoff Protocol.
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{
          display: 'flex',
          gap: '6px',
          background: 'rgba(0, 0, 0, 0.4)',
          padding: '4px',
          borderRadius: '10px',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              background: activeTab === 'profile' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
              color: activeTab === 'profile' ? '#38bdf8' : '#94a3b8',
              border: activeTab === 'profile' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
              cursor: 'pointer'
            }}
          >
            Đổi Tên &amp; Avatar Token
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('regen')}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 700,
              background: activeTab === 'regen' ? 'rgba(56, 189, 248, 0.2)' : 'transparent',
              color: activeTab === 'regen' ? '#38bdf8' : '#94a3b8',
              border: activeTab === 'regen' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
              cursor: 'pointer'
            }}
          >
            Đổi Chuỗi Token (Handoff)
          </button>
        </div>
      </div>

      {/* ========================================================
          TAB 1: ĐỔI TÊN & ĐỔI AVATAR TOKEN
         ======================================================== */}
      {activeTab === 'profile' && (
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
          <form onSubmit={handleUpdateProfile}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              {/* Form Controls Column */}
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Edit3 size={15} color="#38bdf8" /> Thông tin cập nhật Token
                </h4>

                {/* Select from pool or enter custom token */}
                <div style={{ marginBottom: '16px' }}>
                  <label className="neya-label">
                    Chọn Token từ Kho hoặc Nhập Token
                  </label>
                  {sessions && sessions.length > 0 && (
                    <select
                      onChange={(e) => {
                        if (e.target.value) setProfileToken(e.target.value);
                      }}
                      className="neya-input"
                      style={{ width: '100%', marginBottom: '8px', fontSize: '12.5px' }}
                    >
                      <option value="">-- Chọn token từ danh sách đang có --</option>
                      {sessions.map((s, idx) => (
                        <option key={idx} value={s.token}>
                          {s.customNick || s.tokenUsername || `Token #${idx + 1}`} ({s.token?.substring(0, 15)}...)
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    type="password"
                    value={profileToken}
                    onChange={(e) => setProfileToken(e.target.value)}
                    placeholder="Hoặc dán Token Discord trực tiếp vào đây..."
                    className="neya-input"
                    style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '12.5px' }}
                  />
                </div>

                {/* New Username */}
                <div style={{ marginBottom: '16px' }}>
                  <label className="neya-label">
                    Tên hiển thị mới (Username)
                  </label>
                  <input
                    type="text"
                    value={profileUsername}
                    onChange={(e) => setProfileUsername(e.target.value)}
                    placeholder="Nhập username mới (Để trống nếu không đổi)..."
                    className="neya-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>

                {/* Password (required if changing username on Discord) */}
                <div style={{ marginBottom: '16px' }}>
                  <label className="neya-label">
                    Mật khẩu Discord <span style={{ color: '#f59e0b', fontSize: '11px' }}>(Bắt buộc nếu đổi username)</span>
                  </label>
                  <input
                    type="password"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    placeholder="Mật khẩu tài khoản (Discord yêu cầu để đổi username)..."
                    className="neya-input"
                    style={{ width: '100%', fontSize: '13px' }}
                  />
                </div>

                {/* Bio / About Me */}
                <div style={{ marginBottom: '16px' }}>
                  <label className="neya-label">Tiểu sử (About Me / Bio)</label>
                  <textarea
                    rows={2}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    placeholder="Giới thiệu bản thân, quote, link..."
                    className="neya-input"
                    style={{ width: '100%', fontSize: '12.5px', resize: 'vertical' }}
                  />
                </div>
              </div>

              {/* Avatar Upload & Profile Preview Column */}
              <div>
                <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#f8fafc', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <ImageIcon size={15} color="#38bdf8" /> Đổi Avatar Ảnh Đại Diện
                </h4>

                {/* Upload File Input */}
                <div style={{
                  padding: '20px',
                  borderRadius: '14px',
                  border: '2px dashed rgba(255, 255, 255, 0.15)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  textAlign: 'center',
                  marginBottom: '18px',
                  cursor: 'pointer'
                }}>
                  <input
                    type="file"
                    id="token-avatar-input"
                    accept="image/*"
                    onChange={handleAvatarFile}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="token-avatar-input" style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                    <UploadCloud size={28} color="#38bdf8" />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc' }}>
                      Bấm để chọn ảnh đại diện mới
                    </span>
                    <span style={{ fontSize: '11px', color: '#64748b' }}>
                      Hỗ trợ PNG, JPG, GIF, WEBP (Tối đa 8MB)
                    </span>
                  </label>
                </div>

                {/* Live Profile Card Preview */}
                <div style={{
                  borderRadius: '16px',
                  background: '#11141c',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  padding: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '16px'
                }}>
                  <div style={{ position: 'relative', width: '64px', height: '64px', flexShrink: 0 }}>
                    <img
                      src={avatarPreview || "https://cdn.discordapp.com/embed/avatars/0.png"}
                      alt="Avatar Preview"
                      style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '2px solid rgba(255, 255, 255, 0.2)'
                      }}
                    />
                    <div style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: '#22c55e',
                      border: '2px solid #11141c'
                    }} />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                      {profileUsername || 'Username Token'}
                    </div>
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                      {profileBio || 'Tiểu sử hồ sơ tài khoản Discord...'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Status alerts */}
            {profileStatus && (
              <div style={{
                marginTop: '20px',
                padding: '12px 16px',
                borderRadius: '10px',
                background: profileStatus.ok ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                border: profileStatus.ok ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                color: profileStatus.ok ? '#4ade80' : '#f87171',
                fontSize: '13px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                {profileStatus.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{profileStatus.ok ? profileStatus.message : profileStatus.error}</span>
              </div>
            )}

            {/* Submit Button */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button
                type="submit"
                disabled={profileLoading}
                className="btn-neya btn-pill"
                style={{
                  padding: '11px 28px',
                  fontSize: '13.5px',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: '0 4px 18px rgba(2, 132, 199, 0.4)',
                  cursor: profileLoading ? 'not-allowed' : 'pointer',
                  opacity: profileLoading ? 0.7 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {profileLoading ? (
                  <>
                    <span className="spinning">⏳</span>
                    <span>Đang cập nhật hồ sơ Token...</span>
                  </>
                ) : (
                  <>
                    <Check size={15} />
                    <span>Lưu Thay Đổi Profile Token</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ========================================================
          TAB 2: ĐỔI CHUỖI TOKEN (HANDOFF PROTOCOL)
         ======================================================== */}
      {activeTab === 'regen' && (
        <>
          {statusMsg && (
            <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '12.5px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle2 size={14} color="#10b981" /> {statusMsg}
            </div>
          )}

          <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
            <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
              <button
                type="button"
                className={`btn-neya btn-pill ${mode === 'pool' ? 'btn-neya-primary' : 'btn-neya-ghost'}`}
                onClick={() => setMode('pool')}
                style={{ padding: '8px 18px', fontSize: '13px' }}
              >
                <Key size={14} /> Dùng toàn bộ Token trong Kho ({sessions?.length || 0})
              </button>

              <button
                type="button"
                className={`btn-neya btn-pill ${mode === 'custom' ? 'btn-neya-primary' : 'btn-neya-ghost'}`}
                onClick={() => setMode('custom')}
                style={{ padding: '8px 18px', fontSize: '13px' }}
              >
                <Edit3 size={14} /> Nhập danh sách Token tự do
              </button>
            </div>

            {mode === 'custom' && (
              <div style={{ marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label className="neya-label">Danh sách Token Discord (Mỗi dòng 1 token)</label>
                  <label style={{ fontSize: '12px', color: '#38bdf8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <UploadCloud size={13} /> Tải file .txt
                    <input type="file" accept=".txt" onChange={handleFileUpload} style={{ display: 'none' }} />
                  </label>
                </div>
                <textarea
                  className="neya-input mono"
                  rows={6}
                  value={customTokens}
                  onChange={(e) => setCustomTokens(e.target.value)}
                  placeholder="Dán danh sách token tại đây..."
                  style={{ width: '100%', fontSize: '12px', padding: '12px' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#c5cdd9', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={autoApply}
                  onChange={(e) => setAutoApply(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: '#38bdf8' }}
                />
                Tự động thay thế Token mới vào các phiên treo voice / status hiện có
              </label>

              <button
                type="button"
                onClick={handleStartChange}
                disabled={loading}
                className="btn-neya btn-pill btn-neya-primary"
                style={{ padding: '10px 24px', fontSize: '13px', fontWeight: 700 }}
              >
                {loading ? <span className="spinning">⏳ Đang xử lý...</span> : <><Play size={14} /> Tiến hành Đổi Token</>}
              </button>
            </div>
          </div>

          {/* Results table */}
          {results && results.results && (
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', marginBottom: '14px' }}>
                Kết quả Đổi Token ({results.successCount} thành công, {results.failCount} thất bại)
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' }}>
                {results.results.map((r, idx) => (
                  <div key={idx} style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: r.success ? 'rgba(34, 197, 94, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                    border: r.success ? '1px solid rgba(34, 197, 94, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '12px'
                  }}>
                    <div>
                      <span style={{ color: r.success ? '#4ade80' : '#f87171', fontWeight: 700 }}>
                        {r.success ? '✓ THÀNH CÔNG' : '✗ THẤT BẠI'}
                      </span>
                      {r.newToken && (
                        <code style={{ marginLeft: '12px', color: '#38bdf8' }}>
                          {showTokens ? r.newToken : r.newToken.substring(0, 18) + '...'}
                        </code>
                      )}
                      {r.error && <span style={{ marginLeft: '12px', color: '#f87171' }}>{r.error}</span>}
                    </div>

                    {r.newToken && (
                      <button
                        type="button"
                        onClick={() => handleCopy(idx, r.newToken)}
                        className="btn-neya btn-pill btn-glow-ghost"
                        style={{ padding: '4px 10px', fontSize: '11px' }}
                      >
                        {copiedId === idx ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
