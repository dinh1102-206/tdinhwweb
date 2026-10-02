import React, { useState } from 'react';
import { 
  Server, 
  Download, 
  Copy, 
  Check, 
  AlertTriangle, 
  Layers, 
  Folder, 
  Hash, 
  Volume2, 
  Shield, 
  Users, 
  Code,
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function ServerScraperView() {
  const [token, setToken] = useState('');
  const [guildId, setGuildId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('tree'); // 'tree' | 'raw' | 'roles'

  const handleScrape = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      setError('Vui lòng nhập Token Discord của tài khoản!');
      return;
    }
    if (!guildId.trim()) {
      setError('Vui lòng nhập Guild ID (ID của máy chủ)!');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch('/api/tools/scrape-server', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: token.trim(), guildId: guildId.trim() })
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Quét dữ liệu server thất bại.');
      }

      setResult(data.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!result) return;
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    if (!result) return;
    const cleanName = (result.guild?.name || 'server').replace(/[^a-zA-Z0-9_-]/g, '_');
    const filename = `guild_${result.guild?.id || guildId}_${cleanName}.json`;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getChannelIcon = (type) => {
    switch (type) {
      case 2:
      case 13:
        return <Volume2 size={13} color="#10b981" />;
      case 4:
        return <Folder size={13} color="#f59e0b" />;
      default:
        return <Hash size={13} color="#94a3b8" />;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Top Header Card */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        borderRadius: '18px',
        marginBottom: '24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'rgba(99, 102, 241, 0.15)',
              border: '1px solid rgba(99, 102, 241, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#818cf8'
            }}>
              <Server size={18} />
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Discord Server Scraper & Template Exporter
            </h2>
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
            Trích xuất toàn bộ cấu trúc Server (Roles theo thứ bậc, Thư mục Danh mục & Kênh con) thành file JSON chuẩn.
          </p>
        </div>

        <div style={{
          fontSize: '11px',
          padding: '4px 10px',
          borderRadius: '9999px',
          background: 'rgba(56, 189, 248, 0.1)',
          color: '#38bdf8',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          fontFamily: 'var(--font-mono)'
        }}>
          TOKEN USER · GUILD BACKUP ENGINE
        </div>
      </div>

      {/* Input Form Card */}
      <div className="glass-panel" style={{
        padding: '24px',
        borderRadius: '18px',
        marginBottom: '24px'
      }}>
        <form onSubmit={handleScrape}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px', marginBottom: '18px' }}>
            {/* Token Input */}
            <div>
              <label className="neya-label">
                Token Discord <span style={{ color: '#ef4444' }}>* (Tài khoản phải ở trong server)</span>
              </label>
              <input
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Nhập Token Discord (User hoặc Bot)..."
                className="neya-input"
                style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
              />
            </div>

            {/* Guild ID Input */}
            <div>
              <label className="neya-label">
                Guild ID Server <span style={{ color: '#ef4444' }}>* (ID máy chủ cần scrape)</span>
              </label>
              <input
                type="text"
                value={guildId}
                onChange={(e) => setGuildId(e.target.value)}
                placeholder="Ví dụ: 1531113946663354539"
                className="neya-input"
                style={{ width: '100%', fontFamily: 'var(--font-mono)', fontSize: '13px' }}
              />
            </div>
          </div>

          {error && (
            <div style={{
              padding: '10px 14px',
              borderRadius: '10px',
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px'
            }}>
              <AlertTriangle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
            <button
              type="submit"
              disabled={loading}
              className="btn-neya btn-pill"
              style={{
                padding: '10px 24px',
                fontSize: '13px',
                fontWeight: 700,
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                color: '#ffffff',
                border: 'none',
                boxShadow: '0 4px 16px rgba(99, 102, 241, 0.4)',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.7 : 1,
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              {loading ? (
                <>
                  <span className="spinning" style={{ display: 'inline-block' }}>⏳</span>
                  <span>Đang trích xuất dữ liệu server...</span>
                </>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Bắt đầu Scrape Server</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Results Section */}
      {result && (
        <div className="glass-panel" style={{
          padding: '24px',
          borderRadius: '18px',
          animation: 'fadeInUp 0.3s ease'
        }}>
          {/* Guild Summary Banner */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            paddingBottom: '20px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <img 
                src={result.guild?.icon || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                alt="Server Icon" 
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '14px',
                  border: '2px solid rgba(255, 255, 255, 0.15)',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.5)'
                }}
                onError={(e) => { e.currentTarget.src = "https://cdn.discordapp.com/embed/avatars/0.png"; }}
              />
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  {result.guild?.name || 'Discord Server'}
                </h3>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '12px',
                  color: '#94a3b8',
                  marginTop: '4px'
                }}>
                  <span>ID: <code style={{ color: '#38bdf8' }}>{result.guild?.id}</code></span>
                  <span>·</span>
                  <span>👑 Owner: <code style={{ color: '#e2e8f0' }}>{result.guild?.owner_id}</code></span>
                  <span>·</span>
                  <span>👥 {result.guild?.approximate_member_count || 'N/A'} Thành viên</span>
                </div>
              </div>
            </div>

            {/* Export & Copy Actions */}
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={handleCopyJson}
                className="btn-neya btn-pill btn-glow-ghost"
                style={{
                  padding: '8px 16px',
                  fontSize: '12.5px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                {copied ? <Check size={14} color="#10b981" /> : <Copy size={14} />}
                <span>{copied ? 'Đã sao chép!' : 'Copy JSON'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadJson}
                className="btn-neya btn-pill"
                style={{
                  padding: '8px 18px',
                  fontSize: '12.5px',
                  fontWeight: 700,
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  color: '#ffffff',
                  border: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  boxShadow: '0 4px 14px rgba(16, 185, 129, 0.35)'
                }}
              >
                <Download size={14} />
                <span>Tải JSON (.json)</span>
              </button>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            marginBottom: '20px'
          }}>
            <div style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Tổng Roles</span>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', marginTop: '2px' }}>
                {result.stats?.total_roles || 0}
              </div>
            </div>

            <div style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Danh Mục (Categories)</span>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#f59e0b', marginTop: '2px' }}>
                {result.stats?.total_categories || 0}
              </div>
            </div>

            <div style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <span style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 700 }}>Tổng Kênh (Channels)</span>
              <div style={{ fontSize: '18px', fontWeight: 800, color: '#38bdf8', marginTop: '2px' }}>
                {result.stats?.total_channels || 0}
              </div>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div style={{
            display: 'flex',
            gap: '8px',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            paddingBottom: '10px',
            marginBottom: '16px'
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('tree')}
              className="btn-neya btn-pill"
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                background: activeTab === 'tree' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: activeTab === 'tree' ? '#ffffff' : '#94a3b8',
                border: activeTab === 'tree' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent'
              }}
            >
              Cấu Trúc Thư Mục & Kênh
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('roles')}
              className="btn-neya btn-pill"
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                background: activeTab === 'roles' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: activeTab === 'roles' ? '#ffffff' : '#94a3b8',
                border: activeTab === 'roles' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent'
              }}
            >
              Hệ Thống Roles ({result.roles?.length || 0})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('raw')}
              className="btn-neya btn-pill"
              style={{
                padding: '6px 14px',
                fontSize: '12px',
                background: activeTab === 'raw' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                color: activeTab === 'raw' ? '#ffffff' : '#94a3b8',
                border: activeTab === 'raw' ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent'
              }}
            >
              Mã Nguồn JSON Raw
            </button>
          </div>

          {/* TAB 1: CHANNEL TREE WITH CATEGORIES */}
          {activeTab === 'tree' && (
            <div style={{ maxHeight: '550px', overflowY: 'auto', paddingRight: '8px' }}>
              {/* Uncategorized Channels */}
              {result.channel_tree?.uncategorized?.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', marginBottom: '6px' }}>
                    Kênh không thuộc danh mục
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    {result.channel_tree.uncategorized.map(ch => (
                      <div key={ch.id} style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid rgba(255, 255, 255, 0.04)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '12.5px'
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#e2e8f0' }}>
                          {getChannelIcon(ch.type)} {ch.name}
                        </span>
                        <code style={{ fontSize: '11px', color: '#64748b' }}>{ch.id}</code>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Categories and their channels */}
              {result.channel_tree?.categories?.map(cat => (
                <div key={cat.id} style={{
                  marginBottom: '14px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  padding: '12px'
                }}>
                  {/* Category Header */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    color: '#f59e0b',
                    fontSize: '12px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    marginBottom: '8px',
                    paddingBottom: '6px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
                  }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Folder size={14} color="#f59e0b" />
                      {cat.name} ({cat.channels?.length || 0})
                    </span>
                    <code style={{ fontSize: '10.5px', color: '#71717a' }}>Pos: {cat.position}</code>
                  </div>

                  {/* Channels inside Category */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', paddingLeft: '12px' }}>
                    {cat.channels?.map(ch => (
                      <div key={ch.id} style={{
                        padding: '5px 10px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '12px',
                        background: 'rgba(255, 255, 255, 0.015)'
                      }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#cbd5e1' }}>
                          {getChannelIcon(ch.type)} {ch.name}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          {ch.nsfw && <span style={{ fontSize: '9px', padding: '1px 4px', borderRadius: '4px', background: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}>NSFW</span>}
                          <code style={{ fontSize: '10.5px', color: '#64748b' }}>{ch.id}</code>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 2: ROLES HIERARCHY */}
          {activeTab === 'roles' && (
            <div style={{ maxHeight: '550px', overflowY: 'auto', paddingRight: '8px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {result.roles?.map(r => (
                  <div key={r.id} style={{
                    padding: '8px 14px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: r.color ? r.hex_color : '#94a3b8',
                        display: 'inline-block'
                      }} />
                      <span style={{
                        fontSize: '13px',
                        fontWeight: 700,
                        color: r.color ? r.hex_color : '#f8fafc'
                      }}>
                        {r.name}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11px', color: '#64748b' }}>
                      <span>Vị trí: <strong style={{ color: '#e2e8f0' }}>{r.position}</strong></span>
                      <span>·</span>
                      <code>ID: {r.id}</code>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: RAW JSON */}
          {activeTab === 'raw' && (
            <div style={{
              background: '#07090e',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '12px',
              padding: '16px',
              maxHeight: '550px',
              overflowY: 'auto'
            }}>
              <pre style={{
                margin: 0,
                fontSize: '12px',
                color: '#38bdf8',
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.5,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}>
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
