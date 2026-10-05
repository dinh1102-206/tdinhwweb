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
  // ----------------------------------------------------
  // TOKEN REGEN STATES
  // ----------------------------------------------------
  const [mode, setMode] = useState('pool');
  const [customTokens, setCustomTokens] = useState('');
  const [autoApply, setAutoApply] = useState(true);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showTokens, setShowTokens] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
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
        toast('Kho token hiện đang trống! Hãy sang mục "Kho Token" để nạp token trước hoặc chọn chế độ "Nhập token tự do".', 'warning');
        return;
      }
      tokensToProcess = sessions.map(s => s.token).filter(Boolean);
    } else {
      tokensToProcess = customTokens.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#'));
      if (tokensToProcess.length === 0) {
        toast('Vui lòng nhập hoặc tải file danh sách token cần đổi!', 'warning');
        return;
      }
    }

    const ok = await confirm({
      title: 'Đổi Token Mới (Secure Cloud Reset)',
      message: `Hệ thống sẽ thực hiện ĐỔI TOKEN MỚI (Cơ chế đổi chuỗi bảo mật đám mây) cho ${tokensToProcess.length} tài khoản. Token cũ sẽ bị ngắt kết nối và thay thế bằng Token mới. Bạn có muốn tiếp tục?`,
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
      const msg = `Đổi token hoàn tất: ${data.successCount} thành công, ${data.failCount} thất bại.`;
      setStatusMsg(msg);
      toast(msg, 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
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
            <RefreshCw size={12} color="#38bdf8" /> TOKEN SUITE
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc' }}>
            Token Changer (Tái Tạo Chuỗi Token)
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Công cụ giúp sinh chuỗi Token mới bảo mật cao (Cloud Reset) để chống bị thu hồi hoặc đổi mật khẩu.
          </p>
        </div>
      </div>

      {/* ========================================================
          TOKEN CHANGER CONTENT
         ======================================================== */}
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
    </div>
  );
}
