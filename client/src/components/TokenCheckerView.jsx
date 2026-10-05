import React, { useState } from 'react';
import { useModal } from '../context/ModalContext';
import { 
  Info, 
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
  Layers, 
  CreditCard, 
  Server, 
  Award, 
  User, 
  ExternalLink,
  ChevronRight,
  Eye,
  Key
} from 'lucide-react';

export default function TokenCheckerView({ sessions = [] }) {
  const { toast } = useModal();
  const [tokenInput, setTokenInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'live', 'nitro', 'billing', 'dead'
  const [selectedToken, setSelectedToken] = useState(null);

  const handleScanExisting = () => {
    const existingTokens = sessions.map(s => s.token).filter(Boolean);
    if (existingTokens.length === 0) {
      toast('Chưa có token nào trong kho để quét thông tin!', 'warning');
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
        toast(`Đã trích xuất thông tin: ${liveCnt}/${data.results?.length || 0} token còn sống!`, 'success');
        if (data.results?.length > 0) {
          const firstLive = data.results.find(r => r.valid);
          if (firstLive) setSelectedToken(firstLive);
        }
      } else {
        toast(data.error || 'Trích xuất thất bại', 'error');
      }
    } catch (err) {
      toast('Lỗi kết nối: ' + err.message, 'error');
    } finally {
      setChecking(false);
    }
  };

  const handleCopyTokens = (type) => {
    let list = [];
    if (type === 'all') list = results.map(r => r.token);
    else if (type === 'live') list = results.filter(r => r.valid).map(r => r.token);
    else if (type === 'nitro') list = results.filter(r => r.hasNitro).map(r => r.token);
    else if (type === 'billing') list = results.filter(r => r.hasBilling).map(r => r.token);
    else if (type === 'dead') list = results.filter(r => !r.valid).map(r => r.token);

    if (list.length === 0) {
      toast('Không có token nào thuộc danh mục này!', 'warning');
      return;
    }
    navigator.clipboard.writeText(list.join('\n'));
    toast(`Đã sao chép ${list.length} token vào bộ nhớ tạm!`, 'success');
  };

  const liveList = results.filter(r => r.valid);
  const nitroList = results.filter(r => r.hasNitro);
  const billingList = results.filter(r => r.hasBilling);
  const deadList = results.filter(r => !r.valid);

  const filteredResults = results.filter(r => {
    if (filter === 'live') return r.valid;
    if (filter === 'nitro') return r.hasNitro;
    if (filter === 'billing') return r.hasBilling;
    if (filter === 'dead') return !r.valid;
    return true;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px 26px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              DISCORD ACCOUNT TELEMETRY &amp; INTELLIGENCE
            </span>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 850, color: '#f8fafc', margin: 0 }}>
            Token Informater Pro (Trích Xuất Hồ Sơ &amp; Kiểm Tra Chuyên Sâu)
          </h2>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px', maxWidth: '780px', lineHeight: 1.6 }}>
            Tra cứu toàn bộ thông số chi tiết tài khoản: Huy hiệu (Badges), Nitro, Phương thức thanh toán (Billing), Số lượng máy chủ (Guilds), SĐT/Email và Ngày lập tài khoản.
          </p>
        </div>

        {results.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => handleCopyTokens('live')}
              className="btn-glow-primary"
              style={{ padding: '9px 18px', fontSize: '12.5px', fontWeight: 700 }}
            >
              <Copy size={13} /> Copy {liveList.length} Live
            </button>
            <button
              type="button"
              onClick={() => handleCopyTokens('billing')}
              className="btn-neya-ghost"
              style={{ padding: '9px 16px', fontSize: '12.5px' }}
            >
              Copy ({billingList.length}) Có Thẻ/Billing
            </button>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div className="glass-panel" style={{ padding: '22px 24px', borderRadius: '18px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
          <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8' }}>
            Danh sách Token cần trích xuất dữ liệu (Mỗi dòng 1 token):
          </label>
          <span style={{ fontSize: '11px', color: '#64748b' }}>Hỗ trợ tối đa 50 token/lần</span>
        </div>
        <textarea
          rows={4}
          value={tokenInput}
          onChange={(e) => setTokenInput(e.target.value)}
          placeholder="Dán danh sách token Discord vào đây...&#10;MTU1Mz...&#10;MTU1OD..."
          style={{
            width: '100%',
            background: 'rgba(5, 8, 16, 0.75)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            borderRadius: '12px',
            color: '#f8fafc',
            padding: '14px',
            fontSize: '13px',
            fontFamily: 'var(--font-mono, monospace)',
            outline: 'none',
            resize: 'vertical'
          }}
        />

        <div style={{ display: 'flex', gap: '12px', marginTop: '14px', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleScanInput}
              disabled={checking}
              className="btn-glow-primary"
              style={{ padding: '10px 24px', fontSize: '13px', fontWeight: 750, display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              {checking ? <RefreshCw size={14} className="spinning" /> : <Search size={14} />}
              {checking ? 'Đang trích xuất…' : 'Trích Xuất Thông Tin Token'}
            </button>

            {sessions.length > 0 && (
              <button
                type="button"
                onClick={handleScanExisting}
                disabled={checking}
                className="btn-neya-ghost"
                style={{ padding: '10px 18px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Layers size={14} /> Lấy từ Kho ({sessions.length})
              </button>
            )}
          </div>

          {results.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setResults([]);
                setSelectedToken(null);
                setTokenInput('');
              }}
              className="btn-neya-ghost"
              style={{ padding: '8px 14px', fontSize: '12px', color: '#94a3b8' }}
            >
              Xóa kết quả
            </button>
          )}
        </div>
      </div>

      {/* Filter Matrix Tiles */}
      {results.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '14px'
        }}>
          <div 
            onClick={() => setFilter('all')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '16px', 
              cursor: 'pointer',
              background: filter === 'all' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(11, 14, 20, 0.78)',
              border: `1px solid ${filter === 'all' ? '#38bdf8' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Tổng đã quét</div>
            <div style={{ fontSize: '24px', fontWeight: 850, color: '#f8fafc', marginTop: '4px' }} className="mono">{results.length}</div>
          </div>

          <div 
            onClick={() => setFilter('live')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '16px', 
              cursor: 'pointer',
              background: filter === 'live' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(11, 14, 20, 0.78)',
              border: `1px solid ${filter === 'live' ? '#10b981' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#10b981', textTransform: 'uppercase', fontWeight: 700 }}>🟢 Token Live</div>
            <div style={{ fontSize: '24px', fontWeight: 850, color: '#10b981', marginTop: '4px' }} className="mono">{liveList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('nitro')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '16px', 
              cursor: 'pointer',
              background: filter === 'nitro' ? 'rgba(168, 85, 247, 0.12)' : 'rgba(11, 14, 20, 0.78)',
              border: `1px solid ${filter === 'nitro' ? '#a855f7' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#a855f7', textTransform: 'uppercase', fontWeight: 700 }}>✨ Có Nitro</div>
            <div style={{ fontSize: '24px', fontWeight: 850, color: '#a855f7', marginTop: '4px' }} className="mono">{nitroList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('billing')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '16px', 
              cursor: 'pointer',
              background: filter === 'billing' ? 'rgba(251, 191, 36, 0.12)' : 'rgba(11, 14, 20, 0.78)',
              border: `1px solid ${filter === 'billing' ? '#fbbf24' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#fbbf24', textTransform: 'uppercase', fontWeight: 700 }}>💳 Có Thẻ / Billing</div>
            <div style={{ fontSize: '24px', fontWeight: 850, color: '#fbbf24', marginTop: '4px' }} className="mono">{billingList.length}</div>
          </div>

          <div 
            onClick={() => setFilter('dead')}
            className="glass-panel"
            style={{
              padding: '16px 20px', 
              borderRadius: '16px', 
              cursor: 'pointer',
              background: filter === 'dead' ? 'rgba(244, 63, 94, 0.12)' : 'rgba(11, 14, 20, 0.78)',
              border: `1px solid ${filter === 'dead' ? '#f43f5e' : 'rgba(255,255,255,0.08)'}`
            }}
          >
            <div style={{ fontSize: '11px', color: '#f43f5e', textTransform: 'uppercase', fontWeight: 700 }}>🔴 Dead / Locked</div>
            <div style={{ fontSize: '24px', fontWeight: 850, color: '#f43f5e', marginTop: '4px' }} className="mono">{deadList.length}</div>
          </div>
        </div>
      )}

      {/* Main Dual View: Table on Left + Deep Inspector Card on Right */}
      {results.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: selectedToken ? '1fr 380px' : '1fr',
          gap: '20px',
          alignItems: 'flex-start'
        }}>
          {/* Table of scanned tokens */}
          <div className="glass-panel" style={{ overflowX: 'auto', borderRadius: '18px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', background: 'rgba(5, 8, 16, 0.6)', color: '#94a3b8' }}>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Tài khoản</th>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Trạng thái</th>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Nitro</th>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Servers</th>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Billing</th>
                  <th style={{ padding: '14px 18px', fontWeight: 700 }}>Chi tiết</th>
                </tr>
              </thead>
              <tbody>
                {filteredResults.map((r, i) => (
                  <tr 
                    key={i} 
                    style={{ 
                      borderBottom: '1px solid rgba(255,255,255,0.04)', 
                      background: selectedToken?.token === r.token ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
                      cursor: 'pointer'
                    }}
                    onClick={() => setSelectedToken(r)}
                  >
                    <td style={{ padding: '14px 18px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img 
                          src={r.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                          alt="Avatar" 
                          style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.15)' }} 
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: '#ffffff' }}>{r.username || 'Token Lỗi'}</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }} className="mono">{r.id || 'N/A'}</div>
                        </div>
                      </div>
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {r.valid ? (
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#10b981', fontWeight: 700,
                          fontSize: '11px', padding: '3px 8px', borderRadius: '6px',
                          background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)'
                        }}>
                          <CheckCircle2 size={12} /> LIVE
                        </span>
                      ) : (
                        <span style={{ 
                          display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#f43f5e', fontWeight: 700, 
                          fontSize: '11px', padding: '3px 8px', borderRadius: '6px',
                          background: 'rgba(244, 63, 94, 0.12)', border: '1px solid rgba(244, 63, 94, 0.3)'
                        }}>
                          <XCircle size={12} /> {r.status === 'locked' ? 'PHONE LOCK' : 'DEAD'}
                        </span>
                      )}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {r.hasNitro ? (
                        <span style={{
                          padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                          background: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.35)', color: '#d8b4fe'
                        }}>
                          {r.nitro}
                        </span>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '12px' }}>Không</span>
                      )}
                    </td>

                    <td style={{ padding: '14px 18px', color: '#94a3b8' }}>
                      {r.valid ? `${r.guildCount || 0} Guilds` : '---'}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      {r.hasBilling ? (
                        <span style={{ color: '#fbbf24', fontWeight: 700, fontSize: '11.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <CreditCard size={13} /> {r.paymentSourcesCount} Thẻ
                        </span>
                      ) : (
                        <span style={{ color: '#64748b', fontSize: '12px' }}>Không</span>
                      )}
                    </td>

                    <td style={{ padding: '14px 18px' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedToken(r);
                        }}
                        className="btn-neya-ghost"
                        style={{ padding: '5px 10px', fontSize: '11px' }}
                      >
                        Hồ Sơ <ChevronRight size={12} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Deep Account Inspector Side Card */}
          {selectedToken && (
            <div className="glass-panel" style={{
              padding: '24px',
              borderRadius: '20px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              position: 'relative'
            }}>
              {/* Banner Top */}
              <div style={{
                height: '70px',
                borderRadius: '12px',
                background: selectedToken.banner ? `url(${selectedToken.banner}) center/cover` : selectedToken.bannerColor,
                marginBottom: '-35px'
              }} />

              {/* Avatar + Main Identity */}
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', paddingLeft: '14px', marginBottom: '14px' }}>
                <img 
                  src={selectedToken.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                  alt="Avatar" 
                  style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    border: '3px solid #0a0c10',
                    background: '#0a0c10'
                  }}
                />
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {selectedToken.globalName || selectedToken.username || 'Token Dead'}
                  </h4>
                  <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                    @{selectedToken.username || 'unknown'}
                  </div>
                </div>
              </div>

              {/* Badges List */}
              {selectedToken.badges && selectedToken.badges.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                  {selectedToken.badges.map((b, bIdx) => (
                    <span key={bIdx} style={{
                      fontSize: '10.5px',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '999px',
                      background: 'rgba(56, 189, 248, 0.1)',
                      border: '1px solid rgba(56, 189, 248, 0.25)',
                      color: '#38bdf8'
                    }}>
                      ★ {b}
                    </span>
                  ))}
                </div>
              )}

              {/* About Me / Bio */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                borderRadius: '12px',
                padding: '12px',
                marginBottom: '16px'
              }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>
                  TIỂU SỬ (ABOUT ME)
                </div>
                <div style={{ fontSize: '12.5px', color: '#cbd5e1', whiteSpace: 'pre-line' }}>
                  {selectedToken.bio || 'Chưa thiết lập'}
                </div>
              </div>

              {/* Grid of Profile Specs */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' }}>
                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>SỐ SERVER</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }} className="mono">
                    {selectedToken.guildCount || 0} Guilds
                  </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>BILLING / THẺ</div>
                  <div style={{ fontSize: '14px', fontWeight: 800, color: selectedToken.hasBilling ? '#fbbf24' : '#94a3b8', marginTop: '2px' }} className="mono">
                    {selectedToken.paymentSourcesCount || 0} Phương thức
                  </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>SỐ ĐIỆN THOẠI</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#f8fafc', marginTop: '2px' }}>
                    {selectedToken.phone || 'Chưa liên kết'}
                  </div>
                </div>

                <div style={{ background: 'rgba(255, 255, 255, 0.02)', padding: '10px 12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: '10.5px', color: '#64748b' }}>NGÀY TẠO ACC</div>
                  <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#f8fafc', marginTop: '2px' }}>
                    {selectedToken.createdAt || '---'}
                  </div>
                </div>
              </div>

              {/* Full Token Copy Button */}
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(selectedToken.token);
                  toast('Đã copy chuỗi token vào clipboard!', 'success');
                }}
                className="btn-glow-primary"
                style={{ width: '100%', padding: '10px', fontSize: '12.5px', fontWeight: 700 }}
              >
                <Copy size={13} /> Sao Chép Chuỗi Token Này
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
