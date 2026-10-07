import { useEffect } from 'react';

/**
 * SecurityGuard.jsx — Bảo vệ âm thầm (Silent Protection)
 * Đã gỡ bỏ chặn chuột phải và chặn F12 để không gây phiền hà người dùng.
 * Chỉ giữ lại Frame-Buster để chống bị nhúng vào iframe lừa đảo (Clickjacking).
 */
export default function SecurityGuard() {
  useEffect(() => {
    // Frame Buster: Chống các website giả mạo nhúng iframe để phishing
    try {
      if (window.top !== window.self) {
        window.top.location = window.self.location;
      }
    } catch (_) {}
  }, []);

  return null;
}
