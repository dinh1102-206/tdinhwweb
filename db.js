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
      createdAt: new Date().toISOString(),
      history: [
        { type: isSpecial ? 'admin_root_grant' : 'free_signup', amount: initialCredits, at: new Date().toISOString() }
      ]
    };
  } else {
    db.users[strId].username = username;
    db.users[strId].avatar = avatar;
    db.users[strId].role = role;
    if (isSpecial) {
      db.users[strId].credits = 999999999;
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
    }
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
      credits: (role === 'super_owner' || role === 'admin') ? 999999999 : u.credits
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
  updateUser,
  isSuperOwner,
  isAdmin,
  getUserRole,
  getAdminIds,
  addAdminId,
  removeAdminId,
  SUPER_OWNER_IDS
};
