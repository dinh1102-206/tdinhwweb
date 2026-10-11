import React, { useState } from 'react';
import { 
  Bot, 
  MessageSquare, 
  Keyboard, 
  Smile, 
  Gamepad2, 
  Save, 
  Check, 
  AlertCircle, 
  Sparkles,
  Zap,
  Clock,
  UserCheck
} from 'lucide-react';

const QUEST_PRESETS = [
  { name: 'Genshin Impact', appId: '1146399066699190302', icon: '⚔️', desc: 'Auto Quest Genshin 15 phút' },
  { name: 'Honkai: Star Rail', appId: '1146399066699190303', icon: '🚂', desc: 'Auto Quest Honkai Star Rail' },
  { name: 'Fortnite', appId: '432980957394370572', icon: '🪂', desc: 'Auto Quest Battle Royale' },
  { name: 'Valorant', appId: '700136079562375258', icon: '🎯', desc: 'Auto Quest Riot Games' },
  { name: 'Minecraft', appId: '434005526564003840', icon: '⛏️', desc: 'Auto Quest Mojang / Bedrock' },
  { name: 'League of Legends', appId: '401518687463948290', icon: '🏆', desc: 'Auto Quest LMHT' },
  { name: 'Roblox', appId: '439205512423636993', icon: '🧱', desc: 'Auto Quest Roblox Universe' }
];

export default function AutoBotView({ sessions = [], onRefreshSessions }) {
  const [selectedSessionId, setSelectedSessionId] = useState(sessions[0]?.id || '');
  const activeSession = sessions.find(s => s.id === selectedSessionId) || sessions[0] || {};

  const [autoReplyEnabled, setAutoReplyEnabled] = useState(activeSession.autoReplyEnabled || false);
  const [autoReplyText, setAutoReplyText] = useState(activeSession.autoReplyText || '');
  const [autoReplyDmOnly, setAutoReplyDmOnly] = useState(activeSession.autoReplyDmOnly !== false);
  const [autoReplyMentionsOnly, setAutoReplyMentionsOnly] = useState(activeSession.autoReplyMentionsOnly || false);
  const [autoReplyCooldown, setAutoReplyCooldown] = useState(activeSession.autoReplyCooldown || 15);

  const [autoTypingEnabled, setAutoTypingEnabled] = useState(activeSession.autoTypingEnabled || false);
  const [autoTypingChannelId, setAutoTypingChannelId] = useState(activeSession.autoTypingChannelId || '');

  const [autoReactEnabled, setAutoReactEnabled] = useState(activeSession.autoReactEnabled || false);
  const [autoReactEmoji, setAutoReactEmoji] = useState(activeSession.autoReactEmoji || '❤️');
  const [autoReactChannelId, setAutoReactChannelId] = useState(activeSession.autoReactChannelId || '');
  const [autoReactTargetUserId, setAutoReactTargetUserId] = useState(activeSession.autoReactTargetUserId || '');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState({ text: '', type: '' });

  // Update local state when selected session changes
  const handleSessionChange = (id) => {
    setSelectedSessionId(id);
    const s = sessions.find(item => item.id === id);
    if (s) {
      setAutoReplyEnabled(Boolean(s.autoReplyEnabled));
      setAutoReplyText(s.autoReplyText || '');
      setAutoReplyDmOnly(s.autoReplyDmOnly !== false);
      setAutoReplyMentionsOnly(Boolean(s.autoReplyMentionsOnly));
      setAutoReplyCooldown(s.autoReplyCooldown || 15);

      setAutoTypingEnabled(Boolean(s.autoTypingEnabled));
      setAutoTypingChannelId(s.autoTypingChannelId || '');

      setAutoReactEnabled(Boolean(s.autoReactEnabled));
      setAutoReactEmoji(s.autoReactEmoji || '❤️');
      setAutoReactChannelId(s.autoReactChannelId || '');
      setAutoReactTargetUserId(s.autoReactTargetUserId || '');
    }
  };

  const handleSave = async () => {
    if (!activeSession.id) return;
    setSaving(true);
    setStatusMsg({ text: '', type: '' });

    try {
      const res = await fetch(`/api/sessions/${activeSession.id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          autoReplyEnabled,
          autoReplyText,
          autoReplyDmOnly,
          autoReplyMentionsOnly,
          autoReplyCooldown: Number(autoReplyCooldown),
          autoTypingEnabled,
          autoTypingChannelId: autoTypingChannelId.trim(),
          autoReactEnabled,
          autoReactEmoji: autoReactEmoji.trim(),
          autoReactChannelId: autoReactChannelId.trim(),
          autoReactTargetUserId: autoReactTargetUserId.trim()
        })
      });

      if (res.ok) {
        setStatusMsg({ text: 'Đã lưu cấu hình Tự Động Hóa thành công!', type: 'success' });
        if (onRefreshSessions) onRefreshSessions();
      } else {
        const err = await res.json();
        setStatusMsg({ text: err.error || 'Lỗi khi lưu cấu hình', type: 'error' });
      }
    } catch (err) {
      setStatusMsg({ text: 'Lỗi mạng: ' + err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleApplyQuest = async (preset) => {
    if (!activeSession.id) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/sessions/${activeSession.id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rpcName: preset.name,
          rpcAppId: preset.appId,
          rpcType: 0,
          rpcDetails: 'Hoàn thành Discord Quest',
          rpcState: 'Đang chơi để nhận thưởng Quest 24/7',
          rpcTimeMode: 'live'
        })
      });

      if (res.ok) {
        setStatusMsg({ text: `Đã kích hoạt chế độ Quest [${preset.name}]! Token đang giả lập game để cày Quest.`, type: 'success' });
        if (onRefreshSessions) onRefreshSessions();
      }
    } catch (err) {
      setStatusMsg({ text: 'Lỗi: ' + err.message, type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc' }}>
            <Bot size={26} color="#38bdf8" />
            Tự Động Hóa & Tương Tác Discord
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
            Auto Reply (AFK Responder), Auto Typing liên tục, Auto Reactions emoji và Hỗ trợ cày Discord Quests.
          </p>
        </div>

        {/* Session Selector */}
        {sessions.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Chọn Token:</span>
            <select
              value={selectedSessionId || activeSession.id}
              onChange={(e) => handleSessionChange(e.target.value)}
              style={{
                background: 'rgba(10, 16, 28, 0.85)',
                color: '#f8fafc',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                borderRadius: '10px',
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                outline: 'none',
                boxShadow: '0 4px 16px rgba(0,0,0,0.4)',
                cursor: 'pointer'
              }}
            >
              {sessions.map(s => (
                <option key={s.id} value={s.id}>
                  {s.label || 'Token'} {s.username ? `(@${s.username})` : ''} - {s.state === 'online' ? '🟢 Online' : '⚪ Offline'}
                </option>
              ))}
            </select>
          </div>
        )}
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

      {/* Grid of Automation Features */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))', gap: '20px' }}>
        
        {/* Module 1: Auto Reply / AFK */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(56, 189, 248, 0.12)', color: '#38bdf8' }}>
                <MessageSquare size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#f8fafc' }}>Auto Reply (AFK Responder)</h3>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Tự động trả lời khi có tin nhắn DM hoặc Tag</span>
              </div>
            </div>
            <label style={{ position: 'relative', display: 'inline-block', width: '46px', height: '24px', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={autoReplyEnabled} 
                onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span style={{
                position: 'absolute', inset: 0, borderRadius: '24px',
                background: autoReplyEnabled ? '#38bdf8' : 'rgba(255,255,255,0.1)',
                transition: '0.2s ease',
                boxShadow: autoReplyEnabled ? '0 0 14px rgba(56,189,248,0.5)' : 'none'
              }}>
                <span style={{
                  position: 'absolute', height: '18px', width: '18px', left: autoReplyEnabled ? '24px' : '3px', bottom: '3px',
                  background: '#fff', borderRadius: '50%', transition: '0.2s ease'
                }} />
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Nội dung tin nhắn tự động rep:
              </label>
              <textarea 
                rows={3}
                value={autoReplyText}
                onChange={(e) => setAutoReplyText(e.target.value)}
                placeholder="Ví dụ: Hiện tại mình đang AFK / bận học, có gì nhắn lại sau nhé! (tdintasked auto)"
                style={{
                  width: '100%',
                  background: 'rgba(5, 8, 16, 0.65)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  color: '#f8fafc',
                  padding: '10px 14px',
                  fontSize: '13px',
                  resize: 'vertical',
                  outline: 'none',
                  transition: 'border-color 0.2s ease'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={autoReplyDmOnly} 
                  onChange={(e) => setAutoReplyDmOnly(e.target.checked)}
                />
                Chỉ trả lời Tin nhắn riêng (DM)
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#cbd5e1', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={autoReplyMentionsOnly} 
                  onChange={(e) => setAutoReplyMentionsOnly(e.target.checked)}
                />
                Chỉ trả lời khi được Tag (@mention)
              </label>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Clock size={16} color="#94a3b8" />
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Thời gian chờ rep cùng 1 người (Cooldown):</span>
              <input 
                type="number"
                min="3"
                max="3600"
                value={autoReplyCooldown}
                onChange={(e) => setAutoReplyCooldown(e.target.value)}
                style={{
                  width: '74px',
                  background: 'rgba(5, 8, 16, 0.65)',
                  border: '1px solid rgba(56, 189, 248, 0.3)',
                  borderRadius: '8px',
                  color: '#38bdf8',
                  padding: '5px 8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>giây</span>
            </div>
          </div>
        </div>

        {/* Module 2: Auto Typing & Activity */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(168, 85, 247, 0.12)', color: '#a855f7' }}>
                <Keyboard size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#f8fafc' }}>Auto Typing (Giữ trạng thái gõ phím)</h3>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Treo trạng thái "... đang gõ" liên tục</span>
              </div>
            </div>
            <label style={{ position: 'relative', display: 'inline-block', width: '46px', height: '24px', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={autoTypingEnabled} 
                onChange={(e) => setAutoTypingEnabled(e.target.checked)}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span style={{
                position: 'absolute', inset: 0, borderRadius: '24px',
                background: autoTypingEnabled ? '#a855f7' : 'rgba(255,255,255,0.1)',
                transition: '0.2s ease',
                boxShadow: autoTypingEnabled ? '0 0 14px rgba(168,85,247,0.5)' : 'none'
              }}>
                <span style={{
                  position: 'absolute', height: '18px', width: '18px', left: autoTypingEnabled ? '24px' : '3px', bottom: '3px',
                  background: '#fff', borderRadius: '50%', transition: '0.2s ease'
                }} />
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                ID Kênh Discord cần treo Typing:
              </label>
              <input 
                type="text"
                value={autoTypingChannelId}
                onChange={(e) => setAutoTypingChannelId(e.target.value)}
                placeholder="Ví dụ: 123456789012345678"
                style={{
                  width: '100%',
                  background: 'rgba(5, 8, 16, 0.65)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  color: '#f8fafc',
                  padding: '10px 14px',
                  fontSize: '13px',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)'
                }}
              />
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '6px', display: 'block' }}>
                Mẹo: Bật Developer Mode trong Discord, chuột phải vào kênh text channel và chọn "Copy Channel ID".
              </span>
            </div>
          </div>
        </div>

        {/* Module 3: Auto Reactions */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(251, 191, 36, 0.12)', color: '#fbbf24' }}>
                <Smile size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#f8fafc' }}>Auto Reactions (Thả cảm xúc)</h3>
                <span style={{ fontSize: '12px', color: '#94a3b8' }}>Tự động react icon vào tin nhắn mới</span>
              </div>
            </div>
            <label style={{ position: 'relative', display: 'inline-block', width: '46px', height: '24px', cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={autoReactEnabled} 
                onChange={(e) => setAutoReactEnabled(e.target.checked)}
                style={{ opacity: 0, width: 0, height: 0 }}
              />
              <span style={{
                position: 'absolute', inset: 0, borderRadius: '24px',
                background: autoReactEnabled ? '#fbbf24' : 'rgba(255,255,255,0.1)',
                transition: '0.2s ease',
                boxShadow: autoReactEnabled ? '0 0 14px rgba(251,191,36,0.5)' : 'none'
              }}>
                <span style={{
                  position: 'absolute', height: '18px', width: '18px', left: autoReactEnabled ? '24px' : '3px', bottom: '3px',
                  background: '#fff', borderRadius: '50%', transition: '0.2s ease'
                }} />
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '12px' }}>
              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  Emoji thả:
                </label>
                <input 
                  type="text"
                  value={autoReactEmoji}
                  onChange={(e) => setAutoReactEmoji(e.target.value)}
                  placeholder="❤️"
                  style={{
                    width: '100%',
                    background: 'rgba(5, 8, 16, 0.65)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    color: '#f8fafc',
                    padding: '10px 12px',
                    fontSize: '15px',
                    textAlign: 'center',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                  ID Kênh chỉ định (Để trống nếu mọi kênh):
                </label>
                <input 
                  type="text"
                  value={autoReactChannelId}
                  onChange={(e) => setAutoReactChannelId(e.target.value)}
                  placeholder="ID Channel (Tùy chọn)"
                  style={{
                    width: '100%',
                    background: 'rgba(5, 8, 16, 0.65)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '10px',
                    color: '#f8fafc',
                    padding: '10px 14px',
                    fontSize: '13px',
                    outline: 'none',
                    fontFamily: 'var(--font-mono)'
                  }}
                />
              </div>
            </div>

            <div>
              <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600, display: 'block', marginBottom: '6px' }}>
                Chỉ thả react theo User ID (Ví dụ: crush hoặc bạn bè):
              </label>
              <input 
                type="text"
                value={autoReactTargetUserId}
                onChange={(e) => setAutoReactTargetUserId(e.target.value)}
                placeholder="ID Người dùng (Để trống nếu thả cho mọi người)"
                style={{
                  width: '100%',
                  background: 'rgba(5, 8, 16, 0.65)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '10px',
                  color: '#f8fafc',
                  padding: '10px 14px',
                  fontSize: '13px',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)'
                }}
              />
            </div>
          </div>
        </div>

        {/* Module 4: Discord Quests Assistant */}
        <div className="glass-panel" style={{ padding: '24px', borderRadius: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <div style={{ padding: '8px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', color: '#10b981' }}>
              <Gamepad2 size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: '#f8fafc' }}>Hỗ Trợ Cày Discord Quests</h3>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Giả lập chơi game 15 phút để hoàn thành Quest nhận quà</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px' }}>
            {QUEST_PRESETS.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyQuest(p)}
                style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '12px',
                  padding: '12px 10px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  color: '#f8fafc',
                  transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(56, 189, 248, 0.4)';
                  e.currentTarget.style.background = 'rgba(56, 189, 248, 0.1)';
                  e.currentTarget.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ fontSize: '20px', marginBottom: '6px' }}>{p.icon}</div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#f8fafc' }}>{p.name}</div>
                <div style={{ fontSize: '10.5px', color: '#94a3b8', marginTop: '2px' }}>Kích hoạt Quest</div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Save Button Bar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '8px' }}>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="btn-neya btn-neya-primary"
          style={{ padding: '12px 32px', fontSize: '14px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <Save size={16} />
          {saving ? 'Đang lưu cấu hình…' : 'Lưu & Áp Dụng Tự Động Hóa'}
        </button>
      </div>
    </div>
  );
}
