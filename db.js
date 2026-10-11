// db.js — Dual storage: Cloud Firestore (Firebase) + Local JSON backup fallback.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const firebaseService = require('./services/firebaseService');

const DB_PATH = path.join(__dirname, 'data', 'users.json');
const ADMINS_PATH = path.join(__dirname, 'data', 'admins.json');

// Super Owner gốc cố định không thể tước quyền
const SUPER_OWNER_IDS = ['1511259341532041368', '917844743369658418'];

function ensureDbFile() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify({ users: {} }, null, 2));
  }
  if (!fs.existsSync(ADMINS_PATH)) {
    fs.mkdirSync(path.dirname(ADMINS_PATH), { recursive: true });
    fs.writeFileSync(ADMINS_PATH, JSON.stringify({ admins: [] }, null, 2));
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const data = JSON.parse(raw);
    let updated = false;
    if (data.users) {
      for (const [uid, user] of Object.entries(data.users)) {
        if (!user.authToken) {
          user.authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
          updated = true;
        }
      }
    }
    if (updated) {
      writeJsonAtomic(DB_PATH, data);
    }
  } catch (_) {}
}

function getAdminIds() {
  ensureDbFile();
  try {
    const raw = fs.readFileSync(ADMINS_PATH, 'utf-8');
    const data = JSON.parse(raw);
    const envAdmins = (process.env.ADMIN_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
    const combined = Array.from(new Set([...(data.admins || []), ...envAdmins]));
    return combined;
  } catch {
    return [];
  }
}

function isSuperOwner(id) {
  if (!id) return false;
  return SUPER_OWNER_IDS.includes(String(id).trim());
}

function isAdmin(id) {
  if (!id) return false;
  const strId = String(id).trim();
  if (isSuperOwner(strId)) return true;
  return getAdminIds().includes(strId);
}

function getUserRole(id) {
  if (isSuperOwner(id)) return 'super_owner';
  if (isAdmin(id)) return 'admin';
  return 'user';
}

function addAdminId(id) {
  ensureDbFile();
  const strId = String(id).trim();
  if (!strId) throw new Error('ID discord không hợp lệ');
  const list = getAdminIds();
  if (!list.includes(strId)) {
    list.push(strId);
    writeJsonAtomic(ADMINS_PATH, { admins: list });
  }
  const db = readDb();
  if (db.users[strId]) {
    db.users[strId].role = 'admin';
    db.users[strId].credits = 999999999;
    writeDb(db);
  }
  return list;
}

function removeAdminId(id) {
  ensureDbFile();
  const strId = String(id).trim();
  if (isSuperOwner(strId)) throw new Error('Không thể tước quyền Super Owner gốc');
  let list = getAdminIds().filter(x => x !== strId);
  fs.writeFileSync(ADMINS_PATH, JSON.stringify({ admins: list }, null, 2));
  const db = readDb();
  if (db.users[strId]) {
    db.users[strId].role = 'user';
    writeDb(db);
  }
  return list;
}

function readDb() {
  ensureDbFile();
  let raw;
  try {
    raw = fs.readFileSync(DB_PATH, 'utf-8');
  } catch (err) {
    return { users: {} };
  }
  try {
    return JSON.parse(raw);
  } catch {
    return { users: {} };
  }
}

/**
 * Ghi JSON kiểu atomic (ghi file tạm rồi rename) để tránh hỏng dữ liệu
 * nếu tiến trình bị dừng giữa lúc ghi.
 */
function writeJsonAtomic(filePath, value) {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tmpPath, typeof value === 'string' ? value : JSON.stringify(value, null, 2));
  fs.renameSync(tmpPath, filePath);
}

function writeDb(data) {
  writeJsonAtomic(DB_PATH, data);
}

/**
 * Tim hoac tao user theo Discord ID.
 * Đồng bộ tự động lên Firebase Cloud Firestore khi có key.
 */
function findOrCreateUser({ id, username, avatar, freeCredits }) {
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.findOrCreateUser({ id, username, avatar, freeCredits }).catch(console.error);
  }

  const db = readDb();
  const strId = String(id);
  const isNew = !db.users[strId];
  const role = getUserRole(strId);
  const isSpecial = role === 'super_owner' || role === 'admin';
  const initialCredits = isSpecial ? 999999999 : (Number(freeCredits) || 50);

  if (isNew) {
    db.users[strId] = {
      id: strId,
      username,
      avatar,
      role,
      authToken: 'td_tok_' + crypto.randomBytes(32).toString('hex'),
      credits: initialCredits,
      points: isSpecial ? 999999999 : 0,
      unlockedFeatures: {},
      createdAt: new Date().toISOString(),
      history: [
        { type: isSpecial ? 'admin_root_grant' : 'free_signup', amount: initialCredits, at: new Date().toISOString() }
      ]
    };
  } else {
    db.users[strId].username = username;
    db.users[strId].avatar = avatar;
    db.users[strId].role = role;
    if (!db.users[strId].authToken) {
      db.users[strId].authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
    }
    if (db.users[strId].points === undefined) {
      db.users[strId].points = isSpecial ? 999999999 : 0;
    }
    if (!db.users[strId].unlockedFeatures) {
      db.users[strId].unlockedFeatures = {};
    }
    if (isSpecial) {
      db.users[strId].credits = 999999999;
      db.users[strId].points = 999999999;
    }
  }

  writeDb(db);
  return { user: db.users[strId], isNew };
}

function getUser(id) {
  const db = readDb();
  const strId = String(id);
  const u = db.users[strId] || null;
  if (u) {
    const role = getUserRole(strId);
    u.role = role;
    if (!u.authToken) {
      u.authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
      writeDb(db);
    }
    if (role === 'super_owner' || role === 'admin') {
      u.credits = 999999999;
      u.points = 999999999;
    } else {
      if (u.points === undefined) u.points = 0;
    }
    if (!u.unlockedFeatures) u.unlockedFeatures = {};
  }
  return u;
}

function getAllUsers() {
  const db = readDb();
  const list = Object.values(db.users || {});
  return list.map(u => {
    const role = getUserRole(u.id);
    return {
      ...u,
      role,
      credits: (role === 'super_owner' || role === 'admin') ? 999999999 : u.credits,
      points: (role === 'super_owner' || role === 'admin') ? 999999999 : (u.points || 0),
      unlockedFeatures: u.unlockedFeatures || {}
    };
  });
}

function addCredits(id, amount, type = 'purchase') {
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.addCredits(id, amount, type).catch(console.error);
  }

  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) throw new Error('User not found');
  
  const role = getUserRole(strId);
  if (role === 'super_owner' || role === 'admin') {
    db.users[strId].credits = 999999999;
    return db.users[strId];
  }

  db.users[strId].credits += Number(amount);
  if (!Array.isArray(db.users[strId].history)) db.users[strId].history = [];
  db.users[strId].history.push({ type, amount: Number(amount), at: new Date().toISOString() });
  writeDb(db);
  return db.users[strId];
}

function spendCredits(id, amount, reason = 'usage') {
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.spendCredits(id, amount, reason).catch(console.error);
  }

  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) throw new Error('User not found');

  const role = getUserRole(strId);
  if (role === 'super_owner' || role === 'admin') {
    return db.users[strId]; // Unlimited for admin
  }

  if (db.users[strId].credits < amount) return null;
  db.users[strId].credits -= Number(amount);
  if (!Array.isArray(db.users[strId].history)) db.users[strId].history = [];
  db.users[strId].history.push({ type: reason, amount: -Number(amount), at: new Date().toISOString() });
  writeDb(db);
  return db.users[strId];
}

// ---------------------------------------------------------------------------
// POINTS & FEATURE UNLOCKING LOGIC (Link4M Integration)
// ---------------------------------------------------------------------------
const FREE_FEATURES = ['voice', 'tokens', 'credits', 'profile'];

const FEATURE_PLANS = {
  status: {
    id: 'status',
    name: 'Status & Rich Presence',
    description: 'Treo Custom Status, Rich Presence game giả lập, xoay vòng trạng thái liên tục',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  ngon: {
    id: 'ngon',
    name: 'Treo Trụ & Treo Ngôn',
    description: 'Auto spam tin nhắn theo vòng lặp, treo ngôn, tag danh sách ID thần tốc',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  autobot: {
    id: 'autobot',
    name: 'AutoBot & Tương Tác Server',
    description: 'Bot tương tác tự động thông minh, auto phản hồi, hoạt động 24/7',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 20 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 40 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 80 },
    }
  },
  checker: {
    id: 'checker',
    name: 'Token Checker Pro',
    description: 'Kiểm tra token số lượng lớn, check Nitro, Billing, Phone, MFA, ngày tạo',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  console: {
    id: 'console',
    name: 'Live Console Logs',
    description: 'Xem log thời gian thực hoạt động của từng token trực tiếp từ terminal máy chủ',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  webhook: {
    id: 'webhook',
    name: 'Discord Webhook Manager',
    description: 'Gửi thông báo sự kiện, cảnh báo token die về kênh Discord qua Webhook',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  changer: {
    id: 'changer',
    name: 'Token Changer Tự Động',
    description: 'Changer token Discord an toàn, tự động reset password và cập nhật token mới',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 10 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 20 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 40 },
    }
  },
  obfuscator: {
    id: 'obfuscator',
    name: 'Python Obfuscator & Shield',
    description: 'Mã hóa Python đa tầng Tsunami/PyMeomeo, chống dịch ngược, chống decompile',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 15 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 30 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 60 },
    }
  },
  sniper: {
    id: 'sniper',
    name: 'Discord Username Sniper Pro',
    description: 'Tự động theo dõi và đổi Unique Username Discord qua Proxy Live và Webhook',
    plans: {
      '24h': { label: '24 Giờ (1 Ngày)', hours: 24, cost: 15 },
      '3d': { label: '3 Ngày (72 Giờ)', hours: 72, cost: 30 },
      '7d': { label: '7 Ngày (1 Tuần)', hours: 168, cost: 60 },
    }
  }
};

function addPoints(id, amount, type = 'link4m_bypass') {
  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) {
    db.users[strId] = {
      id: strId,
      username: 'User_' + strId.slice(-4),
      avatar: 'https://cdn.discordapp.com/embed/avatars/0.png',
      role: getUserRole(strId),
      authToken: 'td_tok_' + crypto.randomBytes(32).toString('hex'),
      credits: 0,
      points: 0,
      unlockedFeatures: {},
      history: [],
      createdAt: new Date().toISOString()
    };
  }
  
  const role = getUserRole(strId);
  if (role === 'super_owner' || role === 'admin') {
    db.users[strId].points = 999999999;
    return db.users[strId];
  }

  const num = Number(amount) || 0;
  db.users[strId].points = (Number(db.users[strId].points) || 0) + num;
  if (!Array.isArray(db.users[strId].history)) db.users[strId].history = [];
  db.users[strId].history.push({ type, amount: num, currency: 'points', at: new Date().toISOString() });
  writeDb(db);
  
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.findOrCreateUser(db.users[strId]).catch(console.error);
  }
  return db.users[strId];
}

function spendPoints(id, amount, reason = 'unlock_feature') {
  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) throw new Error('User not found');

  const role = getUserRole(strId);
  if (role === 'super_owner' || role === 'admin') {
    return db.users[strId];
  }

  const current = Number(db.users[strId].points) || 0;
  const num = Number(amount) || 0;
  if (current < num) return null;

  db.users[strId].points = current - num;
  if (!Array.isArray(db.users[strId].history)) db.users[strId].history = [];
  db.users[strId].history.push({ type: reason, amount: -num, currency: 'points', at: new Date().toISOString() });
  writeDb(db);
  
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.findOrCreateUser(db.users[strId]).catch(console.error);
  }
  return db.users[strId];
}

function isFeatureUnlocked(userId, featureId) {
  if (!userId) return false;
  const strId = String(userId).trim();
  
  // Free features are always unlocked for everyone
  if (FREE_FEATURES.includes(featureId)) return true;
  
  // Admins & Super Owners have full access to everything
  if (isAdmin(strId)) return true;
  
  const user = getUser(strId);
  if (!user) return false;
  
  const now = Date.now();
  const unlocked = user.unlockedFeatures || {};
  
  // Check specific feature
  if (unlocked[featureId] && unlocked[featureId].expiresAt && unlocked[featureId].expiresAt > now) {
    return true;
  }
  
  return false;
}

function unlockFeature(id, featureId, planKey) {
  const strId = String(id);
  const user = getUser(strId);
  if (!user) throw new Error('User not found');
  
  const featureConfig = Object.prototype.hasOwnProperty.call(FEATURE_PLANS, featureId) ? FEATURE_PLANS[featureId] : null;
  if (!featureConfig) throw new Error('Tính năng không hợp lệ: ' + featureId);
  
  const plan = featureConfig.plans && Object.prototype.hasOwnProperty.call(featureConfig.plans, planKey)
    ? featureConfig.plans[planKey]
    : null;
  if (!plan) throw new Error('Gói thời gian không hợp lệ: ' + planKey);
  
  const role = getUserRole(strId);
  const isSpecial = role === 'super_owner' || role === 'admin';
  
  if (!isSpecial) {
    const res = spendPoints(strId, plan.cost, `unlock:${featureId}:${planKey}`);
    if (!res) {
      throw new Error(`Bạn không đủ Points! Cần ${plan.cost} points, hiện có ${user.points || 0} points. Hãy vượt Link4M để kiếm thêm điểm!`);
    }
  }
  
  const db = readDb();
  if (!db.users[strId].unlockedFeatures) {
    db.users[strId].unlockedFeatures = {};
  }
  
  const now = Date.now();
  const durationMs = plan.hours * 60 * 60 * 1000;
  const currentExpiry = db.users[strId].unlockedFeatures[featureId]?.expiresAt || 0;
  
  // Extend if already active, or start fresh from now
  const newExpiry = (currentExpiry > now ? currentExpiry : now) + durationMs;
  
  db.users[strId].unlockedFeatures[featureId] = {
    expiresAt: newExpiry,
    unlockedAt: now,
    planKey,
    hours: plan.hours
  };
  
  writeDb(db);
  return {
    ok: true,
    featureId,
    planKey,
    expiresAt: newExpiry,
    pointsRemaining: db.users[strId].points
  };
}

function getUserFeaturesStatus(id) {
  const strId = String(id);
  const user = getUser(strId);
  const role = getUserRole(strId);
  const isSpecial = role === 'super_owner' || role === 'admin';
  const now = Date.now();
  
  const unlocked = (user && user.unlockedFeatures) ? user.unlockedFeatures : {};
  
  const status = {};
  for (const featId of Object.keys(FEATURE_PLANS)) {
    const isFree = FREE_FEATURES.includes(featId);
    if (isFree || isSpecial) {
      status[featId] = {
        unlocked: true,
        isFree: true,
        expiresAt: null,
        remainingHours: null
      };
    } else {
      const featData = unlocked[featId];
      const isUnl = Boolean(featData && featData.expiresAt > now);
      status[featId] = {
        unlocked: isUnl,
        isFree: false,
        expiresAt: isUnl ? featData.expiresAt : null,
        remainingHours: isUnl ? Math.max(0, Math.ceil((featData.expiresAt - now) / (60 * 60 * 1000))) : 0
      };
    }
  }
  
  return {
    features: status,
    plans: FEATURE_PLANS,
    points: user ? (user.points || 0) : 0,
    isSpecial
  };
}


function updateUser(id, updateData) {
  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) throw new Error('User not found');
  db.users[strId] = {
    ...db.users[strId],
    ...updateData,
    updatedAt: new Date().toISOString()
  };
  writeDb(db);
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.findOrCreateUser(db.users[strId]).catch(console.error);
  }
  return db.users[strId];
}

// ---------------------------------------------------------------------------
// ACCESS KEYS, PARTNER SERVERS & SETTINGS STORAGE
// ---------------------------------------------------------------------------
const KEYS_PATH = path.join(__dirname, 'data', 'keys.json');
const PARTNERS_PATH = path.join(__dirname, 'data', 'partners.json');
const SETTINGS_PATH = path.join(__dirname, 'data', 'settings.json');

function ensureExtraDbFiles() {
  if (!fs.existsSync(KEYS_PATH)) {
    fs.mkdirSync(path.dirname(KEYS_PATH), { recursive: true });
    fs.writeFileSync(KEYS_PATH, JSON.stringify({ keys: [] }, null, 2));
  }
  if (!fs.existsSync(PARTNERS_PATH)) {
    fs.mkdirSync(path.dirname(PARTNERS_PATH), { recursive: true });
    const defaultPartners = [
      {
        id: '1531113946663354539',
        name: 'TDINTASKED Official Community',
        icon: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop',
        banner: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600&auto=format&fit=crop',
        inviteUrl: 'https://discord.gg/1531113946663354539',
        memberCount: 14280,
        onlineCount: 3840,
        description: 'Cộng đồng Discord Voice 24/7, Custom Rich Presence & Tools hàng đầu.',
        verified: true
      },
      {
        id: 'partner_2',
        name: 'Winter Cyber Lounge',
        icon: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=150&auto=format&fit=crop',
        banner: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&auto=format&fit=crop',
        inviteUrl: 'https://discord.gg/winterlounge',
        memberCount: 8920,
        onlineCount: 2150,
        description: 'Không gian giao lưu âm nhạc, trò chuyện và chia sẻ phong cách Discord.',
        verified: true
      },
      {
        id: 'partner_3',
        name: 'Anime & Aesthetic Universe',
        icon: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=150&auto=format&fit=crop',
        banner: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop',
        inviteUrl: 'https://discord.gg/animeuniverse',
        memberCount: 24500,
        onlineCount: 6890,
        description: 'Chia sẻ avatar, bio, banner và các mẫu Rich Presence độc lạ.',
        verified: false
      }
    ];
    fs.writeFileSync(PARTNERS_PATH, JSON.stringify({ partners: defaultPartners }, null, 2));
  }
  if (!fs.existsSync(SETTINGS_PATH)) {
    fs.mkdirSync(path.dirname(SETTINGS_PATH), { recursive: true });
    fs.writeFileSync(SETTINGS_PATH, JSON.stringify({
      targetGuildId: '1531113946663354539',
      discordBotToken: ''
    }, null, 2));
  }
}

function getSetting(key, defaultValue = null) {
  ensureExtraDbFiles();
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
    const data = JSON.parse(raw);
    return data[key] !== undefined ? data[key] : defaultValue;
  } catch {
    return defaultValue;
  }
}

function setSetting(key, value) {
  ensureExtraDbFiles();
  try {
    const raw = fs.readFileSync(SETTINGS_PATH, 'utf-8');
    const data = JSON.parse(raw);
    data[key] = value;
    writeJsonAtomic(SETTINGS_PATH, data);
    return data;
  } catch (e) {
    console.error('setSetting error:', e);
    return null;
  }
}

function getAllAccessKeys() {
  ensureExtraDbFiles();
  try {
    const raw = fs.readFileSync(KEYS_PATH, 'utf-8');
    return JSON.parse(raw).keys || [];
  } catch {
    return [];
  }
}

function createAccessKey({ code, points = 50, days = 0, prizeLabel = '', creatorId = null }) {
  ensureExtraDbFiles();
  const keys = getAllAccessKeys();
  const cleanCode = (code || `WINTER-${Math.random().toString(36).substring(2, 6).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`).trim().toUpperCase();
  
  if (keys.some(k => k.code === cleanCode)) {
    throw new Error('Mã Access Key này đã tồn tại!');
  }

  const newKey = {
    id: 'key_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    code: cleanCode,
    points: Number(points) || 0,
    days: Number(days) || 0,
    prizeLabel: prizeLabel || `${points} Points`,
    used: false,
    usedBy: null,
    usedAt: null,
    creatorId: creatorId || 'admin',
    createdAt: new Date().toISOString()
  };

  keys.unshift(newKey);
  writeJsonAtomic(KEYS_PATH, { keys });
  return newKey;
}

function redeemAccessKey(userId, keyStr) {
  ensureExtraDbFiles();
  const cleanStr = String(keyStr).trim().toUpperCase();
  if (!cleanStr) throw new Error('Vui lòng nhập mã Access Key!');

  const keys = getAllAccessKeys();
  const keyIndex = keys.findIndex(k => k.code === cleanStr);

  if (keyIndex === -1) {
    throw new Error('Mã Access Key không hợp lệ hoặc không tồn tại!');
  }

  const keyObj = keys[keyIndex];
  if (keyObj.used) {
    throw new Error(`Mã này đã được sử dụng vào lúc ${new Date(keyObj.usedAt).toLocaleString('vi-VN')}!`);
  }

  keyObj.used = true;
  keyObj.usedBy = String(userId);
  keyObj.usedAt = new Date().toISOString();

  // Đánh dấu key đã dùng TRƯỚC khi cộng điểm để key không thể dùng lại nếu bước sau gặp lỗi.
  writeJsonAtomic(KEYS_PATH, { keys });

  let pointsAdded = 0;
  if (keyObj.points > 0) {
    addPoints(userId, keyObj.points);
    pointsAdded = keyObj.points;
  }

  return {
    success: true,
    code: keyObj.code,
    prizeLabel: keyObj.prizeLabel,
    pointsAdded
  };
}

function deleteAccessKey(keyIdOrCode) {
  ensureExtraDbFiles();
  let keys = getAllAccessKeys();
  keys = keys.filter(k => k.id !== keyIdOrCode && k.code !== keyIdOrCode);
  writeJsonAtomic(KEYS_PATH, { keys });
  return { success: true };
}

function getPartnerServers() {
  ensureExtraDbFiles();
  try {
    const raw = fs.readFileSync(PARTNERS_PATH, 'utf-8');
    return JSON.parse(raw).partners || [];
  } catch {
    return [];
  }
}

// Tự động kéo dữ liệu đối tác từ Cloud Firestore về local cache khi khởi động
if (firebaseService.isFirebaseEnabled()) {
  firebaseService.getPartnerServers().then(cloudPartners => {
    if (cloudPartners && cloudPartners.length > 0) {
      writeJsonAtomic(PARTNERS_PATH, { partners: cloudPartners });
      console.log(`[DATABASE] Đã nạp ${cloudPartners.length} server đối tác từ Cloud Firestore!`);
    } else {
      // Nếu cloud chưa có, đồng bộ danh sách local hiện tại lên cloud luôn
      const local = getPartnerServers();
      if (local.length > 0) {
        firebaseService.savePartnerServers(local);
      }
    }
  }).catch(err => console.error('[DATABASE] Lỗi kéo partner từ Firestore:', err.message));
}

function addPartnerServer(data) {
  ensureExtraDbFiles();
  const list = getPartnerServers();
  const newServer = {
    id: data.id || 'ps_' + Date.now(),
    name: data.name || 'Discord Server',
    icon: data.icon || 'https://cdn.discordapp.com/embed/avatars/0.png',
    banner: data.banner || '',
    inviteUrl: data.inviteUrl || 'https://discord.gg',
    memberCount: Number(data.memberCount) || 100,
    onlineCount: Number(data.onlineCount) || 20,
    description: data.description || 'Cộng đồng đối tác chính thức.',
    verified: Boolean(data.verified)
  };
  list.unshift(newServer);
  fs.writeFileSync(PARTNERS_PATH, JSON.stringify({ partners: list }, null, 2));

  // Đồng bộ lên Cloud Firestore vĩnh viễn
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.savePartnerServers(list).catch(console.error);
  }

  return newServer;
}

function updatePartnerServer(id, updateData) {
  ensureExtraDbFiles();
  const list = getPartnerServers();
  const idx = list.findIndex(s => s.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...updateData };
    writeJsonAtomic(PARTNERS_PATH, { partners: list });

    // Đồng bộ lên Cloud Firestore
    if (firebaseService.isFirebaseEnabled()) {
      firebaseService.savePartnerServers(list).catch(console.error);
    }

    return list[idx];
  }
  return null;
}

function deletePartnerServer(id) {
  ensureExtraDbFiles();
  let list = getPartnerServers();
  list = list.filter(s => s.id !== id);
  fs.writeFileSync(PARTNERS_PATH, JSON.stringify({ partners: list }, null, 2));

  // Đồng bộ xóa trên Cloud Firestore
  if (firebaseService.isFirebaseEnabled()) {
    firebaseService.deletePartnerServer(id).catch(console.error);
  }

  return { success: true };
}

function getOrCreateUserAuthToken(id) {
  const db = readDb();
  const strId = String(id);
  const u = db.users[strId];
  if (!u) return null;
  if (!u.authToken) {
    u.authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
    writeDb(db);
  }
  return u.authToken;
}

function getUserIdByAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const clean = token.trim();
  if (!clean) return null;
  const db = readDb();
  for (const [id, user] of Object.entries(db.users || {})) {
    if (user.authToken && user.authToken === clean) {
      return id;
    }
  }
  return null;
}

function invalidateUserAuthToken(id) {
  const db = readDb();
  const strId = String(id);
  const u = db.users[strId];
  if (u) {
    u.authToken = 'td_tok_' + crypto.randomBytes(32).toString('hex');
    writeDb(db);
  }
}

module.exports = { 
  findOrCreateUser, 
  getUser, 
  getAllUsers,
  getOrCreateUserAuthToken,
  getUserIdByAuthToken,
  invalidateUserAuthToken,
  addCredits, 
  spendCredits, 
  addPoints,
  spendPoints,
  isFeatureUnlocked,
  unlockFeature,
  getUserFeaturesStatus,
  FEATURE_PLANS,
  FREE_FEATURES,
  updateUser,
  isSuperOwner,
  isAdmin,
  getUserRole,
  getAdminIds,
  addAdminId,
  removeAdminId,
  SUPER_OWNER_IDS,
  getSetting,
  setSetting,
  getAllAccessKeys,
  createAccessKey,
  redeemAccessKey,
  deleteAccessKey,
  getPartnerServers,
  addPartnerServer,
  updatePartnerServer,
  deletePartnerServer
};
