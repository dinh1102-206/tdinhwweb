import React, { useState, useEffect } from 'react';
import { useModal } from '../context/ModalContext';
import { 
  Pin, 
  Repeat, 
  Play, 
  Square, 
  Save, 
  UploadCloud, 
  MessageSquare, 
  Zap, 
  CheckCircle2, 
  Radio 
} from 'lucide-react';

export default function NgonView({ sessions, onRefresh }) {
  const { toast } = useModal();
  const [spamType, setSpamType] = useState('tru'); // 'tru' or 'ngon'
  const [textChannelId, setTextChannelId] = useState('');
  const [spamInterval, setSpamInterval] = useState(8);
  const [tagIds, setTagIds] = useState('');
  const [messageContent, setMessageContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // Tự động load cấu hình Treo Trụ & Ngôn đã lưu từ Backend
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          if (data.config.spamType) setSpamType(data.config.spamType);
          if (data.config.textChannelId) setTextChannelId(data.config.textChannelId);
          if (data.config.spamInterval) setSpamInterval(data.config.spamInterval);
          if (data.config.tagIds) setTagIds(data.config.tagIds);
          if (data.config.messageContent) setMessageContent(data.config.messageContent);
        }
      })
      .catch(() => {});
  }, []);

  // Handle uploading .txt file for sentences
  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      setMessageContent(content);
      const lineCount = content.split('\n').filter(Boolean).length;
      setStatusMsg(`Đã tải file thành công: ${file.name} (${lineCount} câu ngôn)`);
      setTimeout(() => setStatusMsg(''), 4000);
    };
    reader.readAsText(file);
  };

  const getPayload = (action) => {
    const payload = {
      spamType,
      textChannelId: textChannelId.trim(),
      spamInterval: Math.max(3, Number(spamInterval) || 8),
      tagIds: tagIds.trim(),
      messageContent: messageContent.trim()
    };

    if (spamType === 'tru') {
      // Treo trụ: 1 tin nhắn duy nhất, giữ nguyên xuống dòng, lặp đi lặp lại
      payload.truText = messageContent.trim();
      payload.ngonLines = [messageContent.trim()];
    } else {
      // Treo ngôn: lấy theo từng dòng, xoay vòng các câu khác nhau
      payload.truText = messageContent.trim();
      payload.ngonLines = messageContent.split(/\n/).map(l => l.trim()).filter(Boolean);
    }

    if (action) payload.action = action;
    return payload;
  };

  // Kích hoạt hoặc Dừng Spam cho TẤT CẢ Token và LƯU BACKEND
  const handleToggleSpamAll = async (action) => {
    if (action === 'start') {
      if (!textChannelId.trim()) {
        toast('Vui lòng nhập Text Channel ID (ID kênh chat Discord)!', 'warning');
        return;
      }
      if (!messageContent.trim()) {
        toast(spamType === 'tru' ? 'Vui lòng nhập nội dung tin nhắn trụ cần lặp lại!' : 'Vui lòng nhập hoặc tải danh sách câu ngôn!', 'warning');
        return;
      }
    }

    setLoading(true);
    setStatusMsg('');
    try {
      const payload = getPayload(action);

      // 1. Lưu cấu hình cố định vào Backend
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          spamType,
          textChannelId: textChannelId.trim(),
          spamInterval: Math.max(3, Number(spamInterval) || 8),
          tagIds: tagIds.trim(),
          messageContent: messageContent.trim()
        })
      });

      // 2. Cập nhật cấu hình cho toàn bộ token
      if (action === 'start') {
        await fetch('/api/sessions/update-all', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
      }

      // 3. Gửi lệnh start/stop đồng loạt
      const res = await fetch('/api/sessions/spam-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (!res.ok) throw new Error('Thao tác thất bại');

      const msg = action === 'start'
        ? `Đã lưu Backend và kích hoạt [${spamType === 'tru' ? 'Treo Trụ' : 'Treo Ngôn'}] cho TẤT CẢ (${sessions?.length || 0}) token!`
        : 'Đã dừng spam trên TẤT CẢ token!';
      setStatusMsg(msg);
      toast(msg, 'success');

      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const activeSpamCount = sessions?.filter(s => s.spamming).length || 0;
  const totalTokens = sessions?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#38bdf8', boxShadow: '0 0 10px #38bdf8' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              High-Frequency Dispatch Engine
            </span>
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
            Điều Khiển Treo Trụ &amp; Treo Ngôn Tập Trung
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '3px' }}>
            Mỗi thao tác bắt đầu sẽ tự động chạy đồng loạt trên <strong>tất cả {totalTokens} token</strong> trong kho.
          </p>
        </div>

        <div className="telemetry-stat-chip" style={{ 
          fontSize: '12.5px', 
          padding: '6px 14px', 
          borderColor: activeSpamCount > 0 ? 'rgba(244, 63, 94, 0.35)' : 'rgba(255, 255, 255, 0.08)',
          background: activeSpamCount > 0 ? 'rgba(244, 63, 94, 0.12)' : 'rgba(255, 255, 255, 0.04)',
          color: activeSpamCount > 0 ? '#f43f5e' : '#94a3b8'
        }}>
          <Radio size={14} color={activeSpamCount > 0 ? '#f43f5e' : '#94a3b8'} />
          Đang chạy spam: <strong style={{ color: activeSpamCount > 0 ? '#f43f5e' : '#f8fafc' }}>{activeSpamCount} / {totalTokens} token</strong>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#10b981" /> {statusMsg}
        </div>
      )}

      {/* Control Box: Áp dụng cho toàn bộ token */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        {/* Mode Selector Tabs */}
        <div style={{ marginBottom: '20px' }}>
          <label className="neya-label" style={{ marginBottom: '8px' }}>
            Chọn hình thức hoạt động
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {/* Mode 1: Treo Trụ */}
            <div 
              onClick={() => setSpamType('tru')}
              style={{
                padding: '16px 20px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: spamType === 'tru' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: spamType === 'tru' ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: spamType === 'tru' ? '0 0 20px rgba(56, 189, 248, 0.15)' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Pin size={16} color={spamType === 'tru' ? '#38bdf8' : '#94a3b8'} />
                <span style={{ fontSize: '15px', fontWeight: 800, color: spamType === 'tru' ? '#38bdf8' : '#f8fafc' }}>
                  1. Treo Trụ
                </span>
                {spamType === 'tru' && <span className="pill-badge active" style={{ fontSize: '9px', padding: '1px 6px' }}>ĐANG CHỌN</span>}
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                Spam <strong>1 tin nhắn cố định</strong> lặp lại. Các đoạn xuống dòng vẫn được gộp lại gửi thành <strong>1 tin nhắn duy nhất</strong>.
              </p>
            </div>

            {/* Mode 2: Treo Ngôn */}
            <div 
              onClick={() => setSpamType('ngon')}
              style={{
                padding: '16px 20px',
                borderRadius: '12px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: spamType === 'ngon' ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: spamType === 'ngon' ? '1px solid rgba(56, 189, 248, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: spamType === 'ngon' ? '0 0 20px rgba(56, 189, 248, 0.15)' : 'none'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <Repeat size={16} color={spamType === 'ngon' ? '#38bdf8' : '#94a3b8'} />
                <span style={{ fontSize: '15px', fontWeight: 800, color: spamType === 'ngon' ? '#38bdf8' : '#f8fafc' }}>
                  2. Treo Ngôn
                </span>
                {spamType === 'ngon' && <span className="pill-badge active" style={{ fontSize: '9px', padding: '1px 6px' }}>ĐANG CHỌN</span>}
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                Lấy danh sách <strong>theo từng dòng</strong>, mỗi chu kỳ gửi một <strong>câu khác nhau</strong> xoay vòng lần lượt.
              </p>
            </div>
          </div>
        </div>

        {/* Inputs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px', marginBottom: '16px' }}>
          <div>
            <label className="neya-label">Text Channel ID (ID Kênh Chat) *</label>
            <input 
              className="neya-input mono" 
              value={textChannelId}
              onChange={e => setTextChannelId(e.target.value)}
              placeholder="VD: 120539129482910492"
            />
          </div>

          <div>
            <label className="neya-label">Chu kỳ lặp lại (Giây / Tin, Tối thiểu 3s)</label>
            <input 
              type="number"
              min={3}
              className="neya-input mono" 
              value={spamInterval}
              onChange={e => setSpamInterval(e.target.value)}
            />
          </div>

          <div>
            <label className="neya-label">Tag IDs (Danh sách ID người cần tag)</label>
            <input 
              className="neya-input mono" 
              value={tagIds}
              onChange={e => setTagIds(e.target.value)}
              placeholder="id1 id2 id3 (cách nhau dấu cách)"
            />
          </div>
        </div>

        {/* Textarea Content */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label className="neya-label" style={{ margin: 0, color: '#38bdf8' }}>
              {spamType === 'tru' 
                ? 'Nội dung tin nhắn Trụ (Xuống dòng vẫn tính là 1 tin nhắn duy nhất) *' 
                : 'Danh sách câu Ngôn (Mỗi dòng 1 câu riêng biệt, xoay vòng) *'}
            </label>

            {spamType === 'ngon' && (
              <label className="btn-neya btn-glow-ghost" style={{ padding: '4px 12px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', borderRadius: '8px' }}>
                <UploadCloud size={12} color="#38bdf8" /> Nạp file ngôn (.txt)
                <input 
                  type="file" 
                  accept=".txt,text/plain" 
                  style={{ display: 'none' }}
                  onChange={handleFileUpload}
                />
              </label>
            )}
          </div>

          <textarea 
            rows={spamType === 'tru' ? 6 : 5}
            className="neya-textarea mono"
            value={messageContent}
            onChange={e => setMessageContent(e.target.value)}
            placeholder={spamType === 'tru'
              ? "Nhập nguyên đoạn tin nhắn trụ tại đây (xuống dòng thoải mái, hệ thống sẽ gửi nguyên đoạn này thành 1 tin nhắn duy nhất):&#10;&#10;THÔNG BÁO TỔ CHỨC EVENT&#10;• Thời gian: 20:00 tối nay&#10;• Địa điểm: Kênh voice Lounge 01&#10;• Phần thưởng: 500 Credit"
              : "alo các con gà&#10;anh em đâu hết rồi&#10;chào buổi tối mọi người&#10;vào voice đê anh em ơi"
            }
            style={{ fontSize: '12px' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
            <span>
              {spamType === 'tru' 
                ? `Độ dài: ${messageContent.length}/2000 ký tự (Gửi nguyên khối)` 
                : `Đã nhập: ${messageContent.split('\n').filter(Boolean).length} câu (Xoay vòng từng dòng)`}
            </span>
            <span>Tự động thêm tiền tố <code style={{ color: '#38bdf8' }}># &gt;</code> và gắn tag cuối câu</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            type="button"
            onClick={() => handleToggleSpamAll('start')}
            disabled={loading || totalTokens === 0}
            className="btn-neya btn-pill btn-glow-primary"
            style={{ padding: '9px 24px', fontSize: '13px', gap: '8px' }}
          >
            <Play size={14} fill="currentColor" /> {loading ? 'Đang gửi lệnh...' : `Bắt đầu ${spamType === 'tru' ? 'Treo Trụ' : 'Treo Ngôn'} cho TẤT CẢ (${totalTokens} token)`}
          </button>

          <button 
            type="button"
            onClick={() => handleToggleSpamAll('stop')}
            disabled={loading || activeSpamCount === 0}
            className="btn-neya btn-neya-danger"
            style={{ padding: '9px 20px', fontSize: '13px', borderRadius: '10px' }}
          >
            <Square size={13} fill="currentColor" /> Dừng spam TẤT CẢ token
          </button>
        </div>
      </div>

      {/* Realtime Status Grid */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc', marginBottom: '14px' }}>
          TIẾN TRÌNH SPAM TỪNG TOKEN ({totalTokens})
        </h4>

        {totalTokens === 0 ? (
          <div style={{ padding: '28px', textAlign: 'center', color: '#94a3b8' }}>
            Chưa có token nào. Vui lòng vào mục "Kho Token" để nạp danh sách token trước.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
            {sessions.map((s, idx) => (
              <div 
                key={s.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 14px',
                  background: 'rgba(11, 16, 28, 0.78)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: s.spamming ? '1px solid rgba(244, 63, 94, 0.4)' : '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  boxShadow: s.spamming ? '0 4px 18px rgba(244, 63, 94, 0.15)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span className="mono" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600 }}>#{idx + 1}</span>
                  <img 
                    src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                    alt="Avatar" 
                    style={{ 
                      width: '28px', 
                      height: '28px', 
                      borderRadius: '8px',
                      border: s.spamming ? '1px solid rgba(244, 63, 94, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)'
                    }}
                  />
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                      {s.username || s.label}
                    </div>
                    <div style={{ fontSize: '10.5px', color: '#94a3b8', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.lastMessage || 'Đang chờ…'}
                    </div>
                  </div>
                </div>

                <span 
                  className="pill-badge" 
                  style={{ 
                    fontSize: '10.5px', 
                    padding: '3px 8px',
                    borderRadius: '7px',
                    color: s.spamming ? '#f43f5e' : '#94a3b8',
                    background: s.spamming ? 'rgba(244, 63, 94, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                    borderColor: s.spamming ? 'rgba(244, 63, 94, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                    fontWeight: 600
                  }}
                >
                  {s.spamming ? '● Đang Spam' : '○ Đã Dừng'}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
