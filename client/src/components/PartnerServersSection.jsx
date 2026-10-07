import React, { useState, useEffect } from 'react';
import { Users, ExternalLink, ShieldCheck, Sparkles, CheckCircle2, Copy, Check } from 'lucide-react';

export default function PartnerServersSection({ onNavigateAdmin }) {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  const handleCopyInvite = (e, server) => {
    e.preventDefault();
    e.stopPropagation();
    const url = server.inviteUrl || `https://discord.gg/${server.id}`;
    navigator.clipboard.writeText(url);
    setCopiedId(server.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        const res = await fetch('/api/partner-servers');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.partners) && data.partners.length > 0) {
            setPartners(data.partners);
          }
        }
      } catch (err) {
        console.error('Fetch partners error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPartners();
  }, []);

  // Default fallback partners if DB is empty
  const displayPartners = partners.length > 0 ? partners : [
    {
      id: 'p1',
      name: 'Winter Community & Lounge',
      icon: 'https://cdn.discordapp.com/icons/1531113946663354539/a_00000000000000000000000000000000.png',
      banner: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=60',
      inviteUrl: 'https://discord.gg',
      memberCount: 3840,
      onlineCount: 620,
      description: 'Cộng đồng treo voice, trải nghiệm Discord Rich Presence và giao lưu công nghệ lớn nhất.',
      verified: true
    },
    {
      id: 'p2',
      name: 'Cyber Tasked Lab',
      icon: 'https://cdn.discordapp.com/embed/avatars/0.png',
      banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=60',
      inviteUrl: 'https://discord.gg',
      memberCount: 1950,
      onlineCount: 310,
      description: 'Không gian chia sẻ tool tự động hóa, webhook, custom presence & bảo mật Discord.',
      verified: true
    },
    {
      id: 'p3',
      name: 'Aesthetic Music & Chill',
      icon: 'https://cdn.discordapp.com/embed/avatars/3.png',
      banner: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&auto=format&fit=crop&q=60',
      inviteUrl: 'https://discord.gg',
      memberCount: 5200,
      onlineCount: 890,
      description: 'Phòng nghe nhạc Lofi, Spotify Sync 24/7 và giao lưu chill cùng anh em toàn quốc.',
      verified: false
    }
  ];

  // Duplicate for seamless infinite marquee loop
  const marqueeItems = [...displayPartners, ...displayPartners];

  return (
    <section id="partners" className="fade-in-section is-visible" style={{
      maxWidth: '100%',
      margin: '60px 0 80px',
      overflow: 'hidden',
      position: 'relative'
    }}>
      {/* Ambient Section Glow */}
      <div style={{
        position: 'absolute',
        top: '20%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '85%',
        maxWidth: '1200px',
        height: '380px',
        background: 'radial-gradient(ellipse at center, rgba(255, 255, 255, 0.04) 0%, rgba(203, 213, 225, 0.02) 50%, transparent 75%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        zIndex: 0
      }} aria-hidden="true" />

      {/* Section Header */}
      <div style={{ textAlign: 'center', marginBottom: '38px', padding: '0 5%' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '4px 12px',
          borderRadius: '6px',
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          color: '#e4e4e7',
          fontSize: '11px',
          fontFamily: 'var(--font-mono)',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          marginBottom: '12px'
        }}>
          <Users size={13} color="#ffffff" />
          <span>Mạng Lưới Máy Chủ Đối Tác</span>
        </div>

        <h2 style={{
          fontSize: 'clamp(26px, 3.2vw, 40px)',
          fontWeight: 800,
          letterSpacing: '-0.03em',
          color: '#f4f4f5',
          marginBottom: '10px'
        }}>
          Cộng đồng liên kết &amp; Server đối tác chính thức
        </h2>

        <p style={{
          fontSize: '14.5px',
          color: '#a1a1aa',
          maxWidth: '600px',
          margin: '0 auto',
          lineHeight: 1.6
        }}>
          Tham gia các máy chủ Discord uy tín đã tích hợp hạ tầng hệ thống của chúng tôi để nhận ưu đãi và kết nối cộng đồng.
        </p>
      </div>

      {/* Subtle Side Fade Gradients for Seamless Marquee */}
      <div className="partner-fade-mask partner-fade-left" style={{
        position: 'absolute',
        top: '120px',
        left: 0,
        bottom: 0,
        width: '120px',
        background: 'linear-gradient(to right, #06080d 20%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 10
      }} />
      <div className="partner-fade-mask partner-fade-right" style={{
        position: 'absolute',
        top: '120px',
        right: 0,
        bottom: 0,
        width: '120px',
        background: 'linear-gradient(to left, #06080d 20%, transparent 100%)',
        pointerEvents: 'none',
        zIndex: 10
      }} />

      {/* Running Marquee Container */}
      <div style={{ width: '100%', overflow: 'hidden', padding: '10px 0' }}>
        <div className="partner-marquee-track">
          {marqueeItems.map((server, idx) => (
            <div
              key={`${server.id}-${idx}`}
              style={{
                width: '320px',
                flexShrink: 0,
                borderRadius: '16px',
                background: 'rgba(14, 18, 27, 0.88)',
                border: '1px solid rgba(255, 255, 255, 0.09)',
                overflow: 'hidden',
                boxShadow: '0 12px 30px rgba(0, 0, 0, 0.6)',
                transition: 'all 0.25s ease',
                display: 'flex',
                flexDirection: 'column'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                e.currentTarget.style.boxShadow = '0 18px 40px rgba(0, 0, 0, 0.8)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                e.currentTarget.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.6)';
              }}
            >
              {/* Server Banner */}
              <div style={{
                height: '90px',
                width: '100%',
                position: 'relative',
                background: server.banner 
                  ? `url(${server.banner}) center/cover no-repeat` 
                  : 'linear-gradient(135deg, #1e1b4b 0%, #172554 50%, #0f172a 100%)'
              }}>
                {server.verified && (
                  <span style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    background: 'rgba(0, 0, 0, 0.65)',
                    backdropFilter: 'blur(4px)',
                    color: '#38bdf8',
                    padding: '3px 8px',
                    borderRadius: '9999px',
                    fontSize: '10px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    border: '1px solid rgba(56, 189, 248, 0.3)'
                  }}>
                    <CheckCircle2 size={11} color="#38bdf8" /> ĐỐI TÁC
                  </span>
                )}
              </div>

              {/* Server Info Body */}
              <div style={{ padding: '0 16px 16px', position: 'relative', flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Floating Avatar */}
                <div style={{
                  position: 'relative',
                  marginTop: '-32px',
                  marginBottom: '10px',
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  border: '3px solid #11141c',
                  overflow: 'hidden',
                  background: '#181b24',
                  boxShadow: '0 4px 14px rgba(0, 0, 0, 0.6)'
                }}>
                  <img 
                    src={server.icon || "https://cdn.discordapp.com/embed/avatars/0.png"} 
                    alt={server.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => { e.currentTarget.src = "https://cdn.discordapp.com/embed/avatars/0.png"; }}
                  />
                  {/* Online Indicator Green Dot */}
                  <div style={{
                    position: 'absolute',
                    bottom: '2px',
                    right: '2px',
                    width: '10px',
                    height: '10px',
                    borderRadius: '50%',
                    background: '#22c55e',
                    border: '2px solid #11141c'
                  }} />
                </div>

                {/* Server Title */}
                <h4 style={{
                  fontSize: '15px',
                  fontWeight: 700,
                  color: '#f8fafc',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  marginBottom: '4px'
                }}>
                  {server.name}
                </h4>

                {/* Stats: Online & Members */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  fontSize: '11.5px',
                  color: '#94a3b8',
                  marginBottom: '10px'
                }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                    <strong style={{ color: '#e2e8f0' }}>{server.onlineCount || 20}</strong> Trực tuyến
                  </span>
                  <span>·</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#94a3b8', display: 'inline-block' }} />
                    <strong style={{ color: '#e2e8f0' }}>{server.memberCount || 100}</strong> Thành viên
                  </span>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: '12px',
                  color: '#71717a',
                  lineHeight: 1.5,
                  marginBottom: '16px',
                  flex: 1,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden'
                }}>
                  {server.description || 'Máy chủ đối tác chính thức tham gia hệ sinh thái.'}
                </p>

                {/* Action Buttons: Join & Copy Invite */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <a
                    href={server.inviteUrl || 'https://discord.gg'}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      flex: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      padding: '9px 12px',
                      borderRadius: '10px',
                      background: '#5865F2',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 700,
                      textDecoration: 'none',
                      transition: 'all 0.15s ease',
                      boxShadow: '0 4px 14px rgba(88, 101, 242, 0.4)'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#4752c4';
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#5865F2';
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <svg width="14" height="11" viewBox="0 0 127.14 96.36" fill="currentColor">
                      <path d="M107.7,8.07A105.15,105.15,0,0,0,81.47,0a72.06,72.06,0,0,0-3.36,6.83A97.68,97.68,0,0,0,49,6.83,72.37,72.37,0,0,0,45.64,0,105.89,105.89,0,0,0,19.39,8.09C2.79,32.65-1.71,56.6.54,80.21h0A105.73,105.73,0,0,0,32.71,96.36,77.7,77.7,0,0,0,39.6,85.25a68.42,68.42,0,0,1-10.85-5.18c.91-.66,1.8-1.34,2.66-2a75.57,75.57,0,0,0,64.32,0c.87.71,1.76,1.39,2.66,2a68.68,68.68,0,0,1-10.87,5.19,77,77,0,0,0,6.89,11.1A105.25,105.25,0,0,0,126.6,80.22h0C129.24,52.84,122.09,29.11,107.7,8.07ZM42.45,65.69C36.18,65.69,31,60,31,53s5-12.74,11.43-12.74S54,45.91,53.89,53,48.84,65.69,42.45,65.69Zm42.24,0C78.41,65.69,73.25,60,73.25,53s5-12.74,11.44-12.74S96.23,45.91,96.12,53,91.08,65.69,84.69,65.69Z"/>
                    </svg>
                    <span>Tham Gia</span>
                  </a>

                  <button
                    type="button"
                    onClick={(e) => handleCopyInvite(e, server)}
                    title="Sao chép liên kết mời"
                    style={{
                      padding: '9px 12px',
                      borderRadius: '10px',
                      background: copiedId === server.id ? 'rgba(16, 185, 129, 0.2)' : 'rgba(255, 255, 255, 0.06)',
                      border: '1px solid ' + (copiedId === server.id ? 'rgba(16, 185, 129, 0.4)' : 'rgba(255, 255, 255, 0.12)'),
                      color: copiedId === server.id ? '#34d399' : '#e2e8f0',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      transition: 'all 0.2s'
                    }}
                  >
                    {copiedId === server.id ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedId === server.id ? 'Đã Copy' : 'Copy'}</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
