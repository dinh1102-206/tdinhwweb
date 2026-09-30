/** Shared sidebar + user chip for authenticated pages */
async function loadShell(active) {
  const res = await fetch('/api/me');
  if (!res.ok) { location.href = '/login'; return null; }
  const me = await res.json();
  const nav = [
    { href: '/dashboard', id: 'home', ico: '🏠', label: 'Tổng quan' },
    { href: '/sessions', id: 'sessions', ico: '📋', label: 'Sessions' },
    { href: '/add', id: 'add', ico: '➕', label: 'Thêm token' },
    { href: '/voice', id: 'voice', ico: '🔊', label: 'Voice hang' },
    { href: '/status', id: 'status', ico: '✨', label: 'Status & RPC' },
    { href: '/ngon', id: 'ngon', ico: '💬', label: 'Spam ngôn' },
    { href: '/credits', id: 'credits', ico: '💎', label: 'Credit' },
  ];
  const side = document.getElementById('sidebar');
  if (!side) return me;
  side.innerHTML = `
    <div class="logo">❄ Winter <span>Portal</span></div>
    ${nav.map(n => `
      <a class="nav-link ${active === n.id ? 'active' : ''}" href="${n.href}" data-cursor-hover>
        <span class="ico">${n.ico}</span> ${n.label}
      </a>`).join('')}
    <div class="sidebar-foot">
      <div class="user-mini">
        <img src="${me.avatar}" alt="" />
        <div>
          <div class="nm">${me.username}</div>
          <div class="cr">💎 ${me.credits} credit</div>
        </div>
      </div>
      <form action="/auth/logout" method="POST">
        <button type="submit" class="btn btn-ghost btn-sm" data-cursor-hover style="width:100%">Đăng xuất</button>
      </form>
    </div>`;
  return me;
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
    credentials: 'same-origin',
    ...opts,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

function esc(s) {
  return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
