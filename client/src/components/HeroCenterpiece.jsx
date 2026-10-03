import React, { useRef, useState } from 'react';

/**
 * Hero 3 cột: brand (trái) | nhân vật trung tâm (giữa) | dàn profile xéo (phải).
 * Có các nút tương tác (Hotspots) ghim trên cơ thể nhân vật:
 * - Crown: Meta VR Gateway Status
 * - Core: 24/7 Voice Engine & Đổi hệ màu Neon
 * - Comms: Gateway Sync & Token Stats
 */
export default function HeroCenterpiece({
  brandTag = 'TDINTASKED // 24-7 PRESENCE',
  title = 'Biến profile của bạn thành nơi trưng bày sở thích',
  description = 'Hạ tầng đám mây giữ kết nối voice channel vĩnh cửu, giả lập Rich Presence đa nền tảng.',
  accentColor = '#38bdf8',
  characterImg,
  ctaHref = '#',
  ctaLabel = 'Đăng nhập Discord',
  onCta,
  sideProfiles = [],
}) {
  const figureRef = useRef(null);
  const [activeColor, setActiveColor] = useState(accentColor);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [shockwaves, setShockwaves] = useState([]);

  // Hệ màu Neon có thể xoay vòng khi click vào nhân vật
  const neonPalettes = [
    { color: '#38bdf8', name: 'Glacier Blue' },
    { color: '#a855f7', name: 'Phantom Purple' },
    { color: '#10b981', name: 'Matrix Emerald' },
    { color: '#f59e0b', name: 'Cyber Amber' },
    { color: '#f43f5e', name: 'Neon Crimson' }
  ];

  // Phát âm thanh synth khoa học viễn tưởng siêu nhẹ bằng Web Audio API
  const playCyberBeep = (freq = 680) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.15);
    } catch {
      // Bỏ qua nếu trình duyệt chặn audio policy
    }
  };

  // Kích hoạt sóng shockwave và chuyển màu neon
  const handleTriggerShockwave = (e, hotspotId, customFreq = 720) => {
    e.stopPropagation();
    playCyberBeep(customFreq);
    setActiveHotspot(prev => prev === hotspotId ? null : hotspotId);

    // Đổi màu neon tiếp theo
    const currentIndex = neonPalettes.findIndex(p => p.color === activeColor);
    const nextPalette = neonPalettes[(currentIndex + 1) % neonPalettes.length];
    setActiveColor(nextPalette.color);

    // Tạo hiệu ứng sóng năng lượng
    const id = Date.now();
    setShockwaves(prev => [...prev.slice(-3), id]);
    setTimeout(() => {
      setShockwaves(prev => prev.filter(swId => swId !== id));
    }, 700);
  };

  // Nghiêng nhân vật rất nhẹ theo vị trí chuột trong sân khấu
  const handleMove = (e) => {
    const stage = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - stage.left) / stage.width - 0.5;
    const y = (e.clientY - stage.top) / stage.height - 0.5;
    if (figureRef.current) {
      figureRef.current.style.setProperty('--rx', `${x * 10}deg`);
      figureRef.current.style.setProperty('--ry', `${y * -6}deg`);
    }
  };
  const handleLeave = () => {
    if (figureRef.current) {
      figureRef.current.style.setProperty('--rx', '0deg');
      figureRef.current.style.setProperty('--ry', '0deg');
    }
  };

  // Vị trí/độ trễ cho hạt sáng bay lên
  const sparks = [-60, -30, -10, 15, 40, 65].map((dx, i) => ({
    dx, left: 50 + dx * 0.4, delay: i * 0.85,
  }));

  return (
    <div className="hero-rig" style={{ '--c': activeColor }}>
      {/* ---- Trái: thương hiệu ---- */}
      <div className="hero-brand">
        <span className="ps-tag">{brandTag}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="hero-cta-row">
          <button 
            type="button"
            onClick={onCta}
            className="btn-neya-ghost" 
            style={{ padding: '12px 24px', borderRadius: 999, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', fontWeight: 600 }}
          >
            Xem demo
          </button>
        </div>
      </div>

      {/* ---- Giữa: sân khấu nhân vật ---- */}
      <div className="char-stage" onMouseMove={handleMove} onMouseLeave={handleLeave}>
        <div className="char-glow" />
        <div className="char-sparks" aria-hidden="true">
          {sparks.map((s, i) => (
            <span key={i} style={{ left: `${s.left}%`, '--dx': `${s.dx}px`, animationDelay: `${s.delay}s` }} />
          ))}
        </div>

        <div 
          className="char-figure" 
          ref={figureRef}
          onClick={(e) => handleTriggerShockwave(e, 'core', 650)}
          title="Nhấp vào để đổi màu neon & kích hoạt hiệu ứng"
          style={{ cursor: 'pointer' }}
        >
          {characterImg
            ? <img src={characterImg} alt="Linh vật tdintasked" draggable={false} />
            : <div style={{ aspectRatio: '3/4', borderRadius: 24, background: 'rgba(255,255,255,.04)', border: '1px dashed rgba(255,255,255,.2)' }} />}

          {/* Sóng xung kích Shockwaves */}
          {shockwaves.map(swId => (
            <div key={swId} className="char-shockwave" />
          ))}

          {/* --- NÚT TƯƠNG TÁC 1: VƯƠNG MIỆN / CROWN (Top: 7%, Left: 51%) --- */}
          <button 
            type="button"
            className={`char-hotspot ${activeHotspot === 'crown' ? 'is-active' : ''}`}
            style={{ top: '8%', left: '52%' }}
            onClick={(e) => handleTriggerShockwave(e, 'crown', 920)}
            aria-label="Winter Crown Oculus VR Gateway"
          >
            <div className="char-hotspot-beacon">
              <span className="char-hotspot-ring" />
              <span className="char-hotspot-core" />
            </div>
            <div className="char-hotspot-tooltip">
              <span className="hotspot-chip">👑 SYSTEM CROWN</span>
              <span className="hotspot-title">Meta Quest VR Status</span>
              <span className="hotspot-desc">Giả lập kính thực tế ảo độc quyền</span>
            </div>
          </button>

          {/* --- NÚT TƯƠNG TÁC 2: TRÁI TIM / CYBER CORE (Top: 32%, Left: 49%) --- */}
          <button 
            type="button"
            className={`char-hotspot ${activeHotspot === 'core' ? 'is-active' : ''}`}
            style={{ top: '32%', left: '49%' }}
            onClick={(e) => handleTriggerShockwave(e, 'core', 680)}
            aria-label="Cyber Core 24/7 Voice Engine"
          >
            <div className="char-hotspot-beacon">
              <span className="char-hotspot-ring" />
              <span className="char-hotspot-core" style={{ width: 11, height: 11 }} />
            </div>
            <div className="char-hotspot-tooltip">
              <span className="hotspot-chip">⚡ CYBER CORE</span>
              <span className="hotspot-title">24/7 Voice Cloud Engine</span>
              <span className="hotspot-desc">Bấm để đổi màu Neon trang phục</span>
            </div>
          </button>

          {/* --- NÚT TƯƠNG TÁC 3: CỔ TAY / GĂNG TAY COMMS (Top: 48%, Left: 24%) --- */}
          <button 
            type="button"
            className={`char-hotspot ${activeHotspot === 'comms' ? 'is-active' : ''}`}
            style={{ top: '48%', left: '24%' }}
            onClick={(e) => handleTriggerShockwave(e, 'comms', 540)}
            aria-label="Comms Gateway Token Hub"
          >
            <div className="char-hotspot-beacon">
              <span className="char-hotspot-ring" />
              <span className="char-hotspot-core" />
            </div>
            <div className="char-hotspot-tooltip">
              <span className="hotspot-chip">📡 COMMS GATEWAY</span>
              <span className="hotspot-title">Multi-Token Synced</span>
              <span className="hotspot-desc">2,379 Tokens đang kết nối live</span>
            </div>
          </button>
        </div>

        <div className="char-ring" />
        <a href={ctaHref} className="char-cta" onClick={onCta}>
          {ctaLabel} <span aria-hidden="true">→</span>
        </a>
      </div>

      {/* ---- Phải: dàn profile xéo ---- */}
      <div className="side-fan">
        {sideProfiles.slice(0, 3).map((p, i) => (
          <div key={i} className="fan-card">
            <img src={p.img} alt={p.name || `Profile ${i + 1}`} draggable={false} />
          </div>
        ))}
      </div>
    </div>
  );
}
