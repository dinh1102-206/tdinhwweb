import React, { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';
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
  ExternalLink,
  Wand2,
  Copy,
  Plus,
  Shuffle,
  Sliders,
  Check,
  Zap,
  Hash,
  ChevronDown,
  ChevronUp,
  Download
} from 'lucide-react';

export default function UsernameSniperView() {
  const { toast } = useModal();
  const [usernamesText, setUsernamesText] = useState('tdinh\nrare\nanime');
  const [proxiesText, setProxiesText] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [intervalMs, setIntervalMs] = useState(1500);

  // Auto Gen States
  const [showGenPanel, setShowGenPanel] = useState(true);
  const [genMode, setGenMode] = useState('semi_3'); // 'semi_3' | 'semi_1c' | '5c' | 'semi_4c' | 'prefix' | '3c' | '4c'
  const [genCount, setGenCount] = useState(4); // default 4 names
  const [genPrefix, setGenPrefix] = useState('td_');
  const [genCharset, setGenCharset] = useState('all'); // 'all' | 'letters' | 'numbers'
  const [genLength, setGenLength] = useState(4);
  const [discordSafe, setDiscordSafe] = useState(true);
  const [generatedList, setGeneratedList] = useState([]);
  const [copiedAll, setCopiedAll] = useState(false);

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

  // Hàm sinh username tự động với thuật toán tối ưu chuẩn Discord
  const handleGenerateUsernames = (customCount = null, customMode = null) => {
    const mode = customMode || genMode;
    const count = customCount !== null ? customCount : (Number(genCount) || 4);
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const digits = '0123456789';
    let charPool = letters + digits;
    if (genCharset === 'letters') charPool = letters;
    else if (genCharset === 'numbers') charPool = digits;

    const getRandomChar = () => charPool[Math.floor(Math.random() * charPool.length)];
    const getRandomSymbol = (isEdge = false) => {
      if (discordSafe && isEdge) return '_';
      return Math.random() > 0.5 ? '_' : '.';
    };

    // Cho phép sinh tối đa 10,000,000 (10 triệu) username
    const targetCount = Math.max(1, Math.min(10000000, Number(count) || 4));
    const results = new Set();
    let tries = 0;
    let duplicateStreak = 0;
    const maxTries = Math.min(targetCount * 4, 30000000);

    while (results.size < targetCount && tries < maxTries && duplicateStreak < 50000) {
      tries++;
      let name = '';

      if (mode === 'semi_3') {
        // 3 chữ/số + 1 dấu _ hoặc . (độ dài 4 ký tự) - VD: j92_, .2jd
        let l = '';
        for (let i = 0; i < 3; i++) l += getRandomChar();
        const pos = Math.floor(Math.random() * 4);
        const isEdge = (pos === 0 || pos === 3);
        const sym = getRandomSymbol(isEdge);
        name = l.slice(0, pos) + sym + l.slice(pos);
      } 
      else if (mode === 'semi_1c') {
        // Nhiều dấu . và _ kèm đúng 1 chữ hoặc số bất kỳ - VD: _._x, _1._, _._._z, ._.9
        const len = Math.max(3, Math.min(6, Number(genLength) || 4));
        const oneChar = getRandomChar();
        const charPos = Math.floor(Math.random() * len);
        const chars = [];
        for (let i = 0; i < len; i++) {
          if (i === charPos) {
            chars.push(oneChar);
          } else {
            const isEdge = (i === 0 || i === len - 1);
            const prev = chars[i - 1];
            if (prev === '.') {
              chars.push('_');
            } else {
              chars.push(getRandomSymbol(isEdge));
            }
          }
        }
        name = chars.join('');
      } 
      else if (mode === '5c') {
        // 5 ký tự ngẫu nhiên
        for (let i = 0; i < 5; i++) name += getRandomChar();
      } 
      else if (mode === 'semi_4c') {
        // 4 chữ/số + 1 dấu _ hoặc . (độ dài 5 ký tự)
        let l = '';
        for (let i = 0; i < 4; i++) l += getRandomChar();
        const pos = Math.floor(Math.random() * 5);
        const isEdge = (pos === 0 || pos === 4);
        const sym = getRandomSymbol(isEdge);
        name = l.slice(0, pos) + sym + l.slice(pos);
      } 
      else if (mode === 'prefix') {
        // Tiền tố tự nhập + hậu tố ngẫu nhiên
        const cleanPrefix = (genPrefix || 'td_').toLowerCase().replace(/[^a-z0-9_.]/g, '');
        const sufLen = Math.max(1, Math.min(6, Number(genLength) || 2));
        let suf = '';
        for (let i = 0; i < sufLen; i++) suf += getRandomChar();
        name = cleanPrefix + suf;
      } 
      else if (mode === '3c') {
        for (let i = 0; i < 3; i++) name += getRandomChar();
      } 
      else if (mode === '4c') {
        for (let i = 0; i < 4; i++) name += getRandomChar();
      }

      if (name && !name.includes('..')) {
        const prevSize = results.size;
        results.add(name);
        if (results.size === prevSize) duplicateStreak++;
        else duplicateStreak = 0;
      }
    }

    const arr = Array.from(results);
    setGeneratedList(arr);
    return arr;
  };

  const handleAppendToSniper = (listToAdd = generatedList) => {
    if (!listToAdd || listToAdd.length === 0) return;
    const existing = usernamesText.split(/[\n,]/).map(s => s.trim()).filter(Boolean);
    const combined = Array.from(new Set([...existing, ...listToAdd]));
    setUsernamesText(combined.join('\n'));
    setFeedbackMsg(`✅ Đã thêm ${listToAdd.length.toLocaleString('vi-VN')} username vào danh sách Sniper!`);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleReplaceSniper = (listToSet = generatedList) => {
    if (!listToSet || listToSet.length === 0) return;
    setUsernamesText(listToSet.join('\n'));
    setFeedbackMsg(`🔄 Đã cập nhật ${listToSet.length.toLocaleString('vi-VN')} username vào danh sách Sniper!`);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleCopyAll = () => {
    if (generatedList.length === 0) return;
    navigator.clipboard.writeText(generatedList.join('\n'));
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const handleDownloadTxt = () => {
    if (!generatedList || generatedList.length === 0) return;
    const blob = new Blob([generatedList.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `discord_usernames_${genMode}_${generatedList.length}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedbackMsg(`💾 Đã xuất file ${generatedList.length.toLocaleString('vi-VN')} username thành công!`);
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  useEffect(() => {
    fetchStatus();
    // Tạo sẵn 4 tên mẫu ban đầu khi mở tab
    handleGenerateUsernames(4, 'semi_3');
    const timer = setInterval(fetchStatus, 2000);
    return () => clearInterval(timer);
  }, []);

  // Kiểm tra danh sách Proxy trước
  const handleTestProxies = async () => {
    const list = proxiesText.split('\n').map(s => s.trim()).filter(Boolean);
    if (list.length === 0) {
      toast('Vui lòng paste ít nhất 1 dòng Proxy vào ô nhập!', 'warning');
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
      toast('Vui lòng nhập ít nhất 1 username mục tiêu!', 'warning');
      return;
    }

    const rawProxies = proxiesText.split('\n').map(s => s.trim()).filter(Boolean);
    if (rawProxies.length === 0) {
      toast('BẮT BUỘC: Bạn phải nhập danh sách Proxy! Hệ thống tuyệt đối không dùng IP của Web/Host để check Discord.', 'warning');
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

      {/* USERNAME AUTO GENERATOR PANEL */}
      <div className="glass-panel" style={{ 
        padding: '20px 22px', 
        borderRadius: '16px',
        background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.07) 0%, rgba(56, 189, 248, 0.04) 100%)',
        border: '1px solid rgba(168, 85, 247, 0.22)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.25)'
      }}>
        {/* Panel Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }} onClick={() => setShowGenPanel(!showGenPanel)}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ 
              width: '32px', 
              height: '32px', 
              borderRadius: '8px', 
              background: 'rgba(168, 85, 247, 0.18)', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              border: '1px solid rgba(168, 85, 247, 0.35)'
            }}>
              <Wand2 size={16} color="#c084fc" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ fontSize: '15.5px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                  ⚡ Trình Tạo Username Tự Động (Auto Generator)
                </h3>
                <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 8px', borderRadius: '999px', background: 'rgba(168, 85, 247, 0.2)', color: '#c084fc', border: '1px solid rgba(168, 85, 247, 0.35)' }}>
                  DISCORD SPECIAL PATTERNS
                </span>
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', margin: '2px 0 0 0' }}>
                Tạo tự động các mẫu username Discord đặc biệt: Semi 3, Semi 1c, 5c, Semi 4c, Prefix gen... Bấm 1 chạm để điền ngay vào danh sách Sniper.
              </p>
            </div>
          </div>
          <button type="button" className="btn-neya btn-pill btn-glow-ghost" style={{ padding: '6px 12px', fontSize: '11px', color: '#c084fc' }}>
            {showGenPanel ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            {showGenPanel ? 'Thu gọn' : 'Mở rộng'}
          </button>
        </div>

        {showGenPanel && (
          <div style={{ marginTop: '18px', paddingTop: '16px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
            {/* Mode Selectors */}
            <div style={{ marginBottom: '14px' }}>
              <label className="neya-label" style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Sliders size={12} color="#c084fc" /> Chọn Chế Độ Sinh Username (Modes):
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {[
                  { id: 'semi_3', label: 'Semi 3', desc: '3 Chữ/Số + 1 dấu (_/.)', eg: 'j92_, .2jd' },
                  { id: 'semi_1c', label: 'Semi 1c', desc: 'Dấu ._ nhiều + 1 ký tự', eg: '_._x, _1._' },
                  { id: '5c', label: '5c', desc: '5 Ký tự ngẫu nhiên', eg: 'k9x2p, night' },
                  { id: 'semi_4c', label: 'Semi 4c', desc: '4 Chữ/Số + 1 dấu (_/.)', eg: 'code_1, z9x2.' },
                  { id: 'prefix', label: 'Prefix Gen', desc: 'Tiền tố + Suffix ngẫu nhiên', eg: 'td_9x, td_vip' },
                  { id: '3c', label: '3c Clean', desc: '3 Ký tự siêu hiếm', eg: 'x9z, a8b' },
                  { id: '4c', label: '4c Clean', desc: '4 Ký tự sạch', eg: 'rare, dark' }
                ].map(m => {
                  const active = genMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setGenMode(m.id);
                        handleGenerateUsernames(null, m.id);
                      }}
                      style={{
                        padding: '8px 14px',
                        borderRadius: '10px',
                        background: active ? 'linear-gradient(135deg, rgba(168, 85, 247, 0.25) 0%, rgba(56, 189, 248, 0.2) 100%)' : 'rgba(255, 255, 255, 0.04)',
                        border: active ? '1px solid rgba(168, 85, 247, 0.5)' : '1px solid rgba(255, 255, 255, 0.08)',
                        color: active ? '#f8fafc' : '#94a3b8',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'all 0.15s ease',
                        boxShadow: active ? '0 0 12px rgba(168, 85, 247, 0.25)' : 'none'
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 700, color: active ? '#c084fc' : '#e2e8f0', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {active && <Zap size={11} color="#c084fc" fill="currentColor" />}
                        {m.label}
                      </div>
                      <div style={{ fontSize: '10.5px', color: active ? '#cbd5e1' : '#64748b', marginTop: '2px' }}>
                        {m.desc}
                      </div>
                      <div style={{ fontSize: '9.5px', color: active ? '#38bdf8' : '#475569', marginTop: '1px' }} className="mono">
                        VD: {m.eg}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Settings & Quick Counts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px', marginBottom: '16px' }}>
              {/* Count selection */}
              <div>
                <label className="neya-label">Số Lượng Tạo (Tối đa 10.000.000 tên):</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                  {[
                    { val: 3, label: '3' },
                    { val: 4, label: '4' },
                    { val: 10, label: '10' },
                    { val: 50, label: '50' },
                    { val: 1000, label: '1K' },
                    { val: 10000, label: '10K' },
                    { val: 100000, label: '100K' },
                    { val: 1000000, label: '1M' },
                    { val: 10000000, label: '10M' }
                  ].map(item => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => {
                        setGenCount(item.val);
                        handleGenerateUsernames(item.val);
                      }}
                      className="btn-neya btn-pill"
                      style={{
                        padding: '4px 8px',
                        fontSize: '11px',
                        fontWeight: genCount === item.val ? 700 : 500,
                        background: genCount === item.val ? 'rgba(56, 189, 248, 0.25)' : 'rgba(255, 255, 255, 0.05)',
                        border: genCount === item.val ? '1px solid rgba(56, 189, 248, 0.55)' : '1px solid rgba(255, 255, 255, 0.1)',
                        color: genCount === item.val ? '#38bdf8' : '#94a3b8'
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                  <input
                    type="number"
                    min="1"
                    max="10000000"
                    value={genCount}
                    onChange={e => setGenCount(Math.max(1, Math.min(10000000, Number(e.target.value) || 1)))}
                    title="Nhập số lượng tùy chọn (1 - 10.000.000)"
                    style={{ width: '85px', padding: '4px 6px', fontSize: '11px', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', textAlign: 'center' }}
                  />
                </div>
              </div>

              {/* Charset selection */}
              <div>
                <label className="neya-label">Bộ Ký Tự (Charset):</label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  {[
                    { id: 'all', label: 'Chữ + Số' },
                    { id: 'letters', label: 'Chỉ Chữ' },
                    { id: 'numbers', label: 'Chỉ Số' }
                  ].map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        setGenCharset(c.id);
                      }}
                      style={{
                        flex: 1,
                        padding: '5px 8px',
                        fontSize: '11px',
                        borderRadius: '6px',
                        background: genCharset === c.id ? 'rgba(168, 85, 247, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                        border: genCharset === c.id ? '1px solid rgba(168, 85, 247, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                        color: genCharset === c.id ? '#c084fc' : '#94a3b8',
                        cursor: 'pointer'
                      }}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Conditional Prefix or Length */}
              {genMode === 'prefix' && (
                <div>
                  <label className="neya-label">Tiền tố (Prefix):</label>
                  <input
                    type="text"
                    className="neya-input mono"
                    placeholder="VD: td_ hoặc vip_"
                    value={genPrefix}
                    onChange={e => setGenPrefix(e.target.value)}
                    style={{ fontSize: '12px', padding: '6px 10px' }}
                  />
                </div>
              )}

              {genMode === 'semi_1c' && (
                <div>
                  <label className="neya-label">Độ dài ký tự (semi 1c):</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[3, 4, 5, 6].map(l => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => {
                          setGenLength(l);
                          handleGenerateUsernames();
                        }}
                        style={{
                          flex: 1,
                          padding: '5px 6px',
                          fontSize: '11px',
                          borderRadius: '6px',
                          background: genLength === l ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.04)',
                          border: genLength === l ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                          color: genLength === l ? '#38bdf8' : '#94a3b8',
                          cursor: 'pointer'
                        }}
                      >
                        {l} ký tự
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Generate & Quick Insert Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => handleGenerateUsernames()}
                  className="btn-neya btn-pill"
                  style={{
                    padding: '8px 20px',
                    fontSize: '12.5px',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #a855f7 0%, #38bdf8 100%)',
                    color: '#fff',
                    boxShadow: '0 0 16px rgba(168, 85, 247, 0.35)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                >
                  <Shuffle size={14} /> Tạo {genCount} Tên Ngay
                </button>
                <label style={{ fontSize: '11.5px', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <input
                    type="checkbox"
                    checked={discordSafe}
                    onChange={e => setDiscordSafe(e.target.checked)}
                  />
                  <span>Discord Safe (Không có dấu '.' ở đầu/cuối)</span>
                </label>
              </div>

              {generatedList.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => handleAppendToSniper()}
                    className="btn-neya btn-pill"
                    style={{
                      padding: '6px 14px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      background: 'rgba(34, 197, 94, 0.15)',
                      border: '1px solid rgba(34, 197, 94, 0.35)',
                      color: '#22c55e',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <Plus size={13} /> Thêm Vào Sniper
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReplaceSniper()}
                    className="btn-neya btn-pill"
                    style={{
                      padding: '6px 14px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      background: 'rgba(56, 189, 248, 0.15)',
                      border: '1px solid rgba(56, 189, 248, 0.35)',
                      color: '#38bdf8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <RefreshCw size={13} /> Ghi Đè Sniper
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadTxt}
                    className="btn-neya btn-pill btn-glow-ghost"
                    style={{
                      padding: '6px 14px',
                      fontSize: '11.5px',
                      color: '#38bdf8',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    <Download size={13} /> Xuất File .txt ({generatedList.length.toLocaleString('vi-VN')})
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyAll}
                    className="btn-neya btn-pill btn-glow-ghost"
                    style={{
                      padding: '6px 14px',
                      fontSize: '11.5px',
                      color: copiedAll ? '#22c55e' : '#cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                      cursor: 'pointer'
                    }}
                  >
                    {copiedAll ? <Check size={13} /> : <Copy size={13} />}
                    {copiedAll ? 'Đã Sao Chép!' : 'Sao Chép'}
                  </button>
                </div>
              )}
            </div>

            {/* Generated Usernames Preview Chips */}
            {generatedList.length > 0 && (
              <div style={{
                padding: '12px 14px',
                borderRadius: '10px',
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                  <span style={{ fontSize: '11.5px', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase' }}>
                    🎉 Đã tạo thành công: {generatedList.length.toLocaleString('vi-VN')} usernames
                  </span>
                  {generatedList.length > 80 && (
                    <span style={{ fontSize: '10.5px', color: '#94a3b8' }}>
                      (Hiển thị trước 80 tên để tối ưu mượt trình duyệt. Bấm <strong>"Xuất File .txt"</strong> hoặc <strong>"Thêm Vào Sniper"</strong> để lấy toàn bộ)
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                  {generatedList.slice(0, 80).map((usr, idx) => (
                    <span
                      key={idx}
                      className="mono"
                      onClick={() => handleAppendToSniper([usr])}
                      title="Bấm để thêm riêng tên này vào danh sách Sniper"
                      style={{
                        padding: '4px 10px',
                        borderRadius: '6px',
                        background: 'rgba(168, 85, 247, 0.15)',
                        border: '1px solid rgba(168, 85, 247, 0.35)',
                        color: '#e2e8f0',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <span style={{ color: '#c084fc' }}>@</span>{usr}
                    </span>
                  ))}
                  {generatedList.length > 80 && (
                    <span style={{ fontSize: '11px', color: '#64748b', fontStyle: 'italic', padding: '4px 8px' }}>
                      + còn {(generatedList.length - 80).toLocaleString('vi-VN')} tên khác...
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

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
