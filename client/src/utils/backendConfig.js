export function getBackendBase() {
  return (localStorage.getItem('td_backend_url') || '').trim();
}

export function setBackendBase(url) {
  if (!url || !url.trim()) {
    localStorage.removeItem('td_backend_url');
  } else {
    localStorage.setItem('td_backend_url', url.trim().replace(/\/+$/, ''));
  }
}

export function resolveBackendUrl(path = '') {
  const base = getBackendBase();
  if (!base) return path;
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}

export function isHostedOnPages() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host.includes('github.io') || host.includes('pages.dev') || host.includes('netlify.app') || host.includes('vercel.app');
}
