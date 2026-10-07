import React, { useState, useEffect, useRef } from 'react';
import { ShieldAlert, Lock, AlertTriangle, EyeOff, Terminal, X } from 'lucide-react';
import { cyberAudio } from '../utils/cyberAudio';

/**
 * SecurityGuard.jsx — Hệ thống phòng thủ Anti-Steal & Anti-Skid cấp độ cao (TDINTASKED OS SHIELD)
 * 1. Chống F12, DevTools inspect, View Source (Ctrl+U), Save Page (Ctrl+S), Print (Ctrl+P).
 * 2. Chống chuột phải (Context Menu) trên toàn trang, nhưng thông minh cho phép trên Input/Textarea để dán Token.
 * 3. Chống Iframe Clickjacking (Frame Buster).
 * 4. Phát hiện mở DevTools và bung cảnh báo Cyber Anti-Skid kèm âm thanh Access Denied.
 * 5. In biểu ngữ ASCII Hacker khổng lồ trong Console để răn đe các Skidder/Cloner.
 */
export default function SecurityGuard() {
  const [securityAlert, setSecurityAlert] = useState(null);
  const [devToolsDetected, setDevToolsDetected] = useState(false);
  const timeoutRef = useRef(null);

  const triggerSecurityAlert = (reason) => {
    cyberAudio.playAccessDenied();
    setSecurityAlert(reason);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setSecurityAlert(null);
    }, 3800);
  };

  useEffect(() => {
    // 1. Frame Buster (Chống nhúng iframe đánh cắp cookie/phishing)
    try {
      if (window.top !== window.self) {
        window.top.location = window.self.location;
      }
    } catch (_) {}

    // 2. In biểu ngữ ASCII Hacker & Cảnh báo Anti-Skid trong Console
    const printConsoleWarning = () => {
      const asciiBanner = `
%c  ████████╗██████╗ ██╗███╗   ██╗████████╗ █████╗ ███████╗██╗  ██╗███████╗██████╗ 
%c  ╚══██╔══╝██╔══██╗██║████╗  ██║╚══██╔══╝██╔══██╗██╔════╝██║ ██╔╝██╔════╝██╔══██╗
%c     ██║   ██║  ██║██║██╔██╗ ██║   ██║   ███████║███████╗█████╔╝ █████╗  ██║  ██║
%c     ██║   ██║  ██║██║██║╚██╗██║   ██║   ██╔══██║╚════██║██╔═██╗ ██╔══╝  ██║  ██║
%c     ██║   ██████╔╝██║██║ ╚████║   ██║   ██║  ██║███████║██║  ██╗███████╗██████╔╝
%c     ╚═╝   ╚═════╝ ╚═╝╚═╝  ╚═══╝   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚══════╝╚═════╝ 
      `;
      console.log(
        asciiBanner,
        'color: #38bdf8; font-weight: bold; font-family: monospace;',
        'color: #38bdf8; font-weight: bold; font-family: monospace;',
        'color: #818cf8; font-weight: bold; font-family: monospace;',
        'color: #c084fc; font-weight: bold; font-family: monospace;',
        'color: #f43f5e; font-weight: bold; font-family: monospace;',
        'color: #f43f5e; font-weight: bold; font-family: monospace;'
      );

      console.log(
        '%c[🛡️ TDINTASKED ANTI-SKID PROTOCOL ACTIVE]',
        'color: #ffffff; background: #dc2626; font-size: 14px; font-weight: bold; padding: 6px 12px; border-radius: 4px;'
      );
      console.log(
        '%c⚠️ CẢNH BÁO DÀNH CHO SKIDDER:\n- Toàn bộ giao diện, hiệu ứng âm thanh và logic API được bảo hộ độc quyền.\n- Mọi hành vi Inspect mã nguồn, copy paste trái phép, clone giao diện hoặc khai thác API sẽ bị ghi nhận IP.\n- Hãy tôn trọng công sức của lập trình viên!',
        'color: #38bdf8; font-family: monospace; font-size: 12px;'
      );
    };

    printConsoleWarning();

    // 3. Chống Context Menu (Chuột phải) - Thông minh cho phép dán Token vào ô nhập liệu
    const handleContextMenu = (e) => {
      const tag = e.target?.tagName?.toUpperCase() || '';
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable;
      if (isInput) {
        return true; // Cho phép dán Token bình thường
      }

      e.preventDefault();
      triggerSecurityAlert('Chuột phải đã bị khóa (Anti-Inspect & Anti-Copy)');
      return false;
    };

    // 4. Chặn các phím tắt nguy hiểm (F12, DevTools, View Source, Save Page, Print)
    const handleKeyDown = (e) => {
      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;
      const isAlt = e.altKey;
      const key = (e.key || '').toUpperCase();
      const keyCode = e.keyCode;

      // F12 (Inspect)
      if (key === 'F12' || keyCode === 123) {
        e.preventDefault();
        triggerSecurityAlert('Phím F12 (DevTools) đã bị vô hiệu hóa.');
        return false;
      }

      // Ctrl + Shift + I (Inspect) hoặc Ctrl + Shift + J (Console) hoặc Ctrl + Shift + C (Element Picker)
      if (isCtrlOrMeta && isShift && (key === 'I' || key === 'J' || key === 'C' || keyCode === 73 || keyCode === 74 || keyCode === 67)) {
        e.preventDefault();
        triggerSecurityAlert('Tổ hợp mở DevTools Inspector đã bị chặn.');
        return false;
      }

      // Mac Cmd + Alt + I / J / C
      if (e.metaKey && isAlt && (key === 'I' || key === 'J' || key === 'C' || keyCode === 73 || keyCode === 74 || keyCode === 67)) {
        e.preventDefault();
        triggerSecurityAlert('Tổ hợp mở DevTools Inspector đã bị chặn.');
        return false;
      }

      // Ctrl + U (View Page Source)
      if (isCtrlOrMeta && (key === 'U' || keyCode === 85)) {
        e.preventDefault();
        triggerSecurityAlert('Xem mã nguồn trực tiếp (View Source) đã bị chặn.');
        return false;
      }

      // Ctrl + S (Save Page HTML)
      if (isCtrlOrMeta && (key === 'S' || keyCode === 83)) {
        e.preventDefault();
        triggerSecurityAlert('Lưu mã HTML trang web đã bị khóa.');
        return false;
      }

      // Ctrl + P (Print Page)
      if (isCtrlOrMeta && (key === 'P' || keyCode === 80)) {
        e.preventDefault();
        triggerSecurityAlert('Tính năng in trang web đã bị khóa.');
        return false;
      }
    };

    // 5. Phát hiện DevTools mở qua kiểm tra kích thước cửa sổ
    let devToolsCheckInterval = setInterval(() => {
      const threshold = 160;
      const widthThreshold = window.outerWidth - window.innerWidth > threshold;
      const heightThreshold = window.outerHeight - window.innerHeight > threshold;
      
      if (widthThreshold || heightThreshold) {
        if (!devToolsDetected) {
          setDevToolsDetected(true);
        }
      } else {
        if (devToolsDetected) {
          setDevToolsDetected(false);
        }
      }
    }, 1500);

    window.addEventListener('contextmenu', handleContextMenu);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu);
      window.removeEventListener('keydown', handleKeyDown);
      clearInterval(devToolsCheckInterval);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [devToolsDetected]);

  return (
    <>
      {/* 1. Cyber Toast cảnh báo khi vi phạm phím tắt / chuột phải */}
      {securityAlert && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 999999,
          background: 'rgba(15, 23, 42, 0.95)',
          border: '1px solid rgba(239, 68, 68, 0.6)',
          boxShadow: '0 10px 40px rgba(239, 68, 68, 0.35), 0 0 20px rgba(239, 68, 68, 0.2)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderRadius: '12px',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          color: '#ffffff',
          fontFamily: 'var(--font-mono, monospace)',
          fontSize: '13px',
          animation: 'fadeInUp 0.25s ease-out',
          pointerEvents: 'auto',
          maxWidth: '90vw'
        }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '8px',
            background: 'rgba(239, 68, 68, 0.15)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ef4444',
            flexShrink: 0
          }}>
            <ShieldAlert size={16} />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, color: '#f87171', fontSize: '11px', letterSpacing: '0.05em' }}>
              [ANTI-SKID SECURITY SHIELD]
            </div>
            <div style={{ color: '#e2e8f0', fontSize: '12.5px', marginTop: '2px' }}>
              {securityAlert}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSecurityAlert(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              padding: '4px',
              display: 'flex',
              alignItems: 'center'
            }}
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* 2. Banner cảnh báo khi mở DevTools (DevTools Docked Detection) */}
      {devToolsDetected && (
        <div style={{
          position: 'fixed',
          top: '70px',
          right: '20px',
          zIndex: 999998,
          background: 'rgba(11, 15, 25, 0.96)',
          border: '1px solid rgba(245, 158, 11, 0.5)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6), 0 0 15px rgba(245, 158, 11, 0.2)',
          borderRadius: '10px',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: '#fbbf24',
          fontSize: '12px',
          fontFamily: 'var(--font-mono, monospace)',
          animation: 'fadeIn 0.2s ease-out'
        }}>
          <AlertTriangle size={15} style={{ flexShrink: 0 }} />
          <span>DevTools đang mở. Hệ thống Anti-Skid đang theo dõi.</span>
        </div>
      )}
    </>
  );
}
