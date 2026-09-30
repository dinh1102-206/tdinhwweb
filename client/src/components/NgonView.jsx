import React, { useState, useEffect } from 'react';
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
        alert('Vui lòng nhập Text Channel ID (ID kênh chat Discord)!');
        return;
      }
      if (!messageContent.trim()) {
        alert(spamType === 'tru' ? 'Vui lòng nhập nội dung tin nhắn trụ cần lặp lại!' : 'Vui lòng nhập hoặc tải danh sách câu ngôn!');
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

      setStatusMsg(action === 'start'
        ? `Đã lưu Backend và kích hoạt [${spamType === 'tru' ? 'Treo Trụ' : 'Treo Ngôn'}] cho TẤT CẢ (${sessions?.length || 0}) token!`
        : 'Đã dừng spam trên TẤT CẢ token!');

      if (onRefresh) onRefresh();
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      alert('Lỗi: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const activeSpamCount = sessions?.filter(s => s.spamming).length || 0;
  const totalTokens = sessions?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div className="pill-badge active" style={{ marginBottom: '6px' }}>
            <MessageSquare size={12} color="#00f2fe" /> HỆ THỐNG SPAM: TREO TRỤ &amp; TREO NGÔN
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f5f7fc' }}>
            Điều Khiển Treo Trụ &amp; Treo Ngôn Tập Trung
          </h3>
          <p style={{ fontSize: '13px', color: '#9ba4b5', marginTop: '2px' }}>
            Mỗi thao tác bắt đầu sẽ tự động chạy đồng loạt trên <strong>tất cả {totalTokens} token</strong> trong kho.
          </p>
        </div>

        <div className={`pill-badge ${activeSpamCount > 0 ? 'active' : ''}`}>
          <Radio size={12} color={activeSpamCount > 0 ? '#38ef7d' : '#9ba4b5'} />
          Đang chạy spam: <strong style={{ color: activeSpamCount > 0 ? '#38ef7d' : '#9ba4b5' }}>{activeSpamCount} / {totalTokens} token</strong>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '8px', background: 'rgba(56, 239, 125, 0.12)', border: '1px solid rgba(56, 239, 125, 0.35)', color: '#38ef7d', fontSize: '12px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#38ef7d" /> {statusMsg}
        </div>
      )}

      {/* Control Box: Áp dụng cho toàn bộ token */}
      <div className="glass-panel" style={{ padding: '24px' }}>
        {/* Mode Selector Tabs */}
        <div style={{ marginBottom: '20px' }}>
          <label className="neya-label" style={{ marginBottom: '8px' }}>
            Chọn hình thức spam
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {/* Mode 1: Treo Trụ */}
            <div 
              onClick={() => setSpamType('tru')}
              style={{
                padding: '14px 18px',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: spamType === 'tru' ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                border: spamType === 'tru' ? '1px solid rgba(0, 242, 254, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Pin size={16} color={spamType === 'tru' ? '#00f2fe' : '#9ba4b5'} />
                <span style={{ fontSize: '15px', fontWeight: 800, color: spamType === 'tru' ? '#00f2fe' : '#f5f7fc' }}>
                  1. Treo Trụ
                </span>
                {spamType === 'tru' && <span className="pill-badge active" style={{ fontSize: '9px', padding: '1px 6px' }}>ĐANG CHỌN</span>}
              </div>
              <p style={{ fontSize: '12px', color: '#9ba4b5', lineHeight: 1.5 }}>
                Spam <strong>1 tin nhắn cố định</strong> lặp lại. Các đoạn xuống dòng vẫn được gộp lại gửi thành <strong>1 tin nhắn duy nhất</strong>.
              </p>
            </div>

            {/* Mode 2: Treo Ngôn */}
            <div 
              onClick={() => setSpamType('ngon')}
              style={{
                padding: '14px 18px',
                borderRadius: '10px',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                background: spamType === 'ngon' ? 'rgba(0, 242, 254, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                border: spamType === 'ngon' ? '1px solid rgba(0, 242, 254, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Repeat size={16} color={spamType === 'ngon' ? '#00f2fe' : '#9ba4b5'} />
                <span style={{ fontSize: '15px', fontWeight: 800, color: spamType === 'ngon' ? '#00f2fe' : '#f5f7fc' }}>
                  2. Treo Ngôn
                </span>
                {spamType === 'ngon' && <span className="pill-badge active" style={{ fontSize: '9px', padding: '1px 6px' }}>ĐANG CHỌN</span>}
              </div>
              <p style={{ fontSize: '12px', color: '#9ba4b5', lineHeight: 1.5 }}>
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
            <label className="neya-label" style={{ margin: 0, color: '#00f2fe' }}>
              {spamType === 'tru' 
                ? 'Nội dung tin nhắn Trụ (Xuống dòng vẫn tính là 1 tin nhắn duy nhất) *' 
                : 'Danh sách câu Ngôn (Mỗi dòng 1 câu riêng biệt, xoay vòng) *'}
            </label>

            {spamType === 'ngon' && (
              <label className="btn-neya btn-neya-ghost" style={{ padding: '4px 10px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <UploadCloud size={12} color="#00f2fe" /> Nạp file ngôn (.txt)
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

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#616a7d', marginTop: '4px' }}>
            <span>
              {spamType === 'tru' 
                ? `Độ dài: ${messageContent.length}/2000 ký tự (Gửi nguyên khối)` 
                : `Đã nhập: ${messageContent.split('\n').filter(Boolean).length} câu (Xoay vòng từng dòng)`}
            </span>
            <span>Tự động thêm tiền tố <code style={{ color: '#00f2fe' }}># &gt;</code> và gắn tag cuối câu</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button 
            type="button"
            onClick={() => handleToggleSpamAll('start')}
            disabled={loading || totalTokens === 0}
            className="btn-neya btn-neya-cyan"
            style={{ padding: '10px 22px', fontSize: '13px' }}
          >
            <Play size={14} fill="currentColor" /> {loading ? 'Đang gửi lệnh...' : `Bắt đầu ${spamType === 'tru' ? 'Treo Trụ' : 'Treo Ngôn'} cho TẤT CẢ (${totalTokens} token)`}
          </button>

          <button 
            type="button"
            onClick={() => handleToggleSpamAll('stop')}
            disabled={loading || activeSpamCount === 0}
            className="btn-neya btn-neya-danger"
            style={{ padding: '10px 20px', fontSize: '13px' }}
          >
            <Square size={13} fill="currentColor" /> Dừng spam TẤT CẢ token
          </button>
        </div>
      </div>

      {/* Realtime Status Grid */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc', marginBottom: '14px' }}>
          TIẾN TRÌNH SPAM TỪNG TOKEN ({totalTokens})
        </h4>

        {totalTokens === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: '#9ba4b5' }}>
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
                  padding: '10px 14px',
                  background: 'rgba(255, 255, 255, 0.02)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '8px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span className="mono" style={{ fontSize: '10px', color: '#616a7d' }}>#{idx + 1}</span>
                  <img 
                    src={s.avatar || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                    alt="Avatar" 
                    style={{ width: '24px', height: '24px', borderRadius: '50%' }}
                  />
                  <div>
                    <div style={{ fontSize: '12px', fontWeight: 700, color: '#f5f7fc' }}>
                      {s.username || s.label}
                    </div>
                    <div style={{ fontSize: '10px', color: '#616a7d', maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {s.lastMessage || 'Đang chờ…'}
                    </div>
                  </div>
                </div>

                <span 
                  className="pill-badge" 
                  style={{ 
                    fontSize: '10px', 
                    padding: '2px 7px',
                    color: s.spamming ? '#ff4b4b' : '#9ba4b5',
                    borderColor: s.spamming ? 'rgba(255, 75, 75, 0.35)' : 'rgba(255,255,255,0.08)'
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
