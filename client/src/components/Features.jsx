import React from 'react';
import { 
  Layers, 
  Volume2, 
  Sparkles, 
  Repeat, 
  ShieldCheck, 
  Bot, 
  Terminal, 
  Bell, 
  ArrowRight,
  Shield,
  Zap
} from 'lucide-react';

export default function Features({ onNavigate }) {
  const steps = [
    {
      num: '01',
      title: 'Đăng nhập & Nạp Token',
      desc: 'Đăng nhập Discord hoặc trải nghiệm Demo tức thì. Nạp token không giới hạn số lượng để treo Voice 24/7 hoàn toàn miễn phí.'
    },
    {
      num: '02',
      title: 'Tích Lũy Link4M Points',
      desc: 'Mỗi lượt vượt link rút gọn Link4M cộng ngay +10 Points. Điểm dùng để mở khóa các tiện ích nâng cao trong thời hạn linh hoạt.'
    },
    {
      num: '03',
      title: 'Tự Động Hóa Cloud 24/7',
      desc: 'Hệ thống vận hành ngầm trên máy chủ Cloud. Bạn tắt máy, đi học, đi làm — tài khoản vẫn giữ kết nối voice và Rich Presence ổn định.'
    }
  ];

  const features = [
    { id: 'voice', icon: <Volume2 size={18} color="#10b981" />, badge: '100% FREE', badgeColor: '#10b981', title: 'Treo Voice 24/7 Vĩnh Viễn', desc: 'Giữ tài khoản trong voice channel, tự động kết nối lại khi rớt mạng, chống kick và sáng đèn mic vĩnh viễn.' },
    { id: 'tokens', icon: <Layers size={18} color="#38bdf8" />, badge: 'FREE', badgeColor: '#38bdf8', title: 'Kho Quản Trị Đa Token', desc: 'Quản lý hàng chục tài khoản Discord song song, kiểm tra trạng thái live và thao tác bật/tắt toàn bộ chỉ với 1 click.' },
    { id: 'status', icon: <Sparkles size={18} color="#a855f7" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Rich Presence & VR Oculus', desc: 'Thiết lập trạng thái Meta Quest VR, Claude Fable 5, VS Code và tính năng đổi ảnh luân phiên 5 giây độc quyền.' },
    { id: 'ngon', icon: <Repeat size={18} color="#f43f5e" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Treo Trụ & Treo Ngôn', desc: 'Chế độ Treo Trụ (1 tin nhắn giữ nguyên xuống dòng liên tục) và Treo Ngôn (xoay vòng câu thoại không bị trùng).' },
    { id: 'autobot', icon: <Bot size={18} color="#38bdf8" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'AutoBot & Tương Tác', desc: 'Tự động phản hồi tin nhắn riêng khi AFK, duy trì trạng thái gõ phím typing và thả cảm xúc tin nhắn tự động.' },
    { id: 'checker', icon: <ShieldCheck size={18} color="#10b981" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Token Checker Pro', desc: 'Kiểm tra thần tốc danh sách token: Live / Dead, gói Nitro, số điện thoại, bảo mật 2FA và trích xuất file .txt.' },
    { id: 'obfuscator', icon: <Shield size={18} color="#38bdf8" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Python Code Obfuscator', desc: 'Mã hóa và bảo vệ mã nguồn Python chống reverse-engineer, decompile và bảo toàn bản quyền công cụ.' },
    { id: 'webhook', icon: <Bell size={18} color="#fbbf24" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Discord Webhook Alert', desc: 'Bắn tin nhắn thông báo tức thời về server riêng khi token bị văng voice, mất kết nối hoặc phát hiện lỗi.' }
  ];

  return (
    <section style={{ padding: '60px 6% 100px', maxWidth: '1440px', margin: '0 auto' }}>
      {/* Section Header: 3 Steps */}
      <div style={{ textAlign: 'center', marginBottom: '44px' }}>
        <div className="pill-badge" style={{ marginBottom: '14px', padding: '4px 14px' }}>
          QUY TRÌNH TINH GỌN
        </div>
        <h2 style={{ fontSize: 'clamp(28px, 3.2vw, 44px)', fontWeight: 800, color: '#ffffff' }}>
          Ba bước khởi tạo — Vận hành ngay lập tức
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '15px', marginTop: '8px', maxWidth: '600px', margin: '8px auto 0' }}>
          Từ thêm token đến hệ thống vận hành độc lập trên Cloud chỉ trong chưa đầy 2 phút.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '20px',
        marginBottom: '80px'
      }}>
        {steps.map((s, i) => (
          <div 
            key={i} 
            className="glass-panel" 
            style={{ 
              padding: '28px 24px',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div 
              className="mono" 
              style={{ 
                fontSize: '12px', 
                color: '#38bdf8', 
                fontWeight: 800, 
                marginBottom: '14px',
                letterSpacing: '0.08em'
              }}
            >
              PHASE // {s.num}
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px', color: '#f8fafc' }}>
              {s.title}
            </h3>
            <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.65, margin: 0 }}>
              {s.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Feature Grid Header */}
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <div className="pill-badge active" style={{ marginBottom: '14px', padding: '4px 14px' }}>
          HỆ SINH THÁI TÍNH NĂNG
        </div>
        <h2 style={{ fontSize: 'clamp(26px, 3vw, 38px)', fontWeight: 800, color: '#ffffff' }}>
          Treo Voice Miễn Phí &amp; Bộ Tiện Ích Đỉnh Cao
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14.5px', marginTop: '6px' }}>
          Nhấn vào bất kỳ tính năng nào để chuyển nhanh vào Bảng điều khiển
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
        gap: '20px'
      }}>
        {features.map((f, i) => (
          <div 
            key={i} 
            className="glass-panel" 
            style={{ 
              padding: '22px', 
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '14px'
            }}
            onClick={() => onNavigate('dashboard', f.id)}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
                <div style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '10px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  {f.icon}
                </div>
                <span style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '9999px',
                  background: f.badge === '100% FREE' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                  color: f.badgeColor,
                  border: `1px solid ${f.badgeColor}40`,
                  letterSpacing: '0.04em'
                }}>
                  {f.badge}
                </span>
              </div>
              <h4 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 6px 0', color: '#f8fafc' }}>
                {f.title}
              </h4>
              <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.55, margin: 0 }}>
                {f.desc}
              </p>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#38bdf8',
              paddingTop: '10px',
              borderTop: '1px solid rgba(255, 255, 255, 0.04)'
            }}>
              Mở tính năng <ArrowRight size={12} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
