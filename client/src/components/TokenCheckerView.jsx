import React, { useState } from 'react';
import { useModal } from '../context/ModalContext';
import { 
  ShieldCheck, 
  Search, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Sparkles, 
  Copy, 
  Download, 
  RefreshCw,
  Phone,
  Shield,
  Calendar,
  Layers
} from 'lucide-react';

export default function TokenCheckerView({ sessions = [] }) {
  const { toast } = useModal();
  const [tokenInput, setTokenInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'live', 'nitro', 'dead'
  const [copiedType, setCopiedType] = useState('');

  const handleScanExisting = () => {
    const existingTokens = sessions.map(s => s.token).filter(Boolean);
    if (existingTokens.length === 0) {
      toast('Chưa có token nào trong kho để quét!', 'warning');
      return;
    }
    setTokenInput(existingTokens.join('\n'));
    runCheck(existingTokens);
  };

  const handleScanInput = () => {
    const tokens = tokenInput.split('\n').map(t => t.trim()).filter(Boolean);
    if (tokens.length === 0) {
      toast('Vui lòng nhập ít nhất 1 token!', 'warning');
      return;
    }
    runCheck(tokens);
  };

  const runCheck = async (tokensList) => {
    setChecking(true);
    try {
      const res = await fetch('/api/tokens/check-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tokens: tokensList })
      });
      const data = await res.json();
      if (data.ok) {
        setResults(data.results || []);
        const liveCnt = (data.results || []).filter(r => r.valid).length;
        toast(`Đã quét xong: ${liveCnt}/${data.results?.length || 0} token còn sống!`, 'success');
      } else {
        toast(data.error || 'Kiểm tra thất bại', 'error');
      }
    } catch (err) {
      toast('Lỗi kết nối kiểm tra token: ' + err.message, 'error');
    } finally {
      setChecking(false);
    }
  };

  const liveList = results.filter(r => r.valid && r.status === 'live');
  const nitroList = results.filter(r => r.hasNitro);
  const deadList = results.filter(r => !r.valid);

  const filteredResults = results.filter(r => {
    if (filter === 'live') return r.valid && r.status === 'live';
    if (filter === 'nitro') return r.hasNitro;
    if (filter === 'dead') return !r.valid;
    return true;
  });

  const handleCopy = (list, type) => {
    const text = list.map(r => r.token).join('\n');
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(''), 2000);
  };

  const handleDownload = (list, filename) => {
    const text = list.map(r => r.token).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc' }}>
          <ShieldCheck size={26} color="#38bdf8" />
          Token Checker & Phân Loại Tài Khoản
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
          Kiểm tra tình trạng sống/chết (Live / Dead / Phone Locked), gói Nitro, 2FA, số điện thoại và ngày tạo tài khoản.
        </p>
      </div>

      {/* Input Box */}
      <div className="glass-panel" style={{ padding: '22px', borderRadius: '16px' }}>
        <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '10px' }}>
          Danh sách Token (Mỗi dòng 1 token):
        </label>
        <textarea
          rows={5}
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Dán danh sách token Discord vào đây...&#10;MTU1Mz...&#10;MTU1OD..."
          style={{
            width: '100%',
            background: 'rgba(5, 8, 16, 0.65)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            color: '#f8fafc',
            padding: '14px',
            fontSize: '13px',
            fontFamily: 'var(--font-mono)',
            outline: 'none',
            resize: 'vertical',
            transition: 'border-color 0.2s ease'
          }}
        />

        <div style={{ display: 'flex', gap: '12px', marginTop: '14px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleScanInput}
              disabled={checking}
              className="btn-neya btn-neya-primary"
              style={{ padding: '9px 22px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {checking ? <RefreshCw size={14} className="spinning" /> : <Search size={14} />}
              {checking ? 'Đang quét…' : 'Bắt Đầu Quét Token'}
            </button>

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={handleScanExisting}
                disabled={checking}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '9px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Layers size={14} /> Quét Từ Kho ({sessions.length})
              </button>
            )}
          </div>

          {results.length > 0 && (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleCopy(liveList, 'live')}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '7px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Copy size={12} /> {copiedType === 'live' ? 'Đã copy!' : `Copy Live (${liveList.length})`}
              </button>

              <button
                type="button"
                onClick={() => handleDownload(liveList, 'live_tokens.txt')}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '7px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={12} /> Xuất .txt
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stat Counters */}
      {results.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div 
            onClick={() => setFilter('all')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '14px', 
              cursor: 'pointer',
              background: filter === 'all' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(10, 16, 28, 0.65)',
              border: `1px solid ${filter === 'all' ? '#38bdf8' : 'rgba(255,255,255,0.08)'}`,
              boxShadow: filter === 'all' ? '0 0 20px rgba(56, 189, 248, 0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Tổng đã quét</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>{results.length}</div>
          </div>

          <div 
            onClick={() => setFilter('live')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '14px', 
              cursor: 'pointer',
              background: filter === 'live' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(10, 16, 28, 0.65)',
              border: `1px solid ${filter === 'live' ? '#10b981' : 'rgba(255,255,255,0.08)'}`,
              boxShadow: filter === 'live' ? '0 0 20px rgba(16, 185, 129, 0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ fontSize: '11px', color: '#10b981', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>🟢 Token Live</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>{liveList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('nitro')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '14px', 
              cursor: 'pointer',
              background: filter === 'nitro' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(10, 16, 28, 0.65)',
              border: `1px solid ${filter === 'nitro' ? '#a855f7' : 'rgba(255,255,255,0.08)'}`,
              boxShadow: filter === 'nitro' ? '0 0 20px rgba(168, 85, 247, 0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ fontSize: '11px', color: '#a855f7', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>✨ Có Nitro</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#a855f7', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>{nitroList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('dead')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '14px', 
              cursor: 'pointer',
              background: filter === 'dead' ? 'rgba(244, 63, 94, 0.15)' : 'rgba(10, 16, 28, 0.65)',
              border: `1px solid ${filter === 'dead' ? '#f43f5e' : 'rgba(255,255,255,0.08)'}`,
              boxShadow: filter === 'dead' ? '0 0 20px rgba(244, 63, 94, 0.2)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            <div style={{ fontSize: '11px', color: '#f43f5e', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>🔴 Dead / Locked</div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#f43f5e', marginTop: '4px', fontFamily: 'var(--font-mono)' }}>{deadList.length}</div>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(5, 8, 16, 0.5)', color: '#94a3b8' }}>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Tài khoản</th>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Trạng thái</th>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Nitro</th>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Bảo mật / SĐT</th>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Ngày tạo</th>
                <th style={{ padding: '14px 18px', fontWeight: 700, letterSpacing: '0.04em' }}>Token</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s ease' }}>
                  {/* Account */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img 
                        src={r.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                        alt="Avatar" 
                        style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#111', border: '1px solid rgba(255,255,255,0.1)' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#f8fafc' }}>{r.username || 'N/A'}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', fontFamily: 'var(--font-mono)' }}>{r.id || '---'}</div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '14px 18px' }}>
                    {r.valid ? (
                      <span style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '5px', 
                        color: '#10b981', 
                        fontWeight: 700, 
                        fontSize: '11.5px',
                        padding: '3px 10px',
                        borderRadius: '6px',
                        background: 'rgba(16, 185, 129, 0.12)',
                        border: '1px solid rgba(16, 185, 129, 0.3)'
                      }}>
                        <CheckCircle2 size={13} /> LIVE
                      </span>
                    ) : (
                      <span style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '5px', 
                        color: '#f43f5e', 
                        fontWeight: 700, 
                        fontSize: '11.5px',
                        padding: '3px 10px',
                        borderRadius: '6px',
                        background: 'rgba(244, 63, 94, 0.12)',
                        border: '1px solid rgba(244, 63, 94, 0.3)'
                      }}>
                        <XCircle size={13} /> {r.status === 'locked' ? 'PHONE LOCK' : 'DEAD'}
                      </span>
                    )}
                  </td>

                  {/* Nitro */}
                  <td style={{ padding: '14px 18px' }}>
                    {r.hasNitro ? (
                      <span style={{
                        padding: '3px 9px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                        background: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.35)', color: '#d8b4fe'
                      }}>
                        {r.nitro}
                      </span>
                    ) : (
                      <span style={{ color: '#64748b', fontSize: '12px' }}>Không có</span>
                    )}
                  </td>

                  {/* Security / Phone */}
                  <td style={{ padding: '14px 18px' }}>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>SĐT: {r.phone || 'Chưa liên kết'}</div>
                    <div style={{ fontSize: '11px', color: r.mfaEnabled ? '#10b981' : '#64748b', marginTop: '2px' }}>
                      2FA: {r.mfaEnabled ? 'Đã bật' : 'Chưa bật'}
                    </div>
                  </td>

                  {/* Created At */}
                  <td style={{ padding: '14px 18px', color: '#94a3b8', fontSize: '12px', fontFamily: 'var(--font-mono)' }}>
                    {r.createdAt || '---'}
                  </td>

                  {/* Token Preview & Copy */}
                  <td style={{ padding: '14px 18px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(r.token);
                        toast('Đã sao chép token vào bộ nhớ tạm!', 'success');
                      }}
                      className="btn-neya btn-neya-ghost"
                      style={{ padding: '5px 10px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}
                      title="Click để copy full token"
                    >
                      {r.token.slice(0, 10)}…{r.token.slice(-4)}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
