import React, { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Carousel profile 3D: tự xoay, kéo chuột/vuốt để xoay, bấm card để đưa ra giữa.
 * Ánh sáng: đèn bám theo chuột (specular), card xa tối dần, rim light, phản chiếu sàn.
 * Style nằm trong winter-polish.css. Nhận cùng mảng `profiles` mà Hero.jsx đang dùng.
 */
export default function ProfileStage3D({ profiles, autoMs = 4200, onChange }) {
  const n = profiles.length;
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const s = useRef({ pos: 0, target: 0, drag: false, startX: 0, startT: 0, moved: 0, hover: false, tx: 0, ty: 0, gx: 0, gy: 0 });
  const [active, setActive] = useState(0);

  // đưa card i ra giữa theo đường ngắn nhất
  const goTo = useCallback((i) => {
    const st = s.current;
    st.target += ((((i - st.target + n / 2) % n) + n) % n) - n / 2;
  }, [n]);

  useEffect(() => {
    const st = s.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf, last = -1;

    const tick = () => {
      const stage = stageRef.current;
      if (!stage) return;
      const spacing = Math.max(130, Math.min(230, stage.clientWidth * 0.26));

      st.pos += (st.target - st.pos) * 0.1;
      st.tx += (st.gx - st.tx) * 0.08;   // nghiêng mượt theo chuột
      st.ty += (st.gy - st.ty) * 0.08;

      let front = 0, best = 9;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        let d = i - st.pos;
        d = ((((d + n / 2) % n) + n) % n) - n / 2;      // khoảng cách tới giữa, trong [-n/2, n/2)
        const ad = Math.abs(d), near = 1 - Math.min(ad, 1);
        el.style.transform =
          `translate3d(${d * spacing}px, ${ad * 10}px, ${-ad * 170}px) ` +
          `rotateX(${st.ty * -9 * near}deg) rotateY(${-d * 46 + st.tx * 12 * near}deg) scale(${1 - ad * 0.08})`;
        el.style.zIndex = Math.round(100 - ad * 10);
        el.style.opacity = Math.max(0.15, 1 - Math.max(0, ad - 1) * 1.6).toFixed(2); // mờ dần ở chỗ "vòng"
        el.style.setProperty('--lit', (1 - Math.min(1, ad) * 0.55).toFixed(3));
        if (ad < best) { best = ad; front = i; }
      });
      if (front !== last) { last = front; setActive(front); onChange && onChange(profiles[front]); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const timer = reduce ? null : setInterval(() => {
      if (!st.hover && !st.drag) st.target = Math.round(st.target) + 1;
    }, autoMs);

    // kéo để xoay: nghe trên window để không mất sự kiện click của card
    const onMove = (e) => {
      if (!st.drag || !stageRef.current) return;
      const spacing = Math.max(130, Math.min(230, stageRef.current.clientWidth * 0.26));
      const dx = e.clientX - st.startX;
      st.moved = Math.max(st.moved, Math.abs(dx));
      st.target = st.startT - dx / spacing;
    };
    const onUp = () => {
      if (!st.drag) return;
      st.drag = false;
      st.target = Math.round(st.target);   // nhả tay -> khớp vào card gần nhất
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      cancelAnimationFrame(raf);
      timer && clearInterval(timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [n, autoMs]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleMove = (e) => {
    const r = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    stageRef.current.style.setProperty('--lx', `${(x * 100).toFixed(1)}%`);
    stageRef.current.style.setProperty('--ly', `${(y * 100).toFixed(1)}%`);
    s.current.gx = (x - 0.5) * 2;
    s.current.gy = (y - 0.5) * 2;
  };

  const cur = profiles[active] || profiles[0];

  return (
    <div className="ps-wrap" style={{ '--c': cur.color }}>
      <div
        ref={stageRef}
        className="ps-stage"
        onPointerMove={handleMove}
        onPointerEnter={() => { s.current.hover = true; }}
        onPointerLeave={() => { s.current.hover = false; s.current.gx = 0; s.current.gy = 0; }}
        onPointerDown={(e) => { const st = s.current; st.drag = true; st.moved = 0; st.startX = e.clientX; st.startT = st.target; }}
      >
        <div className="ps-light" />
        {profiles.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => (cardRefs.current[i] = el)}
            className="ps-card"
            style={{ '--c': p.color }}
            onClick={() => { if (s.current.moved < 6) goTo(i); }}
          >
            <img src={p.img} alt={`Profile ${p.name} — ${p.tag}`} draggable={false} />
            <span className="ps-glare" />
          </div>
        ))}
        <div className="ps-floor" />
      </div>

      <div className="ps-caption">
        <span className="ps-tag">{cur.icon}{cur.tag}</span>
        <h3>{cur.name}</h3>
        <p>{cur.desc}</p>
        <div className="ps-dots">
          {profiles.map((p, i) => (
            <button
              key={p.id}
              className={`ps-dot${i === active ? ' on' : ''}`}
              style={{ '--c': p.color }}
              aria-label={`Xem profile ${p.name}`}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
