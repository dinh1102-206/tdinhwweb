import React from 'react';
import { ArrowLeft, Shield, FileText, Lock, CheckCircle2 } from 'lucide-react';

export default function TermsOfService({ onBack }) {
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

      {/* Header Điều khoản */}
      <div style={{
        padding: '32px 28px',
        background: 'rgba(12, 12, 15, 0.85)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '16px',
        marginBottom: '28px',
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: '#38bdf8', fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
          <FileText size={14} /> Pháp Lý &amp; Quy Định
        </div>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: '#ffffff', margin: '0 0 10px 0', letterSpacing: '-0.02em' }}>
          Điều Khoản Dịch Vụ (Terms of Service)
        </h1>
        <p style={{ color: '#94a3b8', fontSize: '13.5px', lineHeight: 1.6, margin: 0 }}>
          Cập nhật lần cuối: <strong>04/10/2026</strong>. Bằng việc truy cập hoặc sử dụng ứng dụng bot và các dịch vụ thuộc hệ sinh thái <strong>noxis home</strong>, bạn đồng ý tuân thủ toàn bộ các điều khoản được quy định dưới đây.
        </p>
      </div>

      {/* Nội dung chi tiết */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            1. Chấp Thuận Điều Khoản &amp; Tuân Thủ Discord TOS
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            Dịch vụ của chúng tôi cung cấp các tiện ích hỗ trợ người dùng Discord như giữ kết nối thoại (Voice 24/7), tùy biến Rich Presence (RPC), tự động hóa phản hồi, quản lý danh sách token và các tính năng mở rộng. Khi sử dụng, người dùng có trách nhiệm đồng thời tuân thủ nghiêm ngặt 
            <a href="https://discord.com/terms" target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none', margin: '0 4px' }}>Điều khoản Dịch vụ của Discord</a> và 
            <a href="https://discord.com/guidelines" target="_blank" rel="noreferrer" style={{ color: '#38bdf8', textDecoration: 'none', margin: '0 4px' }}>Nguyên tắc Cộng đồng của Discord</a>.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            2. Quyền Và Trách Nhiệm Của Người Dùng
          </h2>
          <ul style={{ paddingLeft: '20px', color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            <li style={{ marginBottom: '8px' }}>
              <strong>Tài khoản &amp; Quyền truy cập:</strong> Bạn chịu trách nhiệm về việc bảo mật các mã token, dữ liệu đăng nhập và các hành động phát sinh từ tài khoản của bạn.
            </li>
            <li style={{ marginBottom: '8px' }}>
              <strong>Hành vi nghiêm cấm:</strong> Nghiêm cấm sử dụng ứng dụng cho các hành vi quấy rối, phá hoại máy chủ, phân phối phần mềm độc hại, lừa đảo (phishing), vi phạm pháp luật hiện hành hoặc cố ý làm gián đoạn hạ tầng máy chủ của hệ thống.
            </li>
            <li>
              <strong>Hạn ngạch &amp; Tỷ lệ request:</strong> Nghiêm cấm hành vi tấn công DDoS, spam request gây quá tải hệ thống API của noxis home.
            </li>
          </ul>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            3. Tính Khả Dụng &amp; Miễn Trừ Trách Nhiệm
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: '0 0 10px 0' }}>
            Dịch vụ được cung cấp trên cơ sở nguyên trạng <em>"AS IS"</em> và <em>"AS AVAILABLE"</em>. Chúng tôi nỗ lực tối đa để duy trì thời gian hoạt động liên tục (uptime 99.9%), tuy nhiên không cam kết dịch vụ sẽ hoàn toàn không bị gián đoạn trong các trường hợp Discord thay đổi API, bảo trì máy chủ định kỳ hoặc sự cố mạng bất khả kháng.
          </p>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            noxis home không chịu trách nhiệm đối với bất kỳ thiệt hại trực tiếp hoặc gián tiếp nào, bao gồm nhưng không giới hạn ở việc tài khoản người dùng bị hạn chế tính năng hoặc cấm bởi Discord do vi phạm quy tắc sử dụng của nền tảng này.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            4. Điểm Thưởng, Credit &amp; Giao Dịch
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            Các điểm thưởng (Points), Credit dùng thử và các gói nâng cấp thành viên trên hệ thống được sử dụng nội bộ để mở khóa tiện ích điện toán đám mây. Các điểm này không có giá trị quy đổi thành tiền mặt thực tế và không thể chuyển nhượng trái phép ngoài hệ thống.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '12px' }}>
            5. Chấm Dứt Dịch Vụ &amp; Thay Đổi Điều Khoản
          </h2>
          <p style={{ color: '#cbd5e1', fontSize: '13.5px', lineHeight: 1.7, margin: 0 }}>
            Chúng tôi bảo lưu quyền đình chỉ hoặc khóa vĩnh viễn quyền truy cập của bất kỳ người dùng nào cố tình vi phạm các điều khoản này mà không cần báo trước. Chúng tôi có quyền cập nhật các điều khoản dịch vụ vào bất kỳ thời điểm nào; các thay đổi sẽ có hiệu lực ngay khi được đăng tải trên trang này.
          </p>
        </section>

        <section className="glass-panel" style={{ padding: '24px 26px', borderRadius: '14px', background: 'rgba(255, 255, 255, 0.02)' }}>
          <h2 style={{ fontSize: '17px', fontWeight: 700, color: '#ffffff', marginBottom: '10px' }}>
            6. Thông Tin Liên Hệ
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '13px', lineHeight: 1.6, margin: 0 }}>
            Nếu bạn có bất kỳ câu hỏi nào liên quan đến Điều khoản Dịch vụ hoặc cần hỗ trợ xác minh ứng dụng, vui lòng liên hệ qua Discord chính thức: <strong>td!102</strong> hoặc gửi yêu cầu tại máy chủ hỗ trợ.
          </p>
        </section>
      </div>
    </div>
  );
}
