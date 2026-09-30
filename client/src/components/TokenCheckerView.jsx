import React, { useState } from 'react';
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
  const [tokenInput, setTokenInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'live', 'nitro', 'dead'
  const [copiedType, setCopiedType] = useState('');

  const handleScanExisting = () => {
    const existingTokens = sessions.map(s => s.token).filter(Boolean);
    if (existingTokens.length === 0) {
      alert('Chưa có token nào trong kho!');
      return;
    }
    setTokenInput(existingTokens.join('\n'));
    runCheck(existingTokens);
  };

  const handleScanInput = () => {
    const tokens = tokenInput.split('\n').map(t => t.trim()).filter(Boolean);
    if (tokens.length === 0) {
      alert('Vui lòng nhập ít nhất 1 token');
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
      } else {
        alert(data.error || 'Kiểm tra thất bại');
      }
    } catch (err) {
      alert('Lỗi kết nối kiểm tra token: ' + err.message);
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
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <ShieldCheck size={26} color="#00f2fe" />
          Token Checker & Phân Loại Tài Khoản
        </h2>
        <p style={{ color: '#848e9f', fontSize: '13px', margin: '4px 0 0' }}>
          Kiểm tra tình trạng sống/chết (Live / Dead / Phone Locked), gói Nitro, 2FA, số điện thoại và ngày tạo tài khoản.
        </p>
      </div>

      {/* Input Box */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px' }}>
        <label style={{ fontSize: '12px', fontWeight: 700, color: '#9ba4b5', display: 'block', marginBottom: '8px' }}>
          Danh sách Token (Mỗi dòng 1 token):
        </label>
        <textarea
          rows={5}
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Dán danh sách token Discord vào đây...&#10;MTU1Mz...&#10;MTU1OD..."
          style={{
            width: '100%',
            background: 'rgba(0,0,0,0.4)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '8px',
            color: '#fff',
            padding: '12px',
            fontSize: '13px',
            fontFamily: 'monospace',
            outline: 'none',
            resize: 'vertical'
          }}
        />

        <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              type="button"
              onClick={handleScanInput}
              disabled={checking}
              className="btn-neya btn-neya-primary"
              style={{ padding: '8px 20px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {checking ? <RefreshCw size={14} className="spin" /> : <Search size={14} />}
              {checking ? 'Đang quét…' : 'Bắt Đầu Quét Token'}
            </button>

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={handleScanExisting}
                disabled={checking}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '8px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Layers size={14} /> Quét Từ Kho ({sessions.length})
              </button>
            )}
          </div>

          {results.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleCopy(liveList, 'live')}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Copy size={12} /> {copiedType === 'live' ? 'Đã copy!' : `Copy Live (${liveList.length})`}
              </button>

              <button
                type="button"
                onClick={() => handleDownload(liveList, 'live_tokens.txt')}
                className="btn-neya btn-neya-ghost"
                style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={12} /> Xuất .txt
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stat Counters */}
      {results.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' }}>
          <div 
            onClick={() => setFilter('all')}
            style={{
              padding: '14px', borderRadius: '8px', cursor: 'pointer',
              background: filter === 'all' ? 'rgba(0, 242, 254, 0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${filter === 'all' ? '#00f2fe' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#848e9f', textTransform: 'uppercase', fontWeight: 700 }}>Tổng đã quét</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#fff', marginTop: '2px' }}>{results.length}</div>
          </div>

          <div 
            onClick={() => setFilter('live')}
            style={{
              padding: '14px', borderRadius: '8px', cursor: 'pointer',
              background: filter === 'live' ? 'rgba(56, 239, 125, 0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${filter === 'live' ? '#38ef7d' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#38ef7d', textTransform: 'uppercase', fontWeight: 700 }}>🟢 Token Live</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#38ef7d', marginTop: '2px' }}>{liveList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('nitro')}
            style={{
              padding: '14px', borderRadius: '8px', cursor: 'pointer',
              background: filter === 'nitro' ? 'rgba(157, 78, 221, 0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${filter === 'nitro' ? '#9d4edd' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#9d4edd', textTransform: 'uppercase', fontWeight: 700 }}>✨ Có Nitro</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#9d4edd', marginTop: '2px' }}>{nitroList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('dead')}
            style={{
              padding: '14px', borderRadius: '8px', cursor: 'pointer',
              background: filter === 'dead' ? 'rgba(255, 75, 43, 0.15)' : 'rgba(255,255,255,0.03)',
              border: `1px solid ${filter === 'dead' ? '#ff4b2b' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#ff4b2b', textTransform: 'uppercase', fontWeight: 700 }}>🔴 Dead / Locked</div>
            <div style={{ fontSize: '20px', fontWeight: 800, color: '#ff4b2b', marginTop: '2px' }}>{deadList.length}</div>
          </div>
        </div>
      )}

      {/* Results Table */}
      {results.length > 0 && (
        <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '10px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(0,0,0,0.3)', color: '#848e9f' }}>
                <th style={{ padding: '12px 16px' }}>Tài khoản</th>
                <th style={{ padding: '12px 16px' }}>Trạng thái</th>
                <th style={{ padding: '12px 16px' }}>Nitro</th>
                <th style={{ padding: '12px 16px' }}>Bảo mật / SĐT</th>
                <th style={{ padding: '12px 16px' }}>Ngày tạo</th>
                <th style={{ padding: '12px 16px' }}>Token</th>
              </tr>
            </thead>
            <tbody>
              {filteredResults.map((r, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.1s ease' }}>
                  {/* Account */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img 
                        src={r.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                        alt="Avatar" 
                        style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#111' }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: '#f3f5fa' }}>{r.username || 'N/A'}</div>
                        <div style={{ fontSize: '11px', color: '#616a7d' }}>{r.id || '---'}</div>
                      </div>
                    </div>
                  </td>

                  {/* Status */}
                  <td style={{ padding: '12px 16px' }}>
                    {r.valid ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#38ef7d', fontWeight: 700, fontSize: '12px' }}>
                        <CheckCircle2 size={14} /> LIVE
                      </span>
                    ) : (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#ff4b2b', fontWeight: 700, fontSize: '12px' }}>
                        <XCircle size={14} /> {r.status === 'locked' ? 'PHONE LOCK' : 'DEAD'}
                      </span>
                    )}
                  </td>

                  {/* Nitro */}
                  <td style={{ padding: '12px 16px' }}>
                    {r.hasNitro ? (
                      <span style={{
                        padding: '3px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 700,
                        background: 'rgba(157, 78, 221, 0.2)', border: '1px solid #9d4edd', color: '#c77dff'
                      }}>
                        {r.nitro}
                      </span>
                    ) : (
                      <span style={{ color: '#616a7d', fontSize: '12px' }}>Không có</span>
                    )}
                  </td>

                  {/* Security / Phone */}
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ fontSize: '11px', color: '#9ba4b5' }}>SĐT: {r.phone || 'Chưa liên kết'}</div>
                    <div style={{ fontSize: '10px', color: r.mfaEnabled ? '#38ef7d' : '#848e9f' }}>
                      2FA: {r.mfaEnabled ? 'Đã bật' : 'Chưa bật'}
                    </div>
                  </td>

                  {/* Created At */}
                  <td style={{ padding: '12px 16px', color: '#848e9f', fontSize: '12px' }}>
                    {r.createdAt || '---'}
                  </td>

                  {/* Token Preview & Copy */}
                  <td style={{ padding: '12px 16px' }}>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(r.token);
                        alert('Đã copy token!');
                      }}
                      className="btn-neya btn-neya-ghost"
                      style={{ padding: '4px 8px', fontSize: '11px', fontFamily: 'monospace' }}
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
