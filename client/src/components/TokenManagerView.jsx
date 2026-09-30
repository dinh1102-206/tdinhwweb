import React, { useState } from 'react';
import { 
  Key, 
  UploadCloud, 
  Play, 
  Square, 
  Trash2, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Radio, 
  Volume2, 
  MessageSquare, 
  Copy, 
  Check, 
  Eye, 
  EyeOff,
  User,
  ShieldCheck,
  Sparkles
} from 'lucide-react';

export default function TokenManagerView({ sessions, onRefresh }) {
  const [tokenText, setTokenText] = useState('');
  const [device, setDevice] = useState('desktop');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showFullTokens, setShowFullTokens] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tải file .txt token từ máy tính
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setTokenText(content);
      const count = content.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).length;
      setStatusMsg(`Đã tải file thành công: ${file.name} (${count} token)`);
      setTimeout(() => setStatusMsg(''), 4000);
    };
    reader.readAsText(file);
  };

  // Lưu và nạp token hàng loạt
  const handleSaveTokens = async (e) => {
    e.preventDefault();
    if (!tokenText.trim()) {
      alert('Vui lòng paste danh sách token hoặc tải file .txt lên!');
      return;
    }

    setLoading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens: tokenText,
          device,
          status: 'online',
          label: 'token',
          mute: true,
          deaf: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nạp token thất bại');

      // Tự động kích hoạt toàn bộ token vừa nạp
      for (const s of (data.sessions || [])) {
        await fetch(`/api/sessions/${s.id}/start`, { method: 'POST' });
      }

      setTokenText('');
      setStatusMsg(`Đã nạp và kích hoạt thành công ${data.count || 1} token vào hệ thống!`);
      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Bật tất cả token
  const handleStartAll = async () => {
    setLoading(true);
    try {
      await fetch('/api/sessions/start-all', { method: 'POST' });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Dừng tất cả token
  const handleStopAll = async () => {
    setLoading(true);
    try {
      await fetch('/api/sessions/stop-all', { method: 'POST' });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Xóa toàn bộ token
  const handleClearAll = async () => {
    if (!confirm('Bạn có chắc chắn muốn XÓA TOÀN BỘ danh sách token hiện tại khỏi hệ thống?')) return;
    setLoading(true);
    try {
      for (const s of (sessions || [])) {
        await fetch(`/api/sessions/${s.id}`, { method: 'DELETE' });
      }
      if (onRefresh) onRefresh();
      setStatusMsg('Đã dọn dẹp sạch toàn bộ kho token!');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Tải danh sách token về máy tính
  const handleExportTokens = () => {
    if (!sessions || sessions.length === 0) {
      alert('Chưa có token nào trong kho để tải về!');
      return;
    }
    const lines = sessions.map(s => s.token || s.tokenPreview).join('\n');
    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdintasked-tokens-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Sao chép 1 token
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Xóa lẻ 1 token
  const handleDeleteSingle = async (id) => {
    try {
      await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert('Lỗi: ' + err.message);
    }
  };

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const voiceCount = sessions?.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining').length || 0;
  const spamCount = sessions?.filter(s => s.spamming).length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Info Banner */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px' }}>
            <Key size={12} color="#00f2fe" /> KHO TOKEN TẬP TRUNG (TOKEN POOL)
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc' }}>
            Quản Lý &amp; Nạp Danh Sách Token
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Nạp danh sách token một lần duy nhất. Tất cả các cài đặt (Voice 24/7, Status RPC, Treo Trụ &amp; Ngôn) sẽ áp dụng đồng loạt cho toàn bộ token ở đây.
          </p>
        </div>

        {/* Counters Badges */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <div className="pill-badge active">
            Tổng token: <strong style={{ color: '#00f2fe' }}>{totalTokens}</strong>
          </div>
          <div className="pill-badge" style={{ color: '#38ef7d', borderColor: 'rgba(56, 239, 125, 0.3)' }}>
            <Radio size={11} color="#38ef7d" /> Online: {onlineCount}
          </div>
          <div className="pill-badge" style={{ color: '#00f2fe', borderColor: 'rgba(0, 242, 254, 0.3)' }}>
            <Volume2 size={11} color="#00f2fe" /> Voice: {voiceCount}
          </div>
          <div className="pill-badge" style={{ color: '#ff4b4b', borderColor: 'rgba(255, 75, 75, 0.3)' }}>
            <MessageSquare size={11} color="#ff4b4b" /> Spam: {spamCount}
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.12)', border: '1px solid rgba(56, 239, 125, 0.35)', color: '#38ef7d', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#38ef7d" /> {statusMsg}
        </div>
      )}

      {/* Input Box: Paste Token or Upload File */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <form onSubmit={handleSaveTokens}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <label className="neya-label" style={{ margin: 0, color: '#f5f7fc', fontSize: '12px' }}>
              Nhập danh sách Token (Mỗi dòng 1 token hoặc định dạng email:pass:token)
            </label>

            <label className="btn-neya btn-neya-ghost" style={{ padding: '5px 12px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
              <UploadCloud size={13} color="#00f2fe" /> Tải file token (.txt)
              <input 
                type="file" 
                accept=".txt,text/plain" 
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </label>
          </div>

          <textarea 
            rows={5}
            className="neya-textarea mono"
            value={tokenText}
            onChange={e => setTokenText(e.target.value)}
            placeholder={"Paste danh sách token tại đây, ví dụ:\nOTk1Mzk2MTIwNTI4NDQ5NTM2.G...\nmcu4MTYxMzg5ODg3MzY2NDM5.X...\nuser@gmail.com:password123:MTAyMDY3Nz..."}
            style={{ fontSize: '12px', marginBottom: '14px', lineHeight: 1.5 }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#9ba4b5', fontWeight: 600 }}>Thiết bị:</span>
                <select 
                  className="neya-select" 
                  value={device} 
                  onChange={e => setDevice(e.target.value)}
                  style={{ width: '130px', padding: '6px 10px', fontSize: '12px' }}
                >
                  <option value="desktop">Desktop PC</option>
                  <option value="mobile">Mobile (iOS/Android)</option>
                  <option value="vr">Meta Quest VR</option>
                  <option value="embedded">Console / Embedded</option>
                </select>
              </div>

              <span style={{ fontSize: '12px', color: '#616a7d' }}>
                Đã nhận diện: {tokenText.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).length} token
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-neya btn-neya-cyan"
                style={{ padding: '8px 20px', fontSize: '12px' }}
              >
                <Key size={13} /> {loading ? 'Đang nạp...' : 'Lưu & Kích hoạt Kho Token'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Token List & Global Quick Actions */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div>
            <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc' }}>
              DANH SÁCH TOKEN ĐANG QUẢN LÝ ({totalTokens})
            </h4>
            <p style={{ fontSize: '12px', color: '#9ba4b5', marginTop: '2px' }}>
              Mọi thay đổi cấu hình tại các tab Voice, Status, Treo Trụ/Ngôn sẽ tự động đồng bộ cho toàn bộ danh sách này.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button 
              type="button"
              onClick={handleStartAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-neya-primary"
              style={{ padding: '7px 14px', fontSize: '11px' }}
            >
              <Play size={12} fill="currentColor" /> Bật tất cả
            </button>

            <button 
              type="button"
              onClick={handleStopAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '7px 14px', fontSize: '11px' }}
            >
              <Square size={12} fill="currentColor" /> Dừng tất cả
            </button>

            <button 
              type="button"
              onClick={() => {
                if (!sessions || sessions.length === 0) return;
                const all = sessions.map(s => s.token || s.tokenPreview).filter(Boolean).join('\n');
                navigator.clipboard.writeText(all);
                setStatusMsg(`Đã sao chép toàn bộ ${sessions.length} token đầy đủ vào clipboard!`);
                setTimeout(() => setStatusMsg(''), 3000);
              }}
              disabled={totalTokens === 0}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '7px 14px', fontSize: '11px' }}
            >
              <Copy size={12} /> Sao chép tất cả
            </button>

            <button 
              type="button"
              onClick={handleExportTokens}
              disabled={totalTokens === 0}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '7px 14px', fontSize: '11px' }}
            >
              <Download size={12} /> Tải .txt
            </button>

            <button 
              type="button"
              onClick={handleClearAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-neya-danger"
              style={{ padding: '7px 14px', fontSize: '11px' }}
            >
              <Trash2 size={12} /> Xóa toàn bộ
            </button>
          </div>
        </div>

        {totalTokens === 0 ? (
          <div style={{ padding: '36px', textAlign: 'center', color: '#9ba4b5' }}>
            <Key size={32} color="#00f2fe" style={{ opacity: 0.6, marginBottom: '8px' }} />
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#f5f7fc' }}>Chưa có token nào trong kho</div>
            <p style={{ fontSize: '12px', color: '#616a7d', marginTop: '4px' }}>
              Hãy paste danh sách token hoặc bấm "Tải file token (.txt)" ở trên để bắt đầu.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {sessions.map((s, idx) => (
              <div 
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '8px',
                  gap: '12px',
                  flexWrap: 'wrap'
                }}
              >
                {/* User & Index */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '180px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: '#616a7d', fontWeight: 700, width: '20px' }}>
                    #{idx + 1}
                  </span>
                  <img 
                    src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                    alt="Avatar" 
                    style={{ width: '28px', height: '28px', borderRadius: '50%', border: '1px solid rgba(0, 242, 254, 0.3)' }}
                  />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f5f7fc', lineHeight: 1.2 }}>
                      {s.username || s.label}
                    </div>
                    <div className="mono" style={{ fontSize: '10px', color: '#616a7d' }}>
                      {s.device} · {s.lastMessage || 'Sẵn sàng'}
                    </div>
                  </div>
                </div>

                {/* Token Preview */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <code className="mono" style={{ fontSize: '11px', color: '#00f2fe', background: 'rgba(0, 242, 254, 0.06)', padding: '2px 8px', borderRadius: '4px' }}>
                    {showFullTokens ? (s.token || s.tokenPreview) : s.tokenPreview}
                  </code>
                  <button 
                    type="button"
                    onClick={() => handleCopy(s.id, s.token || s.tokenPreview)}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '4px 6px', fontSize: '10px' }}
                    title="Copy token"
                  >
                    {copiedId === s.id ? <Check size={11} color="#38ef7d" /> : <Copy size={11} />}
                  </button>
                </div>

                {/* Live Badges */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span 
                    className="pill-badge" 
                    style={{ 
                      fontSize: '10px', 
                      padding: '2px 7px',
                      color: s.state === 'online' ? '#38ef7d' : '#9ba4b5',
                      borderColor: s.state === 'online' ? 'rgba(56, 239, 125, 0.3)' : 'rgba(255,255,255,0.08)'
                    }}
                  >
                    ● {s.state}
                  </span>

                  {s.voiceState === 'connected' && (
                    <span className="pill-badge" style={{ fontSize: '10px', padding: '2px 7px', color: '#00f2fe', borderColor: 'rgba(0, 242, 254, 0.3)' }}>
                      <Volume2 size={10} color="#00f2fe" /> Voice
                    </span>
                  )}

                  {s.spamming && (
                    <span className="pill-badge" style={{ fontSize: '10px', padding: '2px 7px', color: '#ff4b4b', borderColor: 'rgba(255, 75, 75, 0.3)' }}>
                      <MessageSquare size={10} color="#ff4b4b" /> {s.spamType === 'tru' ? 'Trụ' : 'Ngôn'}
                    </span>
                  )}
                </div>

                {/* Delete single button */}
                <button 
                  type="button"
                  onClick={() => handleDeleteSingle(s.id)}
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '4px 8px', fontSize: '11px', color: '#ff6b6b' }}
                  title="Xóa token này"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
