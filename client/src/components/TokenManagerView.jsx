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
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { useModal } from '../context/ModalContext';
import TokenGuideModal from './TokenGuideModal';
import { readApiError } from '../utils/api';

export default function TokenManagerView({ sessions, onRefresh }) {
  const { confirm, toast } = useModal();
  const [tokenText, setTokenText] = useState('');
  const [device, setDevice] = useState('desktop');
  const [tokenType, setTokenType] = useState('auto'); // 'auto' | 'user' | 'bot'
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [showFullTokens, setShowFullTokens] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');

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
      toast('Vui lòng paste danh sách token hoặc tải file .txt lên!', 'warning');
      return;
    }

    setLoading(true);
    setStatusMsg('');
    try {
      const isBotSelected = tokenType === 'bot' ? true : (tokenType === 'user' ? false : /^Bot\s+/i.test(tokenText.trim()));
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokens: tokenText,
          device,
          tokenType,
          isBot: isBotSelected,
          status: 'online',
          label: 'token',
          mute: true,
          deaf: true
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nạp token thất bại');

      // Tự động kích hoạt toàn bộ token vừa nạp song song và an toàn
      if (Array.isArray(data.sessions) && data.sessions.length > 0) {
        await Promise.allSettled(
          data.sessions.map((s) => fetch(`/api/sessions/${s.id}/start`, { method: 'POST' }))
        );
      }

      setTokenText('');
      const successMsg = `Đã nạp và kích hoạt thành công ${data.count || 1} token vào hệ thống!`;
      setStatusMsg(successMsg);
      toast(successMsg, 'success');
      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Bật tất cả token
  const handleStartAll = async () => {
    setLoading(true);
    try {
      await fetch('/api/sessions/start-all', { method: 'POST' });
      toast('Đã kích hoạt toàn bộ token trong kho thành công!', 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Dừng tất cả token
  const handleStopAll = async () => {
    setLoading(true);
    try {
      await fetch('/api/sessions/stop-all', { method: 'POST' });
      toast('Đã dừng toàn bộ token trong kho thành công!', 'info');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Xóa toàn bộ token
  const handleClearAll = async () => {
    const ok = await confirm({
      title: 'Xóa Toàn Bộ Token Trong Kho',
      message: 'Bạn có chắc chắn muốn XÓA TOÀN BỘ danh sách token hiện tại khỏi hệ thống không? Hành động này sẽ gỡ bỏ tất cả token và không thể hoàn tác.',
      confirmText: 'Xóa Toàn Bộ',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setLoading(true);
    try {
      const list = sessions || [];
      const results = await Promise.allSettled(
        list.map((s) => fetch(`/api/sessions/${s.id}`, { method: 'DELETE' }))
      );
      const failed = results.filter((r) => r.status === 'rejected' || !r.value.ok).length;
      if (onRefresh) onRefresh();
      if (failed > 0) {
        toast(`Đã xoá ${list.length - failed}/${list.length} token, ${failed} token lỗi khi xoá.`, 'error');
      } else {
        toast('Đã dọn dẹp sạch toàn bộ kho token!', 'success');
      }
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Tải danh sách token về máy tính
  const handleExportTokens = () => {
    if (!sessions || sessions.length === 0) {
      toast('Chưa có token nào trong kho để tải về!', 'warning');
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
    toast('Đã tải xuống danh sách token thành công!', 'success');
  };

  // Sao chép 1 token
  const handleCopy = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
    toast('Đã sao chép token vào bộ nhớ tạm!', 'success');
  };

  // Xóa lẻ 1 token
  const handleDeleteSingle = async (id) => {
    try {
      const res = await fetch(`/api/sessions/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error(await readApiError(res, 'Gỡ token thất bại'));
      toast('Đã gỡ bỏ token khỏi kho!', 'info');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    }
  };

  const totalTokens = sessions?.length || 0;
  const onlineCount = sessions?.filter(s => s.state === 'online').length || 0;
  const voiceCount = sessions?.filter(s => s.voiceState === 'connected' || s.voiceState === 'joining').length || 0;
  const spamCount = sessions?.filter(s => s.spamming).length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Info Banner */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Token Management Engine
            </span>
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
            Kho Quản Lý &amp; Kích Hoạt Token
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '3px' }}>
            Nạp danh sách token một lần duy nhất. Toàn bộ các tiện ích (Voice 24/7, Status RPC, Treo Trụ &amp; Ngôn) sẽ tự động áp dụng và đồng bộ trên Cloud.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleStartAll}
            disabled={loading || totalTokens === 0}
            className="btn-neya btn-pill btn-glow-primary"
            style={{ 
              padding: '8px 20px', 
              fontSize: '12.5px',
              fontWeight: 700,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            Bật toàn bộ
          </button>
          <button
            type="button"
            onClick={handleStopAll}
            disabled={loading || totalTokens === 0}
            className="btn-neya btn-pill"
            style={{ 
              padding: '8px 18px', 
              fontSize: '12px',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              color: '#f87171',
              background: 'rgba(239, 68, 68, 0.08)',
              border: '1px solid rgba(239, 68, 68, 0.28)',
              transition: 'all 0.18s ease'
            }}
            title="Dừng tất cả token đang chạy"
          >
            Tắt toàn bộ
          </button>
        </div>
      </div>

      {/* 4 Dedicated Glowing Stat Cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
        gap: '14px'
      }}>
        {/* Card 1: Tổng Token */}
        <div className="stat-card-glow">
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Kho Token
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#f8fafc', lineHeight: 1.1, marginTop: '2px' }}>
              {totalTokens}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Tài khoản trong kho
            </div>
          </div>
        </div>

        {/* Card 2: Online */}
        <div className="stat-card-glow">
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Trực Tuyến
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#10b981', lineHeight: 1.1, marginTop: '2px', textShadow: '0 0 16px rgba(16, 185, 129, 0.4)' }}>
              {onlineCount}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Gateway WebSocket Live
            </div>
          </div>
        </div>

        {/* Card 3: Treo Voice */}
        <div className="stat-card-glow">
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Treo Voice 24/7
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#38bdf8', lineHeight: 1.1, marginTop: '2px', textShadow: '0 0 16px rgba(56, 189, 248, 0.4)' }}>
              {voiceCount}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Phòng Voice Active (Free)
            </div>
          </div>
        </div>

        {/* Card 4: Treo Ngôn / Spam */}
        <div className="stat-card-glow">
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Treo Ngôn / Auto
            </div>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#f43f5e', lineHeight: 1.1, marginTop: '2px' }}>
              {spamCount}
            </div>
            <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
              Phiên tin nhắn chạy ngầm
            </div>
          </div>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '8px 12px', borderRadius: '6px', background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.25)', color: '#10b981', fontSize: '12px', fontWeight: 500, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={13} color="#10b981" /> {statusMsg}
        </div>
      )}

      {/* Input Box: Paste Token or Upload File */}
      <div className="glass-panel" style={{ padding: '18px 20px' }}>
        <form onSubmit={handleSaveTokens}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <label className="neya-label" style={{ margin: 0 }}>
                Nhập danh sách Token (Mỗi dòng 1 token hoặc định dạng email:pass:token)
              </label>
              <button
                type="button"
                onClick={() => setShowGuideModal(true)}
                style={{
                  background: 'rgba(56, 189, 248, 0.1)',
                  border: '1px solid rgba(56, 189, 248, 0.25)',
                  borderRadius: '6px',
                  padding: '2px 8px',
                  color: '#38bdf8',
                  fontSize: '11px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  transition: 'all 0.2s'
                }}
              >
                <HelpCircle size={12} /> Hướng dẫn lấy Token
              </button>
            </div>

            <label className="btn-neya btn-neya-ghost" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
              Tải file .txt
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
            style={{ fontSize: '12px', marginBottom: '12px', lineHeight: 1.5 }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#8b949e' }}>Thiết bị:</span>
                <select 
                  className="neya-select" 
                  value={device} 
                  onChange={e => setDevice(e.target.value)}
                  style={{ width: '130px', padding: '5px 8px', fontSize: '12px' }}
                >
                  <option value="desktop">Desktop PC</option>
                  <option value="mobile">Mobile (iOS/Android)</option>
                  <option value="vr">Meta Quest VR</option>
                  <option value="embedded">Console / Embedded</option>
                </select>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: '#8b949e' }}>Loại Token:</span>
                <select 
                  className="neya-select" 
                  value={tokenType} 
                  onChange={e => setTokenType(e.target.value)}
                  style={{ width: '145px', padding: '5px 8px', fontSize: '12px' }}
                >
                  <option value="auto">Tự động nhận diện</option>
                  <option value="bot">Bot Token (Discord Bot)</option>
                  <option value="user">User Token (Cá nhân)</option>
                </select>
              </div>

              <span style={{ fontSize: '11.5px', color: '#64748b' }}>
                Đã nhận diện: {tokenText.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).length} token
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-neya btn-pill btn-glow-primary"
                style={{ padding: '8px 20px', fontSize: '12.5px', gap: '8px' }}
              >
                {loading ? 'Đang nạp...' : 'Lưu & Kích hoạt Kho Token'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Token List & Global Quick Actions */}
      <div className="glass-panel" style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
          <div>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>
              Danh Sách Token Đang Quản Lý ({totalTokens})
            </h4>
            <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
              Cấu hình tại các tab Voice, Status, Treo Trụ/Ngôn sẽ tự động đồng bộ cho các token này.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            <button 
              type="button"
              onClick={handleStartAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 12px', fontSize: '11.5px' }}
            >
              Bật tất cả
            </button>

            <button 
              type="button"
              onClick={handleStopAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 12px', fontSize: '11.5px' }}
            >
              Dừng tất cả
            </button>

            <button 
              type="button"
              onClick={() => {
                if (!sessions || sessions.length === 0) return;
                const all = sessions.map(s => s.token || s.tokenPreview).filter(Boolean).join('\n');
                navigator.clipboard.writeText(all);
                setStatusMsg(`Đã sao chép toàn bộ ${sessions.length} token vào clipboard!`);
                setTimeout(() => setStatusMsg(''), 3000);
              }}
              disabled={totalTokens === 0}
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 12px', fontSize: '11.5px' }}
            >
              Sao chép
            </button>

            <button 
              type="button"
              onClick={handleExportTokens}
              disabled={totalTokens === 0}
              className="btn-neya btn-pill btn-glow-ghost"
              style={{ padding: '6px 12px', fontSize: '11.5px' }}
            >
              Tải .txt
            </button>

            <button 
              type="button"
              onClick={handleClearAll}
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-neya-danger"
              style={{ padding: '6px 12px', fontSize: '11.5px', borderRadius: '9px' }}
            >
              Xóa toàn bộ
            </button>
          </div>
        </div>

        {totalTokens === 0 ? (
          <div style={{ padding: '32px', textAlign: 'center', color: '#8b949e' }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: '#f8fafc' }}>Chưa có token nào trong kho</div>
            <p style={{ fontSize: '12px', color: '#64748b', marginTop: '3px' }}>
              Hãy paste danh sách token hoặc bấm "Tải file .txt" ở trên để bắt đầu.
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
                  padding: '12px 16px',
                  background: 'rgba(11, 16, 28, 0.78)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid rgba(56, 189, 248, 0.16)',
                  borderRadius: '12px',
                  gap: '12px',
                  flexWrap: 'wrap',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.04)',
                  transition: 'all 0.2s ease'
                }}
              >
                {/* User & Index */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: '190px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: '#64748b', width: '22px', fontWeight: 600 }}>
                    #{idx + 1}
                  </span>
                  <img 
                    src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                    alt="Avatar" 
                    style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '8px',
                      border: s.state === 'online' ? '1px solid rgba(16, 185, 129, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                      boxShadow: s.state === 'online' ? '0 0 10px rgba(16, 185, 129, 0.35)' : 'none'
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', lineHeight: 1.2 }}>
                        {s.username || s.label}
                      </span>
                      {s.isBot && (
                        <span style={{ fontSize: '9px', padding: '1px 5px', background: '#5865F2', color: '#fff', borderRadius: '4px', fontWeight: 700, letterSpacing: '0.04em' }}>
                          BOT
                        </span>
                      )}
                      {s.device === 'vr' && (
                        <span style={{ fontSize: '9px', padding: '1px 5px', background: 'rgba(35, 165, 90, 0.15)', color: '#23a55a', border: '1px solid rgba(35, 165, 90, 0.4)', borderRadius: '4px', fontWeight: 600 }}>
                          VR
                        </span>
                      )}
                    </div>
                    <div className="mono" style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px' }}>
                      {s.device} · {s.lastMessage || 'Sẵn sàng'}
                    </div>
                  </div>
                </div>

                {/* Token Preview */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <code className="mono" style={{ 
                    fontSize: '11px', 
                    color: '#cbd5e1', 
                    background: 'rgba(6, 9, 16, 0.85)', 
                    padding: '4px 10px', 
                    borderRadius: '8px', 
                    border: '1px solid rgba(56, 189, 248, 0.18)',
                    letterSpacing: '0.02em'
                  }}>
                    {(() => {
                      const t = s.token || s.tokenPreview || '';
                      if (!t) return 'No Token';
                      if (showFullTokens) return t;
                      return t.length > 20 ? t.substring(0, 15) + '••••••••' + t.substring(t.length - 5) : '••••••••••••';
                    })()}
                  </code>
                  <button 
                    type="button"
                    onClick={() => handleCopy(s.id, s.token || s.tokenPreview)}
                    className="btn-neya btn-neya-ghost"
                    style={{ padding: '4px 8px', fontSize: '11px', borderRadius: '8px' }}
                    title="Copy token"
                  >
                    {copiedId === s.id ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                  </button>
                </div>

                {/* Live Badges */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span 
                    className="pill-badge" 
                    style={{ 
                      fontSize: '11px', 
                      padding: '3px 9px',
                      borderRadius: '8px',
                      color: s.state === 'online' ? '#10b981' : '#94a3b8',
                      background: s.state === 'online' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                      borderColor: s.state === 'online' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                      boxShadow: s.state === 'online' ? '0 0 12px rgba(16, 185, 129, 0.2)' : 'none',
                      fontWeight: 600
                    }}
                  >
                    <span style={{ 
                      width: '6px', 
                      height: '6px', 
                      borderRadius: '50%', 
                      background: s.state === 'online' ? '#10b981' : '#64748b',
                      boxShadow: s.state === 'online' ? '0 0 6px #10b981' : 'none'
                    }} />
                    {s.state}
                  </span>

                  {s.voiceState === 'connected' && (
                    <span className="pill-badge" style={{ fontSize: '11px', padding: '3px 9px', borderRadius: '8px', color: '#38bdf8', borderColor: 'rgba(56, 189, 248, 0.35)', background: 'rgba(56, 189, 248, 0.12)', fontWeight: 600 }}>
                      <Volume2 size={11} color="#38bdf8" /> Voice
                    </span>
                  )}

                  {s.spamming && (
                    <span className="pill-badge" style={{ fontSize: '11px', padding: '3px 9px', borderRadius: '8px', color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.35)', background: 'rgba(244, 63, 94, 0.12)', fontWeight: 600 }}>
                      <MessageSquare size={11} color="#f43f5e" /> {s.spamType === 'tru' ? 'Trụ' : 'Ngôn'}
                    </span>
                  )}
                </div>

                {/* Delete single button */}
                <button 
                  type="button"
                  onClick={() => handleDeleteSingle(s.id)}
                  className="btn-neya btn-neya-ghost"
                  style={{ padding: '5px 8px', fontSize: '11px', color: '#f43f5e', borderRadius: '8px' }}
                  title="Xóa token này"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Hướng Dẫn Lấy Token */}
      <TokenGuideModal 
        isOpen={showGuideModal} 
        onClose={() => setShowGuideModal(false)} 
      />
    </div>
  );
}
