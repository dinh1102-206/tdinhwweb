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
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch (_) {}
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, [isPaused, selectedSession]);

  useEffect(() => {
    if (autoScroll && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, autoScroll]);

  const handleClearLogs = async () => {
    try {
      await fetch('/api/logs/clear', { method: 'POST' });
      setLogs([]);
    } catch (_) {}
  };

  const filteredLogs = logs.filter(l => {
    if (selectedType !== 'all' && l.type !== selectedType) return false;
    return true;
  });

  const getTypeBadge = (type) => {
    switch (type) {
      case 'voice':
        return <span style={{ color: '#00f2fe', background: 'rgba(0,242,254,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>VOICE</span>;
      case 'spam':
        return <span style={{ color: '#ffb703', background: 'rgba(255,183,3,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>SPAM</span>;
      case 'reply':
        return <span style={{ color: '#38ef7d', background: 'rgba(56,239,125,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>REPLY</span>;
      case 'react':
        return <span style={{ color: '#fb8500', background: 'rgba(251,133,0,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>REACT</span>;
      case 'auth':
        return <span style={{ color: '#9d4edd', background: 'rgba(157,78,221,0.1)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>AUTH</span>;
      case 'error':
        return <span style={{ color: '#ff4b2b', background: 'rgba(255,75,43,0.15)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>ERROR</span>;
      default:
        return <span style={{ color: '#848e9f', background: 'rgba(255,255,255,0.06)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 800 }}>INFO</span>;
    }
  };

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Terminal size={26} color="#00f2fe" />
            Nhật Ký Hoạt Động (Live Console)
          </h2>
          <p style={{ color: '#848e9f', fontSize: '13px', margin: '4px 0 0' }}>
            Theo dõi sự kiện Voice, Spam, Auto Reply, Thả React và Gateway thời gian thực.
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setIsPaused(!isPaused)}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '6px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            {isPaused ? <Play size={13} color="#38ef7d" /> : <Pause size={13} color="#ffb703" />}
            {isPaused ? 'Tiếp tục' : 'Tạm dừng'}
          </button>

          <button
            type="button"
            onClick={handleClearLogs}
            className="btn-neya btn-neya-ghost"
            style={{ padding: '6px 14px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '6px', color: '#ff4b2b' }}
          >
            <Trash2 size={13} /> Xóa Log
          </button>

          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#9ba4b5', cursor: 'pointer' }}>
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
      <div className="glass-panel" style={{ padding: '12px 18px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '12px', color: '#848e9f', fontWeight: 600 }}>Lọc loại sự kiện:</span>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            style={{
              background: '#0a0d14', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '6px', padding: '5px 10px', fontSize: '12px', outline: 'none'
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '12px', color: '#848e9f', fontWeight: 600 }}>Lọc theo Session:</span>
            <select
              value={selectedSession}
              onChange={(e) => setSelectedSession(e.target.value)}
              style={{
                background: '#0a0d14', color: '#fff', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '6px', padding: '5px 10px', fontSize: '12px', outline: 'none'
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
          background: 'rgba(5, 7, 11, 0.95)',
          border: '1px solid rgba(0, 242, 254, 0.2)',
          borderRadius: '10px',
          boxShadow: '0 12px 40px rgba(0, 0, 0, 0.7)',
          padding: '16px',
          height: '520px',
          overflowY: 'auto',
          fontFamily: 'Consolas, "Fira Code", monospace',
          fontSize: '12px',
          lineHeight: '1.7'
        }}
      >
        {filteredLogs.length === 0 ? (
          <div style={{ color: '#4d5666', textAlign: 'center', marginTop: '200px' }}>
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
                padding: '3px 0', 
                borderBottom: '1px solid rgba(255,255,255,0.02)' 
              }}
            >
              <span style={{ color: '#556075', fontSize: '11px', flexShrink: 0 }}>[{l.timeFormatted}]</span>
              <span style={{ flexShrink: 0 }}>{getTypeBadge(l.type)}</span>
              <span style={{ color: '#9ba4b5', fontWeight: 600, flexShrink: 0 }}>[{l.sessionLabel}]:</span>
              <span style={{ 
                color: l.level === 'error' ? '#ff4b2b' : l.level === 'warning' ? '#ffb703' : l.level === 'success' ? '#e2e8f0' : '#848e9f',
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
  );
}
