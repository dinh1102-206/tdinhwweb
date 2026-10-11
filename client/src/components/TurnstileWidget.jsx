import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Loader2 } from 'lucide-react';

/**
 * TurnstileWidget — Cloudflare Turnstile CAPTCHA component chống Bot thông minh
 * Tự động tải script, áp dụng theme tối, hỗ trợ reset và callback kết quả xác thực.
 */
export default function TurnstileWidget({
  siteKey = '',
  onVerify,
  onError,
  onExpire,
  theme = 'dark',
  size = 'normal'
}) {
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const [activeSiteKey, setActiveSiteKey] = useState(siteKey);
  const [loading, setLoading] = useState(true);

  // Lấy site key từ backend nếu không truyền prop
  useEffect(() => {
    if (siteKey) {
      setActiveSiteKey(siteKey);
      return;
    }

    let isMounted = true;
    fetch('/api/cloudflare/config')
      .then((res) => res.json())
      .then((data) => {
        if (isMounted && data && data.turnstileSiteKey) {
          setActiveSiteKey(data.turnstileSiteKey);
        }
      })
      .catch(() => {
        // KHÔNG fallback sang site key test của Cloudflare (key test luôn trả về pass
        // => CAPTCHA coi như vô hiệu). Không có key thì không render widget.
        if (isMounted) setActiveSiteKey('');
      });

    return () => {
      isMounted = false;
    };
  }, [siteKey]);

  useEffect(() => {
    if (!activeSiteKey || !containerRef.current) return;

    let isMounted = true;

    // Hàm render widget khi script turnstile đã sẵn sàng
    const renderWidget = () => {
      if (!window.turnstile || !containerRef.current || !isMounted) return;

      try {
        if (widgetIdRef.current) {
          try {
            window.turnstile.remove(widgetIdRef.current);
          } catch (_) {}
          widgetIdRef.current = null;
        }

        containerRef.current.innerHTML = '';

        const id = window.turnstile.render(containerRef.current, {
          sitekey: activeSiteKey,
          theme: theme || 'dark',
          size: size || 'normal',
          callback: (token) => {
            if (isMounted && onVerify) onVerify(token);
          },
          'error-callback': () => {
            if (isMounted && onError) onError();
          },
          'expired-callback': () => {
            if (isMounted && onExpire) onExpire();
          }
        });

        widgetIdRef.current = id;
        setLoading(false);
      } catch (err) {
        console.warn('Turnstile render warning:', err);
      }
    };

    // Kiểm tra script Cloudflare Turnstile đã nạp chưa
    if (window.turnstile) {
      renderWidget();
    } else {
      const scriptId = 'cf-turnstile-script';
      let script = document.getElementById(scriptId);

      if (!script) {
        script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }

      const checkInterval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(checkInterval);
          renderWidget();
        }
      }, 100);

      const timeout = setTimeout(() => {
        clearInterval(checkInterval);
        if (isMounted) setLoading(false);
      }, 8000);

      return () => {
        clearInterval(checkInterval);
        clearTimeout(timeout);
      };
    }

    return () => {
      isMounted = false;
      if (widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch (_) {}
      }
    };
  }, [activeSiteKey, theme, size, onVerify, onError, onExpire]);

  return (
    <div style={{
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      minHeight: '65px',
      margin: '8px 0',
      position: 'relative'
    }}>
      {loading && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          color: '#94a3b8',
          fontSize: '12px',
          padding: '12px 16px',
          borderRadius: '6px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <Loader2 size={14} className="spin-slow" />
          <span>Đang kết nối bảo mật Cloudflare Turnstile...</span>
        </div>
      )}
      <div ref={containerRef} style={{ display: loading ? 'none' : 'block' }} />
    </div>
  );
}
