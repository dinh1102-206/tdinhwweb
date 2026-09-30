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
  Info
} from 'lucide-react';

export default function TokenChangerView({ sessions, onRefresh }) {
  const [mode, setMode] = useState('pool'); // 'pool' (từ kho token) hoặc 'custom' (nhập danh sách)
  const [customTokens, setCustomTokens] = useState('');
  const [autoApply, setAutoApply] = useState(true);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showTokens, setShowTokens] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tải file .txt token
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

  // Thực hiện đổi Token (Regenerate Discord Token via Handoff)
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

    if (!confirm(`Hệ thống sẽ thực hiện ĐỔI TOKEN MỚI (Discord Handoff Exchange) cho ${tokensToProcess.length} tài khoản. Token cũ sẽ bị ngắt kết nối và thay thế bằng Token mới. Tiếp tục?`)) {
      return;
    }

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

  // Copy 1 token
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Tải danh sách token mới về máy
  const handleExportNewTokens = () => {
    if (!results || !results.results) return;
    const successfulTokens = results.results
      .filter(r => r.success && r.newToken)
      .map(r => r.newToken)
      .join('\n');

    if (!successfulTokens) {
      alert('Không có token mới nào để tải về!');
      return;
    }

    const blob = new Blob([successfulTokens], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdintasked-new-tokens-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Copy toàn bộ token mới
  const handleCopyAllNew = () => {
    if (!results || !results.results) return;
    const successfulTokens = results.results
      .filter(r => r.success && r.newToken)
      .map(r => r.newToken)
      .join('\n');

    if (!successfulTokens) return;
    navigator.clipboard.writeText(successfulTokens);
    alert(`Đã copy ${results.results.filter(r => r.success).length} token mới vào clipboard!`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px' }}>
            <RefreshCw size={12} color="#00f2fe" /> DISCORD TOKEN REGENERATOR ENGINE
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc' }}>
            Token Changer (Đổi &amp; Tái Tạo Token Discord Mới)
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Cơ chế Handoff Protocol chính thức của Discord: Sinh ra chuỗi <strong>Token hoàn toàn mới</strong> cho tài khoản và tự động vô hiệu hóa Token cũ mà không cần đổi mật khẩu thủ công.
          </p>
        </div>

        <div className="pill-badge" style={{ color: '#00f2fe', borderColor: 'rgba(0, 242, 254, 0.3)' }}>
          <ShieldCheck size={12} color="#00f2fe" /> Handoff Exchange v9
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.12)', border: '1px solid rgba(56, 239, 125, 0.35)', color: '#38ef7d', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#38ef7d" /> {statusMsg}
        </div>
      )}

      {/* Control Box */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        {/* Source Mode Selector */}
        <div style={{ marginBottom: '18px' }}>
          <label className="neya-label">Nguồn token cần đổi</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
            <div 
              onClick={() => setMode('pool')}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: mode === 'pool' ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                border: mode === 'pool' ? '1px solid rgba(0, 242, 254, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <Key size={14} color={mode === 'pool' ? '#00f2fe' : '#9ba4b5'} />
                <span style={{ fontSize: '14px', fontWeight: 700, color: mode === 'pool' ? '#00f2fe' : '#f5f7fc' }}>
                  1. Đổi token từ Kho Token hiện tại ({sessions?.length || 0})
                </span>
              </div>
              <p style={{ fontSize: '11px', color: '#9ba4b5' }}>
                Lấy trực tiếp toàn bộ token bạn đang quản lý trong kho để tái tạo token mới.
              </p>
            </div>

            <div 
              onClick={() => setMode('custom')}
              style={{
                padding: '12px 16px',
                borderRadius: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: mode === 'custom' ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                border: mode === 'custom' ? '1px solid rgba(0, 242, 254, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '2px' }}>
                <UploadCloud size={14} color={mode === 'custom' ? '#00f2fe' : '#9ba4b5'} />
                <span style={{ fontSize: '14px', fontWeight: 700, color: mode === 'custom' ? '#00f2fe' : '#f5f7fc' }}>
                  2. Nhập danh sách Token tự do / Tải file .txt
                </span>
              </div>
              <p style={{ fontSize: '11px', color: '#9ba4b5' }}>
                Paste danh sách token từ bên ngoài vào hoặc upload file text để đổi token mới hàng loạt.
              </p>
            </div>
          </div>
        </div>

        {/* Custom Textarea if mode === 'custom' */}
        {mode === 'custom' && (
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <label className="neya-label" style={{ margin: 0 }}>
                Nhập danh sách Token cần đổi (Mỗi dòng 1 token)
              </label>

              <label className="btn-neya btn-neya-ghost" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <UploadCloud size={12} color="#00f2fe" /> Nạp file .txt
                <input 
                  type="file" 
                  accept=".txt,text/plain" 
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </label>
            </div>

            <textarea 
              rows={4}
              className="neya-textarea mono"
              value={customTokens}
              onChange={e => setCustomTokens(e.target.value)}
              placeholder="Paste danh sách token cần đổi mới vào đây..."
              style={{ fontSize: '12px' }}
            />
          </div>
        )}

        {/* Options & Action Button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '10px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', color: '#f5f7fc', fontWeight: 600 }}>
            <input 
              type="checkbox" 
              checked={autoApply} 
              onChange={e => setAutoApply(e.target.checked)}
              style={{ width: '15px', height: '15px', accentColor: '#00f2fe' }}
            />
            Tự động cập nhật Token mới vào kho hệ thống (Apply to Token Pool)
          </label>

          <button 
            type="button" 
            onClick={handleStartChange}
            disabled={loading}
            className="btn-neya btn-neya-cyan"
            style={{ padding: '9px 22px', fontSize: '13px' }}
          >
            <RefreshCw size={13} className={loading ? "spin-icon" : ""} />
            {loading ? 'Đang tiến hành đổi token...' : 'Bắt đầu Đổi Token Mới (Handoff)'}
          </button>
        </div>
      </div>

      {/* Results View */}
      {results && (
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc' }}>
                KẾT QUẢ ĐỔI TOKEN DISCORD ({results.total} tài khoản)
              </h4>
              <p style={{ fontSize: '12px', color: '#9ba4b5', marginTop: '2px' }}>
                Thành công: <strong style={{ color: '#38ef7d' }}>{results.successCount}</strong> · Thất bại: <strong style={{ color: '#ff4b4b' }}>{results.failCount}</strong>
              </p>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button 
                type="button" 
                onClick={() => setShowTokens(!showTokens)}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '6px 12px', fontSize: '11px' }}
              >
                {showTokens ? <EyeOff size={12} /> : <Eye size={12} />} {showTokens ? 'Ẩn token' : 'Hiện token'}
              </button>

              <button 
                type="button" 
                onClick={handleCopyAllNew}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '6px 12px', fontSize: '11px' }}
              >
                <Copy size={12} /> Copy tất cả token mới
              </button>

              <button 
                type="button" 
                onClick={handleExportNewTokens}
                className="btn-neya btn-neya-primary"
                style={{ padding: '6px 14px', fontSize: '11px' }}
              >
                <Download size={12} /> Tải file token mới (.txt)
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {results.results.map((r, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: r.success ? 'rgba(56, 239, 125, 0.04)' : 'rgba(255, 75, 75, 0.04)',
                  border: r.success ? '1px solid rgba(56, 239, 125, 0.2)' : '1px solid rgba(255, 75, 75, 0.2)',
                  borderRadius: '8px',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '160px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: '#616a7d', fontWeight: 700 }}>#{idx + 1}</span>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f5f7fc' }}>
                      {r.username ? `@${r.username}` : (r.userId ? `ID: ${r.userId}` : 'Tài khoản')}
                    </div>
                    <div style={{ fontSize: '10px', color: r.success ? '#38ef7d' : '#ff6b6b' }}>
                      {r.success ? 'Đã cấp token mới thành công' : (r.error || 'Thất bại')}
                    </div>
                  </div>
                </div>

                {r.success && r.newToken ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <code className="mono" style={{ fontSize: '11px', color: '#38ef7d', background: 'rgba(56, 239, 125, 0.08)', padding: '3px 8px', borderRadius: '4px' }}>
                      {showTokens ? r.newToken : `${r.newToken.slice(0, 16)}...${r.newToken.slice(-8)}`}
                    </code>
                    <button 
                      type="button"
                      onClick={() => handleCopy(`new-${idx}`, r.newToken)}
                      className="btn-neya btn-neya-ghost"
                      style={{ padding: '4px 6px', fontSize: '10px' }}
                      title="Copy token mới"
                    >
                      {copiedId === `new-${idx}` ? <Check size={11} color="#38ef7d" /> : <Copy size={11} />}
                    </button>
                  </div>
                ) : (
                  <div style={{ fontSize: '11px', color: '#ff6b6b', fontStyle: 'italic' }}>
                    {r.error || 'Token không hợp lệ hoặc đã bị khóa'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
