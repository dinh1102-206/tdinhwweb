import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ModalProvider } from './context/ModalContext';
import { getBackendBase } from './utils/backendConfig';

// Intercept fetch for GitHub Pages or cross-origin backend and safe JSON handling
const originalFetch = window.fetch;
window.fetch = async function (url, options = {}) {
  let targetUrl = url;
  const backend = getBackendBase();
  if (typeof url === 'string' && url.startsWith('/') && backend) {
    targetUrl = backend + url;
    options = {
      ...options,
      credentials: options.credentials || 'include'
    };
  }

  const res = await originalFetch.call(this, targetUrl, options);

  // Safely wrap res.json() to prevent "Unexpected token '<', <!DOCTYPE... is not valid JSON"
  res.json = async function () {
    const text = await res.text();
    if (!text || !text.trim()) return {};
    try {
      return JSON.parse(text);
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
