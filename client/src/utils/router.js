// client/src/utils/router.js — HTML5 History URL Router for tdintasked
export const VALID_TABS = [
  'overview',
  'tokens',
  'voice',
  'status',
  'ngon',
  'autobot',
  'checker',
  'console',
  'webhook',
  'changer',
  'obfuscator',
  'sniper',
  'credits',
  'profile',
  'admin'
];

export function parseCurrentRoute() {
  if (typeof window === 'undefined') {
    return { view: 'landing', tab: 'tokens' };
  }

  const pathname = window.location.pathname;
  const hash = window.location.hash.replace(/^#\/?/, '').trim();

  // 1. Check Hash first (e.g. #/obfuscator or #status)
  if (hash) {
    const cleanHash = hash.replace(/^\/+/, '');
    if (VALID_TABS.includes(cleanHash)) {
      return { view: 'dashboard', tab: cleanHash };
    }
  }

  // 2. Check Pathname (supports /dashboard/obfuscator, /tdinhwweb/dashboard/voice, etc.)
  const match = pathname.match(/\/dashboard(?:\/([a-zA-Z0-9_-]+))?/);
  if (match) {
    const rawTab = (match[1] || '').toLowerCase();
    const tabMap = {
      'rpc': 'status',
      'spam': 'ngon',
      'token': 'tokens',
      'obf': 'obfuscator',
      'credit': 'credits',
      'reply': 'autobot',
      'typing': 'autobot',
      'react': 'autobot',
      'quest': 'autobot',
      'quests': 'autobot',
      'check': 'checker',
      'check-tokens': 'checker',
      'logs': 'console',
      'log': 'console',
      'terminal': 'console',
      'alert': 'webhook',
      'alerts': 'webhook'
    };
    const resolvedTab = tabMap[rawTab] || rawTab;
    const tab = VALID_TABS.includes(resolvedTab) ? resolvedTab : 'overview';
    return { view: 'dashboard', tab };
  }

  if (pathname.endsWith('/login')) {
    return { view: 'landing', tab: 'tokens' };
  }

  if (pathname.endsWith('/terms') || pathname.endsWith('/tos')) {
    return { view: 'terms', tab: '' };
  }

  if (pathname.endsWith('/privacy')) {
    return { view: 'privacy', tab: '' };
  }

  return { view: 'landing', tab: 'tokens' };
}

export function updateUrl(view, tab) {
  if (typeof window === 'undefined') return;

  let newPath = '/';
  if (view === 'dashboard') {
    newPath = `/dashboard/${tab || 'tokens'}`;
  } else if (view === 'login') {
    newPath = '/login';
  } else if (view === 'terms') {
    newPath = '/terms';
  } else if (view === 'privacy') {
    newPath = '/privacy';
  } else {
    newPath = '/';
  }

  // Preserve GitHub Pages subpath if hosted under /tdinhwweb/
  const ghMatch = window.location.pathname.match(/^(\/[^\/]+)/);
  const isGhPages = window.location.hostname.includes('github.io');
  let prefix = '';
  if (isGhPages && ghMatch && !['/dashboard', '/login', '/terms', '/privacy'].includes(ghMatch[1])) {
    prefix = ghMatch[1];
  }

  const finalPath = `${prefix}${newPath}`;

  if (window.location.pathname !== finalPath) {
    window.history.pushState({ view, tab }, '', finalPath);
  }
}
