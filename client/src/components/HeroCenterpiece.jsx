import React, { useRef } from 'react';

/**
 * Hero 3 cột: brand (trái) | nhân vật trung tâm (giữa) | dàn profile xéo (phải).
 * accentColor: màu chủ đạo của vầng sáng/vòng bệ/nút (hex hoặc css color).
 * characterImg: ảnh nhân vật PNG nền trong suốt, đứng thẳng, canh giữa khung.
 * ctaHref/ctaLabel/onCta: nút hành động thật (Login Discord, vào Dashboard...).
 * sideProfiles: 3 ảnh nhỏ cho dàn xéo bên phải (tái dùng ảnh showcase có sẵn).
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

  // Nghiêng nhân vật rất nhẹ theo vị trí chuột trong sân khấu — không dùng state để khỏi re-render mỗi frame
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

  // Vị trí/độ trễ cho hạt sáng bay lên — cố định số lượng để DOM nhẹ
  const sparks = [-60, -30, -10, 15, 40, 65].map((dx, i) => ({
    dx, left: 50 + dx * 0.4, delay: i * 0.85,
  }));

  return (
    <div className="hero-rig" style={{ '--c': accentColor }}>
      {/* ---- Trái: thương hiệu ---- */}
      <div className="hero-brand">
        <span className="ps-tag">{brandTag}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="hero-cta-row">
          <a href={ctaHref} className="btn-neya-ghost" style={{ padding: '12px 22px', borderRadius: 999 }}>
            Xem demo
          </a>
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
        <div className="char-figure" ref={figureRef}>
          {characterImg
            ? <img src={characterImg} alt="Linh vật tdintasked" draggable={false} />
            : <div style={{ aspectRatio: '3/4', borderRadius: 24, background: 'rgba(255,255,255,.04)', border: '1px dashed rgba(255,255,255,.2)' }} />}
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
