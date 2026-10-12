import React from 'react';

export default function Footer({ onNavigate }) {
  const year = new Date().getFullYear();

  return (
    <footer style={{
      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
      background: 'rgba(8, 8, 10, 0.88)',
      backdropFilter: 'blur(16px)',
      padding: '40px 24px 32px',
      marginTop: '60px',
      position: 'relative',
      zIndex: 10
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '24px'
      }}>
        {/* Brand & Description */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span style={{ fontWeight: 800, fontSize: '16px', color: '#ffffff', letterSpacing: '-0.03em' }}>
              NOXIS HOME<span style={{ color: '#94a3b8', fontSize: '13px', marginLeft: '2px', fontWeight: 600 }}>OS</span>
            </span>
            <span style={{
              fontSize: '10px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              padding: '2px 8px',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.05)',
              color: '#e2e8f0',
              border: '1px solid rgba(255, 255, 255, 0.15)'
            }}>
              OBSIDIAN CLOUD v5.2
            </span>
          </div>
          <p style={{ color: '#64748b', fontSize: '12.5px', margin: 0, maxWidth: '420px', lineHeight: 1.5 }}>
            Hạ tầng tự động hóa đám mây thế hệ mới cho Discord. Giữ kết nối Voice 24/7, đồng bộ Rich Presence và quản lý token an toàn.
          </p>
        </div>

        {/* Legal Links (Required for Discord Bot Verification) */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => onNavigate && onNavigate('terms')}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              padding: '4px 0',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
          >
            Điều Khoản Dịch Vụ
          </button>

          <span style={{ color: 'rgba(255, 255, 255, 0.15)', fontSize: '12px' }}>•</span>

          <button
            type="button"
            onClick={() => onNavigate && onNavigate('privacy')}
            style={{
              background: 'none',
              border: 'none',
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: 500,
              cursor: 'pointer',
              padding: '4px 0',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
          >
            Chính Sách Bảo Mật
          </button>

          <span style={{ color: 'rgba(255, 255, 255, 0.15)', fontSize: '12px' }}>•</span>

          <a
            href="https://discord.gg"
            target="_blank"
            rel="noreferrer"
            style={{
              color: '#94a3b8',
              fontSize: '13px',
              fontWeight: 500,
              textDecoration: 'none',
              padding: '4px 0',
              transition: 'color 0.2s'
            }}
            onMouseEnter={e => e.currentTarget.style.color = '#ffffff'}
            onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
          >
            Hỗ Trợ Discord
          </a>
        </div>
      </div>

      <div style={{
        maxWidth: '1200px',
        margin: '24px auto 0',
        paddingTop: '16px',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        color: '#64748b',
        fontSize: '11.5px'
      }}>
        <span>© {year} noxis home. Mọi quyền được bảo lưu.</span>
        <span>Không liên kết trực thuộc hoặc ủy quyền bởi Discord Inc.</span>
      </div>
    </footer>
  );
}
