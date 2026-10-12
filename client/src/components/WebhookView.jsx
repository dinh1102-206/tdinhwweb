import React, { useState } from 'react';
import { 
  Bell, 
  Send, 
  Check, 
  AlertCircle, 
  Radio, 
  ShieldAlert, 
  ExternalLink,
  Save,
  Layers
} from 'lucide-react';

export default function WebhookView({ sessions = [], onRefreshSessions }) {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [testTitle, setTestTitle] = useState('⚡ Thông báo thử nghiệm noxis home');
  const [testDesc, setTestDesc] = useState('Hệ thống webhook thông báo của bạn đã sẵn sàng tiếp nhận sự kiện!');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });
  const [savingAll, setSavingAll] = useState(false);

  const handleTestSend = async () => {
    if (!webhookUrl || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      setStatusMsg({ text: 'Vui lòng nhập Webhook URL Discord hợp lệ', type: 'error' });
      return;
    }

    setSending(true);
    setStatusMsg({ text: '', type: '' });
    try {
      const res = await fetch('/api/webhook/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: webhookUrl.trim(),
          title: testTitle.trim(),
          description: testDesc.trim()
        })
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg({ text: 'Đã bắn tin nhắn thử nghiệm tới Webhook thành công! Hãy kiểm tra Discord của bạn.', type: 'success' });
      } else {
        setStatusMsg({ text: data.error || 'Gửi thất bại', type: 'error' });
      }
    } catch (err) {
      setStatusMsg({ text: 'Lỗi: ' + err.message, type: 'error' });
    } finally {
      setSending(false);
    }
  };

  const handleApplyToAllSessions = async () => {
    if (!webhookUrl || !webhookUrl.startsWith('https://discord.com/api/webhooks/')) {
      setStatusMsg({ text: 'Vui lòng nhập Webhook URL Discord hợp lệ trước khi áp dụng', type: 'error' });
      return;
    }
    if (sessions.length === 0) {
      setStatusMsg({ text: 'Chưa có session nào trong kho để liên kết', type: 'error' });
      return;
    }

    setSavingAll(true);
    try {
      let failed = 0;
      for (const s of sessions) {
        const res = await fetch(`/api/sessions/${s.id}/update`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ webhookUrl: webhookUrl.trim() })
        });
        if (!res.ok) failed++;
      }
      if (failed > 0) {
        setStatusMsg({ text: `Đã liên kết Webhook vào ${sessions.length - failed}/${sessions.length} token. ${failed} token lỗi (kiểm tra lại tính năng Webhook đã mở khóa chưa).`, type: 'error' });
      } else {
        setStatusMsg({ text: `Đã liên kết Webhook này vào toàn bộ ${sessions.length} token trong kho! Khi có sự cố, hệ thống sẽ tự động bắn cảnh báo về Discord.`, type: 'success' });
      }
      if (onRefreshSessions) onRefreshSessions();
    } catch (err) {
      setStatusMsg({ text: 'Lỗi khi liên kết: ' + err.message, type: 'error' });
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc' }}>
          <Bell size={26} color="#38bdf8" />
          Discord Webhook & Cảnh Báo Sự Cố
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
          Nhận thông báo tức thời về server Discord cá nhân khi token bị văng voice, lỗi token hoặc ngắt kết nối.
        </p>
      </div>

      {statusMsg.text && (
        <div style={{
          padding: '12px 18px',
          borderRadius: '12px',
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: statusMsg.type === 'success' ? 'rgba(16, 185, 129, 0.12)' : 'rgba(244, 63, 94, 0.12)',
          border: `1px solid ${statusMsg.type === 'success' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}`,
          color: statusMsg.type === 'success' ? '#10b981' : '#f43f5e'
        }}>
          {statusMsg.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {statusMsg.text}
        </div>
      )}

      {/* Webhook Configuration Card */}
      <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
          <Radio size={18} color="#38bdf8" /> Cấu hình Webhook nhận thông báo
        </h3>

        <div style={{ marginBottom: '18px' }}>
          <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
            Discord Webhook URL:
          </label>
          <input
            type="text"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://discord.com/api/webhooks/123456789.../abcdef..."
            style={{
              width: '100%',
              background: 'rgba(5, 8, 16, 0.65)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '10px',
              color: '#f8fafc',
              padding: '11px 14px',
              fontSize: '13px',
              outline: 'none',
              fontFamily: 'var(--font-mono)',
              transition: 'border-color 0.2s ease'
            }}
          />
          <span style={{ fontSize: '11.5px', color: '#64748b', marginTop: '6px', display: 'block' }}>
            Cách lấy Webhook: Vào Discord Server của bạn $\rightarrow$ Server Settings $\rightarrow$ Integrations $\rightarrow$ Webhooks $\rightarrow$ Create Webhook $\rightarrow$ Copy Webhook URL.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleApplyToAllSessions}
            disabled={savingAll || !webhookUrl}
            className="btn-neya btn-neya-primary"
            style={{ padding: '10px 22px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Layers size={14} />
            {savingAll ? 'Đang liên kết…' : `Liên kết cho toàn bộ ${sessions.length} token`}
          </button>
        </div>
      </div>

      {/* Test Sender Card */}
      <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
          <Send size={18} color="#38bdf8" /> Bắn thông báo thử nghiệm
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
              Tiêu đề Embed:
            </label>
            <input
              type="text"
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(5, 8, 16, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                color: '#f8fafc',
                padding: '11px 14px',
                fontSize: '13px',
                outline: 'none',
                transition: 'border-color 0.2s ease'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: '8px' }}>
              Nội dung mô tả:
            </label>
            <textarea
              rows={3}
              value={testDesc}
              onChange={(e) => setTestDesc(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(5, 8, 16, 0.65)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '10px',
                color: '#f8fafc',
                padding: '11px 14px',
                fontSize: '13px',
                outline: 'none',
                resize: 'vertical',
                transition: 'border-color 0.2s ease'
              }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={handleTestSend}
              disabled={sending || !webhookUrl}
              className="btn-neya btn-neya-ghost"
              style={{ padding: '10px 24px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Send size={14} />
              {sending ? 'Đang gửi…' : 'Gửi thử nghiệm ngay'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
