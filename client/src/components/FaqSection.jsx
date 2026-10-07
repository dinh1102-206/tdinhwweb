import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  ShieldCheck, 
  Radio, 
  Zap, 
  Lock, 
  Activity, 
  Globe2, 
  Cpu, 
  CheckCircle2,
  Server
} from 'lucide-react';

const FAQ_ITEMS = [
  {
    id: 'safe-ban',
    question: 'Treo Voice 24/7 và Custom Rich Presence có bị Discord khóa tài khoản không?',
    answer: 'Hệ thống mô phỏng chuẩn giao thức Discord Gateway v10 chính thức và Discord Voice Signaling (RTC Gateway v7) hoàn toàn giống như một client máy tính đang chạy ngầm. Thuật toán phân bổ heartbeat tự thích ứng không gửi spam request, không tự ý invoke các endpoint nhạy cảm nên an toàn 100% cho tài khoản của bạn.'
  },
  {
    id: 'how-token',
    question: 'Làm thế nào để lấy Discord User Token để treo?',
    answer: 'Bạn chỉ cần đăng nhập Discord trên trình duyệt (Chrome/Brave/Edge), bấm F12 (Developer Tools) -> Chuyển sang tab Network -> Gõ "/api" vào ô filter -> Nhấp vào bất kỳ request nào và copy giá trị trường "authorization" trong Request Headers. Hệ thống cam kết không bao giờ lưu trữ token của bạn dưới dạng văn bản rõ công khai.'
  },
  {
    id: 'offline-cloud',
    question: 'Khi tôi tắt máy tính hoặc mất mạng thì Voice & Status có bị tắt không?',
    answer: 'Không! Hệ thống vận hành độc lập trên đám mây (Cloud Infrastructure 24/7/365). Một khi bạn đã bấm "Bắt đầu Treo Voice" hoặc kích hoạt Rich Presence, tiến trình sẽ liên tục chạy ngầm trên máy chủ ngay cả khi điện thoại/PC của bạn offline.'
  },
  {
    id: 'server-regions',
    question: 'Hệ thống có tự động kết nối lại (Auto Reconnect) khi Discord đổi server voice không?',
    answer: 'Có! Hệ thống tích hợp Voice Watchdog tự phục hồi. Khi Discord Gateway thực hiện luân chuyển Voice Region hoặc kết nối bị rớt tạm thời, watcher sẽ tự phát hiện trong 3-4 giây và thực hiện tái thương lượng Session Handshake hoàn toàn tự động.'
  },
  {
    id: 'free-vs-paid',
    question: 'Nền tảng có thu phí không? Làm thế nào để mở khóa tính năng nâng cao?',
    answer: 'Các dịch vụ cốt lõi (Treo Voice 24/7, Quản lý Token, Đổi Avatar/Bio) hoàn toàn MIỄN PHÍ. Các tính năng chuyên sâu như Username Sniper, Treo Ngôn VIP có thể mở khóa dễ dàng bằng cách vượt link Link4M nhận Points hoặc nhập Giftcode được tặng trong cộng đồng.'
  }
];

const SERVER_NODES = [
  { name: 'Singapore (SIN-01)', region: 'Đông Nam Á', baseLatency: 18, color: '#10b981' },
  { name: 'Tokyo (NRT-02)', region: 'Đông Á', baseLatency: 42, color: '#10b981' },
  { name: 'Frankfurt (FRA-01)', region: 'Châu Âu', baseLatency: 118, color: '#38bdf8' },
  { name: 'Silicon Valley (SJC)', region: 'Bắc Mỹ', baseLatency: 145, color: '#a855f7' }
];

export default function FaqSection({ onGetStarted }) {
  const [openId, setOpenId] = useState('safe-ban');
  const [latencies, setLatencies] = useState(
    SERVER_NODES.reduce((acc, node) => ({ ...acc, [node.name]: node.baseLatency }), {})
  );

  // Live jitter ping simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLatencies(prev => {
        const next = { ...prev };
        SERVER_NODES.forEach(node => {
          const jitter = Math.floor(Math.random() * 5) - 2;
          next[node.name] = Math.max(12, node.baseLatency + jitter);
        });
        return next;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  const toggleItem = (id) => {
    setOpenId(prev => (prev === id ? null : id));
  };

  return (
    <section id="faq" style={{ 
      maxWidth: '1200px', 
      margin: '0 auto', 
      padding: '70px 24px 60px',
      position: 'relative',
      zIndex: 10
    }}>
      {/* Live Server Ping & Uptime Banner */}
      <div className="glass-panel" style={{
        padding: '20px 28px',
        marginBottom: '48px',
        border: '1px solid rgba(56, 189, 248, 0.15)',
        background: 'rgba(10, 14, 23, 0.72)',
        borderRadius: '18px',
        boxShadow: '0 12px 40px rgba(0, 0, 0, 0.35)'
      }}>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '20px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
              <span style={{ 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                background: '#10b981', 
                boxShadow: '0 0 10px #10b981' 
              }} />
              <span style={{ fontSize: '11px', fontWeight: 700, color: '#38bdf8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Hạ Tầng Đám Mây Toàn Cầu (Cloud Cluster)
              </span>
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
              Live Gateway Uptime: <span style={{ color: '#10b981' }}>99.98%</span>
            </h3>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0' }}>
              Hệ thống multi-region cluster đảm bảo phiên treo Discord Voice luôn thông suốt không ngắt quãng.
            </p>
          </div>

          {/* Node Latency Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '12px',
            minWidth: '320px',
            flex: '1 1 360px'
          }}>
            {SERVER_NODES.map(node => (
              <div 
                key={node.name}
                style={{
                  background: 'rgba(255, 255, 255, 0.03)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                  borderRadius: '12px',
                  padding: '10px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', color: '#cbd5e1', fontWeight: 600 }}>{node.name.split(' ')[0]}</span>
                  <Activity size={12} color={node.color} />
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: node.color }} className="mono">
                    {latencies[node.name]}ms
                  </span>
                  <span style={{ fontSize: '10px', color: '#64748b' }}>ping</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '44px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 14px',
          background: 'rgba(56, 189, 248, 0.08)',
          border: '1px solid rgba(56, 189, 248, 0.2)',
          borderRadius: '999px',
          marginBottom: '12px'
        }}>
          <HelpCircle size={14} color="#38bdf8" />
          <span style={{ fontSize: '12px', fontWeight: 600, color: '#38bdf8', letterSpacing: '0.04em' }}>
            TRỢ GIÚP & HỎI ĐÁP
          </span>
        </div>
        <h2 style={{ fontSize: '28px', fontWeight: 800, color: '#f8fafc', letterSpacing: '-0.02em', margin: 0 }}>
          Câu Hỏi Thường Gặp (FAQ)
        </h2>
        <p style={{ fontSize: '14px', color: '#94a3b8', marginTop: '8px', maxWidth: '640px', margin: '8px auto 0', lineHeight: 1.6 }}>
          Tất cả những gì bạn cần biết về cơ chế hoạt động, độ bảo mật tài khoản và hạ tầng Discord Winter Cloud.
        </p>
      </div>

      {/* Accordion List */}
      <div style={{
        maxWidth: '840px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="glass-panel"
              style={{
                borderRadius: '16px',
                border: isOpen ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid rgba(255, 255, 255, 0.06)',
                background: isOpen ? 'rgba(15, 23, 42, 0.75)' : 'rgba(10, 14, 23, 0.55)',
                overflow: 'hidden',
                transition: 'all 0.25s ease'
              }}
            >
              <button
                type="button"
                onClick={() => toggleItem(item.id)}
                style={{
                  width: '100%',
                  padding: '18px 22px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'none',
                  border: 'none',
                  color: '#f8fafc',
                  textAlign: 'left',
                  cursor: 'pointer',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  <span style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    background: isOpen ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.04)',
                    color: isOpen ? '#38bdf8' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '12px',
                    fontWeight: 700,
                    flexShrink: 0
                  }}>
                    {idx + 1}
                  </span>
                  <span style={{ fontSize: '15px', fontWeight: 700, color: isOpen ? '#38bdf8' : '#f1f5f9' }}>
                    {item.question}
                  </span>
                </div>
                <ChevronDown 
                  size={18} 
                  style={{
                    color: isOpen ? '#38bdf8' : '#64748b',
                    transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    transition: 'transform 0.25s ease',
                    flexShrink: 0
                  }}
                />
              </button>

              {isOpen && (
                <div style={{
                  padding: '0 22px 20px 62px',
                  color: '#94a3b8',
                  fontSize: '13.5px',
                  lineHeight: 1.65,
                  borderTop: '1px solid rgba(255, 255, 255, 0.04)',
                  paddingTop: '14px'
                }}>
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
