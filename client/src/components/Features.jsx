import React from 'react';
import { Layers, Volume2, Sparkles, MessageSquare, Glasses, Coins, Repeat, ShieldCheck, Bot, Terminal, Bell, Lock } from 'lucide-react';

export default function Features({ onNavigate }) {
  const steps = [
    {
      num: '01',
      title: 'Đăng nhập & Thêm Token',
      desc: 'OAuth2 Discord hoặc dùng thử Demo tức thời. Nạp danh sách token không giới hạn để treo Voice 24/7 hoàn toàn miễn phí.'
    },
    {
      num: '02',
      title: 'Kiếm Points qua Link4M',
      desc: 'Vượt liên kết rút gọn Link4M để nhận +10 Points mỗi lần. Dùng Points mở khóa các tính năng cao cấp theo thời gian cố định.'
    },
    {
      num: '03',
      title: 'Tự động hóa 24/7 Độc lập',
      desc: 'Hệ thống chạy ngầm liên tục trên Cloud. Bạn tắt máy, đi ngủ — token vẫn giữ kết nối voice và hoạt động không gián đoạn.'
    }
  ];

  const features = [
    { id: 'voice', icon: <Volume2 size={18} color="#10b981" />, badge: '100% FREE', badgeColor: '#10b981', title: 'Voice Hang 24/7', desc: 'Tự động treo phòng voice, tự rejoin khi mất mạng, chống kick và giữ đèn mic phát sáng vĩnh viễn không tốn phí.' },
    { id: 'tokens', icon: <Layers size={18} color="#00f2fe" />, badge: 'FREE', badgeColor: '#00f2fe', title: 'Đa Session Tokens', desc: 'Nhập hàng loạt token Discord, quản trị độc lập hoặc điều khiển tập trung chỉ với 1 click.' },
    { id: 'status', icon: <Sparkles size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'RPC & Custom Status', desc: 'Tùy biến game Playing, Streaming, Spotify, Meta Quest VR cùng ảnh lớn ảnh nhỏ sắc nét.' },
    { id: 'ngon', icon: <Repeat size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Treo Trụ & Treo Ngôn', desc: 'Hỗ trợ 2 chế độ độc quyền: Treo Trụ (1 tin nhắn giữ nguyên xuống dòng) & Treo Ngôn (xoay vòng câu).' },
    { id: 'autobot', icon: <Bot size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'AutoBot & Tương Tác', desc: 'Tự động rep tin nhắn AFK, giữ typing liên tục, auto thả react cảm xúc và cày Quest Discord.' },
    { id: 'checker', icon: <ShieldCheck size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Token Checker Pro', desc: 'Quét hàng loạt token: kiểm tra Live/Dead, gói Nitro, số điện thoại, 2FA và xuất file .txt.' },
    { id: 'console', icon: <Terminal size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Live Console Logs', desc: 'Bảng terminal hacker hiển thị sự kiện thời gian thực: kết nối, phản hồi, rate limit.' },
    { id: 'webhook', icon: <Bell size={18} color="#00f2fe" />, badge: 'POINTS', badgeColor: '#f59e0b', title: 'Discord Webhook Alert', desc: 'Bắn tin nhắn thông báo tức thời về server riêng khi token bị văng voice hoặc lỗi.' }
  ];

  return (
    <section style={{ padding: '40px 6% 80px', maxWidth: '1360px', margin: '0 auto' }}>
      {/* 3 Steps Section */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div className="pill-badge" style={{ marginBottom: '12px' }}>QUY TRÌNH HOẠT ĐỘNG</div>
        <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 42px)', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          Ba bước khởi tạo — Tinh gọn & Hiệu quả
        </h2>
        <p style={{ color: '#94a3b8', fontSize: '14px', marginTop: '6px' }}>
          Từ thêm token tới hệ thống chạy độc lập 24/7 chỉ trong chưa đầy hai phút.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px',
        marginBottom: '64px'
      }}>
        {steps.map((s, i) => (
          <div key={i} className="glass-panel" style={{ padding: '24px' }}>
            <div className="mono" style={{ fontSize: '12px', color: '#00f2fe', fontWeight: 800, marginBottom: '12px' }}>
              {s.num} //
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px', color: '#f8fafc', fontFamily: 'Space Grotesk, sans-serif' }}>
              {s.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#94a3b8', lineHeight: 1.6 }}>
              {s.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Feature Grid */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div className="pill-badge active" style={{ marginBottom: '12px' }}>HỆ THỐNG TÍNH NĂNG</div>
        <h2 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 800, fontFamily: 'Space Grotesk, sans-serif' }}>
          Treo Voice 24/7 Miễn Phí & Công Cụ Points
        </h2>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '16px'
      }}>
        {features.map((f, i) => (
          <div 
            key={i} 
            className="glass-panel glow-cyan" 
            style={{ padding: '20px', cursor: 'pointer' }}
            onClick={() => onNavigate('dashboard', f.id)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '8px',
                background: 'rgba(0, 242, 254, 0.08)',
                border: '1px solid rgba(0, 242, 254, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {f.icon}
              </div>
              <span style={{
                fontSize: '10px',
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: '4px',
                background: f.badge === '100% FREE' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                color: f.badgeColor,
                border: `1px solid ${f.badgeColor}40`
              }}>
                {f.badge}
              </span>
            </div>
            <h4 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 6px 0', color: '#f8fafc', fontFamily: 'Space Grotesk, sans-serif' }}>{f.title}</h4>
            <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: 1.55 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
