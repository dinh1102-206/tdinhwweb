import React, { useState, useEffect, useRef } from 'react';
import { 
  Terminal, 
  Trash2, 
  Pause, 
  Play, 
  Filter, 
  Volume2, 
  Repeat, 
  MessageSquare, 
  Smile, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert
} from 'lucide-react';
import { readApiError } from '../utils/api';

export default function ConsoleView({ sessions = [] }) {
  const [logs, setLogs] = useState([]);
  const [autoScroll, setAutoScroll] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedSession, setSelectedSession] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const terminalEndRef = useRef(null);

  const fetchLogs = async () => {
    if (isPaused) return;
    try {
      const url = selectedSession !== 'all' 
        ? `/api/logs?sessionId=${encodeURIComponent(selectedSession)}` 
        : '/api/logs';
      const res = await fetch(url);
      if (!res.ok) {
        const msg = await readApiError(res, 'Không tải được log từ máy chủ');
        setLogs([{
          id: 'log-fetch-error',
          timeFormatted: new Date().toLocaleTimeString('vi-VN'),
          type: 'error',
          level: 'error',
          sessionLabel: 'System',
          text: '⚠️ ' + msg
        }]);
        return;
      }
      const data = await res.json();
      setLogs(data.logs || []);
    } catch (err) {
      setLogs([{
        id: 'log-fetch-error',
        timeFormatted: new Date().toLocaleTimeString('vi-VN'),
        type: 'error',
        level: 'error',
        sessionLabel: 'System',
        text: '⚠️ Không kết nối được máy chủ: ' + err.message
      }]);
    }
  };

  useEffect(() => {
    fetchLogs();
    // Không gọi API khi tab đang ẩn để tránh tốn tài nguyên vô ích
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') fetchLogs();
    }, 2000);
    return () => clearInterval(interval);
  }, [isPaused, selectedSession]);

  useEffect(() => {
    if (autoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleClearLogs = async () => {
    try {
      const res = await fetch('/api/logs/clear', { method: 'POST' });
      if (!res.ok) throw new Error(await readApiError(res, 'Không xoá được log'));
      setLogs([]);
    } catch (err) {
      setLogs([{
        id: 'log-clear-error',
        timeFormatted: new Date().toLocaleTimeString('vi-VN'),
        type: 'error',
        level: 'error',
        sessionLabel: 'System',
        text: '⚠️ ' + err.message
      }]);
    }
  };

  const filteredLogs = logs.filter(l => {
    if (selectedType !== 'all' && l.type !== selectedType) return false;
    return true;
  });

  const getTypeBadge = (type) => {
    switch (type) {
      case 'voice':
        return <span style={{ color: '#38bdf8', background: 'rgba(56,189,248,0.12)', border: '1px solid rgba(56,189,248,0.25)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>VOICE</span>;
      case 'spam':
        return <span style={{ color: '#fbbf24', background: 'rgba(251,191,36,0.12)', border: '1px solid rgba(251,191,36,0.25)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>SPAM</span>;
      case 'reply':
        return <span style={{ color: '#10b981', background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.25)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>REPLY</span>;
      case 'react':
        return <span style={{ color: '#ec4899', background: 'rgba(236,72,153,0.12)', border: '1px solid rgba(236,72,153,0.25)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>REACT</span>;
      case 'auth':
        return <span style={{ color: '#a855f7', background: 'rgba(168,85,247,0.12)', border: '1px solid rgba(168,85,247,0.25)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>AUTH</span>;
      case 'error':
        return <span style={{ color: '#f43f5e', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>ERROR</span>;
      default:
        return <span style={{ color: '#94a3b8', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', padding: '2px 7px', borderRadius: '5px', fontSize: '10px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>INFO</span>;
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', paddingBottom: '40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px', color: '#f8fafc' }}>
            <Terminal size={26} color="#38bdf8" />
            Nhật Ký Hoạt Động (Live Console)
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '13px', margin: '4px 0 0' }}>
            Theo dõi sự kiện Voice, Spam, Auto Reply, Thả React và Gateway thời gian thực.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '7px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {isPaused ? <Play size={13} color="#10b981" /> : <Pause size={13} color="#fbbf24" />}
            {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
          </button>

          <button
            type="button"
            onClick={handleClearLogs}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '7px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px', color: '#f43f5e' }}
          >
            <Trash2 size={13} /> Xóa Log
          </button>

          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#94a3b8', cursor: 'pointer' }}>
            <input 
              type="checkbox" 
              checked={autoScroll} 
              onChange={(e) => setAutoScroll(e.target.checked)} 
            />
            Cuộn tự động
          </label>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel" style={{ padding: '14px 20px', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Lọc loại sự kiện:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={{
              background: 'rgba(10, 16, 28, 0.85)',
              color: '#f8fafc',
              border: '1px solid rgba(56, 189, 248, 0.25)',
              borderRadius: '8px',
              padding: '6px 12px',
              fontSize: '12.5px',
              outline: 'none',
              cursor: 'pointer'
            }}
          >
            <option value="all">Tất cả sự kiện</option>
            <option value="voice">Voice Hang</option>
            <option value="spam">Treo Trụ & Ngôn</option>
            <option value="reply">Auto Reply</option>
            <option value="react">Auto React</option>
            <option value="auth">Gateway / Token</option>
            <option value="error">Lỗi / Cảnh báo</option>
          </select>
        </div>

        {sessions.length > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Lọc theo Session:</span>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              style={{
                background: 'rgba(10, 16, 28, 0.85)',
                color: '#f8fafc',
                border: '1px solid rgba(56, 189, 248, 0.25)',
                borderRadius: '8px',
                padding: '6px 12px',
                fontSize: '12.5px',
                outline: 'none',
                cursor: 'pointer'
              }}
            >
              <option value="all">Tất cả Token</option>
              {sessions.map(s => (
                <option key={s.id} value={s.id}>{s.label} (@{s.username || '---'})</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Terminal Display */}
      <div 
        style={{
          background: 'rgba(6, 10, 18, 0.85)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '16px',
          boxShadow: '0 16px 45px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255,255,255,0.06)',
          backdropFilter: 'blur(24px) saturate(180%)',
          WebkitBackdropFilter: 'blur(24px) saturate(180%)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
      >
        {/* Terminal Title Bar */}
        <div style={{
          padding: '10px 16px',
          background: 'rgba(15, 23, 42, 0.65)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block' }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#fbbf24', display: 'inline-block' }} />
            <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />
            <span style={{ fontSize: '11px', color: '#64748b', marginLeft: '10px', fontFamily: 'var(--font-mono)' }}>console://tdintasked.telemetry</span>
          </div>
          <span style={{ fontSize: '11px', color: '#38bdf8', fontFamily: 'var(--font-mono)' }}>
            {filteredLogs.length} events
          </span>
        </div>

        <div style={{
          padding: '16px 20px',
          height: '520px',
          overflowY: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: '12px',
          lineHeight: '1.75'
        }}>
          {filteredLogs.length === 0 ? (
            <div style={{ color: '#475569', textAlign: 'center', marginTop: '200px' }}>
              Chưa có dòng log nào phát sinh. Hãy khởi chạy một session để xem nhật ký!
            </div>
          ) : (
            filteredLogs.map(l => (
              <div 
                key={l.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'baseline', 
                  gap: '10px', 
                  padding: '4px 0', 
                  borderBottom: '1px solid rgba(255,255,255,0.02)' 
                }}
              >
                <span style={{ color: '#475569', fontSize: '11px', flexShrink: 0 }}>[{l.timeFormatted}]</span>
                <span style={{ flexShrink: 0 }}>{getTypeBadge(l.type)}</span>
                <span style={{ color: '#94a3b8', fontWeight: 600, flexShrink: 0 }}>[{l.sessionLabel}]:</span>
                <span style={{ 
                  color: l.level === 'error' ? '#f43f5e' : l.level === 'warning' ? '#fbbf24' : l.level === 'success' ? '#e2e8f0' : '#94a3b8',
                  wordBreak: 'break-all'
                }}>
                  {l.text}
                </span>
              </div>
            ))
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
}
