import React from 'react';
import { ArrowLeft, Shield, Lock, Eye, Database, Trash2 } from 'lucide-react';

export default function PrivacyPolicy({ onBack }) {
  return (
    <div style={{
      maxWidth: '920px',
      margin: '0 auto',
      padding: '40px 24px 80px',
      color: '#e2e8f0',
      minHeight: '100vh',
      fontFamily: 'var(--font-sans)'
    }}>
      {/* Nút quay lại */}
      <div style={{ marginBottom: '28px' }}>
        <button
          type="button"
          onClick={onBack}
          className="btn-neya btn-neya-ghost"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '7px 14px',
            fontSize: '13px',
            borderRadius: '9px',
            cursor: 'pointer'
          }}
        >
          <ArrowLeft size={14} /> Quay lại trang chủ
        </button>
      </div>

      {/* Header Chính sách bảo mật */}
      <div style={{
        padding: '32px 28px',
        background: 'rgba(12, 12, 15, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        marginBottom: '28px',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#10b981', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
          <Shield size={14} /> Bảo Mật &amp; Quyền Riêng Tư
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '0 0 10px 0', letterSpacing: '-0.02em' }}>
          Chính Sách Bảo Mật (Privacy Policy)
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.6, margin: 0 }}>
          Cập nhật lần cuối: <strong>04/10/2026</strong>. Chính sách này giải thích rõ ràng và minh bạch về cách ứng dụng và trang web <strong>noxis home</strong> thu thập, lưu trữ, sử dụng và bảo vệ thông tin của bạn khi tích hợp với Discord.
        </p>
      </div>

      {/* Nội dung chi tiết */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            1. Dữ Liệu Chúng Tôi Thu Thập
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: '0 0 10px 0' }}>
            Chúng tôi chỉ thu thập các dữ liệu tối thiểu cần thiết để ứng dụng hoạt động và phục vụ bạn:
          </p>
          <ul style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Dữ liệu tài khoản Discord công khai (Scope identify):</strong> Discord User ID, tên người dùng (username/global name) và ảnh đại diện (avatar). Chúng tôi <em>không</em> có quyền truy cập mật khẩu Discord hay email cá nhân của bạn qua OAuth2 cơ bản.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Dữ liệu cấu hình phiên:</strong> Thông tin phòng thoại kết nối (Channel ID, Guild ID), nội dung hiển thị trạng thái Rich Presence và các tùy chọn tiện ích bạn chủ động thiết lập.
            </li>
            <li>
              <strong>Dữ liệu nhật ký máy chủ (Server Logs):</strong> Địa chỉ IP tạm thời và nhật ký truy cập tiêu chuẩn phục vụ mục đích chống tấn công mạng (DDoS/Brute-force) và bảo trì kỹ thuật.
            </li>
          </ul>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            2. Cách Thức Chúng Tôi Sử Dụng Thông Tin
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: '0 0 10px 0' }}>
            Dữ liệu được thu thập chỉ được dùng cho các mục đích chính đáng sau:
          </p>
          <ul style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            <li style={{ marginBottom: '6px' }}>Khởi tạo và duy trì các phiên kết nối thoại 24/7 theo yêu cầu của bạn.</li>
            <li style={{ marginBottom: '6px' }}>Đồng bộ trạng thái Rich Presence cá nhân lên Discord Gateway.</li>
            <li style={{ marginBottom: '6px' }}>Xác thực quyền hạn đăng nhập vào Bảng điều khiển quản lý (Dashboard).</li>
            <li>Giám sát hiệu năng hệ thống và phát hiện các hành vi gian lận hoặc phá hoại dịch vụ.</li>
          </ul>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            3. Cam Kết Bảo Vệ Dữ Liệu &amp; Không Chia Sẻ Bên Thứ Ba
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: '0 0 10px 0' }}>
            <strong>Chúng tôi tuyệt đối KHÔNG bán, cho thuê, trao đổi hoặc thương mại hóa dữ liệu người dùng dưới bất kỳ hình thức nào.</strong>
          </p>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            Toàn bộ lưu lượng truy cập được mã hóa theo giao thức chuẩn HTTPS/TLS. Các phiên đăng nhập được bảo vệ qua hệ thống Session Cookies an toàn với cờ HTTP-Only.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            4. Quyền Kiểm Soát &amp; Xóa Dữ Liệu Của Người Dùng (Right to Delete)
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: '0 0 10px 0' }}>
            Người dùng có toàn quyền kiểm soát và yêu cầu xóa bỏ vĩnh viễn dữ liệu của mình bất cứ lúc nào:
          </p>
          <ul style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Tự xóa phiên:</strong> Bạn có thể nhấn nút <em>"Xóa toàn bộ"</em> hoặc xóa lẻ từng token/phiên ngay trên giao diện Kho Quản Lý Token trong Dashboard.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Hủy quyền ứng dụng:</strong> Bạn có thể thu hồi quyền truy cập của ứng dụng bất cứ lúc nào tại mục Cài đặt Discord &gt; Ứng dụng được ủy quyền (Authorized Apps).
            </li>
            <li>
              <strong>Yêu cầu xóa toàn diện tài khoản:</strong> Liên hệ với quản trị viên qua Discord để yêu cầu xóa sạch hồ sơ và dữ liệu liên quan khỏi cơ sở dữ liệu.
            </li>
          </ul>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            5. Dịch Vụ Của Bên Thứ Ba (Discord API)
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            Ứng dụng tương tác trực tiếp với máy chủ của Discord Inc. thông qua Discord Developer API. Dữ liệu khi truyền tải qua hạ tầng Discord sẽ chịu sự điều chỉnh của 
            <a href="https://discord.com/privacy" target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none', margin: '0 4px' }}>Chính sách Bảo mật của Discord</a>.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px', background: 'rgba(255, 255, 255, 0.02)' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
            6. Liên Hệ Phụ Trách Bảo Mật
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
            Nếu bạn có thắc mắc hoặc yêu cầu liên quan đến quyền riêng tư và dữ liệu cá nhân, vui lòng liên hệ quản trị viên qua Discord: <strong>td!102</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
