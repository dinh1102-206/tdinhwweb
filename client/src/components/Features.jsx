import React from 'react';
import { Layers, Volume2, Sparkles, MessageSquare, Glasses, Coins, Repeat, ShieldCheck, Bot, Terminal, Bell } from 'lucide-react';

export default function Features({ onNavigate }) {
  const steps = [
    {
      num: '01',
      title: 'Đăng nhập bảo mật',
      desc: 'OAuth2 chuẩn Discord 1-click. Dữ liệu và cấu hình lưu trữ an toàn trên Cloud Firestore & Local Engine.'
    },
    {
      num: '02',
      title: 'Tùy chỉnh Voice & RPC',
      desc: 'Chọn preset Rich Presence, ảnh lớn/nhỏ, cài đặt kênh Voice channel tự động join & rejoin 24/7.'
    },
    {
      num: '03',
      title: 'Tự động hóa 24/7',
      desc: 'Hệ thống tdintasked chạy ngầm liên tục trên Cloud. Bạn tắt máy, đi ngủ — Discord vẫn online phát sáng.'
    }
  ];

  const features = [
    { id: 'tokens', icon: <Layers size={18} color="#00f2fe" />, title: 'Đa Session Tokens', desc: 'Nhập hàng loạt token Discord, quản trị độc lập hoặc điều khiển tập trung chỉ với 1 click.' },
    { id: 'voice', icon: <Volume2 size={18} color="#00f2fe" />, title: 'Voice Hang 24/7', desc: 'Tự động treo phòng voice, tự rejoin khi disconnect, chống kick và giữ đèn mic phát sáng.' },
    { id: 'status', icon: <Sparkles size={18} color="#00f2fe" />, title: 'RPC & Custom Status', desc: 'Tùy biến game Playing, Streaming, Spotify, Meta Quest VR cùng ảnh lớn ảnh nhỏ sắc nét.' },
    { id: 'autobot', icon: <Bot size={18} color="#00f2fe" />, title: 'AutoBot & Tương Tác', desc: 'Tự động rep tin nhắn AFK, giữ typing liên tục, auto thả react cảm xúc và cày Quest Discord.' },
    { id: 'checker', icon: <ShieldCheck size={18} color="#00f2fe" />, title: 'Token Checker Pro', desc: 'Quét hàng loạt token: kiểm tra Live/Dead, gói Nitro, số điện thoại, 2FA và xuất file .txt.' },
    { id: 'console', icon: <Terminal size={18} color="#00f2fe" />, title: 'Live Console Logs', desc: 'Bảng terminal hacker hiển thị sự kiện thời gian thực: kết nối, phản hồi, rate limit.' },
    { id: 'webhook', icon: <Bell size={18} color="#00f2fe" />, title: 'Discord Webhook Alert', desc: 'Bắn tin nhắn thông báo tức thời về server riêng khi token bị văng voice hoặc lỗi.' },
    { id: 'ngon', icon: <Repeat size={18} color="#00f2fe" />, title: 'Treo Trụ & Treo Ngôn', desc: 'Hỗ trợ 2 chế độ độc quyền: Treo Trụ (1 tin nhắn giữ nguyên xuống dòng) & Treo Ngôn (xoay vòng câu).' }
  ];

  return (
    <section style={{ padding: '40px 6% 80px', maxWidth: '1360px', margin: '0 auto' }}>
      {/* 3 Steps Section */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div className="pill-badge" style={{ marginBottom: '12px' }}>QUY TRÌNH TINH GỌN</div>
        <h2 style={{ fontSize: 'clamp(26px, 3.2vw, 42px)', fontWeight: 800 }}>
          Ba bước khởi tạo — không hơn
        </h2>
        <p style={{ color: '#848e9f', fontSize: '13px', marginTop: '6px' }}>
          Từ đăng nhập tới hệ thống chạy độc lập 24/7 trong chưa đầy hai phút.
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
            <h3 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px', color: '#f3f5fa' }}>
              {s.title}
            </h3>
            <p style={{ fontSize: '13px', color: '#848e9f', lineHeight: 1.6 }}>
              {s.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Feature Grid */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div className="pill-badge active" style={{ marginBottom: '12px' }}>NĂNG LỰC HỆ THỐNG TDINTASKED</div>
        <h2 style={{ fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 800 }}>
          Thiết kế cho hiệu năng tối thượng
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'rgba(0, 242, 254, 0.08)',
                border: '1px solid rgba(0, 242, 254, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {f.icon}
              </div>
              <h4 style={{ fontSize: '15px', fontWeight: 700, margin: 0, color: '#f3f5fa' }}>{f.title}</h4>
            </div>
            <p style={{ fontSize: '12px', color: '#848e9f', lineHeight: 1.5 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
