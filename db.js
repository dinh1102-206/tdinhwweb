// db.js — Dual storage: Cloud Firestore (Firebase) + Local JSON backup fallback.
const fs = require('fs');
const path = require('path');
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
    fs.writeFileSync(ADMINS_PATH, JSON.stringify({ admins: list }, null, 2));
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
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  try {
    return JSON.parse(raw);
  } catch {
    return { users: {} };
  }
}

function writeDb(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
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
  all: {
    id: 'all',
    name: '👑 VIP All-In-One Pass',
    description: 'Mở khóa TOÀN BỘ mọi tính năng VIP trên hệ thống cùng lúc!',
    plans: {
      '24h': { label: 'VIP 24 Giờ (1 Ngày)', hours: 24, cost: 30 },
      '3d': { label: 'VIP 3 Ngày (72 Giờ)', hours: 72, cost: 60 },
      '7d': { label: 'VIP 7 Ngày (1 Tuần)', hours: 168, cost: 100 },
      '30d': { label: 'VIP 30 Ngày (1 Tháng)', hours: 720, cost: 300 }
    }
  }
};

function addPoints(id, amount, type = 'link4m_bypass') {
  const db = readDb();
  const strId = String(id);
  if (!db.users[strId]) throw new Error('User not found');
  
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
  
  // Check VIP All-In-One pass
  if (unlocked.all && unlocked.all.expiresAt && unlocked.all.expiresAt > now) {
    return true;
  }
  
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
  
  const featureConfig = FEATURE_PLANS[featureId];
  if (!featureConfig) throw new Error('Tính năng không hợp lệ: ' + featureId);
  
  const plan = featureConfig.plans[planKey];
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
  const vipAll = Boolean(unlocked.all && unlocked.all.expiresAt > now);
  const vipAllExpiresAt = vipAll ? unlocked.all.expiresAt : null;
  
  const status = {};
  for (const featId of Object.keys(FEATURE_PLANS)) {
    if (featId === 'all') continue;
    const isFree = FREE_FEATURES.includes(featId);
    if (isFree || isSpecial) {
      status[featId] = {
        unlocked: true,
        isFree: true,
        expiresAt: null,
        remainingHours: null
      };
    } else if (vipAll) {
      status[featId] = {
        unlocked: true,
        isVipAll: true,
        expiresAt: vipAllExpiresAt,
        remainingHours: Math.max(0, Math.ceil((vipAllExpiresAt - now) / (60 * 60 * 1000)))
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
    vipAll: vipAll ? { unlocked: true, expiresAt: vipAllExpiresAt } : { unlocked: false },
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

module.exports = { 
  findOrCreateUser, 
  getUser, 
  getAllUsers,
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
  SUPER_OWNER_IDS
};
