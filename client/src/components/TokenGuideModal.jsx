import React, { useState } from 'react';
import { HelpCircle, X, ExternalLink, ShieldCheck, AlertTriangle, Terminal, Key, Check } from 'lucide-react';

export default function TokenGuideModal({ isOpen, onClose }) {
  const [copiedScript, setCopiedScript] = useState(false);
  const [activeTab, setActiveTab] = useState('browser'); // 'browser' | 'script' | 'bot'

  if (!isOpen) return null;

  const consoleSnippet = `(webpackChunkdiscord_app.push([[''],{},e=>{m=[];for(let c in e.c)m.push(e.c[c])}]),m).find(m=>m?.exports?.default?.getToken!==void 0).exports.default.getToken()`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(consoleSnippet);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  return (
    <div 
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div 
        style={{
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: 'rgba(15, 17, 23, 0.96)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '16px',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 40px rgba(56, 189, 248, 0.1)',
          padding: '24px',
          color: '#f8fafc',
          position: 'relative'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span style={{ 
                padding: '3px 8px', 
                borderRadius: '6px', 
                background: 'rgba(56, 189, 248, 0.15)', 
                color: '#38bdf8', 
                fontSize: '11px', 
                fontWeight: 700 
              }}>
                HƯỚNG DẪN CHI TIẾT
              </span>
              <span style={{ fontSize: '12px', color: '#64748b' }}>An Toàn &amp; Nhanh Chóng</span>
            </div>
            <h3 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#ffffff' }}>
              Cách Lấy User Token &amp; Bot Token Discord
            </h3>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '8px',
              padding: '6px',
              color: '#94a3b8',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selection */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', borderBottom: '1px solid rgba(255, 255, 255, 0.08)', paddingBottom: '12px' }}>
          <button
            type="button"
            onClick={() => setActiveTab('browser')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              border: activeTab === 'browser' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
              background: activeTab === 'browser' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'browser' ? '#38bdf8' : '#94a3b8'
            }}
          >
            🌐 Cách 1: Network F12 (Khuyên Dùng)
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('script')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              border: activeTab === 'script' ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid transparent',
              background: activeTab === 'script' ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'script' ? '#38bdf8' : '#94a3b8'
            }}
          >
            💻 Cách 2: Console Script 1-Click
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bot')}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              border: activeTab === 'bot' ? '1px solid rgba(168, 85, 247, 0.4)' : '1px solid transparent',
              background: activeTab === 'bot' ? 'rgba(168, 85, 247, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'bot' ? '#c084fc' : '#94a3b8'
            }}
          >
            🤖 Cách 3: Bot Token
          </button>
        </div>

        {/* Tab 1: Browser Network */}
        {activeTab === 'browser' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#e2e8f0', marginBottom: '6px' }}>
                Bước 1: Mở Discord trên Trình duyệt web (Chrome / Cốc Cốc / Edge / Brave)
              </div>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                Đăng nhập tài khoản Discord tại <a href="https://discord.com/app" target="_blank" rel="noreferrer" style={{ color: '#38bdf8' }}>discord.com/app</a>.
              </p>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#e2e8f0', marginBottom: '6px' }}>
                Bước 2: Mở công cụ Developer Tools
              </div>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                Bấm phím <strong>F12</strong> hoặc tổ hợp phím <strong>Ctrl + Shift + I</strong> (trên Mac: <strong>Cmd + Option + I</strong>).
              </p>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#e2e8f0', marginBottom: '6px' }}>
                Bước 3: Chuyển sang tab "Network" &amp; Lọc API
              </div>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                Chọn tab <strong>Network</strong> &rarr; ô Filter nhập: <code style={{ color: '#38bdf8', background: 'rgba(56, 189, 248, 0.1)', padding: '2px 6px', borderRadius: '4px' }}>/api</code>.
                Sau đó gửi 1 tin nhắn bất kỳ hoặc click vào 1 kênh chat.
              </p>
            </div>

            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#e2e8f0', marginBottom: '6px' }}>
                Bước 4: Sao chép Authorization Header
              </div>
              <p style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>
                Click vào request bất kỳ (ví dụ <code>messages</code>, <code>science</code>) &rarr; chọn tab <strong>Headers</strong> &rarr; cuộn xuống mục <strong>Request Headers</strong> tìm dòng <strong>authorization</strong>.
                Chuỗi giá trị đó chính là User Token của bạn!
              </p>
            </div>
          </div>
        )}

        {/* Tab 2: Console Script */}
        {activeTab === 'script' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(245, 158, 11, 0.08)', border: '1px solid rgba(245, 158, 11, 0.25)', color: '#fbbf24', fontSize: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, marginBottom: '4px' }}>
                <AlertTriangle size={14} /> Chú ý an toàn bảo mật
              </div>
              Chỉ paste script này trên chính trang tab Discord của bạn. Không bao giờ gửi mã Token cho người lạ!
            </div>

            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 700, color: '#e2e8f0' }}>
                  Đoạn mã lấy Token 1 click:
                </span>
                <button
                  type="button"
                  onClick={handleCopyScript}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '6px',
                    background: copiedScript ? 'rgba(16, 185, 129, 0.2)' : 'rgba(56, 189, 248, 0.15)',
                    border: '1px solid ' + (copiedScript ? 'rgba(16, 185, 129, 0.4)' : 'rgba(56, 189, 248, 0.3)'),
                    color: copiedScript ? '#34d399' : '#38bdf8',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  {copiedScript ? <><Check size={12} /> Đã Copy</> : <>Copy Code</>}
                </button>
              </div>

              <pre style={{
                margin: 0,
                padding: '12px',
                borderRadius: '8px',
                background: '#090a0f',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: '#38bdf8',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}>
                {consoleSnippet}
              </pre>

              <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '10px', marginBottom: 0 }}>
                Tại tab Discord (F12 &rarr; Console), nếu trình duyệt cảnh báo chặn paste, gõ: <code style={{ color: '#fff' }}>allow pasting</code> rồi bấm Enter, sau đó dán đoạn code trên vào và Enter.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Discord Bot */}
        {activeTab === 'bot' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ padding: '12px 14px', borderRadius: '10px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
              <div style={{ fontWeight: 700, fontSize: '13.5px', color: '#e2e8f0', marginBottom: '6px' }}>
                Lấy Token từ Discord Developer Portal
              </div>
              <ol style={{ fontSize: '12.5px', color: '#94a3b8', margin: 0, paddingLeft: '20px', lineHeight: 1.6 }}>
                <li>Truy cập <a href="https://discord.com/developers/applications" target="_blank" rel="noreferrer" style={{ color: '#c084fc' }}>discord.com/developers/applications</a>.</li>
                <li>Chọn Bot của bạn &rarr; tab <strong>Bot</strong> ở cột bên trái.</li>
                <li>Nhấn nút <strong>Reset Token</strong> để tạo chuỗi Bot Token mới.</li>
                <li>Khi nạp vào hệ thống, bạn có thể nhập dạng <code>Bot &lt;token&gt;</code> hoặc chọn phân loại <strong>Bot Token</strong> trong bảng nạp.</li>
              </ol>
            </div>
          </div>
        )}

        {/* Footer info */}
        <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: '#64748b' }}>
            <ShieldCheck size={14} color="#10b981" />
            Hệ thống cam kết bảo mật 100%, mã hóa bộ nhớ RAM và không bao giờ rò rỉ token.
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn-neya btn-pill"
            style={{ padding: '6px 16px', fontSize: '12px' }}
          >
            Đã Hiểu
          </button>
        </div>
      </div>
    </div>
  );
}
