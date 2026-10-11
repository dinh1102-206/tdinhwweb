require('dotenv').config();
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawn } = require('child_process');
const express = require('express');
const session = require('express-session');
const db = require('./db');
const sessionManager = require('./services/sessionManager');
const { TokenRegenerator, regenerateTokens } = require('./services/tokenChanger');
const logger = require('./services/loggerService');
const link4mService = require('./services/link4mService');
const botVrService = require('./services/botVrService');
const usernameSniperService = require('./services/usernameSniperService');
const cloudflareService = require('./services/cloudflareService');
const notifyService = require('./services/notifyService');

const {
  DISCORD_CLIENT_ID,
  DISCORD_CLIENT_SECRET,
  DISCORD_REDIRECT_URI,
  SESSION_SECRET,
  PORT = 3000,
  FREE_SIGNUP_CREDITS = 50
} = process.env;

const app = express();

app.set('trust proxy', 1);

const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// ===========================================================================
// KIỂM TRA CẤU HÌNH BẮT BUỘC KHI KHỞI ĐỘNG
// ===========================================================================
(function validateEnvironment() {
  const secret = String(SESSION_SECRET || '').trim();
  const weakSecrets = new Set(['', 'change_this_to_a_long_random_string', 'dev_secret_tdinh_winter_presence_2026']);
  if (weakSecrets.has(secret) || secret.length < 32) {
    if (IS_PRODUCTION) {
      console.error('❌ SESSION_SECRET chưa đủ mạnh (cần chuỗi ngẫu nhiên >= 32 ký tự). Từ chối khởi động ở production.');
      process.exit(1);
    }
    console.warn('⚠️ SESSION_SECRET đang là giá trị mặc định/yếu — chỉ chấp nhận khi phát triển cục bộ.');
  }
  if (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET) {
    console.warn('⚠️ Thiếu DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET — đăng nhập Discord OAuth2 sẽ không hoạt động.');
  }
})();

// Danh sách origin được phép gọi API (mặc định: chỉ same-origin)
const ALLOWED_ORIGINS = String(process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function isOriginAllowed(origin) {
  if (!origin) return false;
  const clean = String(origin).replace(/\/+$/, '');
  if (ALLOWED_ORIGINS.includes(clean)) return true;
  const appUrl = String(process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (appUrl && clean === appUrl) return true;
  if (!IS_PRODUCTION && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(clean)) return true;
  return false;
}

// ===========================================================================
// RATE LIMIT ĐƠN GIẢN (in-memory, không cần thêm dependency)
// ===========================================================================
function createRateLimiter({ windowMs = 60000, max = 30, message = 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút.' } = {}) {
  const hits = new Map();
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits.entries()) {
      if (now > entry.resetAt) hits.delete(key);
    }
  }, Math.max(windowMs, 30000));
  if (typeof cleanupTimer.unref === 'function') cleanupTimer.unref();

  return function rateLimiter(req, res, next) {
    const key = `${req.cfRealIp || req.ip || 'unknown'}:${req.method}:${req.baseUrl || ''}${req.path}`;
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count++;
    if (entry.count > max) {
      res.setHeader('Retry-After', String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      return res.status(429).json({ error: message });
    }
    next();
  };
}

// Giới hạn cho các endpoint tốn tài nguyên / nhạy cảm
const authLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 20, message: 'Quá nhiều yêu cầu xác thực, vui lòng thử lại sau.' });
const heavyLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 10, message: 'Tính năng nặng đang bị giới hạn tần suất, vui lòng thử lại sau.' });
const uploadLimiter = createRateLimiter({ windowMs: 60 * 1000, max: 20, message: 'Bạn đang tải ảnh quá nhanh, vui lòng thử lại sau.' });

// ===========================================================================
// CLOUDFLARE REVERSE PROXY, REAL-IP & SECURITY HEADERS
// ===========================================================================
app.use((req, res, next) => {
  // Trích xuất IP thật từ Cloudflare hoặc Proxy
  const cfIp = req.headers['cf-connecting-ip'];
  const forwardedFor = req.headers['x-forwarded-for'];
  const rawIp = cfIp || (forwardedFor ? forwardedFor.split(',')[0].trim() : req.socket.remoteAddress || '');
  req.cfRealIp = String(rawIp).replace(/^::ffff:/, '').trim();
  req.cfCountry = req.headers['cf-ipcountry'] || 'VN';
  req.cfRay = req.headers['cf-ray'] || '';

  // Cloudflare & HTTP Security Headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Cloudflare CDN cache optimization: Không cache API động
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
  }

  next();
});

// CORS: chỉ phản chiếu origin nằm trong allowlist (ALLOWED_ORIGINS / APP_URL).
// Trước đây mọi origin đều được phản chiếu kèm credentials nên không an toàn.
app.use((req, res, next) => {
  const origin = req.headers.origin;
  res.header('Vary', 'Origin');
  if (origin && isOriginAllowed(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
    res.header('Access-Control-Allow-Credentials', 'true');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
  }
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));
// ===========================================================================
// PERSISTENT SESSION STORE (LƯU TRỮ PHIÊN ĐĂNG NHẬP VÀO DISK ĐỂ KHÔNG MẤT KHI RESTART/COMMIT)
// ===========================================================================
const WEB_SESSIONS_PATH = path.join(__dirname, 'data', 'web_sessions.json');
const Store = session.Store;

class PersistentJsonSessionStore extends Store {
  constructor(options = {}) {
    super(options);
    this.filePath = WEB_SESSIONS_PATH;
    this.sessions = new Map();
    this.load();
  }

  load() {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(raw);
        const now = Date.now();
        for (const [sid, sess] of Object.entries(parsed)) {
          if (sess && sess.cookie && sess.cookie.expires) {
            const exp = new Date(sess.cookie.expires).getTime();
            if (exp < now) continue;
          }
          this.sessions.set(sid, sess);
        }
      }
    } catch (err) {
      console.warn('⚠️ Lỗi load session:', err.message);
    }
  }

  save() {
    try {
      const obj = {};
      const now = Date.now();
      for (const [sid, sess] of this.sessions.entries()) {
        if (sess && sess.cookie && sess.cookie.expires) {
          const exp = new Date(sess.cookie.expires).getTime();
          if (exp < now) continue;
        }
        obj[sid] = sess;
      }
      const dir = path.dirname(this.filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this.filePath, JSON.stringify(obj, null, 2), 'utf-8');
    } catch (err) {
      console.warn('⚠️ Lỗi save session:', err.message);
    }
  }

  get(sid, callback) {
    const sess = this.sessions.get(sid);
    if (!sess) return callback(null, null);
    if (sess.cookie && sess.cookie.expires) {
      if (new Date(sess.cookie.expires).getTime() < Date.now()) {
        this.destroy(sid, () => {});
        return callback(null, null);
      }
    }
    return callback(null, sess);
  }

  set(sid, sess, callback) {
    this.sessions.set(sid, sess);
    this.save();
    if (callback) callback(null);
  }

  destroy(sid, callback) {
    this.sessions.delete(sid);
    this.save();
    if (callback) callback(null);
  }

  touch(sid, sess, callback) {
    const current = this.sessions.get(sid);
    if (current) {
      current.cookie = sess.cookie;
      this.sessions.set(sid, current);
      this.save();
    }
    if (callback) callback(null);
  }
}

const persistentSessionStore = new PersistentJsonSessionStore();

app.use(
  session({
    store: persistentSessionStore,
    secret: SESSION_SECRET || 'dev_secret_tdinh_winter_presence_2026',
    name: 'td_sid',
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 ngày
      httpOnly: true,
      sameSite: 'lax',
      secure: IS_PRODUCTION // bật Secure cookie khi chạy production sau reverse proxy HTTPS
    }
  })
);

// Middleware tự động phục hồi phiên nếu có Bearer token từ client localStorage
// (KHÔNG nhận token qua query string nữa để tránh lộ token qua URL/log/referer)
app.use((req, res, next) => {
  if (req.session && req.session.discordId) {
    return next();
  }

  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  let token = '';
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      token = authHeader.trim();
    }
  }

  if (token) {
    const userId = db.getUserIdByAuthToken(token);
    if (userId) {
      req.session.discordId = userId;
      if (req.session.save) {
        req.session.save();
      }
    }
  }

  next();
});

// ---- static assets (React build + public assets) ----
app.use('/assets', express.static(path.join(__dirname, 'public', 'dist', 'assets')));
app.use('/dashboard/assets', express.static(path.join(__dirname, 'public', 'dist', 'assets')));
app.use(express.static(path.join(__dirname, 'public', 'dist')));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use('/public/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// ---------------------------------------------------------------------------
// AUTH MIDDLEWARE
// ---------------------------------------------------------------------------
function requireAuth(req, res, next) {
  if (req.session && req.session.discordId) return next();

  // Kiểm tra token dự phòng qua header (không dùng query string nữa)
  const authHeader = req.headers['authorization'] || req.headers['x-auth-token'];
  let token = '';
  if (authHeader) {
    if (authHeader.startsWith('Bearer ')) {
      token = authHeader.slice(7).trim();
    } else {
      token = authHeader.trim();
    }
  }

  if (token) {
    const userId = db.getUserIdByAuthToken(token);
    if (userId) {
      req.session.discordId = userId;
      return next();
    }
  }

  if (req.path.startsWith('/api/')) {
    return res.status(401).json({ error: 'login required' });
  }
  return res.redirect('/login');
}

// ---------------------------------------------------------------------------
// FEATURE GATE — kiểm tra quyền dùng tính năng trả phí Ở SERVER
// (trước đây nhiều route chỉ được khoá ở phía React nên gọi API trực tiếp là dùng free)
// ---------------------------------------------------------------------------
function requireFeature(featureId, message) {
  return function featureGate(req, res, next) {
    if (!req.session || !req.session.discordId) {
      return res.status(401).json({ error: 'login required' });
    }
    if (db.isFeatureUnlocked(req.session.discordId, featureId)) return next();
    return res.status(403).json({
      error: message || `Tính năng "${featureId}" đang bị khóa. Vui lòng mở khóa bằng Points!`
    });
  };
}

// Suy ra tính năng cần có dựa trên các field cấu hình CÓ GIÁ TRỊ trong payload
const FEATURE_FIELD_MAP = [
  { feature: 'autobot', test: (k) => k.startsWith('autoReply') || k.startsWith('autoTyping') || k.startsWith('autoReact') || k.startsWith('autoBot') },
  { feature: 'webhook', test: (k) => k === 'webhookUrl' },
  { feature: 'ngon', test: (k) => k.startsWith('spam') || k.startsWith('ngon') || k.startsWith('tru') || k === 'tagIds' || k === 'textChannelId' || k === 'messageContent' },
  { feature: 'status', test: (k) => k.startsWith('rpc') || k === 'customStatus' || k === 'rotateStatuses' || k === 'rotateInterval' }
];

function isMeaningfulValue(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'boolean') return value;
  return true;
}

function requiredFeaturesForPayload(body) {
  const needed = new Set();
  const source = body || {};
  for (const key of Object.keys(source)) {
    if (!isMeaningfulValue(source[key])) continue;
    for (const entry of FEATURE_FIELD_MAP) {
      if (entry.test(key)) needed.add(entry.feature);
    }
  }
  return [...needed];
}

function requireFeatureForPayload(req, res, next) {
  if (!req.session || !req.session.discordId) {
    return res.status(401).json({ error: 'login required' });
  }
  const missing = requiredFeaturesForPayload(req.body)
    .filter((feature) => !db.isFeatureUnlocked(req.session.discordId, feature));
  if (missing.length) {
    return res.status(403).json({
      error: `Tính năng đang bị khóa: ${missing.join(', ')}. Vui lòng mở khóa bằng Points!`
    });
  }
  next();
}

// ---------------------------------------------------------------------------
// TRANG CHU / REACT SPA ROUTES
// ---------------------------------------------------------------------------
const serveReactApp = (req, res) => {
  const reactHtml = path.join(__dirname, 'public', 'dist', 'index.html');
  if (fs.existsSync(reactHtml)) {
    return res.sendFile(reactHtml);
  }
  // Chưa build frontend (npm run build) — không còn thư mục views/ cũ để fallback.
  return res.status(503).type('html').send(
    '<!doctype html><html lang="vi"><head><meta charset="utf-8"><title>Chưa build frontend</title></head>' +
    '<body style="font-family:system-ui;background:#0b1020;color:#e5e7eb;padding:40px">' +
    '<h1>Chưa có bản build frontend</h1>' +
    '<p>Hãy chạy <code>npm run build</code> để tạo <code>public/dist</code> rồi tải lại trang.</p>' +
    '</body></html>'
  );
};

app.get('/', serveReactApp);
app.get('/login', serveReactApp);
app.get('/terms', serveReactApp);
app.get('/tos', serveReactApp);
app.get('/privacy', serveReactApp);

// ---------------------------------------------------------------------------
// LOGIN CODE DÙNG MỘT LẦN (thay cho việc đưa authToken vĩnh viễn vào URL)
// ---------------------------------------------------------------------------
const loginCodes = new Map(); // code -> { userId, expiresAt }
const LOGIN_CODE_TTL_MS = 2 * 60 * 1000;

function issueLoginCode(userId) {
  const code = crypto.randomBytes(24).toString('hex');
  loginCodes.set(code, { userId: String(userId), expiresAt: Date.now() + LOGIN_CODE_TTL_MS });
  return code;
}

function consumeLoginCode(code) {
  if (!code) return null;
  const clean = String(code).trim();
  const entry = loginCodes.get(clean);
  if (!entry) return null;
  loginCodes.delete(clean); // chỉ dùng được một lần
  if (Date.now() > entry.expiresAt) return null;
  return entry.userId;
}

const loginCodeCleanup = setInterval(() => {
  const now = Date.now();
  for (const [code, entry] of loginCodes.entries()) {
    if (now > entry.expiresAt) loginCodes.delete(code);
  }
}, 5 * 60 * 1000);
if (typeof loginCodeCleanup.unref === 'function') loginCodeCleanup.unref();

// Đổi login code lấy authToken (token không bao giờ xuất hiện trong URL)
app.post('/api/auth/exchange', authLimiter, (req, res) => {
  const userId = consumeLoginCode((req.body || {}).code);
  if (!userId) {
    return res.status(401).json({ error: 'Mã đăng nhập không hợp lệ hoặc đã hết hạn' });
  }
  if (!db.getUser(userId)) return res.status(404).json({ error: 'not_found' });

  req.session.discordId = userId;
  const finish = () => {
    // Cấp authToken mới cho mỗi lần đăng nhập, token cũ bị vô hiệu hoá.
    db.invalidateUserAuthToken(userId);
    const authToken = db.getOrCreateUserAuthToken(userId);
    res.json({ ok: true, user: db.getUser(userId), authToken });
  };
  if (req.session.save) req.session.save(finish); else finish();
});

// Route đăng nhập demo: CHỈ tồn tại khi không phải production
if (!IS_PRODUCTION) {
  app.get('/auth/demo', (req, res) => {
    db.findOrCreateUser({
      id: '917844743369658418',
      username: 'tdinh (Super Owner)',
      avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
      freeCredits: 999999999
    });
    req.session.discordId = '917844743369658418';
    res.redirect(`/dashboard?login_code=${issueLoginCode('917844743369658418')}`);
  });

  app.get('/auth/demo-user', (req, res) => {
    db.findOrCreateUser({
      id: '123456789012345678',
      username: 'Member_TreoVoiceFree',
      avatar: 'https://cdn.discordapp.com/embed/avatars/2.png',
      freeCredits: 50
    });
    req.session.discordId = '123456789012345678';
    res.redirect(`/dashboard?login_code=${issueLoginCode('123456789012345678')}`);
  });
}

// Buoc 1: dua nguoi dung sang Discord de xac thuc (scope identify + guilds.join de tu dong dua user vao server)
app.get('/auth/discord', (req, res) => {
  const params = new URLSearchParams({
    client_id: DISCORD_CLIENT_ID,
    redirect_uri: DISCORD_REDIRECT_URI,
    response_type: 'code',
    scope: 'identify guilds.join'
  });
  res.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
});

// Buoc 2: Discord goi lai kem "code", doi code lay access_token, roi lay thong tin user & dua vao server
app.get('/auth/discord/callback', authLimiter, async (req, res) => {
  const { code, error } = req.query;

  if (error) {
    return res.redirect('/login?error=' + encodeURIComponent(error));
  }
  if (!code) {
    return res.redirect('/login?error=missing_code');
  }

  try {
    // Doi authorization code lay access token
    const tokenRes = await fetch('https://discord.com/api/oauth2/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: DISCORD_CLIENT_ID,
        client_secret: DISCORD_CLIENT_SECRET,
        grant_type: 'authorization_code',
        code,
        redirect_uri: DISCORD_REDIRECT_URI
      })
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error('Discord token exchange failed:', errText);
      return res.redirect('/login?error=token_exchange_failed');
    }

    const tokenData = await tokenRes.json();

    // Dung access token lay thong tin user (scope "identify")
    const userRes = await fetch('https://discord.com/api/users/@me', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });

    if (!userRes.ok) {
      return res.redirect('/login?error=user_fetch_failed');
    }

    const discordUser = await userRes.json();

    // Tự động đưa người dùng đã authorize vào server Discord (Guild ID 1531113946663354539)
    const targetGuildId = process.env.DISCORD_GUILD_ID || db.getSetting('targetGuildId') || '';
    // SECURITY: Bot token chỉ được đọc từ biến môi trường hoặc cấu hình do Admin nhập.
    // Không hardcode token trong source (token cũ đã bị lộ, hãy rotate trên Discord Developer Portal).
    const botToken = process.env.DISCORD_BOT_TOKEN || process.env.BOT_TOKEN || db.getSetting('discordBotToken') || '';

    if (botToken && targetGuildId) {
      try {
        const cleanBotToken = botToken.replace(/^Bot\s+/i, '').trim();
        const joinRes = await fetch(`https://discord.com/api/v10/guilds/${targetGuildId}/members/${discordUser.id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bot ${cleanBotToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            access_token: tokenData.access_token
          })
        });

        if (joinRes.status === 201) {
          console.log(`🎉 [Guild Join] ĐÃ TỰ ĐỘNG THÊM THÀNH CÔNG user ${discordUser.username} (${discordUser.id}) vào server ${targetGuildId}`);
        } else if (joinRes.status === 204) {
          console.log(`ℹ️ [Guild Join] User ${discordUser.username} (${discordUser.id}) đã có sẵn trong server ${targetGuildId}`);
        } else {
          const errDetail = await joinRes.text();
          console.warn(`⚠️ [Guild Join] Phản hồi khi thêm user vào server (${joinRes.status}):`, errDetail);
        }
      } catch (err) {
        console.error('❌ [Guild Join] Ngoại lệ khi thêm user vào server:', err.message);
      }
    }

    const avatarUrl = discordUser.avatar
      ? `https://cdn.discordapp.com/avatars/${discordUser.id}/${discordUser.avatar}.png?size=128`
      : `https://cdn.discordapp.com/embed/avatars/${Number(discordUser.discriminator || 0) % 5}.png`;

    const { user, isNew } = db.findOrCreateUser({
      id: discordUser.id,
      username: discordUser.global_name || discordUser.username,
      avatar: avatarUrl,
      freeCredits: Number(FREE_SIGNUP_CREDITS)
    });

    req.session.discordId = user.id;
    // Không đưa authToken vĩnh viễn vào URL: chỉ phát hành login code dùng một lần, hết hạn sau 2 phút.
    const loginCode = issueLoginCode(user.id);

    // Gửi thông báo Webhook về Discord Admin
    notifyService.sendAdminWebhook({
      title: isNew ? '🎉 Người Dùng Mới Đăng Ký Hệ Thống!' : '⚡ Người Dùng Đăng Nhập Hệ Thống',
      description: `Tài khoản: **${user.username}** (\`${user.id}\`)`,
      color: isNew ? 0x10b981 : 0x38bdf8,
      fields: [
        { name: 'Discord ID', value: user.id, inline: true },
        { name: 'Vai trò', value: user.role || 'user', inline: true },
        { name: 'Credits', value: String(user.credits || 0), inline: true },
        { name: 'IP Truy cập', value: req.cfRealIp || '127.0.0.1', inline: true }
      ]
    }).catch(() => {});

    const redirectTarget = isNew ? `/dashboard?welcome=1&login_code=${loginCode}` : `/dashboard?login_code=${loginCode}`;
    if (req.session.save) {
      req.session.save((saveErr) => {
        if (saveErr) console.error('[AUTH] Lỗi lưu session store:', saveErr);
        res.redirect(redirectTarget);
      });
    } else {
      res.redirect(redirectTarget);
    }
  } catch (err) {
    console.error(err);
    res.redirect('/login?error=server_error');
  }
});

// API khôi phục phiên đăng nhập từ Auth Token vĩnh viễn (Layer 2)
app.post('/api/auth/recover', authLimiter, (req, res) => {
  const { token } = req.body || {};
  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'Token không hợp lệ' });
  }
  const cleanToken = token.trim();
  const userId = db.getUserIdByAuthToken(cleanToken);
  if (!userId) {
    return res.status(401).json({ error: 'Token không tồn tại hoặc đã hết hạn' });
  }
  req.session.discordId = userId;
  if (req.session.save) {
    req.session.save((saveErr) => {
      if (saveErr) console.error('[AUTH] Lỗi lưu phiên recover:', saveErr);
      const user = db.getUser(userId);
      return res.json({ ok: true, user });
    });
  } else {
    const user = db.getUser(userId);
    return res.json({ ok: true, user });
  }
});

const handleLogout = (req, res) => {
  const userId = req.session ? req.session.discordId : null;
  if (userId) {
    db.invalidateUserAuthToken(userId);
  }
  req.session.destroy(() => {
    res.clearCookie('td_sid');
    res.clearCookie('connect.sid');
    if (req.xhr || req.path.startsWith('/api/')) {
      return res.json({ ok: true, message: 'logged out' });
    }
    res.redirect('/');
  });
};

app.get('/auth/logout', handleLogout);
app.post('/auth/logout', handleLogout);
app.get('/logout', handleLogout);
app.post('/api/logout', handleLogout);

// ---------------------------------------------------------------------------
// DASHBOARD & SPA ROUTES (React UI)
// ---------------------------------------------------------------------------
app.get('/dashboard', requireAuth, serveReactApp);
app.get('/dashboard/*', requireAuth, serveReactApp);
app.get('/sessions', requireAuth, serveReactApp);
app.get('/add', requireAuth, serveReactApp);
app.get('/voice', requireAuth, serveReactApp);
app.get('/status', requireAuth, serveReactApp);
app.get('/ngon', requireAuth, serveReactApp);
app.get('/credits', requireAuth, serveReactApp);
app.get('/profile', requireAuth, serveReactApp);
app.get('/app', requireAuth, serveReactApp);

// Cac asset (css/js/img) rieng cua "code cua ban" phuc vu tu thu muc nay
app.use('/app-assets', requireAuth, express.static(path.join(__dirname, 'custom-app')));

// ---------------------------------------------------------------------------
// API: thong tin user + credit + points + customer profile
// ---------------------------------------------------------------------------
app.get('/api/me', requireAuth, (req, res) => {
  const user = db.getUser(req.session.discordId);
  if (!user) return res.status(404).json({ error: 'not_found' });
  const role = user.role || db.getUserRole(user.id);
  const authToken = db.getOrCreateUserAuthToken(user.id);
  res.json({
    id: user.id,
    username: user.username,
    avatar: user.avatar,
    role,
    authToken,
    isSuperOwner: db.isSuperOwner(user.id),
    isAdmin: db.isAdmin(user.id),
    credits: user.credits,
    points: user.points !== undefined ? user.points : 0,
    unlockedFeatures: user.unlockedFeatures || {},
    createdAt: user.createdAt,
    notes: user.notes || '',
    contact: user.contact || '',
    customNick: user.customNick || '',
    config: user.config || {},
    history: user.history || []
  });
});

// ---------------------------------------------------------------------------
// CLOUDFLARE CONFIG & TURNSTILE VERIFICATION
// ---------------------------------------------------------------------------
app.get('/api/cloudflare/config', (req, res) => {
  res.json({
    ok: true,
    turnstileSiteKey: cloudflareService.getTurnstileSiteKey(),
    analyticsToken: process.env.CLOUDFLARE_ANALYTICS_TOKEN || '',
    realIp: req.cfRealIp || '',
    country: req.cfCountry || 'VN',
    ray: req.cfRay || ''
  });
});

app.post('/api/cloudflare/turnstile/verify', async (req, res) => {
  const { token } = req.body || {};
  if (!token) {
    return res.status(400).json({ ok: false, error: 'Thiếu mã xác thực Turnstile token' });
  }

  const result = await cloudflareService.verifyTurnstileToken(token, req.cfRealIp);
  if (result.success) {
    return res.json({ ok: true, message: 'Xác thực Cloudflare Turnstile thành công' });
  } else {
    return res.status(400).json({ ok: false, error: result.message || 'Xác thực không hợp lệ' });
  }
});

// ---------------------------------------------------------------------------
// LINK4M SHORTENER & VERIFICATION ROUTES
// ---------------------------------------------------------------------------
app.post('/api/link4m/generate', requireAuth, authLimiter, async (req, res) => {
  try {
    const originHost = req.get('host') || 'localhost:3000';
    const result = await link4mService.generateShortLink(req.session.discordId, originHost);
    res.json(result);
  } catch (err) {
    console.error('Lỗi tạo link rút gọn Link4M:', err);
    res.status(500).json({ error: 'Không thể tạo link rút gọn: ' + err.message });
  }
});

app.post('/api/link4m/verify-manual', requireAuth, (req, res) => {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ error: 'Vui lòng cung cấp mã token' });

  const verified = link4mService.verifyToken(token);
  if (!verified) {
    return res.status(400).json({ error: 'Mã token không hợp lệ hoặc đã được sử dụng / hết hạn' });
  }

  // Cộng 10 points cho user hiện tại
  const updatedUser = db.addPoints(req.session.discordId, 10, 'link4m_bypass');
  res.json({
    ok: true,
    message: '🎉 Chúc mừng! Bạn đã nhận thành công +10 Points!',
    points: updatedUser ? updatedUser.points : 10
  });
});

const handleVerifyLink = async (req, res) => {
  const token = req.query.token;
  // Chỉ ĐÁNH DẤU token là đã đi qua trang xác minh của máy chủ.
  // Điểm chỉ được cộng khi người dùng bấm "Nhận +10 Points" trên dashboard
  // (server kiểm tra completed === true và credited === false).
  const completed = link4mService.completeToken(token, { ip: req.cfRealIp });

  if (!completed) {
    return res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Lỗi Xác Minh - tdintasked</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 50% 20%, #151828 0%, #080a10 100%);
      color: #f0f4fc;
      font-family: 'Inter', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      background: rgba(18, 22, 34, 0.85);
      border: 1px solid rgba(239, 68, 68, 0.3);
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6), 0 0 30px rgba(239, 68, 68, 0.15);
      backdrop-filter: blur(16px);
      border-radius: 20px;
      padding: 40px;
      max-width: 480px;
      width: 100%;
      text-align: center;
    }
    .icon { font-size: 56px; margin-bottom: 20px; }
    h1 { font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 800; color: #ff5252; margin-bottom: 12px; }
    p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 25px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 12px 28px;
      background: linear-gradient(135deg, #00f2fe, #4facfe);
      color: #060913;
      font-weight: 700;
      font-size: 14px;
      text-decoration: none;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0, 242, 254, 0.3);
      transition: all 0.2s;
    }
    .btn:hover { transform: translateY(-2px); box-shadow: 0 6px 25px rgba(0, 242, 254, 0.5); }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">⚠️</div>
    <h1>Xác Minh Thất Bại</h1>
    <p>Liên kết không hợp lệ, đã hết hạn hoặc đã được sử dụng trước đó. Mỗi link chỉ có hiệu lực nhận thưởng 1 lần duy nhất.</p>
    <a href="/dashboard" class="btn">Quay lại Dashboard</a>
  </div>
</body>
</html>`);
  }

  // KHÔNG cộng điểm ở bước này: người dùng phải bấm "Nhận +10 Points" trên dashboard.
  const user = db.getUser(completed.userId);
  const currentPoints = user ? (user.points || 0) : 0;

  if (!completed.credited) {
    notifyService.sendAdminWebhook({
      title: '🔗 Người Dùng Đã Vượt Link4M',
      description: `User: **${user?.username || completed.userId}** đã đi qua trang xác minh và đang chờ nhận +10 Points trên dashboard.`,
      color: 0x818cf8,
      fields: [
        { name: 'Phần thưởng', value: '+10 Points (chờ nhận)', inline: true },
        { name: 'IP', value: completed.ip || req.cfRealIp || 'unknown', inline: true }
      ]
    }).catch(() => {});
  }

  return res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Vượt Link Thành Công! +10 Points - tdintasked</title>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;600;700;800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: radial-gradient(circle at 50% 20%, #0d1f2d 0%, #060913 100%);
      color: #f0f4fc;
      font-family: 'Inter', sans-serif;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .card {
      background: rgba(14, 22, 36, 0.9);
      border: 1px solid rgba(0, 242, 254, 0.35);
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.7), 0 0 40px rgba(0, 242, 254, 0.2);
      backdrop-filter: blur(20px);
      border-radius: 22px;
      padding: 42px;
      max-width: 500px;
      width: 100%;
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .icon { font-size: 60px; margin-bottom: 16px; animation: bounce 1s infinite alternate ease-in-out; }
    @keyframes bounce { from { transform: translateY(0); } to { transform: translateY(-8px); } }
    h1 { font-family: 'Outfit', sans-serif; font-size: 26px; font-weight: 800; color: #fff; margin-bottom: 8px; }
    .badge {
      display: inline-block;
      padding: 6px 16px;
      background: rgba(56, 239, 125, 0.15);
      border: 1px solid rgba(56, 239, 125, 0.4);
      color: #38ef7d;
      font-weight: 800;
      font-size: 16px;
      border-radius: 30px;
      margin-bottom: 20px;
    }
    p { font-size: 14px; color: #94a3b8; line-height: 1.6; margin-bottom: 24px; }
    .points-box {
      background: rgba(0, 0, 0, 0.4);
      border: 1px dashed rgba(0, 242, 254, 0.3);
      border-radius: 12px;
      padding: 16px;
      margin-bottom: 28px;
    }
    .points-val { font-size: 28px; font-weight: 800; color: #00f2fe; font-family: 'Outfit', sans-serif; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: 14px;
      background: linear-gradient(135deg, #00f2fe, #4facfe);
      color: #060913;
      font-weight: 800;
      font-size: 15px;
      text-decoration: none;
      border-radius: 12px;
      box-shadow: 0 4px 25px rgba(0, 242, 254, 0.4);
      transition: all 0.2s;
    }
    .btn:hover { transform: translateY(-2px); box-shadow: 0 6px 30px rgba(0, 242, 254, 0.6); }
    .progress-bar-wrap {
      width: 100%;
      height: 4px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 2px;
      margin-top: 20px;
      overflow: hidden;
    }
    .progress-bar {
      height: 100%;
      background: #00f2fe;
      width: 100%;
      animation: shrink 4s linear forwards;
    }
    @keyframes shrink { from { width: 100%; } to { width: 0%; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="icon">💎</div>
    <h1>Vượt Link Thành Công!</h1>
    <div class="badge">BƯỚC CUỐI: NHẬN +10 POINTS</div>
    <p>Bạn đã vượt liên kết Link4M thành công. Hãy quay lại dashboard và bấm nút <strong>"Nhận +10 Points"</strong> để cộng điểm vào số dư.</p>
    <div class="points-box">
      <div style="font-size: 12px; color: #828ca0; margin-bottom: 4px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.05em;">Số dư Points hiện tại</div>
      <div class="points-val">💎 ${currentPoints} Points</div>
    </div>
    <a href="/dashboard" class="btn">Vào Dashboard Ngay (<span id="timer">4</span>s)</a>
    <div class="progress-bar-wrap">
      <div class="progress-bar"></div>
    </div>
  </div>
  <script>
    let timeLeft = 4;
    const timerElem = document.getElementById('timer');
    const interval = setInterval(() => {
      timeLeft--;
      if (timerElem) timerElem.textContent = timeLeft;
      if (timeLeft <= 0) {
        clearInterval(interval);
        window.location.href = '/dashboard';
      }
    }, 1000);
  </script>
</body>
</html>`);
};

app.get('/verify-link/:slug', handleVerifyLink);
app.get('/verify-link', handleVerifyLink);

// ---------------------------------------------------------------------------
// FEATURE UNLOCK & STATUS APIS
// ---------------------------------------------------------------------------
app.get('/api/features/status', requireAuth, (req, res) => {
  const status = db.getUserFeaturesStatus(req.session.discordId);
  res.json({ ok: true, ...status });
});

app.post('/api/features/unlock', requireAuth, (req, res) => {
  const { featureId, planKey } = req.body || {};
  if (!featureId || !planKey) {
    return res.status(400).json({ error: 'Vui lòng cung cấp featureId và planKey' });
  }

  try {
    const result = db.unlockFeature(req.session.discordId, featureId, planKey);
    const updatedStatus = db.getUserFeaturesStatus(req.session.discordId);
    res.json({ ok: true, result, status: updatedStatus });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/config', requireAuth, (req, res) => {
  const user = db.getUser(req.session.discordId);
  const userConfig = (user && user.config) ? user.config : {};
  res.json({ ok: true, config: userConfig });
});

app.post('/api/config', requireAuth, (req, res) => {
  const newConfig = req.body || {};
  const user = db.getUser(req.session.discordId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const mergedConfig = { ...(user.config || {}), ...newConfig };
  db.updateUser(req.session.discordId, { config: mergedConfig });
  // Đồng bộ cấu hình cho tất cả sessions
  sessionManager.updateAll(req.session.discordId, newConfig);
  res.json({ ok: true, config: mergedConfig });
});

app.post('/api/profile/update', requireAuth, (req, res) => {
  const { notes, contact, customNick } = req.body || {};
  try {
    const updated = db.updateUser(req.session.discordId, {
      notes: typeof notes === 'string' ? notes : undefined,
      contact: typeof contact === 'string' ? contact : undefined,
      customNick: typeof customNick === 'string' ? customNick : undefined,
    });
    res.json({ ok: true, user: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Danh sach goi credit co the mua
const CREDIT_PACKAGES = {
  small: { label: 'Gói Nhỏ', credits: 100, price: '20.000đ' },
  medium: { label: 'Gói Vừa', credits: 550, price: '90.000đ' },
  large: { label: 'Gói Lớn', credits: 1200, price: '180.000đ' }
};

app.get('/api/packages', (req, res) => {
  res.json(CREDIT_PACKAGES);
});

app.post('/api/purchase', requireAuth, authLimiter, async (req, res) => {
  const { packageId } = req.body || {};
  const pkg = Object.prototype.hasOwnProperty.call(CREDIT_PACKAGES, packageId) ? CREDIT_PACKAGES[packageId] : null;
  if (!pkg) return res.status(400).json({ error: 'invalid_package' });

  // SECURITY: chưa tích hợp cổng thanh toán nên TUYỆT ĐỐI không cộng credit tự động
  // (trước đây bất kỳ user nào gọi API này là được cộng credit miễn phí).
  // Yêu cầu được ghi nhận và gửi thông báo cho Admin; credit cộng thủ công qua Admin Panel.
  const user = db.getUser(req.session.discordId);
  const order = {
    id: 'order_' + Date.now() + '_' + crypto.randomBytes(3).toString('hex'),
    userId: String(req.session.discordId),
    username: user ? user.username : '',
    packageId,
    credits: pkg.credits,
    price: pkg.price,
    status: 'pending',
    createdAt: new Date().toISOString()
  };
  console.log('[PURCHASE] Yêu cầu nạp credit chờ xử lý:', order.id, order.userId, order.packageId);

  notifyService.sendAdminWebhook({
    title: '🧾 Yêu cầu nạp credit mới (chờ xác nhận thanh toán)',
    description: `User **${order.username || order.userId}** yêu cầu ${pkg.label} — ${pkg.credits} credits (${pkg.price}).`,
    color: 0xf59e0b,
    fields: [
      { name: 'Mã đơn', value: order.id, inline: true },
      { name: 'Discord ID', value: order.userId, inline: true },
      { name: 'Gói', value: packageId, inline: true }
    ]
  }).catch(() => {});

  return res.status(202).json({
    ok: false,
    pending: true,
    orderId: order.id,
    message: `Đã ghi nhận yêu cầu nạp ${pkg.label} (${pkg.credits} credits — ${pkg.price}). Hệ thống chưa tích hợp thanh toán tự động, credit sẽ được cộng sau khi Admin xác nhận giao dịch. Mã đơn: ${order.id}`
  });
});

// ---------------------------------------------------------------------------
// SESSION API — multi-token presence / voice / ngon
// ---------------------------------------------------------------------------
function parseSessionBody(body) {
  const b = body || {};
  const ngonRaw = b.ngonText || b.ngonLines || '';
  const ngonLines = Array.isArray(ngonRaw)
    ? ngonRaw
    : String(ngonRaw).split(/\n/).map((l) => l.trim()).filter(Boolean);
  const tagRaw = b.tagIds || '';
  const tagIds = Array.isArray(tagRaw)
    ? tagRaw
    : String(tagRaw).replace(/,/g, ' ').split(/\s+/).filter(Boolean);
  const rotRaw = b.rotateStatuses || '';
  const rotateStatuses = Array.isArray(rotRaw)
    ? rotRaw
    : String(rotRaw).split(',').map((s) => s.trim()).filter(Boolean);
  return {
    label: b.label || 'tok',
    device: b.device || 'vr',
    status: b.status || 'online',
    customStatus: b.customStatus || b.activity_text || '',
    rpcName: b.rpcName || '',
    rpcDetails: b.rpcDetails || '',
    rpcState: b.rpcState || '',
    rpcAppId: b.rpcAppId || '',
    rpcType: b.rpcType != null ? Number(b.rpcType) : 0,
    rpcLargeImage: b.rpcLargeImage || '',
    rpcLargeText: b.rpcLargeText || '',
    rpcSmallImage: b.rpcSmallImage || '',
    rpcSmallText: b.rpcSmallText || '',
    rpcTimeMode: b.rpcTimeMode || 'none',
    rpcCustomHours: b.rpcCustomHours != null ? String(b.rpcCustomHours) : '12938194812',
    rpcStartTimestamp: b.rpcStartTimestamp || null,
    rpcStreamUrl: b.rpcStreamUrl || '',
    rpcPartyCurrent: b.rpcPartyCurrent != null ? Number(b.rpcPartyCurrent) : null,
    rpcPartyMax: b.rpcPartyMax != null ? Number(b.rpcPartyMax) : null,
    rpcButton1Label: b.rpcButton1Label || '',
    rpcButton1Url: b.rpcButton1Url || '',
    rpcButton2Label: b.rpcButton2Label || '',
    rpcButton2Url: b.rpcButton2Url || '',
    rpcRotateImages: b.rpcRotateImages === true || b.rpcRotateImages === 'true',
    rpcImageList: Array.isArray(b.rpcImageList) ? b.rpcImageList : (b.rpcImageList ? String(b.rpcImageList).split(/\r?\n/).map(s=>s.trim()).filter(Boolean) : []),
    rpcImageInterval: Math.max(3, Number(b.rpcImageInterval) || 5),
    guildId: b.guildId || '',
    channelId: b.channelId || '',
    textChannelId: b.textChannelId || '',
    mute: b.mute !== false && b.mute !== 'false',
    deaf: b.deaf !== false && b.deaf !== 'false',
    rotateStatuses,
    ngonLines,
    tagIds,
    rotateInterval: Number(b.rotateInterval) || 30,
    spamInterval: Number(b.spamInterval) || 8,
    spamEnabled: b.spamEnabled !== false,
    spamType: b.spamType === 'tru' ? 'tru' : 'ngon',
    truText: b.truText != null ? String(b.truText) : (b.spamType === 'tru' ? String(b.ngonText || '') : '')
  };
}

app.get('/api/sessions', requireAuth, (req, res) => {
  const isSuper = db.isSuperOwner(req.session.discordId);
  res.json(sessionManager.list(req.session.discordId, isSuper));
});

app.post('/api/sessions', requireAuth, requireFeatureForPayload, (req, res) => {
  try {
    const body = req.body || {};
    const shared = parseSessionBody(body);
    const raw = String(body.tokens || body.token || '').trim();
    const tokens = raw.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    if (!tokens.length) return res.status(400).json({ error: 'Vui lòng nhập ít nhất 1 token hợp lệ.' });
    const isBot = Boolean(body.isBot || body.tokenType === 'bot');
    const created = sessionManager.addMany(req.session.discordId, tokens, { ...shared, isBot });
    res.json({ count: created.length, sessions: created.map((s) => s.toJSON()) });
  } catch (err) {
    console.error('Lỗi khi nạp sessions:', err);
    res.status(500).json({ error: err.message || 'Lỗi khi lưu token' });
  }
});

app.post('/api/sessions/:id/start', requireAuth, (req, res) => {
  try {
    const s = sessionManager.get(req.params.id, req.session.discordId);
    if (!s) return res.status(404).json({ error: 'Không tìm thấy session' });
    s.start();
    res.json(s.toJSON());
  } catch (err) {
    console.error('Lỗi khởi động session:', err);
    res.status(500).json({ error: err.message || 'Lỗi khởi động session' });
  }
});

app.post('/api/sessions/:id/stop', requireAuth, (req, res) => {
  try {
    const s = sessionManager.get(req.params.id, req.session.discordId);
    if (!s) return res.status(404).json({ error: 'Không tìm thấy session' });
    s.stop();
    res.json(s.toJSON());
  } catch (err) {
    console.error('Lỗi dừng session:', err);
    res.status(500).json({ error: err.message || 'Lỗi dừng session' });
  }
});

app.post('/api/sessions/:id/update', requireAuth, requireFeatureForPayload, (req, res) => {
  const s = sessionManager.get(req.params.id, req.session.discordId);
  if (!s) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  s.updateConfig(b, b.clearFirst === true);
  res.json(s.toJSON());
});

app.post('/api/sessions/:id/clear-rpc', requireAuth, requireFeature('status', 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  const isSuper = db.isSuperOwner(req.session.discordId);
  const s = isSuper ? sessionManager.get(req.params.id) : sessionManager.get(req.params.id, req.session.discordId);
  if (!s) return res.status(404).json({ error: 'not found' });
  const clearCustomStatus = req.body?.clearCustomStatus === true;
  s.clearRpc({ clearCustomStatus });
  sessionManager._save();
  res.json({ ok: true, session: s.toJSON() });
});

app.post('/api/sessions/:id/voice', requireAuth, (req, res) => {
  const s = sessionManager.get(req.params.id, req.session.discordId);
  if (!s) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  if (b.action === 'leave') s.leaveVoice();
  else {
    const gid = b.guildId || s.guildId;
    const cid = b.channelId || s.channelId;
    if (!gid || !cid) return res.status(400).json({ error: 'guildId + channelId required' });
    if (b.mute != null) s.mute = !!b.mute;
    if (b.deaf != null) s.deaf = !!b.deaf;
    s.joinVoice(gid, cid);
  }
  res.json(s.toJSON());
});

app.post('/api/sessions/:id/spam', requireAuth, (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'ngon')) {
    return res.status(403).json({ error: 'Tính năng Treo Trụ & Treo Ngôn đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  const s = sessionManager.get(req.params.id, req.session.discordId);
  if (!s) return res.status(404).json({ error: 'not found' });
  const b = req.body || {};
  if (b.textChannelId != null || b.spamInterval != null || b.tagIds != null || b.ngonLines != null) {
    s.updateConfig(b);
  }
  if (b.action === 'start') {
    s.startSpam();
  } else if (b.action === 'stop') {
    s.stopSpam();
  }
  res.json(s.toJSON());
});

app.delete('/api/sessions/:id', requireAuth, (req, res) => {
  try {
    const ok = sessionManager.remove(req.params.id, req.session.discordId);
    if (!ok) return res.status(404).json({ error: 'Không tìm thấy session cần xóa' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Lỗi khi xóa session' });
  }
});

// Batch operations
app.post('/api/sessions/start-all', requireAuth, (req, res) => {
  try {
    const isSuper = db.isSuperOwner(req.session.discordId);
    const count = sessionManager.startAll(req.session.discordId, isSuper);
    res.json({ ok: true, count });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Lỗi khởi động tất cả session' });
  }
});

app.post('/api/sessions/stop-all', requireAuth, (req, res) => {
  try {
    const isSuper = db.isSuperOwner(req.session.discordId);
    const count = sessionManager.stopAll(req.session.discordId, isSuper);
    res.json({ ok: true, count });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Lỗi dừng tất cả session' });
  }
});

app.post('/api/sessions/clear-rpc', requireAuth, requireFeature('status', 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  const isSuper = db.isSuperOwner(req.session.discordId);
  const clearCustomStatus = req.body?.clearCustomStatus === true;
  const count = sessionManager.clearRpcAll(req.session.discordId, isSuper, { clearCustomStatus });

  // Xóa trắng cấu hình RPC đã lưu của user trong DB để khi reload trang không bị khôi phục lại
  const user = db.getUser(req.session.discordId);
  if (user && user.config) {
    const clearedConfig = {
      ...user.config,
      rpcName: '',
      rpcDetails: '',
      rpcState: '',
      rpcAppId: '',
      rpcLargeImage: '',
      rpcLargeText: '',
      rpcSmallImage: '',
      rpcSmallText: '',
      rpcStreamUrl: '',
      rpcButton1Label: '',
      rpcButton1Url: '',
      rpcButton2Label: '',
      rpcButton2Url: '',
      rpcTimeMode: 'none',
      rpcRotateImages: false,
      rpcImageList: []
    };
    if (clearCustomStatus) {
      clearedConfig.customStatus = '';
    }
    db.updateUser(req.session.discordId, { config: clearedConfig });
  }

  res.json({ ok: true, count, message: `Đã gửi lệnh xóa sạch RPC & Activity cho ${count} token!` });
});

app.post('/api/sessions/update-all', requireAuth, requireFeatureForPayload, (req, res) => {
  const isSuper = db.isSuperOwner(req.session.discordId);
  const clearFirst = req.body?.clearFirst === true;
  const count = sessionManager.updateAll(req.session.discordId, req.body || {}, clearFirst, isSuper);
  res.json({ ok: true, count });
});

app.post('/api/sessions/voice-all', requireAuth, (req, res) => {
  const b = req.body || {};
  const count = sessionManager.voiceAll(req.session.discordId, b.action || 'join', b.guildId, b.channelId);
  res.json({ ok: true, count });
});

app.post('/api/sessions/spam-all', requireAuth, (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'ngon')) {
    return res.status(403).json({ error: 'Tính năng Treo Trụ & Treo Ngôn đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  const b = req.body || {};
  const count = sessionManager.spamAll(req.session.discordId, b.action !== 'stop');
  res.json({ ok: true, count });
});

// ---------------------------------------------------------------------------
// DEDICATED BOT VR API — mỗi người dùng có phiên bot riêng (không dùng chung token)
// ---------------------------------------------------------------------------
const BOT_VR_FEATURE_MSG = 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!';

app.get('/api/bot-vr', requireAuth, requireFeature('status', BOT_VR_FEATURE_MSG), (req, res) => {
  res.json({ ok: true, data: botVrService.getStatus(req.session.discordId) });
});

app.post('/api/bot-vr/start', requireAuth, requireFeature('status', BOT_VR_FEATURE_MSG), (req, res) => {
  try {
    const { token, status, customText, intents } = req.body || {};
    if (!token) return res.status(400).json({ error: 'Vui lòng cung cấp Bot Token' });
    botVrService.start(req.session.discordId, token, { status, customText, intents });
    res.json({ ok: true, data: botVrService.getStatus(req.session.discordId) });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/bot-vr/stop', requireAuth, requireFeature('status', BOT_VR_FEATURE_MSG), (req, res) => {
  botVrService.stop(req.session.discordId);
  res.json({ ok: true, data: botVrService.getStatus(req.session.discordId) });
});

app.post('/api/bot-vr/update', requireAuth, requireFeature('status', BOT_VR_FEATURE_MSG), (req, res) => {
  const { status, customText } = req.body || {};
  botVrService.updatePresence(req.session.discordId, status, customText);
  res.json({ ok: true, data: botVrService.getStatus(req.session.discordId) });
});

// ---------------------------------------------------------------------------
// DISCORD USERNAME SNIPER API (chạy qua proxy, gắn với người khởi chạy)
// ---------------------------------------------------------------------------
const SNIPER_FEATURE_MSG = 'Tính năng Discord Username Sniper đang bị khóa. Vui lòng mở khóa bằng Points!';

function sniperCtx(req) {
  return { ownerId: String(req.session.discordId), isSuper: db.isSuperOwner(req.session.discordId) };
}

app.get('/api/sniper', requireAuth, requireFeature('sniper', SNIPER_FEATURE_MSG), (req, res) => {
  res.json({ ok: true, data: usernameSniperService.getStatus(sniperCtx(req)) });
});

app.post('/api/sniper/test-proxies', requireAuth, requireFeature('sniper', SNIPER_FEATURE_MSG), heavyLimiter, async (req, res) => {
  try {
    const { proxies = [] } = req.body || {};
    const list = (Array.isArray(proxies) ? proxies : String(proxies).split(/\r?\n/))
      .map((s) => String(s).trim())
      .filter(Boolean)
      .slice(0, 200); // giới hạn số proxy mỗi lần kiểm tra
    if (list.length === 0) return res.status(400).json({ error: 'Vui lòng cung cấp danh sách proxy' });
    const result = await usernameSniperService.testAllProxies(list);
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sniper/start', requireAuth, requireFeature('sniper', SNIPER_FEATURE_MSG), async (req, res) => {
  try {
    const result = await usernameSniperService.startSniper(req.body || {}, sniperCtx(req));
    if (!result.ok) return res.status(409).json({ error: result.error });
    res.json({ ok: true, data: usernameSniperService.getStatus(sniperCtx(req)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sniper/stop', requireAuth, requireFeature('sniper', SNIPER_FEATURE_MSG), (req, res) => {
  const result = usernameSniperService.stopSniper(sniperCtx(req));
  if (!result || !result.ok) {
    return res.status(403).json({ error: (result && result.error) || 'Không thể dừng tiến trình Sniper' });
  }
  res.json({ ok: true, data: usernameSniperService.getStatus(sniperCtx(req)) });
});

app.post('/api/sniper/generate', requireAuth, requireFeature('sniper', SNIPER_FEATURE_MSG), (req, res) => {
  try {
    const { mode, count, prefix, charset, length, discordSafe } = req.body || {};
    const usernames = usernameSniperService.generateUsernames({
      mode,
      count: Number(count) || 4,
      prefix,
      charset,
      length: Number(length) || 4,
      discordSafe: Boolean(discordSafe)
    });
    res.json({ ok: true, usernames });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// IMAGE UPLOAD API (Lưu ảnh máy chủ + CDN Catbox / Litterbox vĩnh viễn cho Discord RPC)
// ---------------------------------------------------------------------------
// Nhận diện định dạng ảnh thật từ magic bytes (không tin Content-Type client khai báo)
function detectImageExtension(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  const head6 = buffer.slice(0, 6).toString('ascii');
  if (head6 === 'GIF87a' || head6 === 'GIF89a') return 'gif';
  if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
  return null;
}

app.post('/api/upload-image', requireAuth, uploadLimiter, async (req, res) => {
  try {
    const { image, filename } = req.body || {};
    if (!image) return res.status(400).json({ error: 'Vui lòng cung cấp dữ liệu hình ảnh' });

    const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
    // Chỉ chấp nhận ảnh raster. SVG bị loại vì có thể chứa JavaScript => stored XSS.
    const ALLOWED_TYPES = {
      'image/png': 'png',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/gif': 'gif',
      'image/webp': 'webp'
    };

    const raw = String(image);
    const matches = raw.match(/^data:([A-Za-z-+\/]+);base64,([\s\S]+)$/);
    const declaredMime = matches ? matches[1].toLowerCase() : 'image/png';
    const base64Payload = matches ? matches[2] : raw;

    if (!Object.prototype.hasOwnProperty.call(ALLOWED_TYPES, declaredMime)) {
      return res.status(400).json({ error: 'Chỉ hỗ trợ ảnh PNG, JPG, GIF hoặc WEBP (không hỗ trợ SVG)' });
    }

    // Kiểm tra kích thước trước khi giải mã để tránh tốn RAM
    if (base64Payload.length > Math.ceil((MAX_IMAGE_BYTES * 4) / 3) + 1024) {
      return res.status(413).json({ error: 'Ảnh vượt quá giới hạn 8MB' });
    }

    const buffer = Buffer.from(base64Payload, 'base64');
    if (!buffer || buffer.length === 0) {
      return res.status(400).json({ error: 'Dữ liệu ảnh không hợp lệ' });
    }
    if (buffer.length > MAX_IMAGE_BYTES) {
      return res.status(413).json({ error: 'Ảnh vượt quá giới hạn 8MB' });
    }

    const actualExt = detectImageExtension(buffer);
    if (!actualExt) {
      return res.status(400).json({ error: 'Nội dung file không phải ảnh hợp lệ (PNG/JPG/GIF/WEBP)' });
    }

    const ext = actualExt;
    const mimeType = {
      png: 'image/png',
      jpg: 'image/jpeg',
      gif: 'image/gif',
      webp: 'image/webp'
    }[ext];

    const uploadsDir = path.join(__dirname, 'public', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const cleanBase = filename ? path.parse(filename).name.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30) : 'rpc_asset';
    const safeName = `${cleanBase}_${Date.now()}.${ext}`;
    const filePath = path.join(uploadsDir, safeName);
    fs.writeFileSync(filePath, buffer);

    const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
    const protocol = req.protocol === 'https' || req.get('x-forwarded-proto') === 'https' ? 'https' : 'http';
    const localFullUrl = `${protocol}://${host}/uploads/${safeName}`;
    const relativeUrl = `/uploads/${safeName}`;

    // Upload to Catbox CDN, Litterbox CDN or Tmpfiles CDN so image is 100% accessible to Discord cloud image proxy
    let publicCdnUrl = null;
    const uaHeader = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36' };

    // 1. Try Catbox (Permanent CDN)
    try {
      const blob = new Blob([buffer], { type: mimeType });
      const form = new FormData();
      form.append('reqtype', 'fileupload');
      form.append('fileToUpload', blob, safeName);

      const catboxRes = await fetch('https://catbox.moe/user/api.php', {
        method: 'POST',
        headers: uaHeader,
        body: form,
        signal: AbortSignal.timeout(12000)
      });
      if (catboxRes.ok) {
        const text = (await catboxRes.text()).trim();
        if (text.startsWith('http')) {
          publicCdnUrl = text;
        }
      }
    } catch (cErr) {
      console.warn('Catbox upload fallback, trying Litterbox:', cErr.message);
    }

    // 2. Try Litterbox fallback (72h CDN)
    if (!publicCdnUrl) {
      try {
        const blob = new Blob([buffer], { type: mimeType });
        const form = new FormData();
        form.append('reqtype', 'fileupload');
        form.append('time', '72h');
        form.append('fileToUpload', blob, safeName);

        const litterRes = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
          method: 'POST',
          headers: uaHeader,
          body: form,
          signal: AbortSignal.timeout(12000)
        });
        if (litterRes.ok) {
          const text = (await litterRes.text()).trim();
          if (text.startsWith('http')) {
            publicCdnUrl = text;
          }
        }
      } catch (lErr) {
        console.warn('Litterbox upload fallback, trying Tmpfiles:', lErr.message);
      }
    }

    // 3. Try Tmpfiles fallback (Direct download proxy link)
    if (!publicCdnUrl) {
      try {
        const blob = new Blob([buffer], { type: mimeType });
        const form = new FormData();
        form.append('file', blob, safeName);

        const tmpRes = await fetch('https://tmpfiles.org/api/v1/upload', {
          method: 'POST',
          headers: uaHeader,
          body: form,
          signal: AbortSignal.timeout(12000)
        });
        if (tmpRes.ok) {
          const tmpData = await tmpRes.json();
          if (tmpData?.data?.url) {
            publicCdnUrl = String(tmpData.data.url).replace('tmpfiles.org/', 'tmpfiles.org/dl/');
          }
        }
      } catch (tErr) {
        console.warn('Tmpfiles upload fallback failed:', tErr.message);
      }
    }

    const finalUrl = publicCdnUrl || localFullUrl;

    res.json({
      ok: true,
      url: finalUrl,
      publicUrl: publicCdnUrl,
      localUrl: localFullUrl,
      relativeUrl,
      fileName: safeName
    });
  } catch (err) {
    console.error('Lỗi upload ảnh:', err);
    res.status(500).json({ error: 'Không thể lưu hình ảnh: ' + err.message });
  }
});

// ---------------------------------------------------------------------------
// CUSTOM RPC TEMPLATES API (Kho Mẫu Của Người Dùng)
// ---------------------------------------------------------------------------
app.get('/api/rpc-templates', requireAuth, requireFeature('status', 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  const user = db.getUser(req.session.discordId);
  const templates = (user && Array.isArray(user.customTemplates)) ? user.customTemplates : [];
  res.json({ ok: true, templates });
});

app.post('/api/rpc-templates', requireAuth, requireFeature('status', 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  try {
    const { id, name, icon, config } = req.body || {};
    if (!name || !config) {
      return res.status(400).json({ error: 'Tên mẫu và dữ liệu cấu hình là bắt buộc' });
    }

    const user = db.getUser(req.session.discordId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const currentList = Array.isArray(user.customTemplates) ? [...user.customTemplates] : [];
    const templateId = id || 'tpl_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);

    const newTemplate = {
      id: templateId,
      name: String(name).slice(0, 50),
      icon: icon || 'Sparkles',
      createdAt: new Date().toISOString(),
      config
    };

    const existingIndex = currentList.findIndex(t => t.id === templateId);
    if (existingIndex >= 0) {
      currentList[existingIndex] = newTemplate;
    } else {
      currentList.unshift(newTemplate);
    }

    const updated = db.updateUser(req.session.discordId, { customTemplates: currentList });
    res.json({ ok: true, template: newTemplate, templates: updated ? updated.customTemplates : currentList });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lưu mẫu: ' + err.message });
  }
});

app.delete('/api/rpc-templates/:id', requireAuth, requireFeature('status', 'Tính năng Status & Rich Presence đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  try {
    const user = db.getUser(req.session.discordId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const currentList = Array.isArray(user.customTemplates) ? user.customTemplates : [];
    const filtered = currentList.filter(t => t.id !== req.params.id);

    const updated = db.updateUser(req.session.discordId, { customTemplates: filtered });
    res.json({ ok: true, templates: updated ? updated.customTemplates : filtered });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi xóa mẫu: ' + err.message });
  }
});

// ---------------------------------------------------------------------------
// TOKEN CHANGER API (tdinh handoff regenerator)
// ---------------------------------------------------------------------------
app.post('/api/tokens/change', requireAuth, heavyLimiter, async (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'changer')) {
    return res.status(403).json({ error: 'Tính năng Token Changer đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  try {
    const { tokens, applyToSessions } = req.body || {};
    let tokenList = [];
    if (Array.isArray(tokens)) {
      tokenList = tokens;
    } else if (typeof tokens === 'string') {
      tokenList = tokens.split(/\r?\n/).map(t => t.trim()).filter(t => t && !t.startsWith('#'));
    }

    if (!tokenList.length) {
      return res.status(400).json({ error: 'Vui lòng cung cấp ít nhất 1 token hợp lệ' });
    }

    const clampedTokens = tokenList.slice(0, 100);
    const results = await regenerateTokens(clampedTokens);

    let updatedSessionsCount = 0;
    if (applyToSessions) {
      for (const r of results) {
        if (r.success && r.newToken) {
          updatedSessionsCount += sessionManager.updateTokenForOldToken(
            req.session.discordId,
            r.oldToken,
            r.newToken,
            r.username
          );
        }
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.length - successCount;

    res.json({
      ok: true,
      total: results.length,
      successCount,
      failCount,
      updatedSessionsCount,
      results
    });
  } catch (err) {
    console.error('Lỗi khi đổi tokens:', err);
    res.status(500).json({ error: 'Đổi token thất bại: ' + err.message });
  }
});

app.post('/api/sessions/:id/regenerate-token', requireAuth, heavyLimiter, async (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'changer')) {
    return res.status(403).json({ error: 'Tính năng Token Changer đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  try {
    const result = await sessionManager.regenerateToken(req.params.id, req.session.discordId);
    if (!result.success) {
      return res.status(400).json({ error: result.error || 'Đổi token thất bại' });
    }
    const session = sessionManager.get(req.params.id, req.session.discordId);
    res.json({ ok: true, result, session: session ? session.toJSON() : null });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});
// ---------------------------------------------------------------------------
// REAL-TIME CONSOLE LOGS & WEBHOOK NOTIFICATION APIS
// ---------------------------------------------------------------------------
app.get('/api/logs', requireAuth, requireFeature('console', 'Tính năng Live Console Logs đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  const { since = 0, sessionId } = req.query;
  // Chỉ xem log thuộc token của chính mình; Super Owner xem được tất cả.
  const ownerId = db.isSuperOwner(req.session.discordId) ? null : req.session.discordId;
  const logs = logger.getLogs(since, sessionId, ownerId);
  res.json({ ok: true, logs });
});

app.post('/api/logs/clear', requireAuth, requireFeature('console', 'Tính năng Live Console Logs đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  const ownerId = db.isSuperOwner(req.session.discordId) ? null : req.session.discordId;
  logger.clear(ownerId);
  res.json({ ok: true });
});

app.post('/api/webhook/test', requireAuth, heavyLimiter, async (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'webhook')) {
    return res.status(403).json({ error: 'Tính năng Discord Webhook đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  const { url, title, description } = req.body || {};
  if (!url || !url.startsWith('https://discord.com/api/webhooks/')) {
    return res.status(400).json({ error: 'Webhook URL Discord không hợp lệ. Phải bắt đầu bằng https://discord.com/api/webhooks/' });
  }

  try {
    logger.sendDiscordWebhook(url, {
      title: title || '⚡ Kiểm tra kết nối Webhook tdintasked',
      description: description || 'Webhook của bạn đã được kết nối thành công với hệ thống tdintasked!',
      color: 0x00f2fe,
      fields: [
        { name: 'Người gửi', value: `<@${req.session.discordId}>`, inline: true },
        { name: 'Thời gian', value: new Date().toLocaleString('vi-VN'), inline: true },
        { name: 'Trạng thái', value: '🟢 Hoạt động tốt 100%', inline: false }
      ],
      footer: { text: 'tdintasked Webhook Manager' }
    });
    res.json({ ok: true, message: 'Đã gửi thông báo webhook thành công!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// BATCH TOKEN CHECKER & ACCOUNT INSPECTOR API
app.post('/api/tokens/check-batch', requireAuth, heavyLimiter, async (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'checker')) {
    return res.status(403).json({ error: 'Tính năng Token Checker Pro đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  const { tokens = [] } = req.body || {};
  if (!Array.isArray(tokens) || tokens.length === 0) {
    return res.status(400).json({ error: 'Vui lòng cung cấp danh sách token cần kiểm tra' });
  }

  const results = [];
  const nitroTypes = {
    0: 'Không có',
    1: 'Nitro Classic',
    2: 'Nitro Boost',
    3: 'Nitro Basic'
  };

  for (const raw of tokens.slice(0, 50)) {
    const cleanToken = String(raw).replace(/^Bot\s+/i, '').replace(/^"|"$/g, '').trim();
    if (!cleanToken) continue;

    try {
      const resp = await fetch('https://discord.com/api/v9/users/@me', {
        headers: { Authorization: cleanToken }
      });

      if (resp.ok) {
        const u = await resp.json();
        let createdAt = null;
        try {
          const snowflakeBig = BigInt(u.id);
          const timestamp = Number((snowflakeBig >> 22n) + 1420070400000n);
          createdAt = new Date(timestamp).toLocaleDateString('vi-VN');
        } catch (_) {}

        // Fetch deep profile details (Bio, Pronouns, Guilds, Badges)
        let bio = u.bio || '';
        let pronouns = u.pronouns || '';
        let guildCount = 0;
        let paymentSourcesCount = 0;
        let badges = [];

        // Check Discord Flags / Badges
        const flags = u.flags || u.public_flags || 0;
        if (flags & 1) badges.push('Discord Employee');
        if (flags & 2) badges.push('Partnered Server Owner');
        if (flags & 4) badges.push('HypeSquad Events');
        if (flags & 8) badges.push('Bug Hunter Level 1');
        if (flags & 64) badges.push('HypeSquad Bravery');
        if (flags & 128) badges.push('HypeSquad Brilliance');
        if (flags & 256) badges.push('HypeSquad Balance');
        if (flags & 512) badges.push('Early Supporter');
        if (flags & 16384) badges.push('Bug Hunter Level 2');
        if (flags & 131072) badges.push('Active Developer');

        // Check Guilds count (Server Count)
        try {
          const gResp = await fetch('https://discord.com/api/v9/users/@me/guilds?with_counts=false', {
            headers: { Authorization: cleanToken },
            signal: AbortSignal.timeout(3500)
          });
          if (gResp.ok) {
            const gList = await gResp.json();
            if (Array.isArray(gList)) guildCount = gList.length;
          }
        } catch (_) {}

        // Check Payment methods (Billing cards / paypal linked)
        try {
          const pResp = await fetch('https://discord.com/api/v9/users/@me/billing/payment-sources', {
            headers: { Authorization: cleanToken },
            signal: AbortSignal.timeout(3500)
          });
          if (pResp.ok) {
            const pList = await pResp.json();
            if (Array.isArray(pList)) paymentSourcesCount = pList.length;
          }
        } catch (_) {}

        results.push({
          token: cleanToken,
          valid: true,
          status: 'live',
          id: u.id,
          username: u.username,
          globalName: u.global_name || u.username,
          discriminator: u.discriminator,
          avatar: u.avatar ? `https://cdn.discordapp.com/avatars/${u.id}/${u.avatar}.png` : null,
          banner: u.banner ? `https://cdn.discordapp.com/banners/${u.id}/${u.banner}.png` : null,
          bannerColor: u.banner_color || '#1e293b',
          bio: bio || 'Chưa thiết lập',
          pronouns: pronouns || 'Chưa thiết lập',
          guildCount,
          paymentSourcesCount,
          hasBilling: paymentSourcesCount > 0,
          badges: badges.length ? badges : ['Thành viên'],
          phone: u.phone ? (u.phone.slice(0, 4) + '****' + u.phone.slice(-3)) : 'Chưa liên kết',
          email: u.email ? (u.email.slice(0, 3) + '***@' + (u.email.split('@')[1] || 'mail.com')) : 'Không rõ',
          mfaEnabled: Boolean(u.mfa_enabled),
          nitro: nitroTypes[u.premium_type] || 'Không có',
          hasNitro: u.premium_type > 0,
          verified: Boolean(u.verified),
          locale: u.locale || 'en-US',
          createdAt
        });
      } else {
        const errText = await resp.text();
        const isLocked = resp.status === 400 || errText.includes('phone') || errText.includes('verify');
        results.push({
          token: cleanToken,
          valid: false,
          status: isLocked ? 'locked' : 'dead',
          httpStatus: resp.status,
          error: isLocked ? 'Yêu cầu xác minh SĐT/Email' : 'Token chết / Đổi mật khẩu'
        });
      }
    } catch (err) {
      results.push({
        token: cleanToken,
        valid: false,
        status: 'error',
        error: err.message
      });
    }
  }

  res.json({ ok: true, results });
});

// ---------------------------------------------------------------------------
// PYTHON OBFUSCATOR API (Tsunami / PyMeomeo Engine)
// ---------------------------------------------------------------------------
app.post('/api/obfuscate', requireAuth, heavyLimiter, (req, res) => {
  if (!db.isFeatureUnlocked(req.session.discordId, 'obfuscator')) {
    return res.status(403).json({ error: 'Tính năng Python Obfuscator đang bị khóa. Vui lòng mở khóa bằng Points!' });
  }
  try {
    const { code, fileName = 'script.py', moreObf, antiDebug, antiRequests } = req.body || {};
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Vui lòng cung cấp mã nguồn Python hợp lệ' });
    }

    const engineScript = path.join(__dirname, 'services', 'obfuscator_engine.py');
    const pythonCandidates = process.platform === 'win32' 
      ? ['python', 'py', 'python3'] 
      : ['python3', 'python'];

    function runWithPython(cmdIndex = 0) {
      if (cmdIndex >= pythonCandidates.length) {
        return res.status(500).json({ error: 'Không tìm thấy lệnh Python trên máy chủ. Vui lòng cài đặt python3!' });
      }

      const currentCmd = pythonCandidates[cmdIndex];
      let handled = false;

      let child;
      try {
        child = spawn(currentCmd, [engineScript, '--json'], {
          env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
        });
      } catch (err) {
        return runWithPython(cmdIndex + 1);
      }

      let stdout = '';
      let stderr = '';

      child.stdout.on('data', (d) => { stdout += d.toString(); });
      child.stderr.on('data', (d) => { stderr += d.toString(); });

      child.on('error', (err) => {
        if (handled) return;
        handled = true;
        if (err.code === 'ENOENT') {
          return runWithPython(cmdIndex + 1);
        }
        return res.status(500).json({ error: 'Lỗi khởi chạy Python: ' + err.message });
      });

      const timeout = setTimeout(() => {
        if (handled) return;
        handled = true;
        try { child.kill(); } catch (_) {}
        return res.status(500).json({ error: 'Quá thời gian xử lý obfuscate (timeout 60s)' });
      }, 60000);

      child.on('close', (exitCode) => {
        if (handled) return;
        handled = true;
        clearTimeout(timeout);
        if (exitCode !== 0 && !stdout) {
          return res.status(500).json({ error: 'Lỗi engine obfuscator: ' + (stderr || 'Exit code ' + exitCode) });
        }
        try {
          let jsonString = '';
          const startMarker = '__JSON_RESPONSE_START__';
          const endMarker = '__JSON_RESPONSE_END__';
          const sIdx = stdout.indexOf(startMarker);
          const eIdx = stdout.indexOf(endMarker);
          if (sIdx !== -1 && eIdx !== -1 && eIdx > sIdx) {
            jsonString = stdout.slice(sIdx + startMarker.length, eIdx).trim();
          } else {
            const needle = '{"ok":';
            const lastOpen = stdout.lastIndexOf(needle);
            if (lastOpen !== -1) {
              jsonString = stdout.slice(lastOpen).trim();
            } else {
              const jsonMatch = stdout.match(/\{[\s\S]*"ok"[\s\S]*\}/);
              jsonString = jsonMatch ? jsonMatch[0] : stdout.trim();
            }
          }
          const parsed = JSON.parse(jsonString);
          if (!parsed.ok) {
            return res.status(400).json({ error: parsed.error || 'Obfuscation thất bại' });
          }
          res.json({
            ok: true,
            result: parsed.result,
            fileName: 'obf-' + fileName.replace(/^obf-/, ''),
            sizeBefore: code.length,
            sizeAfter: (parsed.result || '').length
          });
        } catch (err) {
          res.status(500).json({ error: 'Không thể phân tích phản hồi engine: ' + (stdout ? stdout.slice(-200) : err.message) });
        }
      });

      child.stdin.write(JSON.stringify({
        code,
        moreObf: Boolean(moreObf),
        antiDebug: Boolean(antiDebug),
        antiRequests: Boolean(antiRequests)
      }));
      child.stdin.end();
    }

    runWithPython(0);

  } catch (err) {
    console.error('Lỗi obfuscate:', err);
    res.status(500).json({ error: 'Lỗi server khi obf: ' + err.message });
  }
});

// PYTHON CODE BEAUTIFIER / DE-OBF FORMATTER API
app.post('/api/obfuscate/beautify', requireAuth, requireFeature('obfuscator', 'Tính năng Python Obfuscator đang bị khóa. Vui lòng mở khóa bằng Points!'), (req, res) => {
  try {
    const { code } = req.body || {};
    if (!code || typeof code !== 'string' || !code.trim()) {
      return res.status(400).json({ error: 'Vui lòng cung cấp mã nguồn Python' });
    }

    const pythonCandidates = process.platform === 'win32' 
      ? ['python', 'py', 'python3'] 
      : ['python3', 'python'];

    const pyScript = `import sys, json, ast
try:
    data = json.loads(sys.stdin.read())
    raw = data.get('code', '')
    res = raw
    try:
        tree = ast.parse(raw)
        if hasattr(ast, 'unparse'):
            res = ast.unparse(tree)
    except Exception:
        pass
    print(json.dumps({"ok": True, "result": res}))
except Exception as e:
    print(json.dumps({"ok": False, "error": str(e)}))
`;

    function runWithPython(cmdIndex = 0) {
      if (cmdIndex >= pythonCandidates.length) {
        return res.json({ ok: true, result: code });
      }

      const currentCmd = pythonCandidates[cmdIndex];
      let handled = false;
      let child;
      try {
        child = spawn(currentCmd, ['-c', pyScript], {
          env: { ...process.env, PYTHONIOENCODING: 'utf-8' }
        });
      } catch (err) {
        return runWithPython(cmdIndex + 1);
      }

      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => { stdout += d.toString(); });
      child.stderr.on('data', (d) => { stderr += d.toString(); });

      child.on('error', () => {
        if (handled) return;
        handled = true;
        runWithPython(cmdIndex + 1);
      });

      child.on('close', () => {
        if (handled) return;
        handled = true;
        try {
          const jsonMatch = stdout.match(/\{[\s\S]*"ok"[\s\S]*\}/);
          const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : JSON.parse(stdout);
          if (!parsed.ok) return res.status(400).json({ error: parsed.error });
          res.json({ ok: true, result: parsed.result });
        } catch (_) {
          res.json({ ok: true, result: code });
        }
      });

      child.stdin.write(JSON.stringify({ code }));
      child.stdin.end();
    }

    runWithPython(0);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// ADMIN & SUPER OWNER APIS
// ---------------------------------------------------------------------------
function requireAdmin(req, res, next) {
  if (!req.session || !req.session.discordId) {
    return res.status(401).json({ error: 'login required' });
  }
  if (!db.isAdmin(req.session.discordId)) {
    return res.status(403).json({ error: 'Quyền hạn không đủ (Admin only)' });
  }
  next();
}

function requireSuperOwner(req, res, next) {
  if (!req.session || !req.session.discordId) {
    return res.status(401).json({ error: 'login required' });
  }
  if (!db.isSuperOwner(req.session.discordId)) {
    return res.status(403).json({ error: 'Chỉ Super Owner mới có quyền thực hiện thao tác này' });
  }
  next();
}

// Loại bỏ credential khỏi dữ liệu user trước khi trả ra ngoài
function sanitizeUser(user) {
  if (!user || typeof user !== 'object') return user;
  const clone = { ...user };
  delete clone.authToken;
  return clone;
}

app.get('/api/admin/users', requireAdmin, (req, res) => {
  const users = db.getAllUsers().map(sanitizeUser);
  res.json({ ok: true, users });
});

app.post('/api/admin/credits', requireAdmin, (req, res) => {
  const { userId, amount, action = 'add' } = req.body || {};
  if (!userId) return res.status(400).json({ error: 'userId required' });
  const num = Number(amount);
  if (isNaN(num)) return res.status(400).json({ error: 'Số credit không hợp lệ' });

  try {
    if (action === 'set') {
      const updated = db.updateUser(userId, { credits: num });
      return res.json({ ok: true, user: sanitizeUser(updated) });
    } else {
      const updated = db.addCredits(userId, num, 'admin_grant_by_' + req.session.discordId);
      return res.json({ ok: true, user: sanitizeUser(updated) });
    }
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/admin/admins', requireAdmin, (req, res) => {
  res.json({
    ok: true,
    superOwners: db.SUPER_OWNER_IDS,
    admins: db.getAdminIds()
  });
});

app.post('/api/admin/admins', requireSuperOwner, (req, res) => {
  const { id } = req.body || {};
  if (!id) return res.status(400).json({ error: 'id required' });
  try {
    const list = db.addAdminId(id);
    res.json({ ok: true, admins: list });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/api/admin/admins/:id', requireSuperOwner, (req, res) => {
  try {
    const list = db.removeAdminId(req.params.id);
    res.json({ ok: true, admins: list });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const allUsers = db.getAllUsers();
  const allSessions = sessionManager.sessions ? Array.from(sessionManager.sessions.values()) : [];
  const activeSessions = allSessions.filter(s => s.running);
  res.json({
    ok: true,
    totalUsers: allUsers.length,
    totalSessions: allSessions.length,
    activeSessions: activeSessions.length,
    superOwnersCount: db.SUPER_OWNER_IDS.length,
    adminsCount: db.getAdminIds().length,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsageMB: Math.round(process.memoryUsage().rss / 1024 / 1024)
  });
});

// ---------------------------------------------------------------------------
// PUBLIC STATS API (REAL-TIME METRICS FOR LANDING / OVERVIEW)
// ---------------------------------------------------------------------------
app.get('/api/public-stats', (req, res) => {
  try {
    const allUsers = db.getAllUsers ? db.getAllUsers() : [];
    const allSessions = sessionManager.sessions ? Array.from(sessionManager.sessions.values()) : [];
    const activeVoice = allSessions.filter(s => s.running);

    let totalTokensCount = 0;
    try {
      const rawTokens = fs.readFileSync(path.join(__dirname, 'data', 'tokens.json'), 'utf-8');
      const parsedTokens = JSON.parse(rawTokens);
      totalTokensCount = Object.keys(parsedTokens).length;
    } catch (_) {
      totalTokensCount = allSessions.length;
    }

    const partnerCount = db.getPartnerServers ? db.getPartnerServers().length : 0;

    res.json({
      ok: true,
      totalUsers: Math.max(allUsers.length, 1),
      totalTokens: Math.max(totalTokensCount, allSessions.length),
      onlineTokens: Math.max(activeVoice.length, 0),
      activeVoiceSessions: activeVoice.length,
      uptimeSeconds: Math.floor(process.uptime()),
      partnerServersCount: partnerCount
    });
  } catch (err) {
    res.json({
      ok: true,
      totalUsers: 1,
      totalTokens: 0,
      onlineTokens: 0,
      activeVoiceSessions: 0,
      uptimeSeconds: Math.floor(process.uptime()),
      partnerServersCount: 0
    });
  }
});

// ---------------------------------------------------------------------------
// TOKEN PROFILE CHANGER (CHANGE USERNAME / AVATAR / BIO)
// ---------------------------------------------------------------------------
app.post('/api/token/update-profile', requireAuth, heavyLimiter, async (req, res) => {
  try {
    const { token, username, password, avatar, bio } = req.body || {};
    if (!token) return res.status(400).json({ error: 'Token Discord là bắt buộc' });
    const cleanToken = token.trim().replace(/^Bot\s+/i, '');

    const patchBody = {};
    if (username && username.trim()) patchBody.username = username.trim();
    if (password && password.trim()) patchBody.password = password.trim();
    if (avatar && avatar.trim()) patchBody.avatar = avatar.trim();
    if (bio !== undefined) patchBody.bio = bio;

    if (Object.keys(patchBody).length === 0) {
      return res.status(400).json({ error: 'Không có thông tin nào được điền để cập nhật' });
    }

    const discordRes = await fetch('https://discord.com/api/v9/users/@me', {
      method: 'PATCH',
      headers: {
        'Authorization': cleanToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(patchBody)
    });

    const data = await discordRes.json();
    if (!discordRes.ok) {
      const msg = data.message || (data.errors ? JSON.stringify(data.errors) : 'Cập nhật thất bại');
      return res.status(discordRes.status).json({ error: msg, details: data });
    }

    res.json({
      ok: true,
      message: 'Cập nhật hồ sơ Token thành công!',
      user: {
        id: data.id,
        username: data.username,
        discriminator: data.discriminator,
        avatar: data.avatar ? `https://cdn.discordapp.com/avatars/${data.id}/${data.avatar}.png` : null,
        bio: data.bio
      }
    });
  } catch (err) {
    console.error('Lỗi update token profile:', err);
    res.status(500).json({ error: 'Lỗi máy chủ khi cập nhật: ' + err.message });
  }
});

// ---------------------------------------------------------------------------
// SERVER SCRAPER (DISCORD GUILD BACKUP / TEMPLATE EXPORTER)
// ---------------------------------------------------------------------------
app.post('/api/tools/scrape-server', requireAuth, heavyLimiter, async (req, res) => {
  try {
    const { token, guildId } = req.body || {};
    if (!token || !guildId) {
      return res.status(400).json({ error: 'Vui lòng nhập Token Discord và Guild ID của server!' });
    }

    const cleanToken = token.trim().replace(/^Bot\s+/i, '');
    const cleanGuildId = String(guildId).trim();

    // 1. Get Guild Info
    const guildRes = await fetch(`https://discord.com/api/v9/guilds/${cleanGuildId}?with_counts=true`, {
      headers: { Authorization: cleanToken }
    });

    if (!guildRes.ok) {
      const errText = await guildRes.text();
      let errJson;
      try { errJson = JSON.parse(errText); } catch (_) {}
      const errMsg = errJson?.message || 'Không thể lấy thông tin server. Đảm bảo token đã tham gia server!';
      return res.status(guildRes.status).json({ error: errMsg });
    }
    const guildData = await guildRes.json();

    // 2. Get Roles
    const rolesRes = await fetch(`https://discord.com/api/v9/guilds/${cleanGuildId}/roles`, {
      headers: { Authorization: cleanToken }
    });
    const rolesData = rolesRes.ok ? await rolesRes.json() : [];

    // Sort roles by position descending (highest role first, @everyone position 0 last)
    const sortedRoles = [...rolesData].sort((a, b) => (b.position || 0) - (a.position || 0));

    // 3. Get Channels
    const channelsRes = await fetch(`https://discord.com/api/v9/guilds/${cleanGuildId}/channels`, {
      headers: { Authorization: cleanToken }
    });
    const channelsData = channelsRes.ok ? await channelsRes.json() : [];

    // Organize channels: Categories (type === 4) and child channels
    const categories = channelsData.filter(c => c.type === 4).sort((a, b) => (a.position || 0) - (b.position || 0));
    const nonCategories = channelsData.filter(c => c.type !== 4);

    const categoriesWithChannels = categories.map(cat => {
      const catChannels = nonCategories
        .filter(c => c.parent_id === cat.id)
        .sort((a, b) => (a.position || 0) - (b.position || 0));
      return {
        id: cat.id,
        name: cat.name,
        position: cat.position,
        channelsCount: catChannels.length,
        channels: catChannels.map(c => ({
          id: c.id,
          name: c.name,
          type: c.type,
          position: c.position,
          topic: c.topic || '',
          nsfw: Boolean(c.nsfw),
          bitrate: c.bitrate,
          user_limit: c.user_limit,
          rate_limit_per_user: c.rate_limit_per_user
        }))
      };
    });

    const uncategorizedChannels = nonCategories
      .filter(c => !c.parent_id)
      .sort((a, b) => (a.position || 0) - (b.position || 0))
      .map(c => ({
        id: c.id,
        name: c.name,
        type: c.type,
        position: c.position,
        topic: c.topic || '',
        nsfw: Boolean(c.nsfw),
        bitrate: c.bitrate,
        user_limit: c.user_limit
      }));

    const result = {
      guild: {
        id: guildData.id,
        name: guildData.name,
        icon: guildData.icon ? `https://cdn.discordapp.com/icons/${guildData.id}/${guildData.icon}.png?size=256` : null,
        banner: guildData.banner ? `https://cdn.discordapp.com/banners/${guildData.id}/${guildData.banner}.png?size=1024` : null,
        description: guildData.description || '',
        approximate_member_count: guildData.approximate_member_count || 0,
        approximate_presence_count: guildData.approximate_presence_count || 0,
        owner_id: guildData.owner_id,
        preferred_locale: guildData.preferred_locale,
        verification_level: guildData.verification_level,
        features: guildData.features || []
      },
      stats: {
        total_roles: sortedRoles.length,
        total_categories: categories.length,
        total_channels: channelsData.length,
        scraped_at: new Date().toISOString()
      },
      roles: sortedRoles.map(r => ({
        id: r.id,
        name: r.name,
        color: r.color,
        hex_color: '#' + (r.color || 0).toString(16).padStart(6, '0'),
        hoist: r.hoist,
        position: r.position,
        permissions: r.permissions,
        mentionable: r.mentionable
      })),
      channel_tree: {
        uncategorized: uncategorizedChannels,
        categories: categoriesWithChannels
      },
      raw: {
        roles: sortedRoles,
        channels: channelsData
      }
    };

    res.json({
      ok: true,
      data: result
    });
  } catch (err) {
    console.error('Lỗi scraper server:', err);
    res.status(500).json({ error: 'Lỗi server khi scrape: ' + err.message });
  }
});

// ---------------------------------------------------------------------------
// ACCESS KEYS / GIFT CODE APIS
// ---------------------------------------------------------------------------
// Redeem Access Key for authenticated user
app.post('/api/keys/redeem', requireAuth, authLimiter, (req, res) => {
  try {
    const { code } = req.body || {};
    if (!code) return res.status(400).json({ error: 'Vui lòng nhập mã Access Key!' });
    const result = db.redeemAccessKey(req.session.discordId, code);
    const updatedUser = db.getUser(req.session.discordId);

    // Gửi thông báo Webhook về Discord Admin
    notifyService.sendAdminWebhook({
      title: '🎁 Mã Access Key Được Kích Hoạt!',
      description: `User: **${updatedUser?.username || req.session.discordId}** vừa kích hoạt mã \`${result.code}\``,
      color: 0xf59e0b,
      fields: [
        { name: 'Phần thưởng', value: result.prizeLabel || `${result.pointsAdded} Points`, inline: true },
        { name: 'Points cộng thêm', value: `+${result.pointsAdded}`, inline: true },
        { name: 'Số dư Points hiện tại', value: String(updatedUser?.points || 0), inline: true }
      ]
    }).catch(() => {});

    res.json({
      ok: true,
      message: `🎉 Kích hoạt thành công! Phần thưởng: ${result.prizeLabel}`,
      pointsAdded: result.pointsAdded,
      currentPoints: updatedUser.points
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: Get all keys
app.get('/api/admin/keys', requireAdmin, (req, res) => {
  try {
    const keys = db.getAllAccessKeys();
    res.json({ ok: true, keys });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Generate new key
app.post('/api/admin/keys', requireAdmin, (req, res) => {
  try {
    const { code, points, prizeLabel } = req.body || {};
    const newKey = db.createAccessKey({
      code,
      points: Number(points) || 100,
      prizeLabel: prizeLabel || `${Number(points) || 100} Points`,
      creatorId: req.session.discordId
    });
    res.json({ ok: true, key: newKey });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: Delete key
app.delete('/api/admin/keys/:id', requireAdmin, (req, res) => {
  try {
    db.deleteAccessKey(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// PARTNER SERVERS APIS
// ---------------------------------------------------------------------------
// Public: Get partners
app.get('/api/partner-servers', (req, res) => {
  try {
    const partners = db.getPartnerServers();
    res.json({ ok: true, partners });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: Resolve Discord Invite
async function resolveDiscordInvite(inviteInput) {
  if (!inviteInput || typeof inviteInput !== 'string') {
    throw new Error('Vui lòng cung cấp link mời hoặc mã invite Discord');
  }

  const cleanCode = inviteInput
    .trim()
    .replace(/^https?:\/\/(www\.)?(discord\.gg|discord\.com\/invite)\//i, '')
    .replace(/^discord\.gg\//i, '')
    .split('/')[0]
    .split('?')[0]
    .trim();

  if (!cleanCode) {
    throw new Error('Mã invite không hợp lệ');
  }

  const res = await fetch(`https://discord.com/api/v9/invites/${cleanCode}?with_counts=true&with_expiration=true`);
  if (!res.ok) {
    const errText = await res.text();
    let errJson;
    try { errJson = JSON.parse(errText); } catch (_) {}
    const msg = errJson?.message || 'Link invite Discord không hợp lệ hoặc đã hết hạn!';
    throw new Error(msg);
  }

  const data = await res.json();
  const guild = data.guild || {};

  const iconUrl = guild.icon
    ? `https://cdn.discordapp.com/icons/${guild.id}/${guild.icon}.png?size=256`
    : 'https://cdn.discordapp.com/embed/avatars/0.png';

  let bannerUrl = '';
  if (guild.banner) {
    bannerUrl = `https://cdn.discordapp.com/banners/${guild.id}/${guild.banner}.png?size=1024`;
  } else if (guild.splash) {
    bannerUrl = `https://cdn.discordapp.com/splashes/${guild.id}/${guild.splash}.png?size=1024`;
  }

  const isVerified = Boolean(
    guild.features && (
      guild.features.includes('VERIFIED') ||
      guild.features.includes('PARTNERED') ||
      guild.features.includes('COMMUNITY')
    )
  );

  return {
    id: guild.id || 'ps_' + Date.now(),
    code: data.code || cleanCode,
    name: guild.name || 'Discord Server',
    icon: iconUrl,
    banner: bannerUrl,
    inviteUrl: `https://discord.gg/${data.code || cleanCode}`,
    memberCount: data.approximate_member_count || 100,
    onlineCount: data.approximate_presence_count || 20,
    description: guild.description || 'Máy chủ đối tác chính thức tham gia hệ sinh thái.',
    verified: isVerified
  };
}

// Admin: Preview / Resolve invite
app.get('/api/admin/resolve-invite', requireAdmin, async (req, res) => {
  try {
    const { invite } = req.query || {};
    const info = await resolveDiscordInvite(invite);
    res.json({ ok: true, server: info });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: Add partner server (automatic from invite or manual)
app.post('/api/admin/partner-servers', requireAdmin, async (req, res) => {
  try {
    let payload = req.body || {};
    const inviteInput = payload.invite || payload.inviteUrl;

    // Tự động phân giải link invite từ Discord nếu có thể
    if (inviteInput) {
      try {
        const resolved = await resolveDiscordInvite(inviteInput);
        payload = { ...resolved, ...payload, inviteUrl: resolved.inviteUrl };
      } catch (inviteErr) {
        console.warn('[PARTNER] Không lấy được trực tiếp từ Discord API, dùng thông tin fallback:', inviteErr.message);
        const code = String(inviteInput).replace(/^https?:\/\/discord\.gg\//i, '').split('/')[0].split('?')[0] || 'server';
        payload = {
          id: payload.id || 'ps_' + Date.now(),
          name: payload.name || `Discord Community (${code})`,
          icon: payload.icon || 'https://cdn.discordapp.com/embed/avatars/0.png',
          banner: payload.banner || '',
          inviteUrl: String(inviteInput).startsWith('http') ? inviteInput : `https://discord.gg/${code}`,
          memberCount: Number(payload.memberCount) || 1200,
          onlineCount: Number(payload.onlineCount) || 350,
          description: payload.description || 'Cộng đồng đối tác chính thức tham gia hệ sinh thái.',
          verified: payload.verified !== undefined ? Boolean(payload.verified) : true,
          ...payload
        };
      }
    }

    if (!payload.name) {
      payload.name = 'Cộng Đồng Đối Tác';
    }

    const added = db.addPartnerServer(payload);
    console.log('[PARTNER] Đã lưu thành công server đối tác vào database:', added.name);
    res.json({ ok: true, partner: added });
  } catch (err) {
    console.error('[PARTNER] Lỗi thêm đối tác:', err);
    res.status(500).json({ error: 'Lỗi lưu server đối tác: ' + err.message });
  }
});

// Admin: Update partner server
app.put('/api/admin/partner-servers/:id', requireAdmin, (req, res) => {
  try {
    const updated = db.updatePartnerServer(req.params.id, req.body || {});
    if (!updated) return res.status(404).json({ error: 'Không tìm thấy server đối tác' });
    res.json({ ok: true, partner: updated });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: Delete partner server
app.delete('/api/admin/partner-servers/:id', requireAdmin, (req, res) => {
  try {
    db.deletePartnerServer(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ---------------------------------------------------------------------------
// ADMIN SETTINGS (BOT TOKEN, TARGET GUILD ID)
// ---------------------------------------------------------------------------
app.get('/api/admin/settings', requireAdmin, (req, res) => {
  try {
    const targetGuildId = db.getSetting('targetGuildId') || process.env.DISCORD_GUILD_ID || '1531113946663354539';
    const discordBotToken = db.getSetting('discordBotToken') || process.env.DISCORD_BOT_TOKEN || '';
    const maskedToken = discordBotToken ? discordBotToken.substring(0, 10) + '...' + discordBotToken.slice(-6) : '';

    const turnstileSiteKey = cloudflareService.getTurnstileSiteKey();
    const turnstileSecretKey = cloudflareService.getTurnstileSecretKey();
    const maskedSecret = turnstileSecretKey ? turnstileSecretKey.substring(0, 6) + '...' + turnstileSecretKey.slice(-4) : '';

    const adminWebhookUrl = db.getSetting('adminWebhookUrl') || process.env.DISCORD_ADMIN_WEBHOOK || '';
    const maskedWebhook = adminWebhookUrl ? adminWebhookUrl.substring(0, 35) + '...' : '';

    res.json({
      ok: true,
      settings: {
        targetGuildId,
        hasBotToken: Boolean(discordBotToken),
        maskedBotToken: maskedToken,
        cloudflareTurnstileSiteKey: turnstileSiteKey,
        hasTurnstileSecret: Boolean(turnstileSecretKey),
        maskedTurnstileSecret: maskedSecret,
        adminWebhookUrl: maskedWebhook,
        hasAdminWebhook: Boolean(adminWebhookUrl),
        realIp: req.cfRealIp || '',
        country: req.cfCountry || 'VN',
        ray: req.cfRay || ''
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/settings', requireAdmin, (req, res) => {
  try {
    const { targetGuildId, discordBotToken, cloudflareTurnstileSiteKey, cloudflareTurnstileSecretKey, adminWebhookUrl } = req.body || {};

    // Bot Token và Secret Key là credential cấp hệ thống: chỉ Super Owner được đổi.
    const touchesSecrets = [discordBotToken, cloudflareTurnstileSecretKey]
      .some((value) => value !== undefined && String(value).trim() !== '');
    if (touchesSecrets && !db.isSuperOwner(req.session.discordId)) {
      return res.status(403).json({ error: 'Chỉ Super Owner mới được đổi Bot Token / Secret Key của hệ thống' });
    }

    if (targetGuildId !== undefined) db.setSetting('targetGuildId', String(targetGuildId).trim());
    if (discordBotToken !== undefined && discordBotToken.trim()) {
      db.setSetting('discordBotToken', String(discordBotToken).trim().replace(/^Bot\s+/i, ''));
    }
    if (cloudflareTurnstileSiteKey !== undefined) {
      db.setSetting('cloudflareTurnstileSiteKey', String(cloudflareTurnstileSiteKey).trim());
    }
    if (cloudflareTurnstileSecretKey !== undefined && cloudflareTurnstileSecretKey.trim()) {
      db.setSetting('cloudflareTurnstileSecretKey', String(cloudflareTurnstileSecretKey).trim());
    }
    if (adminWebhookUrl !== undefined && adminWebhookUrl.trim()) {
      db.setSetting('adminWebhookUrl', String(adminWebhookUrl).trim());
    }
    res.json({ ok: true, message: 'Cập nhật cấu hình hệ thống thành công!' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Handle 404 for unhandled API endpoints with JSON instead of HTML
app.all('/api/*', (req, res) => {
  res.status(404).json({ error: `API endpoint không tồn tại: ${req.method} ${req.originalUrl}` });
});

// Catch-all SPA route
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/auth/')) return next();
  // Do not serve index.html for missing static files (which causes blank screens on script load failure)
  if (path.extname(req.path)) {
    return res.status(404).send('Asset not found');
  }
  serveReactApp(req, res);
});

// Global error handling middleware - always returns JSON for /api/*
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);
  if (res.headersSent) {
    return next(err);
  }
  if (req.path && req.path.startsWith('/api/')) {
    return res.status(err.status || 500).json({
      error: err.message || 'Lỗi xử lý yêu cầu trên máy chủ',
      ok: false
    });
  }
  res.status(err.status || 500).send('500 Internal Server Error');
});

// ---------------------------------------------------------------------------
// BẮT LỖI TOÀN CỤC — tránh process chết vì promise/stream lỗi không được await
// ---------------------------------------------------------------------------
process.on('unhandledRejection', (reason) => {
  console.error('[unhandledRejection]', reason && reason.stack ? reason.stack : reason);
});
process.on('uncaughtException', (err) => {
  console.error('[uncaughtException]', err && err.stack ? err.stack : err);
});

const server = app.listen(PORT, () => {
  console.log(`Server dang chay tai http://localhost:${PORT}`);
  if (!IS_PRODUCTION) {
    console.log('ℹ️ Chế độ phát triển: /auth/demo và /auth/demo-user đang được bật (production sẽ tự tắt).');
  }
  // Khởi động lại các phiên Bot VR đã bật (mỗi owner giữ token riêng, không dùng token hardcode)
  botVrService.autoStartSavedRunners();
});

// Đóng server gọn gàng khi nhận tín hiệu dừng
function shutdown(signal) {
  console.log(`${signal} received — đang đóng server...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
