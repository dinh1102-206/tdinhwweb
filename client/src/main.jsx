import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ModalProvider } from './context/ModalContext';
import { getBackendBase } from './utils/backendConfig';

// Intercept fetch để:
//  1. trỏ tới backend đã cấu hình (GitHub Pages / tên miền khác)
//  2. gắn Authorization: Bearer <token> — CHỈ với backend tin cậy (same-origin hoặc backend đã cấu hình)
//  3. parse JSON an toàn khi server trả HTML (tránh lỗi "Unexpected token '<'")
const originalFetch = window.fetch;

function resolveTargetUrl(url) {
  if (typeof url !== 'string') return url;
  const backend = getBackendBase();
  if (url.startsWith('/') && backend) return backend + url;
  return url;
}

// Chỉ gửi token tới same-origin hoặc chính backend đã cấu hình.
// (Trước đây chỉ cần URL chứa '/api/' là token bị gửi đi, kể cả sang domain lạ.)
function isTrustedApiTarget(targetUrl) {
  if (typeof targetUrl !== 'string') return false;
  if (targetUrl.startsWith('/')) return true;
  try {
    const targetOrigin = new URL(targetUrl, window.location.origin).origin;
    if (targetOrigin === window.location.origin) return true;
    const backend = getBackendBase();
    if (backend && targetOrigin === new URL(backend, window.location.origin).origin) return true;
    return false;
  } catch (_) {
    return false;
  }
}

window.fetch = async function (url, options = {}) {
  const targetUrl = resolveTargetUrl(url);

  options = {
    ...options,
    credentials: options.credentials || 'include'
  };

  try {
    const storedToken = localStorage.getItem('td_auth_token');
    if (storedToken && typeof targetUrl === 'string' && targetUrl.includes('/api/') && isTrustedApiTarget(targetUrl)) {
      let headersObj = options.headers || {};
      if (headersObj instanceof Headers) {
        if (!headersObj.has('Authorization')) {
          headersObj.set('Authorization', `Bearer ${storedToken}`);
        }
      } else if (!headersObj['Authorization'] && !headersObj['authorization']) {
        headersObj = {
          ...headersObj,
          'Authorization': `Bearer ${storedToken}`
        };
      }
      options.headers = headersObj;
    }
  } catch (_) {}

  const res = await originalFetch.call(this, targetUrl, options);

  // Bọc res.json(): đọc body đúng MỘT lần rồi cache lại để gọi .json() nhiều lần vẫn hoạt động.
  let cachedJson = null;
  let jsonResolved = false;

  res.json = async function () {
    if (jsonResolved) return cachedJson;
    jsonResolved = true;

    let text;
    try {
      text = await res.text();
    } catch (_) {
      cachedJson = {};
      return cachedJson;
    }

    if (!text || !text.trim()) {
      cachedJson = {};
      return cachedJson;
    }

    try {
      cachedJson = JSON.parse(text);
      return cachedJson;
    } catch (_) {
      if (text.includes('<!DOCTYPE') || text.includes('<html') || text.includes('<!doctype')) {
        if (res.status === 401 || res.status === 403) {
          throw new Error('Phiên đăng nhập đã hết hạn hoặc không đủ quyền truy cập (Vui lòng đăng nhập lại).');
        }
        if (res.status === 404) {
          throw new Error(`Đường dẫn API không tồn tại (404): ${typeof url === 'string' ? url : targetUrl}`);
        }
        const preMatch = text.match(/<pre>([\s\S]*?)<\/pre>/i);
        if (preMatch && preMatch[1]) {
          const rawErr = preMatch[1].split('<br>')[0].replace(/<[^>]+>/g, '').trim();
          if (rawErr) throw new Error(rawErr);
        }
        if (res.status >= 500) {
          throw new Error('Máy chủ đang khởi động lại hoặc gặp sự cố tạm thời (502/503). Vui lòng thử lại sau vài giây!');
        }
        throw new Error('Máy chủ phản hồi trang web thay vì dữ liệu JSON.');
      }
      throw new Error(text.slice(0, 150));
    }
  };

  return res;
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ModalProvider>
      <App />
    </ModalProvider>
  </React.StrictMode>
);
