import React, { useState, useEffect } from 'react';
import { 
  Target, 
  ShieldCheck, 
  Play, 
  Square, 
  RefreshCw, 
  Terminal, 
  Bell, 
  Key, 
  Lock, 
  Globe, 
  CheckCircle2, 
  AlertTriangle, 
  Flame, 
  Sparkles,
  ExternalLink
} from 'lucide-react';

export default function UsernameSniperView() {
  const [usernamesText, setUsernamesText] = useState('tdinh\nrare\nanime');
  const [proxiesText, setProxiesText] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [intervalMs, setIntervalMs] = useState(1500);

  const [sniperStatus, setSniperStatus] = useState({
    status: 'idle',
    targetUsernames: [],
    totalProxies: 0,
    liveProxiesCount: 0,
    attempts: 0,
    hasToken: false,
    hasPassword: false,
    webhookConfigured: false,
    logs: [],
    lastResult: null
  });

  const [testingProxies, setTestingProxies] = useState(false);
  const [proxyTestResult, setProxyTestResult] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/sniper');
      if (res.ok) {
        const data = await res.json();
        if (data.ok && data.data) {
          setSniperStatus(data.data);
        }
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchStatus();
    const timer = setInterval(fetchStatus, 2000);
    return () => clearInterval(timer);
  }, []);

  // Kiểm tra danh sách Proxy trước
  const handleTestProxies = async () => {
    const list = proxiesText.split('\n').map(s => s.trim()).filter(Boolean);
    if (list.length === 0) {
      alert('Vui lòng paste ít nhất 1 dòng Proxy vào ô nhập!');
      return;
    }

    setTestingProxies(true);
    setProxyTestResult(null);
    setFeedbackMsg('Đang kiểm tra kết nối qua danh sách Proxy (Tuyệt đối không dùng IP Host)...');

    try {
      const res = await fetch('/api/sniper/test-proxies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ proxies: list })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Lỗi kiểm tra proxy');
      
      setProxyTestResult(data);
      setFeedbackMsg(`Hoàn tất: ${data.liveCount}/${data.total} Proxy LIVE hoạt động tốt!`);
      setTimeout(() => setFeedbackMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Lỗi kiểm tra proxy: ' + err.message);
    } finally {
      setTestingProxies(false);
    }
  };

  // Khởi chạy Sniper
  const handleStartSniper = async () => {
    const rawUsernames = usernamesText.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    if (rawUsernames.length === 0) {
      alert('Vui lòng nhập ít nhất 1 username mục tiêu!');
      return;
    }

    const rawProxies = proxiesText.split('\n').map(s => s.trim()).filter(Boolean);
    if (rawProxies.length === 0) {
      alert('BẮT BUỘC: Bạn phải nhập danh sách Proxy! Hệ thống tuyệt đối không dùng IP của Web/Host để check Discord.');
      return;
    }

    setActionLoading(true);
    setErrorMsg('');
    setFeedbackMsg('Đang xác thực Proxy Live và khởi chạy Sniper...');

    try {
      const res = await fetch('/api/sniper/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUsernames: rawUsernames,
          proxies: rawProxies,
          token,
          password,
          webhookUrl,
          intervalMs: Number(intervalMs) || 1500
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Khởi chạy thất bại');

      setFeedbackMsg('🚀 Đã khởi chạy Discord Username Sniper thành công!');
      await fetchStatus();
      setTimeout(() => setFeedbackMsg(''), 4000);
    } catch (err) {
      setErrorMsg('Lỗi: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Dừng Sniper
  const handleStopSniper = async () => {
    setActionLoading(true);
    try {
      await fetch('/api/sniper/stop', { method: 'POST' });
      setFeedbackMsg('🛑 Đã gửi lệnh dừng tiến trình Sniper.');
      await fetchStatus();
      setTimeout(() => setFeedbackMsg(''), 3000);
    } catch (err) {
      setErrorMsg('Lỗi dừng: ' + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Banner */}
      <div className="glass-panel" style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f43f5e', boxShadow: '0 0 12px #f43f5e' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#f43f5e', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Discord Username Hunter &amp; Auto-Claimer
            </span>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc' }}>
            Discord Username Sniper (Chỉ Chạy Qua Proxy)
          </h2>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '4px', maxWidth: '720px', lineHeight: 1.6 }}>
            Tự động theo dõi các username Discord hiếm / giá trị cao qua endpoint chính thức <code className="mono" style={{ color: '#38bdf8' }}>username-attempt-unauthed</code>. Khi phát hiện username khả dụng (<span style={{ color: '#10b981' }}>taken: false</span>), hệ thống sẽ lập tức bắn thông báo Webhook và tự động đổi tên tài khoản.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
          {sniperStatus.status === 'running' ? (
            <button
              type="button"
              onClick={handleStopSniper}
              disabled={actionLoading}
              className="btn-neya btn-pill btn-neya-danger"
              style={{ padding: '10px 22px', fontSize: '13px', fontWeight: 600 }}
            >
              <Square size={14} /> Dừng Sniper
            </button>
          ) : (
            <button
              type="button"
              onClick={handleStartSniper}
              disabled={actionLoading}
              className="btn-neya btn-pill btn-glow-primary"
              style={{ 
                padding: '10px 24px', 
                fontSize: '13px', 
                fontWeight: 600,
                background: 'linear-gradient(135deg, #f43f5e 0%, #a855f7 100%)',
                boxShadow: '0 0 20px rgba(244, 63, 94, 0.4)'
              }}
            >
              <Play size={14} fill="currentColor" /> Khởi Chạy Sniper
            </button>
          )}
        </div>
      </div>

      {/* Stats Counters */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '14px'
      }}>
        {/* Stat 1: Trạng thái */}
        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ 
            background: sniperStatus.status === 'running' ? 'rgba(34, 197, 94, 0.15)' : 'rgba(255, 255, 255, 0.05)',
            border: sniperStatus.status === 'running' ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <Target size={20} color={sniperStatus.status === 'running' ? '#22c55e' : '#94a3b8'} />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Trạng Thái
            </div>
            <div style={{ 
              fontSize: '20px', 
              fontWeight: 800, 
              color: sniperStatus.status === 'running' ? '#22c55e' : '#f8fafc',
              textTransform: 'uppercase',
              marginTop: '3px'
            }}>
              {sniperStatus.status}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {sniperStatus.status === 'running' ? 'Đang gửi gói tin qua proxy' : 'Chờ khởi chạy'}
            </div>
          </div>
        </div>

        {/* Stat 2: Số lần quét */}
        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(56, 189, 248, 0.12)', border: '1px solid rgba(56, 189, 248, 0.28)' }}>
            <Flame size={20} color="#38bdf8" />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Lượt Kiểm Tra
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#38bdf8', marginTop: '2px' }}>
              {sniperStatus.attempts}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Attempts đã thực hiện
            </div>
          </div>
        </div>

        {/* Stat 3: Proxy Live */}
        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.28)' }}>
            <Globe size={20} color="#10b981" />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Proxy Live
            </div>
            <div style={{ fontSize: '24px', fontWeight: 800, color: '#10b981', marginTop: '2px' }}>
              {sniperStatus.liveProxiesCount}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Proxy hoạt động đã lọc
            </div>
          </div>
        </div>

        {/* Stat 4: Tự động đổi */}
        <div className="stat-card-glow">
          <div className="stat-icon-wrapper" style={{ background: 'rgba(168, 85, 247, 0.12)', border: '1px solid rgba(168, 85, 247, 0.28)' }}>
            <Key size={20} color="#c084fc" />
          </div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Tự Động Đổi (Claim)
            </div>
            <div style={{ fontSize: '18px', fontWeight: 800, color: sniperStatus.hasToken && sniperStatus.hasPassword ? '#22c55e' : '#f59e0b', marginTop: '3px' }}>
              {sniperStatus.hasToken && sniperStatus.hasPassword ? 'SẴN SÀNG' : 'CHƯA ĐIỀN PASS'}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              {sniperStatus.hasToken && sniperStatus.hasPassword ? 'Sẽ claim lập tức' : 'Chỉ bắn Webhook'}
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {feedbackMsg && (
        <div style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.3)', color: '#38bdf8', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={15} /> {feedbackMsg}
        </div>
      )}
      {errorMsg && (
        <div style={{ padding: '10px 16px', borderRadius: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#f87171', fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <AlertTriangle size={15} /> {errorMsg}
        </div>
      )}

      {/* Main Configuration Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        {/* Left Card: Target Usernames & Proxies */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Globe size={18} color="#38bdf8" />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>
              1. Mục Tiêu &amp; Danh Sách Proxy (Bắt Buộc)
            </h3>
          </div>

          {/* Usernames */}
          <div style={{ marginBottom: '18px' }}>
            <label className="neya-label">Username Discord cần Snipe (Mỗi dòng 1 tên):</label>
            <textarea
              className="neya-textarea mono"
              rows={4}
              placeholder={"tdinh\nrare\nninja\nsniper\nanime"}
              value={usernamesText}
              onChange={e => setUsernamesText(e.target.value)}
              style={{ fontSize: '12px', lineHeight: 1.5 }}
            />
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
              Username từ 2 đến 32 ký tự, không dấu cách, tự động loại bỏ ký tự @.
            </div>
          </div>

          {/* Proxies */}
          <div style={{ marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <label className="neya-label" style={{ margin: 0 }}>
                Danh sách Proxy (HTTP / HTTPS / SOCKS5):
              </label>
              <button
                type="button"
                onClick={handleTestProxies}
                disabled={testingProxies}
                className="btn-neya btn-pill btn-glow-ghost"
                style={{ padding: '4px 12px', fontSize: '11px', color: '#38bdf8' }}
              >
                {testingProxies ? <RefreshCw size={11} className="spinning" /> : <ShieldCheck size={11} />}
                {testingProxies ? 'Đang quét...' : 'Kiểm tra Live Proxy trước'}
              </button>
            </div>

            <textarea
              className="neya-textarea mono"
              rows={5}
              placeholder={"http://123.45.67.89:8080\nhttp://username:password@proxy.example.com:3128\n103.152.112.12:80"}
              value={proxiesText}
              onChange={e => setProxiesText(e.target.value)}
              style={{ fontSize: '11.5px', lineHeight: 1.5 }}
            />

            {/* Strict Notice */}
            <div style={{
              marginTop: '8px',
              padding: '8px 12px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.25)',
              fontSize: '11px',
              color: '#f87171',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}>
              <ShieldCheck size={14} color="#f87171" style={{ flexShrink: 0 }} />
              <span>
                <strong>Bảo vệ an toàn tuyệt đối:</strong> Hệ thống chỉ gửi request qua Proxy Live được người dùng cung cấp. Tuyệt đối không kiểm tra bằng IP của Web hay Host.
              </span>
            </div>

            {proxyTestResult && (
              <div style={{
                marginTop: '8px',
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(34, 197, 94, 0.08)',
                border: '1px solid rgba(34, 197, 94, 0.25)',
                fontSize: '11.5px',
                color: '#22c55e',
                fontWeight: 600
              }}>
                ✅ Đã tìm thấy {proxyTestResult.liveCount} Proxy Live trên tổng số {proxyTestResult.total} proxy!
              </div>
            )}
          </div>
        </div>

        {/* Right Card: Account Token, Password, Webhook & Speed */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <Key size={18} color="#a855f7" />
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc' }}>
              2. Tài Khoản Nhận Username &amp; Webhook Alert
            </h3>
          </div>

          {/* Token */}
          <div style={{ marginBottom: '14px' }}>
            <label className="neya-label">Discord Token (Tài khoản nhận username):</label>
            <input
              type="text"
              className="neya-input mono"
              placeholder="OTk1Mzk2MTIwNTI4NDQ5NTM2.G..."
              value={token}
              onChange={e => setToken(e.target.value)}
              style={{ fontSize: '12px' }}
            />
          </div>

          {/* Password */}
          <div style={{ marginBottom: '14px' }}>
            <label className="neya-label">
              Mật Khẩu Tài Khoản Discord (Bắt buộc để Discord cho phép đổi tên):
            </label>
            <input
              type="password"
              className="neya-input"
              placeholder="Nhập mật khẩu Discord của token trên..."
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
              Discord API yêu cầu nhập đúng mật khẩu hiện tại khi thay đổi Unique Username.
            </div>
          </div>

          {/* Webhook */}
          <div style={{ marginBottom: '14px' }}>
            <label className="neya-label">Discord Webhook URL (Nhận thông báo tức thì):</label>
            <input
              type="text"
              className="neya-input mono"
              placeholder="https://discord.com/api/webhooks/..."
              value={webhookUrl}
              onChange={e => setWebhookUrl(e.target.value)}
              style={{ fontSize: '12px' }}
            />
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '3px' }}>
              Bắn thông báo nhúng (Embed) khi phát hiện username trống hoặc khi đổi tên thành công.
            </div>
          </div>

          {/* Interval */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
              <label className="neya-label" style={{ margin: 0 }}>Khoảng cách mỗi lần quét:</label>
              <span className="mono" style={{ fontSize: '12px', color: '#38bdf8', fontWeight: 700 }}>
                {intervalMs} ms ({((intervalMs)/1000).toFixed(1)}s)
              </span>
            </div>
            <input
              type="range"
              min={800}
              max={5000}
              step={100}
              value={intervalMs}
              onChange={e => setIntervalMs(Number(e.target.value))}
              style={{ width: '100%', accentColor: '#38bdf8', cursor: 'pointer' }}
            />
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Khuyên dùng từ 1200ms - 2000ms kết hợp luân phiên Proxy để tránh bị Discord rate limit.
            </div>
          </div>
        </div>
      </div>

      {/* Live Console / Logs Box */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Terminal size={16} color="#10b981" />
            <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Live Sniper Terminal &amp; Logs
            </span>
          </div>
          <span className="mono" style={{ fontSize: '11px', color: '#64748b' }}>
            Endpoint: /v9/unique-username/username-attempt-unauthed
          </span>
        </div>

        <div style={{
          background: 'rgba(5, 7, 12, 0.95)',
          border: '1px solid var(--border-subtle)',
          borderRadius: '10px',
          padding: '14px',
          minHeight: '160px',
          maxHeight: '260px',
          overflowY: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '11.5px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px'
        }}>
          {sniperStatus.logs && sniperStatus.logs.length > 0 ? (
            sniperStatus.logs.map((log, idx) => (
              <div 
                key={idx} 
                style={{ 
                  color: log.type === 'success' ? '#22c55e' : log.type === 'error' ? '#f87171' : log.type === 'warn' ? '#fbbf24' : '#94a3b8',
                  display: 'flex',
                  gap: '8px'
                }}
              >
                <span style={{ color: '#475569', flexShrink: 0 }}>[{log.time}]</span>
                <span>{log.text}</span>
              </div>
            ))
          ) : (
            <div style={{ color: '#475569', textAlign: 'center', padding: '30px 0' }}>
              Chưa có dữ liệu log. Nhấn "Khởi Chạy Sniper" để bắt đầu theo dõi.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
