import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ModalProvider } from './context/ModalContext';
import { getBackendBase } from './utils/backendConfig';

// Intercept fetch for GitHub Pages or cross-origin backend
const originalFetch = window.fetch;
window.fetch = function (url, options = {}) {
  let targetUrl = url;
  const backend = getBackendBase();
  if (typeof url === 'string' && url.startsWith('/') && backend) {
    targetUrl = backend + url;
    options = {
      ...options,
      credentials: options.credentials || 'include'
    };
  }
  return originalFetch.call(this, targetUrl, options);
};

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ModalProvider>
      <App />
    </ModalProvider>
  </React.StrictMode>
);
