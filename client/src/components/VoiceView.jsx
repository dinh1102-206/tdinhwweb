import React, { useState, useEffect } from 'react';
import { 
  Volume2, 
  Radio, 
  Square, 
  Play, 
  MicOff, 
  Headphones, 
  CheckCircle2, 
  AlertCircle, 
  Save,
  Clock,
  Shield,
  Coffee,
  RotateCcw,
  Sparkles
} from 'lucide-react';
import { useModal } from '../context/ModalContext';

export default function VoiceView({ sessions, onRefresh }) {
  const { confirm, toast } = useModal();
  const [guildId, setGuildId] = useState('');
  const [channelId, setChannelId] = useState('');
  const [mute, setMute] = useState(true);
  const [deaf, setDeaf] = useState(true);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  // --- OPTION 3: SMART SLEEP TIMER & HUMANIZED CYCLE ---
  const [sleepTimerOption, setSleepTimerOption] = useState(() => {
    return localStorage.getItem('neya_voice_sleep_mode') || 'none';
  });
  const [customSleepMinutes, setCustomSleepMinutes] = useState(60);
  const [sleepSecondsLeft, setSleepSecondsLeft] = useState(null);

  const [humanCycleEnabled, setHumanCycleEnabled] = useState(() => {
    return localStorage.getItem('neya_voice_human_cycle') === 'true';
  });
  const [stayMinutes, setStayMinutes] = useState(240); // 4 tiếng
  const [restMinutes, setRestMinutes] = useState(10);  // 10 phút nghỉ
  const [cyclePhase, setCyclePhase] = useState('active'); // 'active' | 'resting'
  const [cycleSecondsLeft, setCycleSecondsLeft] = useState(240 * 60);

  const formatTimer = (sec) => {
    if (sec == null || sec < 0) return '00:00:00';
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Đếm ngược Hẹn Giờ Tắt (Sleep Timer)
  // LƯU Ý: side effect (fetch/toast) KHÔNG được đặt trong updater của setState —
  // React StrictMode gọi updater 2 lần nên trước đây lệnh rời voice bị gửi trùng.
  useEffect(() => {
    if (sleepSecondsLeft === null || sleepSecondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSleepSecondsLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(interval);
  }, [sleepSecondsLeft]);

  // Bộ đếm về 0 => thực hiện hành động (tách riêng khỏi updater)
  useEffect(() => {
    if (sleepSecondsLeft !== 0) return;
    setSleepSecondsLeft(null);
    fetch('/api/sessions/voice-all', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'leave' })
    })
      .then(() => {
        if (onRefresh) onRefresh();
        toast('⏰ Hết giờ hẹn (Sleep Timer)! Đã tự động cho toàn bộ token rời Voice.', 'info');
      })
      .catch(() => {});
  }, [sleepSecondsLeft]);

  // Đếm ngược chu kỳ Anti-Ban
  useEffect(() => {
    if (!humanCycleEnabled || !guildId || !channelId) return;
    if (cyclePhase === 'idle') return; // đã "rời tất cả" thì không tự vào lại
    const interval = setInterval(() => {
      setCycleSecondsLeft((prev) => (prev === null ? null : Math.max(0, prev - 1)));
    }, 1000);
    return () => clearInterval(interval);
  }, [humanCycleEnabled, cyclePhase, guildId, channelId]);

  // Vòng lặp Anti-Ban Mô Phỏng Người Dùng Thật (side effect nằm ngoài updater)
  useEffect(() => {
    if (!humanCycleEnabled || !guildId || !channelId) return;
    if (cyclePhase === 'idle') return;
    if (cycleSecondsLeft !== 0) return;

    if (cyclePhase === 'active') {
      fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leave' })
      })
        .then(() => {
          if (onRefresh) onRefresh();
          toast(`☕ Chu kỳ mô phỏng: Đang tạm nghỉ ${restMinutes} phút để tránh bị Discord nghi ngờ!`, 'info');
        })
        .catch(() => {});
      setCyclePhase('resting');
      setCycleSecondsLeft(restMinutes * 60);
    } else {
      fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          guildId: guildId.trim(),
          channelId: channelId.trim(),
          mute,
          deaf
        })
      })
        .then(() => {
          if (onRefresh) onRefresh();
          toast('🟢 Chu kỳ mô phỏng: Hết giờ giải lao, đã tự động vào lại Voice!', 'success');
        })
        .catch(() => {});
      setCyclePhase('active');
      setCycleSecondsLeft(stayMinutes * 60);
    }
  }, [cycleSecondsLeft, cyclePhase, humanCycleEnabled, guildId, channelId, mute, deaf, stayMinutes, restMinutes]);

  // Tự động load cấu hình đã lưu từ Backend
  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        if (data.ok && data.config) {
          if (data.config.guildId) setGuildId(data.config.guildId);
          if (data.config.channelId) setChannelId(data.config.channelId);
          if (data.config.mute !== undefined) setMute(data.config.mute);
          if (data.config.deaf !== undefined) setDeaf(data.config.deaf);
        }
      })
      .catch(() => {});
  }, []);

  // Áp dụng treo voice cho TẤT CẢ token và LƯU BACKEND
  const handleJoinAll = async (e) => {
    if (e) e.preventDefault();
    if (!guildId.trim() || !channelId.trim()) {
      toast('Vui lòng nhập đầy đủ Server ID (Guild ID) và Voice Channel ID!', 'warning');
      return;
    }

    setLoading(true);
    setStatusMsg('');
    try {
      // 1. Lưu cấu hình cố định vào Backend
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guildId: guildId.trim(),
          channelId: channelId.trim(),
          mute,
          deaf
        })
      });

      // 2. Kích hoạt tham gia voice cho tất cả token
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          guildId: guildId.trim(),
          channelId: channelId.trim(),
          mute,
          deaf
        })
      });
      if (!res.ok) throw new Error('Thao tác thất bại');

      // Khởi động Sleep Timer nếu được kích hoạt
      if (sleepTimerOption !== 'none') {
        let secs = 3600;
        if (sleepTimerOption === '2h') secs = 7200;
        else if (sleepTimerOption === '4h') secs = 14400;
        else if (sleepTimerOption === '8h') secs = 28800;
        else if (sleepTimerOption === 'custom') secs = (Number(customSleepMinutes) || 60) * 60;
        setSleepSecondsLeft(secs);
      } else {
        setSleepSecondsLeft(null);
      }

      // Khởi động chu kỳ Anti-Ban nếu bật
      if (humanCycleEnabled) {
        setCyclePhase('active');
        setCycleSecondsLeft(stayMinutes * 60);
      }

      const msg = `Đã kết nối Voice thành công cho TẤT CẢ (${sessions?.length || 0}) token!`;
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

  // Cho TẤT CẢ token rời voice
  const handleLeaveAll = async () => {
    const ok = await confirm({
      title: 'Rời Phòng Voice',
      message: 'Bạn có chắc chắn muốn cho TẤT CẢ các token đang treo voice ngắt kết nối và rời khỏi phòng thoại không?',
      confirmText: 'Rời Phòng Voice',
      cancelText: 'Huỷ Bỏ',
      danger: true
    });
    if (!ok) return;

    setLoading(true);
    setStatusMsg('');
    try {
      const res = await fetch('/api/sessions/voice-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'leave' })
      });
      if (!res.ok) throw new Error('Thao tác thất bại');
      
      // Hủy đồng hồ hẹn giờ và chu kỳ
      setSleepSecondsLeft(null);
      setCyclePhase('idle');

      toast('Đã cho TẤT CẢ token rời phòng voice thành công!', 'success');
      if (onRefresh) onRefresh();
    } catch (err) {
      toast('Lỗi: ' + err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const connectedCount = sessions?.filter(s => s.voiceState === 'connected').length || 0;
  const totalTokens = sessions?.length || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* Header Info */}
      <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }} />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#10b981', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Persistent Voice Hang System
            </span>
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc' }}>
            Tự Động Treo Voice 24/7 Toàn Bộ Token (Miễn Phí)
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '3px' }}>
            Chỉ cần nhập ID một lần duy nhất — toàn bộ token trong kho sẽ đồng loạt tham gia phòng voice và duy trì kết nối 24/7 vĩnh viễn.
          </p>
        </div>

        <div className="telemetry-stat-chip" style={{ 
          fontSize: '12.5px', 
          padding: '6px 14px', 
          borderColor: connectedCount > 0 ? 'rgba(16, 185, 129, 0.35)' : 'rgba(255, 255, 255, 0.08)',
          background: connectedCount > 0 ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255, 255, 255, 0.04)',
          color: connectedCount > 0 ? '#10b981' : '#94a3b8'
        }}>
          <Radio size={14} color={connectedCount > 0 ? '#10b981' : '#94a3b8'} />
          Đang trong voice: <strong style={{ color: connectedCount > 0 ? '#10b981' : '#f8fafc' }}>{connectedCount} / {totalTokens} token</strong>
        </div>
      </div>

      {statusMsg && (
        <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', color: '#10b981', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={14} color="#10b981" /> {statusMsg}
        </div>
      )}

      {/* Control Panel: Áp dụng cho TẤT CẢ Token */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <form onSubmit={handleJoinAll}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px', marginBottom: '18px' }}>
            <div>
              <label className="neya-label">Server ID (Guild ID) *</label>
              <input 
                type="text" 
                className="neya-input mono" 
                value={guildId}
                onChange={e => setGuildId(e.target.value)}
                placeholder="VD: 120539129482910492"
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                ID của máy chủ Discord chứa kênh voice
              </span>
            </div>

            <div>
              <label className="neya-label">Voice Channel ID (Kênh Thoại) *</label>
              <input 
                type="text" 
                className="neya-input mono" 
                value={channelId}
                onChange={e => setChannelId(e.target.value)}
                placeholder="VD: 120539129482910499"
                required
              />
              <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                ID của kênh thoại cần treo 24/7
              </span>
            </div>
          </div>

          {/* Tùy chọn Mute / Deafen */}
          <div style={{ display: 'flex', gap: '14px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '9px', 
              cursor: 'pointer', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: '#f8fafc',
              padding: '8px 14px',
              borderRadius: '10px',
              background: mute ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: mute ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.18s ease'
            }}>
              <input 
                type="checkbox" 
                checked={mute} 
                onChange={e => setMute(e.target.checked)} 
                style={{ width: '15px', height: '15px', accentColor: '#38bdf8' }}
              />
              <MicOff size={14} color={mute ? "#38bdf8" : "#94a3b8"} />
              Tắt mic (Self Mute)
            </label>

            <label style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '9px', 
              cursor: 'pointer', 
              fontSize: '13px', 
              fontWeight: 500, 
              color: '#f8fafc',
              padding: '8px 14px',
              borderRadius: '10px',
              background: deaf ? 'rgba(56, 189, 248, 0.1)' : 'rgba(255, 255, 255, 0.03)',
              border: deaf ? '1px solid rgba(56, 189, 248, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.18s ease'
            }}>
              <input 
                type="checkbox" 
                checked={deaf} 
                onChange={e => setDeaf(e.target.checked)} 
                style={{ width: '15px', height: '15px', accentColor: '#38bdf8' }}
              />
              <Headphones size={14} color={deaf ? "#38bdf8" : "#94a3b8"} />
              Tắt tai nghe (Self Deafen)
            </label>
          </div>

          {/* OPTION 3: HẸN GIỜ TẮT & CHU KỲ MÔ PHỎNG NGƯỜI THẬT */}
          <div style={{
            padding: '16px 18px',
            borderRadius: '14px',
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} color="#38bdf8" />
                <span style={{ fontSize: '13.5px', fontWeight: 700, color: '#f8fafc' }}>
                  Hẹn Giờ Tắt (Sleep Timer) &amp; Chu Kỳ Chống Ban Người Thật
                </span>
              </div>

              {/* Realtime Badges */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {sleepSecondsLeft !== null && (
                  <span style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono, monospace)',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    background: 'rgba(56, 189, 248, 0.15)',
                    border: '1px solid rgba(56, 189, 248, 0.35)',
                    color: '#38bdf8',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    <Clock size={11} /> Tự tắt sau: {formatTimer(sleepSecondsLeft)}
                  </span>
                )}

                {humanCycleEnabled && (
                  <span style={{
                    fontSize: '11px',
                    fontFamily: 'var(--font-mono, monospace)',
                    fontWeight: 700,
                    padding: '3px 10px',
                    borderRadius: '999px',
                    background: cyclePhase === 'active' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                    border: cyclePhase === 'active' ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(245, 158, 11, 0.35)',
                    color: cyclePhase === 'active' ? '#10b981' : '#f59e0b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}>
                    {cyclePhase === 'active' ? <Radio size={11} /> : <Coffee size={11} />}
                    {cyclePhase === 'active' ? `Mô phỏng treo (${formatTimer(cycleSecondsLeft)} nghỉ)` : `Đang nghỉ (${formatTimer(cycleSecondsLeft)} vào)`}
                  </span>
                )}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px' }}>
              {/* Box A: Hẹn Giờ Tự Tắt (Sleep Timer) */}
              <div>
                <label className="neya-label">Hẹn Giờ Tự Rời Voice</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select
                    className="neya-select"
                    value={sleepTimerOption}
                    onChange={e => {
                      setSleepTimerOption(e.target.value);
                      localStorage.setItem('neya_voice_sleep_mode', e.target.value);
                      if (e.target.value === 'none') {
                        setSleepSecondsLeft(null);
                      } else {
                        let secs = 3600;
                        if (e.target.value === '2h') secs = 7200;
                        else if (e.target.value === '4h') secs = 14400;
                        else if (e.target.value === '8h') secs = 28800;
                        else if (e.target.value === 'custom') secs = (Number(customSleepMinutes) || 60) * 60;
                        setSleepSecondsLeft(secs);
                      }
                    }}
                    style={{ fontSize: '12px', flex: 1 }}
                  >
                    <option value="none">Treo vĩnh viễn (Không hẹn giờ)</option>
                    <option value="1h">Tự tắt sau 1 Tiếng</option>
                    <option value="2h">Tự tắt sau 2 Tiếng</option>
                    <option value="4h">Tự tắt sau 4 Tiếng</option>
                    <option value="8h">Tự tắt sau 8 Tiếng</option>
                    <option value="custom">Tự chọn thời gian (phút)</option>
                  </select>

                  {sleepTimerOption === 'custom' && (
                    <input
                      type="number"
                      min="1"
                      className="neya-input mono"
                      value={customSleepMinutes}
                      onChange={e => {
                        const val = Math.max(1, Number(e.target.value) || 1);
                        setCustomSleepMinutes(val);
                        setSleepSecondsLeft(val * 60);
                      }}
                      style={{ width: '80px', fontSize: '12px' }}
                      title="Số phút"
                      placeholder="Phút"
                    />
                  )}
                </div>
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Tự động gọi lệnh rời toàn bộ voice khi đồng hồ đếm ngược kết thúc
                </span>
              </div>

              {/* Box B: Humanized Anti-Ban Cycling */}
              <div>
                <label className="neya-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Mô Phỏng Người Thật (Humanized Cycle)</span>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer', margin: 0 }}>
                    <input
                      type="checkbox"
                      checked={humanCycleEnabled}
                      onChange={e => {
                        setHumanCycleEnabled(e.target.checked);
                        localStorage.setItem('neya_voice_human_cycle', e.target.checked ? 'true' : 'false');
                        if (e.target.checked) {
                          setCyclePhase('active');
                          setCycleSecondsLeft(stayMinutes * 60);
                          toast('Đã kích hoạt chu kỳ mô phỏng người thật chống ban', 'success');
                        } else {
                          setCyclePhase('idle');
                        }
                      }}
                      style={{ accentColor: '#10b981', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '11px', color: humanCycleEnabled ? '#10b981' : '#64748b', fontWeight: 600 }}>
                      {humanCycleEnabled ? 'ĐANG BẬT' : 'TẮT'}
                    </span>
                  </label>
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                    <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap' }}>Treo:</span>
                    <input
                      type="number"
                      min="10"
                      disabled={!humanCycleEnabled}
                      className="neya-input mono"
                      value={stayMinutes}
                      onChange={e => setStayMinutes(Math.max(10, Number(e.target.value) || 60))}
                      style={{ fontSize: '11px', padding: '2px 6px', height: '24px' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b' }}>phút</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(255, 255, 255, 0.03)', padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(255, 255, 255, 0.06)' }}>
                    <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap' }}>Nghỉ:</span>
                    <input
                      type="number"
                      min="1"
                      disabled={!humanCycleEnabled}
                      className="neya-input mono"
                      value={restMinutes}
                      onChange={e => setRestMinutes(Math.max(1, Number(e.target.value) || 5))}
                      style={{ fontSize: '11px', padding: '2px 6px', height: '24px' }}
                    />
                    <span style={{ fontSize: '11px', color: '#64748b' }}>phút</span>
                  </div>
                </div>
                <span style={{ fontSize: '11px', color: '#64748b', marginTop: '4px', display: 'block' }}>
                  Tự động out voice 5-10 phút sau mỗi 4 tiếng rồi tự vào lại, giảm nguy cơ rate limit
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <button 
              type="submit" 
              disabled={loading || totalTokens === 0}
              className="btn-neya btn-pill btn-glow-primary"
              style={{ padding: '9px 24px', fontSize: '13px', gap: '8px' }}
            >
              <Play size={13} fill="currentColor" /> {loading ? 'Đang gửi lệnh...' : `Kích hoạt treo Voice cho TẤT CẢ (${totalTokens} token)`}
            </button>

            <button 
              type="button" 
              onClick={handleLeaveAll}
              disabled={loading || connectedCount === 0}
              className="btn-neya btn-neya-danger"
              style={{ padding: '9px 20px', fontSize: '13px', borderRadius: '10px' }}
            >
              <Square size={13} fill="currentColor" /> Cho tất cả rời Voice
            </button>
          </div>
        </form>
      </div>

      {/* Realtime Tokens Voice Status */}
      <div className="glass-panel" style={{ padding: '22px' }}>
        <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#f5f7fc', marginBottom: '14px' }}>
          TRẠNG THÁI VOICE TỪNG TOKEN ({totalTokens})
        </h4>

        {totalTokens === 0 ? (
          <div style={{ padding: '28px', textAlign: 'center', color: '#94a3b8' }}>
            Chưa có token nào. Vui lòng vào mục "Kho Token" để nạp danh sách token trước.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '10px' }}>
            {sessions.map((s, idx) => {
              const isConn = s.voiceState === 'connected';
              return (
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
                    border: isConn ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '12px',
                    boxShadow: isConn ? '0 4px 18px rgba(56, 189, 248, 0.12)' : 'none',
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
                        border: isConn ? '1px solid rgba(56, 189, 248, 0.5)' : '1px solid rgba(255, 255, 255, 0.12)',
                        boxShadow: isConn ? '0 0 10px rgba(56, 189, 248, 0.35)' : 'none'
                      }}
                    />
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                      {s.username || s.label}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {isConn && (
                      <div className="voice-wave-indicator" title="Voice Stream Active">
                        <span />
                        <span />
                        <span />
                      </div>
                    )}
                    <span 
                      className="pill-badge" 
                      style={{ 
                        fontSize: '10.5px', 
                        padding: '3px 8px',
                        borderRadius: '7px',
                        color: isConn ? '#38bdf8' : '#94a3b8',
                        background: isConn ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.04)',
                        borderColor: isConn ? 'rgba(56, 189, 248, 0.35)' : 'rgba(255, 255, 255, 0.08)',
                        fontWeight: 600
                      }}
                    >
                      {isConn ? '● Trong Voice' : '○ Rời Voice'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
