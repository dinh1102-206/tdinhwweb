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
  const [testTitle, setTestTitle] = useState('⚡ Thông báo thử nghiệm tdintasked');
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
      for (const s of sessions) {
        await fetch(`/api/sessions/${s.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ webhookUrl: webhookUrl.trim() })
        });
      }
      setStatusMsg({ text: `Đã liên kết Webhook này vào toàn bộ ${sessions.length} token trong kho! Khi có sự cố, hệ thống sẽ tự động bắn cảnh báo về Discord.`, type: 'success' });
      if (onRefreshSessions) onRefreshSessions();
    } catch (err) {
      setStatusMsg({ text: 'Lỗi khi liên kết: ' + err.message, type: 'error' });
    } finally {
      setSavingAll(false);
    }
  };

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bell size={26} color="#00f2fe" />
          Discord Webhook & Cảnh Báo Sự Cố
        </h2>
        <p style={{ color: '#848e9f', fontSize: '13px', margin: '4px 0 0' }}>
          Nhận thông báo tức thời về server Discord cá nhân khi token bị văng voice, lỗi token hoặc ngắt kết nối.
        </p>
      </div>

      {statusMsg.text && (
        <div style={{
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '20px',
          fontSize: '13px',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          background: statusMsg.type === 'success' ? 'rgba(56, 239, 125, 0.15)' : 'rgba(255, 75, 43, 0.15)',
          border: `1px solid ${statusMsg.type === 'success' ? '#38ef7d' : '#ff4b2b'}`,
          color: statusMsg.type === 'success' ? '#38ef7d' : '#ff4b2b'
        }}>
          {statusMsg.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          {statusMsg.text}
        </div>
      )}

      {/* Webhook Configuration Card */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Radio size={18} color="#00f2fe" /> Cấu hình Webhook nhận thông báo
        </h3>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', fontWeight: 700, color: '#9ba4b5', display: 'block', marginBottom: '6px' }}>
            Discord Webhook URL:
          </label>
          <input
            type="text"
            value={webhookUrl}
            onChange={(e) => setWebhookUrl(e.target.value)}
            placeholder="https://discord.com/api/webhooks/123456789.../abcdef..."
            style={{
              width: '100%',
              background: 'rgba(0,0,0,0.4)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '8px',
              color: '#fff',
              padding: '10px 14px',
              fontSize: '13px',
              outline: 'none'
            }}
          />
          <span style={{ fontSize: '11px', color: '#616a7d', marginTop: '6px', display: 'block' }}>
            Cách lấy Webhook: Vào Discord Server của bạn $\rightarrow$ Server Settings $\rightarrow$ Integrations $\rightarrow$ Webhooks $\rightarrow$ Create Webhook $\rightarrow$ Copy Webhook URL.
          </span>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleApplyToAllSessions}
            disabled={savingAll || !webhookUrl}
            className="btn-neya btn-neya-primary"
            style={{ padding: '10px 20px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Layers size={14} />
            {savingAll ? 'Đang liên kết…' : `Liên kết cho toàn bộ ${sessions.length} token`}
          </button>
        </div>
      </div>

      {/* Test Sender Card */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Send size={18} color="#00f2fe" /> Bắn thông báo thử nghiệm
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#9ba4b5', display: 'block', marginBottom: '6px' }}>
              Tiêu đề Embed:
            </label>
            <input
              type="text"
              value={testTitle}
              onChange={(e) => setTestTitle(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                color: '#fff',
                padding: '10px 14px',
                fontSize: '13px',
                outline: 'none'
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', fontWeight: 700, color: '#9ba4b5', display: 'block', marginBottom: '6px' }}>
              Nội dung mô tả:
            </label>
            <textarea
              rows={3}
              value={testDesc}
              onChange={(e) => setTestDesc(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '8px',
                color: '#fff',
                padding: '10px 14px',
                fontSize: '13px',
                outline: 'none',
                resize: 'vertical'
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
