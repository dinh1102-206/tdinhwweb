import React, { useState } from 'react';
import { useModal } from '../context/ModalContext';
import { 
  PlusCircle, 
  Sparkles, 
  Volume2, 
  MessageSquare, 
  RotateCw, 
  UploadCloud, 
  ArrowRight,
  Image as ImageIcon
} from 'lucide-react';

export default function AddTokensView({ onDone }) {
  const { toast } = useModal();
  const [formData, setFormData] = useState({
    tokens: '',
    label: 'tok',
    device: 'vr',
    status: 'online',
    customStatus: '',
    rpcName: '',
    rpcType: 0,
    rpcDetails: '',
    rpcState: '',
    rpcAppId: '',
    rpcLargeImage: '',
    rpcLargeText: '',
    rpcSmallImage: '',
    rpcSmallText: '',
    guildId: '',
    channelId: '',
    mute: true,
    deaf: true,
    spamType: 'tru',
    textChannelId: '',
    spamInterval: 8,
    tagIds: '',
    ngonText: '',
    rotateStatuses: '',
    rotateInterval: 30
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (field, val) => {
    setFormData(prev => ({ ...prev, [field]: val }));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target.result;
      handleChange('ngonText', content);
      toast(`Đã nạp file ngôn: ${file.name} (${content.split('\n').filter(Boolean).length} dòng)`, 'info');
    };
    reader.readAsText(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.tokens.trim()) {
      toast('Vui lòng nhập ít nhất 1 token!', 'warning');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add tokens');
      
      // Auto start created sessions safely in parallel
      if (Array.isArray(data.sessions) && data.sessions.length > 0) {
        await Promise.allSettled(
          data.sessions.map((s) => fetch(`/api/sessions/${s.id}/start`, { method: 'POST' }))
        );
      }

      toast(`Đã thêm và kích hoạt ${data.count || 1} session thành công!`, 'success');
      if (onDone) onDone();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel" style={{ padding: '32px', width: '100%', borderRadius: '20px' }}>
      <div className="pill-badge active" style={{ marginBottom: '10px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
        <PlusCircle size={13} /> THÊM TÀI KHOẢN MỚI
      </div>
      <h3 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '6px', color: '#f8fafc' }}>
        Khởi Tạo Session Đa Token
      </h3>
      <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '28px' }}>
        Paste danh sách token (mỗi dòng 1 token hoặc định dạng email:pass:token). Toàn bộ token sẽ được khởi tạo tự động.
      </p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Tokens Textarea */}
        <div>
          <label className="neya-label">Danh sách token (mỗi dòng 1 token) *</label>
          <textarea 
            className="neya-textarea" 
            rows={4}
            required
            value={formData.tokens}
            onChange={e => handleChange('tokens', e.target.value)}
            placeholder="paste_token_1&#10;paste_token_2&#10;hoặc username:password:token"
            style={{ fontFamily: 'monospace', fontSize: '13px' }}
          />
        </div>

        {/* Basic Settings */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          <div>
            <label className="neya-label">label tiền tố</label>
            <input className="neya-input" value={formData.label} onChange={e => handleChange('label', e.target.value)} placeholder="tok" />
          </div>

          <div>
            <label className="neya-label">thiết bị giả lập (device)</label>
            <select className="neya-select" value={formData.device} onChange={e => handleChange('device', e.target.value)}>
              <option value="vr">VR / Oculus Quest 2</option>
              <option value="desktop">Windows Desktop</option>
              <option value="mobile">Android Mobile</option>
              <option value="console">PlayStation 5</option>
              <option value="web">Chrome Web</option>
            </select>
          </div>

          <div>
            <label className="neya-label">trạng thái ban đầu</label>
            <select className="neya-select" value={formData.status} onChange={e => handleChange('status', e.target.value)}>
              <option value="online">Online (Sáng đèn)</option>
              <option value="idle">Idle (Chờ)</option>
              <option value="dnd">DND (Không làm phiền)</option>
              <option value="invisible">Invisible (Ẩn)</option>
            </select>
          </div>

          <div>
            <label className="neya-label">custom status text</label>
            <input className="neya-input" value={formData.customStatus} onChange={e => handleChange('customStatus', e.target.value)} placeholder="chilling with music..." />
          </div>
        </div>

        {/* RPC Section */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
          <div className="pill-badge active" style={{ marginBottom: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Sparkles size={13} /> RICH PRESENCE &amp; ẢNH HOẠT ĐỘNG
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
            <div>
              <label className="neya-label">tên game / app (rpc name)</label>
              <input className="neya-input" value={formData.rpcName} onChange={e => handleChange('rpcName', e.target.value)} placeholder="VD: Visual Studio Code, VRChat..." />
            </div>

            <div>
              <label className="neya-label">loại hoạt động (type)</label>
              <select className="neya-select" value={formData.rpcType} onChange={e => handleChange('rpcType', Number(e.target.value))}>
                <option value={0}>Playing (Đang chơi)</option>
                <option value={1}>Streaming (Trực tiếp)</option>
                <option value={2}>Listening (Đang nghe)</option>
                <option value={3}>Watching (Đang xem)</option>
                <option value={5}>Competing (Thi đấu)</option>
              </select>
            </div>

            <div>
              <label className="neya-label">chi tiết (details)</label>
              <input className="neya-input" value={formData.rpcDetails} onChange={e => handleChange('rpcDetails', e.target.value)} placeholder="Solo Queue..." />
            </div>

            <div>
              <label className="neya-label">trạng thái (state)</label>
              <input className="neya-input" value={formData.rpcState} onChange={e => handleChange('rpcState', e.target.value)} placeholder="In Lobby (1/5)..." />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginTop: '14px' }}>
            <div>
              <label className="neya-label">ảnh lớn (large image url/key)</label>
              <input className="neya-input" value={formData.rpcLargeImage} onChange={e => handleChange('rpcLargeImage', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className="neya-label">hover text ảnh lớn</label>
              <input className="neya-input" value={formData.rpcLargeText} onChange={e => handleChange('rpcLargeText', e.target.value)} placeholder="Tooltip ảnh lớn" />
            </div>
            <div>
              <label className="neya-label">ảnh nhỏ góc (small image url/key)</label>
              <input className="neya-input" value={formData.rpcSmallImage} onChange={e => handleChange('rpcSmallImage', e.target.value)} placeholder="https://..." />
            </div>
            <div>
              <label className="neya-label">hover text ảnh nhỏ</label>
              <input className="neya-input" value={formData.rpcSmallText} onChange={e => handleChange('rpcSmallText', e.target.value)} placeholder="Tooltip ảnh nhỏ" />
            </div>
          </div>
        </div>

        {/* Voice Hang Section */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
          <div className="pill-badge" style={{ marginBottom: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Volume2 size={13} /> VOICE HANG 24/7 (TỰ ĐỘNG VÀO PHÒNG)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div>
              <label className="neya-label">guild id (id máy chủ)</label>
              <input className="neya-input" value={formData.guildId} onChange={e => handleChange('guildId', e.target.value)} placeholder="ID Server Discord" />
            </div>

            <div>
              <label className="neya-label">voice channel id (id phòng voice)</label>
              <input className="neya-input" value={formData.channelId} onChange={e => handleChange('channelId', e.target.value)} placeholder="ID Voice Channel" />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', marginTop: '12px', fontSize: '13px', color: '#8b95a5' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input type="checkbox" checked={formData.mute} onChange={e => handleChange('mute', e.target.checked)} /> Mute micro (Tắt mic)
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
              <input type="checkbox" checked={formData.deaf} onChange={e => handleChange('deaf', e.target.checked)} /> Deaf tai nghe (Điếc)
            </label>
          </div>
        </div>

        {/* Spam Section */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
            <div className="pill-badge active" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <MessageSquare size={13} /> TREO TRỤ &amp; TREO NGÔN TỰ ĐỘNG
            </div>
            {formData.spamType === 'ngon' && (
              <label className="btn-neya btn-neya-ghost" style={{ padding: '4px 12px', fontSize: '11px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <UploadCloud size={12} /> Tải file ngôn (.txt)
                <input type="file" accept=".txt,text/plain" style={{ display: 'none' }} onChange={handleFileUpload} />
              </label>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '14px' }}>
            <div>
              <label className="neya-label">hình thức spam</label>
              <select 
                className="neya-select" 
                value={formData.spamType} 
                onChange={e => handleChange('spamType', e.target.value)}
              >
                <option value="tru">1. Treo Trụ (Lặp 1 tin nhắn, giữ xuống dòng)</option>
                <option value="ngon">2. Treo Ngôn (Xoay vòng câu theo dòng)</option>
              </select>
            </div>

            <div>
              <label className="neya-label">text channel id (kênh chat discord)</label>
              <input 
                className="neya-input" 
                value={formData.textChannelId} 
                onChange={e => handleChange('textChannelId', e.target.value)} 
                placeholder="ID kênh chat..."
              />
            </div>

            <div>
              <label className="neya-label">chu kỳ spam (giây, min 3s)</label>
              <input 
                type="number"
                min={3}
                className="neya-input" 
                value={formData.spamInterval} 
                onChange={e => handleChange('spamInterval', e.target.value)} 
              />
            </div>

            <div>
              <label className="neya-label">tag ids (cách nhau dấu cách)</label>
              <input 
                className="neya-input" 
                value={formData.tagIds} 
                onChange={e => handleChange('tagIds', e.target.value)} 
                placeholder="id1 id2"
              />
            </div>
          </div>

          <div>
            <label className="neya-label" style={{ color: '#38bdf8' }}>
              {formData.spamType === 'tru' 
                ? 'nội dung tin nhắn trụ (xuống dòng thoải mái, hệ thống gửi nguyên khối 1 tin nhắn)' 
                : 'danh sách câu ngôn (mỗi dòng 1 câu riêng biệt, gửi xoay vòng từng dòng)'}
            </label>
            <textarea 
              className="neya-textarea" 
              rows={formData.spamType === 'tru' ? 5 : 3}
              value={formData.ngonText}
              onChange={e => handleChange('ngonText', e.target.value)}
              placeholder={formData.spamType === 'tru' 
                ? "VD:\nTHÔNG BÁO TỔ CHỨC EVENT\nThời gian: 20:00 tối nay\nTham gia tại phòng voice Lounge 01" 
                : "câu 1&#10;câu 2&#10;câu 3"}
              style={{ fontFamily: 'monospace', fontSize: '13px' }}
            />
          </div>
        </div>

        {/* Rotate Statuses */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '20px' }}>
          <div className="pill-badge" style={{ marginBottom: '14px', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <RotateCw size={13} /> XOAY TRẠNG THÁI (STATUS ROTATION)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '14px' }}>
            <div>
              <label className="neya-label">danh sách status xoay vòng (cách nhau bởi dấu phẩy)</label>
              <input 
                className="neya-input" 
                value={formData.rotateStatuses} 
                onChange={e => handleChange('rotateStatuses', e.target.value)} 
                placeholder="online,idle,dnd"
              />
            </div>
            <div>
              <label className="neya-label">chu kỳ xoay (giây, min 5s)</label>
              <input 
                type="number"
                min={5}
                className="neya-input" 
                value={formData.rotateInterval} 
                onChange={e => handleChange('rotateInterval', e.target.value)} 
              />
            </div>
          </div>
        </div>

        {/* Submit */}
        <button 
          type="submit" 
          disabled={loading}
          className="btn-neya btn-neya-primary glow-effect" 
          style={{ width: '100%', marginTop: '12px', padding: '15px', fontSize: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          {loading ? 'Đang khởi tạo các session...' : <>Khởi tạo + Kích hoạt chạy ngay 24/7 <ArrowRight size={16} /></>}
        </button>
      </form>
    </div>
  );
}
